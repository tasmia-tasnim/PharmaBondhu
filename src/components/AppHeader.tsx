import React from 'react';
import {
  Languages,
  LogOut,
  Wifi,
  WifiOff,
  ShoppingBag,
  Store,
  HeartPulse,
} from 'lucide-react';
import { Language, UserAccount } from '../types';
import { t } from '../data/translations';
import { toBnDigits } from '../utils/helpers';

interface AppHeaderProps {
  lang: Language;
  onToggleLang: () => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  user: UserAccount | null;
  onLogout?: () => void;
  cartCount?: number;
  onOpenCart?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  lang,
  onToggleLang,
  isOffline,
  onToggleOffline,
  user,
  onLogout,
  cartCount = 0,
  onOpenCart,
}) => {
  const isOwner = user?.role === 'owner';

  return (
    <header className="sticky top-0 z-30 shadow-sm">
      <div
        className={`px-4 py-3 flex items-center justify-between gap-2 transition-colors ${
          isOwner
            ? 'bg-[#1E3A5F] text-white'
            : 'bg-[#0F766E] text-white'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isOwner ? 'bg-blue-400/20 border border-blue-300/30' : 'bg-white/15 border border-white/25'
            }`}
          >
            {isOwner ? (
              <Store className="w-5 h-5 text-white" />
            ) : (
              <HeartPulse className="w-5 h-5 text-white" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg font-bold leading-tight truncate">
                {t('appName', lang)}
              </h1>
              {user && (
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    isOwner
                      ? 'bg-amber-300 text-slate-900'
                      : 'bg-teal-950/40 text-teal-50 border border-white/20'
                  }`}
                >
                  {isOwner ? t('ownerRole', lang) : t('patientRole', lang)}
                </span>
              )}
            </div>
            <p className="text-xs text-white/85 truncate">
              {user
                ? isOwner
                  ? user.shopName || user.name
                  : user.area
                : t('tagline', lang)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Slow internet / offline toggle button for clear testing + feedback */}
          <button
            type="button"
            onClick={onToggleOffline}
            title={isOffline ? t('offlineLabel', lang) : t('onlineLabel', lang)}
            aria-label={isOffline ? t('offlineLabel', lang) : t('onlineLabel', lang)}
            className={`min-h-[40px] min-w-[40px] px-2 rounded-xl flex items-center justify-center border transition ${
              isOffline
                ? 'bg-amber-300 text-slate-950 border-amber-200 font-bold'
                : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
            }`}
          >
            {isOffline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
          </button>

          {/* One-tap language switch, visible on EVERY screen */}
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Switch Language"
            className="min-h-[40px] px-2.5 rounded-xl bg-white text-slate-900 font-bold text-sm flex items-center gap-1.5 shadow-sm active:scale-95 transition"
          >
            <Languages className="w-4 h-4 text-teal-700 shrink-0" />
            <span>{lang === 'bn' ? 'EN' : 'বাংলা'}</span>
          </button>

          {/* Patient Cart Button */}
          {user && !isOwner && onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={t('cartTitle', lang)}
              className="relative min-h-[40px] min-w-[40px] rounded-xl bg-white/15 border border-white/25 flex items-center justify-center hover:bg-white/25 active:scale-95 transition"
            >
              <ShoppingBag className="w-5 h-5 text-white" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center justify-center shadow">
                  {toBnDigits(cartCount, lang)}
                </span>
              )}
            </button>
          )}

          {/* Logout button when logged in */}
          {user && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title={t('logout', lang)}
              aria-label={t('logout', lang)}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 border border-white/20 flex items-center justify-center hover:bg-white/20 active:scale-95 transition"
            >
              <LogOut className="w-4 h-4 text-white" />
            </button>
          )}
        </div>
      </div>

      {/* Offline / Slow Internet Banner */}
      {isOffline && (
        <div
          role="status"
          className="bg-amber-100 border-b border-amber-300 px-4 py-2 flex items-center gap-2 text-amber-950 text-sm font-semibold"
        >
          <WifiOff className="w-4 h-4 text-amber-800 shrink-0" />
          <span className="leading-snug">{t('offlineBanner', lang)}</span>
        </div>
      )}
    </header>
  );
};
