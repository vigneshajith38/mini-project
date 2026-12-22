import React, { useState, useEffect } from 'react';
import {
  Compass, Sparkles, Calendar, ArrowRight, Flame, Users, MapPin, Truck, Bell
} from 'lucide-react';
import { Product } from '../types';
import {
  fetchTasteOfHomeApi,
  fetchBatchDropsApi,
  fetchFestivalProductsApi,
} from '../services/api';
import { ProductCard } from './ProductCard';

interface TasteOfHomeAndFestivalsProps {
  wishlist: Product[];
  onToggleWishlist: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onSelectFestivalExplore: (festival: string) => void;
}

const ORIGIN_STATES = [
  'Kerala', 'Tamil Nadu', 'Maharashtra', 'Gujarat', 'Punjab',
  'West Bengal', 'Karnataka', 'Rajasthan', 'Andhra Pradesh', 'Telangana',
];

const DEST_CITIES = [
  'Bengaluru', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Kochi',
];

const FESTIVALS = [
  { key: 'Onam', label: '🌴 Onam Sadya & Upperi' },
  { key: 'Diwali', label: '🪔 Diwali Faral & Mithai' },
  { key: 'Pongal', label: '🌾 Pongal / Sankranti' },
  { key: 'Durga Puja', label: '🌺 Durga Puja Sweets' },
  { key: 'Christmas', label: '🎄 Plum Cakes & Wine' },
  { key: 'Holi', label: '🎨 Holi Gujiya & Snacks' },
];

export const TasteOfHomeAndFestivals: React.FC<TasteOfHomeAndFestivalsProps> = ({
  wishlist,
  onToggleWishlist,
  onSelectProduct,
  onSelectFestivalExplore,
}) => {
  const [activeTab, setActiveTab] = useState<'taste_of_home' | 'batch_drops' | 'festivals'>('taste_of_home');

  // Taste of Home State
  const [originState, setOriginState] = useState('Kerala');
  const [currentCity, setCurrentCity] = useState('Bengaluru');
  const [localMatches, setLocalMatches] = useState<Product[]>([]);
  const [homeShips, setHomeShips] = useState<Product[]>([]);
  const [loadingTaste, setLoadingTaste] = useState(false);

  // Batch Drops & Festivals State
  const [batchDrops, setBatchDrops] = useState<Product[]>([]);
  const [selectedFestival, setSelectedFestival] = useState('Diwali');
  const [festivalProducts, setFestivalProducts] = useState<Product[]>([]);

  const runTasteOfHome = async () => {
    setLoadingTaste(true);
    const res = await fetchTasteOfHomeApi(originState, currentCity);
    setLocalMatches(res.local_community_matches || []);
    setHomeShips(res.ships_from_home_state || []);
    setLoadingTaste(false);
  };

  useEffect(() => {
    runTasteOfHome();
    fetchBatchDropsApi().then(setBatchDrops);
  }, []);

  useEffect(() => {
    if (activeTab === 'festivals') {
      fetchFestivalProductsApi(selectedFestival).then(setFestivalProducts);
    }
  }, [activeTab, selectedFestival]);

  return (
    <section className="py-16 bg-gradient-to-b from-cream-50 to-cream-100/70 border-t border-cream-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header & Mode Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-terracotta-50 border border-terracotta-200 text-terracotta-700 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Unique to Yummora</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 tracking-tight">
              Taste of Home, Batch Drops & Festivals
            </h2>
            <p className="text-sm text-stone-700 mt-1 max-w-2xl">
              Match with regional cooks in your current city, reserve limited weekly batches, or pre-order festive delicacies.
            </p>
          </div>

          {/* Interactive Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('taste_of_home')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'taste_of_home'
                  ? 'bg-forest-800 text-cream-50 shadow-md'
                  : 'bg-white text-stone-700 border border-cream-300 hover:border-forest-700'
              }`}
            >
              <Compass className="w-4 h-4 text-amberGold-400" />
              <span>Taste of Home Matcher</span>
            </button>
            <button
              onClick={() => setActiveTab('batch_drops')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'batch_drops'
                  ? 'bg-forest-800 text-cream-50 shadow-md'
                  : 'bg-white text-stone-700 border border-cream-300 hover:border-forest-700'
              }`}
            >
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span>Live Batch Drops ({batchDrops.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('festivals')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'festivals'
                  ? 'bg-forest-800 text-cream-50 shadow-md'
                  : 'bg-white text-stone-700 border border-cream-300 hover:border-forest-700'
              }`}
            >
              <Flame className="w-4 h-4 text-terracotta-500" />
              <span>Festival Pre-Orders</span>
            </button>
          </div>
        </div>

        {/* TAB 1: TASTE OF HOME RELOCATION MATCHER */}
        {activeTab === 'taste_of_home' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-sm space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  I miss authentic homemade food from:
                </label>
                <select
                  value={originState}
                  onChange={(e) => setOriginState(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 text-xs font-semibold text-forest-950"
                >
                  {ORIGIN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  I currently live in (Destination City):
                </label>
                <input
                  type="text"
                  list="dest-cities-list"
                  value={currentCity}
                  onChange={(e) => setCurrentCity(e.target.value)}
                  placeholder="e.g. Bengaluru, Mumbai, Pune"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 text-xs font-semibold text-forest-950"
                />
                <datalist id="dest-cities-list">
                  {DEST_CITIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div className="md:col-span-2">
                <button
                  onClick={runTasteOfHome}
                  disabled={loadingTaste}
                  className="w-full py-2.5 px-4 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white text-xs font-bold transition shadow-sm flex items-center justify-center gap-1.5"
                >
                  <span>{loadingTaste ? 'Matching...' : 'Find Matches'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {localMatches.length === 0 && homeShips.length === 0 ? (
              <div className="p-8 rounded-2xl bg-cream-50 border border-dashed border-cream-300 text-center space-y-1.5">
                <MapPin className="w-6 h-6 text-terracotta-600 mx-auto" />
                <p className="font-serif font-bold text-base text-forest-950">
                  No approved {originState} kitchens matched for {currentCity || 'your city'} yet
                </p>
                <p className="text-xs text-stone-600 max-w-md mx-auto">
                  As approved home cooks from {originState} or community cooks in {currentCity} join Yummora, their dishes appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {localMatches.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-serif font-bold text-lg text-forest-950 flex items-center gap-2">
                      <Users className="w-4 h-4 text-emerald-700" />
                      <span>Community Home Cooks in {currentCity} making {originState} Food</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {localMatches.slice(0, 4).map((p) => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          isWishlisted={wishlist.some((w) => w.id === p.id)}
                          onToggleWishlist={onToggleWishlist}
                          onSelectProduct={onSelectProduct}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {homeShips.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-serif font-bold text-lg text-forest-950 flex items-center gap-2">
                      <Truck className="w-4 h-4 text-terracotta-600" />
                      <span>Native Kitchens in {originState} Shipping Pan-India</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {homeShips.slice(0, 4).map((p) => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          isWishlisted={wishlist.some((w) => w.id === p.id)}
                          onToggleWishlist={onToggleWishlist}
                          onSelectProduct={onSelectProduct}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LIVE BATCH DROPS */}
        {activeTab === 'batch_drops' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-sm space-y-6">
            {batchDrops.length === 0 ? (
              <div className="p-10 rounded-2xl bg-cream-50 border border-dashed border-cream-300 text-center space-y-2">
                <Bell className="w-7 h-7 text-amberGold-600 mx-auto" />
                <h4 className="font-serif font-bold text-lg text-forest-950">No Scheduled Batch Drops Active Yet</h4>
                <p className="text-xs text-stone-600 max-w-md mx-auto">
                  When approved sellers schedule limited weekly batches (e.g. "Friday Morning Sun-Cured Batch — 15 jars"), you can reserve slots or subscribe for WhatsApp alerts here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {batchDrops.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isWishlisted={wishlist.some((w) => w.id === p.id)}
                    onToggleWishlist={onToggleWishlist}
                    onSelectProduct={onSelectProduct}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REGIONAL FESTIVAL PRE-ORDERS */}
        {activeTab === 'festivals' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {FESTIVALS.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setSelectedFestival(f.key)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border transition ${
                      selectedFestival === f.key
                        ? 'bg-terracotta-600 text-white border-terracotta-600 shadow-xs'
                        : 'bg-cream-50 text-stone-700 border-cream-300 hover:border-terracotta-500'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => onSelectFestivalExplore(selectedFestival)}
                className="text-xs font-bold text-forest-900 hover:text-terracotta-600 flex items-center gap-1"
              >
                <span>Open {selectedFestival} Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {festivalProducts.length === 0 ? (
              <div className="p-10 rounded-2xl bg-cream-50 border border-dashed border-cream-300 text-center space-y-2">
                <Flame className="w-7 h-7 text-terracotta-600 mx-auto" />
                <h4 className="font-serif font-bold text-lg text-forest-950">
                  {selectedFestival} Pre-Orders Open Soon
                </h4>
                <p className="text-xs text-stone-600 max-w-md mx-auto">
                  Approved home cooks can tag seasonal gift boxes and festive specialties under {selectedFestival} from their Seller Dashboard.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {festivalProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isWishlisted={wishlist.some((w) => w.id === p.id)}
                    onToggleWishlist={onToggleWishlist}
                    onSelectProduct={onSelectProduct}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
