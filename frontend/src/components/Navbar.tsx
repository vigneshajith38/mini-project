import React, { useState, useEffect } from 'react';
import {
  MapPin, Search, Heart, Globe, ChefHat, Sparkles, ChevronDown,
  Menu, X, Compass, Layers, Flame, Award, Store, Info, PhoneCall
} from 'lucide-react';

interface NavbarProps {
  activeState: string;
  activeCity: string;
  onOpenLocationModal: () => void;
  onNavigateHome: () => void;
  onNavigateExplore: () => void;
  onScrollToSection?: (sectionId: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  wishlistCount: number;
  onOpenWishlist: () => void;
  onOpenAuth: () => void;
  currentUser?: any;
  onNavigateSellerDashboard?: () => void;
  onNavigateAdminDashboard?: () => void;
  onOpenAdminLogin?: () => void;
  onOpenSellerRegister?: () => void;
  onOpenAboutUs?: () => void;
  onOpenContactUs?: () => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeState,
  activeCity,
  onOpenLocationModal,
  onNavigateHome,
  onNavigateExplore,
  onScrollToSection,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  wishlistCount,
  onOpenWishlist,
  onOpenAuth,
  currentUser,
  onNavigateSellerDashboard,
  onNavigateAdminDashboard,
  onOpenAdminLogin,
  onOpenSellerRegister,
  onOpenAboutUs,
  onOpenContactUs,
  onLogout,
}) => {
  const [selectedLang, setSelectedLang] = useState<'EN' | 'ML' | 'TA' | 'HI'>('EN');
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const languages = [
    { code: 'EN', name: 'English', native: 'English' },
    { code: 'ML', name: 'Malayalam', native: 'മലയാളം' },
    { code: 'TA', name: 'Tamil', native: 'தமிழ்' },
    { code: 'HI', name: 'Hindi', native: 'हिन्दी' },
  ];

  const handleNavClick = (sectionId: string) => {
    setIsMobileMenuOpen(false);
    if (onScrollToSection) {
      onScrollToSection(sectionId);
    } else {
      onNavigateExplore();
    }
  };

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${isScrolled
      ? 'bg-cream-50/95 backdrop-blur-md shadow-sm border-b border-cream-200'
      : 'bg-cream-50 border-b border-cream-200/80'
      }`}>
      {/* Top Heritage Notice Ribbon */}
      <div className="bg-forest-950 text-cream-100 text-[11px] py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2 border-b border-forest-900">
        <Sparkles className="w-3.5 h-3.5 text-amberGold-400 animate-pulse" />
        <span className="tracking-wide">Authentic homemade regional delicacies from certified home kitchens across India</span>
        <span className="hidden md:inline text-cream-400">|</span>
        <span className="hidden md:inline text-amberGold-400 font-semibold">100% Preservative Free</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Logo & Editorial Emblem */}
          <div
            onClick={onNavigateHome}
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-forest-800 to-forest-900 text-cream-50 flex items-center justify-center shadow-md group-hover:scale-105 transition-all duration-300 border border-forest-700">
              <span className="text-2xl transform -rotate-6 group-hover:rotate-0 transition-transform">🍛</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif text-2xl font-bold tracking-tight text-forest-950">
                  Yummora
                </span>
                <span className="text-[9px] uppercase tracking-widest font-bold px-1.5 py-0.5 rounded-full bg-terracotta-100 text-terracotta-700 border border-terracotta-200">
                  Artisanal
                </span>
              </div>
              <p className="text-[10px] text-stone-700 font-sans tracking-wider uppercase font-semibold hidden sm:block">
                Homemade Happiness, Delivered.
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1 text-xs font-semibold text-forest-950">
            <button
              onClick={() => handleNavClick('categories-section')}
              className="px-3 py-2 rounded-xl hover:bg-cream-200/60 transition-colors flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-forest-700" />
              <span>Categories</span>
            </button>

            <button
              onClick={() => handleNavClick('trending-section')}
              className="px-3 py-2 rounded-xl hover:bg-cream-200/60 transition-colors flex items-center gap-1.5"
            >
              <Flame className="w-3.5 h-3.5 text-terracotta-600" />
              <span>Trending</span>
            </button>

            <button
              onClick={() => handleNavClick('regional-india-section')}
              className="px-3 py-2 rounded-xl hover:bg-cream-200/60 transition-colors flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-forest-800" />
              <span>Food Across India</span>
            </button>

            <button
              onClick={() => handleNavClick('hidden-gems-section')}
              className="px-3 py-2 rounded-xl hover:bg-cream-200/60 transition-colors flex items-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5 text-amberGold-600" />
              <span>Hidden Gems</span>
            </button>

            <button
              onClick={onNavigateExplore}
              className="px-3 py-2 rounded-xl hover:bg-cream-200/60 text-terracotta-700 font-bold transition-colors"
            >
              Explore All
            </button>

            {onOpenAboutUs && (
              <button
                onClick={onOpenAboutUs}
                className="px-2.5 py-2 rounded-xl hover:bg-cream-200/60 text-forest-950 transition-colors"
              >
                About Us
              </button>
            )}

            {onOpenContactUs && (
              <button
                onClick={onOpenContactUs}
                className="px-2.5 py-2 rounded-xl hover:bg-cream-200/60 text-forest-950 transition-colors"
              >
                Contact
              </button>
            )}
          </nav>

          {/* Location Selector Pill */}
          <button
            onClick={onOpenLocationModal}
            className="flex items-center gap-2 py-2 px-3.5 rounded-full bg-cream-100 hover:bg-cream-200/80 border border-cream-300 text-forest-950 transition-all text-xs font-medium shadow-sm hover:border-terracotta-500 shrink-0"
          >
            <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-xs">
              <MapPin className="w-3.5 h-3.5 text-terracotta-600" />
            </div>
            <div className="text-left hidden sm:block">
              <span className="block text-[9px] uppercase tracking-wider text-stone-600 leading-none font-bold">
                Location
              </span>
              <span className="font-semibold text-forest-950 truncate max-w-[120px] lg:max-w-[140px] block text-xs">
                {activeCity ? `${activeCity}, ${activeState}` : activeState ? activeState : 'All India (Explore)'}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-stone-600 ml-0.5" />
          </button>

          {/* Right Action Icons & Auth */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Search Input Trigger (Desktop) */}
            <div className="hidden lg:flex items-center relative w-48 xl:w-56">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onSearchSubmit()}
                placeholder="Search food, states..."
                className="w-full pl-8 pr-3 py-1.5 rounded-full bg-white border border-cream-300 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800 placeholder:text-stone-600 shadow-inner"
              />
              <Search
                onClick={onSearchSubmit}
                className="w-3.5 h-3.5 text-stone-600 absolute left-2.5 top-2.5 cursor-pointer hover:text-forest-800"
              />
            </div>

            {/* Language Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-1.5 p-2 rounded-full hover:bg-cream-200/70 text-stone-700 text-xs font-bold border border-cream-300 bg-white shadow-xs"
                title="Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-forest-800" />
                <span>{selectedLang}</span>
              </button>

              {isLangOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-xl border border-cream-200 py-1.5 z-50 animate-fadeIn">
                  <div className="px-3 py-1 text-[10px] font-bold text-stone-600 uppercase tracking-wider">
                    Select Language
                  </div>
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setSelectedLang(lang.code as any);
                        setIsLangOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-cream-50 transition-colors ${selectedLang === lang.code ? 'font-bold text-forest-900 bg-cream-100' : 'text-stone-700'
                        }`}
                    >
                      <span>{lang.name}</span>
                      <span className="text-[11px] text-stone-600 font-normal">{lang.native}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              onClick={onOpenWishlist}
              className="relative p-2.5 rounded-full hover:bg-cream-200/70 text-stone-700 transition-colors border border-cream-300 bg-white shadow-xs"
              title="Saved Favourites"
            >
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-terracotta-600 text-terracotta-600' : 'text-stone-700'}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-terracotta-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* User Profile / Seller Page Icon CTA */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                {currentUser.role !== 'seller' && (
                  <button
                    onClick={onOpenSellerRegister || onOpenAuth}
                    title="Open Seller Page / Become a Home Chef"
                    className="flex items-center gap-1.5 bg-forest-800 hover:bg-forest-900 text-cream-50 px-3 py-2 rounded-full text-xs font-bold transition-all shadow-sm hover:shadow border border-forest-700"
                  >
                    <Store className="w-4 h-4 text-amberGold-400 shrink-0" />
                    <span className="hidden sm:inline">Seller Page</span>
                  </button>
                )}
                {currentUser.role === 'admin' && (
                  <button
                    onClick={onNavigateAdminDashboard}
                    className="flex items-center gap-1.5 bg-stone-900 hover:bg-stone-950 text-amber-300 border border-amber-400/40 px-3 py-2 rounded-full text-xs font-bold transition-all shadow-sm hover:shadow"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Admin Portal</span>
                    <span className="sm:hidden">Admin</span>
                  </button>
                )}
                {currentUser.role === 'seller' && (
                  <button
                    onClick={onNavigateSellerDashboard}
                    title="Open My Seller Page"
                    className="flex items-center gap-1.5 bg-forest-800 hover:bg-forest-900 text-cream-50 px-3.5 py-2 rounded-full text-xs font-bold transition-all shadow-sm hover:shadow border border-forest-700"
                  >
                    <Store className="w-4 h-4 text-amberGold-400 shrink-0" />
                    <span className="hidden sm:inline">Seller Page</span>
                  </button>
                )}
                <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-cream-200/60 border border-cream-300 text-xs">
                  <span className="hidden md:inline font-bold text-forest-950 truncate max-w-[90px]">
                    {currentUser.full_name || currentUser.name || 'Account'}
                  </span>
                  <button
                    onClick={onLogout}
                    className="text-[11px] text-terracotta-700 hover:underline font-bold"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenAuth}
                  className="flex items-center gap-1.5 bg-white hover:bg-cream-100 text-forest-950 border border-cream-300 px-3.5 py-2 rounded-full text-xs font-bold transition-all shadow-xs"
                >
                  <span>Sign In</span>
                </button>
                <button
                  onClick={onOpenSellerRegister || onOpenAuth}
                  title="Open Seller Page / Become a Seller"
                  className="flex items-center gap-1.5 bg-forest-800 hover:bg-forest-900 text-cream-50 px-3.5 py-2 rounded-full text-xs font-bold transition-all shadow-sm hover:shadow border border-forest-700"
                >
                  <Store className="w-4 h-4 text-amberGold-400 shrink-0" />
                  <span className="hidden sm:inline">Seller Page</span>
                </button>
                {onOpenAdminLogin && (
                  <button
                    onClick={onOpenAdminLogin}
                    className="p-2 rounded-full hover:bg-cream-200 text-stone-600 hover:text-stone-900 transition"
                    title="Operations Control / Admin Login"
                  >
                    <Award className="w-4 h-4 text-amber-700" />
                  </button>
                )}
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl hover:bg-cream-200/70 text-forest-950 xl:hidden border border-cream-300"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="xl:hidden pb-4 pt-2 border-t border-cream-200 animate-fadeIn space-y-2">
            <div className="relative mb-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    onSearchSubmit();
                    setIsMobileMenuOpen(false);
                  }
                }}
                placeholder="Search dishes, sweets, masalas..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-cream-300 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800 placeholder:text-stone-600"
              />
              <Search className="w-4 h-4 text-stone-600 absolute left-3 top-2.5" />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <button
                onClick={() => handleNavClick('categories-section')}
                className="p-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-left text-forest-950 flex items-center gap-2"
              >
                <Layers className="w-4 h-4 text-forest-700" />
                <span>Categories</span>
              </button>
              <button
                onClick={() => handleNavClick('trending-section')}
                className="p-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-left text-forest-950 flex items-center gap-2"
              >
                <Flame className="w-4 h-4 text-terracotta-600" />
                <span>Trending Now</span>
              </button>
              <button
                onClick={() => handleNavClick('regional-india-section')}
                className="p-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-left text-forest-950 flex items-center gap-2"
              >
                <Compass className="w-4 h-4 text-forest-800" />
                <span>Food Across India</span>
              </button>
              <button
                onClick={() => handleNavClick('hidden-gems-section')}
                className="p-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-left text-forest-950 flex items-center gap-2"
              >
                <Award className="w-4 h-4 text-amberGold-600" />
                <span>Hidden Gems</span>
              </button>
              {onOpenAboutUs && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAboutUs();
                  }}
                  className="p-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-left text-forest-950 flex items-center gap-2"
                >
                  <Info className="w-4 h-4 text-forest-800" />
                  <span>About Us</span>
                </button>
              )}
              {onOpenContactUs && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenContactUs();
                  }}
                  className="p-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-left text-forest-950 flex items-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-terracotta-600" />
                  <span>Contact Us</span>
                </button>
              )}
              {currentUser?.role !== 'seller' && onOpenSellerRegister && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenSellerRegister();
                  }}
                  className="col-span-2 p-2.5 rounded-xl bg-forest-800 text-cream-50 text-left flex items-center justify-center gap-2 font-bold"
                >
                  <Store className="w-4 h-4 text-amberGold-400" />
                  <span>Open Seller Page (Become a Home Cook)</span>
                </button>
              )}
              {currentUser?.role === 'seller' && onNavigateSellerDashboard && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onNavigateSellerDashboard();
                  }}
                  className="col-span-2 p-2.5 rounded-xl bg-forest-800 text-cream-50 text-left flex items-center justify-center gap-2 font-bold"
                >
                  <Store className="w-4 h-4 text-amberGold-400" />
                  <span>My Seller Page (Dashboard)</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
