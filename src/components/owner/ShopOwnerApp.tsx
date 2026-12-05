import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  Clock,
  PackageX,
  ScanBarcode,
  LayoutDashboard,
  Boxes,
  TrendingUp,
  Truck,
  Tag,
  Trash2,
  CheckCircle2,
  Banknote,
  Timer,
  Send,
  Sparkles,
  Search,
} from 'lucide-react';
import {
  DemandInsight,
  Language,
  RestockOrder,
  ShopBatch,
  ShopOrder,
  UserAccount,
} from '../../types';
import { DRUG_DATABASE } from '../../data/mockData';
import { t } from '../../data/translations';
import { formatBDT, getExpiryStatus, tLoc, toBnDigits } from '../../utils/helpers';
import { ExpiryBadge } from '../StatusBadges';
import { FastAddBatchModal } from './FastAddBatchModal';

type OwnerTab = 'today' | 'stock' | 'insights' | 'restock';
type StockFilter = 'all' | 'expired' | 'expiring_soon' | 'low';

interface ShopOwnerAppProps {
  lang: Language;
  user: UserAccount;
  batches: ShopBatch[];
  setBatches: React.Dispatch<React.SetStateAction<ShopBatch[]>>;
  insights: DemandInsight[];
  setInsights: React.Dispatch<React.SetStateAction<DemandInsight[]>>;
  orders: ShopOrder[];
  setOrders: React.Dispatch<React.SetStateAction<ShopOrder[]>>;
  onShowToast: (msg: string) => void;
}

export const ShopOwnerApp: React.FC<ShopOwnerAppProps> = ({
  lang,
  user,
  batches,
  setBatches,
  insights,
  setInsights,
  orders,
  setOrders,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<OwnerTab>('today');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [stockSearch, setStockSearch] = useState('');
  const [isFastAddOpen, setIsFastAddOpen] = useState(false);
  const [restockOrders, setRestockOrders] = useState<RestockOrder[]>([
    {
      id: 'rst-1',
      drugName: 'Napa Extra 500mg',
      distributor: 'Beximco Pharma Depot',
      qty: 50,
      date: '2026-12-05',
      status: 'confirmed',
    },
  ]);

  const activeBatches = useMemo(() => batches.filter((b) => !b.quarantined), [batches]);

  const expiredBatches = useMemo(
    () => activeBatches.filter((b) => getExpiryStatus(b.expiryDate) === 'expired'),
    [activeBatches]
  );

  const orangeBatches = useMemo(
    () => activeBatches.filter((b) => getExpiryStatus(b.expiryDate) === 'expiring_soon'),
    [activeBatches]
  );

  const lowStockBatches = useMemo(
    () =>
      activeBatches.filter(
        (b) => getExpiryStatus(b.expiryDate) !== 'expired' && b.quantity <= 8
      ),
    [activeBatches]
  );

  // Filtered batches for Medicine Database tab
  const filteredBatches = useMemo(() => {
    return activeBatches.filter((b) => {
      const drug = DRUG_DATABASE.find((d) => d.id === b.drugId);
      const status = getExpiryStatus(b.expiryDate);

      if (stockFilter === 'expired' && status !== 'expired') return false;
      if (stockFilter === 'expiring_soon' && status !== 'expiring_soon') return false;
      if (stockFilter === 'low' && (status === 'expired' || b.quantity > 8)) return false;

      if (stockSearch.trim() && drug) {
        const q = stockSearch.trim().toLowerCase();
        return (
          drug.brand.toLowerCase().includes(q) ||
          drug.brandBn.toLowerCase().includes(q) ||
          b.batchNo.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeBatches, stockFilter, stockSearch]);

  // Group batches by drugId to visually show multiple batches of the SAME drug
  const groupedBatches = useMemo(() => {
    const map = new Map<string, ShopBatch[]>();
    filteredBatches.forEach((b) => {
      const list = map.get(b.drugId) ?? [];
      list.push(b);
      map.set(b.drugId, list);
    });
    return Array.from(map.entries());
  }, [filteredBatches]);

  const handleToggleDiscountCorner = (batchId: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.batchId === batchId
          ? {
              ...b,
              inDiscountCorner: !b.inDiscountCorner,
              discountPercent: b.discountPercent ?? 30,
            }
          : b
      )
    );
    onShowToast(
      lang === 'bn'
        ? 'ডিসকাউন্ট কর্নার আপডেট হয়েছে!'
        : 'Updated Near-Expiry Discount Corner listing!'
    );
  };

  const handleQuarantineExpired = (batchId: string) => {
    setBatches((prev) =>
      prev.map((b) => (b.batchId === batchId ? { ...b, quarantined: true } : b))
    );
    onShowToast(
      lang === 'bn'
        ? 'মেয়াদোত্তীর্ণ ব্যাচ স্টক থেকে সরানো হয়েছে।'
        : 'Expired batch removed & quarantined safely.'
    );
  };

  const handleAddBatch = (newBatch: ShopBatch) => {
    setBatches((prev) => [newBatch, ...prev]);
    const drug = DRUG_DATABASE.find((d) => d.id === newBatch.drugId);
    onShowToast(
      lang === 'bn'
        ? `${drug?.brandBn ?? 'ওষুধ'} (${newBatch.batchNo}) স্টকে যোগ হয়েছে!`
        : `${drug?.brand ?? 'Medicine'} (Batch ${newBatch.batchNo}) added to stock!`
    );
  };

  const handleOneTapRestock = (drugId: string, distributor: string, qty: number, insightId?: string) => {
    const drug = DRUG_DATABASE.find((d) => d.id === drugId);
    if (!drug) return;

    setRestockOrders((prev) => [
      {
        id: `rst-${Date.now()}`,
        drugName: lang === 'bn' ? drug.brandBn : drug.brand,
        distributor,
        qty,
        date: '2026-12-05',
        status: 'sent',
      },
      ...prev,
    ]);

    if (insightId) {
      setInsights((prev) =>
        prev.map((ins) => (ins.id === insightId ? { ...ins, restocked: true } : ins))
      );
    }

    onShowToast(
      lang === 'bn'
        ? `${distributor}-এ ${toBnDigits(qty, lang)}টি ${drug.brandBn} রিস্টক অর্ডার পাঠানো হয়েছে!`
        : `1-Tap Restock Order sent to ${distributor} (${qty} strips)!`
    );
  };

  const handleAdvanceOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: o.status === 'pending' ? 'ready' : 'completed' }
          : o
      )
    );
    onShowToast(
      lang === 'bn' ? 'অর্ডারের অবস্থা আপডেট হয়েছে!' : 'Customer order status updated!'
    );
  };

  const completedSalesToday = 14850 + orders.filter((o) => o.status === 'completed').reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div className="flex flex-col min-h-[calc(100dvh-64px)] bg-[#F5F7FA]">
      <main className="flex-1 px-4 py-4 pb-28 space-y-4">
        {/* ================= TAB 1: TODAY'S ACTION DASHBOARD ================= */}
        {activeTab === 'today' && (
          <div className="space-y-4">
            {/* Shop Header Info */}
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#1E3A5F]">
                  {user.licenseNo || 'DGDA-VERIFIED'}
                </p>
                <h2 className="text-2xl font-extrabold text-slate-900 leading-tight">
                  {t('ownerActionTitle', lang)}
                </h2>
              </div>
            </div>

            {/* ONE CLEAR PRIMARY ACTION: Fast Data Entry (Scan -> Qty, Batch, Expiry) */}
            <button
              type="button"
              onClick={() => setIsFastAddOpen(true)}
              className="w-full min-h-[56px] rounded-2xl bg-[#1E3A5F] hover:bg-[#172A45] text-white font-extrabold text-base flex items-center justify-center gap-2.5 shadow-md active:scale-[0.99] transition"
            >
              <ScanBarcode className="w-6 h-6 text-blue-200" />
              <span>{t('fastAddStockBtn', lang)}</span>
            </button>

            {/* 3 ACTION-ONLY ALERT CARDS (Icons + Words, NEVER color alone!) */}
            <section className="space-y-2.5">
              {/* RED: EXPIRED ITEMS */}
              <button
                type="button"
                onClick={() => {
                  setStockFilter('expired');
                  setActiveTab('stock');
                }}
                className="w-full min-h-[76px] p-4 rounded-2xl bg-red-50 border-2 border-red-300 flex items-center justify-between gap-3 text-left hover:bg-red-100/70 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-red-700 text-white flex items-center justify-center shrink-0">
                    <AlertOctagon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-red-950">
                      {lang === 'bn' ? 'মেয়াদোত্তীর্ণ — বিক্রি নিষেধ' : 'Expired — Blocked From Sale'}
                    </p>
                    <p className="text-sm text-red-900 font-medium">
                      {expiredBatches.length > 0
                        ? lang === 'bn'
                          ? 'এখনই তাক থেকে সরিয়ে ফেলুন'
                          : 'Tap to remove from shelves now'
                        : lang === 'bn'
                        ? 'সব নিরাপদ! কোনো মেয়াদোত্তীর্ণ ব্যাচ নেই'
                        : 'All clear! No expired batches'}
                    </p>
                  </div>
                </div>
                <span className="min-w-[44px] h-11 px-2.5 rounded-xl bg-red-700 text-white text-xl font-black flex items-center justify-center shrink-0">
                  {toBnDigits(expiredBatches.length, lang)}
                </span>
              </button>

              {/* ORANGE: EXPIRING SOON */}
              <button
                type="button"
                onClick={() => {
                  setStockFilter('expiring_soon');
                  setActiveTab('stock');
                }}
                className="w-full min-h-[76px] p-4 rounded-2xl bg-orange-50 border-2 border-orange-300 flex items-center justify-between gap-3 text-left hover:bg-orange-100/70 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-orange-700 text-white flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-orange-950">
                      {lang === 'bn' ? 'শীঘ্রই মেয়াদ শেষ (কমলা)' : 'Expiring Soon (Orange Flag)'}
                    </p>
                    <p className="text-sm text-orange-900 font-medium">
                      {lang === 'bn'
                        ? 'অপচয় কমাতে ডিসকাউন্ট কর্নারে দিন'
                        : 'Move to Discount Corner to cut waste'}
                    </p>
                  </div>
                </div>
                <span className="min-w-[44px] h-11 px-2.5 rounded-xl bg-orange-700 text-white text-xl font-black flex items-center justify-center shrink-0">
                  {toBnDigits(orangeBatches.length, lang)}
                </span>
              </button>

              {/* LOW STOCK */}
              <button
                type="button"
                onClick={() => setActiveTab('restock')}
                className="w-full min-h-[76px] p-4 rounded-2xl bg-blue-50 border-2 border-blue-200 flex items-center justify-between gap-3 text-left hover:bg-blue-100/60 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
                    <PackageX className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-slate-900">
                      {lang === 'bn' ? 'কম স্টক সতর্কতা' : 'Low Stock Alerts'}
                    </p>
                    <p className="text-sm text-slate-700 font-medium">
                      {lang === 'bn'
                        ? '১-ট্যাপে ডিস্ট্রিবিউটরকে অর্ডার দিন'
                        : '1-tap restock order to distributor'}
                    </p>
                  </div>
                </div>
                <span className="min-w-[44px] h-11 px-2.5 rounded-xl bg-[#1E3A5F] text-white text-xl font-black flex items-center justify-center shrink-0">
                  {toBnDigits(lowStockBatches.length, lang)}
                </span>
              </button>
            </section>

            {/* DAILY SALES SUMMARY */}
            <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Banknote className="w-5 h-5 text-[#1E3A5F]" />
                  <h3 className="text-base font-extrabold text-slate-900">
                    {t('todaySales', lang)}
                  </h3>
                </div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  +14% {lang === 'bn' ? 'গতকাল থেকে' : 'vs yesterday'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5">
                  <p className="text-lg font-black text-slate-900">
                    {formatBDT(completedSalesToday, lang)}
                  </p>
                  <p className="text-xs font-semibold text-slate-600">
                    {lang === 'bn' ? 'মোট বিক্রি' : 'Revenue'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5">
                  <p className="text-lg font-black text-slate-900">{toBnDigits(28, lang)}</p>
                  <p className="text-xs font-semibold text-slate-600">
                    {lang === 'bn' ? 'অর্ডার সম্পন্ন' : 'Orders'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5">
                  <p className="text-lg font-black text-orange-800">{toBnDigits(6, lang)}</p>
                  <p className="text-xs font-semibold text-slate-600">
                    {lang === 'bn' ? 'ডিসকাউন্ট সেল' : 'Deal Sales'}
                  </p>
                </div>
              </div>
            </section>

            {/* ACTIVE CUSTOMER ORDERS & 20-MIN RESERVES */}
            <section className="space-y-2.5">
              <h3 className="text-base font-extrabold text-slate-900 px-1">
                {t('activeOrders', lang)}
              </h3>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        {ord.type === 'reserve' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                            <Timer className="w-3.5 h-3.5" />
                            {lang === 'bn'
                              ? `২০ মি. রিজার্ভ • কোড ${ord.pickupCode}`
                              : `20m Reserve • ${ord.pickupCode}`}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 border border-blue-200 px-2.5 py-0.5 text-xs font-bold text-blue-950">
                            <Truck className="w-3.5 h-3.5" />
                            {lang === 'bn' ? 'হোম ডেলিভারি' : 'Home Delivery'}
                          </span>
                        )}
                      </div>
                      <p className="text-base font-extrabold text-slate-900">{ord.customerName}</p>
                      <p className="text-sm text-slate-600">{tLoc(ord.itemsSummary, lang)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-base font-black text-slate-900">
                        {formatBDT(ord.totalAmount, lang)}
                      </p>
                      <p className="text-xs text-slate-500">{tLoc(ord.timeAgo, lang)}</p>
                    </div>
                  </div>

                  {ord.status !== 'completed' ? (
                    <button
                      type="button"
                      onClick={() => handleAdvanceOrder(ord.id)}
                      className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm"
                    >
                      {ord.status === 'pending'
                        ? lang === 'bn'
                          ? 'প্যাকিং প্রস্তুত করুন'
                          : 'Mark Packed & Ready'
                        : lang === 'bn'
                        ? 'হস্তান্তর সম্পন্ন করুন'
                        : 'Complete Handoff'}
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 rounded-xl px-3 py-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{lang === 'bn' ? 'সম্পন্ন হয়েছে' : 'Completed'}</span>
                    </div>
                  )}
                </div>
              ))}
            </section>
          </div>
        )}

        {/* ================= TAB 2: BATCH-LEVEL MEDICINE DATABASE ================= */}
        {activeTab === 'stock' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {lang === 'bn' ? 'ব্যাচ-ভিত্তিক ওষুধের ডেটাবেস' : 'Batch Medicine Database'}
                </h2>
                <p className="text-sm text-slate-600">
                  {lang === 'bn'
                    ? 'একই ওষুধের প্রতিটি ব্যাচের আলাদা মেয়াদ ও পরিমাণ দেখুন।'
                    : 'Track multiple batches of the same medicine separately.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFastAddOpen(true)}
                className="min-h-[44px] px-3 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                <ScanBarcode className="w-4 h-4" />
                <span>{lang === 'bn' ? 'যোগ' : 'Add'}</span>
              </button>
            </div>

            {/* Search & Filter Chips */}
            <div className="space-y-2.5">
              <div className="relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={stockSearch}
                  onChange={(e) => setStockSearch(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'ওষুধ বা ব্যাচ নম্বর খুঁজুন...'
                      : 'Search medicine or batch no...'
                  }
                  className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 bg-white text-base text-slate-900"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'all' as StockFilter, label: lang === 'bn' ? 'সব ব্যাচ' : 'All Batches' },
                  {
                    id: 'expired' as StockFilter,
                    label: lang === 'bn' ? '🔴 মেয়াদোত্তীর্ণ' : '🔴 Expired',
                  },
                  {
                    id: 'expiring_soon' as StockFilter,
                    label: lang === 'bn' ? '🟠 শীঘ্রই শেষ' : '🟠 Expiring soon',
                  },
                  { id: 'low' as StockFilter, label: lang === 'bn' ? '📦 কম স্টক' : '📦 Low Stock' },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setStockFilter(chip.id)}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold shrink-0 border transition ${
                      stockFilter === chip.id
                        ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Grouped By Drug -> Shows Multiple Batches of Same Medicine! */}
            <div className="space-y-3">
              {groupedBatches.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-1">
                  <p className="font-bold text-slate-800">
                    {lang === 'bn' ? 'কোনো ব্যাচ পাওয়া যায়নি' : 'No matching batches'}
                  </p>
                  <p className="text-sm text-slate-600">
                    {lang === 'bn'
                      ? 'অন্য ফিল্টার বা নতুন ব্যাচ যোগ করুন।'
                      : 'Try another filter or scan a new batch.'}
                  </p>
                </div>
              ) : (
                groupedBatches.map(([drugId, drugBatches]) => {
                  const drug = DRUG_DATABASE.find((d) => d.id === drugId);
                  if (!drug) return null;

                  return (
                    <div
                      key={drugId}
                      className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div>
                          <h3 className="text-lg font-extrabold text-slate-900">
                            {lang === 'bn' ? drug.brandBn : drug.brand}
                          </h3>
                          <p className="text-xs text-slate-600">
                            {drug.generic} • {drug.company}
                          </p>
                        </div>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 shrink-0">
                          {lang === 'bn'
                            ? `${toBnDigits(drugBatches.length, lang)} ব্যাচ`
                            : `${drugBatches.length} ${drugBatches.length > 1 ? 'batches' : 'batch'}`}
                        </span>
                      </div>

                      {/* Per-batch rows */}
                      <div className="space-y-2.5">
                        {drugBatches.map((batch) => {
                          const status = getExpiryStatus(batch.expiryDate);
                          return (
                            <div
                              key={batch.batchId}
                              className={`rounded-xl p-3 border space-y-2 ${
                                status === 'expired'
                                  ? 'bg-red-50/80 border-red-300'
                                  : status === 'expiring_soon'
                                  ? 'bg-orange-50/70 border-orange-300'
                                  : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-extrabold text-slate-900 font-mono">
                                  {lang === 'bn' ? 'ব্যাচ' : 'Batch'}: {batch.batchNo}
                                </span>
                                <span
                                  className={`text-sm font-extrabold ${
                                    batch.quantity <= 8 ? 'text-rose-700' : 'text-slate-800'
                                  }`}
                                >
                                  {toBnDigits(batch.quantity, lang)}{' '}
                                  {lang === 'bn' ? 'পাতা' : 'strips'}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <ExpiryBadge
                                  status={status}
                                  expiryDate={batch.expiryDate}
                                  lang={lang}
                                />
                                {batch.quantity <= 8 && status !== 'expired' && (
                                  <span className="rounded-full bg-blue-100 border border-blue-300 px-2 py-0.5 text-xs font-bold text-blue-950">
                                    {lang === 'bn' ? 'কম স্টক' : 'Low Stock'}
                                  </span>
                                )}
                              </div>

                              {/* Role-specific expiry actions */}
                              {status === 'expired' && (
                                <button
                                  type="button"
                                  onClick={() => handleQuarantineExpired(batch.batchId)}
                                  className="w-full min-h-[42px] rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  <span>{t('quarantineBtn', lang)}</span>
                                </button>
                              )}

                              {status === 'expiring_soon' && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleDiscountCorner(batch.batchId)}
                                  className={`w-full min-h-[42px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                                    batch.inDiscountCorner
                                      ? 'bg-emerald-100 border border-emerald-300 text-emerald-950'
                                      : 'bg-orange-700 hover:bg-orange-800 text-white'
                                  }`}
                                >
                                  <Tag className="w-4 h-4" />
                                  <span>
                                    {batch.inDiscountCorner
                                      ? `${t('listedDiscount', lang)} (-30%)`
                                      : t('listInDiscount', lang)}
                                  </span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 3: DEMAND INSIGHTS (AI) ================= */}
        {activeTab === 'insights' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#1E3A5F] text-white p-4 space-y-1.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <h2 className="text-lg font-extrabold">
                  {lang === 'bn' ? 'এলাকার চাহিদা পূর্বাভাস (AI)' : 'Local Demand Insights (AI)'}
                </h2>
              </div>
              <p className="text-sm text-blue-100">
                {lang === 'bn'
                  ? `${user.area} এলাকায় রোগীরা এখন যে ওষুধগুলো সবচেয়ে বেশি খুঁজছেন:`
                  : `Medicines trending in patient searches around ${user.area} this week:`}
              </p>
            </div>

            <div className="space-y-3">
              {insights.map((item) => {
                const drug = DRUG_DATABASE.find((d) => d.id === item.drugId);
                if (!drug) return null;
                const currentQty = activeBatches
                  .filter(
                    (b) => b.drugId === item.drugId && getExpiryStatus(b.expiryDate) !== 'expired'
                  )
                  .reduce((sum, b) => sum + b.quantity, 0);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-950 px-2.5 py-0.5 text-xs font-extrabold mb-1">
                          <TrendingUp className="w-3.5 h-3.5" />+{toBnDigits(item.growthPercent, lang)}%{' '}
                          {lang === 'bn' ? 'চাহিদা বেড়েছে' : 'search surge'}
                        </span>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {lang === 'bn' ? drug.brandBn : drug.brand}
                        </h3>
                        <p className="text-xs text-slate-600">{drug.generic}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-slate-500 font-semibold">
                          {lang === 'bn' ? 'এলাকায় খোঁজ' : 'Local searches'}
                        </p>
                        <p className="text-xl font-black text-[#1E3A5F]">
                          {toBnDigits(item.areaSearches, lang)}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-200/80">
                      {tLoc(item.reason, lang)}
                    </p>

                    <div className="flex items-center justify-between text-xs font-bold">
                      <span
                        className={currentQty <= 8 ? 'text-rose-700' : 'text-slate-700'}
                      >
                        {lang === 'bn'
                          ? `আপনার স্টকে আছে: ${toBnDigits(currentQty, lang)} পাতা`
                          : `Your current stock: ${currentQty} strips`}
                      </span>
                      <span className="text-slate-600">{item.distributor}</span>
                    </div>

                    <button
                      type="button"
                      disabled={item.restocked}
                      onClick={() =>
                        handleOneTapRestock(
                          item.drugId,
                          item.distributor,
                          item.suggestedQty,
                          item.id
                        )
                      }
                      className={`w-full min-h-[48px] rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition ${
                        item.restocked
                          ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                          : 'bg-[#1E3A5F] hover:bg-[#172A45] text-white'
                      }`}
                    >
                      {item.restocked ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{t('restockSent', lang)}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>
                            {lang === 'bn'
                              ? `১-ট্যাপ রিস্টক অর্ডার (${toBnDigits(item.suggestedQty, lang)} পাতা)`
                              : `1-Tap Restock Order (${item.suggestedQty} strips)`}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 4: SHOP TOOLS & 1-TAP RESTOCK ================= */}
        {activeTab === 'restock' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn' ? 'কম স্টক ও ১-ট্যাপ রিস্টক' : 'Low Stock & 1-Tap Restock'}
              </h2>
              <p className="text-sm text-slate-600">
                {lang === 'bn'
                  ? 'সরাসরি ডিস্ট্রিবিউটরকে এক ট্যাপে অর্ডার পাঠান।'
                  : 'Send instant restock orders directly to distributors.'}
              </p>
            </div>

            {/* Low Stock Cards */}
            <div className="space-y-3">
              {lowStockBatches.map((batch) => {
                const drug = DRUG_DATABASE.find((d) => d.id === batch.drugId);
                if (!drug) return null;
                return (
                  <div
                    key={batch.batchId}
                    className="bg-white rounded-2xl border-2 border-blue-200 p-4 space-y-3 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-900 px-2.5 py-0.5 text-xs font-extrabold mb-1">
                          <PackageX className="w-3.5 h-3.5" />
                          {lang === 'bn'
                            ? `মাত্র ${toBnDigits(batch.quantity, lang)} পাতা বাকি`
                            : `Only ${batch.quantity} strips left`}
                        </span>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {lang === 'bn' ? drug.brandBn : drug.brand}
                        </h3>
                        <p className="text-xs text-slate-600">{drug.company}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOneTapRestock(drug.id, drug.company, 30)}
                      className="w-full min-h-[48px] rounded-xl bg-[#1E3A5F] hover:bg-[#172A45] text-white font-bold text-sm flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {t('oneTapRestock', lang)} ({toBnDigits(30, lang)}{' '}
                        {lang === 'bn' ? 'পাতা' : 'strips'})
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Recent Distributor Orders */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <h3 className="text-base font-extrabold text-slate-900">
                {lang === 'bn' ? 'সাম্প্রতিক ডিস্ট্রিবিউটর অর্ডার' : 'Recent Distributor Orders'}
              </h3>
              <div className="space-y-2">
                {restockOrders.map((ro) => (
                  <div
                    key={ro.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">{ro.drugName}</p>
                      <p className="text-xs text-slate-600">
                        {ro.distributor} • {toBnDigits(ro.qty, lang)}{' '}
                        {lang === 'bn' ? 'পাতা' : 'strips'}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-100 text-emerald-950 px-2.5 py-1 text-xs font-bold shrink-0">
                      {ro.status === 'confirmed'
                        ? lang === 'bn'
                          ? 'নিশ্চিত'
                          : 'Confirmed'
                        : lang === 'bn'
                        ? 'পাঠানো হয়েছে'
                        : 'Sent'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* OWNER BOTTOM NAVIGATION (Distinct Navy Accent) */}
      <nav
        aria-label="Shop owner navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-white border-t border-slate-200 px-2 py-1.5 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-4 gap-1">
          {[
            { id: 'today' as OwnerTab, icon: LayoutDashboard, label: t('ownerNavToday', lang) },
            { id: 'stock' as OwnerTab, icon: Boxes, label: t('ownerNavInventory', lang) },
            { id: 'insights' as OwnerTab, icon: TrendingUp, label: t('ownerNavInsights', lang) },
            { id: 'restock' as OwnerTab, icon: Truck, label: t('ownerNavTools', lang) },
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
                    ? 'bg-blue-50 text-[#1E3A5F] font-extrabold'
                    : 'text-slate-600 hover:bg-slate-50 font-semibold'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-[#1E3A5F]' : 'text-slate-500'}`} />
                <span className="text-[11px] leading-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Fast Add Batch Modal */}
      {isFastAddOpen && (
        <FastAddBatchModal
          lang={lang}
          onClose={() => setIsFastAddOpen(false)}
          onAddBatch={handleAddBatch}
        />
      )}
    </div>
  );
};
