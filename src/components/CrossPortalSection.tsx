import { ArrowUpRight, Building2, Map, Tractor, Warehouse } from 'lucide-react';
import { OTHER_PORTALS, type PortalLink } from '../config/portals';
import type { TranslationBundle } from '../i18n/translations';
import type { Language } from '../types/property';

interface CrossPortalSectionProps {
  lang: Language;
  t: TranslationBundle;
}

const PORTAL_ICONS: Record<PortalLink['id'], typeof Map> = {
  lotes: Map,
  fincas: Tractor,
  bodegas: Warehouse,
  comercial: Building2,
};

export function CrossPortalSection({ lang, t }: CrossPortalSectionProps) {
  return (
    <section
      id="other-portals"
      aria-labelledby="other-portals-heading"
      className="pt-12 border-t border-slate-200 space-y-6"
    >
      <div className="space-y-1.5 max-w-2xl">
        <h2
          id="other-portals-heading"
          className="font-display text-xl sm:text-2xl font-bold text-slate-900"
          style={{ textWrap: 'balance' }}
        >
          {t.otherPortalsTitle}
        </h2>
        <p className="text-sm text-slate-600">{t.otherPortalsSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {OTHER_PORTALS.map((portal) => {
          const Icon = PORTAL_ICONS[portal.id];
          const title = lang === 'es' ? portal.titleEs : portal.titleEn;
          const subtitle = lang === 'es' ? portal.subtitleEs : portal.subtitleEn;

          return (
            <a
              key={portal.id}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 group-hover:text-emerald-700 group-hover:border-emerald-200 group-hover:bg-emerald-50/60 transition-colors">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                    {title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{subtitle}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-emerald-700 pt-2 border-t border-slate-100">
                <span>{t.openPortal}</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
