import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Heart, Share2, Check, Star, MapPin, Clock, Calendar, 
  Truck, ShieldCheck, AlertTriangle, ChefHat, MessageCircle, 
  Package, Sparkles, CheckCircle2, ChevronRight, Info, Flag, Bell, Users
} from 'lucide-react';
import { Product, Seller } from '../types';
import { generateWhatsAppOrderUrl, recordProductInquiry, subscribeBatchNotifyApi } from '../services/api';
import { ReportModal } from './ReportModal';

interface ProductDetailsPageProps {
  product: Product;
  onBack: () => void;
  onSelectSeller: (sellerSlug: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  similarProducts?: Product[];
  onStartGroupOrder?: (product: Product, customizationNote?: string) => void;
}

export const ProductDetailsPage: React.FC<ProductDetailsPageProps> = ({
  product,
  onBack,
  onSelectSeller,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
  similarProducts = [],
  onStartGroupOrder,
}) => {
  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [selectedCustomizations, setSelectedCustomizations] = useState<string[]>([]);
  const [notifyContact, setNotifyContact] = useState('');
  const [notifyStatus, setNotifyStatus] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedImgIndex(0);
    setQuantity(1);
    setSelectedCustomizations([]);
    setNotifyStatus(null);
  }, [product.id]);

  const images = product.images 
    ? product.images.split(',').map((s) => s.trim()).filter(Boolean)
    : ['https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80'];

  const currentImg = images[selectedImgIndex] || images[0];
  const unitPrice = product.discount_price || product.price;
  const totalPrice = unitPrice * quantity;

  const cleanBadgesList = product.clean_badges
    ? product.clean_badges.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const customizationList = product.customization_options
    ? product.customization_options.split(',').map((s) => s.trim()).filter(Boolean)
    : ['Less Spicy', 'No Onion / No Garlic', 'Custom Gift Note'];

  const toggleCustomization = (opt: string) => {
    setSelectedCustomizations((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  };

  const handleBatchNotify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyContact.trim()) return;
    const isEmail = notifyContact.includes('@');
    const res = await subscribeBatchNotifyApi(product.slug, {
      email: isEmail ? notifyContact.trim() : undefined,
      whatsapp: !isEmail ? notifyContact.trim() : undefined,
    });
    setNotifyStatus(res.message);
    if (res.ok) setNotifyContact('');
  };

  const handleWhatsAppOrder = () => {
    recordProductInquiry(product.slug);
    const url = generateWhatsAppOrderUrl(
      product,
      quantity,
      deliveryLocation,
      customNote,
      selectedCustomizations
    );
    window.open(url, '_blank');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.title} on Yummora`,
          text: `Check out ${product.title} handmade by ${product.seller?.brand_name || 'Home Chef'}!`,
          url,
        });
        return;
      } catch (err) {}
    }
    // Fallback: clipboard
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const getDietaryBadgeColor = (type: string) => {
    switch (type) {
      case 'VEG':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'NON_VEG':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'VEGAN':
        return 'bg-teal-50 text-teal-800 border-teal-200';
      case 'JAIN':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-stone-50 text-stone-800 border-stone-200';
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 py-8 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-stone-600 mb-6 flex-wrap">
          <button 
            onClick={onBack}
            className="flex items-center gap-1 font-bold text-forest-800 hover:text-forest-950 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Discovery</span>
          </button>
          <ChevronRight className="w-3 h-3 text-stone-400" />
          <span>{product.cuisine} Cuisine</span>
          <ChevronRight className="w-3 h-3 text-stone-400" />
          <button 
            onClick={() => product.seller?.slug && onSelectSeller(product.seller.slug)}
            className="hover:underline font-semibold text-stone-800"
          >
            {product.seller?.brand_name || 'Artisanal Kitchen'}
          </button>
          <ChevronRight className="w-3 h-3 text-stone-400" />
          <span className="text-forest-900 font-bold truncate max-w-xs">{product.title}</span>
        </nav>

        {/* Main Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Visual Gallery (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-cream-200 shadow-md border border-cream-300">
              <img
                src={currentImg}
                alt={product.title}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <button
                  onClick={handleShare}
                  className="p-3 rounded-full bg-white/90 hover:bg-white text-stone-700 shadow-md backdrop-blur-sm transition-all hover:scale-110"
                  title="Share product link"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => onToggleWishlist(product)}
                  className={`p-3 rounded-full shadow-md backdrop-blur-sm transition-all hover:scale-110 ${
                    isWishlisted 
                      ? 'bg-rose-50 text-rose-600 border border-rose-200' 
                      : 'bg-white/90 hover:bg-white text-stone-700'
                  }`}
                  title="Save to Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-600 text-rose-600' : ''}`} />
                </button>
              </div>

              {/* Tag Badges Overlay */}
              <div className="absolute bottom-4 left-4 flex flex-wrap gap-1.5">
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shadow-xs ${getDietaryBadgeColor(product.dietary_type)}`}>
                  {product.dietary_type.replace('_', ' ')}
                </span>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-forest-900/90 text-cream-50 backdrop-blur-sm shadow-xs">
                  {product.cuisine}
                </span>
                {product.availability_status === 'MADE_TO_ORDER' && (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-500/90 text-white backdrop-blur-sm shadow-xs">
                    Made Fresh to Order
                  </span>
                )}
              </div>
            </div>

            {/* Gallery Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImgIndex(idx)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shrink-0 border-2 transition-all ${
                      selectedImgIndex === idx ? 'border-forest-800 scale-105 shadow-sm' : 'border-cream-300 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Seller Quick Card */}
            {product.seller && (
              <div className="p-5 rounded-3xl bg-white border border-cream-200 shadow-sm space-y-3">
                <div className="flex items-center gap-3.5">
                  <img
                    src={product.seller.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'}
                    alt={product.seller.brand_name}
                    className="w-14 h-14 rounded-2xl object-cover border border-cream-300"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-serif font-bold text-base text-forest-950 truncate">
                        {product.seller.brand_name}
                      </h4>
                      {product.seller.is_verified_by_yummora && (
                        <span title="Yummora Verified Home Kitchen">
                          <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-600 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-terracotta-600 shrink-0" />
                      <span>{product.seller.locality ? `${product.seller.locality}, ` : ''}{product.seller.city}, {product.seller.state}</span>
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex items-center text-amber-500 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1" />
                        <span>{product.seller.rating.toFixed(1)}</span>
                        <span className="text-stone-500 font-normal ml-1">({product.seller.review_count} reviews)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {product.seller.tagline && (
                  <p className="text-xs italic text-stone-700 bg-cream-50 p-2.5 rounded-xl border border-cream-200">
                    "{product.seller.tagline}"
                  </p>
                )}

                {/* FSSAI Disclosure */}
                <div className="pt-2 border-t border-cream-100 flex items-center justify-between text-xs">
                  <span className="text-stone-600 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-forest-700" />
                    FSSAI Status:
                  </span>
                  <span className={`font-semibold px-2 py-0.5 rounded-md text-[11px] ${
                    product.seller.fssai_status === 'VERIFIED'
                      ? 'bg-emerald-50 text-emerald-800'
                      : product.seller.fssai_status === 'SUBMITTED'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-stone-100 text-stone-700'
                  }`}>
                    {product.seller.fssai_status === 'VERIFIED' ? `Verified (#${product.seller.fssai_number})` : 
                     product.seller.fssai_status === 'SUBMITTED' ? `Registration Submitted (#${product.seller.fssai_number})` : 
                     'Under Verification'}
                  </span>
                </div>

                <button
                  onClick={() => product.seller?.slug && onSelectSeller(product.seller.slug)}
                  className="w-full py-2 px-3 rounded-xl bg-cream-100 hover:bg-cream-200 text-forest-900 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <ChefHat className="w-4 h-4 text-forest-800" />
                  <span>Visit {product.seller.brand_name}'s Storefront</span>
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Culinary Details & Direct Order Builder (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-sm space-y-6">
              {/* Header Title & Pricing */}
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-forest-950 leading-tight">
                  {product.title}
                </h1>
                <div className="flex items-baseline gap-3 mt-3">
                  <span className="text-3xl font-serif font-bold text-forest-950">
                    ₹{unitPrice}
                  </span>
                  {product.discount_price && (
                    <span className="text-lg text-stone-400 line-through font-serif">
                      ₹{product.price}
                    </span>
                  )}
                  <span className="text-sm font-medium text-stone-600">
                    per {product.unit}
                  </span>
                  {product.discount_price && (
                    <span className="text-xs font-bold text-terracotta-700 bg-terracotta-50 px-2.5 py-1 rounded-full border border-terracotta-200">
                      Save ₹{product.price - product.discount_price}
                    </span>
                  )}
                </div>
              </div>

              {/* Key Timeline & Logistics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl bg-cream-50 border border-cream-200">
                  <div className="flex items-center gap-1.5 text-stone-600 text-xs mb-1">
                    <Clock className="w-3.5 h-3.5 text-terracotta-600" />
                    <span>Prep Time</span>
                  </div>
                  <p className="text-xs font-bold text-forest-950">
                    {product.prep_time_hours} Hours Fresh
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-cream-50 border border-cream-200">
                  <div className="flex items-center gap-1.5 text-stone-600 text-xs mb-1">
                    <Calendar className="w-3.5 h-3.5 text-forest-700" />
                    <span>Shelf Life</span>
                  </div>
                  <p className="text-xs font-bold text-forest-950">
                    {product.shelf_life_days} Days
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-cream-50 border border-cream-200">
                  <div className="flex items-center gap-1.5 text-stone-600 text-xs mb-1">
                    <Truck className="w-3.5 h-3.5 text-forest-800" />
                    <span>Shipping</span>
                  </div>
                  <p className="text-xs font-bold text-forest-950">
                    {product.ships_pan_india ? 'Pan-India Courier' : 'City Express Only'}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-cream-50 border border-cream-200">
                  <div className="flex items-center gap-1.5 text-stone-600 text-xs mb-1">
                    <Package className="w-3.5 h-3.5 text-amber-600" />
                    <span>Availability</span>
                  </div>
                  <p className="text-xs font-bold text-forest-950">
                    {product.availability_status === 'MADE_TO_ORDER' ? 'Custom Made' : 'In Kitchen'}
                  </p>
                </div>
              </div>

              {/* Clean Ingredient Badges & Festival Special */}
              {(cleanBadgesList.length > 0 || product.festival_tag) && (
                <div className="flex flex-wrap gap-2">
                  {product.festival_tag && (
                    <span className="px-3 py-1 rounded-full bg-terracotta-50 text-terracotta-800 border border-terracotta-200 text-xs font-bold">
                      🎉 {product.festival_tag} Pre-Order Special
                    </span>
                  )}
                  {cleanBadgesList.map((badge) => (
                    <span
                      key={badge}
                      className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold"
                    >
                      ✓ {badge}
                    </span>
                  ))}
                </div>
              )}

              {/* Live Batch Drop Card & Notify Me */}
              {(product.batch_ready_date || product.batch_slots_total) && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-3">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1">
                        <Bell className="w-3.5 h-3.5 text-terracotta-600" />
                        Live Home-Cook Batch Drop
                      </span>
                      <p className="text-sm font-bold text-forest-950 mt-0.5">
                        {product.batch_ready_date ? `Next Batch Ready: ${product.batch_ready_date}` : 'Limited Small-Batch Drop'}
                      </p>
                      {product.batch_note && (
                        <p className="text-xs text-stone-700 mt-0.5">{product.batch_note}</p>
                      )}
                    </div>
                    {product.batch_slots_total && (
                      <span className="px-3 py-1 rounded-full bg-white border border-amber-300 text-xs font-bold text-terracotta-700">
                        {product.batch_slots_remaining ?? product.batch_slots_total} of {product.batch_slots_total} slots left
                      </span>
                    )}
                  </div>

                  <form onSubmit={handleBatchNotify} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-amber-200">
                    <input
                      type="text"
                      value={notifyContact}
                      onChange={(e) => setNotifyContact(e.target.value)}
                      placeholder="Enter WhatsApp or email for next batch drop alert..."
                      className="flex-1 px-3 py-2 rounded-xl border border-amber-300 bg-white text-xs focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold shrink-0 transition"
                    >
                      Notify Me
                    </button>
                  </form>
                  {notifyStatus && (
                    <p className="text-xs font-semibold text-emerald-800">{notifyStatus}</p>
                  )}
                </div>
              )}

              {/* Story & Culinary Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  The Story & Culinary Heritage
                </h3>
                <p className="text-sm text-stone-800 leading-relaxed font-sans">
                  {product.description}
                </p>
              </div>

              {/* Pantry Ingredients & Allergen Advisory */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <span>Authentic Pantry Ingredients</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                    {product.ingredients || 'Handpicked organic spices, cold-pressed oils, and traditional staples.'}
                  </p>
                </div>

                {product.allergens && (
                  <div className="pt-2.5 border-t border-amber-200/80 flex items-start gap-2 text-xs text-amber-900 font-medium">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span><strong>Allergen Notice:</strong> {product.allergens}</span>
                  </div>
                )}
              </div>

              {/* Storage Instructions if present */}
              {product.storage_instructions && (
                <div className="flex items-center gap-2 p-3 rounded-2xl bg-cream-100/70 border border-cream-300 text-xs text-stone-800">
                  <Info className="w-4 h-4 text-forest-800 shrink-0" />
                  <span><strong>Storage Instructions:</strong> {product.storage_instructions}</span>
                </div>
              )}

              {/* ------------------------------------------------------------- */}
              {/* WhatsApp Direct Order Box */}
              {/* ------------------------------------------------------------- */}
              <div className="p-6 rounded-3xl bg-forest-950 text-cream-50 space-y-5 border border-forest-800 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-forest-800/80">
                  <div>
                    <h3 className="font-serif font-bold text-lg text-cream-50 flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-emerald-400" />
                      <span>Order Directly via WhatsApp</span>
                    </h3>
                    <p className="text-xs text-cream-300/80 mt-0.5">
                      Direct connection with {product.seller?.brand_name || 'the home cook'}. No hidden middleman fees.
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-cream-400 block">Total Price</span>
                    <span className="text-2xl font-serif font-bold text-amber-300">
                      ₹{totalPrice}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Quantity Selector */}
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-cream-300 block mb-1.5">
                      Quantity ({product.unit})
                    </label>
                    <div className="flex items-center bg-forest-900 rounded-2xl border border-forest-700/80 p-1">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-10 h-10 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 flex items-center justify-center font-bold text-lg transition-colors"
                      >
                        -
                      </button>
                      <span className="flex-1 text-center font-bold text-base text-cream-50">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-10 h-10 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 flex items-center justify-center font-bold text-lg transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Delivery Location Input */}
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-cream-300 block mb-1.5">
                      Your Delivery City / Pincode
                    </label>
                    <input
                      type="text"
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      placeholder="e.g. Bangalore 560001"
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-forest-900 border border-forest-700/80 text-xs text-cream-50 placeholder:text-cream-400/50 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                {/* Pre-WhatsApp Dish Personalization Toggles */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-cream-300 block">
                    Personalize Your Batch (Included in WhatsApp Message)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {customizationList.map((opt) => {
                      const active = selectedCustomizations.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => toggleCustomization(opt)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                            active
                              ? 'bg-amber-400 text-stone-950 border-amber-400'
                              : 'bg-forest-900 text-cream-200 border-forest-700 hover:border-emerald-400'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}{opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Note/Enquiry */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-cream-300 block mb-1.5">
                    Special Note or Customization (Optional)
                  </label>
                  <input
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="e.g. Less spicy, or needed fresh for Friday prayer lunch"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-forest-900 border border-forest-700/80 text-xs text-cream-50 placeholder:text-cream-400/50 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Order Button */}
                <button
                  onClick={handleWhatsAppOrder}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-950/40 transition-all hover:scale-[1.01]"
                >
                  <MessageCircle className="w-5 h-5 fill-white text-white" />
                  <span>Chat & Order on WhatsApp (₹{totalPrice})</span>
                </button>

                {onStartGroupOrder && (
                  <button
                    type="button"
                    onClick={() =>
                      onStartGroupOrder(
                        product,
                        [...selectedCustomizations, customNote.trim()].filter(Boolean).join(', ') || undefined
                      )
                    }
                    className="w-full py-3 px-5 rounded-2xl bg-forest-900 hover:bg-forest-800 text-amber-300 border border-amber-400/30 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
                  >
                    <Users className="w-4 h-4" />
                    <span>Split Pan-India Shipping: Start Apartment / Hostel Group Order</span>
                  </button>
                )}

                <p className="text-[11px] text-cream-400/80 text-center">
                  * Yummora facilitates discovery. Orders, dispatch dates, and UPI/cash arrangements are settled directly with the artisan.
                </p>

                <div className="pt-2 text-center">
                  <button
                    onClick={() => setIsReportOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-cream-400/60 hover:text-red-400 transition"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report a safety or listing issue</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Regional Delicacies Section */}
        {similarProducts.length > 0 && (
          <div className="mt-16 pt-10 border-t border-cream-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-serif font-bold text-2xl text-forest-950">
                  More Authentic Delicacies You Might Love
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  Handmade with natural ingredients from artisanal kitchens across India
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {similarProducts.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  onClick={() => onSelectProduct(p)}
                  className="bg-white rounded-3xl p-3 border border-cream-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-cream-100 mb-3 relative">
                    <img
                      src={p.images.split(',')[0]}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-forest-950 truncate">
                    {p.title}
                  </h4>
                  <p className="text-xs text-stone-600 truncate mt-0.5">
                    {p.seller?.brand_name} • {p.seller?.city}
                  </p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-cream-100">
                    <span className="font-bold text-sm text-forest-950">₹{p.price}</span>
                    <span className="text-[11px] text-forest-800 font-semibold group-hover:underline">View details</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Report Modal */}
        <ReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          targetType="PRODUCT"
          targetId={product.id}
          targetName={product.title}
          sellerId={product.seller_id}
        />
      </div>
    </div>
  );
};
