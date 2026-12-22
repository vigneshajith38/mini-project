import React from 'react';
import {
  ArrowLeft, ShieldCheck, ChefHat, HeartHandshake, Sparkles,
  MapPin, MessageCircle, Award, CheckCircle2, PhoneCall, Store
} from 'lucide-react';

interface AboutUsPageProps {
  onBackToHome: () => void;
  onNavigateExplore: () => void;
  onOpenSellerPage: () => void;
  onOpenContactUs: () => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = ({
  onBackToHome,
  onNavigateExplore,
  onOpenSellerPage,
  onOpenContactUs,
}) => {
  return (
    <div className="min-h-screen bg-cream-50 py-10 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Back Nav */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-bold text-forest-900 hover:text-terracotta-600 bg-white px-4 py-2.5 rounded-full border border-cream-300 shadow-xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Marketplace</span>
          </button>

          <button
            onClick={onOpenContactUs}
            className="inline-flex items-center gap-2 text-xs font-bold text-cream-50 bg-forest-800 hover:bg-forest-900 px-4 py-2.5 rounded-full shadow-sm transition"
          >
            <PhoneCall className="w-3.5 h-3.5 text-amberGold-400" />
            <span>Contact Us</span>
          </button>
        </div>

        {/* Hero Editorial Card */}
        <div className="bg-forest-950 text-cream-50 rounded-3xl p-8 sm:p-12 shadow-xl border border-forest-900 relative overflow-hidden">
          <div className="max-w-3xl space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amberGold-500/20 text-amberGold-300 border border-amberGold-400/30 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>About Yummora — Homemade Happiness, Delivered.</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
              Connecting India with authentic home kitchens, heritage recipes &amp; honest ingredients.
            </h1>

            <p className="text-sm sm:text-base text-cream-200/90 leading-relaxed">
              Across every Indian state, families preserve timeless culinary traditions—sun-cured clay-jar pickles,
              cold-pressed snacks, slow-simmered pure ghee mithai, stone-ground podis, and festive delicacies.
              Yummora gives passionate home cooks a trusted national storefront while letting food lovers connect
              and order directly with zero middleman markups.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={onNavigateExplore}
                className="px-6 py-3 rounded-2xl bg-terracotta-600 hover:bg-terracotta-700 text-white text-xs sm:text-sm font-bold shadow-md transition"
              >
                Explore Homemade Food
              </button>
              <button
                onClick={onOpenSellerPage}
                className="px-6 py-3 rounded-2xl bg-white hover:bg-cream-100 text-forest-950 text-xs sm:text-sm font-bold shadow-sm transition inline-flex items-center gap-2"
              >
                <Store className="w-4 h-4 text-forest-800" />
                <span>Open Seller Page</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3 Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-7 border border-cream-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-forest-950">Verified Home Kitchens</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Every seller submits masked 12-digit Aadhaar KYC and undergoes 14-digit FoSCoS FSSAI licence validation
              before their storefront enters Yummora Admin approval. Unverified kitchens never appear publicly.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-cream-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-forest-950">Direct WhatsApp Ordering</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Speak straight to the cook who prepares your batch. Customize spice levels, Jain options, or gift wrapping,
              and coordinate Apartment &amp; Hostel Group Orders to split Pan-India delivery costs.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-cream-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-terracotta-50 border border-terracotta-200 flex items-center justify-center text-terracotta-700">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-forest-950">Taste of Home &amp; Clean Labels</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Every listing discloses ingredients, allergens, prep time, shelf life, clean-cooking tags like
              Cold-Pressed Oil or Zero Preservatives, and Behind-the-Kitchen hygiene walkthroughs.
            </p>
          </div>
        </div>

        {/* How Trust & Quality Work */}
        <div className="bg-white rounded-3xl p-8 border border-cream-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest-800">
            <Award className="w-4 h-4 text-terracotta-600" />
            <span>Our Commitment</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
            How Yummora Keeps Homemade Food Trustworthy
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-700">
            {[
              'Mandatory 14-digit FSSAI check (with manual Admin certificate review fallback when needed).',
              'Masked 12-digit Aadhaar identity KYC stored securely for seller accountability.',
              'Zero fabricated reviews or verification stamps—only Admin-approved listings go live.',
              'Built-in customer safety reporting directly on every product and kitchen storefront.',
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-cream-50 border border-cream-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Support Strip */}
        <div className="bg-cream-100 rounded-3xl p-7 border border-cream-300 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-forest-800 text-cream-50 flex items-center justify-center shrink-0">
              <ChefHat className="w-5 h-5 text-amberGold-400" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-base text-forest-950">Need help or want to onboard your kitchen?</h4>
              <p className="text-xs text-stone-600 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-terracotta-600" />
                <span>Serving home kitchens across India • Helpline: +91 9113584170</span>
              </p>
            </div>
          </div>
          <button
            onClick={onOpenContactUs}
            className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-bold transition shrink-0"
          >
            Go to Contact Us
          </button>
        </div>
      </div>
    </div>
  );
};
