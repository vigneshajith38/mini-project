import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, MapPin, Phone, MessageCircle, ShieldCheck, CheckCircle2, 
  Star, Clock, Heart, Truck, Package, Share2, Check, ChefHat, Sparkles, Flag, Users, Video
} from 'lucide-react';
import { Seller, Product } from '../types';
import { fetchSellerBySlug, fetchSellerProductsBySlug } from '../services/api';
import { ProductCard } from './ProductCard';
import { ReportModal } from './ReportModal';

interface SellerStorefrontProps {
  sellerSlug: string;
  onBack: () => void;
  onSelectProduct: (p: Product) => void;
  wishlist: Product[];
  onToggleWishlist: (p: Product) => void;
  onStartGroupOrder?: (seller: Seller) => void;
}

export const SellerStorefront: React.FC<SellerStorefrontProps> = ({
  sellerSlug,
  onBack,
  onSelectProduct,
  wishlist,
  onToggleWishlist,
  onStartGroupOrder,
}) => {
  const [seller, setSeller] = useState<Seller | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'menu' | 'story' | 'reviews'>('menu');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const loadSellerData = async () => {
      setLoading(true);
      const [selData, prodsData] = await Promise.all([
        fetchSellerBySlug(sellerSlug),
        fetchSellerProductsBySlug(sellerSlug),
      ]);
      setSeller(selData);
      setProducts(prodsData);
      setLoading(false);
    };

    loadSellerData();
  }, [sellerSlug]);

  const handleShareStore = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleContactWhatsApp = () => {
    if (!seller) return;
    const cleanPhone = seller.whatsapp_number.replace(/\D/g, '');
    const message = `Namaste ${seller.brand_name}! 🙏

I discovered your artisanal kitchen storefront on *Yummora* and would like to inquire about your homemade specialties and upcoming batches.`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-forest-800 text-cream-50 flex items-center justify-center text-2xl mx-auto animate-bounce">
            🍛
          </div>
          <p className="font-serif font-bold text-forest-950 text-base">Opening Home Kitchen Storefront...</p>
        </div>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="min-h-screen bg-cream-50 p-8 text-center">
        <div className="max-w-md mx-auto py-16 space-y-4">
          <h2 className="font-serif font-bold text-2xl text-forest-950">Artisanal Kitchen Not Found</h2>
          <p className="text-xs text-stone-600">The requested home chef storefront could not be located.</p>
          <button
            onClick={onBack}
            className="px-5 py-2.5 rounded-full bg-forest-800 text-cream-50 font-bold text-xs"
          >
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const defaultBanner = 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1600&q=80';
  const defaultProfile = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80';

  return (
    <div className="min-h-screen bg-cream-50 pb-16 animate-fadeIn">
      {/* Back button header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 space-y-2">
        {seller.approval_status && seller.approval_status !== 'APPROVED' && (
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Storefront Preview — Status: <strong>{seller.approval_status}</strong>. Once Yummora Admin approves this kitchen, it will appear in public search and regional feeds.
            </span>
          </div>
        )}
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:text-forest-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Discovery</span>
        </button>
      </div>

      {/* Hero Banner with Store Branding */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
        <div className="relative rounded-3xl overflow-hidden shadow-md bg-stone-900 border border-cream-200">
          <div className="h-48 sm:h-64 md:h-80 w-full relative">
            <img
              src={seller.banner_image || defaultBanner}
              alt={seller.brand_name}
              className="w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/40 to-transparent" />
          </div>

          {/* Quick Header Details inside banner */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 text-cream-50">
            <div className="flex items-end gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-cream-100 shrink-0">
                <img
                  src={seller.profile_image || defaultProfile}
                  alt={seller.brand_name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-serif font-bold text-2xl sm:text-3xl lg:text-4xl text-cream-50 leading-tight">
                    {seller.brand_name}
                  </h1>
                  {seller.is_verified_by_yummora && (
                    <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-forest-800/90 text-emerald-300 border border-forest-600 shadow-sm">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Verified Kitchen</span>
                    </span>
                  )}
                </div>
                {seller.tagline && (
                  <p className="text-xs sm:text-sm text-cream-200/90 mt-1 italic">
                    "{seller.tagline}"
                  </p>
                )}
                <div className="flex items-center gap-3 mt-2 text-xs text-cream-300 flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-terracotta-400" />
                    {seller.locality ? `${seller.locality}, ` : ''}{seller.city}, {seller.state}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-amber-300 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                    {seller.rating.toFixed(1)} ({seller.review_count} ratings)
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleShareStore}
                className="p-3 rounded-2xl bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-all"
                title="Share Storefront Link"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Share2 className="w-4 h-4" />}
              </button>
              <button
                onClick={handleContactWhatsApp}
                className="px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Contact Cook on WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar: Kitchen Credentials (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Kitchen Badges & Policies */}
            <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-sm space-y-4">
              <h3 className="font-serif font-bold text-base text-forest-950 flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-forest-800" />
                <span>Kitchen Trust & Logistics</span>
              </h3>

              {/* FSSAI Disclosure */}
              <div className="p-3.5 rounded-2xl bg-cream-50 border border-cream-200 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-stone-700 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-forest-700" />
                    FSSAI Status
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    seller.fssai_status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' :
                    seller.fssai_status === 'SUBMITTED' ? 'bg-amber-100 text-amber-800' :
                    'bg-stone-200 text-stone-700'
                  }`}>
                    {seller.fssai_status === 'VERIFIED' ? 'Verified Licence' : 
                     seller.fssai_status === 'SUBMITTED' ? 'Application Submitted' : 
                     'Under Verification'}
                  </span>
                </div>
                {seller.owner_name && (
                  <p className="text-[11px] text-stone-700 font-semibold">
                    Holder: <span className="text-forest-950">{seller.owner_name}</span>
                  </p>
                )}
                {seller.fssai_number ? (
                  <p className="text-[11px] text-stone-600 font-mono">
                    Licence No: {seller.fssai_number}
                  </p>
                ) : (
                  <p className="text-[11px] text-stone-600">
                    Registration documentation provided for platform onboarding.
                  </p>
                )}
              </div>

              {/* Logistics Capabilities */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-cream-100">
                  <span className="text-stone-600 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-forest-800" />
                    Pan-India Delivery:
                  </span>
                  <span className="font-bold text-forest-950">
                    {seller.ships_pan_india ? 'Yes (Express Courier)' : 'Local City Only'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-cream-100">
                  <span className="text-stone-600 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-terracotta-600" />
                    Kitchen Pickup:
                  </span>
                  <span className="font-bold text-forest-950">
                    {seller.local_pickup_available ? 'Available' : 'Delivery Only'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-stone-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    City Service Radius:
                  </span>
                  <span className="font-bold text-forest-950">
                    {seller.service_radius_km} km radius
                  </span>
                </div>
              </div>

              {/* Group Order CTA */}
              {onStartGroupOrder && seller.approval_status === 'APPROVED' && (
                <div className="pt-2 border-t border-cream-100">
                  <button
                    onClick={() => onStartGroupOrder(seller)}
                    className="w-full py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-forest-950 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <Users className="w-3.5 h-3.5 text-terracotta-600" />
                    <span>Start Neighborhood Group Order</span>
                  </button>
                </div>
              )}

              {/* Report Seller Button */}
              <div className="pt-2 border-t border-cream-100">
                <button
                  onClick={() => setIsReportOpen(true)}
                  className="w-full py-2 px-3 rounded-xl bg-stone-50 hover:bg-red-50 text-stone-500 hover:text-red-700 text-xs font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report Seller or Kitchen</span>
                </button>
              </div>
            </div>

            {/* Behind the Kitchen & Hygiene Walkthrough */}
            {(seller.hygiene_pledge_note || seller.kitchen_photos || seller.kitchen_video_url) && (
              <div className="bg-white rounded-3xl p-5 border border-emerald-200 shadow-sm space-y-3">
                <h3 className="font-serif font-bold text-base text-forest-950 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Behind the Kitchen & Hygiene</span>
                </h3>
                {seller.hygiene_pledge_note && (
                  <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-3 font-medium">
                    "{seller.hygiene_pledge_note}"
                  </p>
                )}
                {seller.kitchen_photos && (
                  <div className="grid grid-cols-3 gap-2">
                    {seller.kitchen_photos
                      .split(',')
                      .map((u) => u.trim())
                      .filter(Boolean)
                      .map((url, idx) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="aspect-square rounded-xl overflow-hidden border border-cream-200 block"
                        >
                          <img src={url} alt={`Kitchen prep ${idx + 1}`} className="w-full h-full object-cover" />
                        </a>
                      ))}
                  </div>
                )}
                {seller.kitchen_video_url && (
                  <a
                    href={seller.kitchen_video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta-700 hover:underline"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Watch Kitchen Walkthrough Video</span>
                  </a>
                )}
              </div>
            )}

            {/* Chef Story Snippet */}
            <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-sm space-y-3">
              <h3 className="font-serif font-bold text-base text-forest-950">
                About the Cook
              </h3>
              <p className="text-xs text-stone-700 leading-relaxed font-sans">
                {seller.bio || seller.story || 'Passionate homemade chef specializing in timeless regional recipes crafted with wholesome ingredients.'}
              </p>
            </div>
          </div>

          {/* Right Main Area: Products & Menu (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Tabs */}
            <div className="flex items-center gap-2 border-b border-cream-200 pb-3">
              <button
                onClick={() => setActiveTab('menu')}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'menu'
                    ? 'bg-forest-800 text-cream-50 shadow-sm'
                    : 'bg-white text-stone-700 hover:bg-cream-100 border border-cream-200'
                }`}
              >
                Available Homemade Dishes ({products.length})
              </button>
              <button
                onClick={() => setActiveTab('story')}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'story'
                    ? 'bg-forest-800 text-cream-50 shadow-sm'
                    : 'bg-white text-stone-700 hover:bg-cream-100 border border-cream-200'
                }`}
              >
                Culinary Heritage & Story
              </button>
            </div>

            {activeTab === 'menu' && (
              <div>
                {products.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-3xl border border-cream-200 p-6">
                    <p className="text-xs text-stone-600">No active products currently listed by this kitchen.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {products.map((p) => (
                      <ProductCard
                        key={p.id}
                        product={{ ...p, seller }}
                        isWishlisted={wishlist.some((w) => w.id === p.id)}
                        onToggleWishlist={onToggleWishlist}
                        onSelectProduct={onSelectProduct}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'story' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-sm space-y-4">
                <h3 className="font-serif font-bold text-2xl text-forest-950">
                  The Kitchen Story
                </h3>
                <p className="text-sm text-stone-800 leading-relaxed">
                  {seller.story || seller.bio || 'Our recipes have been preserved across generations, prepared by hand using non-industrialized techniques, stone grinding, and zero chemical preservatives.'}
                </p>
                <div className="mt-4 p-4 rounded-2xl bg-amber-50/60 border border-amber-200 text-xs text-amber-950 font-medium">
                  🌟 "Every dish is cooked fresh after your order is received, just like home."
                </div>
              </div>
            )}
          </div>
        </div>
        {/* Report Modal */}
        <ReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          targetType="SELLER"
          targetId={seller.id}
          targetName={seller.brand_name}
          sellerId={seller.id}
        />
      </div>
    </div>
  );
};
