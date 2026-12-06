import React, { useState } from 'react';
import { CheckCircle2, Star, X } from 'lucide-react';
import { Language, PatientOrderHistory } from '../../types';
import { tLoc } from '../../utils/helpers';

interface OrderReviewModalProps {
  lang: Language;
  order: PatientOrderHistory;
  onSubmit: (orderId: string, pharmacyId: string, rating: number, comment: string) => void;
  onSkip: () => void;
}

const QUICK_TAGS = [
  { en: 'Fair MRP price', bn: 'ন্যায্য MRP দাম' },
  { en: 'Fast delivery', bn: 'দ্রুত ডেলিভারি' },
  { en: 'Good expiry date', bn: 'ভালো মেয়াদ' },
  { en: 'Helpful pharmacist', bn: 'ভালো ব্যবহার' },
];

export const OrderReviewModal: React.FC<OrderReviewModalProps> = ({
  lang,
  order,
  onSubmit,
  onSkip,
}) => {
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');

  const toggleTag = (tagText: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagText) ? prev.filter((t) => t !== tagText) : [...prev, tagText]
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = [...selectedTags, comment.trim()].filter(Boolean);
    const finalComment =
      parts.join(' • ') ||
      (lang === 'bn' ? 'চমৎকার সেবা ও সঠিক দাম।' : 'Great service and accurate MRP.');
    onSubmit(order.id, order.pharmacyId, rating, finalComment);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-white w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-emerald-800 uppercase tracking-wide">
                {order.type === 'delivery'
                  ? lang === 'bn'
                    ? 'ডেলিভারি সম্পন্ন!'
                    : 'Order Received!'
                  : lang === 'bn'
                  ? 'সংগ্রহ সম্পন্ন!'
                  : 'Pickup Completed!'}
              </p>
              <h3 className="text-lg font-extrabold text-slate-900 leading-tight">
                {lang === 'bn' ? 'আপনার অভিজ্ঞতা কেমন ছিল?' : 'How was your order?'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Close"
            className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
          <p className="text-sm font-extrabold text-slate-900">
            {tLoc(order.pharmacyName, lang)}
          </p>
          <p className="text-xs text-slate-600 mt-0.5">{tLoc(order.itemsSummary, lang)}</p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          {/* Big 1-5 Star Tap Targets */}
          <div className="flex items-center justify-center gap-2.5 py-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} stars`}
                className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center active:scale-95 transition"
              >
                <Star
                  className={`w-7 h-7 ${
                    star <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Quick Feedback Pills */}
          <div className="flex flex-wrap gap-2 justify-center">
            {QUICK_TAGS.map((tag) => {
              const label = tLoc(tag, lang);
              const selected = selectedTags.includes(label);
              return (
                <button
                  key={tag.en}
                  type="button"
                  onClick={() => toggleTag(label)}
                  className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition ${
                    selected
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'আরও কিছু লিখতে চান? (ঐচ্ছিক)'
                : 'Add a quick note about your order (optional)...'
            }
            className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />

          <div className="space-y-2">
            <button
              type="submit"
              className="w-full min-h-[52px] rounded-2xl bg-[#0F766E] hover:bg-[#115E59] text-white font-bold text-base shadow-sm active:scale-[0.99] transition"
            >
              {lang === 'bn' ? 'রিভিউ জমা দিন' : 'Submit Review'}
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="w-full min-h-[42px] rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-100 transition"
            >
              {lang === 'bn' ? 'এখন নয়' : 'Skip for now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
