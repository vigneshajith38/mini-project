import React, { useState, useEffect } from 'react';
import {
  ChefHat, Package, PlusCircle, BarChart3, Store, ShieldCheck,
  Settings, ArrowLeft, Eye, MessageCircle, Heart, Star,
  Trash2, Edit3, Check, X, AlertTriangle, Clock, Calendar, Truck,
  CheckCircle2, Sparkles, ExternalLink, Upload, Image as ImageIcon, Loader2
} from 'lucide-react';
import { Product, Seller, Category } from '../types';
import {
  fetchMySellerProfile,
  fetchMySellerProducts,
  fetchMySellerAnalytics,
  updateMySellerProfile,
  createProductApi,
  updateProductApi,
  deleteProductApi,
  fetchCategories,
  uploadProductImageApi,
  verifySellerKycApi,
  uploadFssaiDocApi,
  changePasswordApi
} from '../services/api';

interface SellerDashboardProps {
  onBackToMarketplace: () => void;
  onViewProductLive: (p: Product) => void;
  onViewStorefrontLive: (slug: string) => void;
  onOpenAuth?: () => void;
  onOpenForgotPassword?: () => void;
}

export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  onBackToMarketplace,
  onViewProductLive,
  onViewStorefrontLive,
  onOpenAuth,
  onOpenForgotPassword,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'add_product' | 'profile' | 'fssai' | 'analytics'>('overview');
  const [seller, setSeller] = useState<Seller | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [fssaiLiveCheck, setFssaiLiveCheck] = useState<{
    is_valid: boolean;
    message: string;
    licence_type?: string;
    state_name?: string;
    issue_year?: string;
  } | null>(null);
  const [checkingFssai, setCheckingFssai] = useState(false);
  const [fssaiDocUrl, setFssaiDocUrl] = useState('');
  const [fssaiFallbackReason, setFssaiFallbackReason] = useState('');
  const [uploadingFssaiDoc, setUploadingFssaiDoc] = useState(false);
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [pwMessage, setPwMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [changingPw, setChangingPw] = useState(false);

  // Form State for Add / Edit Product
  const [prodForm, setProdForm] = useState({
    title: '',
    description: '',
    price: 300,
    discount_price: 0,
    unit: '500g',
    category_id: 1,
    images: '',
    ingredients: '',
    allergens: '',
    dietary_type: 'VEG',
    cuisine: 'South Indian',
    prep_time_hours: 24,
    shelf_life_days: 15,
    availability_status: 'MADE_TO_ORDER',
    preorder_available: false,
    preorder_lead_days: 0,
    ships_pan_india: true,
    local_pickup_only: false,
    city_delivery_available: true,
    batch_ready_date: '',
    batch_slots_total: 0,
    batch_slots_remaining: 0,
    batch_note: '',
    clean_badges: '',
    customization_options: '',
    festival_tag: '',
  });

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    brand_name: '',
    tagline: '',
    bio: '',
    story: '',
    whatsapp_number: '',
    state: '',
    district: '',
    city: '',
    locality: '',
    pincode: '',
    fssai_number: '',
    profile_image: '',
    banner_image: '',
    kitchen_photos: '',
    kitchen_video_url: '',
    hygiene_pledge_note: '',
    native_cuisine_origin: '',
  });

  const loadAllSellerData = async () => {
    setLoading(true);
    const [prof, prods, stats, cats] = await Promise.all([
      fetchMySellerProfile(),
      fetchMySellerProducts(),
      fetchMySellerAnalytics(),
      fetchCategories(),
    ]);

    setSeller(prof);
    setProducts(prods);
    setAnalytics(stats);
    setCategories(cats);

    if (prof) {
      setFssaiDocUrl(prof.fssai_document_url || '');
      setProfileForm({
        brand_name: prof.brand_name || '',
        tagline: prof.tagline || '',
        bio: prof.bio || '',
        story: prof.story || '',
        whatsapp_number: prof.whatsapp_number || '',
        state: prof.state || '',
        district: prof.district || '',
        city: prof.city || '',
        locality: prof.locality || '',
        pincode: prof.pincode || '',
        fssai_number: prof.fssai_number || '',
        profile_image: prof.profile_image || '',
        banner_image: prof.banner_image || '',
        kitchen_photos: prof.kitchen_photos || '',
        kitchen_video_url: prof.kitchen_video_url || '',
        hygiene_pledge_note: prof.hygiene_pledge_note || '',
        native_cuisine_origin: prof.native_cuisine_origin || '',
      });
    }

    if (cats.length > 0 && prodForm.category_id === 1) {
      setProdForm((prev) => ({ ...prev, category_id: cats[0].id }));
    }

    setLoading(false);
  };

  useEffect(() => {
    loadAllSellerData();
  }, []);

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const productImageList = prodForm.images
    ? prodForm.images.split(',').map((u) => u.trim()).filter(Boolean)
    : [];

  const handleProductFilesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadProductImageApi(file);
        uploadedUrls.push(res.url);
      }
      const next = [...productImageList, ...uploadedUrls].join(', ');
      setProdForm((prev) => ({ ...prev, images: next }));
      showNotice(`Uploaded ${uploadedUrls.length} product photo(s)!`);
    } catch (err: any) {
      alert(`Image upload failed: ${err.message}`);
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveProductImage = (index: number) => {
    const next = productImageList.filter((_, i) => i !== index);
    setProdForm((prev) => ({ ...prev, images: next.join(', ') }));
  };

  const handleMakeCoverImage = (index: number) => {
    if (index === 0) return;
    const selected = productImageList[index];
    const next = [selected, ...productImageList.filter((_, i) => i !== index)];
    setProdForm((prev) => ({ ...prev, images: next.join(', ') }));
  };

  const handleAddManualImageUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    const next = [...productImageList, trimmed].join(', ');
    setProdForm((prev) => ({ ...prev, images: next }));
    setManualImageUrl('');
  };

  const handleProfilePhotoUpload = async (file: File | undefined, field: 'profile_image' | 'banner_image') => {
    if (!file) return;
    setUploadingImages(true);
    try {
      const res = await uploadProductImageApi(file);
      setProfileForm((prev) => ({ ...prev, [field]: res.url }));
      showNotice(`Uploaded ${field === 'profile_image' ? 'store logo' : 'store banner'}! Click Save Store Profile to apply.`);
    } catch (err: any) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setUploadingImages(false);
    }
  };

  const kitchenPhotosList = profileForm.kitchen_photos
    ? profileForm.kitchen_photos.split(',').map((u) => u.trim()).filter(Boolean)
    : [];

  const handleKitchenPhotosUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, 3)) {
        const res = await uploadProductImageApi(file);
        uploaded.push(res.url);
      }
      const next = [...kitchenPhotosList, ...uploaded].slice(0, 3).join(', ');
      setProfileForm((prev) => ({ ...prev, kitchen_photos: next }));
      showNotice('Uploaded kitchen walkthrough photo(s)! Click Save Store Profile to apply.');
    } catch (err: any) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setUploadingImages(false);
    }
  };

  const toggleCommaTag = (currentValue: string, tag: string): string => {
    const arr = currentValue
      ? currentValue.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    if (arr.includes(tag)) {
      return arr.filter((t) => t !== tag).join(', ');
    }
    return [...arr, tag].join(', ');
  };

  // Start Editing a product
  const handleStartEdit = (p: Product) => {
    setEditingProduct(p);
    setProdForm({
      title: p.title,
      description: p.description,
      price: p.price,
      discount_price: p.discount_price || 0,
      unit: p.unit,
      category_id: p.category_id || (categories[0]?.id || 1),
      images: p.images,
      ingredients: p.ingredients,
      allergens: p.allergens || '',
      dietary_type: p.dietary_type,
      cuisine: p.cuisine,
      prep_time_hours: p.prep_time_hours,
      shelf_life_days: p.shelf_life_days,
      availability_status: p.availability_status,
      preorder_available: p.preorder_lead_days > 0,
      preorder_lead_days: p.preorder_lead_days || 0,
      ships_pan_india: p.ships_pan_india,
      local_pickup_only: p.local_pickup_only,
      city_delivery_available: true,
      batch_ready_date: p.batch_ready_date || '',
      batch_slots_total: p.batch_slots_total || 0,
      batch_slots_remaining: p.batch_slots_remaining || 0,
      batch_note: p.batch_note || '',
      clean_badges: p.clean_badges || '',
      customization_options: p.customization_options || '',
      festival_tag: p.festival_tag || '',
    });
    setActiveTab('add_product');
  };

  // Reset Product Form
  const handleResetProdForm = () => {
    setEditingProduct(null);
    setProdForm({
      title: '',
      description: '',
      price: 350,
      discount_price: 0,
      unit: '500g',
      category_id: categories[0]?.id || 1,
      images: '',
      ingredients: '',
      allergens: '',
      dietary_type: 'VEG',
      cuisine: 'Traditional Indian',
      prep_time_hours: 24,
      shelf_life_days: 15,
      availability_status: 'MADE_TO_ORDER',
      preorder_available: false,
      preorder_lead_days: 0,
      ships_pan_india: true,
      local_pickup_only: false,
      city_delivery_available: true,
      batch_ready_date: '',
      batch_slots_total: 0,
      batch_slots_remaining: 0,
      batch_note: '',
      clean_badges: '',
      customization_options: '',
      festival_tag: '',
    });
  };

  // Save (Create or Update) Product
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (productImageList.length === 0) {
      alert('Please upload at least one picture of your product (or add an image URL).');
      return;
    }
    try {
      const payload: any = {
        ...prodForm,
        price: Number(prodForm.price),
        discount_price: prodForm.discount_price ? Number(prodForm.discount_price) : undefined,
        category_id: Number(prodForm.category_id),
        prep_time_hours: Number(prodForm.prep_time_hours),
        shelf_life_days: Number(prodForm.shelf_life_days),
        batch_ready_date: prodForm.batch_ready_date.trim() || undefined,
        batch_slots_total: prodForm.batch_slots_total ? Number(prodForm.batch_slots_total) : undefined,
        batch_slots_remaining: prodForm.batch_slots_total ? Number(prodForm.batch_slots_remaining || prodForm.batch_slots_total) : undefined,
        batch_note: prodForm.batch_note.trim() || undefined,
        clean_badges: prodForm.clean_badges.trim() || undefined,
        customization_options: prodForm.customization_options.trim() || undefined,
        festival_tag: prodForm.festival_tag.trim() || undefined,
      };

      if (editingProduct) {
        await updateProductApi(editingProduct.slug, payload);
        showNotice(`Updated "${prodForm.title}" successfully!`);
      } else {
        await createProductApi(payload);
        showNotice(`Created new homemade product "${prodForm.title}"!`);
      }

      handleResetProdForm();
      await loadAllSellerData();
      setActiveTab('products');
    } catch (err: any) {
      alert(`Error saving product: ${err.message}`);
    }
  };

  // Delete product
  const handleDeleteProduct = async (p: Product) => {
    if (!confirm(`Are you sure you want to deactivate "${p.title}"?`)) return;
    try {
      await deleteProductApi(p.slug);
      showNotice(`Product "${p.title}" deactivated.`);
      await loadAllSellerData();
    } catch (err: any) {
      alert(`Failed to delete: ${err.message}`);
    }
  };

  // Save Store Profile (excluding FSSAI field unless on FSSAI tab)
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { fssai_number, ...profileOnly } = profileForm;
      await updateMySellerProfile(profileOnly);
      showNotice('Store profile updated successfully!');
      await loadAllSellerData();
    } catch (err: any) {
      alert(`Failed to update profile: ${err.message}`);
    }
  };

  const runLiveFssaiCheck = async (digitsOverride?: string) => {
    const digits = (digitsOverride ?? profileForm.fssai_number).replace(/\D/g, '');
    if (digits.length !== 14) {
      setFssaiLiveCheck(null);
      return;
    }
    setCheckingFssai(true);
    const res = await verifySellerKycApi({
      fssai_number: digits,
      state: profileForm.state || seller?.state,
      full_name: seller?.owner_name,
    });
    setCheckingFssai(false);
    if (res?.fssai) {
      setFssaiLiveCheck(res.fssai);
    }
  };

  const handleUploadFssaiDoc = async (file: File | undefined) => {
    if (!file) return;
    setUploadingFssaiDoc(true);
    try {
      const res = await uploadFssaiDocApi(file);
      setFssaiDocUrl(res.url);
      showNotice('FSSAI certificate uploaded! Submit below to send to Admin FSSAI queue.');
    } catch (err: any) {
      alert(`Certificate upload failed: ${err.message}`);
    } finally {
      setUploadingFssaiDoc(false);
    }
  };

  const handleSaveFssai = async (e: React.FormEvent, useManualFallback = false) => {
    e.preventDefault();
    const digits = profileForm.fssai_number.replace(/\D/g, '');
    if (digits.length !== 14) {
      alert('Please enter a valid 14-digit FSSAI number.');
      return;
    }
    try {
      await updateMySellerProfile({
        fssai_number: digits,
        fssai_document_url: fssaiDocUrl || undefined,
        manual_fssai_fallback: useManualFallback,
        fssai_fallback_reason: useManualFallback ? (fssaiFallbackReason.trim() || undefined) : undefined,
      });
      showNotice(
        useManualFallback
          ? 'FSSAI submitted for Manual Admin FSSAI Verification.'
          : 'FSSAI automatically verified and saved!'
      );
      await loadAllSellerData();
    } catch (err: any) {
      alert(`FSSAI update failed: ${err.message}`);
    }
  };

  const handleChangeSellerPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);
    if (pwNew !== pwConfirm) {
      setPwMessage({ text: 'New passwords do not match.', type: 'error' });
      return;
    }
    setChangingPw(true);
    try {
      const res = await changePasswordApi({ current_password: pwCurrent, new_password: pwNew });
      setPwMessage({ text: res.message, type: 'success' });
      setPwCurrent('');
      setPwNew('');
      setPwConfirm('');
    } catch (err: any) {
      setPwMessage({ text: err.message || 'Could not update password.', type: 'error' });
    } finally {
      setChangingPw(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-forest-800 text-cream-50 flex items-center justify-center text-2xl mx-auto animate-bounce">
            🍛
          </div>
          <p className="font-serif font-bold text-forest-950 text-base">Loading Seller Kitchen Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-cream-200 shadow-lg text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-forest-950">Seller Session Required</h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Your seller session has expired or you are not currently signed in with a home-cook account. Please sign in again to manage your store profile and dishes.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
            {onOpenAuth && (
              <button
                onClick={onOpenAuth}
                className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-bold transition"
              >
                Sign In as Seller
              </button>
            )}
            {onOpenForgotPassword && (
              <button
                onClick={onOpenForgotPassword}
                className="px-5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold transition"
              >
                Forgot Password?
              </button>
            )}
            <button
              onClick={onBackToMarketplace}
              className="px-5 py-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-forest-950 text-xs font-bold transition"
            >
              Return to Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-100/50 pb-20 animate-fadeIn">
      {/* Top Bar */}
      <div className="bg-forest-950 text-cream-50 py-3.5 px-4 sm:px-6 lg:px-8 border-b border-forest-900 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToMarketplace}
              className="p-1.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-cream-300 hover:text-white transition-colors"
              title="Return to Customer Marketplace"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-amber-400" />
              <span className="font-serif font-bold text-base sm:text-lg text-cream-50">
                {seller?.brand_name || 'Seller Dashboard'}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-forest-800 text-emerald-300 border border-forest-700">
                Cook Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {seller?.slug && (
              <button
                onClick={() => onViewStorefrontLive(seller.slug)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cream-50/10 hover:bg-cream-50/20 text-cream-200 hover:text-white text-xs font-semibold transition-all border border-cream-200/20"
              >
                <span>View Public Storefront</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={onBackToMarketplace}
              className="px-3.5 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-50 text-xs font-bold transition-colors"
            >
              Marketplace
            </button>
          </div>
        </div>
      </div>

      {/* Floating Action Notice */}
      {actionNotice && (
        <div className="max-w-7xl mx-auto px-4 mt-3">
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-sm animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Navigation Sidebar (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-3xl p-3 border border-cream-200 shadow-sm space-y-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${activeTab === 'overview'
                  ? 'bg-forest-800 text-cream-50 shadow-sm'
                  : 'text-stone-700 hover:bg-cream-100'
                  }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Overview & KPIs</span>
              </button>

              <button
                onClick={() => setActiveTab('products')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${activeTab === 'products'
                  ? 'bg-forest-800 text-cream-50 shadow-sm'
                  : 'text-stone-700 hover:bg-cream-100'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Package className="w-4 h-4" />
                  <span>My Products</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeTab === 'products' ? 'bg-forest-900 text-cream-100' : 'bg-cream-200 text-stone-700'
                  }`}>
                  {products.length}
                </span>
              </button>

              <button
                onClick={() => {
                  handleResetProdForm();
                  setActiveTab('add_product');
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${activeTab === 'add_product'
                  ? 'bg-forest-800 text-cream-50 shadow-sm'
                  : 'text-stone-700 hover:bg-cream-100'
                  }`}
              >
                <PlusCircle className="w-4 h-4 text-terracotta-600" />
                <span>Add New Product</span>
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${activeTab === 'profile'
                  ? 'bg-forest-800 text-cream-50 shadow-sm'
                  : 'text-stone-700 hover:bg-cream-100'
                  }`}
              >
                <Store className="w-4 h-4" />
                <span>Store Profile & Story</span>
              </button>

              <button
                onClick={() => setActiveTab('fssai')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${activeTab === 'fssai'
                  ? 'bg-forest-800 text-cream-50 shadow-sm'
                  : 'text-stone-700 hover:bg-cream-100'
                  }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>FSSAI & Verification</span>
              </button>
            </div>

            {/* Kitchen Profile Snapshot Card */}
            {seller && (
              <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-sm space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={seller.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'}
                    alt={seller.brand_name}
                    className="w-12 h-12 rounded-2xl object-cover border border-cream-200"
                  />
                  <div className="truncate">
                    <h4 className="font-serif font-bold text-sm text-forest-950 truncate">
                      {seller.brand_name}
                    </h4>
                    <p className="text-[11px] text-stone-600 truncate">
                      {seller.city}, {seller.state}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-cream-100 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-600">Admin Approval:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-md ${seller.approval_status === 'APPROVED' ? 'bg-emerald-50 text-emerald-800' :
                      seller.approval_status === 'REJECTED' ? 'bg-rose-50 text-rose-800' :
                        'bg-amber-50 text-amber-800'
                      }`}>
                      {seller.approval_status || (seller.is_verified_by_yummora ? 'APPROVED' : 'PENDING')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-600">FSSAI Status:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-md ${seller.fssai_status === 'VERIFIED' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                      }`}>
                      {seller.fssai_status}
                    </span>
                  </div>
                  {seller.aadhaar_number && (
                    <div className="flex items-center justify-between">
                      <span className="text-stone-600">Aadhaar KYC:</span>
                      <span className="font-mono font-semibold text-stone-800">{seller.aadhaar_number}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Main Workspace (9 cols) */}
          <div className="lg:col-span-9 space-y-6">
            {seller && seller.approval_status !== 'APPROVED' && (
              <div className={`rounded-3xl p-5 border shadow-sm flex items-start gap-3 ${seller.approval_status === 'REJECTED'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}>
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <h4 className="font-bold text-sm">
                    {seller.approval_status === 'REJECTED'
                      ? 'Seller Application Rejected'
                      : seller.approval_status === 'AWAITING_FSSAI'
                      ? 'Awaiting FSSAI Verification Before Store Approval'
                      : 'Pending Yummora Admin Store Approval'}
                  </h4>
                  <p className="leading-relaxed">
                    {seller.approval_status === 'REJECTED'
                      ? (seller.verification_notes || 'Please review your KYC/FSSAI details and contact support.')
                      : seller.approval_status === 'AWAITING_FSSAI'
                      ? `Your FSSAI number (${seller.fssai_number || 'submitted'}) did not finish automatic verification and is queued for Admin manual FSSAI review. Your store will enter the Store Approval queue automatically once FSSAI is verified.`
                      : `Your FSSAI licence (${seller.fssai_number || 'submitted'}) has been ${seller.fssai_status === 'VERIFIED' ? 'verified' : 'recorded'} and your Aadhaar KYC (${seller.aadhaar_number || 'submitted'}) is on file. Once an Administrator approves your kitchen, your storefront and dishes will go live across Yummora.`}
                  </p>
                </div>
              </div>
            )}
            {/* ------------------------------------------------------------- */}
            {/* TAB: OVERVIEW */}
            {/* ------------------------------------------------------------- */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Metric Cards Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-sm">
                    <div className="flex items-center justify-between text-stone-500 mb-2">
                      <span className="text-xs font-semibold">Active Dishes</span>
                      <Package className="w-4 h-4 text-forest-800" />
                    </div>
                    <p className="text-2xl font-serif font-bold text-forest-950">
                      {products.filter((p) => p.is_featured !== false).length}
                    </p>
                    <span className="text-[10px] text-stone-500">Live on marketplace</span>
                  </div>

                  <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-sm">
                    <div className="flex items-center justify-between text-stone-500 mb-2">
                      <span className="text-xs font-semibold">Dish Views</span>
                      <Eye className="w-4 h-4 text-emerald-700" />
                    </div>
                    <p className="text-2xl font-serif font-bold text-forest-950">
                      {analytics?.total_views || products.reduce((acc, p) => acc + (p.views_count || 0), 0)}
                    </p>
                    <span className="text-[10px] text-emerald-700 font-semibold">Discovery visits</span>
                  </div>

                  <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-sm">
                    <div className="flex items-center justify-between text-stone-500 mb-2">
                      <span className="text-xs font-semibold">Storefront Visits</span>
                      <Store className="w-4 h-4 text-amber-600" />
                    </div>
                    <p className="text-2xl font-serif font-bold text-forest-950">
                      {seller?.views_count || 0}
                    </p>
                    <span className="text-[10px] text-stone-500">Profile opens</span>
                  </div>

                  <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-sm">
                    <div className="flex items-center justify-between text-stone-500 mb-2">
                      <span className="text-xs font-semibold">WhatsApp Enquiries</span>
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-2xl font-serif font-bold text-forest-950">
                      {analytics?.total_whatsapp_inquiries || seller?.inquiries_count || 0}
                    </p>
                    <span className="text-[10px] text-emerald-700 font-semibold">Order intent</span>
                  </div>
                </div>

                {/* Popular Products Widget */}
                <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-serif font-bold text-lg text-forest-950">
                        Popular Homemade Dishes
                      </h3>
                      <p className="text-xs text-stone-600">Dishes attracting the highest customer engagement</p>
                    </div>
                    <button
                      onClick={() => {
                        handleResetProdForm();
                        setActiveTab('add_product');
                      }}
                      className="text-xs font-bold text-forest-800 hover:text-forest-950 flex items-center gap-1"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Add Dish</span>
                    </button>
                  </div>

                  {products.length === 0 ? (
                    <div className="text-center py-10 border border-dashed border-cream-300 rounded-2xl bg-cream-50/50">
                      <p className="text-xs text-stone-600 mb-2">You haven't listed any homemade dishes yet.</p>
                      <button
                        onClick={() => setActiveTab('add_product')}
                        className="px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-xs font-bold"
                      >
                        Add Your First Dish
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-cream-100">
                      {products.slice(0, 5).map((p) => (
                        <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={p.images.split(',')[0]}
                              alt={p.title}
                              className="w-12 h-12 rounded-xl object-cover border border-cream-200 shrink-0"
                            />
                            <div className="truncate">
                              <h4 className="font-serif font-bold text-sm text-forest-950 truncate">
                                {p.title}
                              </h4>
                              <p className="text-xs text-stone-600">
                                ₹{p.price} • {p.unit} • {p.cuisine}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right hidden sm:block">
                              <span className="text-xs font-bold text-forest-950 block">{p.views_count || 0} views</span>
                              <span className="text-[10px] text-stone-500">{p.availability_status}</span>
                            </div>
                            <button
                              onClick={() => handleStartEdit(p)}
                              className="p-2 rounded-xl hover:bg-cream-100 text-stone-700"
                              title="Edit Product"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Helpful Seller Onboarding Tips */}
                <div className="p-6 rounded-3xl bg-amber-50/80 border border-amber-200/80 space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-700" />
                    <h4 className="font-serif font-bold text-sm text-amber-950">
                      Tips for Maximizing WhatsApp Orders
                    </h4>
                  </div>
                  <ul className="text-xs text-amber-900 space-y-1.5 list-disc list-inside">
                    <li>Include high-quality natural photos of the fresh dish in authentic serving ware.</li>
                    <li>Clearly specify preparation lead time (e.g. 24 hours fresh) so customers plan ahead.</li>
                    <li>List all pantry ingredients and highlight preservative-free preparation.</li>
                    <li>Keep your WhatsApp number active during daytime hours for customer inquiries.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* TAB: MY PRODUCTS */}
            {/* ------------------------------------------------------------- */}
            {activeTab === 'products' && (
              <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-xl text-forest-950">
                      My Homemade Products Catalog
                    </h3>
                    <p className="text-xs text-stone-600">Manage your active listings, prices, and availability</p>
                  </div>
                  <button
                    onClick={() => {
                      handleResetProdForm();
                      setActiveTab('add_product');
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-xs font-bold hover:bg-forest-900 transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Add New Product</span>
                  </button>
                </div>

                {products.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-cream-300 rounded-3xl bg-cream-50">
                    <p className="text-xs text-stone-600 mb-3">No products created yet.</p>
                    <button
                      onClick={() => setActiveTab('add_product')}
                      className="px-5 py-2.5 rounded-xl bg-forest-800 text-cream-50 text-xs font-bold"
                    >
                      Create First Product
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {products.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-2xl border border-cream-200 bg-cream-50/50 hover:bg-white transition-all space-y-3"
                      >
                        <div className="flex gap-3">
                          <img
                            src={p.images.split(',')[0]}
                            alt={p.title}
                            className="w-16 h-16 rounded-xl object-cover border border-cream-200 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-serif font-bold text-sm text-forest-950 truncate">
                              {p.title}
                            </h4>
                            <p className="text-xs text-stone-600 mt-0.5">
                              ₹{p.price} / {p.unit}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cream-200 text-stone-700">
                                {p.dietary_type}
                              </span>
                              <span className="text-[10px] text-stone-500">
                                {p.prep_time_hours}h prep
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-cream-200 flex items-center justify-between text-xs">
                          <span className="text-[11px] text-stone-500">
                            {p.views_count || 0} views
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onViewProductLive(p)}
                              className="px-2.5 py-1 rounded-lg bg-cream-100 hover:bg-cream-200 text-forest-900 font-semibold text-[11px]"
                            >
                              Live View
                            </button>
                            <button
                              onClick={() => handleStartEdit(p)}
                              className="px-2.5 py-1 rounded-lg bg-forest-100 hover:bg-forest-200 text-forest-900 font-bold text-[11px]"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p)}
                              className="p-1 rounded-lg hover:bg-rose-100 text-stone-500 hover:text-rose-600"
                              title="Deactivate listing"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* TAB: ADD / EDIT PRODUCT */}
            {/* ------------------------------------------------------------- */}
            {activeTab === 'add_product' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-cream-200">
                  <div>
                    <h3 className="font-serif font-bold text-xl text-forest-950">
                      {editingProduct ? `Edit "${editingProduct.title}"` : 'Create New Homemade Product'}
                    </h3>
                    <p className="text-xs text-stone-600">
                      Share your culinary creations with food lovers across India
                    </p>
                  </div>
                  {editingProduct && (
                    <button
                      onClick={handleResetProdForm}
                      className="text-xs font-semibold text-stone-600 hover:text-forest-900"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveProduct} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Title */}
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Dish / Product Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={prodForm.title}
                        onChange={(e) => setProdForm({ ...prodForm, title: e.target.value })}
                        placeholder="e.g. Traditional Palakkad Raw Mango Pickle"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Price */}
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={prodForm.price}
                        onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Unit / Weight */}
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Portion / Unit (e.g. 500g, 1 kg, Box of 6) *
                      </label>
                      <input
                        type="text"
                        required
                        value={prodForm.unit}
                        onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Category */}
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Category *
                      </label>
                      <select
                        value={prodForm.category_id}
                        onChange={(e) => setProdForm({ ...prodForm, category_id: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Dietary Type */}
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Dietary Type *
                      </label>
                      <select
                        value={prodForm.dietary_type}
                        onChange={(e) => setProdForm({ ...prodForm, dietary_type: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      >
                        <option value="VEG">Vegetarian (VEG)</option>
                        <option value="NON_VEG">Non-Vegetarian (NON_VEG)</option>
                        <option value="VEGAN">100% Vegan</option>
                        <option value="JAIN">Jain</option>
                      </select>
                    </div>

                    {/* Cuisine */}
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Regional Cuisine *
                      </label>
                      <input
                        type="text"
                        required
                        value={prodForm.cuisine}
                        onChange={(e) => setProdForm({ ...prodForm, cuisine: e.target.value })}
                        placeholder="e.g. Kerala, Chettinad, Gujarati, Bengali"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Prep Time */}
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Preparation Time (Hours) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={prodForm.prep_time_hours}
                        onChange={(e) => setProdForm({ ...prodForm, prep_time_hours: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Shelf Life */}
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Shelf Life (Days) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={prodForm.shelf_life_days}
                        onChange={(e) => setProdForm({ ...prodForm, shelf_life_days: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Product Photos Upload + URL */}
                    <div className="sm:col-span-2 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-forest-800" />
                          <span>Product Photos (Shown in Your Store & Marketplace) *</span>
                        </label>
                        <span className="text-[10px] text-stone-500">JPG, PNG, WEBP up to 5 MB each</span>
                      </div>

                      {/* File Upload Dropzone */}
                      <label className="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-forest-300 hover:border-forest-600 rounded-2xl bg-cream-50/70 hover:bg-emerald-50/30 cursor-pointer transition text-center">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          multiple
                          className="hidden"
                          onChange={(e) => handleProductFilesUpload(e.target.files)}
                        />
                        {uploadingImages ? (
                          <div className="flex items-center gap-2 text-xs font-bold text-forest-800">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Uploading photos to your store...</span>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <Upload className="w-6 h-6 text-forest-700 mx-auto" />
                            <p className="text-xs font-bold text-forest-950">
                              Click to upload product pictures from your device
                            </p>
                            <p className="text-[11px] text-stone-500">
                              Select one or multiple photos — the first photo becomes your store card cover
                            </p>
                          </div>
                        )}
                      </label>

                      {/* Preview Grid */}
                      {productImageList.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {productImageList.map((imgUrl, idx) => (
                            <div
                              key={`${imgUrl}-${idx}`}
                              className="relative group rounded-2xl overflow-hidden border border-cream-300 bg-white aspect-square shadow-xs"
                            >
                              <img
                                src={imgUrl}
                                alt={`Product preview ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              {idx === 0 && (
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-forest-900/90 text-white text-[9px] font-bold uppercase tracking-wider">
                                  Cover
                                </span>
                              )}
                              <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/75 via-black/40 to-transparent flex items-center justify-between gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
                                {idx > 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => handleMakeCoverImage(idx)}
                                    className="px-2 py-0.5 rounded bg-white/90 text-stone-900 text-[10px] font-bold hover:bg-white"
                                  >
                                    Set Cover
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-white/80 font-medium px-1">Primary</span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveProductImage(idx)}
                                  className="p-1 rounded bg-rose-600 hover:bg-rose-700 text-white"
                                  title="Remove image"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Optional Manual Image URL Adder */}
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={manualImageUrl}
                          onChange={(e) => setManualImageUrl(e.target.value)}
                          placeholder="Or paste an image URL (https://...)"
                          className="flex-1 px-3 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                        />
                        <button
                          type="button"
                          onClick={handleAddManualImageUrl}
                          className="px-3.5 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-bold shrink-0"
                        >
                          + Add URL
                        </button>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Story & Dish Description *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={prodForm.description}
                        onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                        placeholder="Describe the recipe origin, family technique, and aroma..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Ingredients */}
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Ingredients List *
                      </label>
                      <input
                        type="text"
                        required
                        value={prodForm.ingredients}
                        onChange={(e) => setProdForm({ ...prodForm, ingredients: e.target.value })}
                        placeholder="e.g. Raw mangoes, sesame oil, fenugreek, red chilli, asafoetida, rock salt"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Allergens */}
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Allergens (Optional)
                      </label>
                      <input
                        type="text"
                        value={prodForm.allergens}
                        onChange={(e) => setProdForm({ ...prodForm, allergens: e.target.value })}
                        placeholder="e.g. Contains mustard, nuts, gluten"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Clean-Ingredient & Cooking Method Badges */}
                    <div className="sm:col-span-2 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2.5">
                      <label className="text-[11px] font-bold text-emerald-950 uppercase tracking-wider block">
                        Clean-Ingredient & Cooking Method Badges
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          'Cold-Pressed Oil',
                          'Zero Preservatives',
                          'Zero Refined Sugar',
                          'Zero Maida',
                          'Stone-Ground',
                          'Sun-Dried',
                          'Clay-Pot Cooked',
                          'Pure A2 Ghee',
                        ].map((badge) => {
                          const selected = prodForm.clean_badges.split(',').map((s) => s.trim()).includes(badge);
                          return (
                            <button
                              key={badge}
                              type="button"
                              onClick={() =>
                                setProdForm({ ...prodForm, clean_badges: toggleCommaTag(prodForm.clean_badges, badge) })
                              }
                              className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                                selected
                                  ? 'bg-emerald-700 text-white border-emerald-700'
                                  : 'bg-white text-stone-700 border-emerald-200 hover:border-emerald-500'
                              }`}
                            >
                              {selected ? '✓ ' : '+ '}{badge}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Pre-WhatsApp Customer Customization Toggles */}
                    <div className="sm:col-span-2 p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2.5">
                      <label className="text-[11px] font-bold text-amber-950 uppercase tracking-wider block">
                        Pre-WhatsApp Customer Personalization Options
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          'Less Spicy',
                          'Extra Spicy',
                          'No Onion / No Garlic (Jain)',
                          'Jaggery Instead of Sugar',
                          'Extra Ghee',
                          'Gift Wrap',
                        ].map((opt) => {
                          const selected = prodForm.customization_options.split(',').map((s) => s.trim()).includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setProdForm({
                                  ...prodForm,
                                  customization_options: toggleCommaTag(prodForm.customization_options, opt),
                                })
                              }
                              className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                                selected
                                  ? 'bg-amber-700 text-white border-amber-700'
                                  : 'bg-white text-stone-700 border-amber-200 hover:border-amber-500'
                              }`}
                            >
                              {selected ? '✓ ' : '+ '}{opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Batch Drop & Festival Special */}
                    <div className="sm:col-span-2 p-4 rounded-2xl bg-cream-50 border border-cream-300 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="text-[11px] font-bold text-forest-950 uppercase tracking-wider">
                          Live Batch Drop & Festival Pre-Order (Optional)
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">
                            Next Fresh Batch Date / Window
                          </label>
                          <input
                            type="text"
                            value={prodForm.batch_ready_date}
                            onChange={(e) => setProdForm({ ...prodForm, batch_ready_date: e.target.value })}
                            placeholder="e.g. Friday, Dec 18 (5 PM)"
                            className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">
                            Festival Pre-Order Tag
                          </label>
                          <select
                            value={prodForm.festival_tag}
                            onChange={(e) => setProdForm({ ...prodForm, festival_tag: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-white text-xs"
                          >
                            <option value="">None (Year-round dish)</option>
                            <option value="Onam">Onam Special</option>
                            <option value="Diwali">Diwali Faral & Mithai</option>
                            <option value="Pongal">Pongal / Sankranti</option>
                            <option value="Durga Puja">Durga Puja</option>
                            <option value="Christmas">Christmas & Plum Cakes</option>
                            <option value="Bihu">Bihu Special</option>
                            <option value="Holi">Holi Gujiya & Snacks</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">
                            Total Batch Slots (e.g. 15 jars)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={prodForm.batch_slots_total}
                            onChange={(e) => setProdForm({ ...prodForm, batch_slots_total: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">
                            Slots Remaining
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={prodForm.batch_slots_remaining}
                            onChange={(e) => setProdForm({ ...prodForm, batch_slots_remaining: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-white text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">
                            Batch Note
                          </label>
                          <input
                            type="text"
                            value={prodForm.batch_note}
                            onChange={(e) => setProdForm({ ...prodForm, batch_note: e.target.value })}
                            placeholder="e.g. Small batch of 15 glass jars — sun-cured for 7 days"
                            className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-white text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-cream-200 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleResetProdForm}
                      className="px-5 py-2.5 rounded-xl border border-cream-300 text-stone-700 font-bold text-xs hover:bg-cream-100"
                    >
                      Reset
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 font-bold text-xs shadow-sm transition-all"
                    >
                      {editingProduct ? 'Save Changes' : 'Publish Product'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* TAB: STORE PROFILE */}
            {/* ------------------------------------------------------------- */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-sm space-y-6">
                <div className="pb-4 border-b border-cream-200">
                  <h3 className="font-serif font-bold text-xl text-forest-950">
                    Artisanal Kitchen Profile
                  </h3>
                  <p className="text-xs text-stone-600">
                    Update your brand story, WhatsApp contact, and kitchen location
                  </p>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  {/* Store Avatar & Banner Upload */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-cream-50 border border-cream-200">
                    <div className="flex items-center gap-3">
                      <img
                        src={profileForm.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'}
                        alt="Kitchen profile"
                        className="w-14 h-14 rounded-2xl object-cover border border-cream-300 bg-white shrink-0"
                      />
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
                          Store / Kitchen Logo (Optional)
                        </span>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-cream-100 border border-cream-300 text-[11px] font-bold text-forest-900 cursor-pointer transition">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Logo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleProfilePhotoUpload(e.target.files?.[0], 'profile_image')}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <img
                        src={profileForm.banner_image || 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=400&q=80'}
                        alt="Store banner"
                        className="w-20 h-14 rounded-xl object-cover border border-cream-300 bg-white shrink-0"
                      />
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
                          Storefront Cover Banner
                        </span>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-cream-100 border border-cream-300 text-[11px] font-bold text-forest-900 cursor-pointer transition">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Banner</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleProfilePhotoUpload(e.target.files?.[0], 'banner_image')}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Brand / Store Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.brand_name}
                        onChange={(e) => setProfileForm({ ...profileForm, brand_name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        WhatsApp Contact Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={profileForm.whatsapp_number}
                        onChange={(e) => setProfileForm({ ...profileForm, whatsapp_number: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Tagline (One-sentence philosophy)
                      </label>
                      <input
                        type="text"
                        value={profileForm.tagline}
                        onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                        placeholder="e.g. Authentic Malabar heirlooms crafted in small batches"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Kitchen Story & Bio
                      </label>
                      <textarea
                        rows={3}
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.state}
                        onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        City / Town *
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.city}
                        onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Locality (Area / Neighbourhood)
                      </label>
                      <input
                        type="text"
                        value={profileForm.locality}
                        onChange={(e) => setProfileForm({ ...profileForm, locality: e.target.value })}
                        placeholder="e.g. Fort Kochi, Panampilly Nagar"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        PIN Code
                      </label>
                      <input
                        type="text"
                        value={profileForm.pincode}
                        onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                        Native Cuisine Origin (Taste of Home)
                      </label>
                      <input
                        type="text"
                        value={profileForm.native_cuisine_origin}
                        onChange={(e) => setProfileForm({ ...profileForm, native_cuisine_origin: e.target.value })}
                        placeholder="e.g. Kerala (if cooking Kerala dishes in Bangalore)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                    </div>

                    {/* Behind the Kitchen Walkthrough & Hygiene */}
                    <div className="sm:col-span-2 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-3 mt-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-950">
                        Behind the Kitchen & Hygiene Walkthrough (Builds Customer Trust)
                      </h4>
                      <div>
                        <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">
                          Kitchen Hygiene & Packaging Pledge
                        </label>
                        <input
                          type="text"
                          value={profileForm.hygiene_pledge_note}
                          onChange={(e) => setProfileForm({ ...profileForm, hygiene_pledge_note: e.target.value })}
                          placeholder="e.g. Prepared in dedicated vegetarian kitchen with RO water and vacuum-sealed glass jars"
                          className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">
                          Short Kitchen Video / Story Link (Optional)
                        </label>
                        <input
                          type="url"
                          value={profileForm.kitchen_video_url}
                          onChange={(e) => setProfileForm({ ...profileForm, kitchen_video_url: e.target.value })}
                          placeholder="https://youtube.com/... or MP4 link"
                          className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-stone-600 uppercase">
                            Kitchen Prep & Packaging Photos (Up to 3)
                          </span>
                          <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer">
                            <Upload className="w-3 h-3" />
                            <span>Upload Kitchen Photos</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={(e) => handleKitchenPhotosUpload(e.target.files)}
                            />
                          </label>
                        </div>
                        {kitchenPhotosList.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {kitchenPhotosList.map((url, idx) => (
                              <div key={idx} className="relative w-20 h-16 rounded-xl overflow-hidden border border-emerald-300">
                                <img src={url} alt={`Kitchen ${idx + 1}`} className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setProfileForm({
                                      ...profileForm,
                                      kitchen_photos: kitchenPhotosList.filter((_, i) => i !== idx).join(', '),
                                    })
                                  }
                                  className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-rose-600 text-white"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-cream-200 flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 font-bold text-xs shadow-sm transition-all"
                    >
                      Save Store Profile
                    </button>
                  </div>
                </form>

                {/* Seller Account Password Security */}
                <div className="pt-6 border-t border-cream-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-serif font-bold text-lg text-forest-950">Account &amp; Password Security</h4>
                      <p className="text-xs text-stone-600">
                        Update your seller login password or reset it using your registered mobile/WhatsApp number.
                      </p>
                    </div>
                    {onOpenForgotPassword && (
                      <button
                        type="button"
                        onClick={onOpenForgotPassword}
                        className="text-xs font-bold text-terracotta-700 hover:text-terracotta-800 underline"
                      >
                        Forgot Current Password? Reset via Phone
                      </button>
                    )}
                  </div>

                  {pwMessage && (
                    <div className={`p-3 rounded-xl text-xs font-medium border ${
                      pwMessage.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}>
                      {pwMessage.text}
                    </div>
                  )}

                  <form onSubmit={handleChangeSellerPassword} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">Current Password</label>
                      <input
                        type="password"
                        required
                        value={pwCurrent}
                        onChange={(e) => setPwCurrent(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">New Password (min 6)</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={pwNew}
                        onChange={(e) => setPwNew(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-stone-600 uppercase block mb-1">Confirm New</label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={pwConfirm}
                          onChange={(e) => setPwConfirm(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={changingPw}
                        className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-950 text-white text-xs font-bold self-end disabled:opacity-50"
                      >
                        {changingPw ? 'Saving...' : 'Update'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* TAB: FSSAI & VERIFICATION */}
            {/* ------------------------------------------------------------- */}
            {activeTab === 'fssai' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-sm space-y-6">
                <div className="pb-4 border-b border-cream-200">
                  <h3 className="font-serif font-bold text-xl text-forest-950 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-forest-800" />
                    <span>Food Safety & FSSAI Verification</span>
                  </h3>
                  <p className="text-xs text-stone-600">
                    Submit your FSSAI registration to build customer trust
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-2.5 text-xs">
                  {seller?.owner_name && (
                    <div className="flex items-center justify-between">
                      <span className="text-stone-600 font-semibold">Registered Licence Holder:</span>
                      <span className="font-bold text-forest-950">{seller.owner_name}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between font-bold">
                    <span>FSSAI Verification Status:</span>
                    <span className={`px-2.5 py-1 rounded-md ${seller?.fssai_status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' :
                      seller?.fssai_status === 'SUBMITTED' ? 'bg-amber-100 text-amber-800' :
                        'bg-stone-200 text-stone-700'
                      }`}>
                      {seller?.fssai_status || 'NOT_SUBMITTED'}
                    </span>
                  </div>
                  {seller?.fssai_auto_check_summary && (
                    <p className="text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-[11px] font-medium">
                      {seller.fssai_auto_check_summary}
                    </p>
                  )}
                  {seller?.aadhaar_number && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-stone-600 font-semibold">Aadhaar KYC:</span>
                      <span className="font-mono font-bold text-stone-800">
                        {seller.aadhaar_number} ({seller.aadhaar_status || 'VERIFIED'})
                      </span>
                    </div>
                  )}
                  <p className="text-stone-600 text-[11px]">
                    * Note: 14-digit FSSAI numbers undergo automatic FoSCoS structure & state-code validation; final storefront approval is managed by Yummora Admin.
                  </p>
                </div>

                <form onSubmit={(e) => handleSaveFssai(e, false)} className="space-y-4">
                  <div>
                    <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-1">
                      FSSAI 14-Digit Registration / Licence Number
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={14}
                        value={profileForm.fssai_number}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, '').slice(0, 14);
                          setProfileForm({ ...profileForm, fssai_number: digits });
                          if (digits.length === 14) {
                            runLiveFssaiCheck(digits);
                          } else {
                            setFssaiLiveCheck(null);
                          }
                        }}
                        placeholder="e.g. 21324000001234"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-forest-800"
                      />
                      <button
                        type="button"
                        onClick={() => runLiveFssaiCheck()}
                        disabled={checkingFssai}
                        className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                      >
                        {checkingFssai ? 'Checking...' : 'Check FSSAI'}
                      </button>
                    </div>
                  </div>

                  {fssaiLiveCheck && (
                    <div className={`p-3 rounded-xl border text-xs space-y-1 ${
                      fssaiLiveCheck.is_valid
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}>
                      <p className="font-bold">
                        {fssaiLiveCheck.is_valid ? '✓ FSSAI Auto-Verified!' : '⚠ Automatic Verification Did Not Pass'}
                      </p>
                      <p className="text-[11px]">{fssaiLiveCheck.message}</p>
                    </div>
                  )}

                  {fssaiLiveCheck && !fssaiLiveCheck.is_valid && (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
                      <p className="text-xs font-bold text-amber-950">
                        Automatic FSSAI check didn&apos;t work out? Upload your certificate for Admin Manual Verification:
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-xs font-bold text-amber-950 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingFssaiDoc ? 'Uploading...' : fssaiDocUrl ? 'Change FSSAI Certificate' : 'Upload FSSAI Certificate (JPG/PNG/PDF)'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,.pdf"
                            className="hidden"
                            onChange={(e) => handleUploadFssaiDoc(e.target.files?.[0])}
                          />
                        </label>
                        {fssaiDocUrl && (
                          <a href={fssaiDocUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-emerald-700 underline">
                            View Attached Certificate
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        value={fssaiFallbackReason}
                        onChange={(e) => setFssaiFallbackReason(e.target.value)}
                        placeholder="Optional note for Admin (e.g. renewal receipt or interstate registration)"
                        className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={(e) => handleSaveFssai(e, true)}
                        className="px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs transition"
                      >
                        Request Admin Manual FSSAI Verification
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={Boolean(fssaiLiveCheck && !fssaiLiveCheck.is_valid)}
                    className="px-6 py-2.5 rounded-xl bg-forest-800 text-cream-50 font-bold text-xs hover:bg-forest-900 transition-colors disabled:opacity-45"
                  >
                    Save Auto-Verified FSSAI
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
