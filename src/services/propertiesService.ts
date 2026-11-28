import { MOCK_RAW_PROPERTIES } from '../data/mockProperties';
import type { CountryHouseProperty, RawProperty } from '../types/property';

const DEFAULT_PROPERTIES_ENDPOINT = '/propiedades.json';

function getPropertiesEndpoint(): string {
  const envUrl = import.meta.env?.VITE_PROPERTIES_JSON_URL;
  if (typeof envUrl === 'string' && envUrl.trim().length > 0) {
    return envUrl.trim();
  }
  return DEFAULT_PROPERTIES_ENDPOINT;
}

function toOptionalNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const cleaned = Number(value.replace(/[^0-9.-]/g, ''));
    if (Number.isFinite(cleaned)) {
      return cleaned;
    }
  }
  return null;
}

function toOptionalBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === 'si' || normalized === 'sí') return true;
    if (normalized === 'false' || normalized === 'no') return false;
  }
  return null;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
  }
  if (typeof value === 'string' && value.trim() !== '') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function toOptionalString(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

function normalizeProperty(item: unknown, index: number): CountryHouseProperty | null {
  if (!item || typeof item !== 'object') return null;

  const raw = item as Record<string, unknown>;
  const tipo = typeof raw.tipo === 'string' ? raw.tipo.trim().toLowerCase() : '';

  // Filtra estrictamente casas campestres
  if (tipo !== 'casa_campestre') {
    return null;
  }

  const titulo = toOptionalString(raw.titulo);
  const municipio = toOptionalString(raw.municipio);
  const precioCop = toOptionalNumber(raw.precio_cop);

  // Evita renderizar registros incompletos o corruptos
  if (!titulo || !municipio || precioCop === null || precioCop < 0) {
    return null;
  }

  const id = toOptionalString(raw.id) ?? `casa-campestre-${index + 1}`;
  const slug =
    toOptionalString(raw.slug) ??
    `${titulo.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${id}`;

  const rawFuentesAgua = raw.fuentes_agua;
  const fuentesAgua = Array.isArray(rawFuentesAgua)
    ? toStringArray(rawFuentesAgua)
    : toOptionalString(rawFuentesAgua);

  return {
    id,
    slug,
    tipo: 'casa_campestre',
    titulo,
    titulo_en: toOptionalString(raw.titulo_en),
    descripcion: toOptionalString(raw.descripcion),
    descripcion_en: toOptionalString(raw.descripcion_en),
    precio_cop: precioCop,
    negociable: toOptionalBoolean(raw.negociable),
    destacada: toOptionalBoolean(raw.destacada),
    municipio,
    vereda: toOptionalString(raw.vereda),
    departamento: toOptionalString(raw.departamento),
    entorno: toOptionalString(raw.entorno),
    area_terreno: toOptionalNumber(raw.area_terreno),
    area_construida: toOptionalNumber(raw.area_construida),
    habitaciones: toOptionalNumber(raw.habitaciones),
    banos: toOptionalNumber(raw.banos),
    parqueaderos: toOptionalNumber(raw.parqueaderos),
    antiguedad_anos: toOptionalNumber(raw.antiguedad_anos),
    administracion: toOptionalNumber(raw.administracion),
    tiene_avaluo: toOptionalBoolean(raw.tiene_avaluo),
    avaluo_valor: toOptionalNumber(raw.avaluo_valor),
    estrato: toOptionalNumber(raw.estrato),
    unidades_conjunto: toOptionalNumber(raw.unidades_conjunto),
    lotes_totales: toOptionalNumber(raw.lotes_totales),
    fuentes_agua: fuentesAgua,
    topografia: toOptionalString(raw.topografia),
    servicios_publicos: toStringArray(raw.servicios_publicos),
    amenidades: toStringArray(raw.amenidades),
    imagenes: toStringArray(raw.imagenes),
    motivo_venta: toOptionalString(raw.motivo_venta),
    motivo_venta_en: toOptionalString(raw.motivo_venta_en),
    proposito_construccion: toOptionalString(raw.proposito_construccion),
    proposito_construccion_en: toOptionalString(raw.proposito_construccion_en),
    fecha_publicacion: toOptionalString(raw.fecha_publicacion),
  };
}

/**
 * Strictly filters and normalizes the JSON feed to retain ONLY valid
 * records where `tipo === "casa_campestre"`.
 */
export function filterCasasCampestres(items: RawProperty[]): CountryHouseProperty[] {
  return items
    .map((item, idx) => normalizeProperty(item, idx))
    .filter((item): item is CountryHouseProperty => item !== null);
}

export async function fetchCountryHouses(): Promise<CountryHouseProperty[]> {
  const endpoint = getPropertiesEndpoint();

  try {
    const response = await fetch(endpoint, {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload: unknown = await response.json();
    const rawList: RawProperty[] = Array.isArray(payload)
      ? (payload as RawProperty[])
      : Array.isArray((payload as { propiedades?: unknown[] })?.propiedades)
        ? ((payload as { propiedades: RawProperty[] }).propiedades)
        : [];

    if (rawList.length === 0) {
      return filterCasasCampestres(MOCK_RAW_PROPERTIES);
    }

    return filterCasasCampestres(rawList);
  } catch {
    // Fallback controlado a datos de ejemplo si aún no existe el JSON externo
    return filterCasasCampestres(MOCK_RAW_PROPERTIES);
  }
}