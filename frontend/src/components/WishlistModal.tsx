import React from 'react';
import { X, Trash2, MessageCircle, Heart, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { generateWhatsAppOrderUrl } from '../services/api';

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  wishlist: Product[];
  onRemoveFromWishlist: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  isOpen,
  onClose,
  wishlist,
  onRemoveFromWishlist,
  onSelectProduct,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-cream-200 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cream-200">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Heart className="w-5 h-5 fill-rose-600" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-forest-950">
                My Saved Delicacies ({wishlist.length})
              </h3>
              <p className="text-xs text-stone-700">Quickly reorder or view your favorite home treats</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-cream-100 text-stone-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content List */}
        <div className="overflow-y-auto py-4 space-y-3 flex-1 pr-1">
          {wishlist.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-cream-100 text-stone-600 flex items-center justify-center mx-auto mb-3">
                <Heart className="w-7 h-7" />
              </div>
              <h4 className="font-serif font-bold text-base text-forest-950">No saved favorites yet</h4>
              <p className="text-xs text-stone-700 mt-1 max-w-xs mx-auto">
                Explore authentic homemade pickles, podis, and sweets to save for later.
              </p>
            </div>
          ) : (
            wishlist.map((item) => {
              const images = item.images.split(',').map((s) => s.trim());
              const img = images[0];

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-cream-50/70 border border-cream-200 hover:border-cream-300 transition-all"
                >
                  <img
                    src={img}
                    alt={item.title}
                    onClick={() => {
                      onSelectProduct(item);
                      onClose();
                    }}
                    className="w-16 h-16 rounded-xl object-cover cursor-pointer hover:scale-105 transition-transform shrink-0"
                  />

                  <div className="flex-1 truncate">
                    <h5
                      onClick={() => {
                        onSelectProduct(item);
                        onClose();
                      }}
                      className="font-serif font-bold text-sm text-forest-950 truncate cursor-pointer hover:text-terracotta-600 transition-colors"
                    >
                      {item.title}
                    </h5>
                    <p className="text-[11px] text-stone-700">
                      {item.seller?.brand_name} • {item.cuisine}
                    </p>
                    <p className="text-xs font-bold text-forest-950 mt-1">
                      ₹{item.discount_price || item.price} <span className="text-[10px] font-normal text-stone-700">/ {item.unit}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        const url = generateWhatsAppOrderUrl(item, 1);
                        window.open(url, '_blank');
                      }}
                      className="p-2 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 transition-colors shadow-sm"
                      title="Order on WhatsApp"
                    >
                      <MessageCircle className="w-4 h-4 fill-current" />
                    </button>

                    <button
                      onClick={() => onRemoveFromWishlist(item)}
                      className="p-2 rounded-xl text-stone-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
