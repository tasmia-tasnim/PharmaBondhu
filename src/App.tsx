import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CartItem,
  DemandInsight,
  DoseReminder,
  Language,
  PatientOrderHistory,
  PatientReview,
  Pharmacy,
  SavedAddress,
  ShopBatch,
  ShopOrder,
  SubscriptionItem,
  UserAccount,
} from './types';
import {
  DRUG_DATABASE,
  INITIAL_DEMAND_INSIGHTS,
  INITIAL_OWNER_ADDRESSES,
  INITIAL_PATIENT_ORDERS,
  INITIAL_PATIENT_REVIEWS,
  INITIAL_PHARMACIES,
  INITIAL_REMINDERS,
  INITIAL_SAVED_ADDRESSES,
  INITIAL_SHOP_BATCHES,
  INITIAL_SHOP_ORDERS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_USERS,
} from './data/mockData';
import { getExpiryStatus } from './utils/helpers';
import { AppHeader } from './components/AppHeader';
import { AuthScreen } from './components/AuthScreen';
import { PatientApp } from './components/patient/PatientApp';
import { ShopOwnerApp } from './components/owner/ShopOwnerApp';

const USERS_STORAGE_KEY = 'pharmabondhu_users_v1';

function loadInitialUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return INITIAL_USERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // fallback to dummy list
  }
  return INITIAL_USERS;
}

export function App() {
  const [lang, setLang] = useState<Language>('bn');
  const [users, setUsers] = useState<UserAccount[]>(loadInitialUsers);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [toast, setToast] = useState<string | null>(null);

  // Patient shared state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [reminders, setReminders] = useState<DoseReminder[]>(INITIAL_REMINDERS);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>(INITIAL_SUBSCRIPTIONS);
  const [orderHistory, setOrderHistory] = useState<PatientOrderHistory[]>(INITIAL_PATIENT_ORDERS);
  const [reviews, setReviews] = useState<PatientReview[]>(INITIAL_PATIENT_REVIEWS);
  const [addresses, setAddresses] = useState<SavedAddress[]>(INITIAL_SAVED_ADDRESSES);

  // Shop Owner shared state
  const [shopBatches, setShopBatches] = useState<ShopBatch[]>(INITIAL_SHOP_BATCHES);
  const [demandInsights, setDemandInsights] = useState<DemandInsight[]>(INITIAL_DEMAND_INSIGHTS);
  const [shopOrders, setShopOrders] = useState<ShopOrder[]>(INITIAL_SHOP_ORDERS);
  const [ownerAddresses, setOwnerAddresses] = useState<SavedAddress[]>(INITIAL_OWNER_ADDRESSES);

  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // ignore storage quota errors
    }
  }, [users]);

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Live-sync Shop Owner's batch changes into Bondhu Model Pharmacy's patient-facing inventory
  const syncedPharmacies: Pharmacy[] = useMemo(() => {
    return INITIAL_PHARMACIES.map((ph) => {
      if (ph.id !== 'ph-bondhu') return ph;
      const updatedInv = ph.inventory.map((item) => {
        const matchingBatches = shopBatches.filter(
          (b) =>
            b.drugId === item.drugId &&
            !b.quarantined &&
            getExpiryStatus(b.expiryDate) !== 'expired'
        );
        if (matchingBatches.length === 0) return item;

        const discountBatch = matchingBatches.find((b) => b.inDiscountCorner);
        const totalQty = matchingBatches.reduce((sum, b) => sum + b.quantity, 0);
        const drug = DRUG_DATABASE.find((d) => d.id === item.drugId);
        const mrp = drug?.mrp ?? item.price;

        if (discountBatch) {
          const pct = discountBatch.discountPercent ?? 30;
          return {
            ...item,
            inStock: totalQty > 0,
            stockQty: totalQty,
            expiryDate: discountBatch.expiryDate,
            batchNo: discountBatch.batchNo,
            isNearExpiry: true,
            discountPrice: Math.round(mrp * (1 - pct / 100)),
          };
        }

        const freshest = [...matchingBatches].sort((a, b) =>
          b.expiryDate.localeCompare(a.expiryDate)
        )[0];

        return {
          ...item,
          inStock: totalQty > 0,
          stockQty: totalQty,
          expiryDate: freshest.expiryDate,
          batchNo: freshest.batchNo,
          isNearExpiry: getExpiryStatus(freshest.expiryDate) === 'expiring_soon',
        };
      });

      return { ...ph, inventory: updatedInv };
    });
  }, [shopBatches]);

  const handleRegisterSuccess = (newUser: UserAccount) => {
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    showToast(
      lang === 'bn'
        ? `স্বাগতম, ${newUser.name}! আপনার অ্যাকাউন্ট তৈরি হয়েছে।`
        : `Welcome, ${newUser.name}! Account created.`
    );
  };

  const handleLoginSuccess = (foundUser: UserAccount) => {
    setCurrentUser(foundUser);
    showToast(
      lang === 'bn' ? `স্বাগতম, ${foundUser.name}!` : `Welcome back, ${foundUser.name}!`
    );
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToast(lang === 'bn' ? 'সফলভাবে লগ আউট হয়েছে।' : 'Logged out safely.');
  };

  const activeAddressArea =
    currentUser?.role === 'owner'
      ? (ownerAddresses.find((a) => a.isDefault) ?? ownerAddresses[0])?.area
      : (addresses.find((a) => a.isDefault) ?? addresses[0])?.area;

  return (
    <div className="min-h-dvh w-full bg-[#DCE6E3] sm:py-4 flex justify-center items-start">
      <div
        className={`w-full max-w-[430px] min-h-dvh sm:min-h-[844px] sm:rounded-[32px] sm:border sm:border-slate-300/80 sm:shadow-2xl overflow-x-clip relative flex flex-col ${
          currentUser?.role === 'owner' ? 'bg-[#F5F7FA]' : 'bg-[#F6F9F8]'
        }`}
      >
        <AppHeader
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
          isOffline={isOffline}
          onToggleOffline={() => setIsOffline((prev) => !prev)}
          user={currentUser}
          subtitle={activeAddressArea}
        />

        <div className="flex-1">
          {!currentUser ? (
            <AuthScreen
              lang={lang}
              users={users}
              onLoginSuccess={handleLoginSuccess}
              onRegisterSuccess={handleRegisterSuccess}
            />
          ) : currentUser.role === 'patient' ? (
            <PatientApp
              lang={lang}
              user={currentUser}
              pharmacies={syncedPharmacies}
              cart={cart}
              setCart={setCart}
              reminders={reminders}
              setReminders={setReminders}
              subscriptions={subscriptions}
              setSubscriptions={setSubscriptions}
              orderHistory={orderHistory}
              setOrderHistory={setOrderHistory}
              reviews={reviews}
              setReviews={setReviews}
              addresses={addresses}
              setAddresses={setAddresses}
              onLogout={handleLogout}
              onShowToast={showToast}
            />
          ) : (
            <ShopOwnerApp
              lang={lang}
              user={currentUser}
              batches={shopBatches}
              setBatches={setShopBatches}
              insights={demandInsights}
              setInsights={setDemandInsights}
              orders={shopOrders}
              setOrders={setShopOrders}
              addresses={ownerAddresses}
              setAddresses={setOwnerAddresses}
              onLogout={handleLogout}
              onShowToast={showToast}
            />
          )}
        </div>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-[396px] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl text-sm font-bold text-center border border-slate-700"
          >
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
