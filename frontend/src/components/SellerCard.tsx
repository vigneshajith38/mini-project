import React from 'react';
import { Seller } from '../types';
import { Star, MapPin, CheckCircle2, MessageCircle, ShieldCheck, Truck, ArrowRight } from 'lucide-react';

interface SellerCardProps {
  seller: Seller;
  onSelectSeller: (slug: string) => void;
}

export const SellerCard: React.FC<SellerCardProps> = ({ seller, onSelectSeller }) => {
  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const phone = seller.whatsapp_number.replace(/\D/g, '');
    const msg = `Namaste ${seller.brand_name}! 🙏 I discovered your home kitchen on Yummora and would love to know more about your current batch specialties.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div
      onClick={() => onSelectSeller(seller.slug)}
      className="group cursor-pointer bg-white rounded-3xl overflow-hidden border border-cream-200 hover:border-forest-600 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Banner with Profile Avatar */}
        <div className="relative h-28 bg-forest-900 overflow-hidden">
          {seller.banner_image ? (
            <img
              src={seller.banner_image}
              alt="kitchen banner"
              className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-forest-900 to-forest-800" />
          )}

          <div className="absolute inset-0 bg-black/30" />

          {/* Location Badge */}
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-forest-950 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
            <MapPin className="w-3 h-3 text-terracotta-600" />
            <span>{seller.city}, {seller.state}</span>
          </div>
        </div>

        {/* Profile Avatar Overlap */}
        <div className="px-5 -mt-7 flex items-end justify-between relative z-10">
          <div className="relative">
            <img
              src={seller.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'}
              alt={seller.brand_name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-md bg-white"
            />
            {seller.is_verified_by_yummora && (
              <div 
                className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow"
                title="Yummora Verified Home Kitchen"
              >
                <CheckCircle2 className="w-4 h-4 text-forest-700 fill-forest-100" />
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{seller.rating.toFixed(1)}</span>
            <span className="text-stone-600 font-normal">({seller.review_count})</span>
          </div>
        </div>

        {/* Bio & Details */}
        <div className="p-5 pt-3">
          <h3 className="font-serif font-bold text-lg text-forest-950 group-hover:text-forest-700 transition-colors">
            {seller.brand_name}
          </h3>

          {seller.tagline && (
            <p className="text-xs font-medium text-terracotta-600 mt-0.5 line-clamp-1">
              {seller.tagline}
            </p>
          )}

          <p className="text-xs text-stone-700 mt-2 line-clamp-2 leading-relaxed">
            {seller.bio}
          </p>

          {/* FSSAI Status & Logistics */}
          <div className="mt-4 pt-3 border-t border-cream-200 flex flex-wrap items-center justify-between text-[11px] gap-2">
            <div className="flex items-center gap-1 text-stone-700">
              <ShieldCheck className="w-3.5 h-3.5 text-forest-700" />
              <span>FSSAI:</span>
              <span className={`font-semibold ${
                seller.fssai_status === 'VERIFIED' ? 'text-forest-700' : 'text-amber-800'
              }`}>
                {seller.fssai_status === 'VERIFIED' ? 'Verified' : 'Submitted'}
              </span>
            </div>

            {seller.ships_pan_india && (
              <span className="flex items-center gap-1 text-emerald-800 font-medium bg-emerald-50 px-1.5 py-0.5 rounded">
                <Truck className="w-3 h-3" /> Ships Pan-India
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action CTA */}
      <div className="px-5 pb-5 pt-0">
        <button
          onClick={handleWhatsApp}
          className="w-full bg-cream-100 hover:bg-forest-800 hover:text-white text-forest-900 border border-cream-300 hover:border-forest-800 font-semibold py-2.5 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
        >
          <MessageCircle className="w-3.5 h-3.5 text-emerald-700 group-hover:text-white" />
          <span>Chat on WhatsApp</span>
        </button>
      </div>
    </div>
  );
};
