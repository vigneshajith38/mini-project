import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface ExploreByCravingProps {
  onSelectCraving: (query: string, dietary?: string, categorySlug?: string) => void;
}

export const ExploreByCraving: React.FC<ExploreByCravingProps> = ({ onSelectCraving }) => {
  const cravings = [
    {
      title: 'Something Sweet & Warm',
      emoji: '🍯',
      desc: 'Melt-in-mouth puran poli, Nolen gur sandesh & Amritsari pinni',
      query: 'sweet',
      category: 'heritage-sweets',
      color: 'from-amber-50 to-amber-100/60 border-amber-200/80 text-amber-950',
    },
    {
      title: 'Fiery & Spicy Kick',
      emoji: '🌶️',
      desc: 'Stone-crushed Kolhapuri thecha & sun-cured giant lemon pickle',
      query: 'thecha',
      category: 'pickles-podis',
      color: 'from-red-50 to-orange-100/60 border-red-200/80 text-red-950',
    },
    {
      title: '4 PM Chai-Time Snacks',
      emoji: '☕',
      desc: 'Crunchy Malabar banana chips, wild jackfruit & methi theplas',
      query: 'chips',
      category: 'breads-crisps',
      color: 'from-amber-50 to-yellow-100/60 border-yellow-200/80 text-yellow-950',
    },
    {
      title: 'Comfort Food for the Soul',
      emoji: '🍲',
      desc: 'Amritsari dal wadiyan & stone-ground Chettinad curry spices',
      query: 'wadiyan',
      category: 'breads-crisps',
      color: 'from-emerald-50 to-teal-100/60 border-emerald-200/80 text-emerald-950',
    },
    {
      title: 'Clean & Sprouted Bites',
      emoji: '🌾',
      desc: 'Zero-sugar sprouted ragi cookies & cold-pressed sesame treats',
      query: 'ragi',
      category: 'healthy-millet',
      color: 'from-stone-50 to-emerald-50 border-stone-200/80 text-stone-900',
    },
    {
      title: 'Temple City Gunpowders',
      emoji: '🛕',
      desc: 'Madurai heirloom roasted lentils and fiery idli milagai podi',
      query: 'idli podi',
      category: 'pickles-podis',
      color: 'from-orange-50 to-amber-100/60 border-orange-200/80 text-orange-950',
    },
  ];

  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 text-terracotta-600 font-bold text-xs tracking-widest uppercase mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Mood-Based Discovery</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 tracking-tight">
          Explore by Craving
        </h2>
        <p className="text-sm text-stone-700 mt-1">
          Whatever you are yearning for today, discover authentic home-style flavors crafted to hit the spot.
        </p>
      </div>

      {/* Cravings Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cravings.map((item) => (
          <div
            key={item.title}
            onClick={() => onSelectCraving(item.query, undefined, item.category)}
            className={`group cursor-pointer p-6 rounded-3xl bg-gradient-to-br ${item.color} border shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl p-2 rounded-2xl bg-white/80 backdrop-blur-md shadow-xs group-hover:scale-110 transition-transform">
                  {item.emoji}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-600 px-2 py-0.5 rounded-full bg-white/60">
                  Instant Match
                </span>
              </div>

              <h3 className="font-serif font-bold text-lg text-forest-950 group-hover:text-terracotta-700 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-stone-700 mt-1.5 leading-relaxed">
                {item.desc}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-between text-xs font-bold text-forest-900 group-hover:text-terracotta-700">
              <span>View Delicacies</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
