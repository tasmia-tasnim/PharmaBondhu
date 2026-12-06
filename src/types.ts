export type Language = 'bn' | 'en';
export type UserRole = 'patient' | 'owner';

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface UserAccount {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  password: string;
  area: string;
  // Shop-owner specific fields
  shopName?: string;
  licenseNo?: string;
}

export interface DrugAlternative {
  brand: string;
  company: string;
  pricePerStrip: number;
  strength: string;
}

export interface DrugInfo {
  id: string;
  brand: string;
  brandBn: string;
  generic: string;
  strength: string;
  company: string;
  category: LocalizedText;
  description: LocalizedText;
  keyInfo: LocalizedText;
  mrp: number; // official BD MRP per strip/unit in BDT
  unitLabel: LocalizedText;
  priceRangeBD: string;
  alternatives: DrugAlternative[];
  isChronic?: boolean; // good candidate for monthly subscription
  voiceKeywords: string[];
}

export type ExpiryStatus = 'good' | 'expiring_soon' | 'expired';

export interface ShopBatch {
  batchId: string;
  drugId: string;
  batchNo: string;
  expiryDate: string; // YYYY-MM-DD
  quantity: number;
  sellingPrice: number;
  inDiscountCorner?: boolean;
  discountPercent?: number;
  quarantined?: boolean;
}

export interface PharmacyInventoryItem {
  drugId: string;
  inStock: boolean;
  stockQty: number;
  price: number; // shop price (may exceed MRP to show overpriced flag)
  expiryDate: string; // YYYY-MM-DD
  batchNo: string;
  isNearExpiry?: boolean;
  discountPrice?: number;
}

export interface Pharmacy {
  id: string;
  name: LocalizedText;
  area: LocalizedText;
  distanceKm: number;
  etaMins: number;
  verified: boolean;
  rating: number;
  phone: string;
  openHours: LocalizedText;
  inventory: PharmacyInventoryItem[];
}

export interface ExtractedMedicine {
  id: string;
  drugId: string;
  name: string;
  dosage: string; // e.g., "1+0+1"
  timing: LocalizedText;
  days: number;
  needsCheck?: boolean; // highlights uncertain handwriting OCR
}

export interface CartItem {
  drugId: string;
  pharmacyId: string;
  quantity: number;
  unitPrice: number;
  mrp: number;
  expiryDate: string;
  isNearExpiryDiscount?: boolean;
}

export interface ActiveReservation {
  id: string;
  pharmacyId: string;
  pharmacyName: LocalizedText;
  pharmacyArea: LocalizedText;
  pickupCode: string;
  items: CartItem[];
  totalAmount: number;
  secondsRemaining: number; // starts at 1200 (20 mins)
  reminderShown: boolean;
}

export interface ActiveDelivery {
  id: string;
  pharmacyName: LocalizedText;
  riderName: string;
  riderPhone: string;
  etaMins: number;
  status: 'preparing' | 'on_the_way' | 'delivered';
  items: CartItem[];
  totalAmount: number;
  deliveryFee: number;
}

export interface DoseReminder {
  id: string;
  drugId: string;
  brand: string;
  brandBn: string;
  dosage: string;
  slots: {
    id: 'morning' | 'noon' | 'night';
    label: LocalizedText;
    time: string;
    taken: boolean;
  }[];
  daysLeft: number;
  totalDays: number;
  instruction: LocalizedText;
  subscribed?: boolean;
}

export interface SubscriptionItem {
  id: string;
  drugId: string;
  brand: string;
  brandBn: string;
  generic: string;
  pharmacyName: LocalizedText;
  mrpTotal: number;
  discountPercent: number;
  monthlyPrice: number;
  nextDeliveryDate: string;
  active: boolean;
  quantityPerMonth: number;
}

export interface DemandInsight {
  id: string;
  drugId: string;
  areaSearches: number;
  growthPercent: number;
  reason: LocalizedText;
  distributor: string;
  suggestedQty: number;
  restocked?: boolean;
}

export interface ShopOrder {
  id: string;
  customerName: string;
  type: 'delivery' | 'reserve';
  pickupCode?: string;
  minutesLeft?: number;
  itemsSummary: LocalizedText;
  totalAmount: number;
  status: 'pending' | 'ready' | 'completed';
  timeAgo: LocalizedText;
}

export interface RestockOrder {
  id: string;
  drugName: string;
  distributor: string;
  qty: number;
  date: string;
  status: 'sent' | 'confirmed';
}

export interface PatientOrderHistory {
  id: string;
  pharmacyId: string;
  pharmacyName: LocalizedText;
  type: 'delivery' | 'reserve';
  date: string;
  itemsSummary: LocalizedText;
  totalAmount: number;
  status: 'delivered' | 'picked_up';
  reviewed?: boolean;
}

export interface PatientReview {
  id: string;
  pharmacyId: string;
  pharmacyName: LocalizedText;
  rating: number;
  comment: string;
  date: string;
}

export interface SavedAddress {
  id: string;
  label: LocalizedText;
  addressLine: string;
  area: string;
  note?: string;
  isDefault: boolean;
}
