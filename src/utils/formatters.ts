import { TRM_COP_PER_USD, WHATSAPP_NUMBER } from '../config/portals';
import type { CountryHouseProperty, Language } from '../types/property';

export function hasValue<T>(value: T | null | undefined): value is T {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number') return !Number.isNaN(value);
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

export function hasPositiveNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && !Number.isNaN(value) && value > 0;
}

export function copToUsd(cop: number): number {
  return Math.round(cop / TRM_COP_PER_USD);
}

export function formatCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatUSD(copValue: number): string {
  const usd = copToUsd(copValue);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(usd);
}

export function formatCompactCOP(value: number): string {
  if (value >= 1_000_000_000) {
    const billions = value / 1_000_000_000;
    return `$${billions.toFixed(billions % 1 === 0 ? 0 : 2).replace('.', ',')}B COP`;
  }
  if (value >= 1_000_000) {
    const millions = Math.round(value / 1_000_000);
    return `$${millions}M COP`;
  }
  return formatCOP(value);
}

export function formatCompactUSD(copValue: number): string {
  const usd = copToUsd(copValue);
  if (usd >= 1_000_000) {
    const m = usd / 1_000_000;
    return `$${m.toFixed(2)}M USD`;
  }
  if (usd >= 1_000) {
    return `$${Math.round(usd / 1_000)}k USD`;
  }
  return formatUSD(copValue);
}

export function formatArea(sqm: number): string {
  return `${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(sqm)} m²`;
}

export function buildGeneralWhatsAppUrl(lang: Language): string {
  const message =
    lang === 'es'
      ? 'Hola, estoy explorando el catálogo de Casas Campestres y me gustaría recibir asesoría personalizada.'
      : 'Hello, I am browsing the Casas Campestres catalog and would like personalized advisory.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildPropertyWhatsAppUrl(property: CountryHouseProperty, lang: Language): string {
  const title = lang === 'en' && property.titulo_en ? property.titulo_en : property.titulo;
  const message =
    lang === 'es'
      ? `Hola, solicito información ampliada y disponibilidad para agendar visita sobre la casa campestre: "${title}" (Ref: ${property.slug} / ID: ${property.id}) en ${property.municipio}.`
      : `Hello, I would like full information and to schedule a visit for the country house: "${title}" (Ref: ${property.slug} / ID: ${property.id}) in ${property.municipio}.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
