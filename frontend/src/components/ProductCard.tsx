import React from 'react';
import { Heart, Star, Clock, Calendar, CheckCircle2, MessageCircle, MapPin, Truck } from 'lucide-react';
import { Product } from '../types';
import { generateWhatsAppOrderUrl, recordProductInquiry } from '../services/api';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
}) => {
  const images = product.images.split(',').map((s) => s.trim());
  const mainImage = images[0] || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80';

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    recordProductInquiry(product.slug);
    const url = generateWhatsAppOrderUrl(product, 1);
    window.open(url, '_blank');
  };

  const getDietaryBadge = () => {
    switch (product.dietary_type) {
      case 'VEG':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
            Veg
          </span>
        );
      case 'VEGAN':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-800 border border-green-300">
            🌱 Vegan
          </span>
        );
      case 'JAIN':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
            Pure Jain
          </span>
        );
      case 'NON_VEG':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-300">
            <span className="w-2 h-2 rounded-full bg-rose-600 inline-block" />
            Non-Veg
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      onClick={() => onSelectProduct(product)}
      className="group cursor-pointer bg-white rounded-3xl overflow-hidden border border-cream-200 hover:border-terracotta-400 hover:shadow-xl transition-all duration-300 flex flex-col h-full"
    >
      {/* Product Image Box */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-100">
        <img
          src={mainImage}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
          {getDietaryBadge()}
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-forest-900 border border-cream-200 shadow-sm">
            {product.cuisine}
          </span>
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all shadow-sm z-10 ${
            isWishlisted
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : 'bg-white/90 text-stone-600 hover:text-rose-600 border border-cream-200'
          }`}
          title={isWishlisted ? 'Remove from favourites' : 'Save to favourites'}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-600' : ''}`} />
        </button>

        {/* Shelf Life Pill + Batch/Festival */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-1.5">
          <div className="bg-black/60 backdrop-blur-md text-white text-[10px] font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-amberGold-400" />
            <span>Shelf life: {product.shelf_life_days} days</span>
          </div>
          {(product.festival_tag || product.batch_ready_date) && (
            <span className="bg-terracotta-600/95 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm truncate max-w-[130px]">
              {product.festival_tag ? `${product.festival_tag}` : `Batch: ${product.batch_ready_date}`}
            </span>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
        <div>
          {/* Seller & Verification */}
          <div className="flex items-center justify-between text-xs text-stone-700 mb-1.5">
            <div className="flex items-center gap-1 truncate max-w-[200px]">
              <span className="font-semibold text-forest-900 truncate">
                {product.seller?.brand_name}
              </span>
              {product.seller?.is_verified_by_yummora && (
                <span title="Yummora Verified Home Kitchen" className="shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-forest-700" />
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-700 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-stone-600 font-normal">({product.review_count})</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="font-serif font-bold text-base sm:text-lg text-forest-950 line-clamp-2 leading-snug group-hover:text-terracotta-600 transition-colors">
            {product.title}
          </h3>

          {/* Clean-Ingredient Badges */}
          {product.clean_badges && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {product.clean_badges
                .split(',')
                .map((b) => b.trim())
                .filter(Boolean)
                .slice(0, 2)
                .map((badge) => (
                  <span
                    key={badge}
                    className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200"
                  >
                    ✓ {badge}
                  </span>
                ))}
            </div>
          )}

          {/* Location & Delivery Compatibility */}
          <div className="mt-2 flex items-center justify-between text-[11px] text-stone-700">
            <span className="flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 text-terracotta-600 shrink-0" />
              <span>{product.seller?.city}, {product.seller?.state}</span>
            </span>

            {product.ships_pan_india && (
              <span className="flex items-center gap-1 text-emerald-800 font-medium shrink-0 bg-emerald-50 px-1.5 py-0.5 rounded">
                <Truck className="w-3 h-3" /> All India
              </span>
            )}
          </div>
        </div>

        {/* Price & Action */}
        <div className="mt-4 pt-3 border-t border-cream-200 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg sm:text-xl font-bold font-serif text-forest-950">
                ₹{product.discount_price || product.price}
              </span>
              {product.discount_price && (
                <span className="text-xs text-stone-600 line-through">
                  ₹{product.price}
                </span>
              )}
            </div>
            <span className="text-[11px] text-stone-700 block">
              per {product.unit}
            </span>
          </div>

          {/* WhatsApp Direct Order Button */}
          <button
            onClick={handleWhatsAppClick}
            className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm hover:shadow"
            title="Order directly with the home chef on WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5 fill-current" />
            <span>Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};
