import { timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import type { IncomingMessage, ServerResponse } from 'node:http';

type ApiRequest = IncomingMessage & { body?: unknown };
type PropertyRecord = Record<string, unknown> & { id: string };
type GitHubFile = {
  content?: string;
  sha?: string;
  message?: string;
  commit?: { sha?: string };
};

const DEFAULT_REPOSITORY = 'bienesraices-co/casas-campestres';
const DEFAULT_BRANCH = 'main';
const DEFAULT_FILE_PATH = 'public/propiedades.json';
const GITHUB_API = 'https://api.github.com';

function respond(
  res: ServerResponse,
  statusCode: number,
  body: Record<string, unknown>,
): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function isAuthorized(header: string | undefined, expectedToken: string): boolean {
  if (!header) return false;
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return false;

  const provided = Buffer.from(token);
  const expected = Buffer.from(expectedToken);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

function validateProperties(body: unknown):
  | { properties: PropertyRecord[] }
  | { errors: Array<{ index: number; issues: string[] }> } {
  let candidate: unknown;
  if (Array.isArray(body)) {
    candidate = body;
  } else if (body && typeof body === 'object' && !Array.isArray(body)) {
    const wrapped = (body as { propiedades?: unknown }).propiedades;
    candidate = Array.isArray(wrapped) ? wrapped : 'id' in body ? [body] : null;
  }

  if (!Array.isArray(candidate) || candidate.length === 0) {
    return { errors: [{ index: -1, issues: ['Se requiere un array no vacío de propiedades.'] }] };
  }

  const errors: Array<{ index: number; issues: string[] }> = [];
  const properties: PropertyRecord[] = [];
  const seenIds = new Set<string>();

  candidate.forEach((value, index) => {
    const issues: string[] = [];
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      errors.push({ index, issues: ['Cada elemento debe ser un objeto.'] });
      return;
    }

    const property = value as Record<string, unknown>;
    const id = typeof property.id === 'string' ? property.id.trim() : '';
    const titulo = typeof property.titulo === 'string' ? property.titulo.trim() : '';
    const municipio = typeof property.municipio === 'string' ? property.municipio.trim() : '';
    if (!id) issues.push('id es obligatorio y debe ser texto.');
    if (property.tipo !== 'casa_campestre') {
      issues.push('tipo debe ser "casa_campestre".');
    }
    if (!titulo) {
      issues.push('titulo es obligatorio y debe ser texto.');
    }
    if (!municipio) {
      issues.push('municipio es obligatorio y debe ser texto.');
    }
    if (
      typeof property.precio_cop !== 'number' ||
      !Number.isFinite(property.precio_cop) ||
      property.precio_cop < 0
    ) {
      issues.push('precio_cop debe ser un número finito no negativo.');
    }
    if (id && seenIds.has(id)) issues.push(`id duplicado en el lote: ${id}.`);

    if (issues.length > 0) {
      errors.push({ index, issues });
      return;
    }

    seenIds.add(id);
    properties.push({
      ...property,
      id,
      titulo,
      municipio,
    });
  });

  return errors.length > 0 ? { errors } : { properties };
}

function decodeExistingProperties(content: string): PropertyRecord[] {
  const parsed: unknown = JSON.parse(Buffer.from(content, 'base64').toString('utf8'));
  const records = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { propiedades?: unknown }).propiedades)
      ? (parsed as { propiedades: unknown[] }).propiedades
      : null;

  if (!records) throw new Error('El archivo existente no contiene un array de propiedades.');

  const ids = new Set<string>();
  return records.map((record, index) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new Error(`La propiedad existente en el índice ${index} no es un objeto.`);
    }
    const property = record as Record<string, unknown>;
    const id = typeof property.id === 'string' ? property.id.trim() : '';
    if (!id) throw new Error(`La propiedad existente en el índice ${index} no tiene id.`);
    if (ids.has(id)) throw new Error(`El archivo existente contiene id duplicado: ${id}.`);
    ids.add(id);
    return { ...property, id };
  });
}

async function githubRequest(
  url: string,
  token: string,
  init?: RequestInit,
): Promise<{ response: Response; data: GitHubFile }> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...init?.headers,
    },
  });
  const data = (await response.json()) as GitHubFile;
  return { response, data };
}

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    respond(res, 405, { error: 'Método no permitido. Usa POST.' });
    return;
  }

  const n8nToken = process.env.N8N_API_TOKEN;
  const githubToken = process.env.GITHUB_TOKEN;
  if (!n8nToken || !githubToken) {
    respond(res, 503, { error: 'El endpoint no está configurado.' });
    return;
  }
  if (!isAuthorized(req.headers.authorization, n8nToken)) {
    respond(res, 401, { error: 'No autorizado.' });
    return;
  }

  const validation = validateProperties(req.body);
  if ('errors' in validation) {
    respond(res, 400, { error: 'El JSON de propiedades no es válido.', details: validation.errors });
    return;
  }

  const repository = process.env.GITHUB_REPOSITORY ?? DEFAULT_REPOSITORY;
  const branch = process.env.GITHUB_BRANCH ?? DEFAULT_BRANCH;
  const filePath = process.env.GITHUB_PROPERTIES_PATH ?? DEFAULT_FILE_PATH;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository) || !branch.trim() || !filePath.trim()) {
    respond(res, 503, { error: 'La configuración del repositorio no es válida.' });
    return;
  }

  const [owner, repo] = repository.split('/');
  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const fileUrl = `${GITHUB_API}/repos/${owner}/${repo}/contents/${encodedPath}`;

  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const readUrl = `${fileUrl}?ref=${encodeURIComponent(branch)}`;
      const current = await githubRequest(readUrl, githubToken);
      if (!current.response.ok || !current.data.content || !current.data.sha) {
        console.error('GitHub properties read failed:', current.response.status, current.data.message);
        respond(res, 502, { error: 'No se pudo leer el catálogo desde GitHub.' });
        return;
      }

      const existing = decodeExistingProperties(current.data.content);
      const positions = new Map(existing.map((property, index) => [property.id, index]));
      let createdCount = 0;
      let updatedCount = 0;

      for (const property of validation.properties) {
        const existingIndex = positions.get(property.id);
        if (existingIndex === undefined) {
          positions.set(property.id, existing.length);
          existing.push(property);
          createdCount += 1;
        } else {
          existing[existingIndex] = property;
          updatedCount += 1;
        }
      }

      const content = Buffer.from(`${JSON.stringify(existing, null, 2)}\n`).toString('base64');
      const update = await githubRequest(fileUrl, githubToken, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'chore(properties): update catalog from n8n',
          content,
          sha: current.data.sha,
          branch,
        }),
      });

      if (update.response.ok && update.data.commit?.sha) {
        respond(res, 200, {
          ok: true,
          createdCount,
          updatedCount,
          totalCount: existing.length,
          commit: update.data.commit.sha,
        });
        return;
      }

      if (update.response.status === 409 && attempt < 2) continue;

      console.error('GitHub properties update failed:', update.response.status, update.data.message);
      respond(res, 502, { error: 'GitHub no pudo actualizar el catálogo.' });
      return;
    }

    respond(res, 409, { error: 'El catálogo cambió durante la actualización; reintenta el POST.' });
  } catch (error) {
    console.error('Properties API failed:', error);
    respond(res, 502, { error: 'No se pudo actualizar el catálogo en GitHub.' });
  }
}
