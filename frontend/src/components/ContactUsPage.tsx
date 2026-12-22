import React, { useState } from 'react';
import {
  ArrowLeft, PhoneCall, MessageCircle, Mail, MapPin, Clock,
  Send, CheckCircle2, AlertTriangle, Loader2, ShieldCheck
} from 'lucide-react';
import { submitContactMessageApi } from '../services/api';

interface ContactUsPageProps {
  onBackToHome: () => void;
  onOpenAboutUs: () => void;
}

const HELPLINE_NUMBER = '9113584170';

export const ContactUsPage: React.FC<ContactUsPageProps> = ({
  onBackToHome,
  onOpenAboutUs,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Customer Support');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ reference_code: string; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessInfo(null);
    setSubmitting(true);
    try {
      const res = await submitContactMessageApi({ name, email, phone, topic, message });
      setSuccessInfo({ reference_code: res.reference_code, message: res.message });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'Could not send your message. Please call or WhatsApp +91 9113584170.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 py-10 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-bold text-forest-900 hover:text-terracotta-600 bg-white px-4 py-2.5 rounded-full border border-cream-300 shadow-xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Marketplace</span>
          </button>

          <button
            onClick={onOpenAboutUs}
            className="text-xs font-bold text-forest-900 hover:text-terracotta-600 underline"
          >
            Read About Yummora
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Support Details Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-forest-950 text-cream-50 rounded-3xl p-7 shadow-xl border border-forest-900 space-y-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amberGold-400">
                  Yummora Support &amp; Artisan Desk
                </span>
                <h1 className="font-serif text-3xl font-bold mt-1">Contact Us</h1>
                <p className="text-xs text-cream-200/85 mt-2 leading-relaxed">
                  Questions about ordering homemade delicacies, seller onboarding, Aadhaar/FSSAI verification,
                  or food safety? Reach our team directly.
                </p>
              </div>

              {/* Helpline Number Highlight */}
              <div className="p-4 rounded-2xl bg-forest-900 border border-forest-700 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amberGold-500/20 text-amberGold-300 flex items-center justify-center shrink-0">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-cream-300 block font-bold">
                      Official Helpline &amp; WhatsApp
                    </span>
                    <a
                      href={`tel:+91${HELPLINE_NUMBER}`}
                      className="text-xl font-mono font-bold text-white hover:text-amberGold-300 transition"
                    >
                      +91 {HELPLINE_NUMBER}
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`tel:+91${HELPLINE_NUMBER}`}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white text-forest-950 hover:bg-cream-100 text-xs font-bold transition"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call {HELPLINE_NUMBER}</span>
                  </a>
                  <a
                    href={`https://wa.me/91${HELPLINE_NUMBER}?text=${encodeURIComponent('Hello Yummora Support Team! I have an inquiry.')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Us</span>
                  </a>
                </div>
              </div>

              <div className="space-y-3 text-xs text-cream-200">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-amberGold-400 shrink-0" />
                  <span>support@yummora.in</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-amberGold-400 shrink-0" />
                  <span>Monday – Saturday, 9:00 AM to 8:00 PM IST</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-amberGold-400 shrink-0" />
                  <span>Nationwide Home-Kitchen Marketplace, India</span>
                </div>
              </div>

              <div className="pt-4 border-t border-forest-800 text-[11px] text-cream-300 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Home cooks needing help with FSSAI fallback certificates or password resets can call or WhatsApp +91 {HELPLINE_NUMBER}.
                </span>
              </div>
            </div>
          </div>

          {/* Right Contact Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-lg space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-bold text-forest-950">Send Us a Message</h2>
              <p className="text-xs text-stone-600 mt-1">
                Submit your question or feedback below and receive an instant reference ticket ID.
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successInfo && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Inquiry Received — Ref #{successInfo.reference_code}</span>
                </div>
                <p className="text-[11px]">{successInfo.message}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Menon"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9113584170"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                    Topic
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20"
                  >
                    <option value="Customer Support">Customer Order &amp; Discovery Support</option>
                    <option value="Seller Onboarding">Seller Onboarding &amp; Storefront Help</option>
                    <option value="FSSAI Verification">FSSAI / Aadhaar Verification Inquiry</option>
                    <option value="Food Safety & Quality">Food Safety &amp; Quality Report</option>
                    <option value="Partnerships">Community &amp; Bulk Gifting</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-cream-300 bg-cream-50/70 focus:outline-none focus:ring-2 focus:ring-forest-800/20"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs sm:text-sm font-bold shadow-md transition inline-flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
