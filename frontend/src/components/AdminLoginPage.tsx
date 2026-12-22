import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, AlertTriangle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '../services/api';

interface AdminLoginPageProps {
  onBackToHome: () => void;
  onLoginSuccess: (user: any) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onBackToHome, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || 'Authentication failed');
      }

      if (data.user.role !== 'admin') {
        throw new Error('Access denied: this account does not possess administrator credentials.');
      }

      localStorage.setItem('yummora_token', data.access_token);
      localStorage.setItem('yummora_user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'Network error connecting to operations backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-900/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-amber-900/10 rounded-full blur-3xl pointer-events-none" />

      {/* Back button */}
      <button
        onClick={onBackToHome}
        className="absolute top-6 left-6 text-stone-400 hover:text-white flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl bg-stone-900/80 border border-stone-800 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Marketplace
      </button>

      <div className="w-full max-w-md bg-stone-900/90 border border-stone-800 rounded-3xl p-8 shadow-2xl backdrop-blur-md relative z-10 animate-fade-in">
        <div className="flex flex-col items-center text-center space-y-2 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-emerald-700/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold shadow-inner">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="font-serif text-2xl font-bold text-white tracking-tight">Yummora</span>
            <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Admin Ops
            </span>
          </div>
          <p className="text-xs text-stone-400 max-w-xs">
            Restricted operations portal for marketplace approval, FSSAI verification & moderation
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200 flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yummora.in"
                className="w-full bg-stone-950 border border-stone-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-1.5">
              Secure Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-stone-950 border border-stone-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-lg shadow-emerald-950/40 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Authenticating...' : (
              <>
                <ShieldCheck className="w-4 h-4" />
                Sign In to Operations Portal
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-4 border-t border-stone-800 text-center text-[11px] text-stone-500">
          Authorized personnel only. All access attempts and moderation actions are logged to the audit ledger.
        </div>
      </div>
    </div>
  );
};
