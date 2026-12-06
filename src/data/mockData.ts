import {
  DemandInsight,
  DoseReminder,
  DrugInfo,
  ExtractedMedicine,
  PatientOrderHistory,
  PatientReview,
  Pharmacy,
  SavedAddress,
  ShopBatch,
  ShopOrder,
  SubscriptionItem,
  UserAccount,
} from '../types';

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'pat-1',
    role: 'patient',
    name: 'Rahim Uddin',
    phone: '01711000111',
    password: '123456',
    area: 'Dhanmondi, Dhaka',
  },
  {
    id: 'own-1',
    role: 'owner',
    name: 'Kamal Hossain',
    phone: '01811000222',
    password: '123456',
    area: 'Dhanmondi 27, Dhaka',
    shopName: 'Bondhu Model Pharmacy',
    licenseNo: 'DGDA-DC-44821',
  },
];

export const DRUG_DATABASE: DrugInfo[] = [
  {
    id: 'napa-extra',
    brand: 'Napa Extra',
    brandBn: 'নাপা এক্সট্রা',
    generic: 'Paracetamol 500mg + Caffeine 65mg',
    strength: '500mg + 65mg',
    company: 'Beximco Pharmaceuticals',
    category: { en: 'Fever & Pain Relief', bn: 'জ্বর ও ব্যথানাশক' },
    description: {
      en: 'Used to reduce fever, headache, body ache, and mild pain.',
      bn: 'জ্বর, মাথাব্যথা, শরীর ব্যথা ও হালকা ব্যথা কমাতে ব্যবহৃত হয়।',
    },
    keyInfo: {
      en: 'Take after meals. Do not exceed 8 tablets in 24 hours.',
      bn: 'খাবারের পর খাবেন। ২৪ ঘণ্টায় ৮টির বেশি ট্যাবলেট খাবেন না।',
    },
    mrp: 25,
    unitLabel: { en: '10 tablets strip', bn: '১০টি ট্যাবলেটের পাতা' },
    priceRangeBD: '৳20 – ৳25 / strip',
    alternatives: [
      { brand: 'Ace Plus', company: 'Square Pharma', pricePerStrip: 25, strength: '500mg+65mg' },
      { brand: 'Fast Plus', company: 'ACME Lab', pricePerStrip: 22, strength: '500mg+65mg' },
      { brand: 'Reset Plus', company: 'Incepta Pharma', pricePerStrip: 24, strength: '500mg+65mg' },
    ],
    voiceKeywords: ['napa', 'নাপা', 'জ্বর', 'fever', 'paracetamol', 'প্যারাসিটামল', 'ব্যথা'],
  },
  {
    id: 'sergel-20',
    brand: 'Sergel 20',
    brandBn: 'সার্জেল ২০',
    generic: 'Esomeprazole 20mg',
    strength: '20mg Capsule',
    company: 'Healthcare Pharmaceuticals',
    category: { en: 'Acidity & Gastric', bn: 'গ্যাস্ট্রিক ও অ্যাসিডিটি' },
    description: {
      en: 'Relieves stomach acid, heartburn, gastritis, and ulcer discomfort.',
      bn: 'বুক জ্বালাপোড়া, গ্যাস্ট্রিক ও পেটের অ্যাসিডিটি কমাতে ব্যবহৃত হয়।',
    },
    keyInfo: {
      en: 'Take 30 minutes before breakfast on an empty stomach.',
      bn: 'সকালে খাবারের ৩০ মিনিট আগে খালি পেটে খাবেন।',
    },
    mrp: 70,
    unitLabel: { en: '10 capsules strip', bn: '১০টি ক্যাপসুলের পাতা' },
    priceRangeBD: '৳60 – ৳70 / strip',
    alternatives: [
      { brand: 'Maxpro 20', company: 'Renata Limited', pricePerStrip: 70, strength: '20mg' },
      { brand: 'Seclo 20', company: 'Square Pharma', pricePerStrip: 60, strength: '20mg' },
      { brand: 'Esotid 20', company: 'Incepta Pharma', pricePerStrip: 65, strength: '20mg' },
    ],
    isChronic: true,
    voiceKeywords: ['sergel', 'সার্জেল', 'গ্যাস', 'গ্যাস্ট্রিক', 'gastric', 'acidity', 'esomeprazole'],
  },
  {
    id: 'monas-10',
    brand: 'Monas 10',
    brandBn: 'মোনাস ১০',
    generic: 'Montelukast 10mg',
    strength: '10mg Tablet',
    company: 'ACME Laboratories',
    category: { en: 'Allergy & Breathing', bn: 'অ্যালার্জি ও শ্বাসকষ্ট' },
    description: {
      en: 'Prevents allergic rhinitis, sneezing, and nighttime breathing tightness.',
      bn: 'অ্যালার্জি, সর্দি-হাঁচি এবং রাতের শ্বাসকষ্ট প্রতিরোধে ব্যবহৃত হয়।',
    },
    keyInfo: {
      en: 'Usually taken once daily at night before sleep.',
      bn: 'সাধারণত প্রতিদিন রাতে ঘুমানোর আগে ১টি খেতে হয়।',
    },
    mrp: 175,
    unitLabel: { en: '10 tablets strip', bn: '১০টি ট্যাবলেটের পাতা' },
    priceRangeBD: '৳160 – ৳180 / strip',
    alternatives: [
      { brand: 'Montene 10', company: 'Square Pharma', pricePerStrip: 170, strength: '10mg' },
      { brand: 'Provair 10', company: 'Incepta Pharma', pricePerStrip: 165, strength: '10mg' },
      { brand: 'Arovent 10', company: 'Beximco Pharma', pricePerStrip: 175, strength: '10mg' },
    ],
    isChronic: true,
    voiceKeywords: ['monas', 'মোনাস', 'শ্বাসকষ্ট', 'অ্যালার্জি', 'allergy', 'asthma', 'montelukast'],
  },
  {
    id: 'insulin-mixtard',
    brand: 'Mixtard 30 HM',
    brandBn: 'মিক্সটার্ড ৩০ ইনসুলিন',
    generic: 'Human Insulin 30/70 (100 IU/ml)',
    strength: '100 IU/ml Penfill',
    company: 'Novo Nordisk (BD)',
    category: { en: 'Diabetes Care', bn: 'ডায়াবেটিস নিয়ন্ত্রণ' },
    description: {
      en: 'Controls blood sugar levels for Type 1 and Type 2 diabetes patients.',
      bn: 'ডায়াবেটিস রোগীদের রক্তের শর্করা নিয়ন্ত্রণে রাখতে ব্যবহৃত ইনসুলিন।',
    },
    keyInfo: {
      en: 'Store in refrigerator (2°C–8°C). Inject 30 min before meal.',
      bn: 'ফ্রিজে (২°–৮° সে.) সংরক্ষণ করুন। খাবারের ৩০ মিনিট আগে নিতে হয়।',
    },
    mrp: 520,
    unitLabel: { en: '1 Penfill Cartridge (3ml)', bn: '১টি পেনফিল কার্ট্রিজ (৩ মি.লি.)' },
    priceRangeBD: '৳490 – ৳530 / cartridge',
    alternatives: [
      { brand: 'Ansulin 30/70', company: 'Incepta Pharma', pricePerStrip: 460, strength: '100 IU/ml' },
      { brand: 'Maxsulin 30/70', company: 'Popular Pharma', pricePerStrip: 475, strength: '100 IU/ml' },
    ],
    isChronic: true,
    voiceKeywords: ['insulin', 'ইনসুলিন', 'ডায়াবেটিস', 'diabetes', 'mixtard', 'sugar', 'সুগার'],
  },
  {
    id: 'comet-500',
    brand: 'Comet 500',
    brandBn: 'কমেট ৫০০',
    generic: 'Metformin Hydrochloride 500mg',
    strength: '500mg Tablet',
    company: 'Square Pharmaceuticals',
    category: { en: 'Diabetes Care', bn: 'ডায়াবেটিস নিয়ন্ত্রণ' },
    description: {
      en: 'Daily oral medicine to manage blood sugar in Type 2 diabetes.',
      bn: 'টাইপ-২ ডায়াবেটিসে রক্তের সুগার নিয়ন্ত্রণে দৈনিক খাওয়ার ওষুধ।',
    },
    keyInfo: {
      en: 'Take with or immediately after meals to avoid stomach upset.',
      bn: 'পেটের অস্বস্তি এড়াতে খাবারের সাথে বা পরপরই খাবেন।',
    },
    mrp: 40,
    unitLabel: { en: '10 tablets strip', bn: '১০টি ট্যাবলেটের পাতা' },
    priceRangeBD: '৳35 – ৳45 / strip',
    alternatives: [
      { brand: 'Metfo 500', company: 'Incepta Pharma', pricePerStrip: 38, strength: '500mg' },
      { brand: 'Informet 500', company: 'Beximco Pharma', pricePerStrip: 40, strength: '500mg' },
    ],
    isChronic: true,
    voiceKeywords: ['comet', 'কমেট', 'metformin', 'ডায়াবেটিস', 'diabetes', 'সুগার'],
  },
  {
    id: 'osartil-50',
    brand: 'Osartil 50',
    brandBn: 'ওসার্টিল ৫০',
    generic: 'Losartan Potassium 50mg',
    strength: '50mg Tablet',
    company: 'Incepta Pharmaceuticals',
    category: { en: 'Blood Pressure', bn: 'উচ্চ রক্তচাপ' },
    description: {
      en: 'Helps lower high blood pressure and protects heart and kidneys.',
      bn: 'উচ্চ রক্তচাপ নিয়ন্ত্রণে রাখে এবং হৃদযন্ত্র ও কিডনি সুরক্ষিত রাখে।',
    },
    keyInfo: {
      en: 'Take at the same time every day. Do not stop without doctor advice.',
      bn: 'প্রতিদিন একই সময়ে খাবেন। ডাক্তারের পরামর্শ ছাড়া বন্ধ করবেন না।',
    },
    mrp: 80,
    unitLabel: { en: '10 tablets strip', bn: '১০টি ট্যাবলেটের পাতা' },
    priceRangeBD: '৳75 – ৳90 / strip',
    alternatives: [
      { brand: 'Angilock 50', company: 'Square Pharma', pricePerStrip: 85, strength: '50mg' },
      { brand: 'Prosan 50', company: 'Renata Limited', pricePerStrip: 80, strength: '50mg' },
    ],
    isChronic: true,
    voiceKeywords: ['pressure', 'প্রেসার', 'রক্তচাপ', 'osartil', 'ওসার্টিল', 'losartan', 'bp'],
  },
  {
    id: 'smc-ors',
    brand: 'SMC ORSaline-N',
    brandBn: 'এসএমসি ওরস্যালাইন-এন',
    generic: 'Oral Rehydration Salts (WHO Formula)',
    strength: '10.25g Sachet',
    company: 'SMC Enterprise Ltd.',
    category: { en: 'Hydration & Fever', bn: 'পানিশূন্যতা ও স্যালাইন' },
    description: {
      en: 'Replaces lost water and essential salts during diarrhea, heat, or dengue fever.',
      bn: 'ডায়রিয়া, অতিরিক্ত গরম বা ডেঙ্গু জ্বরে শরীরের পানিশূন্যতা ও লবণ পূরণ করে।',
    },
    keyInfo: {
      en: 'Mix 1 full packet in 500ml clean drinking water. Use within 12 hours.',
      bn: '১ প্যাকেট আধা লিটার বিশুদ্ধ পানিতে গুলিয়ে ১২ ঘণ্টার মধ্যে পান করুন।',
    },
    mrp: 60,
    unitLabel: { en: '10 sachets pack', bn: '১০ প্যাকেটের সেট' },
    priceRangeBD: '৳55 – ৳65 / 10 packs',
    alternatives: [
      { brand: 'Tasty Saline', company: 'SMC Enterprise', pricePerStrip: 65, strength: '10.25g' },
      { brand: 'Neo-Saline', company: 'Beximco Pharma', pricePerStrip: 60, strength: '10.25g' },
    ],
    voiceKeywords: ['saline', 'স্যালাইন', 'ors', 'ওরস্যালাইন', 'পানি', 'ডায়রিয়া'],
  },
  {
    id: 'azith-500',
    brand: 'Zimax 500',
    brandBn: 'জিম্যাক্স ৫০০',
    generic: 'Azithromycin 500mg',
    strength: '500mg Tablet',
    company: 'Square Pharmaceuticals',
    category: { en: 'Antibiotic (Rx Only)', bn: 'অ্যান্টিবায়োটিক (প্রেসক্রিপশন)' },
    description: {
      en: 'Antibiotic prescribed for bacterial throat, chest, or ear infections.',
      bn: 'ব্যাকটেরিয়াজনিত গলা, বুক বা কানের সংক্রমণের জন্য চিকিৎসকের নির্ধারিত ওষুধ।',
    },
    keyInfo: {
      en: 'Complete the full prescribed course. Prescription required.',
      bn: 'ডাক্তারের দেওয়া সম্পূর্ণ কোর্স শেষ করুন। প্রেসক্রিপশন আবশ্যক।',
    },
    mrp: 210,
    unitLabel: { en: '6 tablets strip', bn: '৬টি ট্যাবলেটের পাতা' },
    priceRangeBD: '৳195 – ৳220 / strip',
    alternatives: [
      { brand: 'Azithrocin 500', company: 'Beximco Pharma', pricePerStrip: 210, strength: '500mg' },
      { brand: 'Tridosil 500', company: 'Incepta Pharma', pricePerStrip: 205, strength: '500mg' },
    ],
    voiceKeywords: ['zimax', 'জিম্যাক্স', 'antibiotic', 'অ্যান্টিবায়োটিক', 'কাশি', 'গলা ব্যথা'],
  },
];

export const INITIAL_PHARMACIES: Pharmacy[] = [
  {
    id: 'ph-bondhu',
    name: { en: 'Bondhu Model Pharmacy', bn: 'বন্ধু মডেল ফার্মেসি' },
    area: { en: 'Dhanmondi 27, Road 16', bn: 'ধানমন্ডি ২৭, রোড ১৬' },
    distanceKm: 0.4,
    etaMins: 18,
    verified: true,
    rating: 4.9,
    phone: '01811-000222',
    openHours: { en: 'Open 24 Hours', bn: '২৪ ঘণ্টা খোলা' },
    inventory: [
      {
        drugId: 'napa-extra',
        inStock: true,
        stockQty: 42,
        price: 25,
        expiryDate: '2028-04-15',
        batchNo: 'BX-9041',
      },
      {
        drugId: 'sergel-20',
        inStock: true,
        stockQty: 18,
        price: 70,
        expiryDate: '2027-02-18',
        batchNo: 'HC-4412',
        isNearExpiry: true,
        discountPrice: 49,
      },
      {
        drugId: 'monas-10',
        inStock: true,
        stockQty: 24,
        price: 175,
        expiryDate: '2027-11-30',
        batchNo: 'AC-7710',
      },
      {
        drugId: 'insulin-mixtard',
        inStock: true,
        stockQty: 9,
        price: 520,
        expiryDate: '2027-08-20',
        batchNo: 'NN-3029',
      },
      {
        drugId: 'comet-500',
        inStock: true,
        stockQty: 30,
        price: 40,
        expiryDate: '2027-02-05',
        batchNo: 'SQ-5190',
        isNearExpiry: true,
        discountPrice: 28,
      },
      {
        drugId: 'osartil-50',
        inStock: true,
        stockQty: 15,
        price: 80,
        expiryDate: '2028-01-12',
        batchNo: 'IN-8823',
      },
      {
        drugId: 'smc-ors',
        inStock: true,
        stockQty: 50,
        price: 60,
        expiryDate: '2027-09-10',
        batchNo: 'SM-1102',
      },
      {
        drugId: 'azith-500',
        inStock: false,
        stockQty: 0,
        price: 210,
        expiryDate: '2027-10-10',
        batchNo: 'SQ-6201',
      },
    ],
  },
  {
    id: 'ph-lazz',
    name: { en: 'Shifa Care Pharma', bn: 'শিফা কেয়ার ফার্মা' },
    area: { en: 'Kalabagan Bus Stand', bn: 'কলাবাগান বাস স্ট্যান্ড' },
    distanceKm: 0.9,
    etaMins: 24,
    verified: true,
    rating: 4.7,
    phone: '01712-445566',
    openHours: { en: '8:00 AM – 11:30 PM', bn: 'সকাল ৮টা – রাত ১১:৩০' },
    inventory: [
      {
        drugId: 'napa-extra',
        inStock: true,
        stockQty: 30,
        price: 25,
        expiryDate: '2028-02-10',
        batchNo: 'BX-8812',
      },
      {
        drugId: 'sergel-20',
        inStock: true,
        stockQty: 25,
        price: 70,
        expiryDate: '2027-10-05',
        batchNo: 'HC-6090',
      },
      {
        drugId: 'monas-10',
        inStock: true,
        stockQty: 12,
        price: 175,
        expiryDate: '2027-02-28',
        batchNo: 'AC-6200',
        isNearExpiry: true,
        discountPrice: 120,
      },
      {
        drugId: 'insulin-mixtard',
        inStock: false,
        stockQty: 0,
        price: 520,
        expiryDate: '2027-07-01',
        batchNo: 'NN-1109',
      },
      {
        drugId: 'comet-500',
        inStock: true,
        stockQty: 22,
        price: 40,
        expiryDate: '2028-05-01',
        batchNo: 'SQ-9921',
      },
      {
        drugId: 'osartil-50',
        inStock: true,
        stockQty: 10,
        price: 80,
        expiryDate: '2027-03-04',
        batchNo: 'IN-4012',
        isNearExpiry: true,
        discountPrice: 54,
      },
      {
        drugId: 'smc-ors',
        inStock: true,
        stockQty: 40,
        price: 60,
        expiryDate: '2028-03-14',
        batchNo: 'SM-2291',
      },
      {
        drugId: 'azith-500',
        inStock: true,
        stockQty: 14,
        price: 210,
        expiryDate: '2027-12-01',
        batchNo: 'SQ-7100',
      },
    ],
  },
  {
    id: 'ph-city',
    name: { en: 'City Corner Medicine', bn: 'সিটি কর্নার মেডিসিন' },
    area: { en: 'Green Road, Panthapath', bn: 'গ্রিন রোড, পান্থপথ' },
    distanceKm: 1.3,
    etaMins: 28,
    verified: false,
    rating: 4.1,
    phone: '01911-332211',
    openHours: { en: '9:00 AM – 11:00 PM', bn: 'সকাল ৯টা – রাত ১১টা' },
    inventory: [
      {
        drugId: 'napa-extra',
        inStock: true,
        stockQty: 16,
        price: 30, // Overpriced above MRP 25!
        expiryDate: '2027-09-15',
        batchNo: 'BX-7740',
      },
      {
        drugId: 'sergel-20',
        inStock: true,
        stockQty: 14,
        price: 85, // Overpriced above MRP 70!
        expiryDate: '2027-08-22',
        batchNo: 'HC-5120',
      },
      {
        drugId: 'monas-10',
        inStock: false,
        stockQty: 0,
        price: 190,
        expiryDate: '2027-10-01',
        batchNo: 'AC-5510',
      },
      {
        drugId: 'insulin-mixtard',
        inStock: true,
        stockQty: 6,
        price: 590, // Overpriced above MRP 520!
        expiryDate: '2027-06-18',
        batchNo: 'NN-2290',
      },
      {
        drugId: 'comet-500',
        inStock: true,
        stockQty: 18,
        price: 45, // Overpriced above MRP 40!
        expiryDate: '2027-11-01',
        batchNo: 'SQ-4801',
      },
      {
        drugId: 'osartil-50',
        inStock: true,
        stockQty: 9,
        price: 95, // Overpriced above MRP 80!
        expiryDate: '2027-09-09',
        batchNo: 'IN-3190',
      },
      {
        drugId: 'smc-ors',
        inStock: true,
        stockQty: 20,
        price: 60,
        expiryDate: '2027-10-12',
        batchNo: 'SM-4400',
      },
      {
        drugId: 'azith-500',
        inStock: true,
        stockQty: 8,
        price: 240, // Overpriced above MRP 210!
        expiryDate: '2027-09-30',
        batchNo: 'SQ-5541',
      },
    ],
  },
];

export const SAMPLE_PRESCRIPTION_STANDARD: ExtractedMedicine[] = [
  {
    id: 'rx-1',
    drugId: 'napa-extra',
    name: 'Napa Extra 500mg',
    dosage: '1 + 1 + 1',
    timing: { en: 'After meals (Morning, Noon, Night)', bn: 'খাবারের পর (সকাল, দুপুর, রাত)' },
    days: 5,
    needsCheck: false,
  },
  {
    id: 'rx-2',
    drugId: 'sergel-20',
    name: 'Sergel 20mg',
    dosage: '1 + 0 + 1',
    timing: { en: '30 min before meals', bn: 'খাবারের ৩০ মিনিট আগে' },
    days: 14,
    needsCheck: true, // Demonstrates letting user verify uncertain handwriting
  },
  {
    id: 'rx-3',
    drugId: 'monas-10',
    name: 'Monas 10mg',
    dosage: '0 + 0 + 1',
    timing: { en: 'At night before sleep', bn: 'রাতে ঘুমানোর আগে' },
    days: 15,
    needsCheck: false,
  },
];

export const SAMPLE_PRESCRIPTION_PARTIAL: ExtractedMedicine[] = [
  {
    id: 'rx-p1',
    drugId: 'insulin-mixtard',
    name: 'Mixtard 30 HM Insulin',
    dosage: '12 IU + 0 + 8 IU',
    timing: { en: '30 min before breakfast & dinner', bn: 'সকাল ও রাতের খাবারের ৩০ মি. আগে' },
    days: 30,
    needsCheck: false,
  },
  {
    id: 'rx-p2',
    drugId: 'azith-500',
    name: 'Zimax 500mg',
    dosage: '1 + 0 + 0',
    timing: { en: 'Once daily after breakfast', bn: 'প্রতিদিন সকালে খাবারের পর ১টি' },
    days: 5,
    needsCheck: true,
  },
  {
    id: 'rx-p3',
    drugId: 'sergel-20',
    name: 'Sergel 20mg',
    dosage: '1 + 0 + 1',
    timing: { en: 'Before meals', bn: 'খাবারের আগে' },
    days: 14,
    needsCheck: false,
  },
];

export const INITIAL_REMINDERS: DoseReminder[] = [
  {
    id: 'rem-1',
    drugId: 'sergel-20',
    brand: 'Sergel 20',
    brandBn: 'সার্জেল ২০',
    dosage: '1 + 0 + 1',
    daysLeft: 9,
    totalDays: 14,
    instruction: { en: '30 min before meal', bn: 'খাবারের ৩০ মিনিট আগে' },
    subscribed: false,
    slots: [
      { id: 'morning', label: { en: 'Morning', bn: 'সকাল' }, time: '08:00 AM', taken: true },
      { id: 'night', label: { en: 'Night', bn: 'রাত' }, time: '08:30 PM', taken: false },
    ],
  },
  {
    id: 'rem-2',
    drugId: 'comet-500',
    brand: 'Comet 500',
    brandBn: 'কমেট ৫০০',
    dosage: '1 + 0 + 1',
    daysLeft: 21,
    totalDays: 30,
    instruction: { en: 'After meal', bn: 'খাবারের পর' },
    subscribed: true,
    slots: [
      { id: 'morning', label: { en: 'Morning', bn: 'সকাল' }, time: '09:00 AM', taken: true },
      { id: 'night', label: { en: 'Night', bn: 'রাত' }, time: '09:30 PM', taken: false },
    ],
  },
  {
    id: 'rem-3',
    drugId: 'osartil-50',
    brand: 'Osartil 50',
    brandBn: 'ওসার্টিল ৫০',
    dosage: '0 + 0 + 1',
    daysLeft: 18,
    totalDays: 30,
    instruction: { en: 'At night', bn: 'রাতে খাবারের পর' },
    subscribed: false,
    slots: [
      { id: 'night', label: { en: 'Night', bn: 'রাত' }, time: '10:00 PM', taken: false },
    ],
  },
];

export const INITIAL_SUBSCRIPTIONS: SubscriptionItem[] = [
  {
    id: 'sub-1',
    drugId: 'insulin-mixtard',
    brand: 'Mixtard 30 HM',
    brandBn: 'মিক্সটার্ড ৩০ ইনসুলিন',
    generic: 'Human Insulin 30/70',
    pharmacyName: { en: 'Bondhu Model Pharmacy', bn: 'বন্ধু মডেল ফার্মেসি' },
    mrpTotal: 1040,
    discountPercent: 8,
    monthlyPrice: 956,
    nextDeliveryDate: '2027-01-01',
    active: true,
    quantityPerMonth: 2,
  },
  {
    id: 'sub-2',
    drugId: 'comet-500',
    brand: 'Comet 500',
    brandBn: 'কমেট ৫০০',
    generic: 'Metformin 500mg',
    pharmacyName: { en: 'Bondhu Model Pharmacy', bn: 'বন্ধু মডেল ফার্মেসি' },
    mrpTotal: 240,
    discountPercent: 10,
    monthlyPrice: 216,
    nextDeliveryDate: '2027-01-01',
    active: true,
    quantityPerMonth: 6,
  },
];

/**
 * Shop Owner's per-batch inventory (shows 2 batches of the SAME drug!)
 * Dates calibrated relative to Dec 2026:
 * - Expired (Red): before Dec 2026
 * - Expiring soon (Orange): Jan–Mar 2027
 * - Good (Green): late 2027 / 2028
 */
export const INITIAL_SHOP_BATCHES: ShopBatch[] = [
  {
    batchId: 'b-1',
    drugId: 'sergel-20',
    batchNo: 'HC-4412',
    expiryDate: '2027-02-18', // Orange (expiring soon)
    quantity: 18,
    sellingPrice: 70,
    inDiscountCorner: true,
    discountPercent: 30,
  },
  {
    batchId: 'b-2',
    drugId: 'sergel-20',
    batchNo: 'HC-6901',
    expiryDate: '2028-06-15', // Green (same drug, newer batch!)
    quantity: 45,
    sellingPrice: 70,
  },
  {
    batchId: 'b-3',
    drugId: 'napa-extra',
    batchNo: 'BX-3109',
    expiryDate: '2026-11-10', // Red (EXPIRED — blocked from sale)
    quantity: 11,
    sellingPrice: 25,
  },
  {
    batchId: 'b-4',
    drugId: 'napa-extra',
    batchNo: 'BX-9041',
    expiryDate: '2028-04-15', // Green (same drug, newer batch!)
    quantity: 42,
    sellingPrice: 25,
  },
  {
    batchId: 'b-5',
    drugId: 'comet-500',
    batchNo: 'SQ-5190',
    expiryDate: '2027-02-05', // Orange (expiring soon)
    quantity: 30,
    sellingPrice: 40,
    inDiscountCorner: true,
    discountPercent: 30,
  },
  {
    batchId: 'b-6',
    drugId: 'osartil-50',
    batchNo: 'IN-2004',
    expiryDate: '2026-10-28', // Red (EXPIRED — blocked from sale)
    quantity: 6,
    sellingPrice: 80,
  },
  {
    batchId: 'b-7',
    drugId: 'insulin-mixtard',
    batchNo: 'NN-3029',
    expiryDate: '2027-08-20', // Green, LOW STOCK (4 left)
    quantity: 4,
    sellingPrice: 520,
  },
  {
    batchId: 'b-8',
    drugId: 'monas-10',
    batchNo: 'AC-7710',
    expiryDate: '2027-03-10', // Orange (not yet in discount corner!)
    quantity: 14,
    sellingPrice: 175,
    inDiscountCorner: false,
    discountPercent: 25,
  },
  {
    batchId: 'b-9',
    drugId: 'azith-500',
    batchNo: 'SQ-6201',
    expiryDate: '2027-10-10', // Green, LOW STOCK (2 left)
    quantity: 2,
    sellingPrice: 210,
  },
];

export const INITIAL_DEMAND_INSIGHTS: DemandInsight[] = [
  {
    id: 'dem-1',
    drugId: 'azith-500',
    areaSearches: 94,
    growthPercent: 68,
    reason: {
      en: 'Winter throat & chest infections rising in Dhanmondi this week',
      bn: 'এই সপ্তাহে ধানমন্ডিতে ঠান্ডা ও গলা ব্যথার রোগী বেড়েছে',
    },
    distributor: 'Square Pharmaceuticals',
    suggestedQty: 40,
  },
  {
    id: 'dem-2',
    drugId: 'insulin-mixtard',
    areaSearches: 76,
    growthPercent: 41,
    reason: {
      en: 'High repeat searches from monthly diabetes subscribers nearby',
      bn: 'আশপাশের ডায়াবেটিস রোগীদের মাসিক ইনসুলিনের চাহিদা বেশি',
    },
    distributor: 'Novo Nordisk Distributor (Dhaka)',
    suggestedQty: 25,
  },
  {
    id: 'dem-3',
    drugId: 'smc-ors',
    areaSearches: 112,
    growthPercent: 52,
    reason: {
      en: 'High local search volume for ORS & fever care packs',
      bn: 'এলাকায় ওরস্যালাইন ও জ্বরের ওষুধের খোঁজ অনেক বেড়েছে',
    },
    distributor: 'SMC Enterprise Dhaka Depot',
    suggestedQty: 60,
  },
];

export const INITIAL_SHOP_ORDERS: ShopOrder[] = [
  {
    id: 'ord-101',
    customerName: 'Salma Begum',
    type: 'reserve',
    pickupCode: 'PB-482',
    minutesLeft: 14,
    itemsSummary: { en: 'Sergel 20 (x2), Napa Extra (x1)', bn: 'সার্জেল ২০ (২টি), নাপা এক্সট্রা (১টি)' },
    totalAmount: 165,
    status: 'pending',
    timeAgo: { en: '6 min ago', bn: '৬ মিনিট আগে' },
  },
  {
    id: 'ord-102',
    customerName: 'Abdul Karim',
    type: 'delivery',
    itemsSummary: { en: 'Mixtard 30 Insulin (x1), Comet 500 (x2)', bn: 'মিক্সটার্ড ৩০ ইনসুলিন (১টি), কমেট ৫০০ (২টি)' },
    totalAmount: 600,
    status: 'ready',
    timeAgo: { en: '12 min ago', bn: '১২ মিনিট আগে' },
  },
];

export const VOICE_SAMPLE_QUERIES = [
  { labelBn: '“নাপা এক্সট্রা”', labelEn: '“Napa Extra”', query: 'নাপা' },
  { labelBn: '“গ্যাসের ওষুধ”', labelEn: '“Gastric medicine”', query: 'গ্যাস' },
  { labelBn: '“ইনসুলিন”', labelEn: '“Insulin”', query: 'ইনসুলিন' },
  { labelBn: '“প্রেসারের ওষুধ”', labelEn: '“Blood pressure”', query: 'প্রেসার' },
];

export const MEDICINE_CATEGORIES = [
  { id: 'fever', label: { en: 'Fever & Pain', bn: 'জ্বর ও ব্যথা' }, query: 'Napa', emoji: '🌡️', bg: 'bg-rose-50 border-rose-200' },
  { id: 'gastric', label: { en: 'Gastric', bn: 'গ্যাস্ট্রিক' }, query: 'Sergel', emoji: '💊', bg: 'bg-amber-50 border-amber-200' },
  { id: 'diabetes', label: { en: 'Diabetes', bn: 'ডায়াবেটিস' }, query: 'Insulin', emoji: '🩸', bg: 'bg-blue-50 border-blue-200' },
  { id: 'bp', label: { en: 'Pressure', bn: 'রক্তচাপ' }, query: 'Osartil', emoji: '❤️', bg: 'bg-teal-50 border-teal-200' },
  { id: 'allergy', label: { en: 'Allergy', bn: 'অ্যালার্জি' }, query: 'Monas', emoji: '🌬️', bg: 'bg-indigo-50 border-indigo-200' },
  { id: 'ors', label: { en: 'Saline', bn: 'স্যালাইন' }, query: 'ORSaline', emoji: '💧', bg: 'bg-cyan-50 border-cyan-200' },
];

export const INITIAL_RECENT_SEARCHES = ['Napa Extra', 'Sergel 20', 'Insulin', 'Bondhu Model Pharmacy'];

export const POPULAR_MEDICINE_CHIPS = [
  { en: 'Napa Extra', bn: 'নাপা এক্সট্রা', query: 'Napa Extra' },
  { en: 'Sergel 20', bn: 'সার্জেল ২০', query: 'Sergel 20' },
  { en: 'Mixtard Insulin', bn: 'ইনসুলিন', query: 'Mixtard' },
  { en: 'Monas 10', bn: 'মোনাস ১০', query: 'Monas 10' },
  { en: 'Comet 500', bn: 'কমেট ৫০০', query: 'Comet 500' },
  { en: 'Osartil 50', bn: 'ওসার্টিল ৫০', query: 'Osartil 50' },
  { en: 'Zimax 500', bn: 'জিম্যাক্স ৫০০', query: 'Zimax 500' },
  { en: 'SMC ORSaline', bn: 'ওরস্যালাইন', query: 'ORSaline' },
];

export const INITIAL_PATIENT_ORDERS: PatientOrderHistory[] = [
  {
    id: 'PB-9042',
    pharmacyId: 'ph-bondhu',
    pharmacyName: { en: 'Bondhu Model Pharmacy', bn: 'বন্ধু মডেল ফার্মেসি' },
    type: 'delivery',
    date: '02 Dec 2026',
    itemsSummary: { en: 'Sergel 20 (x2), Napa Extra (x1)', bn: 'সার্জেল ২০ (২টি), নাপা এক্সট্রা (১টি)' },
    totalAmount: 195,
    status: 'delivered',
    reviewed: true,
  },
  {
    id: 'PB-8810',
    pharmacyId: 'ph-lazz',
    pharmacyName: { en: 'Shifa Care Pharma', bn: 'শিফা কেয়ার ফার্মা' },
    type: 'reserve',
    date: '25 Nov 2026',
    itemsSummary: { en: 'Zimax 500 (x1), SMC ORSaline-N (x1)', bn: 'জিম্যাক্স ৫০০ (১টি), ওরস্যালাইন-এন (১টি)' },
    totalAmount: 270,
    status: 'picked_up',
    reviewed: true,
  },
];

export const INITIAL_PATIENT_REVIEWS: PatientReview[] = [
  {
    id: 'rev-1',
    pharmacyId: 'ph-bondhu',
    pharmacyName: { en: 'Bondhu Model Pharmacy', bn: 'বন্ধু মডেল ফার্মেসি' },
    rating: 5,
    comment: 'Exact MRP price, genuine medicine and very polite pharmacist.',
    date: '03 Dec 2026',
  },
  {
    id: 'rev-2',
    pharmacyId: 'ph-lazz',
    pharmacyName: { en: 'Shifa Care Pharma', bn: 'শিফা কেয়ার ফার্মা' },
    rating: 4,
    comment: '20-minute reserve was ready when I reached the counter.',
    date: '26 Nov 2026',
  },
];

export const INITIAL_SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    label: { en: 'Home', bn: 'বাসা' },
    addressLine: 'House 14, Road 16, Dhanmondi 27',
    area: 'Dhanmondi, Dhaka',
    note: 'Flat 3B, call before arrival',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: { en: 'Parents Home', bn: 'মা-বাবার বাসা' },
    addressLine: '22/A Lake Circus, Kalabagan',
    area: 'Kalabagan, Dhaka',
    note: 'Ground floor gate',
    isDefault: false,
  },
];

export const INITIAL_OWNER_ADDRESSES: SavedAddress[] = [
  {
    id: 'own-addr-1',
    label: { en: 'Main Pharmacy', bn: 'প্রধান ফার্মেসি' },
    addressLine: 'Shop 12, Ground Floor, Road 16, Dhanmondi 27',
    area: 'Dhanmondi 27, Dhaka',
    note: 'Open 24 Hours • Beside Rapa Plaza',
    isDefault: true,
  },
  {
    id: 'own-addr-2',
    label: { en: 'Branch 2 (Store)', bn: 'শাখা ২ (স্টোর)' },
    addressLine: '45 Satmasjid Road, Jigatola Bus Stand',
    area: 'Jigatola, Dhaka',
    note: '8:00 AM – 11:30 PM',
    isDefault: false,
  },
];
