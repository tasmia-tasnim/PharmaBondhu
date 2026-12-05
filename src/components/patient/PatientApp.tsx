import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Mic,
  Search,
  Home,
  Store,
  Bell,
  Tag,
  CalendarClock,
  CheckCircle2,
  Circle,
  Plus,
  Truck,
  Timer,
  Phone,
  ArrowRightLeft,
  Sparkles,
  MapPin,
  Clock,
  AlertTriangle,
  PauseCircle,
  PlayCircle,
  Keyboard,
  X,
} from 'lucide-react';
import {
  ActiveDelivery,
  ActiveReservation,
  CartItem,
  DoseReminder,
  DrugInfo,
  ExtractedMedicine,
  Language,
  Pharmacy,
  SubscriptionItem,
  UserAccount,
} from '../../types';
import { DRUG_DATABASE } from '../../data/mockData';
import { t } from '../../data/translations';
import {
  formatBDT,
  formatCountdown,
  formatExpiryDate,
  getExpiryStatus,
  tLoc,
  toBnDigits,
} from '../../utils/helpers';
import {
  DrugSourcePill,
  ExpiryBadge,
  MedicalSafetyCallout,
  OverpricedBadge,
  StockOutBadge,
  VerifiedPharmacyBadge,
} from '../StatusBadges';
import { PrescriptionScannerModal } from './PrescriptionScannerModal';
import { VoiceSearchModal } from './VoiceSearchModal';
import { CartCheckoutModal } from './CartCheckoutModal';

type PatientTab = 'home' | 'shops' | 'reminders' | 'deals' | 'subs';

interface PatientAppProps {
  lang: Language;
  user: UserAccount;
  pharmacies: Pharmacy[];
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  isCartOpen: boolean;
  setIsCartOpen: React.Dispatch<React.SetStateAction<boolean>>;
  reminders: DoseReminder[];
  setReminders: React.Dispatch<React.SetStateAction<DoseReminder[]>>;
  subscriptions: SubscriptionItem[];
  setSubscriptions: React.Dispatch<React.SetStateAction<SubscriptionItem[]>>;
  onShowToast: (msg: string) => void;
}

export const PatientApp: React.FC<PatientAppProps> = ({
  lang,
  user,
  pharmacies,
  cart,
  setCart,
  isCartOpen,
  setIsCartOpen,
  reminders,
  setReminders,
  subscriptions,
  setSubscriptions,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<PatientTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState<string>(pharmacies[0]?.id ?? '');
  const [highlightedDrugId, setHighlightedDrugId] = useState<string | null>(null);

  // Active 20-minute Reservation & Home Delivery states
  const [reservation, setReservation] = useState<ActiveReservation | null>(null);
  const [delivery, setDelivery] = useState<ActiveDelivery | null>(null);

  // Live 1-second ticking timer for 20-min reserve hold
  useEffect(() => {
    if (!reservation) return;
    if (reservation.secondsRemaining <= 0) return;

    const timer = setInterval(() => {
      setReservation((prev) => {
        if (!prev) return null;
        const nextSec = Math.max(0, prev.secondsRemaining - 1);
        const shouldRemind = nextSec <= 300 && !prev.reminderShown;
        if (shouldRemind) {
          onShowToast(t('fiveMinWarning', lang));
        }
        return {
          ...prev,
          secondsRemaining: nextSec,
          reminderShown: prev.reminderShown || shouldRemind,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [reservation, lang, onShowToast]);

  const selectedPharmacy =
    pharmacies.find((p) => p.id === selectedPharmacyId) ?? pharmacies[0];

  // Filtered drug database for typed or voice search
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return DRUG_DATABASE.filter(
      (d) =>
        d.brand.toLowerCase().includes(q) ||
        d.brandBn.toLowerCase().includes(q) ||
        d.generic.toLowerCase().includes(q) ||
        d.category.en.toLowerCase().includes(q) ||
        d.category.bn.toLowerCase().includes(q) ||
        d.voiceKeywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  // All Orange-flagged Near-Expiry Deals across pharmacies
  const nearExpiryDeals = useMemo(() => {
    const deals: {
      pharmacy: Pharmacy;
      drug: DrugInfo;
      price: number;
      discountPrice: number;
      expiryDate: string;
      stockQty: number;
    }[] = [];

    pharmacies.forEach((ph) => {
      ph.inventory.forEach((inv) => {
        const status = getExpiryStatus(inv.expiryDate);
        if (inv.inStock && (inv.isNearExpiry || status === 'expiring_soon')) {
          const drug = DRUG_DATABASE.find((d) => d.id === inv.drugId);
          if (drug) {
            const discountPrice = inv.discountPrice ?? Math.round(drug.mrp * 0.7);
            deals.push({
              pharmacy: ph,
              drug,
              price: drug.mrp,
              discountPrice,
              expiryDate: inv.expiryDate,
              stockQty: inv.stockQty,
            });
          }
        }
      });
    });

    return deals;
  }, [pharmacies]);

  const addToCart = (newItems: CartItem[], clearExisting = false) => {
    setCart((prev) => {
      const base = clearExisting ? [] : [...prev];
      newItems.forEach((incoming) => {
        const idx = base.findIndex(
          (i) => i.drugId === incoming.drugId && i.pharmacyId === incoming.pharmacyId
        );
        if (idx >= 0) {
          base[idx] = { ...base[idx], quantity: base[idx].quantity + incoming.quantity };
        } else {
          base.push(incoming);
        }
      });
      return base;
    });
    onShowToast(
      lang === 'bn'
        ? 'ওষুধ আপনার ব্যাগে যোগ হয়েছে!'
        : 'Added to your medicine bag!'
    );
    if (clearExisting) {
      setIsCartOpen(true);
    }
  };

  const updateCartQty = (drugId: string, pharmacyId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.drugId === drugId && item.pharmacyId === pharmacyId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (drugId: string, pharmacyId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.drugId === drugId && item.pharmacyId === pharmacyId))
    );
  };

  const handleConfirmDelivery = () => {
    if (cart.length === 0) return;
    const primaryShop =
      pharmacies.find((p) => p.id === cart[0].pharmacyId) ?? pharmacies[0];
    const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

    setDelivery({
      id: `DLV-${Math.floor(1000 + Math.random() * 9000)}`,
      pharmacyName: primaryShop.name,
      riderName: lang === 'bn' ? 'রাকিব হাসান' : 'Rakib Hasan',
      riderPhone: '01755-889900',
      etaMins: primaryShop.etaMins,
      status: 'on_the_way',
      items: [...cart],
      totalAmount: subtotal + 30,
      deliveryFee: 30,
    });
    setCart([]);
    setIsCartOpen(false);
    setActiveTab('home');
    onShowToast(
      lang === 'bn'
        ? 'হোম ডেলিভারি নিশ্চিত হয়েছে! রাইডার রওনা হয়েছেন।'
        : 'Home delivery confirmed! Rider is on the way.'
    );
  };

  const handleConfirmReserve = () => {
    if (cart.length === 0) return;
    const primaryShop =
      pharmacies.find((p) => p.id === cart[0].pharmacyId) ?? pharmacies[0];
    const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

    setReservation({
      id: `RES-${Date.now()}`,
      pharmacyId: primaryShop.id,
      pharmacyName: primaryShop.name,
      pharmacyArea: primaryShop.area,
      pickupCode: `PB-${Math.floor(100 + Math.random() * 899)}`,
      items: [...cart],
      totalAmount: subtotal,
      secondsRemaining: 20 * 60, // 20:00 countdown
      reminderShown: false,
    });
    setCart([]);
    setIsCartOpen(false);
    setActiveTab('home');
    onShowToast(
      lang === 'bn'
        ? '২০ মিনিটের জন্য ওষুধ রিজার্ভ করা হয়েছে!'
        : 'Medicines reserved for 20 minutes!'
    );
  };

  const handleSavePrescriptionToReminders = (meds: ExtractedMedicine[]) => {
    setReminders((prev) => {
      const next = [...prev];
      meds.forEach((med) => {
        const drug = DRUG_DATABASE.find((d) => d.id === med.drugId);
        if (!drug) return;
        const alreadyExists = next.some((r) => r.drugId === drug.id);
        if (alreadyExists) return;

        const parts = med.dosage.split('+').map((s) => s.trim());
        const slots: DoseReminder['slots'] = [];
        if (!parts[0] || parts[0] !== '0') {
          slots.push({
            id: 'morning',
            label: { en: 'Morning', bn: 'সকাল' },
            time: '08:30 AM',
            taken: false,
          });
        }
        if (parts[1] && parts[1] !== '0') {
          slots.push({
            id: 'noon',
            label: { en: 'Noon', bn: 'দুপুর' },
            time: '02:00 PM',
            taken: false,
          });
        }
        if (!parts[2] || parts[2] !== '0') {
          slots.push({
            id: 'night',
            label: { en: 'Night', bn: 'রাত' },
            time: '09:30 PM',
            taken: false,
          });
        }

        next.unshift({
          id: `rem-${Date.now()}-${drug.id}`,
          drugId: drug.id,
          brand: drug.brand,
          brandBn: drug.brandBn,
          dosage: med.dosage,
          daysLeft: med.days,
          totalDays: med.days,
          instruction: med.timing,
          subscribed: false,
          slots:
            slots.length > 0
              ? slots
              : [{ id: 'night', label: { en: 'Night', bn: 'রাত' }, time: '09:30 PM', taken: false }],
        });
      });
      return next;
    });
    onShowToast(
      lang === 'bn'
        ? 'প্রেসক্রিপশনের ওষুধগুলো ডোজ রিমাইন্ডারে যুক্ত হয়েছে!'
        : 'Prescription medicines added to Dose Reminders!'
    );
  };

  const toggleDoseTaken = (reminderId: string, slotId: 'morning' | 'noon' | 'night') => {
    setReminders((prev) =>
      prev.map((rem) =>
        rem.id === reminderId
          ? {
              ...rem,
              slots: rem.slots.map((s) =>
                s.id === slotId ? { ...s, taken: !s.taken } : s
              ),
            }
          : rem
      )
    );
  };

  const subscribeDrug = (drugId: string) => {
    const drug = DRUG_DATABASE.find((d) => d.id === drugId);
    if (!drug) return;
    const exists = subscriptions.some((s) => s.drugId === drugId);
    if (exists) {
      setActiveTab('subs');
      return;
    }

    const qty = 3;
    const mrpTotal = drug.mrp * qty;
    const discountPercent = 8;
    const monthlyPrice = Math.round(mrpTotal * (1 - discountPercent / 100));

    const newSub: SubscriptionItem = {
      id: `sub-${Date.now()}`,
      drugId: drug.id,
      brand: drug.brand,
      brandBn: drug.brandBn,
      generic: drug.generic,
      pharmacyName: pharmacies[0].name,
      mrpTotal,
      discountPercent,
      monthlyPrice,
      nextDeliveryDate: '2027-01-05',
      active: true,
      quantityPerMonth: qty,
    };

    setSubscriptions((prev) => [newSub, ...prev]);
    setReminders((prev) =>
      prev.map((r) => (r.drugId === drugId ? { ...r, subscribed: true } : r))
    );
    onShowToast(
      lang === 'bn'
        ? `${drug.brandBn} মাসিক সাবস্ক্রিপশনে যুক্ত হয়েছে (৮% ছাড়)!`
        : `${drug.brand} added to Monthly Subscription (8% off)!`
    );
  };

  const toggleSubscriptionActive = (subId: string) => {
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, active: !s.active } : s))
    );
  };

  const switchToShopWithStock = (drugId: string) => {
    const altShop = pharmacies.find(
      (p) =>
        p.id !== selectedPharmacyId &&
        p.inventory.some((inv) => inv.drugId === drugId && inv.inStock)
    );
    if (altShop) {
      setSelectedPharmacyId(altShop.id);
      setHighlightedDrugId(drugId);
      onShowToast(
        lang === 'bn'
          ? `${tLoc(altShop.name, lang)}-এ স্টক পাওয়া গেছে!`
          : `Switched to ${tLoc(altShop.name, lang)} (in stock)!`
      );
    }
  };

  const openDrugInShops = (drugId: string) => {
    const bestShop =
      pharmacies.find(
        (p) => p.verified && p.inventory.some((i) => i.drugId === drugId && i.inStock)
      ) ?? pharmacies[0];
    setSelectedPharmacyId(bestShop.id);
    setHighlightedDrugId(drugId);
    setActiveTab('shops');
  };

  // Next pending reminder for Home summary
  const pendingSlotsCount = reminders.reduce(
    (sum, r) => sum + r.slots.filter((s) => !s.taken).length,
    0
  );

  return (
    <div className="flex flex-col min-h-[calc(100dvh-64px)] bg-[#F6F9F8]">
      {/* Scrollable Main Content */}
      <main className="flex-1 px-4 py-4 pb-28 space-y-4">
        {/* PERSISTENT 20-MINUTE RESERVE COUNTDOWN BANNER */}
        {reservation && (
          <section
            aria-label="Active pharmacy reservation"
            className={`rounded-2xl border-2 p-4 space-y-3 shadow-sm ${
              reservation.secondsRemaining <= 300
                ? 'bg-red-50 border-red-400'
                : 'bg-amber-50 border-amber-400'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    reservation.secondsRemaining <= 300
                      ? 'bg-red-700 text-white'
                      : 'bg-amber-600 text-white'
                  }`}
                >
                  <Timer className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    {t('reserveTimerTitle', lang)}
                  </p>
                  <p className="text-xs text-slate-700 mt-0.5">
                    {tLoc(reservation.pharmacyName, lang)} •{' '}
                    {tLoc(reservation.pharmacyArea, lang)}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-black tracking-tight tabular-nums text-slate-950">
                  {formatCountdown(reservation.secondsRemaining, lang)}
                </p>
                <p className="text-[11px] font-bold text-slate-600">
                  {lang === 'bn' ? 'সময় বাকি' : 'time left'}
                </p>
              </div>
            </div>

            {reservation.secondsRemaining <= 300 && (
              <div className="flex items-center gap-2 rounded-xl bg-red-100 border border-red-300 px-3 py-2 text-xs font-bold text-red-900">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{t('fiveMinWarning', lang)}</span>
              </div>
            )}

            <div className="flex items-center justify-between bg-white/90 rounded-xl px-3.5 py-2.5 border border-amber-200">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t('pickupCodeLabel', lang)}
                </p>
                <p className="text-lg font-black tracking-wider text-slate-900">
                  {reservation.pickupCode}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-500">
                  {lang === 'bn' ? 'দোকানে দেবেন' : 'Pay at shop'}
                </p>
                <p className="text-base font-extrabold text-slate-900">
                  {formatBDT(reservation.totalAmount, lang)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {reservation.secondsRemaining > 300 && (
                <button
                  type="button"
                  onClick={() => {
                    setReservation((prev) =>
                      prev ? { ...prev, secondsRemaining: 240, reminderShown: true } : null
                    );
                    onShowToast(t('fiveMinWarning', lang));
                  }}
                  className="flex-1 min-h-[42px] rounded-xl bg-white border border-amber-400 text-amber-950 text-xs font-bold px-2.5"
                >
                  {lang === 'bn' ? '৪ মি. সতর্কতা দেখুন' : 'Test 4-min alert'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setReservation(null);
                  onShowToast(
                    lang === 'bn'
                      ? 'ধন্যবাদ! ওষুধ সংগ্রহ সম্পন্ন হয়েছে।'
                      : 'Pickup complete! Get well soon.'
                  );
                }}
                className="flex-1 min-h-[42px] rounded-xl bg-slate-900 text-white text-xs font-bold px-3"
              >
                {lang === 'bn' ? 'সংগ্রহ করেছি' : 'Mark Picked Up'}
              </button>
            </div>
          </section>
        )}

        {/* PERSISTENT ACTIVE HOME DELIVERY CARD */}
        {delivery && (
          <section className="rounded-2xl bg-white border-2 border-teal-600 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    {lang === 'bn'
                      ? `রাইডার আসছেন • ${toBnDigits(delivery.etaMins, lang)} মিনিট`
                      : `Rider on the way • ${delivery.etaMins} min`}
                  </p>
                  <p className="text-xs text-slate-600">
                    {tLoc(delivery.pharmacyName, lang)} • {delivery.riderName}
                  </p>
                </div>
              </div>
              <a
                href={`tel:${delivery.riderPhone}`}
                className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center shrink-0"
                aria-label="Call rider"
              >
                <Phone className="w-5 h-5" />
              </a>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full w-2/3 bg-teal-600 rounded-full" />
            </div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>{lang === 'bn' ? 'প্যাকিং সম্পন্ন' : 'Packed'}</span>
              <span className="text-teal-800 font-bold">
                {lang === 'bn' ? 'পথে আছেন' : 'On the way'}
              </span>
              <button
                type="button"
                onClick={() => setDelivery(null)}
                className="text-teal-800 underline font-bold"
              >
                {lang === 'bn' ? 'পেয়েছি' : 'Mark Received'}
              </button>
            </div>
          </section>
        )}

        {/* ================= TAB 1: HOME ================= */}
        {activeTab === 'home' && (
          <div className="space-y-4">
            {/* Friendly Greeting */}
            <div>
              <p className="text-sm font-semibold text-teal-800">{t('greeting', lang)},</p>
              <h2 className="text-2xl font-extrabold text-slate-900 leading-tight">
                {user.name}
              </h2>
            </div>

            {/* FRONT & CENTER: PRESCRIPTION SCAN HERO (1st tap of 2-tap scan flow) */}
            <section className="rounded-3xl bg-gradient-to-br from-[#0F766E] to-[#115E59] text-white p-5 shadow-md space-y-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  {lang === 'bn' ? 'মাত্র ২ ট্যাপে প্রেসক্রিপশন স্ক্যান' : '2-Tap Prescription Scan'}
                </span>
                <h3 className="text-2xl font-extrabold leading-snug">
                  {t('scanHeroTitle', lang)}
                </h3>
                <p className="text-sm text-teal-50/95 leading-relaxed">
                  {t('scanHeroSub', lang)}
                </p>
              </div>

              {/* ONE CLEAR PRIMARY BUTTON */}
              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="w-full min-h-[56px] rounded-2xl bg-white text-teal-950 font-extrabold text-lg flex items-center justify-center gap-2.5 shadow-sm hover:bg-teal-50 active:scale-[0.99] transition"
              >
                <Camera className="w-6 h-6 text-teal-700" />
                <span>{t('scanPrimaryBtn', lang)}</span>
              </button>

              {/* Visually quieter secondary action */}
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('patient-medicine-search');
                  el?.focus();
                }}
                className="w-full min-h-[40px] rounded-xl bg-white/10 hover:bg-white/15 text-teal-50 font-semibold text-sm flex items-center justify-center gap-2 transition"
              >
                <Keyboard className="w-4 h-4" />
                <span>{t('typeMedicineBtn', lang)}</span>
              </button>
            </section>

            {/* SEARCH BAR + PROMINENT BANGLA VOICE SEARCH */}
            <section className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="patient-medicine-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('searchPlaceholder', lang)}
                    className="w-full min-h-[50px] pl-11 pr-9 rounded-xl border border-slate-300 bg-slate-50 text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Prominent Bangla Voice Search Button */}
                <button
                  type="button"
                  onClick={() => setIsVoiceOpen(true)}
                  aria-label={t('voiceSearchBtn', lang)}
                  className="min-h-[50px] px-3.5 rounded-xl bg-teal-50 border-2 border-teal-700 text-teal-900 font-bold text-sm flex items-center gap-1.5 shrink-0 active:scale-95 transition"
                >
                  <Mic className="w-5 h-5 text-teal-700" />
                  <span>{lang === 'bn' ? 'বলুন' : 'Voice'}</span>
                </button>
              </div>

              {/* Quick tap medicine suggestions for elderly / low-literacy users */}
              {!searchQuery.trim() && (
                <div className="flex flex-wrap gap-2">
                  {[
                    { bn: 'নাপা এক্সট্রা', en: 'Napa Extra', q: 'Napa' },
                    { bn: 'সার্জেল ২০', en: 'Sergel 20', q: 'Sergel' },
                    { bn: 'ইনসুলিন', en: 'Insulin', q: 'Insulin' },
                    { bn: 'ওসার্টিল ৫০', en: 'Osartil 50', q: 'Osartil' },
                  ].map((chip) => (
                    <button
                      key={chip.q}
                      type="button"
                      onClick={() => setSearchQuery(lang === 'bn' ? chip.bn : chip.en)}
                      className="min-h-[38px] px-3 rounded-full bg-slate-100 hover:bg-teal-50 border border-slate-200 text-slate-800 text-xs font-bold transition"
                    >
                      {lang === 'bn' ? chip.bn : chip.en}
                    </button>
                  ))}
                </div>
              )}

              {/* Search Results from Verified BD Drug DB */}
              {searchQuery.trim() && (
                <div className="space-y-3 pt-1">
                  <DrugSourcePill lang={lang} />

                  {searchResults.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                      <p className="font-bold text-slate-800">
                        {lang === 'bn'
                          ? `"${searchQuery}" নামে কোনো ওষুধ পাওয়া যায়নি`
                          : `No medicine found for "${searchQuery}"`}
                      </p>
                      <p className="text-sm text-slate-600">
                        {lang === 'bn'
                          ? 'নাপা, সার্জেল, মোনাস, ইনসুলিন বা কমেট লিখে খুঁজুন।'
                          : 'Try Napa, Sergel, Monas, Insulin, Comet, or Osartil.'}
                      </p>
                    </div>
                  ) : (
                    searchResults.map((drug) => (
                      <div
                        key={drug.id}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-lg font-extrabold text-slate-900">
                              {lang === 'bn' ? drug.brandBn : drug.brand}
                            </h4>
                            <p className="text-sm text-slate-600">{drug.generic}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{drug.company}</p>
                          </div>
                          <span className="rounded-lg bg-teal-100 text-teal-950 font-extrabold text-sm px-2.5 py-1 shrink-0">
                            MRP {formatBDT(drug.mrp, lang)}
                          </span>
                        </div>

                        <p className="text-sm text-slate-800 font-medium">
                          {tLoc(drug.description, lang)}
                        </p>
                        <p className="text-xs text-slate-600">{tLoc(drug.keyInfo, lang)}</p>

                        <div className="text-xs bg-white rounded-xl p-2.5 border border-slate-200 space-y-1">
                          <p className="font-bold text-slate-700">
                            {t('alternativesLabel', lang)} ({toBnDigits(drug.priceRangeBD, lang)}):
                          </p>
                          <p className="text-slate-600">
                            {drug.alternatives
                              .map((a) => `${a.brand} (${a.company} • ৳${a.pricePerStrip})`)
                              .join(', ')}
                          </p>
                        </div>

                        <MedicalSafetyCallout lang={lang} compact />

                        <button
                          type="button"
                          onClick={() => openDrugInShops(drug.id)}
                          className="w-full min-h-[46px] rounded-xl bg-[#0F766E] text-white font-bold text-sm flex items-center justify-center gap-2"
                        >
                          <Store className="w-4 h-4" />
                          <span>
                            {lang === 'bn'
                              ? 'কাছের ফার্মেসিতে দাম ও স্টক দেখুন'
                              : 'Compare Nearby Verified Shops'}
                          </span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </section>

            {/* Quick Helpful Shortcuts (Icons + Words) */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('deals')}
                className="min-h-[104px] p-3.5 rounded-2xl bg-orange-50 border border-orange-200 text-left flex flex-col justify-between hover:bg-orange-100/60 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-orange-200/80 text-orange-900 flex items-center justify-center">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-base font-extrabold text-orange-950 leading-snug">
                    {lang === 'bn' ? 'ডিসকাউন্ট কর্নার' : 'Discount Corner'}
                  </p>
                  <p className="text-xs font-semibold text-orange-900/90 mt-0.5">
                    {lang === 'bn'
                      ? `${toBnDigits(nearExpiryDeals.length, lang)}টি ওষুধে ৩০% পর্যন্ত ছাড়`
                      : `${nearExpiryDeals.length} near-expiry deals • 30% off`}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('reminders')}
                className="min-h-[104px] p-3.5 rounded-2xl bg-white border border-slate-200 text-left flex flex-col justify-between hover:bg-slate-50 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-base font-extrabold text-slate-900 leading-snug">
                    {lang === 'bn' ? 'আজকের ডোজ' : "Today's Doses"}
                  </p>
                  <p className="text-xs font-semibold text-slate-600 mt-0.5">
                    {pendingSlotsCount > 0
                      ? lang === 'bn'
                        ? `${toBnDigits(pendingSlotsCount, lang)}টি ডোজ বাকি আছে`
                        : `${pendingSlotsCount} doses left today`
                      : lang === 'bn'
                      ? 'সব ডোজ খাওয়া হয়েছে!'
                      : 'All doses taken today!'}
                  </p>
                </div>
              </button>
            </div>

            {/* Nearest Verified Pharmacy Preview */}
            <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">
                  {lang === 'bn' ? 'কাছের যাচাইকৃত ফার্মেসি' : 'Nearest Verified Pharmacy'}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('shops')}
                  className="text-sm font-bold text-teal-800"
                >
                  {lang === 'bn' ? 'সব দেখুন' : 'View all'}
                </button>
              </div>
              {pharmacies.slice(0, 2).map((shop) => (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => {
                    setSelectedPharmacyId(shop.id);
                    setActiveTab('shops');
                  }}
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-left flex items-center justify-between gap-2 hover:bg-teal-50/40 transition"
                >
                  <div className="space-y-1">
                    <VerifiedPharmacyBadge lang={lang} />
                    <p className="text-base font-bold text-slate-900">{tLoc(shop.name, lang)}</p>
                    <p className="text-xs text-slate-600">
                      {tLoc(shop.area, lang)} • {toBnDigits(shop.distanceKm, lang)}{' '}
                      {lang === 'bn' ? 'কিমি' : 'km'} • {tLoc(shop.openHours, lang)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1.5 rounded-lg shrink-0">
                    {toBnDigits(shop.etaMins, lang)} {lang === 'bn' ? 'মি.' : 'min'}
                  </span>
                </button>
              ))}
            </section>
          </div>
        )}

        {/* ================= TAB 2: SHOPS (ORDER & PRICE TRANSPARENCY) ================= */}
        {activeTab === 'shops' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn' ? 'ফার্মেসি ও স্বচ্ছ মূল্য তালিকা' : 'Pharmacies & Price Transparency'}
              </h2>
              <p className="text-sm text-slate-600">
                {lang === 'bn'
                  ? 'প্রতিটি ওষুধের আসল MRP, মেয়াদ ও স্টক সরাসরি দেখুন।'
                  : 'See official MRP, overpriced flags, expiry dates & stock upfront.'}
              </p>
            </div>

            {/* Pharmacy Picker Chips */}
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {pharmacies.map((ph) => {
                const isSelected = ph.id === selectedPharmacy.id;
                return (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => {
                      setSelectedPharmacyId(ph.id);
                      setHighlightedDrugId(null);
                    }}
                    className={`min-h-[68px] min-w-[205px] p-3 rounded-2xl border-2 text-left shrink-0 transition ${
                      isSelected
                        ? 'bg-teal-50 border-teal-700 shadow-sm'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      {ph.verified ? (
                        <span className="text-[11px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full">
                          ✓ {lang === 'bn' ? 'যাচাইকৃত' : 'Verified'}
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded-full">
                          ! {lang === 'bn' ? 'অযাচাইকৃত' : 'Unverified'}
                        </span>
                      )}
                      <span className="text-xs font-semibold text-slate-600">
                        {toBnDigits(ph.distanceKm, lang)} {lang === 'bn' ? 'কিমি' : 'km'}
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-slate-900 truncate">
                      {tLoc(ph.name, lang)}
                    </p>
                    <p className="text-xs text-slate-600 truncate">{tLoc(ph.area, lang)}</p>
                  </button>
                );
              })}
            </div>

            {/* Selected Pharmacy Header Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {tLoc(selectedPharmacy.name, lang)}
                  </h3>
                  <p className="text-sm text-slate-600 flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-teal-700" />
                    {tLoc(selectedPharmacy.area, lang)}
                  </p>
                </div>
                {selectedPharmacy.verified ? (
                  <VerifiedPharmacyBadge lang={lang} />
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-bold text-rose-900">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {lang === 'bn' ? 'দাম যাচাই করে কিনুন' : 'Check MRP carefully'}
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-600">
                {tLoc(selectedPharmacy.openHours, lang)} •{' '}
                {lang === 'bn'
                  ? `ডেলিভারি ${toBnDigits(selectedPharmacy.etaMins, lang)} মিনিট বা ২০ মিনিট ফ্রি রিজার্ভ`
                  : `${selectedPharmacy.etaMins} min delivery or free 20-min reserve`}
              </p>
            </div>

            {/* Pharmacy Medicines with Trust Cues Visible Immediately */}
            <div className="space-y-3">
              {selectedPharmacy.inventory.map((inv) => {
                const drug = DRUG_DATABASE.find((d) => d.id === inv.drugId);
                if (!drug) return null;
                const overDiff = inv.price > drug.mrp ? inv.price - drug.mrp : 0;
                const expiryStatus = getExpiryStatus(inv.expiryDate);
                const isHighlighted = highlightedDrugId === drug.id;

                return (
                  <div
                    key={inv.drugId}
                    className={`bg-white rounded-2xl border-2 p-4 space-y-3 shadow-sm ${
                      isHighlighted
                        ? 'border-teal-600 ring-2 ring-teal-200'
                        : overDiff > 0
                        ? 'border-rose-200'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-lg font-extrabold text-slate-900">
                          {lang === 'bn' ? drug.brandBn : drug.brand}
                        </h4>
                        <p className="text-sm text-slate-600">{drug.generic}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {drug.company} • {tLoc(drug.unitLabel, lang)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={`text-xl font-black ${
                            overDiff > 0 ? 'text-rose-700' : 'text-slate-900'
                          }`}
                        >
                          {formatBDT(inv.price, lang)}
                        </p>
                        <p className="text-xs font-semibold text-slate-500">
                          MRP: {formatBDT(drug.mrp, lang)}
                        </p>
                      </div>
                    </div>

                    {/* Trust Cues Visible WITHOUT Opening Detail Page */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {inv.inStock ? (
                        <ExpiryBadge
                          status={expiryStatus}
                          expiryDate={inv.expiryDate}
                          lang={lang}
                        />
                      ) : (
                        <StockOutBadge lang={lang} />
                      )}
                      {overDiff > 0 && <OverpricedBadge lang={lang} diff={overDiff} />}
                      {inv.inStock && overDiff === 0 && (
                        <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-2.5 py-1 text-xs font-semibold text-teal-900">
                          ✓ {t('fairPrice', lang)}
                        </span>
                      )}
                    </div>

                    {/* Action Row */}
                    {inv.inStock ? (
                      <button
                        type="button"
                        onClick={() =>
                          addToCart([
                            {
                              drugId: drug.id,
                              pharmacyId: selectedPharmacy.id,
                              quantity: 1,
                              unitPrice: inv.price,
                              mrp: drug.mrp,
                              expiryDate: inv.expiryDate,
                            },
                          ])
                        }
                        className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white font-bold text-base flex items-center justify-center gap-2 active:scale-[0.99] transition"
                      >
                        <Plus className="w-5 h-5" />
                        <span>{lang === 'bn' ? 'ব্যাগে যোগ করুন' : 'Add to Bag'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => switchToShopWithStock(drug.id)}
                        className="w-full min-h-[48px] rounded-xl bg-amber-100 border border-amber-300 text-amber-950 font-bold text-sm flex items-center justify-center gap-2 hover:bg-amber-200/70 transition"
                      >
                        <ArrowRightLeft className="w-4 h-4" />
                        <span>
                          {lang === 'bn'
                            ? 'যে ফার্মেসিতে স্টক আছে সেখানে যান'
                            : 'Switch to Pharmacy With Stock'}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 3: DOSE REMINDERS ================= */}
        {activeTab === 'reminders' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn' ? 'ওষুধ খাওয়ার রিমাইন্ডার' : 'Daily Dose Reminders'}
              </h2>
              <p className="text-sm text-slate-600">
                {lang === 'bn'
                  ? 'প্রেসক্রিপশনের দিন ও সময় অনুযায়ী স্বয়ংক্রিয় রিমাইন্ডার।'
                  : 'Automatically created from your scanned prescriptions.'}
              </p>
            </div>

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

                    {/* Course Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-teal-600 rounded-full"
                        style={{ width: `${Math.max(12, progressPct)}%` }}
                      />
                    </div>

                    {/* Big Tap-to-Mark-Taken Dose Buttons */}
                    <div className="grid grid-cols-1 gap-2">
                      {rem.slots.map((slot) => (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => toggleDoseTaken(rem.id, slot.id)}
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

                    {/* Feed directly into Monthly Subscription */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-600 font-medium">
                        {lang === 'bn' ? 'নিয়মিত ওষুধ?' : 'Regular medicine?'}
                      </span>
                      <button
                        type="button"
                        onClick={() => subscribeDrug(rem.drugId)}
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
        )}

        {/* ================= TAB 4: NEAR-EXPIRY DISCOUNT CORNER ================= */}
        {activeTab === 'deals' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-orange-50 border-2 border-orange-300 p-4 space-y-2">
              <div className="flex items-center gap-2 text-orange-950">
                <Clock className="w-6 h-6 text-orange-700 shrink-0" />
                <h2 className="text-xl font-extrabold">
                  {lang === 'bn' ? 'কম দামে নিরাপদ ওষুধ কর্নার' : 'Near-Expiry Discount Corner'}
                </h2>
              </div>
              <p className="text-sm text-orange-950/90">
                {lang === 'bn'
                  ? 'কমলা চিহ্নিত ওষুধগুলোর মেয়াদ আরও ২–৪ মাস আছে। তাৎক্ষণিক কোর্সের জন্য নিরাপদ ও ৩০% পর্যন্ত সাশ্রয়ী।'
                  : 'Orange-flagged medicines still have 2–4 months of valid shelf life — safe for immediate use at up to 30% off MRP.'}
              </p>
            </div>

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
                        addToCart([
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
                          ? `ছাড়ে ব্যাগে যোগ করুন (${formatBDT(deal.discountPrice, lang)})`
                          : `Add Discount Pack (${formatBDT(deal.discountPrice, lang)})`}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 5: MONTHLY SUBSCRIPTIONS ================= */}
        {activeTab === 'subs' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn' ? 'মাসিক ওষুধ সাবস্ক্রিপশন' : 'Monthly Pharmacy Subscriptions'}
              </h2>
              <p className="text-sm text-slate-600">
                {lang === 'bn'
                  ? 'ইনসুলিন বা নিয়মিত ওষুধে প্রতি মাসে স্বয়ংক্রিয় ডেলিভারি ও ৮–১০% ছাড়।'
                  : 'Auto-refill regular medicines like insulin every month with 8–10% off.'}
              </p>
            </div>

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
                            : `Active • ${sub.discountPercent}% Discount`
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
                      onClick={() => toggleSubscriptionActive(sub.id)}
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

            {/* Add More Regular Chronic Medicines */}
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
                      onClick={() => subscribeDrug(d.id)}
                      className="min-h-[42px] px-3 rounded-xl bg-[#0F766E] text-white text-xs font-bold shrink-0"
                    >
                      + {lang === 'bn' ? 'যোগ করুন' : 'Subscribe'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM NAVIGATION BAR (Mobile App Style, 56px+ targets, icons + words) */}
      <nav
        aria-label="Patient navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-white border-t border-slate-200 px-1.5 py-1.5 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            { id: 'home' as PatientTab, icon: Home, label: t('navHome', lang) },
            { id: 'shops' as PatientTab, icon: Store, label: t('navPharmacies', lang) },
            { id: 'reminders' as PatientTab, icon: Bell, label: t('navReminders', lang) },
            { id: 'deals' as PatientTab, icon: Tag, label: t('navOffers', lang) },
            { id: 'subs' as PatientTab, icon: CalendarClock, label: t('navSubs', lang) },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[54px] rounded-xl flex flex-col items-center justify-center gap-0.5 px-1 transition ${
                  active
                    ? 'bg-teal-50 text-teal-800 font-extrabold'
                    : 'text-slate-600 hover:bg-slate-50 font-semibold'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-teal-700' : 'text-slate-500'}`} />
                <span className="text-[11px] leading-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {isScannerOpen && (
        <PrescriptionScannerModal
          lang={lang}
          pharmacies={pharmacies}
          onClose={() => setIsScannerOpen(false)}
          onAddItemsToCart={addToCart}
          onSaveToReminders={handleSavePrescriptionToReminders}
        />
      )}

      {isVoiceOpen && (
        <VoiceSearchModal
          lang={lang}
          onClose={() => setIsVoiceOpen(false)}
          onSelectQuery={(q) => {
            setSearchQuery(q);
            setActiveTab('home');
          }}
        />
      )}

      {isCartOpen && (
        <CartCheckoutModal
          lang={lang}
          cart={cart}
          pharmacies={pharmacies}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={updateCartQty}
          onRemoveItem={removeCartItem}
          onConfirmDelivery={handleConfirmDelivery}
          onConfirmReserve={handleConfirmReserve}
        />
      )}
    </div>
  );
};
