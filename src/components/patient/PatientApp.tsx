import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Mic,
  Search,
  Home,
  Store,
  Bell,
  Tag,
  CheckCircle2,
  Plus,
  Minus,
  Trash2,
  Truck,
  Timer,
  Phone,
  ArrowRightLeft,
  Sparkles,
  MapPin,
  AlertTriangle,
  Keyboard,
  ShoppingBag,
  User,
} from 'lucide-react';
import {
  ActiveDelivery,
  ActiveReservation,
  CartItem,
  DoseReminder,
  DrugInfo,
  ExtractedMedicine,
  Language,
  PatientOrderHistory,
  PatientReview,
  Pharmacy,
  SavedAddress,
  SubscriptionItem,
  UserAccount,
} from '../../types';
import { DRUG_DATABASE, INITIAL_RECENT_SEARCHES } from '../../data/mockData';
import { t } from '../../data/translations';
import {
  formatBDT,
  formatCountdown,
  getExpiryStatus,
  tLoc,
  toBnDigits,
} from '../../utils/helpers';
import {
  ExpiryBadge,
  OverpricedBadge,
  StockOutBadge,
  VerifiedPharmacyBadge,
} from '../StatusBadges';
import { PrescriptionScannerModal } from './PrescriptionScannerModal';
import { VoiceSearchModal } from './VoiceSearchModal';
import { SearchExperience } from './SearchExperience';
import { AccountDashboard, AccountSection } from './AccountDashboard';

type PatientTab = 'home' | 'pharmacy' | 'search' | 'cart' | 'account';

interface PatientAppProps {
  lang: Language;
  user: UserAccount;
  pharmacies: Pharmacy[];
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  reminders: DoseReminder[];
  setReminders: React.Dispatch<React.SetStateAction<DoseReminder[]>>;
  subscriptions: SubscriptionItem[];
  setSubscriptions: React.Dispatch<React.SetStateAction<SubscriptionItem[]>>;
  orderHistory: PatientOrderHistory[];
  setOrderHistory: React.Dispatch<React.SetStateAction<PatientOrderHistory[]>>;
  reviews: PatientReview[];
  setReviews: React.Dispatch<React.SetStateAction<PatientReview[]>>;
  addresses: SavedAddress[];
  setAddresses: React.Dispatch<React.SetStateAction<SavedAddress[]>>;
  onLogout: () => void;
  onShowToast: (msg: string) => void;
}

export const PatientApp: React.FC<PatientAppProps> = ({
  lang,
  user,
  pharmacies,
  cart,
  setCart,
  reminders,
  setReminders,
  subscriptions,
  setSubscriptions,
  orderHistory,
  setOrderHistory,
  reviews,
  setReviews,
  addresses,
  setAddresses,
  onLogout,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<PatientTab>('home');
  const [accountSection, setAccountSection] = useState<AccountSection>('menu');

  // Search state shared cleanly between Pharmacy top search box & Search tab
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(INITIAL_RECENT_SEARCHES);
  const [returnTabAfterSearch, setReturnTabAfterSearch] = useState<PatientTab>('pharmacy');

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);

  // Pharmacies sorted near to far
  const sortedPharmacies = useMemo(
    () => [...pharmacies].sort((a, b) => a.distanceKm - b.distanceKm),
    [pharmacies]
  );

  const [selectedPharmacyId, setSelectedPharmacyId] = useState<string>(
    sortedPharmacies[0]?.id ?? ''
  );
  const [highlightedDrugId, setHighlightedDrugId] = useState<string | null>(null);

  // Cart checkout fulfillment mode
  const [fulfillment, setFulfillment] = useState<'delivery' | 'reserve'>('delivery');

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
    sortedPharmacies.find((p) => p.id === selectedPharmacyId) ?? sortedPharmacies[0];

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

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

    sortedPharmacies.forEach((ph) => {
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
  }, [sortedPharmacies]);

  const commitSearchTerm = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => [
      clean,
      ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
    ].slice(0, 8));
  };

  const openSearchFrom = (fromTab: PatientTab, initialQuery?: string) => {
    setReturnTabAfterSearch(fromTab);
    if (typeof initialQuery === 'string') {
      setSearchQuery(initialQuery);
      if (initialQuery.trim()) commitSearchTerm(initialQuery);
    }
    setActiveTab('search');
  };

  const addToCart = (newItems: CartItem[], openCartTab = false) => {
    setCart((prev) => {
      const base = openCartTab ? [] : [...prev];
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
      lang === 'bn' ? 'ওষুধ আপনার কার্টে যোগ হয়েছে!' : 'Added to your cart!'
    );
    if (openCartTab) {
      setActiveTab('cart');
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

  const buildOrderSummary = (items: CartItem[]) => {
    const enParts: string[] = [];
    const bnParts: string[] = [];
    items.forEach((it) => {
      const drug = DRUG_DATABASE.find((d) => d.id === it.drugId);
      enParts.push(`${drug?.brand ?? it.drugId} (x${it.quantity})`);
      bnParts.push(`${drug?.brandBn ?? it.drugId} (${toBnDigits(it.quantity, 'bn')}টি)`);
    });
    return { en: enParts.join(', '), bn: bnParts.join(', ') };
  };

  const handleConfirmDelivery = () => {
    if (cart.length === 0) return;
    const primaryShop =
      sortedPharmacies.find((p) => p.id === cart[0].pharmacyId) ?? sortedPharmacies[0];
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
      sortedPharmacies.find((p) => p.id === cart[0].pharmacyId) ?? sortedPharmacies[0];
    const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

    setReservation({
      id: `RES-${Date.now()}`,
      pharmacyId: primaryShop.id,
      pharmacyName: primaryShop.name,
      pharmacyArea: primaryShop.area,
      pickupCode: `PB-${Math.floor(100 + Math.random() * 899)}`,
      items: [...cart],
      totalAmount: subtotal,
      secondsRemaining: 20 * 60,
      reminderShown: false,
    });
    setCart([]);
    setActiveTab('home');
    onShowToast(
      lang === 'bn'
        ? '২০ মিনিটের জন্য ওষুধ রিজার্ভ করা হয়েছে!'
        : 'Medicines reserved for 20 minutes!'
    );
  };

  const handleCompleteDelivery = () => {
    if (!delivery) return;
    setOrderHistory((prev) => [
      {
        id: delivery.id,
        pharmacyId: delivery.items[0]?.pharmacyId ?? 'ph-bondhu',
        pharmacyName: delivery.pharmacyName,
        type: 'delivery',
        date: 'Today',
        itemsSummary: buildOrderSummary(delivery.items),
        totalAmount: delivery.totalAmount,
        status: 'delivered',
      },
      ...prev,
    ]);
    setDelivery(null);
    onShowToast(
      lang === 'bn' ? 'ডেলিভারি সম্পন্ন হয়েছে! অর্ডার হিস্ট্রিতে সেভ হয়েছে।' : 'Delivery marked received!'
    );
  };

  const handleCompletePickup = () => {
    if (!reservation) return;
    setOrderHistory((prev) => [
      {
        id: reservation.pickupCode,
        pharmacyId: reservation.pharmacyId,
        pharmacyName: reservation.pharmacyName,
        type: 'reserve',
        date: 'Today',
        itemsSummary: buildOrderSummary(reservation.items),
        totalAmount: reservation.totalAmount,
        status: 'picked_up',
      },
      ...prev,
    ]);
    setReservation(null);
    onShowToast(
      lang === 'bn' ? 'ধন্যবাদ! ওষুধ সংগ্রহ সম্পন্ন হয়েছে।' : 'Pickup complete! Saved to My Orders.'
    );
  };

  const handleSavePrescriptionToReminders = (meds: ExtractedMedicine[]) => {
    setReminders((prev) => {
      const next = [...prev];
      meds.forEach((med) => {
        const drug = DRUG_DATABASE.find((d) => d.id === med.drugId);
        if (!drug) return;
        if (next.some((r) => r.drugId === drug.id)) return;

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
    if (subscriptions.some((s) => s.drugId === drugId)) {
      setAccountSection('subscriptions');
      setActiveTab('account');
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
      pharmacyName: sortedPharmacies[0].name,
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
    const altShop = sortedPharmacies.find(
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

  const handleAddReview = (pharmacyId: string, rating: number, comment: string) => {
    const shop = sortedPharmacies.find((p) => p.id === pharmacyId);
    if (!shop) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        pharmacyId,
        pharmacyName: shop.name,
        rating,
        comment,
        date: 'Today',
      },
      ...prev,
    ]);
    onShowToast(
      lang === 'bn' ? 'আপনার রিভিউ যুক্ত হয়েছে! ধন্যবাদ।' : 'Your review has been posted!'
    );
  };

  const handleSetDefaultAddress = (addrId: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === addrId }))
    );
    onShowToast(lang === 'bn' ? 'ডিফল্ট ঠিকানা পরিবর্তন হয়েছে।' : 'Default address updated.');
  };

  const handleAddAddress = (label: string, addressLine: string, area: string, note: string) => {
    setAddresses((prev) => [
      ...prev.map((a) => ({ ...a, isDefault: false })),
      {
        id: `addr-${Date.now()}`,
        label: { en: label, bn: label },
        addressLine,
        area,
        note: note || undefined,
        isDefault: true,
      },
    ]);
    onShowToast(lang === 'bn' ? 'নতুন ঠিকানা সংরক্ষণ হয়েছে!' : 'New delivery address saved!');
  };

  const handleDeleteAddress = (addrId: string) => {
    setAddresses((prev) => {
      const remaining = prev.filter((a) => a.id !== addrId);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });
  };

  const pendingSlotsCount = reminders.reduce(
    (sum, r) => sum + r.slots.filter((s) => !s.taken).length,
    0
  );

  const cartSubtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const deliveryFee = fulfillment === 'delivery' ? 30 : 0;
  const cartTotal = cartSubtotal + deliveryFee;

  return (
    <div className="flex flex-col min-h-[calc(100dvh-64px)] bg-[#F6F9F8]">
      {/* Scrollable Main Content */}
      <main className="flex-1 px-4 py-4 pb-28 space-y-4">
        {/* PERSISTENT 20-MINUTE RESERVE COUNTDOWN BANNER (shown on Home & Pharmacy) */}
        {reservation && (activeTab === 'home' || activeTab === 'pharmacy') && (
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
                onClick={handleCompletePickup}
                className="flex-1 min-h-[42px] rounded-xl bg-slate-900 text-white text-xs font-bold px-3"
              >
                {lang === 'bn' ? 'সংগ্রহ করেছি' : 'Mark Picked Up'}
              </button>
            </div>
          </section>
        )}

        {/* PERSISTENT ACTIVE HOME DELIVERY CARD */}
        {delivery && activeTab === 'home' && (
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
                onClick={handleCompleteDelivery}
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
            {/* Greeting + Current Saved Address Pill */}
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-teal-800">{t('greeting', lang)},</p>
                <h2 className="text-2xl font-extrabold text-slate-900 leading-tight">
                  {user.name}
                </h2>
              </div>
              {defaultAddr && (
                <button
                  type="button"
                  onClick={() => {
                    setAccountSection('addresses');
                    setActiveTab('account');
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm max-w-[175px]"
                >
                  <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  <span className="truncate">{defaultAddr.area}</span>
                </button>
              )}
            </div>

            {/* FRONT & CENTER: PRESCRIPTION SCAN HERO (2 taps total!) */}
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

              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="w-full min-h-[56px] rounded-2xl bg-white text-teal-950 font-extrabold text-lg flex items-center justify-center gap-2.5 shadow-sm hover:bg-teal-50 active:scale-[0.99] transition"
              >
                <Camera className="w-6 h-6 text-teal-700" />
                <span>{t('scanPrimaryBtn', lang)}</span>
              </button>

              <button
                type="button"
                onClick={() => openSearchFrom('home')}
                className="w-full min-h-[42px] rounded-xl bg-white/10 hover:bg-white/15 text-teal-50 font-semibold text-sm flex items-center justify-center gap-2 transition"
              >
                <Keyboard className="w-4 h-4" />
                <span>{t('typeMedicineBtn', lang)}</span>
              </button>
            </section>

            {/* Quick Search + Bangla Voice Trigger */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openSearchFrom('home')}
                className="flex-1 min-h-[50px] px-4 rounded-full bg-white border border-slate-200/90 shadow-sm flex items-center gap-2.5 text-left text-slate-500 text-base hover:border-teal-500 transition"
              >
                <Search className="w-5 h-5 text-slate-500 shrink-0" />
                <span className="truncate">
                  {lang === 'bn'
                    ? 'ওষুধ বা ফার্মেসি খুঁজুন...'
                    : 'Search medicine or pharmacy...'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsVoiceOpen(true)}
                aria-label={t('voiceSearchBtn', lang)}
                className="min-h-[50px] px-4 rounded-full bg-teal-50 border-2 border-teal-700 text-teal-900 font-bold text-sm flex items-center gap-1.5 shrink-0 active:scale-95 transition"
              >
                <Mic className="w-5 h-5 text-teal-700" />
                <span>{lang === 'bn' ? 'বলুন' : 'Voice'}</span>
              </button>
            </div>

            {/* Quick Shortcuts linking straight into Account Dashboard sections */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setAccountSection('discounts');
                  setActiveTab('account');
                }}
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
                onClick={() => {
                  setAccountSection('reminders');
                  setActiveTab('account');
                }}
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

            {/* Nearest Verified Pharmacies Preview (Near to Far) */}
            <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">
                  {lang === 'bn' ? 'কাছের যাচাইকৃত ফার্মেসি' : 'Nearest Verified Pharmacies'}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('pharmacy')}
                  className="text-sm font-bold text-teal-800"
                >
                  {lang === 'bn' ? 'সব দেখুন' : 'View all'}
                </button>
              </div>
              {sortedPharmacies.slice(0, 2).map((shop) => (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => {
                    setSelectedPharmacyId(shop.id);
                    setActiveTab('pharmacy');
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

        {/* ================= TAB 2: PHARMACY (WITH TOP SEARCH BOX -> SCREENSHOT 2) ================= */}
        {activeTab === 'pharmacy' && (
          <div className="space-y-4">
            {/* Search Box right at top of Pharmacy page (opens Screenshot 2 search view) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openSearchFrom('pharmacy')}
                className="flex-1 min-h-[50px] px-4 rounded-full bg-white border border-slate-200/90 shadow-sm flex items-center gap-2.5 text-left text-slate-500 text-base hover:border-teal-600 transition"
              >
                <Search className="w-5 h-5 text-slate-500 shrink-0" />
                <span className="truncate">
                  {lang === 'bn'
                    ? 'ওষুধ বা ফার্মেসি খুঁজুন (যেমন: নাপা, বন্ধু)...'
                    : 'Search medicine or pharmacy...'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsVoiceOpen(true)}
                aria-label={t('voiceSearchBtn', lang)}
                className="w-[50px] h-[50px] rounded-full bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center shrink-0 active:scale-95 transition"
              >
                <Mic className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-0.5">
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn'
                  ? 'কাছের ফার্মেসি (কাছ থেকে দূরে)'
                  : 'Nearby Pharmacies (Nearest First)'}
              </h2>
              <p className="text-sm text-slate-600">
                {lang === 'bn'
                  ? 'প্রতিটি ওষুধের আসল MRP, মেয়াদ ও স্টক সরাসরি দেখুন।'
                  : 'Official MRP, overpriced flags, expiry dates & stock upfront.'}
              </p>
            </div>

            {/* Pharmacy Picker Chips (Ordered Near to Far) */}
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {sortedPharmacies.map((ph) => {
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
                    {tLoc(selectedPharmacy.area, lang)} •{' '}
                    {toBnDigits(selectedPharmacy.distanceKm, lang)}{' '}
                    {lang === 'bn' ? 'কিমি' : 'km'}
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
                        <span>{lang === 'bn' ? 'কার্টে যোগ করুন' : 'Add to Cart'}</span>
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

        {/* ================= TAB 3: SEARCH (SCREENSHOT 2 LAYOUT) ================= */}
        {activeTab === 'search' && (
          <SearchExperience
            lang={lang}
            query={searchQuery}
            onChangeQuery={setSearchQuery}
            recentSearches={recentSearches}
            onCommitSearch={commitSearchTerm}
            onClearRecent={() => setRecentSearches([])}
            pharmacies={sortedPharmacies}
            onOpenVoice={() => setIsVoiceOpen(true)}
            onSelectPharmacy={(phId, drugId) => {
              setSelectedPharmacyId(phId);
              setHighlightedDrugId(drugId ?? null);
              setActiveTab('pharmacy');
            }}
            onAddToCart={(items) => addToCart(items)}
            onBack={() => setActiveTab(returnTabAfterSearch)}
            autoFocus
          />
        )}

        {/* ================= TAB 4: CART ================= */}
        {activeTab === 'cart' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">{t('cartTitle', lang)}</h2>
              {cart.length > 0 && (
                <span className="text-xs font-bold text-teal-900 bg-teal-100 px-2.5 py-1 rounded-full">
                  {toBnDigits(cartCount, lang)} {lang === 'bn' ? 'টি আইটেম' : 'items'}
                </span>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 py-12 px-5 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 mx-auto flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-slate-400" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-extrabold text-slate-900">
                    {lang === 'bn' ? 'আপনার কার্ট খালি' : 'Your cart is empty'}
                  </p>
                  <p className="text-sm text-slate-600">
                    {lang === 'bn'
                      ? 'প্রেসক্রিপশন স্ক্যান করুন অথবা কাছের ফার্মেসি থেকে ওষুধ খুঁজুন।'
                      : 'Scan a prescription or search nearby verified pharmacies.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openSearchFrom('cart')}
                  className="min-h-[48px] px-6 rounded-2xl bg-[#0F766E] text-white font-bold text-sm inline-flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'ওষুধ খুঁজুন' : 'Search Medicines'}</span>
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {cart.map((item) => {
                    const drug = DRUG_DATABASE.find((d) => d.id === item.drugId);
                    const shop = sortedPharmacies.find((p) => p.id === item.pharmacyId);
                    const overDiff = item.unitPrice > item.mrp ? item.unitPrice - item.mrp : 0;

                    return (
                      <div
                        key={`${item.pharmacyId}-${item.drugId}`}
                        className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-base font-extrabold text-slate-900">
                              {drug ? (lang === 'bn' ? drug.brandBn : drug.brand) : item.drugId}
                            </h4>
                            {shop && (
                              <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3.5 h-3.5 text-teal-700" />
                                {tLoc(shop.name, lang)} ({toBnDigits(shop.distanceKm, lang)}{' '}
                                {lang === 'bn' ? 'কিমি' : 'km'})
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCartItem(item.drugId, item.pharmacyId)}
                            aria-label="Remove item"
                            className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <ExpiryBadge
                            status={getExpiryStatus(item.expiryDate)}
                            expiryDate={item.expiryDate}
                            lang={lang}
                          />
                          {overDiff > 0 && <OverpricedBadge lang={lang} diff={overDiff} />}
                          {item.isNearExpiryDiscount && (
                            <span className="inline-flex items-center rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-xs font-bold text-amber-950">
                              {lang === 'bn' ? 'ডিসকাউন্ট কর্নার' : 'Discount Deal'}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.drugId, item.pharmacyId, -1)}
                              aria-label="Decrease quantity"
                              className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="text-base font-extrabold text-slate-900 min-w-[28px] text-center">
                              {toBnDigits(item.quantity, lang)}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.drugId, item.pharmacyId, 1)}
                              aria-label="Increase quantity"
                              className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-base font-extrabold text-slate-900">
                              {formatBDT(item.unitPrice * item.quantity, lang)}
                            </p>
                            <p className="text-xs text-slate-500">
                              MRP {formatBDT(item.mrp * item.quantity, lang)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Delivery vs 20-Minute Reserve */}
                <div className="space-y-2.5">
                  <p className="text-sm font-bold text-slate-800">{t('chooseFulfillment', lang)}</p>
                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`w-full min-h-[64px] p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition ${
                      fulfillment === 'delivery'
                        ? 'bg-teal-50 border-teal-700'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                          fulfillment === 'delivery'
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Truck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-slate-900">
                          {t('homeDelivery', lang)}
                        </p>
                        <p className="text-xs text-slate-600">
                          {defaultAddr
                            ? `${defaultAddr.area} • ৳30`
                            : t('homeDeliverySub', lang)}
                        </p>
                      </div>
                    </div>
                    {fulfillment === 'delivery' && (
                      <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillment('reserve')}
                    className={`w-full min-h-[64px] p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition ${
                      fulfillment === 'reserve'
                        ? 'bg-amber-50 border-amber-600'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                          fulfillment === 'reserve'
                            ? 'bg-amber-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Timer className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-slate-900">
                          {t('reserve20', lang)}
                        </p>
                        <p className="text-xs text-slate-600">{t('reserve20Sub', lang)}</p>
                      </div>
                    </div>
                    {fulfillment === 'reserve' && (
                      <CheckCircle2 className="w-5 h-5 text-amber-700 shrink-0" />
                    )}
                  </button>
                </div>

                {/* Bill Summary */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 text-sm shadow-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>{lang === 'bn' ? 'ওষুধের দাম' : 'Medicines subtotal'}</span>
                    <span className="font-semibold text-slate-900">
                      {formatBDT(cartSubtotal, lang)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>{lang === 'bn' ? 'ডেলিভারি ফি' : 'Delivery fee'}</span>
                    <span className="font-semibold text-slate-900">
                      {deliveryFee === 0
                        ? lang === 'bn'
                          ? 'ফ্রি'
                          : 'Free'
                        : formatBDT(deliveryFee, lang)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-extrabold text-slate-900">
                    <span>{lang === 'bn' ? 'সর্বমোট' : 'Total to pay'}</span>
                    <span>{formatBDT(cartTotal, lang)}</span>
                  </div>
                </div>

                {/* Single Primary Checkout CTA */}
                <button
                  type="button"
                  onClick={
                    fulfillment === 'delivery' ? handleConfirmDelivery : handleConfirmReserve
                  }
                  className={`w-full min-h-[54px] rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition ${
                    fulfillment === 'delivery'
                      ? 'bg-[#0F766E] hover:bg-[#115E59]'
                      : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {fulfillment === 'delivery' ? (
                    <>
                      <Truck className="w-5 h-5" />
                      <span>{t('confirmOrderBtn', lang)}</span>
                    </>
                  ) : (
                    <>
                      <Timer className="w-5 h-5" />
                      <span>{t('confirmReserveBtn', lang)}</span>
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        )}

        {/* ================= TAB 5: ACCOUNT DASHBOARD ================= */}
        {activeTab === 'account' && (
          <AccountDashboard
            lang={lang}
            user={user}
            section={accountSection}
            onChangeSection={setAccountSection}
            pharmacies={sortedPharmacies}
            nearExpiryDeals={nearExpiryDeals}
            subscriptions={subscriptions}
            onToggleSubActive={toggleSubscriptionActive}
            onSubscribeDrug={subscribeDrug}
            reminders={reminders}
            onToggleDoseTaken={toggleDoseTaken}
            activeReservation={reservation}
            activeDelivery={delivery}
            orderHistory={orderHistory}
            reviews={reviews}
            onAddReview={handleAddReview}
            addresses={addresses}
            onSetDefaultAddress={handleSetDefaultAddress}
            onAddAddress={handleAddAddress}
            onDeleteAddress={handleDeleteAddress}
            onAddToCart={(items) => addToCart(items)}
            onLogout={onLogout}
          />
        )}
      </main>

      {/* FLOATING PILL BOTTOM NAVIGATION BAR (Modeled after Screenshot 1) */}
      <nav
        aria-label="Patient navigation"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-20px)] max-w-[410px] z-30 bg-white/95 backdrop-blur-md rounded-full border border-slate-200/90 p-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.14)]"
      >
        <div className="grid grid-cols-5 items-center gap-0.5">
          {[
            { id: 'home' as PatientTab, icon: Home, label: t('navHome', lang) },
            { id: 'pharmacy' as PatientTab, icon: Store, label: t('navPharmacies', lang) },
            { id: 'search' as PatientTab, icon: Search, label: t('navSearch', lang) },
            { id: 'cart' as PatientTab, icon: ShoppingBag, label: t('navCart', lang) },
            { id: 'account' as PatientTab, icon: User, label: t('navAccount', lang) },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const isCart = item.id === 'cart';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'search') {
                    setReturnTabAfterSearch(activeTab === 'search' ? 'home' : activeTab);
                  }
                  if (item.id === 'account' && activeTab === 'account') {
                    setAccountSection('menu');
                  }
                  setActiveTab(item.id);
                }}
                className={`min-h-[52px] rounded-full flex flex-col items-center justify-center gap-0.5 px-1 transition ${
                  active
                    ? 'bg-slate-200/85 text-slate-950 font-extrabold'
                    : 'text-slate-600 hover:bg-slate-100/70 font-semibold'
                }`}
              >
                <span className="relative inline-flex items-center justify-center">
                  <Icon
                    className={`w-[21px] h-[21px] ${
                      active ? 'text-slate-950 stroke-[2.4]' : 'text-slate-500 stroke-[1.9]'
                    }`}
                  />
                  {isCart && cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-slate-900 text-white text-[10px] font-extrabold flex items-center justify-center leading-none shadow-sm">
                      {toBnDigits(cartCount, lang)}
                    </span>
                  )}
                </span>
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
          pharmacies={sortedPharmacies}
          onClose={() => setIsScannerOpen(false)}
          onAddItemsToCart={(items, clearExisting) => addToCart(items, Boolean(clearExisting))}
          onSaveToReminders={handleSavePrescriptionToReminders}
        />
      )}

      {isVoiceOpen && (
        <VoiceSearchModal
          lang={lang}
          onClose={() => setIsVoiceOpen(false)}
          onSelectQuery={(q) => openSearchFrom(activeTab === 'search' ? 'pharmacy' : activeTab, q)}
        />
      )}
    </div>
  );
};
