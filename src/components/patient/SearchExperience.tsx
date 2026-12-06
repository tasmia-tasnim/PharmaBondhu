import React, { useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  Mic,
  X,
  MapPin,
  Store,
  Plus,
  ShieldCheck,
  Clock,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { CartItem, DrugInfo, Language, Pharmacy } from '../../types';
import {
  DRUG_DATABASE,
  MEDICINE_CATEGORIES,
  POPULAR_MEDICINE_CHIPS,
} from '../../data/mockData';
import { t } from '../../data/translations';
import { formatBDT, getExpiryStatus, tLoc, toBnDigits } from '../../utils/helpers';
import {
  DrugSourcePill,
  ExpiryBadge,
  MedicalSafetyCallout,
  OverpricedBadge,
  VerifiedPharmacyBadge,
} from '../StatusBadges';

interface SearchExperienceProps {
  lang: Language;
  query: string;
  onChangeQuery: (q: string) => void;
  recentSearches: string[];
  onCommitSearch: (term: string) => void;
  onClearRecent: () => void;
  pharmacies: Pharmacy[];
  onOpenVoice: () => void;
  onSelectPharmacy: (pharmacyId: string, highlightDrugId?: string) => void;
  onAddToCart: (items: CartItem[]) => void;
  onBack?: () => void;
  autoFocus?: boolean;
}

export const SearchExperience: React.FC<SearchExperienceProps> = ({
  lang,
  query,
  onChangeQuery,
  recentSearches,
  onCommitSearch,
  onClearRecent,
  pharmacies,
  onOpenVoice,
  onSelectPharmacy,
  onAddToCart,
  onBack,
  autoFocus = false,
}) => {
  const trimmed = query.trim().toLowerCase();

  // Pharmacies sorted strictly NEAR TO FAR
  const sortedPharmacies = useMemo(
    () => [...pharmacies].sort((a, b) => a.distanceKm - b.distanceKm),
    [pharmacies]
  );

  // Matching pharmacies by name or area (near to far)
  const matchingPharmacies = useMemo(() => {
    if (!trimmed) return [];
    return sortedPharmacies.filter(
      (ph) =>
        ph.name.en.toLowerCase().includes(trimmed) ||
        ph.name.bn.toLowerCase().includes(trimmed) ||
        ph.area.en.toLowerCase().includes(trimmed) ||
        ph.area.bn.toLowerCase().includes(trimmed)
    );
  }, [trimmed, sortedPharmacies]);

  // Matching medicines from verified BD Drug Database
  const matchingDrugs = useMemo(() => {
    if (!trimmed) return [];
    return DRUG_DATABASE.filter(
      (d) =>
        d.brand.toLowerCase().includes(trimmed) ||
        d.brandBn.toLowerCase().includes(trimmed) ||
        d.generic.toLowerCase().includes(trimmed) ||
        d.category.en.toLowerCase().includes(trimmed) ||
        d.category.bn.toLowerCase().includes(trimmed) ||
        d.voiceKeywords.some((k) => k.toLowerCase().includes(trimmed))
    );
  }, [trimmed]);

  const handleChipClick = (term: string) => {
    onChangeQuery(term);
    onCommitSearch(term);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && query.trim()) {
      onCommitSearch(query.trim());
    }
  };

  const getInStockShopsNearToFar = (drug: DrugInfo) => {
    return sortedPharmacies
      .map((ph) => {
        const inv = ph.inventory.find((i) => i.drugId === drug.id && i.inStock);
        return inv ? { pharmacy: ph, inv } : null;
      })
      .filter((x): x is { pharmacy: Pharmacy; inv: Pharmacy['inventory'][number] } => Boolean(x));
  };

  const featuredShopGradients = [
    'from-teal-700 to-emerald-800',
    'from-cyan-700 to-teal-800',
    'from-slate-700 to-slate-800',
  ];

  return (
    <div className="space-y-5">
      {/* Top Pill Search Bar (Modeled after Screenshot 2) */}
      <div className="flex items-center gap-2.5">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={lang === 'bn' ? 'পেছনে যান' : 'Go back'}
            className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-800 shrink-0 active:scale-95 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <div className="flex-1 flex items-center bg-white rounded-full border border-slate-200/90 shadow-sm px-3.5 min-h-[48px] focus-within:ring-2 focus-within:ring-teal-600 focus-within:border-teal-600 transition">
          <Search className="w-5 h-5 text-slate-500 shrink-0 mr-2" />
          <input
            type="text"
            autoFocus={autoFocus}
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              lang === 'bn'
                ? 'ওষুধ বা ফার্মেসির নাম খুঁজুন...'
                : 'Search medicine or pharmacy'
            }
            className="w-full bg-transparent text-base text-slate-900 placeholder:text-slate-500 focus:outline-none py-2"
          />
          {query && (
            <button
              type="button"
              onClick={() => onChangeQuery('')}
              aria-label="Clear search"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenVoice}
            aria-label={t('voiceSearchBtn', lang)}
            title={t('voiceSearchBtn', lang)}
            className="ml-1 w-9 h-9 rounded-full bg-teal-50 text-teal-700 hover:bg-teal-100 flex items-center justify-center shrink-0 active:scale-95 transition"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ================= EMPTY QUERY: DISCOVERY LAYOUT (SCREENSHOT 2) ================= */}
      {!trimmed ? (
        <div className="space-y-6">
          {/* Medicine Categories (like Cuisines row) */}
          <section className="space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900">
              {lang === 'bn' ? 'ওষুধের ধরন' : 'Medicine Categories'}
            </h3>
            <div className="flex gap-3.5 overflow-x-auto pb-1 -mx-1 px-1">
              {MEDICINE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleChipClick(cat.query)}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-[74px] active:scale-95 transition"
                >
                  <div
                    className={`w-16 h-16 rounded-full border ${cat.bg} shadow-sm flex items-center justify-center text-2xl`}
                  >
                    <span role="img" aria-hidden="true">
                      {cat.emoji}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-800 text-center leading-tight">
                    {tLoc(cat.label, lang)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Recent Searches with Clear All */}
          {recentSearches.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900">
                  {lang === 'bn' ? 'সাম্প্রতিক খোঁজ' : 'Recent searches'}
                </h3>
                <button
                  type="button"
                  onClick={onClearRecent}
                  className="text-sm font-bold text-slate-700 underline underline-offset-2 min-h-[36px] px-1"
                >
                  {lang === 'bn' ? 'সব মুছুন' : 'Clear All'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleChipClick(term)}
                    className="min-h-[42px] px-4 rounded-full bg-white border border-slate-200/90 shadow-sm text-sm font-semibold text-slate-800 hover:border-teal-500 hover:bg-teal-50/50 active:scale-95 transition"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Featured Verified Pharmacies (like Featured on foodpanda) */}
          <section className="space-y-2.5">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {lang === 'bn' ? 'কাছের যাচাইকৃত ফার্মেসি' : 'Nearby on PharmaBondhu'}
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                {lang === 'bn' ? 'দূরত্ব অনুযায়ী কাছ থেকে দূরে' : 'Ordered nearest to farthest'}
              </p>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1">
              {sortedPharmacies.map((ph, idx) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => onSelectPharmacy(ph.id)}
                  className="w-[144px] shrink-0 text-left space-y-2 active:scale-[0.98] transition"
                >
                  <div
                    className={`w-[144px] h-[112px] rounded-2xl bg-gradient-to-br ${
                      featuredShopGradients[idx % featuredShopGradients.length]
                    } p-3 flex flex-col justify-between text-white shadow-sm`}
                  >
                    <div className="flex items-center justify-between">
                      {ph.verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 backdrop-blur px-2 py-0.5 text-[10px] font-bold">
                          <ShieldCheck className="w-3 h-3" />
                          {lang === 'bn' ? 'যাচাইকৃত' : 'Verified'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-amber-300/90 text-slate-950 px-2 py-0.5 text-[10px] font-bold">
                          {lang === 'bn' ? 'দাম যাচাই' : 'Check MRP'}
                        </span>
                      )}
                    </div>
                    <div>
                      <Store className="w-6 h-6 text-white/90 mb-1" />
                      <p className="text-xs font-bold text-white/90">
                        {toBnDigits(ph.distanceKm, lang)} {lang === 'bn' ? 'কিমি দূরে' : 'km away'}
                      </p>
                    </div>
                  </div>
                  <div className="px-0.5">
                    <p className="text-sm font-extrabold text-slate-900 leading-snug line-clamp-2">
                      {tLoc(ph.name, lang)}
                    </p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      {lang === 'bn'
                        ? `${toBnDigits(ph.etaMins, lang)} মি. থেকে`
                        : `From ${ph.etaMins} min`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Popular searches in medicines */}
          <section className="space-y-2.5">
            <h3 className="text-lg font-extrabold text-slate-900">
              {lang === 'bn' ? 'জনপ্রিয় ওষুধের খোঁজ' : 'Popular searches in medicines'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {POPULAR_MEDICINE_CHIPS.map((chip) => (
                <button
                  key={chip.query}
                  type="button"
                  onClick={() => handleChipClick(lang === 'bn' ? chip.bn : chip.en)}
                  className="min-h-[42px] px-4 rounded-full bg-white border border-slate-200/90 shadow-sm text-sm font-semibold text-slate-800 hover:border-teal-500 hover:bg-teal-50/50 active:scale-95 transition"
                >
                  {lang === 'bn' ? chip.bn : chip.en}
                </button>
              ))}
            </div>
          </section>

          {/* Popular searches in pharmacies */}
          <section className="space-y-2.5">
            <h3 className="text-lg font-extrabold text-slate-900">
              {lang === 'bn' ? 'জনপ্রিয় ফার্মেসি' : 'Popular searches in pharmacies'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {sortedPharmacies.map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => handleChipClick(tLoc(ph.name, lang))}
                  className="min-h-[42px] px-4 rounded-full bg-white border border-slate-200/90 shadow-sm text-sm font-semibold text-slate-800 hover:border-teal-500 hover:bg-teal-50/50 active:scale-95 transition"
                >
                  {tLoc(ph.name, lang)}
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* ================= ACTIVE SEARCH RESULTS ================= */
        <div className="space-y-5">
          {/* No matches */}
          {matchingDrugs.length === 0 && matchingPharmacies.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-base font-extrabold text-slate-900">
                {lang === 'bn'
                  ? `"${query}" এর জন্য কোনো ওষুধ বা ফার্মেসি পাওয়া যায়নি`
                  : `No medicine or pharmacy found for "${query}"`}
              </p>
              <p className="text-sm text-slate-600">
                {lang === 'bn'
                  ? 'যেমন: নাপা, সার্জেল, ইনসুলিন বা বন্ধু ফার্মেসি লিখে খুঁজুন।'
                  : 'Try Napa Extra, Sergel 20, Insulin, Zimax, or Bondhu Model Pharmacy.'}
              </p>
            </div>
          )}

          {/* 1. MATCHING PHARMACIES BY NAME (Ordered Near to Far) */}
          {matchingPharmacies.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">
                  {lang === 'bn'
                    ? 'মিলে যাওয়া ফার্মেসি (কাছ থেকে দূরে)'
                    : 'Matching Pharmacies (Nearest first)'}
                </h3>
                <span className="text-xs font-bold text-teal-800">
                  {toBnDigits(matchingPharmacies.length, lang)}{' '}
                  {lang === 'bn' ? 'টি' : 'found'}
                </span>
              </div>

              {matchingPharmacies.map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => onSelectPharmacy(ph.id)}
                  className="w-full bg-white rounded-2xl border border-slate-200 p-4 shadow-sm text-left flex items-center justify-between gap-3 hover:border-teal-600 transition"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {ph.verified ? (
                        <VerifiedPharmacyBadge lang={lang} />
                      ) : (
                        <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-bold text-rose-900">
                          {lang === 'bn' ? 'অযাচাইকৃত' : 'Unverified'}
                        </span>
                      )}
                      <span className="text-xs font-bold text-teal-900 bg-teal-50 px-2 py-0.5 rounded-full">
                        {toBnDigits(ph.distanceKm, lang)} {lang === 'bn' ? 'কিমি' : 'km'}
                      </span>
                    </div>
                    <h4 className="text-lg font-extrabold text-slate-900">
                      {tLoc(ph.name, lang)}
                    </h4>
                    <p className="text-sm text-slate-600 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span>
                        {tLoc(ph.area, lang)} • {tLoc(ph.openHours, lang)}
                      </span>
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                </button>
              ))}
            </section>
          )}

          {/* 2. MATCHING MEDICINES -> SHOW IN-STOCK PHARMACIES ORDERED NEAR TO FAR */}
          {matchingDrugs.length > 0 && (
            <section className="space-y-4">
              <DrugSourcePill lang={lang} />

              {matchingDrugs.map((drug) => {
                const inStockShops = getInStockShopsNearToFar(drug);
                const outOfStockCount = sortedPharmacies.length - inStockShops.length;

                return (
                  <div
                    key={drug.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5 shadow-sm"
                  >
                    {/* Medicine Info Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-lg font-extrabold text-slate-900">
                          {lang === 'bn' ? drug.brandBn : drug.brand}
                        </h4>
                        <p className="text-sm text-slate-600">{drug.generic}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {drug.company} • {toBnDigits(drug.priceRangeBD, lang)}
                        </p>
                      </div>
                      <span className="rounded-xl bg-teal-50 border border-teal-200 text-teal-950 font-extrabold text-sm px-2.5 py-1 shrink-0">
                        MRP {formatBDT(drug.mrp, lang)}
                      </span>
                    </div>

                    <p className="text-sm text-slate-800">{tLoc(drug.description, lang)}</p>

                    {/* Alternatives & Safety Note */}
                    <div className="text-xs bg-slate-50 rounded-xl p-2.5 border border-slate-200/80 space-y-1">
                      <p className="font-bold text-slate-700">{t('alternativesLabel', lang)}:</p>
                      <p className="text-slate-600">
                        {drug.alternatives
                          .map((a) => `${a.brand} (${a.company} • ৳${a.pricePerStrip})`)
                          .join(', ')}
                      </p>
                    </div>
                    <MedicalSafetyCallout lang={lang} compact />

                    {/* IN-STOCK PHARMACIES ORDERED NEAR TO FAR */}
                    <div className="space-y-2.5 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-extrabold text-slate-900">
                          {lang === 'bn'
                            ? 'স্টকে আছে এমন ফার্মেসি (কাছ থেকে দূরে)'
                            : 'In Stock Nearby (Nearest to Farthest)'}
                        </p>
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
                          {toBnDigits(inStockShops.length, lang)}{' '}
                          {lang === 'bn' ? 'টি দোকান' : 'shops'}
                        </span>
                      </div>

                      {inStockShops.length === 0 ? (
                        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3 font-semibold">
                          {lang === 'bn'
                            ? 'এই মুহূর্তে কাছের কোনো ফার্মেসিতে স্টকে নেই।'
                            : 'Currently out of stock at nearby pharmacies.'}
                        </p>
                      ) : (
                        inStockShops.map(({ pharmacy, inv }) => {
                          const overDiff = inv.price > drug.mrp ? inv.price - drug.mrp : 0;
                          const expStatus = getExpiryStatus(inv.expiryDate);

                          return (
                            <div
                              key={pharmacy.id}
                              className={`rounded-2xl border-2 p-3.5 space-y-2.5 ${
                                overDiff > 0
                                  ? 'bg-rose-50/40 border-rose-200'
                                  : 'bg-slate-50/80 border-slate-200'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => onSelectPharmacy(pharmacy.id, drug.id)}
                                  className="text-left min-w-0"
                                >
                                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                    {pharmacy.verified ? (
                                      <VerifiedPharmacyBadge lang={lang} />
                                    ) : (
                                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                                        {lang === 'bn' ? 'অযাচাইকৃত' : 'Unverified'}
                                      </span>
                                    )}
                                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-teal-900 bg-teal-100/80 px-2 py-0.5 rounded-full">
                                      <MapPin className="w-3 h-3" />
                                      {toBnDigits(pharmacy.distanceKm, lang)}{' '}
                                      {lang === 'bn' ? 'কিমি' : 'km'}
                                    </span>
                                  </div>
                                  <p className="text-base font-extrabold text-slate-900 underline decoration-slate-300 underline-offset-2">
                                    {tLoc(pharmacy.name, lang)}
                                  </p>
                                  <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                                    <Clock className="w-3 h-3" />
                                    {toBnDigits(pharmacy.etaMins, lang)}{' '}
                                    {lang === 'bn' ? 'মি. ডেলিভারি বা ২০ মি. রিজার্ভ' : 'min delivery or 20m reserve'}
                                  </p>
                                </button>

                                <div className="text-right shrink-0">
                                  <p
                                    className={`text-lg font-black ${
                                      overDiff > 0 ? 'text-rose-700' : 'text-slate-900'
                                    }`}
                                  >
                                    {formatBDT(inv.price, lang)}
                                  </p>
                                  <p className="text-[11px] font-semibold text-slate-500">
                                    MRP {formatBDT(drug.mrp, lang)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <ExpiryBadge
                                  status={expStatus}
                                  expiryDate={inv.expiryDate}
                                  lang={lang}
                                />
                                {overDiff > 0 && <OverpricedBadge lang={lang} diff={overDiff} />}
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  onAddToCart([
                                    {
                                      drugId: drug.id,
                                      pharmacyId: pharmacy.id,
                                      quantity: 1,
                                      unitPrice: inv.price,
                                      mrp: drug.mrp,
                                      expiryDate: inv.expiryDate,
                                    },
                                  ])
                                }
                                className="w-full min-h-[46px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white font-bold text-sm flex items-center justify-center gap-1.5 active:scale-[0.99] transition"
                              >
                                <Plus className="w-4 h-4" />
                                <span>
                                  {lang === 'bn'
                                    ? `কার্টে যোগ করুন (${formatBDT(inv.price, lang)})`
                                    : `Add to Cart (${formatBDT(inv.price, lang)})`}
                                </span>
                              </button>
                            </div>
                          );
                        })
                      )}

                      {outOfStockCount > 0 && (
                        <p className="text-xs text-slate-500 font-medium px-1">
                          {lang === 'bn'
                            ? `${toBnDigits(outOfStockCount, lang)}টি অন্য ফার্মেসিতে এই ওষুধটি বর্তমানে স্টকে নেই।`
                            : `${outOfStockCount} other nearby ${
                                outOfStockCount > 1 ? 'pharmacies are' : 'pharmacy is'
                              } currently out of stock.`}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
