import React, { useState } from 'react';
import { X, Star, Heart, MapPin, Truck, CheckCircle2, ShieldAlert, Clock, Calendar, MessageCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Product } from '../types';
import { generateWhatsAppOrderUrl, recordProductInquiry } from '../services/api';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  isWishlisted: boolean;
  onToggleWishlist: (p: Product) => void;
  onSelectSeller: (slug: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  isWishlisted,
  onToggleWishlist,
  onSelectSeller,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [deliveryCity, setDeliveryCity] = useState('');
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  if (!product) return null;

  const images = product.images.split(',').map((s) => s.trim());
  const currentImage = images[activeImgIndex] || images[0];

  const handleOrderWhatsApp = () => {
    recordProductInquiry(product.slug);
    const url = generateWhatsAppOrderUrl(product, quantity, deliveryCity);
    window.open(url, '_blank');
  };

  const unitPrice = product.discount_price || product.price;
  const totalPrice = unitPrice * quantity;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden shadow-2xl border border-cream-200 flex flex-col md:flex-row">
        {/* Left Column: Gallery & Chef Bio */}
        <div className="md:w-1/2 p-5 bg-cream-50/70 border-b md:border-b-0 md:border-r border-cream-200 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Main Visual */}
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-cream-200 shadow-inner">
              <img
                src={currentImage}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => onToggleWishlist(product)}
                className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md transition-all shadow-sm ${
                  isWishlisted
                    ? 'bg-rose-50 text-rose-600 border border-rose-200'
                    : 'bg-white/90 text-stone-600 hover:text-rose-600'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-600' : ''}`} />
              </button>
            </div>

            {/* Thumbnail Gallery */}
            {images.length > 1 && (
              <div className="flex gap-2 mt-3">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImgIndex(idx)}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                      activeImgIndex === idx ? 'border-forest-800 scale-105' : 'border-cream-300 opacity-70'
                    }`}
                  >
                    <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Artisan Profile Card */}
            <div className="mt-5 p-4 rounded-2xl bg-white border border-cream-200 shadow-sm">
              <div className="flex items-center gap-3">
                <img
                  src={product.seller?.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'}
                  alt={product.seller?.brand_name}
                  className="w-12 h-12 rounded-xl object-cover border border-cream-200"
                />
                <div className="flex-1 truncate">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-serif font-bold text-sm text-forest-950 truncate">
                      {product.seller?.brand_name}
                    </h4>
                    {product.seller?.is_verified_by_yummora && (
                      <span title="Yummora Verified" className="shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-forest-700" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-700 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-terracotta-600" />
                    {product.seller?.city}, {product.seller?.state}
                  </p>
                </div>
              </div>

              {/* FSSAI Disclosure */}
              <div className="mt-3 pt-2.5 border-t border-cream-200 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1 text-stone-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-forest-700" />
                  <span>FSSAI Registration:</span>
                </div>
                <span className="font-semibold text-forest-900">
                  {product.seller?.fssai_number ? product.seller.fssai_number : 'Under verification'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 text-[11px] text-stone-600">
            * Every batch is crafted in a home kitchen adhering to traditional hygiene practices.
          </div>
        </div>

        {/* Right Column: Food Specs & WhatsApp Order Builder */}
        <div className="md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto max-h-[85vh]">
          <div>
            {/* Top Close & Dietary */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-forest-50 text-forest-800 border border-forest-200">
                {product.cuisine} Cuisine • {product.dietary_type}
              </span>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-cream-100 text-stone-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Title & Price */}
            <h2 className="text-2xl font-serif font-bold text-forest-950 leading-snug">
              {product.title}
            </h2>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-serif text-forest-950">
                ₹{unitPrice}
              </span>
              {product.discount_price && (
                <span className="text-sm text-stone-600 line-through">
                  ₹{product.price}
                </span>
              )}
              <span className="text-xs text-stone-700">
                / {product.unit}
              </span>
            </div>

            {/* Key Timeline Badges */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="p-2.5 rounded-xl bg-cream-50 border border-cream-200 flex items-center gap-2">
                <Clock className="w-4 h-4 text-terracotta-600" />
                <div>
                  <span className="text-[10px] text-stone-600 block">Preparation Time</span>
                  <span className="text-xs font-bold text-forest-950">{product.prep_time_hours} hours fresh</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-cream-50 border border-cream-200 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-forest-700" />
                <div>
                  <span className="text-[10px] text-stone-600 block">Natural Shelf Life</span>
                  <span className="text-xs font-bold text-forest-950">{product.shelf_life_days} days</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mt-4">
              <h4 className="text-xs font-bold text-stone-600 uppercase tracking-wider mb-1">
                Story & Flavours
              </h4>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Ingredients & Allergens */}
            <div className="mt-4 p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/60">
              <h4 className="text-xs font-bold text-amber-900 mb-1 flex items-center gap-1.5">
                <span>Pantry Ingredients</span>
              </h4>
              <p className="text-xs text-stone-700 leading-relaxed">
                {product.ingredients}
              </p>
              {product.allergens && (
                <div className="mt-2 pt-2 border-t border-amber-200/50 flex items-center gap-1.5 text-xs text-amber-900 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Allergen Notice: {product.allergens}</span>
                </div>
              )}
            </div>

            {/* Storage Instructions */}
            {product.storage_instructions && (
              <div className="mt-3 text-xs text-stone-700">
                <span className="font-semibold text-forest-950">Storage: </span>
                {product.storage_instructions}
              </div>
            )}
          </div>

          {/* Interactive WhatsApp Order Builder */}
          <div className="mt-6 pt-4 border-t border-cream-200">
            <div className="p-4 rounded-2xl bg-cream-50 border border-cream-300">
              <h4 className="text-xs font-bold text-forest-950 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                <span>Configure Your Order</span>
                <span className="text-emerald-700 font-semibold normal-case">Direct Artisan WhatsApp</span>
              </h4>

              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-stone-700">Quantity:</span>
                  <div className="flex items-center border border-cream-300 rounded-lg bg-white">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-2.5 py-1 text-sm font-bold text-forest-900 hover:bg-cream-100"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-xs font-bold text-forest-950">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-2.5 py-1 text-sm font-bold text-forest-900 hover:bg-cream-100"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-stone-600 block">Estimated Amount</span>
                  <span className="text-base font-bold font-serif text-forest-950">₹{totalPrice}</span>
                </div>
              </div>

              {/* Delivery Destination Input */}
              <div className="mb-3">
                <input
                  type="text"
                  value={deliveryCity}
                  onChange={(e) => setDeliveryCity(e.target.value)}
                  placeholder="Enter your delivery city & pincode (e.g. Bangalore 560034)..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cream-300 bg-white focus:outline-none focus:ring-1 focus:ring-forest-800"
                />
              </div>

              {/* WhatsApp Trigger Button */}
              <button
                onClick={handleOrderWhatsApp}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Order via WhatsApp (₹{totalPrice})</span>
              </button>

              <p className="text-[10px] text-stone-600 text-center mt-2">
                Clicking opens WhatsApp with a pre-filled order slip ready to send to {product.seller?.brand_name}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
