import React from 'react';
import { Heart, ShieldCheck, MapPin, Sparkles, MessageCircle } from 'lucide-react';

interface FooterProps {
  onOpenAdminLogin?: () => void;
  onOpenAboutUs?: () => void;
  onOpenContactUs?: () => void;
  onOpenSellerPage?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenAdminLogin,
  onOpenAboutUs,
  onOpenContactUs,
  onOpenSellerPage,
}) => {
  return (
    <footer className="bg-forest-950 text-cream-100 pt-16 pb-12 border-t border-forest-900 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-forest-900">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-terracotta-600 text-white flex items-center justify-center text-xl shadow-md">
                🍛
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-cream-50">
                Yummora
              </span>
            </div>
            <p className="text-xs text-cream-300 leading-relaxed font-light">
              India's artisanal marketplace celebrating grandmother recipes, sun-dried regional delicacies, and micro home kitchens.
            </p>
            <div className="pt-2 text-xs text-amberGold-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Homemade Happiness, Delivered.</span>
            </div>
          </div>

          {/* Regional Cuisines Spotlight */}
          <div>
            <h4 className="font-serif font-bold text-sm text-cream-50 mb-4 tracking-wide">
              Heritage Regional Cuisines
            </h4>
            <ul className="space-y-2 text-xs text-cream-300">
              <li className="hover:text-amberGold-400 cursor-pointer transition-colors">Kerala Malabar & Syrian Breads</li>
              <li className="hover:text-amberGold-400 cursor-pointer transition-colors">Madurai & Chettinad Spiced Podis</li>
              <li className="hover:text-amberGold-400 cursor-pointer transition-colors">Kolhapuri Fiery Thecha & Puran Poli</li>
              <li className="hover:text-amberGold-400 cursor-pointer transition-colors">Surati Khakhra & Vacuum Thepla</li>
              <li className="hover:text-amberGold-400 cursor-pointer transition-colors">Amritsari Urad Wadiyan & Pinni</li>
              <li className="hover:text-amberGold-400 cursor-pointer transition-colors">Kolkata Nolen Gur Heritage Sweets</li>
            </ul>
          </div>

          {/* Trust, Food Safety & FSSAI */}
          <div>
            <h4 className="font-serif font-bold text-sm text-cream-50 mb-4 tracking-wide flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Trust & Food Safety</span>
            </h4>
            <p className="text-xs text-cream-300 leading-relaxed mb-3">
              We require verified FSSAI registration numbers for all commercial home food artisans. Listings undergo strict kitchen hygiene disclosures.
            </p>
            <div className="p-3 rounded-xl bg-forest-900 border border-forest-800 text-[11px] text-cream-200">
              <span className="font-semibold text-emerald-400 block mb-0.5">Zero Falsification Rule:</span>
              No seller receives an official verified stamp unless documentation is strictly validated by Yummora safety ops.
            </div>
          </div>

          {/* Support & Connect */}
          <div>
            <h4 className="font-serif font-bold text-sm text-cream-50 mb-4 tracking-wide">
              Artisan Support Desk
            </h4>
            <p className="text-xs text-cream-300 leading-relaxed mb-3">
              Are you a home cook or traditional regional maker? Start your online culinary storefront or reach our helpline at{' '}
              <a href="tel:+919113584170" className="text-amberGold-300 font-bold hover:underline">
                +91 9113584170
              </a>.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://wa.me/919113584170?text=Hello%20Yummora%20Team!%20I%20am%20interested%20in%20onboarding%20my%20home%20kitchen."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp 9113584170</span>
              </a>
              {onOpenContactUs && (
                <button
                  onClick={onOpenContactUs}
                  className="inline-flex items-center gap-1.5 bg-forest-900 hover:bg-forest-800 text-cream-100 border border-forest-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-all"
                >
                  <span>Contact Page</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-cream-400 gap-4">
          <p>© 2026 Yummora Technologies India. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            {onOpenAboutUs && (
              <button onClick={onOpenAboutUs} className="hover:text-cream-100 cursor-pointer">
                About Us
              </button>
            )}
            {onOpenContactUs && (
              <button onClick={onOpenContactUs} className="hover:text-cream-100 cursor-pointer">
                Contact Us (+91 9113584170)
              </button>
            )}
            {onOpenSellerPage && (
              <button onClick={onOpenSellerPage} className="hover:text-cream-100 cursor-pointer">
                Seller Portal
              </button>
            )}
            <span className="hover:text-cream-100 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-cream-100 cursor-pointer">Terms of Service</span>
            <span className="hover:text-cream-100 cursor-pointer">FSSAI Compliance Guide</span>
            {onOpenAdminLogin && (
              <button
                onClick={onOpenAdminLogin}
                className="text-stone-500 hover:text-amber-400 font-mono text-[11px] underline flex items-center gap-1 transition"
              >
                🔒 Admin Login
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
