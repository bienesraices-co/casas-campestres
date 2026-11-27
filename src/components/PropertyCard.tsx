import { ArrowUpRight, Bath, BedDouble, Car, Maximize2, Ruler } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { CountryHouseProperty, Language } from '../types/property';
import {
  formatArea,
  formatCOP,
  formatUSD,
  hasPositiveNumber,
  hasValue,
} from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface PropertyCardProps {
  property: CountryHouseProperty;
  lang: Language;
  t: TranslationBundle;
  onSelect: (property: CountryHouseProperty) => void;
}

export function PropertyCard({ property, lang, t, onSelect }: PropertyCardProps) {
  const title =
    lang === 'en' && hasValue(property.titulo_en) ? property.titulo_en : property.titulo;

  const primaryImage =
    property.imagenes && property.imagenes.length > 0 ? property.imagenes[0] : null;

  const entornoLabel =
    property.entorno === 'condominio'
      ? t.condoLabel
      : property.entorno === 'independiente'
        ? t.independentLabel
        : null;

  const kickerParts = [
    entornoLabel,
    property.destacada ? t.featuredLabel : null,
    property.negociable ? t.negotiableLabel : null,
  ].filter((item): item is string => Boolean(item));

  const locationLine = [property.municipio, property.vereda]
    .filter((part): part is string => hasValue(part))
    .join(' · ');

  const primaryPrice =
    lang === 'es' ? formatCOP(property.precio_cop) : formatUSD(property.precio_cop);
  const secondaryPrice =
    lang === 'es'
      ? `≈ ${formatUSD(property.precio_cop)} · ${t.trmEstLabel}`
      : `≈ ${formatCOP(property.precio_cop)}`;

  const specs = [
    hasPositiveNumber(property.area_terreno)
      ? {
          key: 'land',
          icon: Maximize2,
          value: formatArea(property.area_terreno),
          label: t.landArea,
        }
      : null,
    hasPositiveNumber(property.area_construida)
      ? {
          key: 'built',
          icon: Ruler,
          value: formatArea(property.area_construida),
          label: t.builtArea,
        }
      : null,
    hasPositiveNumber(property.habitaciones)
      ? {
          key: 'beds',
          icon: BedDouble,
          value: `${property.habitaciones} ${t.bedroomsShort}`,
          label: t.bedroomsFull,
        }
      : null,
    hasPositiveNumber(property.banos)
      ? {
          key: 'baths',
          icon: Bath,
          value: `${property.banos} ${t.bathroomsShort}`,
          label: t.bathroomsFull,
        }
      : null,
    hasPositiveNumber(property.parqueaderos)
      ? {
          key: 'parking',
          icon: Car,
          value: `${property.parqueaderos} ${t.parkingShort}`,
          label: t.parkingFull,
        }
      : null,
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col">
      <button
        type="button"
        onClick={() => onSelect(property)}
        className="text-left flex flex-col flex-1 w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700"
      >
        {/* 4:3 Image Frame */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          <PropertyImage
            src={primaryImage}
            alt={title}
            title={title}
            pendingLabel={t.imagesPending}
            className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </div>

        {/* Card Body */}
        <div className="p-5 flex flex-col flex-1 gap-3">
          {/* Unboxed typographic contextual metadata */}
          {kickerParts.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
              {kickerParts.map((part, idx) => (
                <span key={part} className="inline-flex items-center gap-1.5">
                  {idx > 0 && (
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span
                    className={
                      part === t.featuredLabel
                        ? 'font-semibold text-emerald-700'
                        : 'font-medium text-slate-500'
                    }
                  >
                    {part}
                  </span>
                </span>
              ))}
            </div>
          )}

          {/* Title & Location */}
          <div className="space-y-1">
            <h3 className="font-display text-base font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-emerald-800 transition-colors">
              {title}
            </h3>
            {hasValue(locationLine) && (
              <p className="text-xs text-slate-500 truncate">{locationLine}</p>
            )}
          </div>

          {/* Price Block */}
          <div className="pt-1">
            <div className="font-display text-xl font-bold text-slate-900 tabular-nums tracking-tight">
              {primaryPrice}
            </div>
            <div className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
              {secondaryPrice}
            </div>
          </div>

          {/* Strict Conditional Specs Row */}
          {specs.length > 0 && (
            <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
              {specs.map((spec) => {
                const Icon = spec.icon;
                return (
                  <span
                    key={spec.key}
                    title={spec.label}
                    className="inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap"
                  >
                    <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span className="font-medium text-slate-700">{spec.value}</span>
                  </span>
                );
              })}
            </div>
          )}

          {/* Action Cue */}
          <div className="pt-2 flex items-center justify-between text-xs font-semibold text-emerald-700">
            <span>{t.viewDetails}</span>
            <ArrowUpRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </div>
        </div>
      </button>
    </article>
  );
}
