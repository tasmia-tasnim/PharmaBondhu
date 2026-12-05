import React, { useState } from 'react';
import {
  X,
  Truck,
  Timer,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { CartItem, Language, Pharmacy } from '../../types';
import { DRUG_DATABASE } from '../../data/mockData';
import { t } from '../../data/translations';
import { formatBDT, getExpiryStatus, tLoc, toBnDigits } from '../../utils/helpers';
import { ExpiryBadge, OverpricedBadge } from '../StatusBadges';

interface CartCheckoutModalProps {
  lang: Language;
  cart: CartItem[];
  pharmacies: Pharmacy[];
  onClose: () => void;
  onUpdateQty: (drugId: string, pharmacyId: string, delta: number) => void;
  onRemoveItem: (drugId: string, pharmacyId: string) => void;
  onConfirmDelivery: () => void;
  onConfirmReserve: () => void;
}

export const CartCheckoutModal: React.FC<CartCheckoutModalProps> = ({
  lang,
  cart,
  pharmacies,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onConfirmDelivery,
  onConfirmReserve,
}) => {
  const [fulfillment, setFulfillment] = useState<'delivery' | 'reserve'>('delivery');

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = fulfillment === 'delivery' ? 30 : 0;
  const grandTotal = subtotal + deliveryFee;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-[#F6F9F8] w-full max-w-[430px] max-h-[92dvh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-teal-700" />
            <h2 className="text-lg font-extrabold text-slate-900">{t('cartTitle', lang)}</h2>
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

        {/* Content */}
        <div className="p-4 overflow-y-auto app-scroll space-y-4 flex-1">
          {cart.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-slate-200/80 mx-auto flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-slate-500" />
              </div>
              <p className="text-lg font-bold text-slate-800">
                {lang === 'bn' ? 'আপনার ব্যাগ খালি' : 'Your medicine bag is empty'}
              </p>
              <p className="text-sm text-slate-600">
                {lang === 'bn'
                  ? 'প্রেসক্রিপশন স্ক্যান করে অথবা ফার্মেসি থেকে ওষুধ যোগ করুন।'
                  : 'Scan a prescription or pick medicines from nearby verified pharmacies.'}
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => {
                  const drug = DRUG_DATABASE.find((d) => d.id === item.drugId);
                  const shop = pharmacies.find((p) => p.id === item.pharmacyId);
                  const overDiff = item.unitPrice > item.mrp ? item.unitPrice - item.mrp : 0;

                  return (
                    <div
                      key={`${item.pharmacyId}-${item.drugId}`}
                      className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-base font-bold text-slate-900">
                            {drug ? (lang === 'bn' ? drug.brandBn : drug.brand) : item.drugId}
                          </h4>
                          {shop && (
                            <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-teal-700" />
                              {tLoc(shop.name, lang)}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.drugId, item.pharmacyId)}
                          aria-label="Remove item"
                          className="w-9 h-9 rounded-lg bg-red-50 text-red-700 flex items-center justify-center"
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

                      <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.drugId, item.pharmacyId, -1)}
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
                            onClick={() => onUpdateQty(item.drugId, item.pharmacyId, 1)}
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

              {/* Choose Delivery OR 20-Minute Reserve */}
              <div className="space-y-2.5">
                <p className="text-sm font-bold text-slate-800">{t('chooseFulfillment', lang)}</p>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`min-h-[64px] p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition ${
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
                        <p className="text-xs text-slate-600">{t('homeDeliverySub', lang)}</p>
                      </div>
                    </div>
                    {fulfillment === 'delivery' && (
                      <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillment('reserve')}
                    className={`min-h-[64px] p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition ${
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
              </div>

              {/* Bill Summary */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>{lang === 'bn' ? 'ওষুধের দাম' : 'Medicines subtotal'}</span>
                  <span className="font-semibold text-slate-900">{formatBDT(subtotal, lang)}</span>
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
                  <span>{formatBDT(grandTotal, lang)}</span>
                </div>
              </div>

              {/* Single Primary CTA */}
              <button
                type="button"
                onClick={fulfillment === 'delivery' ? onConfirmDelivery : onConfirmReserve}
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
      </div>
    </div>
  );
};
