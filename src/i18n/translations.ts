import type { Language } from '../types/property';

export interface TranslationBundle {
  brandName: string;
  navCatalog: string;
  navComparative: string;
  navPortals: string;
  navAdvisory: string;
  contactBtn: string;
  heroTitle: string;
  heroSubtitle: string;
  kpiAvailable: string;
  kpiOfCatalog: string;
  kpiPriceRange: string;
  kpiMunicipalities: string;
  kpiAvgLand: string;
  kpiInCondo: string;
  filtersTitle: string;
  filtersReset: string;
  filtersApplyMobile: string;
  filtersOpenMobile: string;
  searchLabel: string;
  searchPlaceholder: string;
  municipalityLabel: string;
  allMunicipalities: string;
  priceRangeLabel: string;
  priceMinPlaceholder: string;
  priceMaxPlaceholder: string;
  bedroomsLabel: string;
  bathroomsLabel: string;
  anyOption: string;
  environmentLabel: string;
  envAll: string;
  envCondo: string;
  envIndependent: string;
  ageLabel: string;
  ageAll: string;
  ageNew: string;
  ageMid: string;
  ageOld: string;
  appraisalLabel: string;
  appraisalToggle: string;
  adminMaxLabel: string;
  adminAny: string;
  adminNone: string;
  adminUpTo: string;
  amenitiesLabel: string;
  sortLabel: string;
  sortRecent: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortAreaDesc: string;
  resultsCount: string;
  trmNote: string;
  trmEstLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction: string;
  loadingText: string;
  errorTitle: string;
  errorRetry: string;
  condoLabel: string;
  independentLabel: string;
  featuredLabel: string;
  negotiableLabel: string;
  imagesPending: string;
  landArea: string;
  builtArea: string;
  bedroomsShort: string;
  bathroomsShort: string;
  parkingShort: string;
  bedroomsFull: string;
  bathroomsFull: string;
  parkingFull: string;
  viewDetails: string;
  modalClose: string;
  modalGalleryCounter: string;
  techSpecsTitle: string;
  adminFeeLabel: string;
  noAdminFee: string;
  builtUnitsLabel: string;
  totalLotsLabel: string;
  waterSourcesLabel: string;
  stratumLabel: string;
  ageYearsLabel: string;
  newBuildLabel: string;
  yearsUnit: string;
  appraisalValueLabel: string;
  appraisalAvailableOnly: string;
  topographyLabel: string;
  utilitiesLabel: string;
  amenitiesTitle: string;
  storySectionTitle: string;
  saleReasonTitle: string;
  constructionPurposeTitle: string;
  whatsappPrimaryCta: string;
  whatsappScheduleCta: string;
  comparativeSectionTitle: string;
  comparativeSectionSubtitle: string;
  chartsPriceCompareTitle: string;
  chartsPricePerSqmTitle: string;
  chartsScatterTitle: string;
  chartsScatterXLabel: string;
  chartsScatterYLabel: string;
  chartsClickHint: string;
  tableTitle: string;
  tableColProperty: string;
  tableColEnvironment: string;
  tableColPrice: string;
  tableColLand: string;
  tableColBuilt: string;
  tableColPricePerSqm: string;
  tableColBedBath: string;
  tableColAdmin: string;
  tableColAppraisal: string;
  tableHasAppraisal: string;
  tableActionInspect: string;
  otherPortalsTitle: string;
  otherPortalsSubtitle: string;
  openPortal: string;
  footerTagline: string;
  footerCatalogNote: string;
  footerDirectLine: string;
  footerRights: string;
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  es: {
    brandName: 'Casas Campestres',
    navCatalog: 'Catálogo',
    navComparative: 'Comparativa',
    navPortals: 'Otros Portales',
    navAdvisory: 'Asesoría',
    contactBtn: 'Contacto Directo',
    heroTitle: 'Casas Campestres Seleccionadas',
    heroSubtitle:
      'Catálogo curado de residencias campestres en condominios exclusivos y fincas independientes con información técnica verificada.',
    kpiAvailable: 'Casas Disponibles',
    kpiOfCatalog: 'del catálogo filtrado',
    kpiPriceRange: 'Rango de Precios',
    kpiMunicipalities: 'Municipios con Oferta',
    kpiAvgLand: 'Terreno Promedio',
    kpiInCondo: 'en condominio',
    filtersTitle: 'Filtros Técnicos',
    filtersReset: 'Limpiar',
    filtersApplyMobile: 'Ver resultados',
    filtersOpenMobile: 'Filtros',
    searchLabel: 'Búsqueda',
    searchPlaceholder: 'Municipio, vereda, título o referencia...',
    municipalityLabel: 'Municipio / Ubicación',
    allMunicipalities: 'Todos los municipios',
    priceRangeLabel: 'Rango de Precio (COP)',
    priceMinPlaceholder: 'Mínimo COP',
    priceMaxPlaceholder: 'Máximo COP',
    bedroomsLabel: 'Habitaciones',
    bathroomsLabel: 'Baños',
    anyOption: 'Todas',
    environmentLabel: 'Entorno',
    envAll: 'Todos',
    envCondo: 'Condominio / Parcelación',
    envIndependent: 'Independiente',
    ageLabel: 'Antigüedad',
    ageAll: 'Cualquiera',
    ageNew: 'Estrenar (< 2 años)',
    ageMid: '2 a 10 años',
    ageOld: 'Más de 10 años',
    appraisalLabel: 'Respaldo Comercial',
    appraisalToggle: 'Solo con avalúo comercial',
    adminMaxLabel: 'Administración Mensual',
    adminAny: 'Cualquier valor',
    adminNone: 'Sin administración ($0)',
    adminUpTo: 'Hasta',
    amenitiesLabel: 'Amenidades',
    sortLabel: 'Ordenar por',
    sortRecent: 'Más recientes',
    sortPriceAsc: 'Precio: menor a mayor',
    sortPriceDesc: 'Precio: mayor a menor',
    sortAreaDesc: 'Mayor área de terreno',
    resultsCount: 'propiedades encontradas',
    trmNote: 'Conversión referencial USD con TRM est.',
    trmEstLabel: 'TRM est.',
    emptyTitle: 'Sin coincidencias para estos criterios',
    emptyDescription:
      'Ajusta el rango de precio, el municipio o las amenidades seleccionadas para visualizar más casas campestres.',
    emptyAction: 'Restablecer filtros',
    loadingText: 'Cargando catálogo de casas campestres...',
    errorTitle: 'No se pudo cargar el catálogo',
    errorRetry: 'Reintentar',
    condoLabel: 'En Condominio',
    independentLabel: 'Independiente',
    featuredLabel: 'Destacada',
    negotiableLabel: 'Negociable',
    imagesPending: 'Imágenes pendientes',
    landArea: 'Terreno',
    builtArea: 'Construida',
    bedroomsShort: 'hab',
    bathroomsShort: 'baños',
    parkingShort: 'parq',
    bedroomsFull: 'Habitaciones',
    bathroomsFull: 'Baños',
    parkingFull: 'Parqueaderos',
    viewDetails: 'Ver ficha técnica',
    modalClose: 'Cerrar ficha',
    modalGalleryCounter: 'de',
    techSpecsTitle: 'Especificaciones Técnicas',
    adminFeeLabel: 'Administración Mensual',
    noAdminFee: 'No aplica / Sin cuota',
    builtUnitsLabel: 'Casas Construidas en Conjunto',
    totalLotsLabel: 'Lotes Totales en Parcelación',
    waterSourcesLabel: 'Fuentes de Agua',
    stratumLabel: 'Estrato Socioeconómico',
    ageYearsLabel: 'Antigüedad',
    newBuildLabel: 'Para estrenar',
    yearsUnit: 'años',
    appraisalValueLabel: 'Avalúo Comercial',
    appraisalAvailableOnly: 'Cuenta con avalúo vigente',
    topographyLabel: 'Topografía',
    utilitiesLabel: 'Servicios Públicos',
    amenitiesTitle: 'Amenidades y Entorno',
    storySectionTitle: 'Contexto de la Propiedad',
    saleReasonTitle: 'Motivo de Venta',
    constructionPurposeTitle: 'Fin y Propósito con el que fue Construida',
    whatsappPrimaryCta: 'Solicitar Información Ampliada',
    whatsappScheduleCta: 'Agendar Visita por WhatsApp',
    comparativeSectionTitle: 'Gráficos y Tabla Comparativa',
    comparativeSectionSubtitle:
      'Analiza inversión total, valor por metro cuadrado construido, proporción de terreno y costos de sostenimiento sobre los inmuebles visibles.',
    chartsPriceCompareTitle: 'Inversión Total por Propiedad',
    chartsPricePerSqmTitle: 'Valor por m² Construido',
    chartsScatterTitle: 'Relación Área de Terreno vs. Precio',
    chartsScatterXLabel: 'Área de terreno (m²)',
    chartsScatterYLabel: 'Precio',
    chartsClickHint: 'Haz clic en una barra o punto para abrir la ficha técnica.',
    tableTitle: 'Tabla Comparativa Ordenable',
    tableColProperty: 'Propiedad',
    tableColEnvironment: 'Entorno',
    tableColPrice: 'Precio',
    tableColLand: 'Terreno',
    tableColBuilt: 'Construida',
    tableColPricePerSqm: 'Valor / m²',
    tableColBedBath: 'Hab / Baños',
    tableColAdmin: 'Admin.',
    tableColAppraisal: 'Avalúo',
    tableHasAppraisal: 'Con avalúo',
    tableActionInspect: 'Ver ficha',
    otherPortalsTitle: '¿Buscas otro tipo de inmueble?',
    otherPortalsSubtitle:
      'Explora nuestros portales especializados por categoría de activo inmobiliario en Colombia.',
    openPortal: 'Ir al portal',
    footerTagline: 'Plataforma especializada exclusivamente en casas campestres.',
    footerCatalogNote: 'Catálogo sincronizado dinámicamente mediante flujo automatizado.',
    footerDirectLine: 'Línea directa de asesoría',
    footerRights: 'Todos los derechos reservados.',
  },
  en: {
    brandName: 'Casas Campestres',
    navCatalog: 'Catalog',
    navComparative: 'Compare',
    navPortals: 'Other Portals',
    navAdvisory: 'Advisory',
    contactBtn: 'Direct Contact',
    heroTitle: 'Curated Country Estates',
    heroSubtitle:
      'Dedicated catalog of luxury country houses in gated communities and private rural estates across Colombia.',
    kpiAvailable: 'Available Estates',
    kpiOfCatalog: 'of filtered catalog',
    kpiPriceRange: 'Price Range',
    kpiMunicipalities: 'Active Municipalities',
    kpiAvgLand: 'Average Land Area',
    kpiInCondo: 'gated community',
    filtersTitle: 'Technical Filters',
    filtersReset: 'Reset',
    filtersApplyMobile: 'Show results',
    filtersOpenMobile: 'Filters',
    searchLabel: 'Search',
    searchPlaceholder: 'Municipality, area, title, or ref...',
    municipalityLabel: 'Municipality / Location',
    allMunicipalities: 'All municipalities',
    priceRangeLabel: 'Price Range (COP)',
    priceMinPlaceholder: 'Min COP',
    priceMaxPlaceholder: 'Max COP',
    bedroomsLabel: 'Bedrooms',
    bathroomsLabel: 'Bathrooms',
    anyOption: 'Any',
    environmentLabel: 'Setting',
    envAll: 'All',
    envCondo: 'Gated Community',
    envIndependent: 'Independent Estate',
    ageLabel: 'Property Age',
    ageAll: 'Any',
    ageNew: 'New (< 2 years)',
    ageMid: '2 to 10 years',
    ageOld: 'Over 10 years',
    appraisalLabel: 'Valuation',
    appraisalToggle: 'Certified appraisal only',
    adminMaxLabel: 'Monthly HOA Fee',
    adminAny: 'Any fee',
    adminNone: 'No HOA fee ($0)',
    adminUpTo: 'Up to',
    amenitiesLabel: 'Amenities',
    sortLabel: 'Sort by',
    sortRecent: 'Most recent',
    sortPriceAsc: 'Price: low to high',
    sortPriceDesc: 'Price: high to low',
    sortAreaDesc: 'Largest land area',
    resultsCount: 'properties found',
    trmNote: 'Indicative USD conversion at est. TRM',
    trmEstLabel: 'est. FX',
    emptyTitle: 'No properties match your filters',
    emptyDescription:
      'Adjust your price range, municipality, or selected amenities to explore more country estates.',
    emptyAction: 'Reset filters',
    loadingText: 'Loading country estates catalog...',
    errorTitle: 'Could not load catalog',
    errorRetry: 'Retry',
    condoLabel: 'Gated Community',
    independentLabel: 'Independent',
    featuredLabel: 'Featured',
    negotiableLabel: 'Negotiable',
    imagesPending: 'Images pending',
    landArea: 'Land',
    builtArea: 'Built',
    bedroomsShort: 'bd',
    bathroomsShort: 'ba',
    parkingShort: 'pk',
    bedroomsFull: 'Bedrooms',
    bathroomsFull: 'Bathrooms',
    parkingFull: 'Parking Spaces',
    viewDetails: 'View specification',
    modalClose: 'Close detail',
    modalGalleryCounter: 'of',
    techSpecsTitle: 'Technical Specifications',
    adminFeeLabel: 'Monthly HOA Fee',
    noAdminFee: 'Not applicable',
    builtUnitsLabel: 'Built Homes in Community',
    totalLotsLabel: 'Total Lots in Development',
    waterSourcesLabel: 'Water Sources',
    stratumLabel: 'Socioeconomic Stratum',
    ageYearsLabel: 'Building Age',
    newBuildLabel: 'Brand new',
    yearsUnit: 'years',
    appraisalValueLabel: 'Commercial Appraisal',
    appraisalAvailableOnly: 'Certified appraisal available',
    topographyLabel: 'Topography',
    utilitiesLabel: 'Public Utilities',
    amenitiesTitle: 'Amenities & Grounds',
    storySectionTitle: 'Property Background',
    saleReasonTitle: 'Reason for Sale',
    constructionPurposeTitle: 'Original Purpose & Design Intent',
    whatsappPrimaryCta: 'Request Full Information',
    whatsappScheduleCta: 'Schedule Visit via WhatsApp',
    comparativeSectionTitle: 'Comparative Charts & Matrix',
    comparativeSectionSubtitle:
      'Compare total investment, price per built square meter, land-to-price ratio, and carrying costs across active properties.',
    chartsPriceCompareTitle: 'Total Investment by Property',
    chartsPricePerSqmTitle: 'Price per Built m²',
    chartsScatterTitle: 'Land Area vs. Price Correlation',
    chartsScatterXLabel: 'Land area (m²)',
    chartsScatterYLabel: 'Price',
    chartsClickHint: 'Click any bar or point to open the full property sheet.',
    tableTitle: 'Sortable Comparison Table',
    tableColProperty: 'Property',
    tableColEnvironment: 'Setting',
    tableColPrice: 'Price',
    tableColLand: 'Land',
    tableColBuilt: 'Built',
    tableColPricePerSqm: 'Price / m²',
    tableColBedBath: 'Bd / Ba',
    tableColAdmin: 'HOA',
    tableColAppraisal: 'Appraisal',
    tableHasAppraisal: 'Certified',
    tableActionInspect: 'Inspect',
    otherPortalsTitle: 'Looking for another property type?',
    otherPortalsSubtitle:
      'Explore our specialized real estate portals by asset class across Colombia.',
    openPortal: 'Open portal',
    footerTagline: 'Platform dedicated exclusively to Colombian country houses.',
    footerCatalogNote: 'Catalog synchronized dynamically via automated pipeline.',
    footerDirectLine: 'Direct advisory line',
    footerRights: 'All rights reserved.',
  },
};

export const AMENITY_TRANSLATIONS_EN: Record<string, string> = {
  'Piscina': 'Swimming Pool',
  'Piscina Climatizada': 'Heated Pool',
  'Piscina Infinita': 'Infinity Pool',
  'Jacuzzi': 'Jacuzzi',
  'Chimenea': 'Fireplace',
  'Vista Panorámica': 'Panoramic View',
  'Casa de Huéspedes': 'Guest House',
  'Zona BBQ': 'BBQ Pavilion',
  'Seguridad 24/7': '24/7 Security',
  'Sendero Ecológico': 'Ecological Trail',
  'Paneles Solares': 'Solar Panels',
  'Cava de Vinos': 'Wine Cellar',
  'Pesebrera': 'Stables',
  'Turco / Sauna': 'Steam Room / Sauna',
  'Huerta Orgánica': 'Organic Garden',
  'Domótica': 'Smart Home Automation',
};

export function translateAmenity(amenity: string, lang: Language): string {
  if (lang === 'es') return amenity;
  return AMENITY_TRANSLATIONS_EN[amenity] ?? amenity;
}
