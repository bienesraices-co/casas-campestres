import {
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { translateAmenity, type TranslationBundle } from '../i18n/translations';
import type { CountryHouseProperty, Language } from '../types/property';
import {
  buildPropertyWhatsAppUrl,
  formatArea,
  formatCOP,
  formatUSD,
  hasPositiveNumber,
  hasValue,
} from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface PropertyDetailModalProps {
  property: CountryHouseProperty | null;
  lang: Language;
  t: TranslationBundle;
  onClose: () => void;
}

export function PropertyDetailModal({
  property,
  lang,
  t,
  onClose,
}: PropertyDetailModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [property?.id]);

  useEffect(() => {
    if (!property) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && property.imagenes && property.imagenes.length > 1) {
        setActiveImageIndex((prev) => (prev + 1) % property.imagenes!.length);
      } else if (event.key === 'ArrowLeft' && property.imagenes && property.imagenes.length > 1) {
        setActiveImageIndex((prev) =>
          prev === 0 ? property.imagenes!.length - 1 : prev - 1
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [property, onClose]);

  if (!property) return null;

  const title =
    lang === 'en' && hasValue(property.titulo_en) ? property.titulo_en : property.titulo;

  const description =
    lang === 'en' && hasValue(property.descripcion_en)
      ? property.descripcion_en
      : property.descripcion;

  const saleReason =
    lang === 'en' && hasValue(property.motivo_venta_en)
      ? property.motivo_venta_en
      : property.motivo_venta;

  const constructionPurpose =
    lang === 'en' && hasValue(property.proposito_construccion_en)
      ? property.proposito_construccion_en
      : property.proposito_construccion;

  const images =
    property.imagenes && property.imagenes.length > 0 ? property.imagenes : [];
  const currentImage = images[activeImageIndex] ?? null;

  const entornoLabel =
    property.entorno === 'condominio'
      ? t.condoLabel
      : property.entorno === 'independiente'
        ? t.independentLabel
        : null;

  const metaParts = [
    entornoLabel,
    property.destacada ? t.featuredLabel : null,
    property.negociable ? t.negotiableLabel : null,
    hasValue(property.id) ? `Ref. ${property.id}` : null,
  ].filter((item): item is string => Boolean(item));

  const locationFull = [property.vereda, property.municipio, property.departamento]
    .filter((item): item is string => hasValue(item))
    .join(', ');

  const primaryPrice =
    lang === 'es' ? formatCOP(property.precio_cop) : formatUSD(property.precio_cop);
  const secondaryPrice =
    lang === 'es'
      ? `≈ ${formatUSD(property.precio_cop)} (${t.trmEstLabel})`
      : `≈ ${formatCOP(property.precio_cop)}`;

  const waterSourcesText = Array.isArray(property.fuentes_agua)
    ? property.fuentes_agua.filter(hasValue).join(' · ')
    : hasValue(property.fuentes_agua)
      ? property.fuentes_agua
      : null;

  const utilitiesText = Array.isArray(property.servicios_publicos)
    ? property.servicios_publicos.filter(hasValue).join(' · ')
    : null;

  const techSpecs: Array<{ label: string; value: string; mono?: boolean }> = [
    {
      label: t.landArea,
      value: hasPositiveNumber(property.area_terreno)
        ? formatArea(property.area_terreno)
        : '',
      mono: true,
    },
    {
      label: t.builtArea,
      value: hasPositiveNumber(property.area_construida)
        ? formatArea(property.area_construida)
        : '',
      mono: true,
    },
    {
      label: t.bedroomsFull,
      value: hasPositiveNumber(property.habitaciones)
        ? String(property.habitaciones)
        : '',
      mono: true,
    },
    {
      label: t.bathroomsFull,
      value: hasPositiveNumber(property.banos) ? String(property.banos) : '',
      mono: true,
    },
    {
      label: t.parkingFull,
      value: hasPositiveNumber(property.parqueaderos)
        ? String(property.parqueaderos)
        : '',
      mono: true,
    },
  ];
  if (hasPositiveNumber(property.administracion)) {
    techSpecs.push({
      label: t.adminFeeLabel,
      value:
        lang === 'es'
          ? formatCOP(property.administracion)
          : `${formatUSD(property.administracion)} (${formatCOP(property.administracion)})`,
      mono: true,
    });
  }
  if (hasPositiveNumber(property.unidades_conjunto)) {
    techSpecs.push({
      label: t.builtUnitsLabel,
      value: String(property.unidades_conjunto),
      mono: true,
    });
  }
  if (hasPositiveNumber(property.lotes_totales)) {
    techSpecs.push({
      label: t.totalLotsLabel,
      value: String(property.lotes_totales),
      mono: true,
    });
  }
  if (hasPositiveNumber(property.estrato)) {
    techSpecs.push({ label: t.stratumLabel, value: String(property.estrato), mono: true });
  }
  if (typeof property.antiguedad_anos === 'number' && !Number.isNaN(property.antiguedad_anos)) {
    techSpecs.push({
      label: t.ageYearsLabel,
      value:
        property.antiguedad_anos <= 1
          ? t.newBuildLabel
          : `${property.antiguedad_anos} ${t.yearsUnit}`,
      mono: true,
    });
  }
  if (property.tiene_avaluo === true) {
    techSpecs.push({
      label: t.appraisalValueLabel,
      value: hasPositiveNumber(property.avaluo_valor)
        ? lang === 'es'
          ? formatCOP(property.avaluo_valor)
          : formatUSD(property.avaluo_valor)
        : t.appraisalAvailableOnly,
      mono: hasPositiveNumber(property.avaluo_valor),
    });
  }
  if (hasValue(waterSourcesText)) {
    techSpecs.push({ label: t.waterSourcesLabel, value: waterSourcesText });
  }
  if (hasValue(property.topografia)) {
    techSpecs.push({ label: t.topographyLabel, value: property.topografia });
  }
  if (hasValue(utilitiesText)) {
    techSpecs.push({ label: t.utilitiesLabel, value: utilitiesText });
  }

  const amenities = (property.amenidades ?? []).filter(hasValue);
  const hasStorySection = hasValue(saleReason) || hasValue(constructionPurpose);
  const whatsappUrl = buildPropertyWhatsAppUrl(property, lang);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-property-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-4xl h-dvh sm:h-auto sm:max-h-[92vh] bg-white sm:rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Close Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-slate-200 bg-white shrink-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 min-w-0">
            {metaParts.map((part, idx) => (
              <span key={part} className="inline-flex items-center gap-2 whitespace-nowrap">
                {idx > 0 && (
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                )}
                <span
                  className={
                    part === t.featuredLabel
                      ? 'font-semibold text-emerald-700'
                      : 'font-medium'
                  }
                >
                  {part}
                </span>
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modalClose}
            className="p-2 -mr-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-8">
          {/* Interactive Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <PropertyImage
                src={currentImage}
                alt={title}
                title={title}
                pendingLabel={t.imagesPending}
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex((prev) =>
                        prev === 0 ? images.length - 1 : prev - 1
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-white/90 hover:bg-white text-slate-900 border border-slate-200 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex((prev) => (prev + 1) % images.length)
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-white/90 hover:bg-white text-slate-900 border border-slate-200 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-slate-900/80 text-white font-mono text-xs tabular-nums">
                    {activeImageIndex + 1} {t.modalGalleryCounter} {images.length}
                  </div>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`aspect-[4/3] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                      idx === activeImageIndex
                        ? 'border-emerald-700 ring-2 ring-emerald-700/25'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <PropertyImage src={img} alt={`${title} ${idx + 1}`} title={title} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title, Location & Price Header */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="space-y-1.5 max-w-xl">
              <h2
                id="modal-property-title"
                className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {title}
              </h2>
              {hasValue(locationFull) && (
                <p className="text-sm text-slate-600">{locationFull}</p>
              )}
            </div>

            <div className="md:text-right shrink-0">
              <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {primaryPrice}
              </div>
              <div className="font-mono text-xs sm:text-sm text-slate-500 tabular-nums mt-0.5">
                {secondaryPrice}
              </div>
            </div>
          </div>

          {/* Description */}
          {hasValue(description) && (
            <div className="max-w-3xl">
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line break-words">
                {description}
              </p>
            </div>
          )}

          {/* Technical Specifications Grid */}
          {techSpecs.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                {t.techSpecsTitle}
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50 divide-y sm:divide-y-0 sm:gap-px sm:bg-slate-200">
                {techSpecs.map((item) => (
                  <div
                    key={item.label}
                    className="bg-white p-4 flex flex-col justify-between gap-1"
                  >
                    <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
                    <dd
                      className={`text-sm font-semibold text-slate-900 ${
                        item.mono ? 'font-mono tabular-nums' : ''
                      }`}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Amenities */}
          {amenities.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                {t.amenitiesTitle}
              </h3>
              <ul className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5">
                {amenities.map((amenity) => (
                  <li
                    key={amenity}
                    className="flex items-center gap-2 text-sm text-slate-700"
                  >
                    <Check
                      className="w-4 h-4 text-emerald-700 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{translateAmenity(amenity, lang)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* MANDATORY FINAL SECTION: Motivo de Venta & Fin/Propósito de Construcción */}
          {hasStorySection && (
            <section className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
              <h3 className="font-display text-base font-bold text-slate-900">
                {t.storySectionTitle}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {hasValue(saleReason) && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold text-slate-500">
                      {t.saleReasonTitle}
                    </h4>
                    <p className="text-sm text-slate-800 leading-relaxed">{saleReason}</p>
                  </div>
                )}

                {hasValue(constructionPurpose) && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold text-slate-500">
                      {t.constructionPurposeTitle}
                    </h4>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {constructionPurpose}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Fixed Bottom WhatsApp CTA Bar */}
        <div className="px-5 sm:px-7 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-white border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
          <div className="hidden sm:block min-w-0">
            <div className="text-sm font-semibold text-slate-900 truncate">{title}</div>
            <div className="font-mono text-xs text-slate-500 tabular-nums">
              {primaryPrice} · Ref. {property.slug}
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.whatsappPrimaryCta}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
