import { MessageCircle } from 'lucide-react';
import { OTHER_PORTALS, WHATSAPP_DISPLAY } from '../config/portals';
import type { TranslationBundle } from '../i18n/translations';
import type { Language } from '../types/property';
import { buildGeneralWhatsAppUrl } from '../utils/formatters';

interface FooterProps {
  lang: Language;
  t: TranslationBundle;
}

export function Footer({ lang, t }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer
      id="advisory-footer"
      className="mt-16 bg-white border-t border-slate-200"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div className="space-y-2">
            <div className="font-display text-lg font-bold text-slate-900">
              {t.brandName}
            </div>
            <p className="text-sm text-slate-600 max-w-xs">{t.footerTagline}</p>
            <p className="text-xs text-slate-500">{t.footerCatalogNote}</p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-900">
              {t.otherPortalsTitle}
            </h3>
            <ul className="space-y-1.5">
              {OTHER_PORTALS.map((portal) => (
                <li key={portal.id}>
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-slate-600 hover:text-emerald-700 hover:underline underline-offset-4 transition-colors"
                  >
                    {lang === 'es' ? portal.titleEs : portal.titleEn}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-900">
              {t.footerDirectLine}
            </h3>
            <a
              href={buildGeneralWhatsAppUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">{WHATSAPP_DISPLAY}</span>
            </a>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <span>
            © {year} {t.brandName}. {t.footerRights}
          </span>
          <span>{t.trmNote}</span>
        </div>
      </div>
    </footer>
  );
}
