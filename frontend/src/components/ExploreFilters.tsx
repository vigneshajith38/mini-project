import React from 'react';
import { Filter, X, RotateCcw, Check, Sparkles } from 'lucide-react';
import { Category, ProductFilterParams } from '../types';

interface ExploreFiltersProps {
  categories: Category[];
  filters: ProductFilterParams;
  onChangeFilter: (key: keyof ProductFilterParams, value: any) => void;
  onResetFilters: () => void;
  totalResults: number;
}

export const ExploreFilters: React.FC<ExploreFiltersProps> = ({
  categories,
  filters,
  onChangeFilter,
  onResetFilters,
  totalResults,
}) => {
  const dietaryOptions = [
    { label: 'All', value: '' },
    { label: 'Vegetarian', value: 'VEG' },
    { label: 'Vegan', value: 'VEGAN' },
    { label: 'Pure Jain', value: 'JAIN' },
    { label: 'Non-Vegetarian', value: 'NON_VEG' },
  ];

  const cuisines = [
    'All Cuisines',
    'Kerala',
    'Chettinad',
    'Maharashtrian',
    'Gujarati',
    'Punjabi',
    'Bengali',
    'Karnataka',
    'Rajasthan',
  ];

  const states = [
    'All States',
    'Kerala',
    'Tamil Nadu',
    'Maharashtra',
    'Gujarat',
    'Punjab',
    'West Bengal',
    'Rajasthan',
    'Karnataka',
  ];

  const availabilityOptions = [
    { label: 'All Modes', value: '' },
    { label: 'Ready in Stock', value: 'IN_STOCK' },
    { label: 'Made Fresh to Order', value: 'MADE_TO_ORDER' },
  ];

  return (
    <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-cream-200">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-terracotta-600" />
          <h3 className="font-serif font-bold text-base text-forest-950">Refine Search</h3>
        </div>
        <button
          onClick={onResetFilters}
          className="text-xs text-stone-600 hover:text-terracotta-600 flex items-center gap-1 font-medium transition-colors"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Dietary Filter */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-2">
          Dietary Preference
        </label>
        <div className="flex flex-wrap gap-1.5">
          {dietaryOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChangeFilter('dietary', opt.value)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                (filters.dietary || '') === opt.value
                  ? 'bg-forest-800 text-cream-50 border-forest-800 font-semibold shadow-sm'
                  : 'bg-cream-50 text-stone-700 border-cream-300 hover:border-forest-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Food Category */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-2">
          Category
        </label>
        <select
          value={filters.category_slug || ''}
          onChange={(e) => onChangeFilter('category_slug', e.target.value)}
          className="w-full text-xs p-2.5 rounded-xl border border-cream-300 bg-cream-50 text-forest-950 focus:outline-none focus:ring-1 focus:ring-forest-800"
        >
          <option value="">All Categories ({categories.length})</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Budget / Price Filter */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-2">
          Max Budget
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { label: 'Any Price', max: undefined },
            { label: 'Under ₹200', max: 200 },
            { label: 'Under ₹350', max: 350 },
            { label: 'Under ₹500', max: 500 },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => onChangeFilter('max_price', b.max)}
              className={`text-xs py-1.5 px-2 rounded-xl border transition-all text-center ${
                filters.max_price === b.max
                  ? 'bg-forest-800 text-cream-50 font-bold border-forest-800 shadow-xs'
                  : 'bg-cream-50 text-stone-700 border-cream-300 hover:border-forest-700'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* State Filter */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-2">
          Origin State
        </label>
        <select
          value={filters.state || ''}
          onChange={(e) => onChangeFilter('state', e.target.value === 'All States' ? '' : e.target.value)}
          className="w-full text-xs p-2.5 rounded-xl border border-cream-300 bg-cream-50 text-forest-950 focus:outline-none focus:ring-1 focus:ring-forest-800"
        >
          {states.map((st) => (
            <option key={st} value={st === 'All States' ? '' : st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Cuisine Filter */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-2">
          Cuisine / Region
        </label>
        <select
          value={filters.cuisine || ''}
          onChange={(e) => onChangeFilter('cuisine', e.target.value === 'All Cuisines' ? '' : e.target.value)}
          className="w-full text-xs p-2.5 rounded-xl border border-cream-300 bg-cream-50 text-forest-950 focus:outline-none focus:ring-1 focus:ring-forest-800"
        >
          {cuisines.map((c) => (
            <option key={c} value={c === 'All Cuisines' ? '' : c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Pan-India Delivery Switch + Live Batch Drops */}
      <div className="pt-2 border-t border-cream-200 space-y-2.5">
        <div>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.ships_pan_india === true}
              onChange={(e) => onChangeFilter('ships_pan_india', e.target.checked ? true : undefined)}
              className="w-4 h-4 rounded text-forest-800 focus:ring-forest-800 border-cream-300"
            />
            <span className="text-xs font-semibold text-forest-950">
              Ships Across All India
            </span>
          </label>
          <span className="text-[11px] text-stone-700 block mt-0.5 ml-6">
            Ambient shelf-stable goods ready for courier
          </span>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.has_batch_drop === true}
            onChange={(e) => onChangeFilter('has_batch_drop', e.target.checked ? true : undefined)}
            className="w-4 h-4 rounded text-terracotta-600 focus:ring-terracotta-600 border-cream-300"
          />
          <span className="text-xs font-semibold text-forest-950">
            Scheduled Fresh Batch Drops Only
          </span>
        </label>
      </div>

      {/* Clean-Ingredient & Cooking Method Filter */}
      <div className="pt-2 border-t border-cream-200">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-2">
          Clean-Ingredient & Method
        </label>
        <div className="flex flex-wrap gap-1.5">
          {['Cold-Pressed Oil', 'Zero Preservatives', 'Zero Refined Sugar', 'Stone-Ground', 'Sun-Dried', 'Pure A2 Ghee'].map((badge) => (
            <button
              key={badge}
              type="button"
              onClick={() => onChangeFilter('clean_badge', filters.clean_badge === badge ? '' : badge)}
              className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                filters.clean_badge === badge
                  ? 'bg-emerald-700 text-white border-emerald-700 font-bold'
                  : 'bg-cream-50 text-stone-700 border-cream-300 hover:border-emerald-600'
              }`}
            >
              {badge}
            </button>
          ))}
        </div>
      </div>

      {/* Festival Special Filter */}
      <div className="pt-2 border-t border-cream-200">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-2">
          Festival Pre-Order Collection
        </label>
        <select
          value={filters.festival_tag || ''}
          onChange={(e) => onChangeFilter('festival_tag', e.target.value)}
          className="w-full text-xs p-2.5 rounded-xl border border-cream-300 bg-cream-50 text-forest-950 focus:outline-none focus:ring-1 focus:ring-forest-800"
        >
          <option value="">All Seasons</option>
          <option value="Onam">Onam</option>
          <option value="Diwali">Diwali</option>
          <option value="Pongal">Pongal / Sankranti</option>
          <option value="Durga Puja">Durga Puja</option>
          <option value="Christmas">Christmas</option>
          <option value="Holi">Holi</option>
        </select>
      </div>

      {/* Sorting */}
      <div className="pt-2 border-t border-cream-200">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-2">
          Sort Delicacies
        </label>
        <select
          value={filters.sort_by || 'featured'}
          onChange={(e) => onChangeFilter('sort_by', e.target.value)}
          className="w-full text-xs p-2.5 rounded-xl border border-cream-300 bg-cream-50 text-forest-950 focus:outline-none focus:ring-1 focus:ring-forest-800"
        >
          <option value="featured">Featured & Highest Rated</option>
          <option value="rating">Top Rated First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>
    </div>
  );
};
