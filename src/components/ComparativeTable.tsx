import { ArrowDown, ArrowUp, ArrowUpDown, MessageCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { TranslationBundle } from '../i18n/translations';
import type { CountryHouseProperty, Language } from '../types/property';
import {
  buildPropertyWhatsAppUrl,
  formatArea,
  formatCOP,
  formatCompactCOP,
  formatCompactUSD,
  formatUSD,
  hasPositiveNumber,
  hasValue,
} from '../utils/formatters';

interface ComparativeTableProps {
  properties: CountryHouseProperty[];
  lang: Language;
  t: TranslationBundle;
  onSelect: (property: CountryHouseProperty) => void;
}

type SortKey =
  | 'titulo'
  | 'entorno'
  | 'precio_cop'
  | 'area_terreno'
  | 'area_construida'
  | 'price_per_sqm'
  | 'habitaciones'
  | 'administracion'
  | 'tiene_avaluo';

type SortDirection = 'asc' | 'desc';

export function ComparativeTable({
  properties,
  lang,
  t,
  onSelect,
}: ComparativeTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('precio_cop');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'titulo' || key === 'entorno' ? 'asc' : 'desc');
    }
  };

  const sortedRows = useMemo(() => {
    const getPricePerSqm = (p: CountryHouseProperty) =>
      hasPositiveNumber(p.area_construida)
        ? p.precio_cop / p.area_construida
        : 0;

    return [...properties].sort((a, b) => {
      const factor = sortDir === 'asc' ? 1 : -1;

      switch (sortKey) {
        case 'titulo': {
          const titleA = lang === 'en' && hasValue(a.titulo_en) ? a.titulo_en : a.titulo;
          const titleB = lang === 'en' && hasValue(b.titulo_en) ? b.titulo_en : b.titulo;
          return titleA.localeCompare(titleB, lang) * factor;
        }
        case 'entorno': {
          const envA = a.entorno ?? '';
          const envB = b.entorno ?? '';
          return envA.localeCompare(envB, lang) * factor;
        }
        case 'precio_cop':
          return (a.precio_cop - b.precio_cop) * factor;
        case 'area_terreno':
          return ((a.area_terreno ?? 0) - (b.area_terreno ?? 0)) * factor;
        case 'area_construida':
          return ((a.area_construida ?? 0) - (b.area_construida ?? 0)) * factor;
        case 'price_per_sqm':
          return (getPricePerSqm(a) - getPricePerSqm(b)) * factor;
        case 'habitaciones':
          return ((a.habitaciones ?? 0) - (b.habitaciones ?? 0)) * factor;
        case 'administracion':
          return ((a.administracion ?? 0) - (b.administracion ?? 0)) * factor;
        case 'tiene_avaluo':
          return ((a.tiene_avaluo ? 1 : 0) - (b.tiene_avaluo ? 1 : 0)) * factor;
        default:
          return 0;
      }
    });
  }, [properties, sortKey, sortDir, lang]);

  if (properties.length === 0) return null;

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
    );
  };

  const columns: Array<{
    key: SortKey;
    label: string;
    align: 'left' | 'right';
  }> = [
    { key: 'titulo', label: t.tableColProperty, align: 'left' },
    { key: 'entorno', label: t.tableColEnvironment, align: 'left' },
    { key: 'precio_cop', label: t.tableColPrice, align: 'right' },
    { key: 'area_terreno', label: t.tableColLand, align: 'right' },
    { key: 'area_construida', label: t.tableColBuilt, align: 'right' },
    { key: 'price_per_sqm', label: t.tableColPricePerSqm, align: 'right' },
    { key: 'habitaciones', label: t.tableColBedBath, align: 'right' },
    { key: 'administracion', label: t.tableColAdmin, align: 'right' },
    { key: 'tiene_avaluo', label: t.tableColAppraisal, align: 'left' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <h3 className="font-display text-base font-bold text-slate-900">
          {t.tableTitle}
        </h3>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {sortedRows.length} {t.resultsCount}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
              {columns.map((col) => {
                const isActive = sortKey === col.key;
                const ariaSort = isActive
                  ? sortDir === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none';

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={`px-4 py-3 text-xs font-semibold text-slate-600 whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className={`inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap ${
                        col.align === 'right' ? 'flex-row-reverse' : ''
                      } ${isActive ? 'text-slate-900' : ''}`}
                    >
                      <span>{col.label}</span>
                      {renderSortIcon(col.key)}
                    </button>
                  </th>
                );
              })}
              <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-slate-600 whitespace-nowrap">
                WhatsApp
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {sortedRows.map((p) => {
              const title =
                lang === 'en' && hasValue(p.titulo_en) ? p.titulo_en : p.titulo;
              const entornoText =
                p.entorno === 'condominio'
                  ? t.condoLabel
                  : p.entorno === 'independiente'
                    ? t.independentLabel
                    : '—';

              const builtArea = hasPositiveNumber(p.area_construida)
                ? p.area_construida
                : null;
              const pricePerSqm = builtArea ? Math.round(p.precio_cop / builtArea) : null;

              const bedBath =
                hasPositiveNumber(p.habitaciones) || hasPositiveNumber(p.banos)
                  ? `${hasPositiveNumber(p.habitaciones) ? p.habitaciones : '—'} / ${
                      hasPositiveNumber(p.banos) ? p.banos : '—'
                    }`
                  : '—';

              return (
                <tr
                  key={p.id}
                  onClick={() => onSelect(p)}
                  className="hover:bg-slate-50/90 transition-colors cursor-pointer group"
                >
                  <td className="px-4 py-3.5 min-w-[220px]">
                    <div className="font-medium text-sm text-slate-900 group-hover:text-emerald-800 transition-colors line-clamp-1">
                      {title}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {[p.municipio, p.vereda].filter(hasValue).join(' · ')}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                    {entornoText}
                  </td>

                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {lang === 'es'
                        ? formatCompactCOP(p.precio_cop)
                        : formatCompactUSD(p.precio_cop)}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {lang === 'es'
                        ? formatUSD(p.precio_cop)
                        : formatCOP(p.precio_cop)}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    {hasPositiveNumber(p.area_terreno) ? formatArea(p.area_terreno) : '—'}
                  </td>

                  <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    {builtArea ? formatArea(builtArea) : '—'}
                  </td>

                  <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    {pricePerSqm
                      ? lang === 'es'
                        ? `${formatCompactCOP(pricePerSqm)}/m²`
                        : `${formatUSD(pricePerSqm)}/m²`
                      : '—'}
                  </td>

                  <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    {bedBath}
                  </td>

                  <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    {hasPositiveNumber(p.administracion)
                      ? lang === 'es'
                        ? formatCOP(p.administracion)
                        : formatUSD(p.administracion)
                      : '—'}
                  </td>

                  <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                    {p.tiene_avaluo
                      ? hasPositiveNumber(p.avaluo_valor)
                        ? lang === 'es'
                          ? formatCompactCOP(p.avaluo_valor)
                          : formatCompactUSD(p.avaluo_valor)
                        : t.tableHasAppraisal
                      : '—'}
                  </td>

                  <td
                    className="px-4 py-3.5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a
                      href={buildPropertyWhatsAppUrl(p, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp ${title}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-emerald-700 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
