import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  LogOut,
  MapPin,
  Package,
  PauseCircle,
  PlayCircle,
  Plus,
  Star,
  Store,
  Tag,
  Timer,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import {
  ActiveDelivery,
  ActiveReservation,
  CartItem,
  DoseReminder,
  DrugInfo,
  Language,
  PatientOrderHistory,
  PatientReview,
  Pharmacy,
  SavedAddress,
  SubscriptionItem,
  UserAccount,
} from '../../types';
import { DRUG_DATABASE } from '../../data/mockData';
import {
  formatBDT,
  formatCountdown,
  formatExpiryDate,
  tLoc,
  toBnDigits,
} from '../../utils/helpers';
import { ExpiryBadge, MedicalSafetyCallout } from '../StatusBadges';

export type AccountSection =
  | 'menu'
  | 'discounts'
  | 'subscriptions'
  | 'orders'
  | 'reviews'
  | 'addresses'
  | 'reminders';

interface NearExpiryDeal {
  pharmacy: Pharmacy;
  drug: DrugInfo;
  price: number;
  discountPrice: number;
  expiryDate: string;
  stockQty: number;
}

interface AccountDashboardProps {
  lang: Language;
  user: UserAccount;
  section: AccountSection;
  onChangeSection: (section: AccountSection) => void;
  pharmacies: Pharmacy[];
  nearExpiryDeals: NearExpiryDeal[];
  subscriptions: SubscriptionItem[];
  onToggleSubActive: (subId: string) => void;
  onSubscribeDrug: (drugId: string) => void;
  reminders: DoseReminder[];
  onToggleDoseTaken: (remId: string, slotId: 'morning' | 'noon' | 'night') => void;
  activeReservation: ActiveReservation | null;
  activeDelivery: ActiveDelivery | null;
  orderHistory: PatientOrderHistory[];
  reviews: PatientReview[];
  onAddReview: (pharmacyId: string, rating: number, comment: string) => void;
  addresses: SavedAddress[];
  onSetDefaultAddress: (addrId: string) => void;
  onAddAddress: (label: string, addressLine: string, area: string, note: string) => void;
  onDeleteAddress: (addrId: string) => void;
  onAddToCart: (items: CartItem[]) => void;
  onLogout: () => void;
}

export const AccountDashboard: React.FC<AccountDashboardProps> = ({
  lang,
  user,
  section,
  onChangeSection,
  pharmacies,
  nearExpiryDeals,
  subscriptions,
  onToggleSubActive,
  onSubscribeDrug,
  reminders,
  onToggleDoseTaken,
  activeReservation,
  activeDelivery,
  orderHistory,
  reviews,
  onAddReview,
  addresses,
  onSetDefaultAddress,
  onAddAddress,
  onDeleteAddress,
  onAddToCart,
  onLogout,
}) => {
  // Review form state
  const [revPharmacyId, setRevPharmacyId] = useState(pharmacies[0]?.id ?? '');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  // Address form state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrArea, setAddrArea] = useState('');
  const [addrNote, setAddrNote] = useState('');

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
  const pendingDosesCount = reminders.reduce(
    (sum, r) => sum + r.slots.filter((s) => !s.taken).length,
    0
  );
  const activeOrdersCount = (activeDelivery ? 1 : 0) + (activeReservation ? 1 : 0);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) return;
    onAddReview(revPharmacyId, revRating, revComment.trim());
    setRevComment('');
    setRevRating(5);
  };

  const handleSubmitAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine.trim() || !addrArea.trim()) return;
    onAddAddress(
      addrLabel.trim() || (lang === 'bn' ? 'অন্যান্য' : 'Other'),
      addrLine.trim(),
      addrArea.trim(),
      addrNote.trim()
    );
    setAddrLabel('');
    setAddrLine('');
    setAddrArea('');
    setAddrNote('');
    setShowAddAddress(false);
  };

  const SubHeader: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
    <div className="flex items-start gap-3">
      <button
        type="button"
        onClick={() => onChangeSection('menu')}
        aria-label={lang === 'bn' ? 'অ্যাকাউন্টে ফিরুন' : 'Back to Account'}
        className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-800 shrink-0 active:scale-95 transition"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 leading-tight">{title}</h2>
        {subtitle && <p className="text-sm text-slate-600 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );

  // ================= MAIN ACCOUNT DASHBOARD MENU =================
  if (section === 'menu') {
    const menuItems = [
      {
        id: 'discounts' as AccountSection,
        icon: Tag,
        iconBg: 'bg-orange-100 text-orange-800',
        title: lang === 'bn' ? 'ডিসকাউন্ট কর্নার (কম মেয়াদ)' : 'Near-Expiry Discount Corner',
        subtitle:
          lang === 'bn'
            ? `${toBnDigits(nearExpiryDeals.length, lang)}টি ওষুধে ৩০% পর্যন্ত ছাড়`
            : `${nearExpiryDeals.length} orange-flagged deals • up to 30% off`,
        badge: `${toBnDigits(nearExpiryDeals.length, lang)}`,
        badgeClass: 'bg-orange-100 text-orange-900',
      },
      {
        id: 'subscriptions' as AccountSection,
        icon: CalendarClock,
        iconBg: 'bg-teal-100 text-teal-800',
        title: lang === 'bn' ? 'মাসিক সাবস্ক্রিপশন' : 'Monthly Subscriptions',
        subtitle:
          lang === 'bn'
            ? 'ইনসুলিন ও নিয়মিত ওষুধে ৮–১০% ছাড়'
            : 'Auto-refill regular medicines with 8–10% off',
        badge: `${toBnDigits(subscriptions.filter((s) => s.active).length, lang)}`,
        badgeClass: 'bg-teal-100 text-teal-900',
      },
      {
        id: 'orders' as AccountSection,
        icon: Package,
        iconBg: 'bg-blue-100 text-blue-800',
        title: lang === 'bn' ? 'আমার অর্ডার ও রিজার্ভ' : 'My Orders & Reserves',
        subtitle:
          activeOrdersCount > 0
            ? lang === 'bn'
              ? `${toBnDigits(activeOrdersCount, lang)}টি সক্রিয় অর্ডার চলছে`
              : `${activeOrdersCount} active order right now`
            : lang === 'bn'
            ? `${toBnDigits(orderHistory.length, lang)}টি পূর্ববর্তী অর্ডার`
            : `${orderHistory.length} past orders`,
        badge:
          activeOrdersCount > 0
            ? lang === 'bn'
              ? 'চলমান'
              : 'Live'
            : `${toBnDigits(orderHistory.length, lang)}`,
        badgeClass:
          activeOrdersCount > 0
            ? 'bg-emerald-100 text-emerald-900'
            : 'bg-slate-100 text-slate-700',
      },
      {
        id: 'reviews' as AccountSection,
        icon: Star,
        iconBg: 'bg-amber-100 text-amber-800',
        title: lang === 'bn' ? 'আমার রিভিউ' : 'My Reviews',
        subtitle:
          lang === 'bn'
            ? 'ফার্মেসি রেটিং ও মতামত দেখুন বা লিখুন'
            : 'Rate verified pharmacies & view your reviews',
        badge: `${toBnDigits(reviews.length, lang)}`,
        badgeClass: 'bg-amber-100 text-amber-900',
      },
      {
        id: 'addresses' as AccountSection,
        icon: MapPin,
        iconBg: 'bg-emerald-100 text-emerald-800',
        title: lang === 'bn' ? 'সংরক্ষিত ঠিকানা' : 'Saved Addresses',
        subtitle: defaultAddr
          ? `${tLoc(defaultAddr.label, lang)} • ${defaultAddr.area}`
          : lang === 'bn'
          ? 'ডেলিভারির ঠিকানা যোগ করুন'
          : 'Add your delivery address',
        badge: `${toBnDigits(addresses.length, lang)}`,
        badgeClass: 'bg-slate-100 text-slate-700',
      },
      {
        id: 'reminders' as AccountSection,
        icon: Bell,
        iconBg: 'bg-indigo-100 text-indigo-800',
        title: lang === 'bn' ? 'ওষুধ খাওয়ার রিমাইন্ডার' : 'Dose Reminders',
        subtitle:
          pendingDosesCount > 0
            ? lang === 'bn'
              ? `আজ ${toBnDigits(pendingDosesCount, lang)}টি ডোজ বাকি আছে`
              : `${pendingDosesCount} doses remaining today`
            : lang === 'bn'
            ? 'আজকের সব ডোজ খাওয়া হয়েছে'
            : 'All doses taken today',
        badge: `${toBnDigits(pendingDosesCount, lang)}`,
        badgeClass: 'bg-indigo-100 text-indigo-900',
      },
    ];

    return (
      <div className="space-y-4">
        {/* Profile Header Card */}
        <section className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-teal-700 text-white flex items-center justify-center shrink-0 shadow-sm">
            <User className="w-7 h-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-extrabold text-slate-900 truncate">{user.name}</h2>
            <p className="text-sm font-semibold text-slate-600">{user.phone}</p>
            {defaultAddr && (
              <p className="text-xs text-teal-800 font-semibold flex items-center gap-1 mt-0.5 truncate">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{defaultAddr.area}</span>
              </p>
            )}
          </div>
        </section>

        {/* Dashboard Menu List */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeSection(item.id)}
                className="w-full min-h-[72px] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 active:bg-slate-100 transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl ${item.iconBg} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-extrabold text-slate-900 leading-snug">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">{item.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${item.badgeClass}`}
                  >
                    {item.badge}
                  </span>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>
              </button>
            );
          })}
        </section>

        {/* Sign Out Button */}
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[50px] rounded-2xl bg-white border border-rose-200 text-rose-700 font-bold text-base flex items-center justify-center gap-2 hover:bg-rose-50 transition"
        >
          <LogOut className="w-5 h-5" />
          <span>{lang === 'bn' ? 'অ্যাকাউন্ট থেকে লগ আউট' : 'Log Out'}</span>
        </button>
      </div>
    );
  }

  // ================= SUB-VIEW 1: NEAR-EXPIRY DISCOUNT CORNER =================
  if (section === 'discounts') {
    return (
      <div className="space-y-4">
        <SubHeader
          title={lang === 'bn' ? 'ডিসকাউন্ট কর্নার' : 'Near-Expiry Discount Corner'}
          subtitle={
            lang === 'bn'
              ? 'কমলা চিহ্নিত নিরাপদ ওষুধে ৩০% পর্যন্ত ছাড়'
              : 'Orange-flagged medicines (2–4 mo valid) at up to 30% off MRP'
          }
        />

        <MedicalSafetyCallout lang={lang} compact />

        <div className="space-y-3">
          {nearExpiryDeals.map((deal) => {
            const savePct = Math.round(((deal.price - deal.discountPrice) / deal.price) * 100);
            return (
              <div
                key={`${deal.pharmacy.id}-${deal.drug.id}`}
                className="bg-white rounded-2xl border-2 border-orange-200 p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <ExpiryBadge
                        status="expiring_soon"
                        expiryDate={deal.expiryDate}
                        lang={lang}
                      />
                      <span className="rounded-full bg-emerald-100 text-emerald-950 px-2.5 py-0.5 text-xs font-extrabold">
                        -{toBnDigits(savePct, lang)}% {lang === 'bn' ? 'ছাড়' : 'OFF'}
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {lang === 'bn' ? deal.drug.brandBn : deal.drug.brand}
                    </h3>
                    <p className="text-sm text-slate-600">{deal.drug.generic}</p>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <Store className="w-3.5 h-3.5 text-teal-700" />
                      {tLoc(deal.pharmacy.name, lang)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xl font-black text-orange-900">
                      {formatBDT(deal.discountPrice, lang)}
                    </p>
                    <p className="text-sm line-through text-slate-400 font-semibold">
                      {formatBDT(deal.price, lang)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAddToCart([
                      {
                        drugId: deal.drug.id,
                        pharmacyId: deal.pharmacy.id,
                        quantity: 1,
                        unitPrice: deal.discountPrice,
                        mrp: deal.price,
                        expiryDate: deal.expiryDate,
                        isNearExpiryDiscount: true,
                      },
                    ])
                  }
                  className="w-full min-h-[48px] rounded-xl bg-orange-700 hover:bg-orange-800 text-white font-bold text-base flex items-center justify-center gap-2 transition"
                >
                  <Plus className="w-5 h-5" />
                  <span>
                    {lang === 'bn'
                      ? `ছাড়ে কার্টে যোগ করুন (${formatBDT(deal.discountPrice, lang)})`
                      : `Add Discount Pack (${formatBDT(deal.discountPrice, lang)})`}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ================= SUB-VIEW 2: MONTHLY SUBSCRIPTIONS =================
  if (section === 'subscriptions') {
    return (
      <div className="space-y-4">
        <SubHeader
          title={lang === 'bn' ? 'মাসিক সাবস্ক্রিপশন' : 'Monthly Subscriptions'}
          subtitle={
            lang === 'bn'
              ? 'নিয়মিত ওষুধে স্বয়ংক্রিয় ডেলিভারি ও ৮–১০% ছাড়'
              : 'Auto-refill regular medicines with 8–10% discount'
          }
        />

        <div className="space-y-3">
          {subscriptions.map((sub) => (
            <div
              key={sub.id}
              className={`bg-white rounded-2xl border-2 p-4 space-y-3 shadow-sm ${
                sub.active ? 'border-teal-600/70' : 'border-slate-200 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold mb-1 ${
                      sub.active
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {sub.active
                      ? lang === 'bn'
                        ? `সক্রিয় • ${toBnDigits(sub.discountPercent, lang)}% ছাড়`
                        : `Active • ${sub.discountPercent}% Off`
                      : lang === 'bn'
                      ? 'বিরতি দেওয়া আছে'
                      : 'Paused'}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {lang === 'bn' ? sub.brandBn : sub.brand}
                  </h3>
                  <p className="text-sm text-slate-600">{sub.generic}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {tLoc(sub.pharmacyName, lang)} •{' '}
                    {lang === 'bn'
                      ? `প্রতি মাসে ${toBnDigits(sub.quantityPerMonth, lang)}টি`
                      : `${sub.quantityPerMonth} packs / month`}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-black text-teal-900">
                    {formatBDT(sub.monthlyPrice, lang)}
                  </p>
                  <p className="text-xs line-through text-slate-400">
                    {formatBDT(sub.mrpTotal, lang)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-600">
                  {lang === 'bn' ? 'পরবর্তী ডেলিভারি: ' : 'Next delivery: '}
                  <strong className="text-slate-900">
                    {formatExpiryDate(sub.nextDeliveryDate, lang)}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => onToggleSubActive(sub.id)}
                  className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
                >
                  {sub.active ? (
                    <>
                      <PauseCircle className="w-4 h-4" />
                      <span>{lang === 'bn' ? 'বিরতি দিন' : 'Pause'}</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-4 h-4 text-teal-700" />
                      <span>{lang === 'bn' ? 'চালু করুন' : 'Resume'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <h3 className="text-base font-extrabold text-slate-900">
            {lang === 'bn'
              ? 'আরও নিয়মিত ওষুধ সাবস্ক্রাইব করুন'
              : 'Add Regular Medicines (8% Off)'}
          </h3>
          <div className="space-y-2">
            {DRUG_DATABASE.filter(
              (d) => d.isChronic && !subscriptions.some((s) => s.drugId === d.id)
            ).map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
              >
                <div>
                  <p className="font-bold text-slate-900 text-sm">
                    {lang === 'bn' ? d.brandBn : d.brand}
                  </p>
                  <p className="text-xs text-slate-600">{d.generic}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSubscribeDrug(d.id)}
                  className="min-h-[42px] px-3 rounded-xl bg-[#0F766E] text-white text-xs font-bold shrink-0"
                >
                  + {lang === 'bn' ? 'যোগ করুন' : 'Subscribe'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ================= SUB-VIEW 3: MY ORDERS & RESERVES =================
  if (section === 'orders') {
    return (
      <div className="space-y-4">
        <SubHeader
          title={lang === 'bn' ? 'আমার অর্ডার ও রিজার্ভ' : 'My Orders & Reserves'}
          subtitle={
            lang === 'bn'
              ? 'চলমান ও পূর্ববর্তী সব ওষুধের অর্ডার'
              : 'Active deliveries, 20-min holds & order history'
          }
        />

        {activeReservation && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-400 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-950 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                <Timer className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'সক্রিয় ২০ মি. রিজার্ভ' : 'Active 20-Min Reserve'}
              </span>
              <span className="text-lg font-black tabular-nums text-slate-900">
                {formatCountdown(activeReservation.secondsRemaining, lang)}
              </span>
            </div>
            <p className="text-base font-extrabold text-slate-900">
              {tLoc(activeReservation.pharmacyName, lang)}
            </p>
            <p className="text-sm text-slate-700">
              {lang === 'bn' ? 'পিকআপ কোড' : 'Pickup Code'}:{' '}
              <strong>{activeReservation.pickupCode}</strong> •{' '}
              {formatBDT(activeReservation.totalAmount, lang)}
            </p>
          </div>
        )}

        {activeDelivery && (
          <div className="rounded-2xl bg-teal-50 border-2 border-teal-500 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-teal-950 bg-teal-200/70 px-2.5 py-0.5 rounded-full">
                <Truck className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'রাইডার পথে আছেন' : 'Rider On The Way'}
              </span>
              <span className="text-sm font-extrabold text-teal-900">
                {toBnDigits(activeDelivery.etaMins, lang)} {lang === 'bn' ? 'মি.' : 'min'}
              </span>
            </div>
            <p className="text-base font-extrabold text-slate-900">
              {tLoc(activeDelivery.pharmacyName, lang)}
            </p>
            <p className="text-sm text-slate-700">
              {activeDelivery.riderName} • {formatBDT(activeDelivery.totalAmount, lang)}
            </p>
          </div>
        )}

        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-slate-700 px-1">
            {lang === 'bn' ? 'পূর্ববর্তী অর্ডার' : 'Past Orders'}
          </h3>
          {orderHistory.map((ord) => (
            <div
              key={ord.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-900 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {ord.type === 'delivery'
                      ? lang === 'bn'
                        ? 'ডেলিভারি সম্পন্ন'
                        : 'Delivered'
                      : lang === 'bn'
                      ? 'দোকান থেকে সংগৃহীত'
                      : 'Picked Up'}
                  </span>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {tLoc(ord.pharmacyName, lang)}
                  </h4>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {tLoc(ord.itemsSummary, lang)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-base font-black text-slate-900">
                    {formatBDT(ord.totalAmount, lang)}
                  </p>
                  <p className="text-xs text-slate-500">{ord.date}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ================= SUB-VIEW 4: MY REVIEWS =================
  if (section === 'reviews') {
    return (
      <div className="space-y-4">
        <SubHeader
          title={lang === 'bn' ? 'আমার রিভিউ' : 'My Reviews'}
          subtitle={
            lang === 'bn'
              ? 'সঠিক দাম ও সেবার অভিজ্ঞতা শেয়ার করুন'
              : 'Share your pharmacy experience to help other patients'
          }
        />

        {/* Write a Review Card */}
        <form
          onSubmit={handleSubmitReview}
          className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm"
        >
          <h3 className="text-base font-extrabold text-slate-900">
            {lang === 'bn' ? 'নতুন রিভিউ লিখুন' : 'Write a Pharmacy Review'}
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'ফার্মেসি নির্বাচন করুন' : 'Select Pharmacy'}
            </label>
            <select
              value={revPharmacyId}
              onChange={(e) => setRevPharmacyId(e.target.value)}
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-bold text-slate-900"
            >
              {pharmacies.map((p) => (
                <option key={p.id} value={p.id}>
                  {tLoc(p.name, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'রেটিং দিন' : 'Your Rating'}
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRevRating(star)}
                  aria-label={`${star} stars`}
                  className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center active:scale-95 transition"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= revRating
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={2}
            value={revComment}
            onChange={(e) => setRevComment(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'দাম, ব্যবহার বা ডেলিভারি কেমন ছিল লিখুন...'
                : 'Share about MRP accuracy, expiry check, or service...'
            }
            className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />

          <button
            type="submit"
            disabled={!revComment.trim()}
            className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white font-bold text-sm"
          >
            {lang === 'bn' ? 'রিভিউ জমা দিন' : 'Submit Review'}
          </button>
        </form>

        {/* Existing Reviews */}
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-base font-extrabold text-slate-900">
                  {tLoc(rev.pharmacyName, lang)}
                </h4>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  {toBnDigits(rev.rating, lang)}/5
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
              <p className="text-xs text-slate-400 font-medium">{rev.date}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ================= SUB-VIEW 5: SAVED ADDRESSES =================
  if (section === 'addresses') {
    return (
      <div className="space-y-4">
        <SubHeader
          title={lang === 'bn' ? 'সংরক্ষিত ঠিকানা' : 'Saved Addresses'}
          subtitle={
            lang === 'bn'
              ? 'হোম ডেলিভারির জন্য আপনার ঠিকানা পরিচালনা করুন'
              : 'Manage your delivery addresses here'
          }
        />

        <div className="space-y-3">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`bg-white rounded-2xl border-2 p-4 space-y-2 shadow-sm ${
                addr.isDefault ? 'border-teal-600 bg-teal-50/20' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-slate-900">
                      {tLoc(addr.label, lang)}
                    </span>
                    {addr.isDefault && (
                      <span className="rounded-full bg-teal-100 text-teal-900 px-2.5 py-0.5 text-xs font-bold">
                        {lang === 'bn' ? 'ডিফল্ট' : 'Default'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-800">{addr.addressLine}</p>
                  <p className="text-xs font-semibold text-slate-600">{addr.area}</p>
                  {addr.note && <p className="text-xs text-slate-500 italic">{addr.note}</p>}
                </div>

                {addresses.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteAddress(addr.id)}
                    aria-label="Delete address"
                    className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {!addr.isDefault && (
                <button
                  type="button"
                  onClick={() => onSetDefaultAddress(addr.id)}
                  className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-teal-50 text-teal-900 text-xs font-bold"
                >
                  {lang === 'bn' ? 'ডিফল্ট ঠিকানা করুন' : 'Set as Default Address'}
                </button>
              )}
            </div>
          ))}
        </div>

        {!showAddAddress ? (
          <button
            type="button"
            onClick={() => setShowAddAddress(true)}
            className="w-full min-h-[52px] rounded-2xl bg-[#0F766E] hover:bg-[#115E59] text-white font-bold text-base flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>{lang === 'bn' ? 'নতুন ঠিকানা যোগ করুন' : 'Add New Address'}</span>
          </button>
        ) : (
          <form
            onSubmit={handleSubmitAddress}
            className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm"
          >
            <h3 className="text-base font-extrabold text-slate-900">
              {lang === 'bn' ? 'নতুন ঠিকানা লিখুন' : 'New Delivery Address'}
            </h3>
            <input
              type="text"
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
              placeholder={lang === 'bn' ? 'নাম (যেমন: বাসা, অফিস)' : 'Label (e.g. Home, Office)'}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
            <input
              type="text"
              required
              value={addrLine}
              onChange={(e) => setAddrLine(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'বাসা, রোড ও ফ্ল্যাট নম্বর'
                  : 'House, Road & Flat number'
              }
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
            <input
              type="text"
              required
              value={addrArea}
              onChange={(e) => setAddrArea(e.target.value)}
              placeholder={lang === 'bn' ? 'এলাকা (যেমন: মিরপুর ১০, ঢাকা)' : 'Area (e.g. Mirpur 10, Dhaka)'}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
            <input
              type="text"
              value={addrNote}
              onChange={(e) => setAddrNote(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'রাইডারের জন্য নির্দেশনা (ঐচ্ছিক)'
                  : 'Delivery note (optional)'
              }
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAddAddress(false)}
                className="flex-1 min-h-[46px] rounded-xl bg-slate-100 text-slate-700 font-bold text-sm"
              >
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[46px] rounded-xl bg-[#0F766E] text-white font-bold text-sm"
              >
                {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Address'}
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  // ================= SUB-VIEW 6: DOSE REMINDERS =================
  return (
    <div className="space-y-4">
      <SubHeader
        title={lang === 'bn' ? 'ওষুধ খাওয়ার রিমাইন্ডার' : 'Daily Dose Reminders'}
        subtitle={
          lang === 'bn'
            ? 'প্রেসক্রিপশন থেকে স্বয়ংক্রিয়ভাবে তৈরি'
            : 'Auto-created from your scanned prescriptions'
        }
      />

      <MedicalSafetyCallout lang={lang} compact />

      <div className="space-y-3">
        {reminders.map((rem) => {
          const progressPct = Math.round(
            ((rem.totalDays - rem.daysLeft) / Math.max(1, rem.totalDays)) * 100
          );
          return (
            <div
              key={rem.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {lang === 'bn' ? rem.brandBn : rem.brand}
                  </h3>
                  <p className="text-sm font-semibold text-teal-800">
                    {toBnDigits(rem.dosage, lang)} • {tLoc(rem.instruction, lang)}
                  </p>
                </div>
                <span className="rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 shrink-0">
                  {lang === 'bn'
                    ? `${toBnDigits(rem.daysLeft, lang)} দিন বাকি`
                    : `${rem.daysLeft} days left`}
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-teal-600 rounded-full"
                  style={{ width: `${Math.max(12, progressPct)}%` }}
                />
              </div>

              <div className="grid grid-cols-1 gap-2">
                {rem.slots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => onToggleDoseTaken(rem.id, slot.id)}
                    className={`min-h-[50px] px-3.5 rounded-xl border-2 flex items-center justify-between transition ${
                      slot.taken
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : 'bg-slate-50 border-slate-200 text-slate-900 hover:border-teal-500'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {slot.taken ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-400 shrink-0" />
                      )}
                      <div className="text-left">
                        <p className="text-base font-bold leading-tight">
                          {tLoc(slot.label, lang)}
                        </p>
                        <p className="text-xs text-slate-600">{slot.time}</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${
                        slot.taken
                          ? 'bg-emerald-200/80 text-emerald-950'
                          : 'bg-white border border-slate-300 text-slate-700'
                      }`}
                    >
                      {slot.taken
                        ? lang === 'bn'
                          ? 'খাওয়া হয়েছে'
                          : 'Taken'
                        : lang === 'bn'
                        ? 'খেয়েছি চিহ্ন দিন'
                        : 'Mark Taken'}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-600 font-medium">
                  {lang === 'bn' ? 'নিয়মিত ওষুধ?' : 'Regular medicine?'}
                </span>
                <button
                  type="button"
                  onClick={() => onSubscribeDrug(rem.drugId)}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                    rem.subscribed
                      ? 'bg-teal-100 text-teal-900'
                      : 'bg-teal-700 text-white hover:bg-teal-800'
                  }`}
                >
                  <CalendarClock className="w-4 h-4" />
                  <span>
                    {rem.subscribed
                      ? lang === 'bn'
                        ? 'মাসিক সাবস্ক্রাইব করা'
                        : 'Subscribed Monthly'
                      : lang === 'bn'
                      ? 'মাসিক সাবস্ক্রাইব (৮% ছাড়)'
                      : 'Subscribe Monthly (8% off)'}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
