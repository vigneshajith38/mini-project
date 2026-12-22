import React from 'react';
import { Category } from '../types';
import { Sparkles, ArrowRight } from 'lucide-react';

interface CategoryExplorerProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  onNavigateExplore: () => void;
}

const FALLBACK_CATEGORY_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80';

export const CategoryExplorer: React.FC<CategoryExplorerProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  onNavigateExplore,
}) => {
  // Only display categories that actually have approved products, or show clean collection links without fake counts
  const activeCategories = categories.filter((c) => (c.product_count ?? 0) > 0);

  if (activeCategories.length === 0) {
    return null;
  }

  return (
    <section id="categories-section" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <div className="flex items-center gap-2 text-terracotta-600 font-bold text-xs tracking-widest uppercase mb-1.5">
            <Sparkles className="w-4 h-4" />
            <span>Curated Culinary Heritage</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 tracking-tight">
            Explore Handcrafted Food Collections
          </h2>
          <p className="text-sm text-stone-700 mt-1 max-w-2xl">
            Browse categories with live dishes from approved home kitchens across India.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {selectedCategory && (
            <button
              onClick={() => onSelectCategory('')}
              className="text-xs font-bold text-terracotta-700 hover:text-terracotta-800 underline decoration-terracotta-300"
            >
              Clear Category Filter
            </button>
          )}

          <button
            onClick={onNavigateExplore}
            className="text-xs sm:text-sm font-bold text-forest-800 hover:text-terracotta-600 flex items-center gap-1.5 transition-colors group"
          >
            <span>View All Collections</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Category Grid (Live DB Categories Only) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeCategories.map((cat) => {
          const isSelected = selectedCategory === cat.slug;
          const count = cat.product_count ?? 0;
          const bgUrl = cat.image_url || FALLBACK_CATEGORY_IMAGE;

          return (
            <div
              key={cat.slug}
              onClick={() => onSelectCategory(isSelected ? '' : cat.slug)}
              className={`group cursor-pointer rounded-3xl overflow-hidden border transition-all duration-500 relative flex flex-col justify-end p-6 h-72 sm:h-80 shadow-sm hover:shadow-xl ${
                isSelected
                  ? 'ring-3 ring-forest-800 border-forest-800 shadow-lg scale-[1.01]'
                  : 'border-cream-300 hover:border-terracotta-500 hover:-translate-y-1'
              }`}
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url(${bgUrl})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-black/40 to-black/10 transition-opacity duration-300 group-hover:opacity-90" />

              <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md text-cream-100">
                  {count} {count === 1 ? 'variety' : 'varieties'}
                </span>
              </div>

              <div className="relative z-10 text-white space-y-1">
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-cream-50 leading-tight group-hover:text-amberGold-400 transition-colors">
                  {cat.name}
                </h3>
                {cat.description && (
                  <p className="text-xs text-cream-200 line-clamp-1 font-light">
                    {cat.description}
                  </p>
                )}

                <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-amberGold-400 opacity-90 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                  <span>Browse Delicacies</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
