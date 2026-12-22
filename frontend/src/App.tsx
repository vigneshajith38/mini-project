import React, { useState, useEffect } from 'react';
import { 
  fetchCategories, 
  fetchProducts, 
  fetchSellers, 
  fetchLocationsSummary, 
  smartSearch,
  fetchUserWishlistApi,
  addToWishlistApi,
  removeFromWishlistApi,
  fetchProductBySlug,
  createGroupOrderApi,
  fetchGroupOrderApi,
  fetchCurrentUserApi
} from './services/api';
import { Category, Product, Seller, LocationSummary, ProductFilterParams, GroupOrderOut } from './types';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CategoryExplorer } from './components/CategoryExplorer';
import { TrendingNow } from './components/TrendingNow';
import { DiscoverNearYou } from './components/DiscoverNearYou';
import { TasteOfHomeAndFestivals } from './components/TasteOfHomeAndFestivals';
import { GroupOrderModal } from './components/GroupOrderModal';
import { FoodAcrossIndia } from './components/FoodAcrossIndia';
import { HiddenGems } from './components/HiddenGems';
import { MeetHomeCooks } from './components/MeetHomeCooks';
import { ExploreByCraving } from './components/ExploreByCraving';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { ProductDetailsPage } from './components/ProductDetailsPage';
import { SellerStorefront } from './components/SellerStorefront';
import { SellerDashboard } from './components/SellerDashboard';
import { SellerRegisterPage } from './components/SellerRegisterPage';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginPage } from './components/AdminLoginPage';
import { LocationModal } from './components/LocationModal';
import { ExploreFilters } from './components/ExploreFilters';
import { WishlistModal } from './components/WishlistModal';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { AboutUsPage } from './components/AboutUsPage';
import { ContactUsPage } from './components/ContactUsPage';
import { Sparkles, ArrowRight, ShieldCheck, Heart, ChefHat, Search, SlidersHorizontal, ArrowLeft } from 'lucide-react';

export type ActiveView = 'home' | 'explore' | 'product' | 'seller' | 'seller-dashboard' | 'seller-register' | 'admin' | 'admin-login' | 'about-us' | 'contact-us';

export function App() {
  // Navigation & View
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedSellerSlug, setSelectedSellerSlug] = useState<string | null>(null);
  
  // Location States
  const [activeState, setActiveState] = useState<string>('');
  const [activeCity, setActiveCity] = useState<string>('');
  const [locations, setLocations] = useState<LocationSummary[]>([]);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<ProductFilterParams>({
    sort_by: 'featured',
  });
  const [smartIntent, setSmartIntent] = useState<any>(null);
  const [suggestedGiftBox, setSuggestedGiftBox] = useState<{
    title: string;
    theme: string;
    combo_total: number;
    same_kitchen: boolean;
    items: Product[];
  } | null>(null);
  const [activeGroupOrder, setActiveGroupOrder] = useState<GroupOrderOut | null>(null);
  const [isGroupOrderModalOpen, setIsGroupOrderModalOpen] = useState(false);

  // Data
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Modals & Details
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [currentUser, setCurrentUser] = useState<any>(null);

  const openAuthModal = (mode: 'login' | 'register' | 'forgot' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  // Wishlist persisted in localStorage
  const [wishlist, setWishlist] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('yummora_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Initial Data Load
  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      const [cats, locs, sels] = await Promise.all([
        fetchCategories(),
        fetchLocationsSummary(),
        fetchSellers(),
      ]);
      setCategories(cats);
      setLocations(locs);
      setSellers(sels);
      setLoading(false);
    };

    initData();

    // Check & verify user session against backend
    const savedUser = localStorage.getItem('yummora_user');
    const savedToken = localStorage.getItem('yummora_token');
    if (savedUser && savedToken) {
      try {
        const u = JSON.parse(savedUser);
        setCurrentUser(u);
        fetchCurrentUserApi().then((freshUser) => {
          if (!freshUser) {
            localStorage.removeItem('yummora_token');
            localStorage.removeItem('yummora_user');
            setCurrentUser(null);
            return;
          }
          setCurrentUser(freshUser);
          localStorage.setItem('yummora_user', JSON.stringify(freshUser));
          fetchUserWishlistApi().then((serverItems) => {
            if (serverItems && serverItems.length > 0) {
              setWishlist(serverItems);
              localStorage.setItem('yummora_wishlist', JSON.stringify(serverItems));
            }
          });
        });
      } catch {
        localStorage.removeItem('yummora_token');
        localStorage.removeItem('yummora_user');
      }
    } else if (savedUser || savedToken) {
      localStorage.removeItem('yummora_token');
      localStorage.removeItem('yummora_user');
    }

    const handleSessionExpired = () => {
      setCurrentUser(null);
    };
    window.addEventListener('yummora-session-expired', handleSessionExpired);

    // Check URL parameters for direct deep-linking
    const urlParams = new URLSearchParams(window.location.search);
    const prodParam = urlParams.get('product');
    const sellerParam = urlParams.get('seller');
    const viewParam = urlParams.get('view');
    const groupParam = urlParams.get('group');

    if (groupParam) {
      fetchGroupOrderApi(groupParam).then((go) => {
        if (go) {
          setActiveGroupOrder(go);
          setIsGroupOrderModalOpen(true);
        }
      });
    }

    if (prodParam) {
      fetchProductBySlug(prodParam).then((p) => {
        if (p) {
          setSelectedProduct(p);
          setActiveView('product');
        }
      });
    } else if (sellerParam) {
      setSelectedSellerSlug(sellerParam);
      setActiveView('seller');
    } else if (viewParam === 'seller-dashboard') {
      setActiveView('seller-dashboard');
    } else if (viewParam === 'seller-register') {
      setActiveView('seller-register');
    } else if (viewParam === 'admin') {
      setActiveView('admin');
    } else if (viewParam === 'admin-login') {
      setActiveView('admin-login');
    } else if (viewParam === 'about-us') {
      setActiveView('about-us');
    } else if (viewParam === 'contact-us') {
      setActiveView('contact-us');
    }

    return () => {
      window.removeEventListener('yummora-session-expired', handleSessionExpired);
    };
  }, []);

  // Fetch Products whenever filters, state, city change
  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      const params: ProductFilterParams = {
        ...filters,
        state: activeState || filters.state,
        city: activeCity || filters.city,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const prods = await fetchProducts(params);
      setProducts(prods);
      setLoading(false);
    };

    loadProducts();
  }, [filters, activeState, activeCity]);

  // Handle Search Submission (triggers AI smart search or filtered query)
  const handleSearchSubmit = async () => {
    if (!searchQuery.trim()) {
      setSmartIntent(null);
      setSuggestedGiftBox(null);
      setFilters((prev) => ({ ...prev, search: undefined }));
      return;
    }

    setLoading(true);
    const smartRes = await smartSearch(searchQuery);
    if (smartRes && smartRes.results && smartRes.results.length > 0) {
      setProducts(smartRes.results);
      setSmartIntent(smartRes.extracted_intent);
      setSuggestedGiftBox(smartRes.suggested_gift_box || null);
    } else {
      // Fallback
      setSmartIntent(null);
      setSuggestedGiftBox(null);
      setFilters((prev) => ({ ...prev, search: searchQuery }));
    }
    setActiveView('explore');
    setLoading(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartGroupOrder = async (
    sellerId: number,
    initialProduct?: Product,
    customizationNote?: string
  ) => {
    const organizer =
      currentUser?.full_name ||
      prompt('Enter your name to start the Group Order pool:') ||
      'Organizer';
    const city =
      activeCity ||
      prompt('Enter your delivery city (e.g. Bengaluru, Mumbai):') ||
      'Bengaluru';
    try {
      const go = await createGroupOrderApi({
        seller_id: sellerId,
        organizer_name: organizer,
        delivery_city: city,
        initial_product_id: initialProduct?.id,
        initial_quantity: 1,
        initial_customization: customizationNote,
      });
      setActiveGroupOrder(go);
      setIsGroupOrderModalOpen(true);
    } catch (err: any) {
      alert(err.message || 'Could not create group order (seller must be approved).');
    }
  };

  // Toggle Wishlist with server persistence for authenticated users
  const handleToggleWishlist = async (product: Product) => {
    const exists = wishlist.some((p) => p.id === product.id);
    let updated: Product[];
    if (exists) {
      updated = wishlist.filter((p) => p.id !== product.id);
      if (currentUser) {
        await removeFromWishlistApi(product.id);
      }
    } else {
      updated = [...wishlist, product];
      if (currentUser) {
        await addToWishlistApi(product.id);
      }
    }
    setWishlist(updated);
    localStorage.setItem('yummora_wishlist', JSON.stringify(updated));
  };

  // Filter Changes
  const handleChangeFilter = (key: keyof ProductFilterParams, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === '' ? undefined : value,
    }));
  };

  const handleResetFilters = () => {
    setFilters({ sort_by: 'featured' });
    setSearchQuery('');
    setSmartIntent(null);
    setSuggestedGiftBox(null);
    setActiveState('');
    setActiveCity('');
  };

  // Category selection handler
  const handleSelectCategory = (slug: string) => {
    setFilters((prev) => ({
      ...prev,
      category_slug: slug || undefined,
    }));
    setActiveView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Craving selection handler
  const handleSelectCraving = (queryText: string, dietary?: string, categorySlug?: string) => {
    setSearchQuery(queryText);
    setFilters((prev) => ({
      ...prev,
      category_slug: categorySlug || prev.category_slug,
      dietary: dietary || prev.dietary,
    }));
    setActiveView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open Full Product Details Page
  const handleOpenProduct = (productOrSlug: Product | string) => {
    if (typeof productOrSlug === 'string') {
      fetchProductBySlug(productOrSlug).then((p) => {
        if (p) {
          setSelectedProduct(p);
          setActiveView('product');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      return;
    }
    setSelectedProduct(productOrSlug);
    setActiveView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open Seller Storefront
  const handleOpenSeller = (sellerSlug: string) => {
    setSelectedSellerSlug(sellerSlug);
    setActiveView('seller');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Smooth scroll helper for navbar links
  const handleScrollToSection = (sectionId: string) => {
    if (activeView !== 'home') {
      setActiveView('home');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem('yummora_token');
    localStorage.removeItem('yummora_user');
    setCurrentUser(null);
    if (activeView === 'seller-dashboard') {
      setActiveView('home');
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col selection:bg-terracotta-100 selection:text-terracotta-900">
      {/* 1. NAVBAR */}
      <Navbar
        activeState={activeState}
        activeCity={activeCity}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
        onNavigateHome={() => {
          setActiveView('home');
          setSelectedProduct(null);
          setSelectedSellerSlug(null);
          handleResetFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateExplore={() => {
          setActiveView('explore');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onScrollToSection={handleScrollToSection}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistModalOpen(true)}
        onOpenAuth={() => openAuthModal('login')}
        currentUser={currentUser}
        onNavigateSellerDashboard={() => {
          setActiveView('seller-dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateAdminDashboard={() => {
          if (currentUser?.role === 'admin') {
            setActiveView('admin');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            setActiveView('admin-login');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onOpenAdminLogin={() => {
          setActiveView('admin-login');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSellerRegister={() => {
          setActiveView('seller-register');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAboutUs={() => {
          setActiveView('about-us');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenContactUs={() => {
          setActiveView('contact-us');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
      />

      {/* Main View Switcher */}
      <main className="flex-1">
        {/* VIEW 1: HOME PAGE */}
        {activeView === 'home' && (
          <>
            {/* 2. HERO SECTION */}
            <Hero
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSearchSubmit={handleSearchSubmit}
              onSelectState={(st) => {
                setActiveState(st);
                setActiveCity('');
                setActiveView('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateExplore={() => {
                setActiveView('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenAuth={() => {
                setActiveView('seller-register');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              isSellerLoggedIn={currentUser?.role === 'seller'}
              onOpenSellerDashboard={() => {
                setActiveView('seller-dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenLocationModal={() => setIsLocationModalOpen(true)}
              onSelectProductByTitle={(title) => {
                const prod = products.find((p) => p.title.toLowerCase().includes(title.toLowerCase()));
                if (prod) handleOpenProduct(prod);
              }}
            />

            {/* 3. CATEGORY EXPLORER */}
            <CategoryExplorer
              categories={categories}
              selectedCategory={filters.category_slug || ''}
              onSelectCategory={handleSelectCategory}
              onNavigateExplore={() => {
                setActiveView('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* 4. TRENDING NOW */}
            <TrendingNow
              products={products}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleOpenProduct}
              onNavigateExplore={() => {
                setActiveView('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* 5. DISCOVER NEAR YOU (Location-Aware Section) */}
            <DiscoverNearYou
              products={products}
              locations={locations}
              wishlist={wishlist}
              activeState={activeState}
              activeCity={activeCity}
              onSelectLocation={(st, city) => {
                setActiveState(st);
                setActiveCity(city);
              }}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleOpenProduct}
              onOpenLocationModal={() => setIsLocationModalOpen(true)}
            />

            {/* 6. TASTE OF HOME, BATCH DROPS & FESTIVALS */}
            <TasteOfHomeAndFestivals
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleOpenProduct}
              onSelectFestivalExplore={(fest) => {
                setFilters((prev) => ({ ...prev, festival_tag: fest }));
                setActiveView('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* 7. FOOD ACROSS INDIA */}
            <FoodAcrossIndia
              onSelectState={(st) => {
                setActiveState(st);
                setActiveCity('');
                setActiveView('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateExplore={() => {
                setActiveView('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* 7. HIDDEN GEMS */}
            <HiddenGems
              products={products}
              onSelectProduct={handleOpenProduct}
              onToggleWishlist={handleToggleWishlist}
              wishlist={wishlist}
            />

            {/* 8. MEET THE HOME COOKS */}
            <MeetHomeCooks
              sellers={sellers}
              onSelectSeller={(slug) => handleOpenSeller(slug)}
              onOpenAuth={() => {
                setActiveView('seller-register');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* 9. EXPLORE BY CRAVING */}
            <ExploreByCraving
              onSelectCraving={handleSelectCraving}
            />
          </>
        )}

        {/* VIEW 2: EXPLORE CATALOG VIEW */}
        {activeView === 'explore' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header & Breadcrumb */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-cream-200 gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-stone-700 mb-1.5">
                  <button 
                    onClick={() => {
                      setActiveView('home');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }} 
                    className="hover:text-forest-900 font-bold flex items-center gap-1 text-forest-800"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Home</span>
                  </button>
                  <span>/</span>
                  <span className="font-semibold text-stone-900">Explore Food</span>
                  {filters.category_slug && (
                    <>
                      <span>/</span>
                      <span className="capitalize text-forest-900 font-bold">
                        {filters.category_slug.replace('-', ' ')}
                      </span>
                    </>
                  )}
                </div>
                <h1 className="font-serif font-bold text-2xl sm:text-3xl text-forest-950">
                  {smartIntent?.category ? `${smartIntent.category} Discoveries` : 'Explore Homemade Delicacies'}
                </h1>
                <p className="text-xs text-stone-700 mt-1">
                  Showing {products.length} verified artisanal food products across India
                </p>
              </div>

              {/* Active Filter Chips & Reset */}
              <div className="flex items-center gap-2 flex-wrap">
                {(filters.category_slug || filters.dietary || filters.cuisine || activeState || activeCity || searchQuery) && (
                  <button
                    onClick={handleResetFilters}
                    className="text-xs font-bold text-terracotta-700 bg-terracotta-50 hover:bg-terracotta-100 border border-terracotta-200 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1"
                  >
                    <span>Clear All Filters</span>
                  </button>
                )}
              </div>
            </div>

            {/* Smart Search Extracted Intent Banner */}
            {smartIntent && (
              <div className="mb-6 p-4 rounded-2xl bg-forest-900 text-cream-50 flex items-start gap-3 shadow-sm border border-forest-800 animate-fadeIn">
                <Sparkles className="w-5 h-5 text-amberGold-400 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-sm text-cream-100">
                    Smart AI Intent Matched: "{searchQuery}"
                  </p>
                  <p className="text-cream-300">
                    {smartIntent.product_type && `Item: ${smartIntent.product_type} • `}
                    {smartIntent.dietary && `Diet: ${smartIntent.dietary} • `}
                    {smartIntent.cuisine && `Cuisine: ${smartIntent.cuisine} • `}
                    {smartIntent.origin_state && `Origin: ${smartIntent.origin_state} • `}
                    {smartIntent.destination_location && `Deliver to: ${smartIntent.destination_location} • `}
                    {smartIntent.max_budget && `Budget: Under ₹${smartIntent.max_budget} • `}
                    {smartIntent.occasion && `Occasion: ${smartIntent.occasion} • `}
                    {smartIntent.cravings && smartIntent.cravings.length > 0 && `Craving: ${smartIntent.cravings.join(', ')}`}
                  </p>
                </div>
              </div>
            )}

            {/* AI Smart Gift Box & Dietary Pairing Suggestion */}
            {suggestedGiftBox && suggestedGiftBox.items.length >= 2 && (
              <div className="mb-6 p-5 rounded-3xl bg-gradient-to-r from-amber-50 via-cream-100 to-emerald-50 border border-amber-300 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta-700 block">
                      AI Smart Pairing • {suggestedGiftBox.theme}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-forest-950">
                      {suggestedGiftBox.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-xl font-bold text-forest-950">
                      Box Total: ₹{suggestedGiftBox.combo_total}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {suggestedGiftBox.items.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleOpenProduct(item)}
                      className="cursor-pointer bg-white rounded-2xl p-3 border border-cream-300 hover:border-terracotta-500 flex items-center gap-3 transition"
                    >
                      <img
                        src={item.images.split(',')[0].trim()}
                        alt={item.title}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-xs text-forest-950 truncate">{item.title}</h4>
                        <p className="text-[11px] text-stone-600 truncate">{item.seller?.brand_name}</p>
                        <span className="text-xs font-bold text-emerald-800">₹{item.discount_price || item.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Layout Grid: Sidebar + Product Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Sidebar Filters */}
              <div className="lg:col-span-1">
                <ExploreFilters
                  categories={categories}
                  filters={filters}
                  onChangeFilter={handleChangeFilter}
                  onResetFilters={handleResetFilters}
                  totalResults={products.length}
                />
              </div>

              {/* Product Grid */}
              <div className="lg:col-span-3">
                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div key={n} className="rounded-3xl bg-cream-100/60 p-4 border border-cream-200 animate-pulse h-80" />
                    ))}
                  </div>
                ) : products.length === 0 ? (
                  <div className="bg-white rounded-3xl p-12 text-center border border-cream-200 shadow-sm space-y-4">
                    <div className="w-16 h-16 rounded-full bg-cream-100 text-stone-600 flex items-center justify-center mx-auto text-2xl">
                      🍲
                    </div>
                    <h3 className="font-serif font-bold text-lg text-forest-950">
                      No matching delicacies found
                    </h3>
                    <p className="text-xs text-stone-700 max-w-sm mx-auto">
                      Try removing some filters, selecting a different region, or searching for other homemade cravings.
                    </p>
                    <button
                      onClick={handleResetFilters}
                      className="px-5 py-2.5 rounded-full bg-forest-800 text-cream-50 font-bold text-xs hover:bg-forest-900 transition-colors"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isWishlisted={wishlist.some((w) => w.id === product.id)}
                        onToggleWishlist={handleToggleWishlist}
                        onSelectProduct={handleOpenProduct}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: FULL PRODUCT DETAILS PAGE */}
        {activeView === 'product' && selectedProduct && (
          <ProductDetailsPage
            product={selectedProduct}
            onBack={() => {
              setActiveView('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectSeller={(slug) => handleOpenSeller(slug)}
            isWishlisted={wishlist.some((w) => w.id === selectedProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={handleOpenProduct}
            similarProducts={products.filter((p) => p.id !== selectedProduct.id)}
            onStartGroupOrder={(prod, note) =>
              handleStartGroupOrder(prod.seller_id, prod, note)
            }
          />
        )}

        {/* VIEW 4: SELLER STOREFRONT */}
        {activeView === 'seller' && selectedSellerSlug && (
          <SellerStorefront
            sellerSlug={selectedSellerSlug}
            onBack={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectProduct={handleOpenProduct}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onStartGroupOrder={(sel) => handleStartGroupOrder(sel.id)}
          />
        )}

        {/* VIEW 5: SELLER DASHBOARD */}
        {activeView === 'seller-dashboard' && (
          <SellerDashboard
            onBackToMarketplace={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onViewProductLive={handleOpenProduct}
            onViewStorefrontLive={(slug) => handleOpenSeller(slug)}
            onOpenAuth={() => openAuthModal('login')}
            onOpenForgotPassword={() => openAuthModal('forgot')}
          />
        )}

        {/* VIEW 6: ADMIN OPERATIONS & TRUST DASHBOARD */}
        {activeView === 'admin' && (
          currentUser?.role === 'admin' ? (
            <AdminDashboard
              onBackToHome={() => {
                setActiveView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onViewProduct={(slug) => handleOpenProduct(slug)}
              onViewSeller={(slug) => handleOpenSeller(slug)}
            />
          ) : (
            <div className="max-w-xl mx-auto py-24 px-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-red-100 text-red-700 flex items-center justify-center mx-auto text-2xl font-bold">
                ⚠️
              </div>
              <h2 className="font-serif text-2xl font-bold text-stone-900">Access Restricted</h2>
              <p className="text-sm text-stone-600">
                Administrative privileges are required to access Yummora Operations Control. Please sign in with an authorized administrator account.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={() => setActiveView('admin-login')}
                  className="px-5 py-2.5 rounded-full bg-forest-800 text-white text-xs font-bold hover:bg-forest-900 transition"
                >
                  Go to Admin Login Page
                </button>
                <button
                  onClick={() => setActiveView('home')}
                  className="px-5 py-2.5 rounded-full bg-stone-200 text-stone-800 text-xs font-bold hover:bg-stone-300 transition"
                >
                  Return to Home
                </button>
              </div>
            </div>
          )
        )}

        {/* VIEW 7: DEDICATED ADMIN LOGIN PAGE */}
        {activeView === 'admin-login' && (
          <AdminLoginPage
            onBackToHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLoginSuccess={(user) => {
              setCurrentUser(user);
              setActiveView('admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* VIEW 8: DEDICATED SELLER SIGN UP & KYC PAGE */}
        {activeView === 'seller-register' && (
          <SellerRegisterPage
            onBackToHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenLogin={() => openAuthModal('login')}
            onOpenForgotPassword={() => openAuthModal('forgot')}
            onRegisterSuccess={(user) => {
              setCurrentUser(user);
              setActiveView('seller-dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* VIEW 9: ABOUT US PAGE */}
        {activeView === 'about-us' && (
          <AboutUsPage
            onBackToHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateExplore={() => {
              setActiveView('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSellerPage={() => {
              setActiveView(currentUser?.role === 'seller' ? 'seller-dashboard' : 'seller-register');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenContactUs={() => {
              setActiveView('contact-us');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* VIEW 10: CONTACT US PAGE */}
        {activeView === 'contact-us' && (
          <ContactUsPage
            onBackToHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAboutUs={() => {
              setActiveView('about-us');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {/* FOOTER */}
      {activeView !== 'admin-login' && (
        <Footer
          onOpenAdminLogin={() => {
            setActiveView('admin-login');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAboutUs={() => {
            setActiveView('about-us');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenContactUs={() => {
            setActiveView('contact-us');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenSellerPage={() => {
            setActiveView(currentUser?.role === 'seller' ? 'seller-dashboard' : 'seller-register');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* MODALS */}
      <ProductModal
        product={null}
        onClose={() => setSelectedProduct(null)}
        isWishlisted={false}
        onToggleWishlist={handleToggleWishlist}
        onSelectSeller={(slug) => handleOpenSeller(slug)}
      />

      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        locations={locations}
        activeState={activeState}
        activeCity={activeCity}
        onSelectLocation={(state, city) => {
          setActiveState(state);
          setActiveCity(city);
          setActiveView('explore');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <WishlistModal
        isOpen={isWishlistModalOpen}
        onClose={() => setIsWishlistModalOpen(false)}
        wishlist={wishlist}
        onRemoveFromWishlist={handleToggleWishlist}
        onSelectProduct={handleOpenProduct}
      />

      <GroupOrderModal
        isOpen={isGroupOrderModalOpen}
        onClose={() => setIsGroupOrderModalOpen(false)}
        initialGroupOrder={activeGroupOrder}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onOpenAdminLogin={() => {
          setActiveView('admin-login');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSellerRegister={() => {
          setActiveView('seller-register');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          if (user.role === 'seller') {
            setActiveView('seller-dashboard');
          } else if (user.role === 'admin') {
            setActiveView('admin');
          }
        }}
      />
    </div>
  );
}

export default App;
