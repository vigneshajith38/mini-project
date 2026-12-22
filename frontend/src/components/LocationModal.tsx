import React, { useState, useEffect } from 'react';
import { X, MapPin, Check, Search, Globe2, Building2, Navigation, AlertCircle, Sparkles } from 'lucide-react';
import { LocationSummary } from '../types';
import { fetchAvailableStates, lookupPincode } from '../services/api';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  locations: LocationSummary[];
  activeState: string;
  activeCity: string;
  onSelectLocation: (state: string, city: string) => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  locations,
  activeState,
  activeCity,
  onSelectLocation,
}) => {
  const [activeTab, setActiveTab] = useState<'states' | 'pincode'>('states');
  const [searchTerm, setSearchTerm] = useState('');
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeResult, setPincodeResult] = useState<any>(null);
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [allStates, setAllStates] = useState<{ name: string; has_sellers: boolean; seller_count: number }[]>([]);
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      fetchAvailableStates().then((res) => {
        if (res && res.length > 0) setAllStates(res);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePincodeSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincodeInput.trim()) return;
    setPincodeLoading(true);
    setPincodeResult(null);

    const res = await lookupPincode(pincodeInput);
    setPincodeResult(res);
    setPincodeLoading(false);
  };

  const handleSelectPincodeLocation = (loc: any) => {
    onSelectLocation(loc.state, loc.city);
    onClose();
  };

  const filteredLocations = locations.filter((loc) => 
    loc.state.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loc.cities.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-cream-200 overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cream-200">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-forest-800 text-cream-50 flex items-center justify-center shadow-sm">
              <MapPin className="w-5 h-5 text-amberGold-400" />
            </div>
            <div>
              <h3 className="text-xl font-serif font-bold text-forest-950">
                Explore Food Across India
              </h3>
              <p className="text-xs text-stone-600">
                Discover authentic homemade delicacies by State, City, or PIN code
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-cream-100 text-stone-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2 p-1 rounded-2xl bg-cream-100 border border-cream-300 mt-4">
          <button
            type="button"
            onClick={() => setActiveTab('states')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'states' ? 'bg-white shadow text-forest-950' : 'text-stone-600'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-forest-800" />
            <span>Browse by State & City</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pincode')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'pincode' ? 'bg-white shadow text-forest-950' : 'text-stone-600'
            }`}
          >
            <Navigation className="w-3.5 h-3.5 text-terracotta-600" />
            <span>Search by PIN Code</span>
          </button>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* TAB 1: BROWSE BY STATE & CITY */}
        {/* ------------------------------------------------------------- */}
        {activeTab === 'states' && (
          <div className="flex flex-col flex-1 overflow-hidden mt-4 space-y-3">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search state or city (e.g. Kerala, Kochi, Madurai, Surat)..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
              />
              <Search className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
            </div>

            {/* Nationwide Option */}
            <button
              onClick={() => {
                onSelectLocation('', '');
                onClose();
              }}
              className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                !activeState && !activeCity
                  ? 'bg-forest-900 text-cream-50 border-forest-900 shadow-sm'
                  : 'bg-cream-50 hover:bg-cream-100 border-cream-200 text-forest-950'
              }`}
            >
              <div className="flex items-center gap-3">
                <Globe2 className="w-5 h-5 text-amberGold-400 shrink-0" />
                <div>
                  <span className="font-bold text-xs sm:text-sm block">All India (Pan-India Shipping)</span>
                  <span className={`text-[11px] ${!activeState ? 'text-cream-200' : 'text-stone-600'}`}>
                    Browse pickles, snacks, dry sweets & masalas shipped from kitchens nationwide
                  </span>
                </div>
              </div>
              {!activeState && !activeCity && <Check className="w-4 h-4 text-amberGold-400 shrink-0" />}
            </button>

            {/* State & City List */}
            <div className="overflow-y-auto pr-1 flex-1 space-y-3">
              <p className="text-[11px] uppercase font-bold text-stone-600 tracking-wider">
                States with Active Artisanal Kitchens ({filteredLocations.length})
              </p>

              {filteredLocations.map((loc) => {
                const isSelectedState = activeState.toLowerCase() === loc.state.toLowerCase();
                return (
                  <div key={loc.state} className="p-3.5 rounded-2xl border border-cream-200 bg-white shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => {
                          onSelectLocation(loc.state, '');
                          onClose();
                        }}
                        className={`font-serif font-bold text-sm text-left hover:text-forest-800 flex items-center gap-1.5 ${
                          isSelectedState && !activeCity ? 'text-forest-900 underline' : 'text-forest-950'
                        }`}
                      >
                        <span>{loc.state}</span>
                        {isSelectedState && !activeCity && <Check className="w-3.5 h-3.5 text-forest-800" />}
                      </button>
                      <span className="text-[11px] font-semibold text-stone-500 bg-cream-100 px-2 py-0.5 rounded-full">
                        {loc.seller_count} {loc.seller_count === 1 ? 'kitchen' : 'kitchens'}
                      </span>
                    </div>

                    {/* Cities in this state */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {loc.cities.map((city) => {
                        const isSelectedCity = activeCity.toLowerCase() === city.toLowerCase() && isSelectedState;
                        return (
                          <button
                            key={city}
                            onClick={() => {
                              onSelectLocation(loc.state, city);
                              onClose();
                            }}
                            className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 ${
                              isSelectedCity
                                ? 'bg-forest-800 text-cream-50 font-bold shadow-xs'
                                : 'bg-cream-100 hover:bg-cream-200 text-stone-800'
                            }`}
                          >
                            <span>{city}</span>
                            {isSelectedCity && <Check className="w-3 h-3 text-cream-50" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* TAB 2: SEARCH BY PIN CODE */}
        {/* ------------------------------------------------------------- */}
        {activeTab === 'pincode' && (
          <div className="flex flex-col flex-1 overflow-hidden mt-4 space-y-4">
            <form onSubmit={handlePincodeSearch} className="flex gap-2">
              <input
                type="text"
                required
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN code (e.g. 682036, 560001, 600001)..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-forest-800"
              />
              <button
                type="submit"
                disabled={pincodeLoading || pincodeInput.length !== 6}
                className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 disabled:opacity-50 text-cream-50 text-xs font-bold transition-colors"
              >
                {pincodeLoading ? 'Checking...' : 'Check PIN'}
              </button>
            </form>

            {/* Pincode Result Card */}
            {pincodeResult && (
              <div className="p-4 rounded-2xl bg-cream-50 border border-cream-300 space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-serif font-bold text-sm text-forest-950">
                      {pincodeResult.city}, {pincodeResult.state} ({pincodeResult.pincode})
                    </h4>
                    {pincodeResult.locality && (
                      <p className="text-xs text-stone-600">Area: {pincodeResult.locality}</p>
                    )}
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    pincodeResult.active_kitchens_present 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}>
                    {pincodeResult.active_kitchens_present ? 'Local Kitchens Active' : 'Pan-India Delivery Only'}
                  </span>
                </div>

                <p className="text-xs text-stone-700">
                  {pincodeResult.active_kitchens_present
                    ? `Great news! Home chefs are active in ${pincodeResult.city}. You can also order delicacies that ship across India.`
                    : `Home cooks from Kerala, Tamil Nadu, and across India ship directly to PIN ${pincodeResult.pincode}.`}
                </p>

                <button
                  type="button"
                  onClick={() => handleSelectPincodeLocation(pincodeResult)}
                  className="w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Set Delivery to {pincodeResult.city}, {pincodeResult.state}</span>
                </button>
              </div>
            )}

            {/* Common Metro Hubs */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block">
                Popular Delivery Hubs
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { name: 'Bengaluru (560001)', state: 'Karnataka', city: 'Bengaluru' },
                  { name: 'Kochi (682036)', state: 'Kerala', city: 'Kochi' },
                  { name: 'Chennai (600001)', state: 'Tamil Nadu', city: 'Chennai' },
                  { name: 'Mumbai (400001)', state: 'Maharashtra', city: 'Mumbai' },
                  { name: 'Kolkata (700001)', state: 'West Bengal', city: 'Kolkata' },
                  { name: 'Jaipur (302001)', state: 'Rajasthan', city: 'Jaipur' },
                ].map((hub) => (
                  <button
                    key={hub.name}
                    type="button"
                    onClick={() => {
                      onSelectLocation(hub.state, hub.city);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl border border-cream-200 bg-white hover:bg-cream-100 text-left text-xs font-semibold text-stone-800 transition-colors"
                  >
                    {hub.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
