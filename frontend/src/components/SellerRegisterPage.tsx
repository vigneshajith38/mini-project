import React, { useState } from 'react';
import {
  ChefHat, ShieldCheck, CheckCircle2, AlertTriangle, ArrowLeft,
  CreditCard, FileCheck2, MapPin, Phone, Mail, Lock, Sparkles, Loader2, Store, Upload, X
} from 'lucide-react';
import { registerSellerApi, verifySellerKycApi, uploadStoreLogoApi, uploadFssaiDocApi } from '../services/api';

interface SellerRegisterPageProps {
  onBackToHome: () => void;
  onOpenLogin: () => void;
  onOpenForgotPassword?: () => void;
  onRegisterSuccess: (user: any) => void;
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal'
];

export const SellerRegisterPage: React.FC<SellerRegisterPageProps> = ({
  onBackToHome,
  onOpenLogin,
  onOpenForgotPassword,
  onRegisterSuccess,
}) => {
  // Account details
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Store & location
  const [storeName, setStoreName] = useState('');
  const [tagline, setTagline] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [state, setState] = useState('Kerala');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [pincode, setPincode] = useState('');
  const [bio, setBio] = useState('');

  // KYC & FSSAI
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [fssaiNumber, setFssaiNumber] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [aadhaarCheck, setAadhaarCheck] = useState<{
    is_valid: boolean;
    masked_aadhaar?: string;
    message: string;
  } | null>(null);

  const [fssaiCheck, setFssaiCheck] = useState<{
    is_valid: boolean;
    licence_type?: string;
    state_name?: string;
    state_code?: string;
    issue_year?: string;
    holder_name?: string;
    kitchen_name?: string;
    already_registered?: boolean;
    holder_source?: string;
    summary?: string;
    message: string;
  } | null>(null);

  const [verifyingFssai, setVerifyingFssai] = useState(false);
  const [verifyingAadhaar, setVerifyingAadhaar] = useState(false);
  const [fssaiDocUrl, setFssaiDocUrl] = useState('');
  const [fssaiFallbackReason, setFssaiFallbackReason] = useState('');
  const [uploadingFssaiDoc, setUploadingFssaiDoc] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatAadhaarInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 12);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handleVerifyAadhaar = async (valToVerify?: string) => {
    const raw = (valToVerify ?? aadhaarNumber).replace(/\D/g, '');
    if (!raw) {
      setAadhaarCheck(null);
      return;
    }
    setVerifyingAadhaar(true);
    const res = await verifySellerKycApi({ aadhaar_number: raw });
    setVerifyingAadhaar(false);
    if (res?.aadhaar) {
      setAadhaarCheck(res.aadhaar);
    }
  };

  const handleVerifyFssai = async (valToVerify?: string, stateOverride?: string) => {
    const raw = (valToVerify ?? fssaiNumber).replace(/\D/g, '');
    if (!raw) {
      setFssaiCheck(null);
      return;
    }
    setVerifyingFssai(true);
    const res = await verifySellerKycApi({
      fssai_number: raw,
      full_name: fullName.trim() || undefined,
      state: stateOverride ?? state,
    });
    setVerifyingFssai(false);
    if (res?.fssai) {
      setFssaiCheck(res.fssai);
    }
  };

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploadingPhoto(true);
    try {
      const res = await uploadStoreLogoApi(file);
      setProfileImage(res.url);
    } catch (err: any) {
      setError(err.message || 'Could not upload store logo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleFssaiDocUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploadingFssaiDoc(true);
    try {
      const res = await uploadFssaiDocApi(file);
      setFssaiDocUrl(res.url);
    } catch (err: any) {
      setError(err.message || 'Could not upload FSSAI certificate.');
    } finally {
      setUploadingFssaiDoc(false);
    }
  };

  const submitRegistration = async (manualFallback: boolean) => {
    setError(null);

    const aadhaarDigits = aadhaarNumber.replace(/\D/g, '');
    const fssaiDigits = fssaiNumber.replace(/\D/g, '');

    if (aadhaarDigits.length !== 12) {
      setError('Please enter a valid 12-digit Aadhaar ID.');
      return;
    }
    if (fssaiDigits.length !== 14) {
      setError('Please enter a valid 14-digit FSSAI Licence / Registration number.');
      return;
    }
    if (!manualFallback && !fssaiCheck?.is_valid) {
      setError('Please finish automatic FSSAI verification before sending a store approval request to Admin (or use the Manual Admin FSSAI Review fallback if automatic verification failed).');
      return;
    }

    setSubmitting(true);
    try {
      const data = await registerSellerApi({
        email: email.trim(),
        password,
        full_name: fullName.trim(),
        phone: phone.trim(),
        store_name: storeName.trim(),
        whatsapp_number: (whatsappNumber || phone).trim(),
        state,
        district: (district || city).trim(),
        city: city.trim(),
        locality: locality.trim() || undefined,
        pincode: pincode.trim(),
        aadhaar_number: aadhaarDigits,
        fssai_number: fssaiDigits,
        manual_fssai_fallback: manualFallback,
        fssai_document_url: fssaiDocUrl || undefined,
        fssai_fallback_reason: manualFallback ? (fssaiFallbackReason.trim() || undefined) : undefined,
        profile_image: profileImage || undefined,
        tagline: tagline.trim() || undefined,
        bio: bio.trim() || undefined,
      });

      localStorage.setItem('yummora_token', data.access_token);
      localStorage.setItem('yummora_user', JSON.stringify(data.user));
      onRegisterSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'Could not complete seller registration.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitRegistration(false);
  };

  return (
    <div className="min-h-screen bg-cream-50 py-10 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="max-w-6xl mx-auto">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-bold text-forest-900 hover:text-terracotta-600 bg-white px-4 py-2.5 rounded-full border border-cream-300 shadow-xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Marketplace</span>
          </button>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={onOpenLogin}
              className="text-xs font-semibold text-forest-900 hover:text-terracotta-600 underline"
            >
              Already have a seller account? Sign In here
            </button>
            {onOpenForgotPassword && (
              <button
                onClick={onOpenForgotPassword}
                className="text-xs font-bold text-terracotta-700 hover:text-terracotta-800 underline"
              >
                Forgot Seller Password?
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Editorial Onboarding Guide */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-forest-950 text-cream-50 rounded-3xl p-7 shadow-xl border border-forest-900 relative overflow-hidden">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amberGold-500/20 text-amberGold-300 border border-amberGold-400/30 text-[11px] font-bold mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Home Chef Onboarding</span>
              </div>

              <h1 className="font-serif text-3xl font-bold leading-tight">
                Bring your kitchen’s heritage to all of India.
              </h1>
              <p className="text-xs text-cream-200/85 mt-3 leading-relaxed">
                Yummora partners with verified home cooks and traditional regional food artisans. Complete KYC & food safety verification below to launch your storefront.
              </p>

              <div className="mt-7 space-y-5">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center text-xs font-bold shrink-0">
                    1
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-cream-50">Kitchen & Aadhaar KYC</h4>
                    <p className="text-[11px] text-cream-300/80 mt-0.5">
                      Provide your 12-digit Aadhaar ID for identity validation (stored masked for privacy).
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center text-xs font-bold shrink-0">
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-cream-50">Automatic FSSAI Verification</h4>
                    <p className="text-[11px] text-cream-300/80 mt-0.5">
                      Your 14-digit FSSAI Registration / Licence number is automatically checked for valid structure, state code, and registration year.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-amberGold-500/20 border border-amberGold-400/40 text-amberGold-300 flex items-center justify-center text-xs font-bold shrink-0">
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-cream-50">Admin Approval & Launch</h4>
                    <p className="text-[11px] text-cream-300/80 mt-0.5">
                      Our operations team reviews your submission and approves your kitchen to go live across India.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-forest-950">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Need a sample format to test?</span>
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed">
                14-digit FSSAI codes use official state codes in digits 2–3 (e.g., <code className="bg-cream-100 px-1 rounded">21324000001234</code> for Kerala code <strong>13</strong>, <strong>12</strong> Karnataka, <strong>15</strong> Maharashtra, <strong>24</strong> Tamil Nadu, or <strong>00</strong> Central).
              </p>
            </div>
          </div>

          {/* Right Registration Form */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-md">
            <div className="flex items-center gap-3 pb-5 border-b border-cream-200 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-forest-800 text-cream-50 flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-amberGold-400" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-forest-950">Seller Onboarding Application</h2>
                <p className="text-xs text-stone-600">Sign up as a Yummora Home Chef & verify your credentials</p>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Section 1: Personal Credentials */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-forest-900 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-terracotta-600" />
                  1. Chef Account Credentials
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Lakshmi Nair"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="chef@kitchen.in"
                        className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="919876543210"
                        className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Kitchen & Location */}
              <div className="space-y-4 pt-4 border-t border-cream-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-forest-900 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-terracotta-600" />
                  2. Home Kitchen Storefront & Location
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                      Kitchen / Brand Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="e.g. Amma's Heritage Pickles"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                      WhatsApp Ordering Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="e.g. 919876543210"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                      State *
                    </label>
                    <select
                      value={state}
                      onChange={(e) => {
                        const nextState = e.target.value;
                        setState(nextState);
                        if (fssaiNumber.replace(/\D/g, '').length === 14) {
                          handleVerifyFssai(fssaiNumber, nextState);
                        }
                      }}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                      City / Town *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Kochi"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                      District *
                    </label>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Ernakulam"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                        Locality
                      </label>
                      <input
                        type="text"
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                        placeholder="e.g. Edappally"
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                        PIN Code *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                        placeholder="682001"
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                    Kitchen Story / Specialties (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell customers about your family recipes, cooking style, and regional specialties..."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20 focus:border-forest-800 resize-none"
                  />
                </div>

                {/* Optional Store / Kitchen Logo Upload */}
                <div className="p-4 rounded-2xl bg-cream-50/80 border border-cream-300 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-forest-800" />
                      Store / Kitchen Logo Picture (Optional)
                    </label>
                    <span className="text-[10px] text-stone-500">Shown on your storefront & cards</span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-cream-300 bg-white flex items-center justify-center shrink-0">
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt="Store logo preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Store className="w-6 h-6 text-stone-300" />
                      )}
                    </div>
                    <div className="flex-1 flex flex-wrap items-center gap-2.5 justify-center sm:justify-start">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-cream-100 border border-cream-300 text-xs font-bold text-forest-950 cursor-pointer shadow-xs transition">
                        {uploadingPhoto ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Uploading logo...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5 text-forest-800" />
                            <span>{profileImage ? 'Change Logo' : 'Upload Logo Pic (Optional)'}</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                        />
                      </label>
                      {profileImage && (
                        <button
                          type="button"
                          onClick={() => setProfileImage('')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold transition"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Aadhaar & FSSAI Automatic Verification */}
              <div className="space-y-4 pt-4 border-t border-cream-200">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-forest-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    3. Aadhaar KYC & Automatic FSSAI Verification *
                  </h3>
                  <span className="text-[11px] font-medium text-stone-500">
                    Required for Admin Approval
                  </span>
                </div>

                {/* Aadhaar Input */}
                <div className="p-4 rounded-2xl bg-cream-50 border border-cream-300 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-forest-800" />
                      Aadhaar ID Number (12 Digits) *
                    </label>
                    <span className="text-[10px] text-stone-500">Stored masked (XXXX-XXXX-1234)</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={aadhaarNumber}
                      onChange={(e) => {
                        const formatted = formatAadhaarInput(e.target.value);
                        setAadhaarNumber(formatted);
                        const raw = formatted.replace(/\D/g, '');
                        if (raw.length === 12) {
                          handleVerifyAadhaar(raw);
                        } else {
                          setAadhaarCheck(null);
                        }
                      }}
                      placeholder="2345 6789 0123"
                      className="flex-1 px-3.5 py-2.5 text-xs font-mono tracking-wider rounded-xl border border-cream-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800/20"
                    />
                    <button
                      type="button"
                      onClick={() => handleVerifyAadhaar()}
                      disabled={verifyingAadhaar}
                      className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-900 text-white text-xs font-semibold transition shrink-0"
                    >
                      {verifyingAadhaar ? 'Checking...' : 'Check Aadhaar'}
                    </button>
                  </div>
                  {aadhaarCheck && (
                    <div className={`text-xs flex items-center gap-1.5 font-medium ${
                      aadhaarCheck.is_valid ? 'text-emerald-700' : 'text-rose-700'
                    }`}>
                      {aadhaarCheck.is_valid ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                      <span>{aadhaarCheck.message}</span>
                    </div>
                  )}
                </div>

                {/* FSSAI Input with Auto-Verify */}
                <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-[11px] font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                      <FileCheck2 className="w-4 h-4 text-emerald-700" />
                      FSSAI Licence / Registration Number (14 Digits) *
                    </label>
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Automatic Structure & State Check
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      maxLength={14}
                      value={fssaiNumber}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 14);
                        setFssaiNumber(digits);
                        if (digits.length === 14) {
                          handleVerifyFssai(digits);
                        } else {
                          setFssaiCheck(null);
                        }
                      }}
                      placeholder="e.g. 21324000001234"
                      className="flex-1 px-3.5 py-2.5 text-xs font-mono tracking-wider rounded-xl border border-emerald-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    />
                    <button
                      type="button"
                      onClick={() => handleVerifyFssai()}
                      disabled={verifyingFssai}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shrink-0 flex items-center gap-1.5"
                    >
                      {verifyingFssai ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                      <span>Verify FSSAI</span>
                    </button>
                  </div>

                  {fssaiCheck && (
                    <div className={`p-3 rounded-xl border text-xs space-y-2 ${
                      fssaiCheck.is_valid
                        ? 'bg-emerald-100/70 border-emerald-300 text-emerald-950'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}>
                      <div className="flex items-center gap-1.5 font-bold">
                        {fssaiCheck.is_valid ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                            <span>FSSAI Auto-Verified!</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>Automatic FSSAI Verification Did Not Pass</span>
                          </>
                        )}
                      </div>
                      <p className="text-[11px] leading-relaxed">{fssaiCheck.message}</p>

                      {!fssaiCheck.is_valid && !fssaiCheck.already_registered && (
                        <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2.5">
                          <div className="text-[11px] font-bold">
                            Automatic FSSAI check didn&apos;t work out? Request Admin Manual FSSAI Verification
                          </div>
                          <p className="text-[11px] text-amber-900/90 leading-relaxed">
                            Without finishing FSSAI verification, your store cannot be sent to the Store Approval queue. If you hold a valid licence that failed auto-check (for example, interstate renewal or older series), attach your certificate below so Admin can verify your FSSAI manually first.
                          </p>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-[11px] font-bold cursor-pointer">
                              {uploadingFssaiDoc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                              <span>{fssaiDocUrl ? 'Change FSSAI Certificate' : 'Attach FSSAI Certificate (JPG/PNG/PDF)'}</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,.pdf"
                                className="hidden"
                                onChange={(e) => handleFssaiDocUpload(e.target.files?.[0])}
                              />
                            </label>
                            {fssaiDocUrl && (
                              <span className="text-[11px] font-semibold text-emerald-800">
                                ✓ Certificate attached
                              </span>
                            )}
                          </div>
                          <input
                            type="text"
                            value={fssaiFallbackReason}
                            onChange={(e) => setFssaiFallbackReason(e.target.value)}
                            placeholder="Optional note for Admin (e.g. renewal application or state code transfer)"
                            className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-[11px] text-stone-800"
                          />
                          <button
                            type="button"
                            disabled={submitting || uploadingFssaiDoc}
                            onClick={() => submitRegistration(true)}
                            className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition disabled:opacity-50"
                          >
                            {submitting ? 'Submitting...' : 'Submit for Admin Manual FSSAI Verification'}
                          </button>
                        </div>
                      )}

                      {fssaiCheck.is_valid && (
                        <div className="space-y-1.5 pt-1">
                          {(fssaiCheck.holder_name || fullName.trim()) && (
                            <div className="p-2 rounded-lg bg-white border border-emerald-200 flex items-center justify-between flex-wrap gap-1">
                              <div>
                                <span className="text-[10px] uppercase tracking-wider text-stone-500 font-bold block">
                                  {fssaiCheck.holder_source || 'Registered Licence Holder'}
                                </span>
                                <span className="text-xs font-bold text-forest-950">
                                  {fssaiCheck.holder_name || fullName.trim()}
                                  {fssaiCheck.kitchen_name ? ` — ${fssaiCheck.kitchen_name}` : ''}
                                </span>
                              </div>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                Identity Matched
                              </span>
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
                            <span className="px-2 py-0.5 rounded bg-white border border-emerald-200">
                              {fssaiCheck.licence_type}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-white border border-emerald-200">
                              State: {fssaiCheck.state_name} ({fssaiCheck.state_code})
                            </span>
                            <span className="px-2 py-0.5 rounded bg-white border border-emerald-200">
                              Issued: {fssaiCheck.issue_year}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-[11px] text-stone-500">
                  {fssaiCheck?.is_valid
                    ? 'FSSAI verified! Submit below to send your storefront request to Yummora Admin.'
                    : 'Enter all 14 digits to auto-verify FSSAI. Without completed FSSAI verification, Admin will not receive a store approval request.'}
                </p>
                <button
                  type="submit"
                  disabled={submitting || verifyingFssai || !fssaiCheck?.is_valid}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-50 font-bold text-sm shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying &amp; Submitting...</span>
                    </>
                  ) : (
                    <>
                      <ChefHat className="w-4 h-4 text-amberGold-400" />
                      <span>Submit Seller Application</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
