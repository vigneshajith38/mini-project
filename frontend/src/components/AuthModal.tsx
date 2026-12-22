import React, { useState, useEffect } from 'react';
import { X, ChefHat, KeyRound, CheckCircle2, ArrowLeft } from 'lucide-react';
import { API_BASE_URL, forgotPasswordApi, resetPasswordApi } from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: any) => void;
  onOpenAdminLogin?: () => void;
  onOpenSellerRegister?: () => void;
  initialMode?: 'login' | 'register' | 'forgot';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  onOpenAdminLogin,
  onOpenSellerRegister,
  initialMode = 'login',
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(initialMode);
  const [role, setRole] = useState<'customer' | 'seller'>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeState, setStoreState] = useState('Kerala');
  const [storeCity, setStoreCity] = useState('');
  const [fssaiNumber, setFssaiNumber] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [issuedCodeHint, setIssuedCodeHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setSuccessMsg('');
      setIssuedCodeHint(null);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const isRegister = mode === 'register';

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await forgotPasswordApi({ email: email.trim(), phone: phone.trim() });
      setIssuedCodeHint(res.reset_code || null);
      setSuccessMsg(res.message);
      setMode('reset');
    } catch (err: any) {
      setError(err.message || 'Could not verify your email and registered phone.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await resetPasswordApi({
        email: email.trim(),
        reset_code: resetCode.trim(),
        new_password: newPassword,
      });
      setSuccessMsg(res.message);
      setIssuedCodeHint(null);
      setResetCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPassword('');
      setMode('login');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let endpoint = `${API_BASE_URL}/auth/login`;
      let payload: any = { email, password };

      if (isRegister) {
        if (role === 'seller') {
          endpoint = `${API_BASE_URL}/auth/seller-register`;
          payload = {
            email,
            password,
            full_name: fullName,
            phone: phone || '919876543210',
            store_name: storeName || `${fullName}'s Kitchen`,
            whatsapp_number: phone || '919876543210',
            state: storeState || 'Kerala',
            district: storeCity || 'Kochi',
            city: storeCity || 'Kochi',
            pincode: '682001',
            fssai_number: fssaiNumber || undefined,
          };
        } else {
          endpoint = `${API_BASE_URL}/auth/register`;
          payload = { email, password, full_name: fullName, phone, role: 'customer' };
        }
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const errorMsg = data.message || data.detail || (data.errors ? data.errors.join(', ') : 'Authentication failed');
        throw new Error(errorMsg);
      }

      localStorage.setItem('yummora_token', data.access_token);
      localStorage.setItem('yummora_user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-cream-200">
        <div className="flex items-center justify-between pb-4 border-b border-cream-200">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-forest-800 text-cream-50 flex items-center justify-center text-xl">
              🍛
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-forest-950">
                {mode === 'forgot' || mode === 'reset'
                  ? 'Reset Account Password'
                  : isRegister
                  ? 'Join Yummora'
                  : 'Welcome to Yummora'}
              </h3>
              <p className="text-xs text-stone-700">
                {mode === 'forgot'
                  ? 'Verify your registered email & mobile/WhatsApp'
                  : mode === 'reset'
                  ? 'Enter your 6-digit code & new password'
                  : isRegister
                  ? 'Create an account to explore & order'
                  : 'Log in to your customer or seller account'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-cream-100 text-stone-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="my-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="my-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{successMsg}</span>
            </div>
            {issuedCodeHint && (
              <div className="p-2 rounded-lg bg-white border border-emerald-200 text-[11px] font-mono text-forest-950">
                Verification Code: <strong>{issuedCodeHint}</strong>
              </div>
            )}
          </div>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgotSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                Registered Account / Seller Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="chef@yourkitchen.in"
                className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                Registered Phone / WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit registered mobile or WhatsApp"
                className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-forest-800 hover:bg-forest-900 text-cream-50 font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition-all shadow-md disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify & Get Reset Code'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className="w-full text-xs font-semibold text-stone-600 hover:text-forest-900 flex items-center justify-center gap-1 pt-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleResetSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                6-Digit Verification Code *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 482910"
                className="w-full px-3 py-2 text-xs font-mono tracking-widest rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                New Password (min 6 characters) *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-forest-800 hover:bg-forest-900 text-cream-50 font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition-all shadow-md disabled:opacity-50"
            >
              {loading ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>
        )}

        {(mode === 'login' || mode === 'register') && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {isRegister && (
            <>
              {/* Role Toggle */}
              <div className="flex gap-2 p-1 rounded-xl bg-cream-100 border border-cream-300">
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${role === 'customer' ? 'bg-white shadow text-forest-950' : 'text-stone-700'
                    }`}
                >
                  Food Lover
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenSellerRegister) {
                      onClose();
                      onOpenSellerRegister();
                    } else {
                      setRole('seller');
                    }
                  }}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${role === 'seller' ? 'bg-forest-800 text-white shadow' : 'text-stone-700'
                    }`}
                >
                  Home Chef / Artisan
                </button>
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                  WhatsApp Contact Number
                </label>
                <input
                  type="tel"
                  required={role === 'seller'}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 919876543210"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
                />
              </div>

              {role === 'seller' && (
                <>
                  <div>
                    <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                      Store / Kitchen Brand Name
                    </label>
                    <input
                      type="text"
                      required
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="e.g. Grandma's Secret Pickles & Podis"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        required
                        value={storeState}
                        onChange={(e) => setStoreState(e.target.value)}
                        placeholder="e.g. Kerala"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                        City / Town
                      </label>
                      <input
                        type="text"
                        required
                        value={storeCity}
                        onChange={(e) => setStoreCity(e.target.value)}
                        placeholder="e.g. Kochi"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                      FSSAI Registration / Application No. (Optional)
                    </label>
                    <input
                      type="text"
                      value={fssaiNumber}
                      onChange={(e) => setFssaiNumber(e.target.value)}
                      placeholder="e.g. 21423000000001"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
                    />
                  </div>
                </>
              )}
            </>
          )}

          <div>
            <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                Password
              </label>
              {!isRegister && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setSuccessMsg('');
                  }}
                  className="text-[11px] font-bold text-terracotta-700 hover:text-terracotta-800 hover:underline flex items-center gap-1"
                >
                  <KeyRound className="w-3 h-3" />
                  <span>Forgot Seller / Account Password?</span>
                </button>
              )}
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:outline-none focus:ring-1 focus:ring-forest-800"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-forest-800 hover:bg-forest-900 text-cream-50 font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition-all shadow-md disabled:opacity-50"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>
        )}

        <div className="mt-4 pt-3 border-t border-cream-200 text-center space-y-2">
          <button
            type="button"
            onClick={() => {
              setMode(isRegister ? 'login' : 'register');
              setError('');
              setSuccessMsg('');
            }}
            className="text-xs text-forest-900 font-semibold hover:text-terracotta-600 underline block mx-auto"
          >
            {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Register now"}
          </button>

          {onOpenSellerRegister && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSellerRegister();
              }}
              className="w-full py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-forest-950 text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <ChefHat className="w-3.5 h-3.5 text-terracotta-600" />
              <span>Sign Up as a Seller (Aadhaar & FSSAI Onboarding)</span>
            </button>
          )}

          {onOpenAdminLogin && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdminLogin();
              }}
              className="text-[11px] text-stone-500 hover:text-amber-800 flex items-center justify-center gap-1 mx-auto font-mono"
            >
              🔒 Looking for Administrator Operations Portal?
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
