import { ExpiryStatus, Language, LocalizedText } from '../types';

export function tLoc(text: LocalizedText, lang: Language): string {
  return lang === 'bn' ? text.bn : text.en;
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(value: string | number, lang: Language): string {
  const str = String(value);
  if (lang !== 'bn') return str;
  return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatBDT(amount: number, lang: Language): string {
  return `৳${toBnDigits(amount, lang)}`;
}

/**
 * Evaluates expiry status based on today's date (reference: Dec 2026 or live Date).
 * - Expired: expiryDate < today
 * - Expiring soon (Orange): within 120 days (~4 months)
 * - Good (Green): > 120 days
 */
export function getExpiryStatus(expiryDateStr: string): ExpiryStatus {
  const now = new Date();
  const exp = new Date(expiryDateStr + 'T23:59:59');
  const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'expired';
  if (diffDays <= 120) return 'expiring_soon';
  return 'good';
}

export function formatExpiryDate(expiryDateStr: string, lang: Language): string {
  const date = new Date(expiryDateStr + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return expiryDateStr;
  const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthsBn = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
  const m = date.getMonth();
  const y = date.getFullYear();
  if (lang === 'bn') {
    return `${monthsBn[m]} ${toBnDigits(y, 'bn')}`;
  }
  return `${monthsEn[m]} ${y}`;
}

export function formatCountdown(seconds: number, lang: Language): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const raw = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return toBnDigits(raw, lang);
}
