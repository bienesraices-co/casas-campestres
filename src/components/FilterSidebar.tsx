import { RotateCcw, Search, X } from 'lucide-react';
import { translateAmenity, type TranslationBundle } from '../i18n/translations';
import type { AgeFilter, EnvironmentType, FilterState, Language } from '../types/property';
import { formatCompactCOP, formatCompactUSD } from '../utils/formatters';

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  municipalities: string[];
  availableAmenities: string[];
  maxCatalogPrice: number;
  activeFilterCount: number;
  resultCount: number;
  lang: Language;
  t: TranslationBundle;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  municipalities,
  availableAmenities,
  maxCatalogPrice,
  activeFilterCount,
  resultCount,
  lang,
  t,
  mobileOpen,
  onCloseMobile,
}: FilterSidebarProps) {
  const update = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const toggleAmenity = (amenity: string) => {
    const exists = filters.selectedAmenities.includes(amenity);
    const next = exists
      ? filters.selectedAmenities.filter((a) => a !== amenity)
      : [...filters.selectedAmenities, amenity];
    update('selectedAmenities', next);
  };

  const sliderMaxValue = filters.maxPriceCop
    ? Math.min(Number(filters.maxPriceCop) || maxCatalogPrice, maxCatalogPrice)
    : maxCatalogPrice;

  const filterFormContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-display text-sm font-bold text-slate-900 truncate">
            {t.filtersTitle}
          </h2>
          {activeFilterCount > 0 && (
            <span className="font-mono text-xs text-emerald-700 font-semibold tabular-nums">
              ({activeFilterCount})
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.filtersReset}</span>
          </button>
        )}
      </div>

      {/* Search */}
      <div className="space-y-2">
        <label htmlFor="filter-search" className="block text-xs font-semibold text-slate-700">
          {t.searchLabel}
        </label>
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="filter-search"
            type="text"
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 transition-colors"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => update('search', '')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Municipality */}
      <div className="space-y-2">
        <label htmlFor="filter-municipality" className="block text-xs font-semibold text-slate-700">
          {t.municipalityLabel}
        </label>
        <select
          id="filter-municipality"
          value={filters.municipio}
          onChange={(e) => update('municipio', e.target.value)}
          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 transition-colors cursor-pointer"
        >
          <option value="all">{t.allMunicipalities}</option>
          {municipalities.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700">{t.priceRangeLabel}</span>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            ≤ {lang === 'es' ? formatCompactCOP(sliderMaxValue) : formatCompactUSD(sliderMaxValue)}
          </span>
        </div>

        <input
          type="range"
          aria-label="Maximum price slider"
          min={800_000_000}
          max={maxCatalogPrice}
          step={100_000_000}
          value={sliderMaxValue}
          onChange={(e) => {
            const val = Number(e.target.value);
            update('maxPriceCop', val >= maxCatalogPrice ? '' : String(val));
          }}
          className="w-full accent-emerald-700 cursor-pointer"
        />

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={50_000_000}
            value={filters.minPriceCop}
            onChange={(e) => update('minPriceCop', e.target.value)}
            placeholder={t.priceMinPlaceholder}
            aria-label={t.priceMinPlaceholder}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-emerald-700"
          />
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={50_000_000}
            value={filters.maxPriceCop}
            onChange={(e) => update('maxPriceCop', e.target.value)}
            placeholder={t.priceMaxPlaceholder}
            aria-label={t.priceMaxPlaceholder}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-emerald-700"
          />
        </div>
      </div>

      {/* Bedrooms */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-slate-700">{t.bedroomsLabel}</span>
        <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-lg">
          {[0, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => update('minBedrooms', num)}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                filters.minBedrooms === num
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {num === 0 ? t.anyOption : `${num}+`}
            </button>
          ))}
        </div>
      </div>

      {/* Bathrooms */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-slate-700">{t.bathroomsLabel}</span>
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
          {[0, 2, 3, 4].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => update('minBathrooms', num)}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                filters.minBathrooms === num
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {num === 0 ? t.anyOption : `${num}+`}
            </button>
          ))}
        </div>
      </div>

      {/* Environment */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-slate-700">{t.environmentLabel}</span>
        <div className="flex flex-col gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              ['all', t.envAll],
              ['condominio', t.envCondo],
              ['independiente', t.envIndependent],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => update('entorno', value as 'all' | EnvironmentType)}
              className={`px-3 py-1.5 text-xs font-medium text-left rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                filters.entorno === value
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Age */}
      <div className="space-y-2">
        <label htmlFor="filter-age" className="block text-xs font-semibold text-slate-700">
          {t.ageLabel}
        </label>
        <select
          id="filter-age"
          value={filters.age}
          onChange={(e) => update('age', e.target.value as AgeFilter)}
          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-700 cursor-pointer"
        >
          <option value="all">{t.ageAll}</option>
          <option value="nueva">{t.ageNew}</option>
          <option value="2_a_10">{t.ageMid}</option>
          <option value="mas_de_10">{t.ageOld}</option>
        </select>
      </div>

      {/* Max Admin Fee */}
      <div className="space-y-2">
        <label htmlFor="filter-admin" className="block text-xs font-semibold text-slate-700">
          {t.adminMaxLabel}
        </label>
        <select
          id="filter-admin"
          value={filters.maxAdminCop}
          onChange={(e) => update('maxAdminCop', e.target.value)}
          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-700 cursor-pointer"
        >
          <option value="">{t.adminAny}</option>
          <option value="0">{t.adminNone}</option>
          <option value="800000">{t.adminUpTo} $800.000 COP</option>
          <option value="1200000">{t.adminUpTo} $1.200.000 COP</option>
          <option value="1600000">{t.adminUpTo} $1.600.000 COP</option>
        </select>
      </div>

      {/* Appraisal Toggle */}
      <div className="pt-1">
        <label className="flex items-center justify-between gap-3 cursor-pointer py-1.5">
          <span className="text-xs font-semibold text-slate-700">{t.appraisalToggle}</span>
          <input
            type="checkbox"
            checked={filters.onlyWithAppraisal}
            onChange={(e) => update('onlyWithAppraisal', e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700 cursor-pointer"
          />
        </label>
      </div>

      {/* Amenities */}
      {availableAmenities.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-slate-200">
          <span className="block text-xs font-semibold text-slate-700">{t.amenitiesLabel}</span>
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {availableAmenities.map((amenity) => {
              const checked = filters.selectedAmenities.includes(amenity);
              return (
                <label
                  key={amenity}
                  className="flex items-center gap-2.5 py-1 text-xs text-slate-700 hover:text-slate-900 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAmenity(amenity)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700 cursor-pointer"
                  />
                  <span className="truncate">{translateAmenity(amenity, lang)}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[276px] shrink-0">
        <div className="sticky top-22 bg-white border border-slate-200 rounded-xl p-5 max-h-[calc(100vh-6.5rem)] overflow-y-auto">
          {filterFormContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={t.filtersTitle}
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative w-full max-w-sm bg-white h-dvh overflow-y-auto p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-end mb-2">
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label={t.modalClose}
                  className="p-2 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {filterFormContent}
            </div>

            <div className="sticky bottom-0 pt-4 mt-6 bg-white border-t border-slate-200">
              <button
                type="button"
                onClick={onCloseMobile}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                {t.filtersApplyMobile} ({resultCount})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
