import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  User,
  Store,
  Phone,
  Lock,
  MapPin,
  FileBadge2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Language, UserAccount, UserRole } from '../types';
import { t } from '../data/translations';

interface AuthScreenProps {
  lang: Language;
  users: UserAccount[];
  onLoginSuccess: (user: UserAccount) => void;
  onRegisterSuccess: (newUser: UserAccount) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  lang,
  users,
  onLoginSuccess,
  onRegisterSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('patient');

  // Form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [area, setArea] = useState('');
  const [shopName, setShopName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');

  // Password visibility toggles (Eye icons)
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isOwner = role === 'owner';

  const resetMessages = () => {
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const cleanPhone = phone.trim();
    const cleanPass = password.trim();

    if (!cleanPhone || cleanPhone.length < 6) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে সঠিক মোবাইল নম্বর লিখুন।'
          : 'Please enter a valid mobile number.'
      );
      return;
    }

    if (!cleanPass || cleanPass.length < 4) {
      setError(
        lang === 'bn'
          ? 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।'
          : 'Password must be at least 4 characters.'
      );
      return;
    }

    if (mode === 'login') {
      const found = users.find(
        (u) => u.phone === cleanPhone && u.password === cleanPass && u.role === role
      );

      if (!found) {
        // Helpful hint if user exists under the OTHER role
        const otherRoleUser = users.find(
          (u) => u.phone === cleanPhone && u.password === cleanPass && u.role !== role
        );
        if (otherRoleUser) {
          setError(
            lang === 'bn'
              ? `এই অ্যাকাউন্টটি "${otherRoleUser.role === 'owner' ? 'দোকানদার' : 'রোগী'}" হিসেবে নিবন্ধিত। উপরে ভূমিকা পরিবর্তন করুন।`
              : `This account is registered as a ${otherRoleUser.role === 'owner' ? 'Shop Owner' : 'Patient'}. Please switch role above.`
          );
          return;
        }
        setError(
          lang === 'bn'
            ? 'মোবাইল নম্বর বা পাসওয়ার্ড মেলেনি। আবার চেষ্টা করুন অথবা নিবন্ধন করুন।'
            : 'Phone number or password did not match. Try again or register.'
        );
        return;
      }

      onLoginSuccess(found);
      return;
    }

    // Registration validation
    if (!name.trim()) {
      setError(
        lang === 'bn' ? 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।' : 'Please enter your full name.'
      );
      return;
    }

    if (cleanPass !== confirmPassword.trim()) {
      setError(
        lang === 'bn'
          ? 'দুটি পাসওয়ার্ড মেলেনি। আবার পরীক্ষা করুন।'
          : 'Passwords do not match. Please check again.'
      );
      return;
    }

    if (role === 'owner' && !shopName.trim()) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার ফার্মেসির নাম লিখুন।'
          : 'Please enter your pharmacy / shop name.'
      );
      return;
    }

    const exists = users.some((u) => u.phone === cleanPhone && u.role === role);
    if (exists) {
      setError(
        lang === 'bn'
          ? 'এই মোবাইল নম্বর দিয়ে আগেই অ্যাকাউন্ট তৈরি করা আছে। লগইন করুন।'
          : 'An account with this mobile number already exists. Please log in.'
      );
      return;
    }

    const newUser: UserAccount = {
      id: `${role}-${Date.now()}`,
      role,
      name: name.trim(),
      phone: cleanPhone,
      password: cleanPass,
      area: area.trim() || (lang === 'bn' ? 'ধানমন্ডি, ঢাকা' : 'Dhanmondi, Dhaka'),
      ...(role === 'owner'
        ? {
            shopName: shopName.trim(),
            licenseNo: licenseNo.trim() || 'DGDA-PENDING',
          }
        : {}),
    };

    setSuccessMsg(
      lang === 'bn'
        ? 'অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে! প্রবেশ করা হচ্ছে...'
        : 'Account created successfully! Signing you in...'
    );
    onRegisterSuccess(newUser);
  };

  const handleQuickDemo = (demoRole: UserRole) => {
    const demoUser = users.find((u) => u.role === demoRole);
    if (demoUser) {
      onLoginSuccess(demoUser);
    }
  };

  return (
    <div className="px-4 py-5 pb-10 space-y-5">
      {/* Welcome Hero */}
      <div className="text-center space-y-1.5">
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          {mode === 'login' ? t('loginTitle', lang) : t('registerTitle', lang)}
        </h2>
        <p className="text-base text-slate-600">
          {lang === 'bn'
            ? 'একই অ্যাপে রোগী ও ফার্মেসি মালিকের সহজ সেবা'
            : 'Simple, trustworthy pharmacy care for patients & shop owners'}
        </p>
      </div>

      {/* Role Selector Cards (Big clear tap targets, distinct feel) */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-slate-700 px-1">{t('chooseRole', lang)}</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setRole('patient');
              resetMessages();
            }}
            className={`min-h-[96px] p-3.5 rounded-2xl border-2 text-left transition flex flex-col justify-between ${
              role === 'patient'
                ? 'bg-teal-50 border-teal-700 shadow-sm'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  role === 'patient'
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <User className="w-5 h-5" />
              </div>
              {role === 'patient' && (
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
              )}
            </div>
            <div className="mt-2">
              <p className="text-base font-bold text-slate-900">{t('patientRole', lang)}</p>
              <p className="text-xs text-slate-600 leading-snug mt-0.5">
                {lang === 'bn' ? 'ওষুধ খুঁজুন ও অর্ডার করুন' : 'Scan Rx & order meds'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('owner');
              resetMessages();
            }}
            className={`min-h-[96px] p-3.5 rounded-2xl border-2 text-left transition flex flex-col justify-between ${
              role === 'owner'
                ? 'bg-blue-50 border-[#1E3A5F] shadow-sm'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  role === 'owner'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Store className="w-5 h-5" />
              </div>
              {role === 'owner' && (
                <CheckCircle2 className="w-5 h-5 text-[#1E3A5F] shrink-0" />
              )}
            </div>
            <div className="mt-2">
              <p className="text-base font-bold text-slate-900">{t('ownerRole', lang)}</p>
              <p className="text-xs text-slate-600 leading-snug mt-0.5">
                {lang === 'bn' ? 'স্টক ও মেয়াদ পরিচালনা' : 'Manage stock & expiry'}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Main Card with Mode Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
        {/* Login / Register Segmented Control */}
        <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              resetMessages();
            }}
            className={`min-h-[44px] rounded-lg text-base font-bold transition ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('loginTab', lang)}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              resetMessages();
            }}
            className={`min-h-[44px] rounded-lg text-base font-bold transition ${
              mode === 'register'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('registerTab', lang)}
          </button>
        </div>

        {/* Error / Success Messages */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm font-medium"
          >
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  {t('fullName', lang)}
                </label>
                <div className="relative">
                  <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('fullNamePlaceholder', lang)}
                    className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 bg-slate-50/50 text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                  />
                </div>
              </div>

              {isOwner && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      {t('shopNameLabel', lang)}
                    </label>
                    <div className="relative">
                      <Store className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        placeholder={t('shopNamePlaceholder', lang)}
                        className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 bg-slate-50/50 text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      {t('licenseLabel', lang)}
                    </label>
                    <div className="relative">
                      <FileBadge2 className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={licenseNo}
                        onChange={(e) => setLicenseNo(e.target.value)}
                        placeholder={t('licensePlaceholder', lang)}
                        className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 bg-slate-50/50 text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  {t('areaLabel', lang)}
                </label>
                <div className="relative">
                  <MapPin className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder={t('areaPlaceholder', lang)}
                    className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 bg-slate-50/50 text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                  />
                </div>
              </div>
            </>
          )}

          {/* Mobile Number */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              {t('phoneLabel', lang)}
            </label>
            <div className="relative">
              <Phone className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('phonePlaceholder', lang)}
                className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 bg-slate-50/50 text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>
          </div>

          {/* Password with Eye Icon Toggle */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              {t('passwordLabel', lang)}
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('passwordPlaceholder', lang)}
                className="w-full min-h-[48px] pl-11 pr-12 rounded-xl border border-slate-300 bg-slate-50/50 text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t('hidePassword', lang) : t('showPassword', lang)}
                title={showPassword ? t('hidePassword', lang) : t('showPassword', lang)}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 active:scale-95 transition"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password with Eye Icon Toggle (Register only) */}
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                {t('confirmPasswordLabel', lang)}
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t('passwordPlaceholder', lang)}
                  className="w-full min-h-[48px] pl-11 pr-12 rounded-xl border border-slate-300 bg-slate-50/50 text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? t('hidePassword', lang) : t('showPassword', lang)
                  }
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 active:scale-95 transition"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* One Clear Primary Action Button */}
          <button
            type="submit"
            className={`w-full min-h-[52px] rounded-xl text-base font-bold text-white flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition ${
              isOwner
                ? 'bg-[#1E3A5F] hover:bg-[#172A45]'
                : 'bg-[#0F766E] hover:bg-[#115E59]'
            }`}
          >
            <span>{mode === 'login' ? t('loginBtn', lang) : t('registerBtn', lang)}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Quick 1-Tap Demo Accounts + Registered Accounts Info */}
      <div className="bg-white/80 rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
          <Sparkles className="w-4 h-4 text-teal-700" />
          <span>{t('quickDemoTitle', lang)}</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={() => handleQuickDemo('patient')}
            className="min-h-[48px] px-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-950 font-semibold text-sm flex items-center justify-between hover:bg-teal-100/70 transition"
          >
            <span className="flex items-center gap-2">
              <User className="w-4 h-4 text-teal-700" />
              {t('demoPatientBtn', lang)}
            </span>
            <span className="text-xs font-mono text-teal-800">01711000111 / 123456</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('owner')}
            className="min-h-[48px] px-4 rounded-xl bg-blue-50 border border-blue-200 text-slate-900 font-semibold text-sm flex items-center justify-between hover:bg-blue-100/70 transition"
          >
            <span className="flex items-center gap-2">
              <Store className="w-4 h-4 text-[#1E3A5F]" />
              {t('demoOwnerBtn', lang)}
            </span>
            <span className="text-xs font-mono text-[#1E3A5F]">01811000222 / 123456</span>
          </button>
        </div>
        <p className="text-xs text-slate-500 text-center">
          {lang === 'bn'
            ? `মোট নিবন্ধিত অ্যাকাউন্ট: ${users.length} জন (নতুন অ্যাকাউন্ট নিবন্ধন করে লগইন করতে পারবেন)`
            : `Registered accounts in app memory: ${users.length} (register a new account to test dynamic login)`}
        </p>
      </div>
    </div>
  );
};
