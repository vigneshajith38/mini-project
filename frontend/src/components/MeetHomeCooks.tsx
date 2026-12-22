import React from 'react';
import { Seller } from '../types';
import { SellerCard } from './SellerCard';
import { ChefHat, ArrowRight, ShieldCheck, HeartHandshake } from 'lucide-react';

interface MeetHomeCooksProps {
  sellers: Seller[];
  onSelectSeller: (slug: string) => void;
  onOpenAuth: () => void;
}

export const MeetHomeCooks: React.FC<MeetHomeCooksProps> = ({
  sellers,
  onSelectSeller,
  onOpenAuth,
}) => {
  return (
    <section className="py-20 bg-cream-100/60 border-t border-b border-cream-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-forest-800 font-bold text-xs tracking-widest uppercase mb-1.5">
              <ChefHat className="w-4 h-4 text-amberGold-600" />
              <span>The Human Touch Behind Every Bite</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-forest-950 tracking-tight">
              Meet The Home Cooks
            </h2>
            <p className="text-sm text-stone-700 mt-2 max-w-xl">
              Real culinary artisans cooking from their native kitchens. Verified FSSAI registrations, transparent hygiene pledges, and direct communication.
            </p>
          </div>

          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 bg-forest-800 hover:bg-forest-900 text-cream-50 font-bold px-5 py-3 rounded-2xl text-xs sm:text-sm transition-all shadow-md shrink-0"
          >
            <HeartHandshake className="w-4 h-4 text-amberGold-400" />
            <span>Join as a Home Chef</span>
          </button>
        </div>

        {/* Sellers Grid */}
        {sellers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-cream-300 p-10 text-center space-y-3">
            <ChefHat className="w-8 h-8 text-forest-800 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-forest-950">Onboard Your Home Kitchen First</h3>
            <p className="text-xs text-stone-600 max-w-md mx-auto">
              Apply with your Aadhaar KYC, applicant photo, and 14-digit FSSAI registration. Once approved by Yummora Admin, your kitchen storefront goes live here.
            </p>
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 bg-forest-800 hover:bg-forest-900 text-cream-50 font-bold px-5 py-2.5 rounded-xl text-xs transition"
            >
              <span>Apply as a Home Chef</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sellers.slice(0, 4).map((seller) => (
              <SellerCard
                key={seller.id}
                seller={seller}
                onSelectSeller={onSelectSeller}
              />
            ))}
          </div>
        )}

        {/* Seller Trust Banner */}
        <div className="mt-12 p-6 rounded-3xl bg-white border border-cream-300 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center shrink-0 border border-forest-200">
              <ShieldCheck className="w-6 h-6 text-forest-700" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-base text-forest-950">
                100% Genuine Artisan Verification
              </h4>
              <p className="text-xs text-stone-700">
                Yummora checks FSSAI certificates, kitchen hygiene standards, and packing integrity before awarding verified badges.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 text-xs font-semibold text-forest-900">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600" /> FSSAI Checked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-terracotta-600" /> Small Batches
            </span>
          </div>
        </div>

      </div>
    </section>
  );
};
