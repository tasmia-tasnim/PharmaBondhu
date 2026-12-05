import React from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  ShieldCheck,
  TrendingUp,
  Info,
  XCircle,
} from 'lucide-react';
import { ExpiryStatus, Language } from '../types';
import { t } from '../data/translations';
import { formatExpiryDate } from '../utils/helpers';

export const VerifiedPharmacyBadge: React.FC<{ lang: Language }> = ({ lang }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-1 text-xs font-semibold text-teal-900">
    <ShieldCheck className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
    <span>{t('verifiedPharmacy', lang)}</span>
  </span>
);

export const ExpiryBadge: React.FC<{
  status: ExpiryStatus;
  expiryDate?: string;
  lang: Language;
  compact?: boolean;
}> = ({ status, expiryDate, lang, compact = false }) => {
  const formatted = expiryDate ? formatExpiryDate(expiryDate, lang) : '';

  if (status === 'expired') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 border border-red-300 px-2.5 py-1 text-xs font-bold text-red-900">
        <Ban className="w-3.5 h-3.5 text-red-700 shrink-0" aria-hidden="true" />
        <span>
          {t('expiredBlocked', lang)}
          {formatted && !compact ? ` (${formatted})` : ''}
        </span>
      </span>
    );
  }

  if (status === 'expiring_soon') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 border border-orange-300 px-2.5 py-1 text-xs font-bold text-orange-950">
        <Clock className="w-3.5 h-3.5 text-orange-700 shrink-0" aria-hidden="true" />
        <span>
          {t('expiringSoon', lang)}
          {formatted && !compact ? ` • ${formatted}` : ''}
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-900">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
      <span>
        {formatted
          ? `${lang === 'bn' ? 'মেয়াদ' : 'Exp'}: ${formatted}`
          : t('safeBatch', lang)}
      </span>
    </span>
  );
};

export const OverpricedBadge: React.FC<{ lang: Language; diff: number }> = ({ lang, diff }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 border border-rose-300 px-2.5 py-1 text-xs font-bold text-rose-900">
    <TrendingUp className="w-3.5 h-3.5 text-rose-700 shrink-0" aria-hidden="true" />
    <span>
      {t('aboveMrp', lang)} (+৳{diff})
    </span>
  </span>
);

export const StockOutBadge: React.FC<{ lang: Language }> = ({ lang }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-800">
    <XCircle className="w-3.5 h-3.5 text-slate-700 shrink-0" aria-hidden="true" />
    <span>{t('outOfStock', lang)}</span>
  </span>
);

export const MedicalSafetyCallout: React.FC<{ lang: Language; compact?: boolean }> = ({
  lang,
  compact = false,
}) => (
  <div
    role="note"
    className={`flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-300/80 text-amber-950 ${
      compact ? 'px-3 py-2 text-xs' : 'px-3.5 py-3 text-sm'
    }`}
  >
    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
    <p className="font-medium leading-snug">{t('safetyNote', lang)}</p>
  </div>
);

export const DrugSourcePill: React.FC<{ lang: Language }> = ({ lang }) => (
  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 bg-teal-50/90 border border-teal-200 rounded-lg px-2.5 py-1">
    <Info className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
    <span>{t('verifiedDrugSource', lang)}</span>
  </div>
);
