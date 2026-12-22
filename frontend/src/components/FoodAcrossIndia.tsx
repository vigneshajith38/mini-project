import React from 'react';
import { Compass, ArrowRight, Sparkles } from 'lucide-react';

interface FoodAcrossIndiaProps {
  onSelectState: (state: string) => void;
  onNavigateExplore: () => void;
}

export const FoodAcrossIndia: React.FC<FoodAcrossIndiaProps> = ({
  onSelectState,
  onNavigateExplore,
}) => {
  const regions = [
    {
      state: 'Kerala',
      tagline: 'Coconut Oil Crisps & Syrian Pickles',
      dishes: 'Nendran Chips, Vadukapuli Lemon Pickle',
      icon: '🌴',
      badge: 'Malabar Heritage',
      bgImage: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
    },
    {
      state: 'Tamil Nadu',
      tagline: 'Stone-Ground Podis & Chettinad Spices',
      dishes: 'Madurai Idli Podi, Kalpasi Masala',
      icon: '🛕',
      badge: 'Temple City',
      bgImage: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
    },
    {
      state: 'Maharashtra',
      tagline: 'Fiery Thecha & Gir Cow Puran Poli',
      dishes: 'Kolhapuri Lal Mirch Thecha, Puran Poli',
      icon: '🚩',
      badge: 'Maratha Flavor',
      bgImage: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    },
    {
      state: 'Gujarat',
      tagline: 'Travel Methi Theplas & Sun-Cured Chunda',
      dishes: 'Vacuum Theplas, Rajapuri Mango Chunda',
      icon: '🫓',
      badge: 'Kathiyawadi & Surati',
      bgImage: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
    },
    {
      state: 'West Bengal',
      tagline: 'Fresh Chhena & Date Palm Nolen Gur',
      dishes: 'Nolen Gur Sandesh, Biulir Dal Bori',
      icon: '🍯',
      badge: 'Ballygunge Heritage',
      bgImage: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
    },
    {
      state: 'Punjab',
      tagline: 'Sun-Dried Wadiyan & Winter Pinnis',
      dishes: 'Amritsari Urad Dal Wadiyan, Gond Pinni',
      icon: '🌾',
      badge: 'Majha Kitchens',
      bgImage: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80',
    },
    {
      state: 'Karnataka',
      tagline: 'Western Ghats Wild Jackfruit Crisps',
      dishes: 'Halasina Hannu Chips, Estate Filter Coffee',
      icon: '⛰️',
      badge: 'Malenadu Hills',
      bgImage: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    },
    {
      state: 'Rajasthan',
      tagline: 'Desert Ker Sangri & Traditional Ghevar',
      dishes: 'Wild Ker Sangri Pickle, Mathri',
      icon: '🏜️',
      badge: 'Marwar Flavors',
      bgImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
    },
  ];

  return (
    <section id="regional-india-section" className="py-20 bg-cream-100/70 border-t border-b border-cream-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Editorial Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-50 border border-forest-200 text-forest-800 text-xs font-bold tracking-widest uppercase mb-3 shadow-xs">
            <Compass className="w-4 h-4 text-terracotta-600" />
            <span>Pan-India Cultural Culinary Expedition</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-forest-950 tracking-tight leading-tight">
            Food Across India
          </h2>

          <p className="text-sm sm:text-base text-stone-700 mt-3 font-normal leading-relaxed">
            Click on any region to discover native heirloom specialties prepared using ancestral micro-regional methods. 
            Direct from native kitchens to your doorstep.
          </p>
        </div>

        {/* Regional Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {regions.map((reg) => (
            <div
              key={reg.state}
              onClick={() => onSelectState(reg.state)}
              className="group cursor-pointer rounded-3xl overflow-hidden bg-white border border-cream-300 hover:border-terracotta-500 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between hover:-translate-y-1"
            >
              {/* Image Banner */}
              <div className="relative h-44 overflow-hidden bg-cream-200">
                <img
                  src={reg.bgImage}
                  alt={reg.state}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                {/* State Tag & Icon */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="text-2xl p-1 rounded-xl bg-white/80 backdrop-blur-md shadow-xs">
                    {reg.icon}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/20">
                    {reg.badge}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="font-serif font-bold text-xl leading-tight group-hover:text-amberGold-400 transition-colors">
                    {reg.state}
                  </h3>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex flex-col justify-between flex-1">
                <div>
                  <p className="text-xs font-semibold text-terracotta-700">
                    {reg.tagline}
                  </p>
                  <p className="text-[11px] text-stone-700 mt-1 line-clamp-1">
                    Specialties: {reg.dishes}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-cream-200 flex items-center justify-between text-xs font-bold text-forest-800 group-hover:text-terracotta-600 transition-colors">
                  <span>Explore Kitchens</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
