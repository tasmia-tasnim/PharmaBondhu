import React, { useEffect, useState } from 'react';
import {
  Camera,
  Upload,
  X,
  CheckCircle2,
  Edit3,
  Plus,
  Minus,
  Trash2,
  MapPin,
  Store,
  AlertCircle,
  BellPlus,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Split,
  ShoppingBag,
  ArrowLeft,
  FileText,
  Eye,
} from 'lucide-react';
import {
  CartItem,
  DrugInfo,
  ExtractedMedicine,
  Language,
  Pharmacy,
} from '../../types';
import {
  DRUG_DATABASE,
  SAMPLE_PRESCRIPTION_PARTIAL,
  SAMPLE_PRESCRIPTION_STANDARD,
} from '../../data/mockData';
import { t } from '../../data/translations';
import { formatBDT, getExpiryStatus, tLoc, toBnDigits } from '../../utils/helpers';
import {
  DrugSourcePill,
  ExpiryBadge,
  MedicalSafetyCallout,
  OverpricedBadge,
  StockOutBadge,
  VerifiedPharmacyBadge,
} from '../StatusBadges';
import { DummyPrescriptionPad, DummyPrescriptionVariant } from './DummyPrescriptionPad';

interface PrescriptionScannerModalProps {
  lang: Language;
  pharmacies: Pharmacy[];
  onClose: () => void;
  onAddItemsToCart: (items: CartItem[], clearExisting?: boolean) => void;
  onSaveToReminders: (meds: ExtractedMedicine[]) => void;
}

type ScanStep = 'capture' | 'reading' | 'review' | 'matches';

export const PrescriptionScannerModal: React.FC<PrescriptionScannerModalProps> = ({
  lang,
  pharmacies,
  onClose,
  onAddItemsToCart,
  onSaveToReminders,
}) => {
  const [step, setStep] = useState<ScanStep>('capture');
  const [selectedSample, setSelectedSample] = useState<DummyPrescriptionVariant>('shuchona');
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [showRxPreviewInReview, setShowRxPreviewInReview] = useState(false);
  const [progress, setProgress] = useState(0);
  const [medicines, setMedicines] = useState<ExtractedMedicine[]>([]);
  const [expandedMedId, setExpandedMedId] = useState<string | null>(null);
  const [editingMedId, setEditingMedId] = useState<string | null>(null);
  const [showAddDropdown, setShowAddDropdown] = useState(false);
  const [remindersSaved, setRemindersSaved] = useState(false);
  const [showClosestOnly, setShowClosestOnly] = useState(false);

  const startScan = (sampleType: DummyPrescriptionVariant, customImageUrl?: string) => {
    setSelectedSample(sampleType);
    setUploadedPreviewUrl(customImageUrl ?? null);
    setShowRxPreviewInReview(false);
    setStep('reading');
    setProgress(15);
    setRemindersSaved(false);
    setShowClosestOnly(false);

    const picked =
      sampleType === 'shuchona'
        ? SAMPLE_PRESCRIPTION_STANDARD.map((m) => ({ ...m }))
        : SAMPLE_PRESCRIPTION_PARTIAL.map((m) => ({ ...m }));

    setMedicines(picked);
    setExpandedMedId(picked[0]?.id ?? null);
  };

  useEffect(() => {
    if (step !== 'reading') return;
    const t1 = setTimeout(() => setProgress(55), 550);
    const t2 = setTimeout(() => setProgress(90), 1150);
    const t3 = setTimeout(() => {
      setProgress(100);
      setStep('review');
    }, 1650);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [step]);

  const getDrug = (drugId: string): DrugInfo | undefined =>
    DRUG_DATABASE.find((d) => d.id === drugId);

  const updateMedDays = (id: string, delta: number) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, days: Math.max(1, m.days + delta) } : m))
    );
  };

  const updateMedDrug = (id: string, newDrugId: string) => {
    const drug = getDrug(newDrugId);
    if (!drug) return;
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, drugId: drug.id, name: drug.brand, needsCheck: false }
          : m
      )
    );
  };

  const updateMedDosage = (id: string, dosage: string) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, dosage, needsCheck: false } : m))
    );
  };

  const removeMed = (id: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const addMissingMed = (drugId: string) => {
    const drug = getDrug(drugId);
    if (!drug) return;
    const newItem: ExtractedMedicine = {
      id: `rx-add-${Date.now()}`,
      drugId: drug.id,
      name: drug.brand,
      dosage: '1 + 0 + 1',
      timing: { en: 'After meals', bn: 'খাবারের পর' },
      days: 7,
      needsCheck: false,
    };
    setMedicines((prev) => [...prev, newItem]);
    setShowAddDropdown(false);
  };

  // Compute pharmacy matches for step === 'matches'
  const pharmacyMatches = pharmacies
    .map((ph) => {
      const itemStatuses = medicines.map((m) => {
        const inv = ph.inventory.find((i) => i.drugId === m.drugId);
        const drug = getDrug(m.drugId);
        return {
          med: m,
          drug,
          inv,
          available: Boolean(inv && inv.inStock),
        };
      });
      const availableCount = itemStatuses.filter((x) => x.available).length;
      const hasAll = medicines.length > 0 && availableCount === medicines.length;
      const total = itemStatuses.reduce(
        (sum, x) => sum + (x.available && x.inv ? x.inv.price : 0),
        0
      );
      const hasOverpriced = itemStatuses.some(
        (x) => x.available && x.inv && x.drug && x.inv.price > x.drug.mrp
      );

      return {
        pharmacy: ph,
        itemStatuses,
        availableCount,
        hasAll,
        total,
        hasOverpriced,
      };
    })
    .sort((a, b) => {
      if (a.hasAll !== b.hasAll) return a.hasAll ? -1 : 1;
      if (a.pharmacy.verified !== b.pharmacy.verified) return a.pharmacy.verified ? -1 : 1;
      if (a.availableCount !== b.availableCount) return b.availableCount - a.availableCount;
      return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
    });

  const fullMatchPharmacies = pharmacyMatches.filter((m) => m.hasAll);
  const noSingleHasAll = medicines.length > 0 && fullMatchPharmacies.length === 0;

  const handleOrderFromPharmacy = (match: (typeof pharmacyMatches)[number]) => {
    const cartItems: CartItem[] = match.itemStatuses
      .filter((x) => x.available && x.inv && x.drug)
      .map((x) => ({
        drugId: x.med.drugId,
        pharmacyId: match.pharmacy.id,
        quantity: 1,
        unitPrice: x.inv!.price,
        mrp: x.drug!.mrp,
        expiryDate: x.inv!.expiryDate,
      }));
    onAddItemsToCart(cartItems, true);
    onClose();
  };

  // Split order across 2 best verified pharmacies when no single shop has all
  const handleSplitOrder = () => {
    const verifiedShops = pharmacies.filter((p) => p.verified);
    const pool = verifiedShops.length > 0 ? verifiedShops : pharmacies;
    const cartItems: CartItem[] = [];

    medicines.forEach((med) => {
      const drug = getDrug(med.drugId);
      if (!drug) return;
      for (const shop of pool) {
        const inv = shop.inventory.find((i) => i.drugId === med.drugId && i.inStock);
        if (inv) {
          cartItems.push({
            drugId: med.drugId,
            pharmacyId: shop.id,
            quantity: 1,
            unitPrice: inv.price,
            mrp: drug.mrp,
            expiryDate: inv.expiryDate,
          });
          break;
        }
      }
    });

    if (cartItems.length > 0) {
      onAddItemsToCart(cartItems, true);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-[#F6F9F8] w-full max-w-[430px] max-h-[92dvh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-white border-b border-slate-200 px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {step === 'matches' && (
              <button
                type="button"
                onClick={() => setStep('review')}
                className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700"
                aria-label="Back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="text-lg font-bold text-slate-900">
              {step === 'capture' && t('scanHeroTitle', lang)}
              {step === 'reading' && t('readingTitle', lang)}
              {step === 'review' && t('confirmListTitle', lang)}
              {step === 'matches' &&
                (lang === 'bn' ? 'কাছের যাচাইকৃত ফার্মেসি' : 'Nearby Verified Pharmacies')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-y-auto app-scroll space-y-4 flex-1">
          {/* STEP 1: CAPTURE WITH REALISTIC SHUCHONA DUMMY PRESCRIPTION */}
          {step === 'capture' && (
            <div className="space-y-4">
              {/* Sample Prescription Picker */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wide px-1">
                  {lang === 'bn'
                    ? 'ডেমো প্রেসক্রিপশন বেছে নিন'
                    : 'Choose a dummy prescription to demo'}
                </p>
                <div className="grid grid-cols-2 bg-slate-200/75 p-1 rounded-xl gap-1">
                  <button
                    type="button"
                    onClick={() => setSelectedSample('shuchona')}
                    className={`min-h-[42px] px-2 rounded-lg text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
                      selectedSample === 'shuchona'
                        ? 'bg-white text-teal-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {lang === 'bn' ? 'শূচনার প্রেসক্রিপশন' : "Shuchona's Rx"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSample('diabetes')}
                    className={`min-h-[42px] px-2 rounded-lg text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
                      selectedSample === 'diabetes'
                        ? 'bg-white text-amber-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    <Split className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {lang === 'bn' ? 'ডায়াবেটিস (আংশিক স্টক)' : 'Diabetes (Split Order)'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Camera Viewfinder showing Shuchona's actual dummy handwritten Rx */}
              <div className="rounded-3xl bg-slate-900 p-3.5 space-y-2.5 border-2 border-teal-500/40 shadow-inner">
                <div className="flex items-center justify-between text-[11px] font-bold text-teal-200 px-1">
                  <span className="flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    {lang === 'bn' ? 'লাইভ প্রিভিউ — হাতে লেখা প্রেসক্রিপশন' : 'Prescription Preview'}
                  </span>
                  <span className="text-slate-300">
                    {selectedSample === 'shuchona'
                      ? lang === 'bn'
                        ? '৩টি ওষুধ'
                        : '3 medicines'
                      : lang === 'bn'
                      ? 'স্প্লিট অর্ডার ডেমো'
                      : 'Split order demo'}
                  </span>
                </div>

                <DummyPrescriptionPad variant={selectedSample} />
              </div>

              {/* Primary CTA: 2nd tap scans Shuchona's prescription! */}
              <button
                type="button"
                onClick={() => startScan(selectedSample)}
                className="w-full min-h-[54px] rounded-2xl bg-[#0F766E] hover:bg-[#115E59] text-white font-bold text-base flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99] transition"
              >
                <Camera className="w-5 h-5" />
                <span>
                  {selectedSample === 'shuchona'
                    ? lang === 'bn'
                      ? 'শূচনার প্রেসক্রিপশন স্ক্যান করুন'
                      : "Scan Shuchona's Prescription"
                    : lang === 'bn'
                    ? 'ডায়াবেটিস প্রেসক্রিপশন স্ক্যান করুন'
                    : 'Scan Diabetes Prescription'}
                </span>
              </button>

              {/* Upload real photo from phone */}
              <label className="w-full min-h-[48px] rounded-2xl bg-white border border-slate-300 text-slate-800 font-semibold text-base flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-50 transition">
                <Upload className="w-5 h-5 text-teal-700" />
                <span>{t('uploadPhotoBtn', lang)}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    const url = file ? URL.createObjectURL(file) : undefined;
                    startScan('shuchona', url);
                  }}
                />
              </label>

              <MedicalSafetyCallout lang={lang} />
            </div>
          )}

          {/* STEP 2: PROGRESS & LIVE LASER SCAN FEEDBACK */}
          {step === 'reading' && (
            <div className="py-3 space-y-4">
              {uploadedPreviewUrl ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-teal-500 bg-slate-900 max-h-[240px]">
                  <img
                    src={uploadedPreviewUrl}
                    alt="Uploaded prescription"
                    className="w-full h-[220px] object-cover opacity-90"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent shadow-[0_0_16px_4px_rgba(20,184,166,0.75)] animate-scan-sweep"
                  />
                </div>
              ) : (
                <DummyPrescriptionPad variant={selectedSample} scanning />
              )}

              <div className="flex flex-col items-center text-center space-y-3 pt-1">
                <div className="flex items-center gap-2 text-teal-800">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {t('readingTitle', lang)}
                  </h3>
                </div>
                <p className="text-sm text-slate-600">{t('readingSub', lang)}</p>

                <div className="w-full space-y-1.5">
                  <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-teal-700 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {lang === 'bn' ? 'হাতের লেখা শনাক্ত করা হচ্ছে' : 'Reading handwritten lines'}
                    </span>
                    <span>{toBnDigits(progress, lang)}%</span>
                  </div>
                </div>

                <DrugSourcePill lang={lang} />
              </div>
            </div>
          )}

          {/* STEP 3: EDITABLE CONFIRMATION + DRUG DATABASE INFO */}
          {step === 'review' && (
            <div className="space-y-4">
              <div className="bg-teal-50 border border-teal-200 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-teal-950">
                      {selectedSample === 'shuchona'
                        ? lang === 'bn'
                          ? `শূচনার প্রেসক্রিপশন থেকে ${toBnDigits(medicines.length, lang)}টি ওষুধ পাওয়া গেছে`
                          : `${medicines.length} medicines detected from Shuchona's Rx`
                        : lang === 'bn'
                        ? `${toBnDigits(medicines.length, lang)}টি ওষুধ পাওয়া গেছে`
                        : `${medicines.length} medicines detected`}
                    </p>
                    <p className="text-sm text-teal-900/90 mt-0.5">{t('confirmListHint', lang)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <DrugSourcePill lang={lang} />
                  <button
                    type="button"
                    onClick={() => setShowRxPreviewInReview((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-900 bg-white border border-teal-300 rounded-lg px-2.5 py-1.5 active:scale-95 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>
                      {showRxPreviewInReview
                        ? lang === 'bn'
                          ? 'প্রেসক্রিপশন লুকান'
                          : 'Hide Rx'
                        : lang === 'bn'
                        ? 'মূল প্রেসক্রিপশন দেখুন'
                        : 'Compare Rx'}
                    </span>
                  </button>
                </div>

                {showRxPreviewInReview && (
                  <div className="pt-1">
                    {uploadedPreviewUrl ? (
                      <img
                        src={uploadedPreviewUrl}
                        alt="Scanned prescription"
                        className="w-full max-h-[200px] object-cover rounded-xl border border-slate-300"
                      />
                    ) : (
                      <DummyPrescriptionPad variant={selectedSample} compact />
                    )}
                  </div>
                )}
              </div>

              {/* Editable List of Extracted Medicines */}
              <div className="space-y-3">
                {medicines.map((med) => {
                  const drug = getDrug(med.drugId);
                  const isExpanded = expandedMedId === med.id;
                  const isEditing = editingMedId === med.id;

                  return (
                    <div
                      key={med.id}
                      className={`bg-white rounded-2xl border-2 p-4 space-y-3 shadow-sm ${
                        med.needsCheck ? 'border-amber-400' : 'border-slate-200'
                      }`}
                    >
                      {/* Header Row */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {med.needsCheck && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-xs font-bold text-amber-950 mb-1.5">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
                              {t('checkSpellingTag', lang)}
                            </span>
                          )}
                          <h4 className="text-lg font-bold text-slate-900 leading-snug">
                            {lang === 'bn' && drug ? drug.brandBn : med.name}
                          </h4>
                          {drug && (
                            <p className="text-sm text-slate-600">{drug.generic}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingMedId(isEditing ? null : med.id)}
                            aria-label="Edit medicine"
                            className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${
                              isEditing
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{lang === 'bn' ? 'বদলান' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMed(med.id)}
                            aria-label="Remove medicine"
                            className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center hover:bg-red-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Dosage & Days Summary */}
                      <div className="grid grid-cols-2 gap-2.5 bg-slate-50 rounded-xl p-3 border border-slate-200/80">
                        <div>
                          <p className="text-xs font-semibold text-slate-500">
                            {lang === 'bn' ? 'খাওয়ার নিয়ম' : 'Dosage'}
                          </p>
                          <p className="text-base font-bold text-slate-900 mt-0.5">
                            {toBnDigits(med.dosage, lang)}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {tLoc(med.timing, lang)}
                          </p>
                        </div>
                        <div className="flex flex-col justify-between items-end">
                          <p className="text-xs font-semibold text-slate-500">
                            {lang === 'bn' ? 'কত দিন খাবেন' : 'Duration'}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              type="button"
                              onClick={() => updateMedDays(med.id, -1)}
                              aria-label="Decrease days"
                              className="w-9 h-9 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-slate-800 active:scale-95"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="text-base font-extrabold text-slate-900 min-w-[54px] text-center">
                              {toBnDigits(med.days, lang)} {t('daysLabel', lang)}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateMedDays(med.id, 1)}
                              aria-label="Increase days"
                              className="w-9 h-9 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-slate-800 active:scale-95"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Inline Edit Panel to Fix OCR Mistakes */}
                      {isEditing && (
                        <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2.5">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              {lang === 'bn'
                                ? 'সঠিক ওষুধ বেছে নিন (যাচাইকৃত তালিকা)'
                                : 'Correct medicine from verified list'}
                            </label>
                            <select
                              value={med.drugId}
                              onChange={(e) => updateMedDrug(med.id, e.target.value)}
                              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
                            >
                              {DRUG_DATABASE.map((d) => (
                                <option key={d.id} value={d.id}>
                                  {lang === 'bn' ? `${d.brandBn} (${d.brand})` : `${d.brand} — ${d.generic}`}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              {lang === 'bn' ? 'মাত্রা পরিবর্তন (যেমন: 1+0+1)' : 'Edit dosage (e.g. 1+0+1)'}
                            </label>
                            <input
                              type="text"
                              value={med.dosage}
                              onChange={(e) => updateMedDosage(med.id, e.target.value)}
                              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
                            />
                          </div>
                        </div>
                      )}

                      {/* Verified Drug Details Toggle */}
                      {drug && (
                        <div className="border-t border-slate-100 pt-2">
                          <button
                            type="button"
                            onClick={() => setExpandedMedId(isExpanded ? null : med.id)}
                            className="w-full min-h-[40px] flex items-center justify-between text-sm font-bold text-teal-800"
                          >
                            <span>
                              {lang === 'bn'
                                ? 'ওষুধের বিবরণ, বিকল্প ও বাংলাদেশের দাম'
                                : 'What it’s for, alternatives & BD price'}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>

                          {isExpanded && (
                            <div className="mt-2.5 space-y-3 text-sm">
                              <div className="bg-slate-50 rounded-xl p-3 space-y-1.5">
                                <p className="font-semibold text-slate-900">
                                  {tLoc(drug.description, lang)}
                                </p>
                                <p className="text-slate-700">{tLoc(drug.keyInfo, lang)}</p>
                                <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/80">
                                  <span className="text-xs font-semibold text-slate-600">
                                    {t('bdPriceRange', lang)}
                                  </span>
                                  <span className="font-bold text-teal-900">
                                    {toBnDigits(drug.priceRangeBD, lang)}
                                  </span>
                                </div>
                              </div>

                              {/* Same Generic Alternatives */}
                              <div className="space-y-1.5">
                                <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                                  {t('alternativesLabel', lang)}
                                </p>
                                <div className="space-y-1.5">
                                  {drug.alternatives.map((alt) => (
                                    <div
                                      key={alt.brand}
                                      className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2 border border-slate-200/70"
                                    >
                                      <div>
                                        <p className="font-bold text-slate-900 text-sm">
                                          {alt.brand}
                                        </p>
                                        <p className="text-xs text-slate-600">{alt.company}</p>
                                      </div>
                                      <span className="font-bold text-slate-900 text-sm">
                                        {formatBDT(alt.pricePerStrip, lang)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Safety Note RIGHT beside substitutions & dosage */}
                              <MedicalSafetyCallout lang={lang} compact />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Missed Medicine */}
              <div>
                {!showAddDropdown ? (
                  <button
                    type="button"
                    onClick={() => setShowAddDropdown(true)}
                    className="w-full min-h-[46px] rounded-xl border border-dashed border-slate-400 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-white transition"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {lang === 'bn' ? 'বাদ পড়া ওষুধ যোগ করুন' : 'Add a missed medicine'}
                    </span>
                  </button>
                ) : (
                  <div className="bg-white rounded-xl border border-slate-300 p-3 space-y-2">
                    <p className="text-xs font-bold text-slate-700">
                      {lang === 'bn' ? 'ওষুধ বেছে নিন:' : 'Pick a medicine to add:'}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {DRUG_DATABASE.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => addMissingMed(d.id)}
                          className="min-h-[42px] px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 text-left hover:bg-teal-50"
                        >
                          {lang === 'bn' ? d.brandBn : d.brand}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Save to Dose Reminders (Quiet secondary action) */}
              <button
                type="button"
                disabled={remindersSaved || medicines.length === 0}
                onClick={() => {
                  onSaveToReminders(medicines);
                  setRemindersSaved(true);
                }}
                className={`w-full min-h-[48px] rounded-xl border font-bold text-sm flex items-center justify-center gap-2 transition ${
                  remindersSaved
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-white border-teal-700/40 text-teal-900 hover:bg-teal-50'
                }`}
              >
                {remindersSaved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>
                      {lang === 'bn'
                        ? 'ডোজ রিমাইন্ডারে যুক্ত হয়েছে!'
                        : 'Added to your Dose Reminders!'}
                    </span>
                  </>
                ) : (
                  <>
                    <BellPlus className="w-4 h-4" />
                    <span>{t('addToRemindersBtn', lang)}</span>
                  </>
                )}
              </button>

              {/* ONE Primary Action Button */}
              <button
                type="button"
                disabled={medicines.length === 0}
                onClick={() => setStep('matches')}
                className="w-full min-h-[54px] rounded-2xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition"
              >
                <MapPin className="w-5 h-5" />
                <span>{t('findPharmaciesBtn', lang)}</span>
              </button>
            </div>
          )}

          {/* STEP 4: NEAREST VERIFIED PHARMACIES MATCH */}
          {step === 'matches' && (
            <div className="space-y-4">
              {/* Clear Empty / Partial Match Error State with Next Steps */}
              {noSingleHasAll && (
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-6 h-6 text-amber-800 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-base font-extrabold text-amber-950">
                        {t('noSinglePharmacyTitle', lang)}
                      </h3>
                      <p className="text-sm text-amber-900 mt-1">
                        {t('noSinglePharmacyDesc', lang)}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleSplitOrder}
                      className="w-full min-h-[50px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Split className="w-4 h-4" />
                      <span>{t('splitOrderBtn', lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowClosestOnly(true)}
                      className="w-full min-h-[44px] rounded-xl bg-white border border-amber-400 text-amber-950 font-bold text-sm"
                    >
                      {t('showClosestMatchBtn', lang)}
                    </button>
                  </div>
                </div>
              )}

              {/* Pharmacy Cards */}
              <div className="space-y-3">
                {(showClosestOnly ? pharmacyMatches.slice(0, 1) : pharmacyMatches).map((match) => (
                  <div
                    key={match.pharmacy.id}
                    className={`bg-white rounded-2xl border-2 p-4 space-y-3 shadow-sm ${
                      match.hasAll && match.pharmacy.verified
                        ? 'border-teal-600'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          {match.pharmacy.verified ? (
                            <VerifiedPharmacyBadge lang={lang} />
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-300 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                              <Store className="w-3 h-3" />
                              {lang === 'bn' ? 'অযাচাইকৃত দোকান' : 'Unverified shop'}
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              match.hasAll
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {lang === 'bn'
                              ? `${toBnDigits(match.availableCount, lang)}/${toBnDigits(
                                  medicines.length,
                                  lang
                                )}টি স্টকে`
                              : `${match.availableCount}/${medicines.length} in stock`}
                          </span>
                        </div>
                        <h4 className="text-base font-extrabold text-slate-900">
                          {tLoc(match.pharmacy.name, lang)}
                        </h4>
                        <p className="text-sm text-slate-600">
                          {tLoc(match.pharmacy.area, lang)} •{' '}
                          {toBnDigits(match.pharmacy.distanceKm, lang)}{' '}
                          {lang === 'bn' ? 'কিমি' : 'km'}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs text-slate-500 font-semibold">
                          {lang === 'bn' ? 'মোট' : 'Total'}
                        </p>
                        <p className="text-lg font-extrabold text-slate-900">
                          {formatBDT(match.total, lang)}
                        </p>
                      </div>
                    </div>

                    {/* Per-item price, MRP flag, expiry, stock-out */}
                    <div className="space-y-2 border-t border-slate-100 pt-2.5">
                      {match.itemStatuses.map(({ med, drug, inv, available }) => {
                        const overDiff =
                          available && inv && drug && inv.price > drug.mrp
                            ? inv.price - drug.mrp
                            : 0;
                        return (
                          <div
                            key={med.id}
                            className="flex flex-col gap-1 bg-slate-50 rounded-xl p-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-slate-900">
                                {lang === 'bn' && drug ? drug.brandBn : med.name}
                              </span>
                              {available && inv ? (
                                <span className="text-sm font-extrabold text-slate-900">
                                  {formatBDT(inv.price, lang)}
                                  {drug && (
                                    <span className="text-xs font-normal text-slate-500 ml-1">
                                      (MRP {formatBDT(drug.mrp, lang)})
                                    </span>
                                  )}
                                </span>
                              ) : (
                                <StockOutBadge lang={lang} />
                              )}
                            </div>

                            {available && inv && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <ExpiryBadge
                                  status={getExpiryStatus(inv.expiryDate)}
                                  expiryDate={inv.expiryDate}
                                  lang={lang}
                                />
                                {overDiff > 0 && <OverpricedBadge lang={lang} diff={overDiff} />}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={match.availableCount === 0}
                      onClick={() => handleOrderFromPharmacy(match)}
                      className={`w-full min-h-[48px] rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition ${
                        match.hasAll && !match.hasOverpriced
                          ? 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        {match.hasAll
                          ? lang === 'bn'
                            ? 'সব ওষুধ ব্যাগে যোগ করুন'
                            : 'Add All Items to Bag'
                          : lang === 'bn'
                          ? `উপলব্ধ ${toBnDigits(match.availableCount, lang)}টি ওষুধ ব্যাগে যোগ করুন`
                          : `Add ${match.availableCount} Available Items`}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
