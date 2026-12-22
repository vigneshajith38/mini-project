import React from 'react';
import { Category } from '../types';
import { ArrowRight, Sparkles } from 'lucide-react';

interface CategorySectionProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-terracotta-600 font-semibold text-xs tracking-wider uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Culinary Traditions</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-950">
            Browse Authentic Food Collections
          </h2>
          <p className="text-xs sm:text-sm text-stone-700 mt-1">
            Handcrafted with age-old techniques, clean pantry ingredients, and zero mass-factory chemicals.
          </p>
        </div>

        {selectedCategory && (
          <button
            onClick={() => onSelectCategory('')}
            className="text-xs font-semibold text-terracotta-600 hover:text-terracotta-700 underline"
          >
            Clear category filter
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.slug;

          return (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(isSelected ? '' : cat.slug)}
              className={`group cursor-pointer rounded-2xl overflow-hidden border transition-all duration-300 relative flex flex-col justify-end p-4 min-h-[160px] sm:min-h-[180px] shadow-sm hover:shadow-md ${
                isSelected
                  ? 'ring-2 ring-forest-800 border-forest-800 shadow-md'
                  : 'border-cream-300 hover:border-terracotta-500'
              }`}
            >
              {/* Background Image with Dark Vignette */}
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                style={{ backgroundImage: `url(${cat.image_url})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

              {/* Category Info */}
              <div className="relative z-10 text-white">
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm inline-block mb-1 text-cream-100">
                  {cat.product_count} {cat.product_count === 1 ? 'item' : 'items'}
                </span>
                <h3 className="font-serif font-bold text-sm sm:text-base leading-snug group-hover:text-amberGold-400 transition-colors">
                  {cat.name}
                </h3>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
