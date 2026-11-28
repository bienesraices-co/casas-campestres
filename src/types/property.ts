export type Language = 'es' | 'en';

export type EnvironmentType = 'condominio' | 'independiente';

export type AgeFilter = 'all' | 'nueva' | '2_a_10' | 'mas_de_10';

export type SortOption = 'recent' | 'price_asc' | 'price_desc' | 'area_desc';

export interface RawProperty {
  id: string;
  slug: string;
  tipo: string;
  titulo: string;
  titulo_en?: string | null;
  descripcion?: string | null;
  descripcion_en?: string | null;
  precio_cop: number;
  negociable?: boolean | null;
  destacada?: boolean | null;
  municipio: string;
  vereda?: string | null;
  departamento?: string | null;
  entorno?: EnvironmentType | string | null;
  area_terreno?: number | null;
  area_construida?: number | null;
  habitaciones?: number | null;
  banos?: number | null;
  parqueaderos?: number | null;
  antiguedad_anos?: number | null;
  administracion?: number | null;
  tiene_avaluo?: boolean | null;
  avaluo_valor?: number | null;
  estrato?: number | null;
  unidades_conjunto?: number | null;
  lotes_totales?: number | null;
  fuentes_agua?: string[] | string | null;
  topografia?: string | null;
  servicios_publicos?: string[] | null;
  amenidades?: string[] | null;
  imagenes?: string[] | null;
  motivo_venta?: string | null;
  motivo_venta_en?: string | null;
  proposito_construccion?: string | null;
  proposito_construccion_en?: string | null;
  fecha_publicacion?: string | null;
}

export interface CountryHouseProperty extends RawProperty {
  id: string;
  slug: string;
  tipo: 'casa_campestre';
  titulo: string;
  precio_cop: number;
  municipio: string;
  imagenes: string[];
  amenidades: string[];
  servicios_publicos: string[];
}

export interface FilterState {
  search: string;
  municipio: string;
  minPriceCop: string;
  maxPriceCop: string;
  minBedrooms: number;
  minBathrooms: number;
  entorno: 'all' | EnvironmentType;
  age: AgeFilter;
  onlyWithAppraisal: boolean;
  maxAdminCop: string;
  selectedAmenities: string[];
  sortBy: SortOption;
}