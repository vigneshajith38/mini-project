import React from 'react';
import { Product } from '../types';
import { Award, ArrowRight, MessageCircle, Star, ShieldCheck, Heart } from 'lucide-react';
import { generateWhatsAppOrderUrl } from '../services/api';

interface HiddenGemsProps {
  products: Product[];
  onSelectProduct: (p: Product) => void;
  onToggleWishlist: (p: Product) => void;
  wishlist: Product[];
}

export const HiddenGems: React.FC<HiddenGemsProps> = ({
  products,
  onSelectProduct,
  onToggleWishlist,
  wishlist,
}) => {
  // Select unique storytelling products (Pickle, Sandesh, Thecha)
  const gems = products.filter(
    (p) => 
      p.slug.includes('vadukapuli') || 
      p.slug.includes('nolen-gur') || 
      p.slug.includes('thecha')
  ).slice(0, 3);

  const fallbackGems = gems.length === 3 ? gems : products.slice(0, 3);

  return (
    <section id="hidden-gems-section" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <div className="flex items-center gap-2 text-amberGold-600 font-bold text-xs tracking-widest uppercase mb-1.5">
            <Award className="w-4 h-4" />
            <span>Curator's Journal</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-forest-950 tracking-tight">
            Hidden Gems of Indian Homes
          </h2>
          <p className="text-sm text-stone-700 mt-2 max-w-xl">
            Lesser-known recipes, rare seasonal ingredients, and age-old food crafting traditions that you will rarely find in commercial supermarkets.
          </p>
        </div>
      </div>

      {/* Editorial Magazine Layout */}
      {fallbackGems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-cream-300 p-10 text-center space-y-2">
          <Award className="w-7 h-7 text-amberGold-600 mx-auto" />
          <h3 className="font-serif text-lg font-bold text-forest-950">Curated Hidden Gems Coming Soon</h3>
          <p className="text-xs text-stone-600 max-w-md mx-auto">
            Handpicked heirloom recipes from approved home kitchens across India will be spotlighted in this section.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {fallbackGems.map((gem, idx) => {
          const isWishlisted = wishlist.some((w) => w.id === gem.id);
          const images = gem.images.split(',').map((s) => s.trim());
          const img = images[0];

          return (
            <div
              key={gem.id}
              onClick={() => onSelectProduct(gem)}
              className="group cursor-pointer rounded-3xl bg-white border border-cream-300 hover:border-terracotta-500 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Visual Image */}
                <div className="relative aspect-[16/10] overflow-hidden bg-cream-200">
                  <img
                    src={img}
                    alt={gem.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  <span className="absolute top-3 left-3 bg-forest-900/90 backdrop-blur-md text-cream-100 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Story #{idx + 1} • {gem.cuisine}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(gem);
                    }}
                    className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md shadow-xs ${
                      isWishlisted ? 'bg-rose-50 text-rose-600' : 'bg-white/90 text-stone-600 hover:text-rose-600'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-600' : ''}`} />
                  </button>
                </div>

                {/* Story Content */}
                <div className="p-6">
                  <div className="flex items-center justify-between text-xs text-stone-700 mb-2">
                    <span className="font-semibold text-terracotta-700">
                      {gem.seller?.brand_name}
                    </span>
                    <div className="flex items-center gap-1 font-bold text-amber-700">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{gem.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  <h3 className="font-serif font-bold text-xl text-forest-950 group-hover:text-terracotta-600 transition-colors leading-snug">
                    {gem.title}
                  </h3>

                  <p className="text-xs text-stone-700 mt-3 line-clamp-3 leading-relaxed">
                    {gem.description}
                  </p>

                  <div className="mt-4 p-3 rounded-2xl bg-cream-100/70 border border-cream-200 text-xs">
                    <span className="font-bold text-forest-950 block text-[10px] uppercase tracking-wider mb-1">
                      Pantry Ingredients:
                    </span>
                    <p className="text-[11px] text-stone-700 line-clamp-2">
                      {gem.ingredients}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="p-6 pt-0 border-t border-cream-200 mt-2 flex items-center justify-between">
                <div>
                  <span className="font-serif text-xl font-bold text-forest-950">
                    ₹{gem.discount_price || gem.price}
                  </span>
                  <span className="text-[11px] text-stone-700 block">/ {gem.unit}</span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const url = generateWhatsAppOrderUrl(gem, 1);
                    window.open(url, '_blank');
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-current" />
                  <span>Order on WhatsApp</span>
                </button>
              </div>
            </div>
          );
        })}
        </div>
      )}
    </section>
  );
};
