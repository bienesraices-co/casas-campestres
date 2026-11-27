import { ArrowUpDown, MessageCircle, SlidersHorizontal } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ComparativeAnalytics } from './components/ComparativeAnalytics';
import { ComparativeTable } from './components/ComparativeTable';
import { CrossPortalSection } from './components/CrossPortalSection';
import { FilterSidebar } from './components/FilterSidebar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { KpiStrip } from './components/KpiStrip';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { TRM_COP_PER_USD } from './config/portals';
import { TRANSLATIONS } from './i18n/translations';
import { fetchCountryHouses } from './services/propertiesService';
import type {
  CountryHouseProperty,
  FilterState,
  Language,
  SortOption,
} from './types/property';
import { buildGeneralWhatsAppUrl, hasValue } from './utils/formatters';

const INITIAL_FILTERS: FilterState = {
  search: '',
  municipio: 'all',
  minPriceCop: '',
  maxPriceCop: '',
  minBedrooms: 0,
  minBathrooms: 0,
  entorno: 'all',
  age: 'all',
  onlyWithAppraisal: false,
  maxAdminCop: '',
  selectedAmenities: [],
  sortBy: 'recent',
};

export default function App() {
  const [lang, setLang] = useState<Language>('es');
  const [properties, setProperties] = useState<CountryHouseProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [selectedProperty, setSelectedProperty] =
    useState<CountryHouseProperty | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const t = TRANSLATIONS[lang];

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await fetchCountryHouses();
      setProperties(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const municipalities = useMemo(() => {
    return Array.from(
      new Set(properties.map((p) => p.municipio).filter(hasValue))
    ).sort((a, b) => a.localeCompare(b, 'es'));
  }, [properties]);

  const availableAmenities = useMemo(() => {
    const set = new Set<string>();
    properties.forEach((p) => {
      (p.amenidades ?? []).forEach((a) => {
        if (hasValue(a)) set.add(a);
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [properties]);

  const maxCatalogPrice = useMemo(() => {
    if (properties.length === 0) return 5_000_000_000;
    const maxVal = Math.max(...properties.map((p) => p.precio_cop));
    return Math.ceil(maxVal / 100_000_000) * 100_000_000;
  }, [properties]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count += 1;
    if (filters.municipio !== 'all') count += 1;
    if (filters.minPriceCop) count += 1;
    if (filters.maxPriceCop) count += 1;
    if (filters.minBedrooms > 0) count += 1;
    if (filters.minBathrooms > 0) count += 1;
    if (filters.entorno !== 'all') count += 1;
    if (filters.age !== 'all') count += 1;
    if (filters.onlyWithAppraisal) count += 1;
    if (filters.maxAdminCop !== '') count += 1;
    if (filters.selectedAmenities.length > 0) count += filters.selectedAmenities.length;
    return count;
  }, [filters]);

  const filteredProperties = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const minPrice = filters.minPriceCop ? Number(filters.minPriceCop) : null;
    const maxPrice = filters.maxPriceCop ? Number(filters.maxPriceCop) : null;
    const maxAdmin = filters.maxAdminCop !== '' ? Number(filters.maxAdminCop) : null;

    const list = properties.filter((p) => {
      if (query) {
        const haystack = [
          p.titulo,
          p.titulo_en,
          p.municipio,
          p.vereda,
          p.departamento,
          p.slug,
          p.id,
          p.descripcion,
        ]
          .filter(hasValue)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (filters.municipio !== 'all' && p.municipio !== filters.municipio) {
        return false;
      }

      if (minPrice !== null && !Number.isNaN(minPrice) && p.precio_cop < minPrice) {
        return false;
      }

      if (maxPrice !== null && !Number.isNaN(maxPrice) && p.precio_cop > maxPrice) {
        return false;
      }

      if (
        filters.minBedrooms > 0 &&
        (typeof p.habitaciones !== 'number' || p.habitaciones < filters.minBedrooms)
      ) {
        return false;
      }

      if (
        filters.minBathrooms > 0 &&
        (typeof p.banos !== 'number' || p.banos < filters.minBathrooms)
      ) {
        return false;
      }

      if (filters.entorno !== 'all' && p.entorno !== filters.entorno) {
        return false;
      }

      if (filters.age !== 'all') {
        if (typeof p.antiguedad_anos !== 'number') return false;
        if (filters.age === 'nueva' && p.antiguedad_anos >= 2) return false;
        if (
          filters.age === '2_a_10' &&
          (p.antiguedad_anos < 2 || p.antiguedad_anos > 10)
        ) {
          return false;
        }
        if (filters.age === 'mas_de_10' && p.antiguedad_anos <= 10) return false;
      }

      if (filters.onlyWithAppraisal && p.tiene_avaluo !== true) {
        return false;
      }

      if (maxAdmin !== null && !Number.isNaN(maxAdmin)) {
        const adminVal = typeof p.administracion === 'number' ? p.administracion : 0;
        if (maxAdmin === 0 && adminVal > 0) return false;
        if (maxAdmin > 0 && adminVal > maxAdmin) return false;
      }

      if (filters.selectedAmenities.length > 0) {
        const propAmenities = p.amenidades ?? [];
        const hasAll = filters.selectedAmenities.every((req) =>
          propAmenities.includes(req)
        );
        if (!hasAll) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      switch (filters.sortBy) {
        case 'price_asc':
          return a.precio_cop - b.precio_cop;
        case 'price_desc':
          return b.precio_cop - a.precio_cop;
        case 'area_desc':
          return (b.area_terreno ?? 0) - (a.area_terreno ?? 0);
        case 'recent':
        default: {
          const dateA = a.fecha_publicacion ? Date.parse(a.fecha_publicacion) : 0;
          const dateB = b.fecha_publicacion ? Date.parse(b.fecha_publicacion) : 0;
          return dateB - dateA;
        }
      }
    });
  }, [properties, filters]);

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header lang={lang} onLanguageChange={setLang} t={t} />

      <main
        id="catalog"
        className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8"
      >
        {/* Workspace Title & KPI Strip */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h1
                className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {t.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.heroSubtitle}
              </p>
            </div>

            <div className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
              {t.trmNote}: $
              {new Intl.NumberFormat('es-CO').format(TRM_COP_PER_USD)} COP
            </div>
          </div>

          <KpiStrip
            filtered={filteredProperties}
            totalCount={properties.length}
            lang={lang}
            t={t}
          />
        </div>

        {/* Dashboard Layout: Filter Sidebar + Property Grid */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <FilterSidebar
            filters={filters}
            onChange={setFilters}
            onReset={resetFilters}
            municipalities={municipalities}
            availableAmenities={availableAmenities}
            maxCatalogPrice={maxCatalogPrice}
            activeFilterCount={activeFilterCount}
            resultCount={filteredProperties.length}
            lang={lang}
            t={t}
            mobileOpen={mobileFiltersOpen}
            onCloseMobile={() => setMobileFiltersOpen(false)}
          />

          <div className="flex-1 w-full min-w-0 space-y-5">
            {/* Toolbar: Results Count, Mobile Filter Trigger & Sort */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                  <span>{t.filtersOpenMobile}</span>
                  {activeFilterCount > 0 && (
                    <span className="font-mono text-emerald-700 tabular-nums">
                      ({activeFilterCount})
                    </span>
                  )}
                </button>

                <p className="text-sm text-slate-600 tabular-nums">
                  <span className="font-semibold text-slate-900">
                    {filteredProperties.length}
                  </span>{' '}
                  {t.resultsCount}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <ArrowUpDown
                  className="w-4 h-4 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
                <label htmlFor="sort-select" className="sr-only">
                  {t.sortLabel}
                </label>
                <select
                  id="sort-select"
                  value={filters.sortBy}
                  onChange={(e) =>
                    setFilters({ ...filters, sortBy: e.target.value as SortOption })
                  }
                  className="px-3 py-1.5 text-xs sm:text-sm font-medium bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-emerald-700 cursor-pointer"
                >
                  <option value="recent">{t.sortRecent}</option>
                  <option value="price_asc">{t.sortPriceAsc}</option>
                  <option value="price_desc">{t.sortPriceDesc}</option>
                  <option value="area_desc">{t.sortAreaDesc}</option>
                </select>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div
                aria-busy="true"
                aria-label={t.loadingText}
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              >
                {[1, 2, 3, 4, 5, 6].map((idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
                  >
                    <div className="aspect-[4/3] bg-slate-200" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 w-1/3 bg-slate-200 rounded" />
                      <div className="h-5 w-4/5 bg-slate-200 rounded" />
                      <div className="h-6 w-1/2 bg-slate-200 rounded" />
                      <div className="h-4 w-full bg-slate-100 rounded mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {t.errorTitle}
                </h2>
                <button
                  type="button"
                  onClick={loadCatalog}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  {t.errorRetry}
                </button>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && filteredProperties.length === 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {t.emptyTitle}
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {t.emptyDescription}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  {t.emptyAction}
                </button>
              </div>
            )}

            {/* Property Cards Grid */}
            {!loading && !error && filteredProperties.length > 0 && (
              <div className="space-y-12">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      lang={lang}
                      t={t}
                      onSelect={setSelectedProperty}
                    />
                  ))}
                </div>

                {/* Comparative Charts & Sortable Table */}
                <section
                  id="comparative-section"
                  aria-labelledby="comparative-heading"
                  className="pt-10 border-t border-slate-200 space-y-6"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <h2
                      id="comparative-heading"
                      className="font-display text-xl sm:text-2xl font-bold text-slate-900"
                      style={{ textWrap: 'balance' }}
                    >
                      {t.comparativeSectionTitle}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {t.comparativeSectionSubtitle}
                    </p>
                  </div>

                  <ComparativeAnalytics
                    properties={filteredProperties}
                    lang={lang}
                    t={t}
                    onSelect={setSelectedProperty}
                  />

                  <ComparativeTable
                    properties={filteredProperties}
                    lang={lang}
                    t={t}
                    onSelect={setSelectedProperty}
                  />
                </section>
              </div>
            )}

            {/* Cross-Navigation Block at end of grid */}
            <CrossPortalSection lang={lang} t={t} />
          </div>
        </div>
      </main>

      <Footer lang={lang} t={t} />

      {/* Compact Floating General WhatsApp Button (respects 15% mobile sticky cap) */}
      {!selectedProperty && (
        <a
          href={buildGeneralWhatsAppUrl(lang)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.whatsappScheduleCta}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-lg transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.whatsappScheduleCta}</span>
        </a>
      )}

      {/* Property Deep Detail Modal */}
      <PropertyDetailModal
        property={selectedProperty}
        lang={lang}
        t={t}
        onClose={() => setSelectedProperty(null)}
      />
    </div>
  );
}
