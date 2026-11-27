export const WHATSAPP_NUMBER = '573122977712';
export const WHATSAPP_DISPLAY = '+57 312 297 7712';
export const TRM_COP_PER_USD = 4180;

export interface PortalLink {
  id: 'lotes' | 'fincas' | 'bodegas' | 'comercial';
  url: string;
  titleEs: string;
  titleEn: string;
  subtitleEs: string;
  subtitleEn: string;
}

export const OTHER_PORTALS: PortalLink[] = [
  {
    id: 'lotes',
    url: 'https://lotes.casascampestres.co',
    titleEs: 'Lotes VIS & Urbanos',
    titleEn: 'VIS & Urban Lots',
    subtitleEs: 'Terrenos urbanos, parcelaciones y proyectos residenciales.',
    subtitleEn: 'Urban land, subdivisions, and residential developments.',
  },
  {
    id: 'fincas',
    url: 'https://fincas.casascampestres.co',
    titleEs: 'Fincas & Terrenos Agropecuarios',
    titleEn: 'Farms & Agricultural Land',
    subtitleEs: 'Haciendas productivas, cafetales, ganadería y tierras de cultivo.',
    subtitleEn: 'Productive estates, coffee farms, livestock, and agricultural land.',
  },
  {
    id: 'bodegas',
    url: 'https://bodegas.casascampestres.co',
    titleEs: 'Bodegas & Inmuebles Industriales',
    titleEn: 'Warehouses & Industrial',
    subtitleEs: 'Parques logísticos, naves industriales y centros de distribución.',
    subtitleEn: 'Logistics parks, industrial bays, and distribution centers.',
  },
  {
    id: 'comercial',
    url: 'https://comercial.casascampestres.co',
    titleEs: 'Locales & Oficinas',
    titleEn: 'Retail & Office Spaces',
    subtitleEs: 'Espacios corporativos, consultorios y vitrinas comerciales.',
    subtitleEn: 'Corporate suites, medical offices, and high-street retail.',
  },
];
