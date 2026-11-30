import type { TranslationBundle } from '../i18n/translations';
import type { CountryHouseProperty, Language } from '../types/property';
import {
  formatArea,
  formatCompactCOP,
  formatCompactUSD,
  hasPositiveNumber,
} from '../utils/formatters';

interface KpiStripProps {
  filtered: CountryHouseProperty[];
  totalCount: number;
  lang: Language;
  t: TranslationBundle;
}

export function KpiStrip({ filtered, totalCount, lang, t }: KpiStripProps) {
  const prices = filtered.map((p) => p.precio_cop).filter((n) => n > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : null;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : null;

  const municipalities = Array.from(
    new Set(filtered.map((p) => p.municipio).filter(Boolean))
  );

  const landAreas = filtered
    .map((p) => p.area_terreno)
    .filter((a): a is number => hasPositiveNumber(a));
  const avgLand =
    landAreas.length > 0
      ? Math.round(landAreas.reduce((sum, a) => sum + a, 0) / landAreas.length)
      : null;

  const condoCount = filtered.filter((p) => p.entorno === 'condominio').length;

  const formatPriceRange = () => {
    if (minPrice === null || maxPrice === null) return '—';
    const formatFn = lang === 'es' ? formatCompactCOP : formatCompactUSD;
    if (minPrice === maxPrice) return formatFn(minPrice);
    return `${formatFn(minPrice)} – ${formatFn(maxPrice)}`;
  };

  return (
    <section
      aria-label="Resumen del catálogo"
      className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-slate-200"
    >
      <div className="p-3.5 sm:p-5 flex flex-col justify-between gap-1">
        <span className="text-xs font-medium text-slate-500">{t.kpiAvailable}</span>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
            {filtered.length}
          </span>
          <span className="text-xs text-slate-500 tabular-nums">
            / {totalCount} {t.kpiOfCatalog}
          </span>
        </div>
      </div>

      <div className="p-3.5 sm:p-5 flex flex-col justify-between gap-1">
        <span className="text-xs font-medium text-slate-500">{t.kpiPriceRange}</span>
        <div className="font-display text-sm sm:text-xl font-bold text-slate-900 tabular-nums leading-tight line-clamp-2">
          {formatPriceRange()}
        </div>
      </div>

      <div className="p-3.5 sm:p-5 flex flex-col justify-between gap-1">
        <span className="text-xs font-medium text-slate-500">{t.kpiMunicipalities}</span>
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums shrink-0">
            {municipalities.length}
          </span>
          {municipalities.length > 0 && (
            <span className="text-xs text-slate-500 truncate">
              {municipalities.slice(0, 3).join(' · ')}
              {municipalities.length > 3 ? ` +${municipalities.length - 3}` : ''}
            </span>
          )}
        </div>
      </div>

      <div className="p-3.5 sm:p-5 flex flex-col justify-between gap-1">
        <span className="text-xs font-medium text-slate-500">{t.kpiAvgLand}</span>
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
            {avgLand !== null ? formatArea(avgLand) : '—'}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-500 tabular-nums">
            · {condoCount} {t.kpiInCondo}
          </span>
        </div>
      </div>
    </section>
  );
}
