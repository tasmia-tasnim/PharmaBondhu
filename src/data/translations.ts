import { Language } from '../types';

export const UI_TEXT = {
  appName: { en: 'PharmaBondhu', bn: 'ফার্মাবন্ধু' },
  tagline: { en: 'Your pharmacy friend', bn: 'আপনার ফার্মেসি বন্ধু' },

  // Connectivity
  offlineBanner: {
    en: 'Offline mode • Showing cached pharmacies & medicines',
    bn: 'অফলাইন মোড • সংরক্ষিত ফার্মেসি ও ওষুধ দেখানো হচ্ছে',
  },
  onlineLabel: { en: 'Online', bn: 'অনলাইন' },
  offlineLabel: { en: 'Offline', bn: 'অফলাইন' },

  // Roles
  patientRole: { en: 'Patient', bn: 'রোগী' },
  ownerRole: { en: 'Shop Owner', bn: 'দোকানদার' },
  patientDesc: {
    en: 'Scan prescriptions, compare prices, order or reserve',
    bn: 'প্রেসক্রিপশন স্ক্যান, দাম যাচাই, অর্ডার বা রিজার্ভ করুন',
  },
  ownerDesc: {
    en: 'Track batch expiry, low stock & area demand',
    bn: 'ব্যাচ মেয়াদ, কম স্টক ও এলাকার চাহিদা পরিচালনা করুন',
  },

  // Auth
  loginTitle: { en: 'Sign in to PharmaBondhu', bn: 'ফার্মাবন্ধুতে লগইন করুন' },
  registerTitle: { en: 'Create your account', bn: 'নতুন অ্যাকাউন্ট তৈরি করুন' },
  loginTab: { en: 'Log In', bn: 'লগইন' },
  registerTab: { en: 'Register', bn: 'নিবন্ধন' },
  chooseRole: { en: 'I am a', bn: 'আমি একজন' },
  fullName: { en: 'Full Name', bn: 'পূর্ণ নাম' },
  fullNamePlaceholder: { en: 'e.g. Rahim Uddin', bn: 'যেমন: রহিম উদ্দিন' },
  phoneLabel: { en: 'Mobile Number', bn: 'মোবাইল নম্বর' },
  phonePlaceholder: { en: '017XXXXXXXX', bn: '017XXXXXXXX' },
  passwordLabel: { en: 'Password', bn: 'পাসওয়ার্ড' },
  passwordPlaceholder: { en: 'Enter password', bn: 'পাসওয়ার্ড লিখুন' },
  confirmPasswordLabel: { en: 'Confirm Password', bn: 'পাসওয়ার্ড নিশ্চিত করুন' },
  areaLabel: { en: 'Area / Neighborhood', bn: 'এলাকা' },
  areaPlaceholder: { en: 'e.g. Dhanmondi, Dhaka', bn: 'যেমন: ধানমন্ডি, ঢাকা' },
  shopNameLabel: { en: 'Pharmacy / Shop Name', bn: 'ফার্মেসির নাম' },
  shopNamePlaceholder: { en: 'e.g. Bondhu Model Pharmacy', bn: 'যেমন: বন্ধু মডেল ফার্মেসি' },
  licenseLabel: { en: 'Drug License No. (DGDA)', bn: 'ড্রাগ লাইসেন্স নম্বর' },
  licensePlaceholder: { en: 'e.g. DC-44821', bn: 'যেমন: DC-44821' },
  loginBtn: { en: 'Log In', bn: 'লগইন করুন' },
  registerBtn: { en: 'Create Account', bn: 'অ্যাকাউন্ট তৈরি করুন' },
  quickDemoTitle: { en: 'Try a demo account (1 tap)', bn: 'ডেমো অ্যাকাউন্ট দিয়ে দেখুন (১ ট্যাপ)' },
  demoPatientBtn: { en: 'Demo Patient (Rahim)', bn: 'ডেমো রোগী (রহিম)' },
  demoOwnerBtn: { en: 'Demo Shop Owner (Kamal)', bn: 'ডেমো দোকানদার (কামাল)' },
  showPassword: { en: 'Show password', bn: 'পাসওয়ার্ড দেখান' },
  hidePassword: { en: 'Hide password', bn: 'পাসওয়ার্ড লুকান' },
  logout: { en: 'Log Out', bn: 'লগ আউট' },

  // Safety & Trust Badges (never color alone!)
  safetyNote: {
    en: 'Confirm with your pharmacist or doctor before changing brand or dose.',
    bn: 'ওষুধের ব্র্যান্ড বা মাত্রা পরিবর্তনের আগে আপনার ফার্মাসিস্ট বা ডাক্তারের সাথে নিশ্চিত করুন।',
  },
  verifiedDrugSource: {
    en: 'Verified BD Drug Database (DGDA)',
    bn: 'যাচাইকৃত বাংলাদেশ ওষুধ ডেটাবেস (DGDA)',
  },
  verifiedPharmacy: { en: 'Verified Pharmacy', bn: 'যাচাইকৃত ফার্মেসি' },
  aboveMrp: { en: 'Above MRP', bn: 'সর্বোচ্চ মূল্যের বেশি' },
  fairPrice: { en: 'Fair MRP', bn: 'ন্যায্য মূল্য' },
  expiringSoon: { en: 'Expiring soon', bn: 'শীঘ্রই মেয়াদ শেষ' },
  expiredBlocked: { en: 'Expired — Cannot Sell', bn: 'মেয়াদোত্তীর্ণ — বিক্রি নিষেধ' },
  safeBatch: { en: 'Good Expiry', bn: 'নিরাপদ মেয়াদ' },
  outOfStock: { en: 'Out of Stock', bn: 'স্টক নেই' },
  inStock: { en: 'In Stock', bn: 'স্টকে আছে' },

  // Patient Navigation
  navHome: { en: 'Home', bn: 'হোম' },
  navPharmacies: { en: 'Pharmacy', bn: 'ফার্মেসি' },
  navSearch: { en: 'Search', bn: 'খুঁজুন' },
  navCart: { en: 'Cart', bn: 'কার্ট' },
  navAccount: { en: 'Account', bn: 'অ্যাকাউন্ট' },
  navReminders: { en: 'Reminders', bn: 'রিমাইন্ডার' },
  navOffers: { en: 'Discounts', bn: 'ডিসকাউন্ট' },
  navSubs: { en: 'Subscriptions', bn: 'সাবস্ক্রিপশন' },

  // Patient Home
  greeting: { en: 'Assalamu Alaikum', bn: 'আসসালামু আলাইকুম' },
  scanHeroTitle: { en: 'Scan Your Prescription', bn: 'প্রেসক্রিপশন স্ক্যান করুন' },
  scanHeroSub: {
    en: 'Take a photo to read medicines, compare BD prices & find nearby verified shops',
    bn: 'ছবি তুলে ওষুধের নাম, বাংলাদেশের দাম ও কাছের যাচাইকৃত ফার্মেসি খুঁজুন',
  },
  scanPrimaryBtn: { en: 'Scan Prescription', bn: 'প্রেসক্রিপশন স্ক্যান করুন' },
  typeMedicineBtn: { en: 'Or type medicine name', bn: 'অথবা ওষুধের নাম লিখুন' },
  searchPlaceholder: {
    en: 'Search medicine (e.g. Napa, Sergel)...',
    bn: 'ওষুধ খুঁজুন (যেমন: নাপা, সার্জেল)...',
  },
  voiceSearchBtn: { en: 'Bangla Voice', bn: 'বাংলায় বলুন' },
  listeningNow: { en: 'Listening... speak medicine name', bn: 'শুনছি... ওষুধের নাম বলুন' },

  // Prescription Scan Flow
  stepCapture: { en: 'Snap or upload prescription', bn: 'প্রেসক্রিপশনের ছবি তুলুন বা আপলোড করুন' },
  takePhotoBtn: { en: 'Snap Sample Prescription', bn: 'নমুনা প্রেসক্রিপশন স্ক্যান করুন' },
  snapPartialSampleBtn: {
    en: 'Try Rare Medicine Sample (Split Order)',
    bn: 'বিরল ওষুধের নমুনা দেখুন (আংশিক স্টক)',
  },
  uploadPhotoBtn: { en: 'Upload from Phone', bn: 'ফোন থেকে ছবি নিন' },
  readingTitle: { en: 'Reading prescription…', bn: 'প্রেসক্রিপশন পড়া হচ্ছে…' },
  readingSub: {
    en: 'Matching handwritten names with verified BD Drug Database',
    bn: 'হাতের লেখা যাচাইকৃত ওষুধ ডেটাবেসের সাথে মিলানো হচ্ছে',
  },
  confirmListTitle: { en: 'Check & Fix Detected Medicines', bn: 'শনাক্ত করা ওষুধ যাচাই ও সংশোধন করুন' },
  confirmListHint: {
    en: 'Handwriting can be misread. Tap any medicine to edit name or days.',
    bn: 'হাতের লেখা কখনো ভুল হতে পারে। প্রয়োজনে নাম বা দিন সংখ্যা পরিবর্তন করুন।',
  },
  checkSpellingTag: { en: 'Check spelling', bn: 'বানান যাচাই করুন' },
  findPharmaciesBtn: { en: 'Find Nearest Verified Pharmacies', bn: 'কাছের যাচাইকৃত ফার্মেসি খুঁজুন' },
  addToRemindersBtn: { en: 'Save as Dose Reminders', bn: 'ডোজ রিমাইন্ডারে সেভ করুন' },
  daysLabel: { en: 'days', bn: 'দিন' },
  bdPriceRange: { en: 'BD Price Range', bn: 'বাংলাদেশে মূল্য পরিসর' },
  alternativesLabel: { en: 'Same Generic Alternatives', bn: 'একই জেনেরিকের বিকল্প ওষুধ' },

  // Partial / Empty Pharmacy Match
  noSinglePharmacyTitle: {
    en: 'No single pharmacy has all items in stock',
    bn: 'একটি ফার্মেসিতে সব ওষুধ স্টকে নেই',
  },
  noSinglePharmacyDesc: {
    en: 'You can split your order across 2 nearby verified pharmacies or pick the closest match.',
    bn: 'আপনি কাছের ২টি যাচাইকৃত ফার্মেসি থেকে ভাগ করে নিতে পারেন অথবা সবচেয়ে কাছের ফার্মেসি বেছে নিন।',
  },
  splitOrderBtn: { en: 'Split Order Across 2 Shops', bn: '২টি ফার্মেসিতে ভাগ করে অর্ডার' },
  showClosestMatchBtn: { en: 'Show Closest Match', bn: 'সবচেয়ে কাছের মিল দেখুন' },

  // Cart / Checkout / Delivery & 20-min Reserve
  cartTitle: { en: 'Your Medicine Bag', bn: 'আপনার ওষুধের ব্যাগ' },
  chooseFulfillment: { en: 'How would you like to get it?', bn: 'কীভাবে নিতে চান?' },
  homeDelivery: { en: 'Home Delivery', bn: 'হোম ডেলিভারি' },
  homeDeliverySub: { en: 'Rider delivers in 25–35 min • ৳30', bn: 'রাইডার ২৫–৩৫ মিনিটে পৌঁছে দেবে • ৳৩০' },
  reserve20: { en: 'Reserve for 20 Mins', bn: '২০ মিনিটের জন্য রিজার্ভ' },
  reserve20Sub: { en: 'Free pickup hold • Pay at shop', bn: 'বিনা খরচে ধরে রাখুন • দোকানে পরিশোধ' },
  confirmOrderBtn: { en: 'Confirm Home Delivery', bn: 'হোম ডেলিভারি নিশ্চিত করুন' },
  confirmReserveBtn: { en: 'Reserve Now (20:00 Hold)', bn: 'এখনই রিজার্ভ করুন (২০ মিনিট)' },
  reserveTimerTitle: { en: 'Medicine Reserved — Pick Up Soon', bn: 'ওষুধ রিজার্ভ করা হয়েছে — দ্রুত সংগ্রহ করুন' },
  pickupCodeLabel: { en: 'Pickup Code', bn: 'পিকআপ কোড' },
  fiveMinWarning: {
    en: 'Reminder: Less than 5 minutes left on your reservation!',
    bn: 'সতর্কতা: আপনার রিজার্ভেশনের ৫ মিনিটেরও কম সময় বাকি!',
  },

  // Shop Owner Navigation
  ownerNavToday: { en: 'Today', bn: 'আজ' },
  ownerNavInventory: { en: 'Stock', bn: 'স্টক' },
  ownerNavInsights: { en: 'Demand', bn: 'চাহিদা' },
  ownerNavTools: { en: 'Restock', bn: 'রিস্টক' },
  ownerNavAccount: { en: 'Account', bn: 'অ্যাকাউন্ট' },

  // Shop Owner Dashboard
  ownerActionTitle: { en: 'Needs Your Action Today', bn: 'আজ যা করা জরুরি' },
  fastAddStockBtn: { en: 'Fast Add Stock (Scan)', bn: 'দ্রুত স্টক যোগ করুন (স্ক্যান)' },
  todaySales: { en: "Today's Sales", bn: 'আজকের বিক্রি' },
  activeOrders: { en: 'Orders & Reserves', bn: 'অর্ডার ও রিজার্ভ' },
  listInDiscount: { en: 'List in Discount Corner', bn: 'ডিসকাউন্ট কর্নারে দিন' },
  listedDiscount: { en: 'In Discount Corner', bn: 'ডিসকাউন্টে আছে' },
  quarantineBtn: { en: 'Remove Expired Batch', bn: 'মেয়াদোত্তীর্ণ ব্যাচ সরান' },
  oneTapRestock: { en: '1-Tap Restock Order', bn: '১-ট্যাপ রিস্টক অর্ডার' },
  restockSent: { en: 'Restock Sent', bn: 'অর্ডার পাঠানো হয়েছে' },
} as const;

export function t(key: keyof typeof UI_TEXT, lang: Language): string {
  return UI_TEXT[key][lang];
}
