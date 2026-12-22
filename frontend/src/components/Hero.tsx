import React from 'react';
import { 
  Search, Sparkles, ArrowRight, ShieldCheck, Heart, Star, 
  MapPin, MessageCircle, Clock, ChefHat, CheckCircle2, Store 
} from 'lucide-react';

interface HeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onSelectState: (state: string) => void;
  onNavigateExplore: () => void;
  onOpenAuth: () => void;
  onOpenLocationModal: () => void;
  onSelectProductByTitle?: (title: string) => void;
  isSellerLoggedIn?: boolean;
  onOpenSellerDashboard?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectState,
  onNavigateExplore,
  onOpenAuth,
  onOpenLocationModal,
  onSelectProductByTitle,
  isSellerLoggedIn,
  onOpenSellerDashboard,
}) => {
  const quickSearches = [
    { label: '🌴 Kerala snacks under 200', query: 'Kerala snacks under 200' },
    { label: '🌶️ Spicy pickle from Andhra', query: 'Homemade spicy pickle from Andhra' },
    { label: '🥗 Healthy veg in Bangalore', query: 'Healthy vegetarian snacks in Bangalore' },
    { label: '🍯 Sweets from Tamil Nadu', query: 'Traditional sweets from Tamil Nadu' },
    { label: '🌾 Amritsari Pinni under 500', query: 'Amritsari pinni under 500' },
    { label: '🫓 Gujarati Thepla', query: 'Gujarati thepla' },
  ];

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-cream-100/90 via-cream-50 to-cream-50 pt-8 pb-16 lg:pt-14 lg:pb-24 border-b border-cream-200">
      {/* Background Soft Artistic Glows */}
      <div className="absolute top-10 left-1/4 -ml-40 w-96 h-96 rounded-full bg-amber-100/40 blur-3xl pointer-events-none" />
      <div className="absolute top-20 right-10 w-[450px] h-[450px] rounded-full bg-terracotta-100/35 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-80 h-80 rounded-full bg-forest-100/30 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Editorial Content (7 Columns) */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-50 border border-forest-200 text-forest-800 text-xs font-bold tracking-wide shadow-xs">
              <span className="w-2 h-2 rounded-full bg-forest-700 animate-ping" />
              <span>India's Curated Homemade Food Marketplace</span>
              <span className="text-amberGold-600">✦</span>
            </div>

            {/* Headline */}
            <div className="space-y-2">
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-forest-950 tracking-tight leading-[1.12]">
                Good food. <br className="hidden sm:block" />
                <span className="font-editorial italic font-normal text-terracotta-600">Made with love.</span> <br />
                Found near and far.
              </h1>
              <p className="text-sm sm:text-base text-stone-700 max-w-xl font-normal leading-relaxed pt-2">
                Discover authentic regional delicacies prepared in small batches by passionate home cooks across India. 
                From sun-cured pickles in Kerala clay jars to vacuum-sealed theplas from Gujarat and winter sandesh from Bengal.
              </p>
            </div>

            {/* Interactive Natural-Language Search Box */}
            <div className="pt-2">
              <div className="p-2 sm:p-2.5 rounded-3xl bg-white border-2 border-cream-300 focus-within:border-forest-800 shadow-xl shadow-forest-950/5 transition-all">
                <div className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-terracotta-600 ml-2.5 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onSearchSubmit()}
                    placeholder="Ask naturally: 'pure veg thepla under 350' or 'banana chips from kerala'..."
                    className="w-full px-2 py-2 text-xs sm:text-sm text-forest-950 placeholder:text-stone-600 bg-transparent focus:outline-none"
                  />
                  <button
                    onClick={onSearchSubmit}
                    className="bg-forest-800 hover:bg-forest-900 text-cream-50 font-bold px-5 sm:px-6 py-3 rounded-2xl text-xs sm:text-sm transition-all shrink-0 shadow-sm flex items-center gap-1.5"
                  >
                    <span>Search</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Search Suggestions */}
              <div className="mt-3 flex items-center flex-wrap gap-1.5 text-[11px]">
                <span className="text-stone-700 font-bold uppercase tracking-wider text-[10px] mr-1">
                  Popular:
                </span>
                {quickSearches.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      onSearchChange(item.query);
                      setTimeout(() => onSearchSubmit(), 50);
                    }}
                    className="px-2.5 py-1 rounded-full bg-cream-100 hover:bg-cream-200 text-forest-950 font-semibold border border-cream-300 transition-all hover:scale-105"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dual CTAs & Location Quick Jump */}
            <div className="pt-4 flex flex-wrap items-center gap-3">
              <button
                onClick={onNavigateExplore}
                className="bg-terracotta-600 hover:bg-terracotta-700 text-white font-bold px-6 py-3.5 rounded-2xl text-xs sm:text-sm transition-all shadow-md hover:shadow-lg flex items-center gap-2"
              >
                <span>Explore All Delicacies</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={isSellerLoggedIn && onOpenSellerDashboard ? onOpenSellerDashboard : onOpenAuth}
                className="bg-white hover:bg-cream-100 text-forest-900 font-bold px-5 py-3.5 rounded-2xl text-xs sm:text-sm transition-all border-2 border-forest-800/20 hover:border-forest-800 shadow-xs flex items-center gap-2"
              >
                <Store className="w-4 h-4 text-forest-800" />
                <span>{isSellerLoggedIn ? 'My Seller Page' : 'Seller Page / Become a Cook'}</span>
              </button>

              <button
                onClick={onOpenLocationModal}
                className="text-xs text-stone-700 hover:text-forest-900 font-semibold flex items-center gap-1 underline underline-offset-4 decoration-cream-400 pl-2"
              >
                <MapPin className="w-3.5 h-3.5 text-terracotta-600" />
                <span>Browse by Location</span>
              </button>
            </div>

            {/* Trust Metrics Bar */}
            <div className="pt-6 grid grid-cols-3 gap-3 border-t border-cream-200/80 max-w-lg">
              <div>
                <span className="font-serif text-xl sm:text-2xl font-bold text-forest-950 block">8+</span>
                <span className="text-[11px] text-stone-700 font-medium">Indian States</span>
              </div>
              <div>
                <span className="font-serif text-xl sm:text-2xl font-bold text-forest-950 block">100%</span>
                <span className="text-[11px] text-stone-700 font-medium">Home Cooked</span>
              </div>
              <div>
                <span className="font-serif text-xl sm:text-2xl font-bold text-forest-950 block">FSSAI</span>
                <span className="text-[11px] text-stone-700 font-medium">Verified Records</span>
              </div>
            </div>
          </div>

          {/* Right Asymmetrical Collage & Floating Cards (5 Columns) */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Main Editorial Food Image Composition */}
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/5] bg-cream-200">
                <img
                  src="https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85"
                  alt="Authentic Homemade Indian Delicacy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-black/20" />

                {/* Bottom Story Tag inside Main Image */}
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-terracotta-600 text-white inline-block mb-1">
                    Verified Home Kitchens
                  </span>
                  <h3 className="font-serif text-lg font-bold leading-snug">
                    Authentic Regional Delicacies Crafted in Small Batches
                  </h3>
                  <p className="text-xs text-cream-200 flex items-center gap-1.5 mt-0.5">
                    <span>Aadhaar KYC</span> • <span>FSSAI Checked Kitchens</span>
                  </p>
                </div>
              </div>

              {/* Secondary Layered Food Composition (Top Left Offset) */}
              <div className="absolute -top-6 -left-6 w-36 h-36 rounded-2xl overflow-hidden shadow-xl border-3 border-white hidden sm:block z-20 hover:scale-105 transition-transform duration-300">
                <img
                  src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80"
                  alt="Sun-cured Regional Pickles"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Tertiary Layered Sweets Composition (Bottom Right Offset) */}
              <div className="absolute -bottom-8 -right-6 w-40 h-40 rounded-2xl overflow-hidden shadow-xl border-3 border-white hidden sm:block z-20 hover:scale-105 transition-transform duration-300">
                <img
                  src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=400&q=80"
                  alt="Homemade Regional Specialties"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating Card 1: Verified Kitchens Badge (Top Right) */}
              <div className="absolute -top-4 -right-4 sm:-right-8 z-30 animate-float-slow bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-cream-200 max-w-[220px]">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-xs text-forest-950 leading-tight">
                      Admin Approved Stores
                    </h4>
                    <p className="text-[10px] text-stone-700">FSSAI & Aadhaar Vetted</p>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 mt-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Trusted Onboarding</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Card 2: Direct WhatsApp Order Info (Bottom Left) */}
              <div className="absolute -bottom-6 -left-4 sm:-left-10 z-30 animate-float-reverse bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-cream-200 max-w-[230px]">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 flex items-center gap-1">
                    <MessageCircle className="w-3 h-3 fill-emerald-700 text-emerald-700" />
                    Direct Order
                  </span>
                </div>
                <p className="font-serif font-bold text-xs text-forest-950 line-clamp-1">
                  Order Directly From Home Chefs
                </p>
                <div className="flex items-center justify-between text-[10px] text-stone-700 mt-1">
                  <span className="flex items-center gap-0.5">
                    <Clock className="w-3 h-3 text-terracotta-600" />
                    Fresh batches
                  </span>
                  <span className="text-emerald-700 font-semibold">Pan-India Delivery</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
