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
    {
      key: 'land',
      icon: Maximize2,
      value: hasPositiveNumber(property.area_terreno)
        ? formatArea(property.area_terreno)
        : null,
      placeholder: '2.650 m²',
      label: t.landArea,
    },
    {
      key: 'built',
      icon: Ruler,
      value: hasPositiveNumber(property.area_construida)
        ? formatArea(property.area_construida)
        : null,
      placeholder: '480 m²',
      label: t.builtArea,
    },
    {
      key: 'beds',
      icon: BedDouble,
      value: hasPositiveNumber(property.habitaciones)
        ? `${property.habitaciones} ${t.bedroomsShort}`
        : null,
      placeholder: `4 ${t.bedroomsShort}`,
      label: t.bedroomsFull,
    },
    {
      key: 'baths',
      icon: Bath,
      value: hasPositiveNumber(property.banos)
        ? `${property.banos} ${t.bathroomsShort}`
        : null,
      placeholder: `4 ${t.bathroomsShort}`,
      label: t.bathroomsFull,
    },
    {
      key: 'parking',
      icon: Car,
      value: hasPositiveNumber(property.parqueaderos)
        ? `${property.parqueaderos} ${t.parkingShort}`
        : null,
      placeholder: `4 ${t.parkingShort}`,
      label: t.parkingFull,
    },
  ];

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
          <div className="min-h-4 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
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

          {/* Title & Location */}
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 leading-snug line-clamp-2 min-h-10 group-hover:text-emerald-800 transition-colors">
              {title}
            </h3>
            <p className="text-xs text-slate-500 truncate min-h-4">
              {hasValue(locationLine) ? locationLine : '\u00a0'}
            </p>
          </div>

          {/* Price Block */}
          <div className="pt-1 min-h-[3.5rem]">
            <div className="font-display text-xl font-bold text-slate-900 tabular-nums tracking-tight">
              {primaryPrice}
            </div>
            <div className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
              {secondaryPrice}
            </div>
          </div>

          {/* Fixed-order specs keep missing values from shifting other fields. */}
          <div className="mt-auto pt-3 border-t border-slate-100 min-h-[3.25rem] flex flex-wrap content-start items-center gap-x-4 gap-y-2 text-xs text-slate-600">
            {specs.map((spec) => {
              const Icon = spec.icon;
              return (
                <span
                  key={spec.key}
                  title={spec.label}
                  aria-hidden={spec.value ? undefined : true}
                  className={`inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap ${spec.value ? '' : 'invisible'}`}
                >
                  <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  <span className="font-medium text-slate-700">{spec.value ?? spec.placeholder}</span>
                </span>
              );
            })}
          </div>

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
