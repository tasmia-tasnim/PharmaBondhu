import React, { useState } from 'react';
import { ScanBarcode, X, CheckCircle2, PackagePlus } from 'lucide-react';
import { Language, ShopBatch } from '../../types';
import { DRUG_DATABASE } from '../../data/mockData';
import { getExpiryStatus } from '../../utils/helpers';
import { ExpiryBadge } from '../StatusBadges';

interface FastAddBatchModalProps {
  lang: Language;
  onClose: () => void;
  onAddBatch: (batch: ShopBatch) => void;
}

export const FastAddBatchModal: React.FC<FastAddBatchModalProps> = ({
  lang,
  onClose,
  onAddBatch,
}) => {
  const [step, setStep] = useState<'scan' | 'details'>('scan');
  const [drugId, setDrugId] = useState<string>(DRUG_DATABASE[0].id);
  const [quantity, setQuantity] = useState<string>('30');
  const [batchNo, setBatchNo] = useState<string>('SQ-8841');
  const [expiryDate, setExpiryDate] = useState<string>('2028-05-15');

  const selectedDrug = DRUG_DATABASE.find((d) => d.id === drugId) ?? DRUG_DATABASE[0];
  const liveStatus = getExpiryStatus(expiryDate);

  const handleSimulatedScan = () => {
    // Picks a realistic drug and jumps straight to the 3-field form
    const randomDrug = DRUG_DATABASE[Math.floor(Math.random() * DRUG_DATABASE.length)];
    setDrugId(randomDrug.id);
    setBatchNo(`BD-${Math.floor(1000 + Math.random() * 8999)}`);
    setQuantity('25');
    setExpiryDate('2028-03-20');
    setStep('details');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = Math.max(1, parseInt(quantity, 10) || 1);
    onAddBatch({
      batchId: `b-${Date.now()}`,
      drugId: selectedDrug.id,
      batchNo: batchNo.trim() || `BD-${Math.floor(1000 + Math.random() * 8999)}`,
      expiryDate,
      quantity: qtyNum,
      sellingPrice: selectedDrug.mrp,
      inDiscountCorner: liveStatus === 'expiring_soon',
      discountPercent: liveStatus === 'expiring_soon' ? 25 : undefined,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-[#F5F7FA] w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-[#1E3A5F]" />
            <h2 className="text-lg font-extrabold text-slate-900">
              {lang === 'bn' ? 'দ্রুত স্টক যোগ করুন' : 'Fast Add Medicine Batch'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {step === 'scan' ? (
            <>
              <div className="rounded-2xl bg-[#172A45] text-white p-5 text-center space-y-3 border-2 border-dashed border-blue-400/50">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/25 mx-auto flex items-center justify-center">
                  <ScanBarcode className="w-8 h-8 text-blue-200" />
                </div>
                <p className="text-base font-bold">
                  {lang === 'bn'
                    ? 'ওষুধের পাতা বা বক্স স্ক্যান করুন'
                    : 'Scan medicine strip or box barcode'}
                </p>
                <p className="text-xs text-blue-100/90">
                  {lang === 'bn'
                    ? 'স্ক্যানের পর শুধু পরিমাণ, ব্যাচ ও মেয়াদ লিখলেই হয়ে যাবে।'
                    : 'After scan, enter only quantity, batch no., and expiry date.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleSimulatedScan}
                className="w-full min-h-[54px] rounded-2xl bg-[#1E3A5F] hover:bg-[#172A45] text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm"
              >
                <ScanBarcode className="w-5 h-5" />
                <span>{lang === 'bn' ? 'বারকোড স্ক্যান করুন (নমুনা)' : 'Instant Barcode Scan'}</span>
              </button>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">
                  {lang === 'bn' ? 'অথবা তালিকা থেকে ওষুধ বেছে নিন' : 'Or pick medicine manually'}
                </label>
                <div className="flex gap-2">
                  <select
                    value={drugId}
                    onChange={(e) => setDrugId(e.target.value)}
                    className="flex-1 min-h-[48px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900"
                  >
                    {DRUG_DATABASE.map((d) => (
                      <option key={d.id} value={d.id}>
                        {lang === 'bn' ? `${d.brandBn} (${d.brand})` : `${d.brand} — ${d.company}`}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    className="min-h-[48px] px-4 rounded-xl bg-white border border-slate-300 font-bold text-sm text-slate-900"
                  >
                    {lang === 'bn' ? 'পরবর্তী' : 'Next'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              {/* Scanned Medicine Confirmation */}
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-blue-900 uppercase">
                    {lang === 'bn' ? 'শনাক্তকৃত ওষুধ' : 'Scanned Medicine'}
                  </p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {lang === 'bn' ? selectedDrug.brandBn : selectedDrug.brand}
                  </p>
                  <p className="text-xs text-slate-600">
                    {selectedDrug.generic} • MRP ৳{selectedDrug.mrp}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('scan')}
                  className="text-xs font-bold text-[#1E3A5F] underline shrink-0"
                >
                  {lang === 'bn' ? 'বদলান' : 'Change'}
                </button>
              </div>

              {/* ONLY 3 FIELDS: Quantity, Batch, Expiry */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {lang === 'bn' ? '১. পরিমাণ (স্ট্রিপ)' : '1. Quantity'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-base font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {lang === 'bn' ? '২. ব্যাচ নম্বর' : '2. Batch No.'}
                  </label>
                  <input
                    type="text"
                    required
                    value={batchNo}
                    onChange={(e) => setBatchNo(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-base font-bold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  {lang === 'bn' ? '৩. মেয়াদ উত্তীর্ণের তারিখ' : '3. Expiry Date'}
                </label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-base font-bold text-slate-900"
                />
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    {lang === 'bn' ? 'স্বয়ংক্রিয় অবস্থা:' : 'Auto expiry flag:'}
                  </span>
                  <ExpiryBadge status={liveStatus} expiryDate={expiryDate} lang={lang} />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[54px] rounded-2xl bg-[#1E3A5F] hover:bg-[#172A45] text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>{lang === 'bn' ? 'ব্যাচ সংরক্ষণ করুন' : 'Save Batch to Inventory'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
