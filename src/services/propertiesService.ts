import { MOCK_RAW_PROPERTIES } from '../data/mockProperties';
import type { CountryHouseProperty, RawProperty } from '../types/property';

const PROPERTIES_ENDPOINT = '/propiedades.json';

/**
 * Strictly filters the global JSON feed to retain ONLY records where
 * `tipo === "casa_campestre"`, silently ignoring other property types
 * (fincas, lotes, bodegas, locales, etc.) generated in the shared pipeline.
 */
export function filterCasasCampestres(items: RawProperty[]): CountryHouseProperty[] {
  return items.filter(
    (item): item is CountryHouseProperty =>
      Boolean(item) && item.tipo === 'casa_campestre'
  );
}

export async function fetchCountryHouses(): Promise<CountryHouseProperty[]> {
  try {
    const response = await fetch(PROPERTIES_ENDPOINT, {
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
      ? payload
      : Array.isArray((payload as { propiedades?: RawProperty[] })?.propiedades)
        ? (payload as { propiedades: RawProperty[] }).propiedades
        : [];

    if (rawList.length === 0) {
      return filterCasasCampestres(MOCK_RAW_PROPERTIES);
    }

    return filterCasasCampestres(rawList);
  } catch {
    // Graceful fallback to embedded realistic catalog if external JSON is unreachable
    return filterCasasCampestres(MOCK_RAW_PROPERTIES);
  }
}
