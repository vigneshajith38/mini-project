import React, { useState } from 'react';
import { Product, LocationSummary } from '../types';
import { ProductCard } from './ProductCard';
import { MapPin, Navigation, Compass, ArrowRight, Check } from 'lucide-react';

interface DiscoverNearYouProps {
  products: Product[];
  locations: LocationSummary[];
  wishlist: Product[];
  activeState: string;
  activeCity: string;
  onSelectLocation: (state: string, city: string) => void;
  onToggleWishlist: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onOpenLocationModal: () => void;
}

export const DiscoverNearYou: React.FC<DiscoverNearYouProps> = ({
  products,
  locations,
  wishlist,
  activeState,
  activeCity,
  onSelectLocation,
  onToggleWishlist,
  onSelectProduct,
  onOpenLocationModal,
}) => {
  // If no state is selected, default to Kerala or Maharashtra
  const defaultState = activeState || 'Kerala';
  const [selectedTabState, setSelectedTabState] = useState<string>(defaultState);

  // Available popular states from seeded data
  const availableStates = locations.length > 0 ? locations.map((l) => l.state) : [
    'Kerala', 'Tamil Nadu', 'Maharashtra', 'Gujarat', 'West Bengal', 'Punjab', 'Karnataka'
  ];

  // Filter products strictly based on selected location
  const stateProducts = products.filter(
    (p) => p.seller?.state.toLowerCase() === selectedTabState.toLowerCase()
  );

  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-terracotta-600 font-bold text-xs tracking-widest uppercase mb-1.5">
            <Navigation className="w-4 h-4" />
            <span>Hyper-Local to Regional Discovery</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 tracking-tight">
            Discover Food Near You
          </h2>
          <p className="text-sm text-stone-700 mt-1 max-w-xl">
            Browse kitchens by state and locality. Support nearby home cooks or order regional delicacies dispatched fresh.
          </p>
        </div>

        <button
          onClick={onOpenLocationModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-cream-100 hover:bg-cream-200 border border-cream-300 text-xs font-bold text-forest-950 transition-all shrink-0"
        >
          <MapPin className="w-3.5 h-3.5 text-terracotta-600" />
          <span>Change Location ({activeState || 'All India'})</span>
        </button>
      </div>

      {/* State Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
        {availableStates.map((st) => {
          const isSelected = selectedTabState.toLowerCase() === st.toLowerCase();
          const count = products.filter((p) => p.seller?.state.toLowerCase() === st.toLowerCase()).length;

          return (
            <button
              key={st}
              onClick={() => {
                setSelectedTabState(st);
                onSelectLocation(st, '');
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 border ${
                isSelected
                  ? 'bg-forest-800 text-cream-50 border-forest-800 shadow-md'
                  : 'bg-white text-stone-700 border-cream-300 hover:border-forest-700'
              }`}
            >
              <span>{st}</span>
              {count > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected ? 'bg-forest-900 text-cream-200' : 'bg-cream-200 text-stone-700'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Location Product Showcase */}
      {stateProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-cream-200 p-8">
          <span className="text-4xl block mb-2">📍</span>
          <h3 className="font-serif font-bold text-lg text-forest-950">
            No local kitchens in {selectedTabState} right now
          </h3>
          <p className="text-xs text-stone-700 mt-1 max-w-sm mx-auto">
            Try switching to another state like Kerala, Tamil Nadu, or Maharashtra to view fresh artisanal kitchens.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stateProducts.slice(0, 4).map((product) => (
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
    </section>
  );
};
