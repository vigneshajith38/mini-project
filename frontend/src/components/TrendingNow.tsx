import React from 'react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import { Flame, ArrowRight, Sparkles } from 'lucide-react';

interface TrendingNowProps {
  products: Product[];
  wishlist: Product[];
  onToggleWishlist: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onNavigateExplore: () => void;
}

export const TrendingNow: React.FC<TrendingNowProps> = ({
  products,
  wishlist,
  onToggleWishlist,
  onSelectProduct,
  onNavigateExplore,
}) => {
  // Sort by rating & views for authentic trending order
  const trendingProducts = [...products]
    .sort((a, b) => b.rating - a.rating || b.views_count - a.views_count)
    .slice(0, 8);

  return (
    <section id="trending-section" className="py-16 bg-cream-100/60 border-t border-b border-cream-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-terracotta-600 font-bold text-xs tracking-widest uppercase mb-1.5">
              <Flame className="w-4 h-4 fill-current" />
              <span>Beloved by Food Lovers</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 tracking-tight">
              Trending Delicacies This Week
            </h2>
            <p className="text-sm text-stone-700 mt-1 max-w-xl">
              Freshly dispatched batches with the highest reorder rates and authentic verified buyer reviews.
            </p>
          </div>

          <button
            onClick={onNavigateExplore}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-forest-900 hover:text-terracotta-600 transition-colors group shrink-0"
          >
            <span>Explore All Trending</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Product Grid */}
        {trendingProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-cream-300 p-10 text-center space-y-2">
            <Sparkles className="w-7 h-7 text-amberGold-600 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-forest-950">No approved dishes published yet</h3>
            <p className="text-xs text-stone-600 max-w-md mx-auto">
              Verified home chefs and regional kitchens are onboarding now. Dishes appear here as soon as kitchens are approved by Yummora Admin.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.some((w) => w.id === product.id)}
                onToggleWishlist={onToggleWishlist}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        )}

      </div>
    </section>
  );
};
