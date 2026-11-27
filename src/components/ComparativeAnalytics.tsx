import { useMemo, useState } from 'react';
import type { TranslationBundle } from '../i18n/translations';
import type { CountryHouseProperty, Language } from '../types/property';
import {
  formatArea,
  formatCOP,
  formatCompactCOP,
  formatCompactUSD,
  formatUSD,
  hasPositiveNumber,
  hasValue,
} from '../utils/formatters';

interface ComparativeAnalyticsProps {
  properties: CountryHouseProperty[];
  lang: Language;
  t: TranslationBundle;
  onSelect: (property: CountryHouseProperty) => void;
}

type BarMetric = 'total' | 'per_sqm';

export function ComparativeAnalytics({
  properties,
  lang,
  t,
  onSelect,
}: ComparativeAnalyticsProps) {
  const [barMetric, setBarMetric] = useState<BarMetric>('total');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const barItems = useMemo(() => {
    const mapped = properties
      .map((p) => {
        const built = hasPositiveNumber(p.area_construida) ? p.area_construida : null;
        const pricePerSqm = built ? Math.round(p.precio_cop / built) : null;
        const value = barMetric === 'total' ? p.precio_cop : pricePerSqm;
        return {
          property: p,
          value,
          title:
            lang === 'en' && hasValue(p.titulo_en) ? p.titulo_en : p.titulo,
        };
      })
      .filter((item): item is { property: CountryHouseProperty; value: number; title: string } =>
        item.value !== null && item.value > 0
      )
      .sort((a, b) => b.value - a.value);

    const maxVal = mapped.length > 0 ? Math.max(...mapped.map((m) => m.value)) : 1;
    return { items: mapped, maxVal };
  }, [properties, barMetric, lang]);

  const scatterData = useMemo(() => {
    const valid = properties.filter((p) => hasPositiveNumber(p.area_terreno));
    if (valid.length === 0) {
      return {
        points: [],
        minX: 0,
        maxX: 5000,
        minY: 0,
        maxY: 4_000_000_000,
      };
    }

    const xs = valid.map((p) => p.area_terreno as number);
    const ys = valid.map((p) => p.precio_cop);

    const rawMinX = Math.min(...xs);
    const rawMaxX = Math.max(...xs);
    const rawMinY = Math.min(...ys);
    const rawMaxY = Math.max(...ys);

    const padX = Math.max(300, (rawMaxX - rawMinX) * 0.14);
    const padY = Math.max(250_000_000, (rawMaxY - rawMinY) * 0.16);

    return {
      points: valid,
      minX: Math.max(0, rawMinX - padX),
      maxX: rawMaxX + padX,
      minY: Math.max(0, rawMinY - padY),
      maxY: rawMaxY + padY,
    };
  }, [properties]);

  if (properties.length === 0) return null;

  const hoveredScatterProperty =
    scatterData.points.find((p) => p.id === hoveredId) ?? null;

  const formatBarValue = (copValue: number) => {
    if (barMetric === 'total') {
      return lang === 'es'
        ? formatCompactCOP(copValue)
        : formatCompactUSD(copValue);
    }
    return lang === 'es'
      ? `${formatCompactCOP(copValue)}/m²`
      : `${formatUSD(copValue)}/m²`;
  };

  // SVG coordinate system for scatter plot
  const svgW = 540;
  const svgH = 290;
  const padLeft = 68;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 38;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;

  const getX = (land: number) => {
    const span = scatterData.maxX - scatterData.minX || 1;
    return padLeft + ((land - scatterData.minX) / span) * plotW;
  };

  const getY = (price: number) => {
    const span = scatterData.maxY - scatterData.minY || 1;
    return padTop + plotH - ((price - scatterData.minY) / span) * plotH;
  };

  const yTicks = [0, 0.33, 0.66, 1].map((ratio) => {
    const val =
      scatterData.minY + (scatterData.maxY - scatterData.minY) * ratio;
    return { val, y: getY(val) };
  });

  const xTicks = [0, 0.5, 1].map((ratio) => {
    const val = Math.round(
      scatterData.minX + (scatterData.maxX - scatterData.minX) * ratio
    );
    return { val, x: getX(val) };
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Chart 1: Horizontal Comparative Bar Chart */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {barMetric === 'total'
                ? t.chartsPriceCompareTitle
                : t.chartsPricePerSqmTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.chartsClickHint}</p>
          </div>

          <div
            role="group"
            aria-label="Chart metric"
            className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg shrink-0"
          >
            <button
              type="button"
              onClick={() => setBarMetric('total')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                barMetric === 'total'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.tableColPrice}
            </button>
            <button
              type="button"
              onClick={() => setBarMetric('per_sqm')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                barMetric === 'per_sqm'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.tableColPricePerSqm}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {barItems.items.map(({ property, value, title }) => {
            const pct = Math.max(8, Math.round((value / barItems.maxVal) * 100));
            const isCondo = property.entorno === 'condominio';
            const isHovered = hoveredId === property.id;

            return (
              <button
                key={property.id}
                type="button"
                onClick={() => onSelect(property)}
                onMouseEnter={() => setHoveredId(property.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="w-full text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-md"
              >
                <div className="flex items-baseline justify-between gap-3 text-xs mb-1">
                  <span className="font-medium text-slate-800 group-hover:text-emerald-800 truncate">
                    {title}{' '}
                    <span className="text-slate-400 font-normal">
                      · {property.municipio}
                    </span>
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                    {formatBarValue(value)}
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-sm overflow-hidden">
                  <div
                    className={`h-full rounded-sm transition-all duration-200 ${
                      isCondo
                        ? isHovered
                          ? 'bg-emerald-600'
                          : 'bg-emerald-700'
                        : isHovered
                          ? 'bg-slate-700'
                          : 'bg-slate-900'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Explicit Color + Text Legend */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-2.5 rounded-xs bg-emerald-700 inline-block" aria-hidden="true" />
            <span>{t.condoLabel}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-2.5 rounded-xs bg-slate-900 inline-block" aria-hidden="true" />
            <span>{t.independentLabel}</span>
          </span>
        </div>
      </div>

      {/* Chart 2: Interactive Land Area vs. Price Scatter Plot */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {t.chartsScatterTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.chartsScatterXLabel} · {t.chartsScatterYLabel}
            </p>
          </div>

          {hoveredScatterProperty && (
            <div className="text-right text-xs">
              <div className="font-semibold text-slate-900 truncate max-w-[220px]">
                {lang === 'en' && hasValue(hoveredScatterProperty.titulo_en)
                  ? hoveredScatterProperty.titulo_en
                  : hoveredScatterProperty.titulo}
              </div>
              <div className="font-mono text-slate-600 tabular-nums">
                {lang === 'es'
                  ? formatCOP(hoveredScatterProperty.precio_cop)
                  : formatUSD(hoveredScatterProperty.precio_cop)}{' '}
                · {formatArea(hoveredScatterProperty.area_terreno as number)}
              </div>
            </div>
          )}
        </div>

        <div className="w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label={t.chartsScatterTitle}
          >
            {/* Horizontal grid lines & Y axis labels */}
            {yTicks.map((tick, idx) => (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={tick.y}
                  x2={svgW - padRight}
                  y2={tick.y}
                  stroke="#E2E8F0"
                  strokeDasharray={idx === 0 ? undefined : '3 3'}
                />
                <text
                  x={padLeft - 8}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {lang === 'es'
                    ? formatCompactCOP(tick.val).replace(' COP', '')
                    : formatCompactUSD(tick.val).replace(' USD', '')}
                </text>
              </g>
            ))}

            {/* X axis labels */}
            {xTicks.map((tick, idx) => (
              <g key={idx}>
                <line
                  x1={tick.x}
                  y1={padTop + plotH}
                  x2={tick.x}
                  y2={padTop + plotH + 4}
                  stroke="#CBD5E1"
                />
                <text
                  x={tick.x}
                  y={padTop + plotH + 18}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {new Intl.NumberFormat('es-CO').format(tick.val)} m²
                </text>
              </g>
            ))}

            {/* Data points */}
            {scatterData.points.map((p) => {
              const cx = getX(p.area_terreno as number);
              const cy = getY(p.precio_cop);
              const isCondo = p.entorno === 'condominio';
              const isHovered = hoveredId === p.id;
              const label =
                lang === 'en' && hasValue(p.titulo_en) ? p.titulo_en : p.titulo;

              return (
                <g
                  key={p.id}
                  className="cursor-pointer"
                  onClick={() => onSelect(p)}
                  onMouseEnter={() => setHoveredId(p.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 13 : 10}
                    fill="transparent"
                  />
                  {isCondo ? (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 7.5 : 6}
                      fill={isHovered ? '#16A34A' : '#15803D'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  ) : (
                    <rect
                      x={cx - (isHovered ? 6.5 : 5)}
                      y={cy - (isHovered ? 6.5 : 5)}
                      width={isHovered ? 13 : 10}
                      height={isHovered ? 13 : 10}
                      rx="2"
                      fill={isHovered ? '#334155' : '#0F172A'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  )}
                  <title>
                    {`${label} (${p.municipio}) — ${
                      lang === 'es'
                        ? formatCOP(p.precio_cop)
                        : formatUSD(p.precio_cop)
                    } · ${formatArea(p.area_terreno as number)}`}
                  </title>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Shape + Color Legend */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full bg-emerald-700 inline-block"
                aria-hidden="true"
              />
              <span>{t.condoLabel}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-xs bg-slate-900 inline-block"
                aria-hidden="true"
              />
              <span>{t.independentLabel}</span>
            </span>
          </div>
          <span className="text-[11px] text-slate-400">{t.chartsClickHint}</span>
        </div>
      </div>
    </div>
  );
}
