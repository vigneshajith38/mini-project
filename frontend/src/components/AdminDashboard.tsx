import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, AlertTriangle, Users, Store, Package, Star,
  CheckCircle, XCircle, Search, Eye, Filter, RefreshCw, FileText,
  Clock, Tag, Lock, Sparkles, MessageSquare, History, ShieldAlert,
  ArrowUpRight, AlertCircle, Check, X, ShieldX, CheckSquare
} from 'lucide-react';
import {
  AdminStats, fetchAdminStats,
  fetchAdminSellers, updateAdminSellerApproval, updateAdminSellerFSSAI,
  fetchAdminProducts, updateAdminProductModeration,
  fetchAdminReviews, updateAdminReviewModeration,
  fetchAdminReports, updateAdminReport,
  fetchAdminUsers, updateAdminUserStatus,
  fetchAdminAuditLogs,
  createAdminCategory, deleteAdminCategory,
  fetchCategories,
  SellerProfileItem, Product, Category, ReportItem, AuditLogItem, AdminUserItem, AdminReviewItem
} from '../services/api';

interface AdminDashboardProps {
  onBackToHome: () => void;
  onViewProduct?: (slug: string) => void;
  onViewSeller?: (slug: string) => void;
}

type TabType =
  | 'overview'
  | 'sellers'
  | 'fssai'
  | 'products'
  | 'reviews'
  | 'reports'
  | 'categories'
  | 'featured'
  | 'users'
  | 'audit';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onBackToHome,
  onViewProduct,
  onViewSeller
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Tab data states
  const [sellers, setSellers] = useState<SellerProfileItem[]>([]);
  const [loadingSellers, setLoadingSellers] = useState(false);
  const [sellerSearch, setSellerSearch] = useState('');
  const [sellerApprovalFilter, setSellerApprovalFilter] = useState('');
  const [sellerFSSAIFilter, setSellerFSSAIFilter] = useState('');

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [productActiveFilter, setProductActiveFilter] = useState<string>('all');

  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportStatusFilter, setReportStatusFilter] = useState('');

  const [categories, setCategories] = useState<Category[]>([]);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatImg, setNewCatImg] = useState('');
  const [creatingCat, setCreatingCat] = useState(false);

  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [userSearch, setUserSearch] = useState('');

  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);

  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; name: string; brand: string } | null>(null);

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setActionMessage({ text, type });
    setTimeout(() => setActionMessage(null), 3500);
  };

  const loadStats = async () => {
    setLoadingStats(true);
    const data = await fetchAdminStats();
    setStats(data);
    setLoadingStats(false);
  };

  const loadSellers = async () => {
    setLoadingSellers(true);
    const data = await fetchAdminSellers({
      search: sellerSearch || undefined,
      approval_status: activeTab === 'sellers' ? (sellerApprovalFilter || undefined) : undefined,
      fssai_status: activeTab === 'fssai' ? (sellerFSSAIFilter || undefined) : undefined,
      include_awaiting_fssai: activeTab === 'fssai',
    });
    setSellers(data);
    setLoadingSellers(false);
  };

  const loadProducts = async () => {
    setLoadingProducts(true);
    const data = await fetchAdminProducts({
      search: productSearch || undefined,
      is_active: productActiveFilter === 'all' ? undefined : productActiveFilter === 'active'
    });
    setProducts(data);
    setLoadingProducts(false);
  };

  const loadReviews = async () => {
    setLoadingReviews(true);
    const data = await fetchAdminReviews();
    setReviews(data);
    setLoadingReviews(false);
  };

  const loadReports = async () => {
    setLoadingReports(true);
    const data = await fetchAdminReports({
      status: reportStatusFilter || undefined
    });
    setReports(data);
    setLoadingReports(false);
  };

  const loadCategories = async () => {
    const data = await fetchCategories();
    setCategories(data);
  };

  const loadUsers = async () => {
    setLoadingUsers(true);
    const data = await fetchAdminUsers({
      role: userRoleFilter || undefined,
      search: userSearch || undefined
    });
    setUsers(data);
    setLoadingUsers(false);
  };

  const loadAudit = async () => {
    setLoadingAudit(true);
    const data = await fetchAdminAuditLogs(60);
    setAuditLogs(data);
    setLoadingAudit(false);
  };

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'sellers' || activeTab === 'fssai') loadSellers();
  }, [sellerApprovalFilter, sellerFSSAIFilter]);

  useEffect(() => {
    if (activeTab === 'sellers' || activeTab === 'fssai') loadSellers();
    if (activeTab === 'products' || activeTab === 'featured') loadProducts();
    if (activeTab === 'reviews') loadReviews();
    if (activeTab === 'reports') loadReports();
    if (activeTab === 'categories') loadCategories();
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'audit') loadAudit();
  }, [activeTab]);

  // Actions
  const handleApproveSeller = async (sellerId: number) => {
    try {
      await updateAdminSellerApproval(sellerId, { approval_status: 'APPROVED' });
      notify('Seller application approved successfully.');
      loadSellers();
      loadStats();
    } catch (err: any) {
      notify(err.message || 'Failed to update seller status.', 'error');
    }
  };

  const handleRejectSeller = async (sellerId: number) => {
    const reason = prompt('Please enter a brief rejection reason:') || 'Incomplete details';
    try {
      await updateAdminSellerApproval(sellerId, { approval_status: 'REJECTED', rejection_reason: reason });
      notify('Seller application marked as REJECTED.');
      loadSellers();
      loadStats();
    } catch (err: any) {
      notify(err.message || 'Failed to reject seller.', 'error');
    }
  };

  const handleVerifyFSSAI = async (sellerId: number) => {
    const notes = prompt('Enter verification review note (optional):') || 'Verified manual 14-digit registration';
    try {
      await updateAdminSellerFSSAI(sellerId, { fssai_status: 'VERIFIED', verification_notes: notes });
      notify('FSSAI marked VERIFIED — storefront moved to Approval queue.');
      loadSellers();
      loadStats();
    } catch (err: any) {
      notify(err.message || 'Failed to verify FSSAI.', 'error');
    }
  };

  const handleRejectFSSAI = async (sellerId: number) => {
    const notes = prompt('Reason for rejecting FSSAI:') || 'Invalid or unverifiable licence registration number';
    try {
      await updateAdminSellerFSSAI(sellerId, { fssai_status: 'REJECTED', verification_notes: notes });
      notify('Seller FSSAI marked as REJECTED.', 'error');
      loadSellers();
      loadStats();
    } catch (err: any) {
      notify(err.message || 'Failed to reject FSSAI.', 'error');
    }
  };

  const handleToggleProductStatus = async (prod: Product) => {
    const nextActive = !prod.is_active;
    const res = await updateAdminProductModeration(prod.id, { is_active: nextActive });
    if (res) {
      notify(`Product listing ${nextActive ? 'activated' : 'suspended'}.`);
      loadProducts();
      loadStats();
    }
  };

  const handleToggleProductFeatured = async (prod: Product) => {
    const nextFeatured = !prod.is_featured;
    const res = await updateAdminProductModeration(prod.id, { is_featured: nextFeatured });
    if (res) {
      notify(`Product ${nextFeatured ? 'featured on homepage' : 'removed from featured'}.`);
      loadProducts();
    }
  };

  const handleReviewModeration = async (reviewId: number, status: string) => {
    const ok = await updateAdminReviewModeration(reviewId, status);
    if (ok) {
      notify(`Review status updated to ${status}.`);
      loadReviews();
      loadStats();
    }
  };

  const handleResolveReport = async (reportId: number) => {
    const notes = prompt('Enter resolution notes:') || 'Investigated and resolved with seller';
    const res = await updateAdminReport(reportId, { status: 'RESOLVED', resolution_notes: notes });
    if (res) {
      notify('Report marked as RESOLVED.');
      loadReports();
      loadStats();
    }
  };

  const handleDismissReport = async (reportId: number) => {
    const notes = prompt('Enter dismissal notes:') || 'Notice determined to be unsubstantiated';
    const res = await updateAdminReport(reportId, { status: 'DISMISSED', resolution_notes: notes });
    if (res) {
      notify('Report dismissed.');
      loadReports();
      loadStats();
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setCreatingCat(true);
    const cat = await createAdminCategory({
      name: newCatName.trim(),
      description: newCatDesc.trim() || undefined,
      image_url: newCatImg.trim() || undefined
    });
    setCreatingCat(false);
    if (cat) {
      notify(`Category "${cat.name}" added successfully.`);
      setNewCatName('');
      setNewCatDesc('');
      setNewCatImg('');
      loadCategories();
    } else {
      notify('Failed to create category.', 'error');
    }
  };

  const handleDeleteCategory = async (catId: number, catName: string) => {
    if (!confirm(`Are you sure you want to delete category "${catName}"?`)) return;
    const res = await deleteAdminCategory(catId);
    if (res.ok) {
      notify(`Category "${catName}" deleted.`);
      loadCategories();
    } else {
      notify(res.message || 'Cannot delete category (active products may belong to it).', 'error');
    }
  };

  const handleToggleUserActive = async (user: AdminUserItem) => {
    const next = !user.is_active;
    const res = await updateAdminUserStatus(user.id, { is_active: next });
    if (res) {
      notify(`User ${next ? 'activated' : 'suspended'}.`);
      loadUsers();
      loadStats();
    }
  };

  return (
    <div className="min-h-screen bg-stone-100/70 text-stone-900 pb-20">
      {/* Toast */}
      {actionMessage && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 animate-fade-in ${
          actionMessage.type === 'success'
            ? 'bg-emerald-900 text-emerald-100 border-emerald-700'
            : 'bg-red-900 text-red-100 border-red-700'
        }`}>
          {actionMessage.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
          <span className="text-sm font-medium">{actionMessage.text}</span>
        </div>
      )}

      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 bg-stone-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-inner">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-lg tracking-tight">Yummora</span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Operations Control
                </span>
              </div>
              <p className="text-[11px] text-stone-400">Trust, Safety & Marketplace Administration</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                loadStats();
                notify('Refreshed marketplace statistics.');
              }}
              className="p-2 rounded-xl text-stone-300 hover:text-white hover:bg-stone-800 transition"
              title="Refresh Stats"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onBackToHome}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-xs font-semibold text-stone-200 transition"
            >
              Exit to Marketplace
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-stone-800 overflow-x-auto flex gap-1 scrollbar-none py-1">
          {[
            { id: 'overview', label: 'Overview', icon: ShieldCheck },
            { id: 'sellers', label: 'Sellers', icon: Store, badge: stats?.pending_seller_applications },
            { id: 'fssai', label: 'FSSAI Verification', icon: FileText, badge: stats?.pending_fssai_reviews },
            { id: 'products', label: 'Products & Moderation', icon: Package, badge: stats?.pending_moderation_products },
            { id: 'reviews', label: 'Reviews', icon: Star, badge: stats?.reviews_awaiting_moderation },
            { id: 'reports', label: 'Complaints', icon: ShieldAlert, badge: stats?.pending_complaints },
            { id: 'categories', label: 'Categories', icon: Tag },
            { id: 'featured', label: 'Featured Listings', icon: Sparkles },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'audit', label: 'Audit Trail', icon: History }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                  isActive
                    ? 'bg-emerald-700/80 text-white shadow-sm'
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {!!tab.badge && tab.badge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-stone-900">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* ========================================================= */}
        {/* TAB 1: OVERVIEW */}
        {/* ========================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            {/* KPI Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm">
                <div className="flex items-center justify-between text-stone-500 text-xs uppercase tracking-wider font-semibold">
                  <span>Total Users</span>
                  <Users className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-serif text-3xl font-bold text-stone-900">
                    {loadingStats ? '—' : stats?.total_users}
                  </span>
                  <span className="text-xs text-stone-500">
                    ({stats?.total_customers} cust, {stats?.total_sellers} sellers)
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm">
                <div className="flex items-center justify-between text-stone-500 text-xs uppercase tracking-wider font-semibold">
                  <span>Seller Queue</span>
                  <Store className="w-4 h-4 text-amber-600" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-serif text-3xl font-bold text-amber-700">
                    {loadingStats ? '—' : stats?.pending_seller_applications}
                  </span>
                  <span className="text-xs text-stone-500">
                    pending ({stats?.approved_sellers} approved)
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm">
                <div className="flex items-center justify-between text-stone-500 text-xs uppercase tracking-wider font-semibold">
                  <span>FSSAI Reviews</span>
                  <FileText className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-serif text-3xl font-bold text-stone-900">
                    {loadingStats ? '—' : stats?.pending_fssai_reviews}
                  </span>
                  <span className="text-xs text-stone-500">
                    awaiting verification
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm">
                <div className="flex items-center justify-between text-stone-500 text-xs uppercase tracking-wider font-semibold">
                  <span>Trust / Complaints</span>
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-serif text-3xl font-bold text-red-700">
                    {loadingStats ? '—' : stats?.pending_complaints}
                  </span>
                  <span className="text-xs text-stone-500">
                    active reports ({stats?.reported_listings} listings)
                  </span>
                </div>
              </div>
            </div>

            {/* Marketplace Engagement Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-emerald-950 text-white rounded-3xl p-6 border border-emerald-900 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold">Catalog Reach</h3>
                    <p className="text-xs text-emerald-300">Live products and home-chef discovery engagement</p>
                  </div>
                  <Package className="w-6 h-6 text-emerald-400" />
                </div>
                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-emerald-900/60 text-center">
                  <div>
                    <div className="text-2xl font-serif font-bold text-white">{stats?.total_products}</div>
                    <div className="text-[11px] text-emerald-300 uppercase tracking-wider mt-0.5">Total Products</div>
                  </div>
                  <div>
                    <div className="text-2xl font-serif font-bold text-emerald-400">{stats?.active_products}</div>
                    <div className="text-[11px] text-emerald-300 uppercase tracking-wider mt-0.5">Active Published</div>
                  </div>
                  <div>
                    <div className="text-2xl font-serif font-bold text-amber-300">{stats?.total_product_views}</div>
                    <div className="text-[11px] text-emerald-300 uppercase tracking-wider mt-0.5">Total Views</div>
                  </div>
                </div>
              </div>

              <div className="bg-stone-900 text-white rounded-3xl p-6 border border-stone-800 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold">Direct Ordering Velocity</h3>
                    <p className="text-xs text-stone-400">Customer enquiries & WhatsApp conversion intents</p>
                  </div>
                  <MessageSquare className="w-6 h-6 text-emerald-400" />
                </div>
                <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-stone-800 text-center">
                  <div>
                    <div className="text-3xl font-serif font-bold text-emerald-400">{stats?.total_whatsapp_inquiries}</div>
                    <div className="text-[11px] text-stone-400 uppercase tracking-wider mt-0.5">WhatsApp Orders Started</div>
                  </div>
                  <div>
                    <div className="text-3xl font-serif font-bold text-white">{stats?.verified_fssai_sellers}</div>
                    <div className="text-[11px] text-stone-400 uppercase tracking-wider mt-0.5">Verified FSSAI Kitchens</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Cards */}
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm">
              <h3 className="font-serif text-lg font-bold text-stone-900 mb-4">Operations Priority Shortcuts</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  onClick={() => {
                    setSellerApprovalFilter('PENDING');
                    setActiveTab('sellers');
                  }}
                  className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100/70 border border-amber-200 text-left transition group"
                >
                  <div className="text-amber-800 font-semibold text-sm flex items-center justify-between">
                    <span>Review Seller Onboarding</span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
                  </div>
                  <p className="text-xs text-amber-700/80 mt-1">
                    {stats?.pending_seller_applications || 0} applications awaiting admin verification
                  </p>
                </button>

                <button
                  onClick={() => {
                    setSellerFSSAIFilter('PENDING_REVIEW');
                    setActiveTab('fssai');
                  }}
                  className="p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-200 text-left transition group"
                >
                  <div className="text-emerald-900 font-semibold text-sm flex items-center justify-between">
                    <span>Audit FSSAI Documentation</span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
                  </div>
                  <p className="text-xs text-emerald-800/80 mt-1">
                    {stats?.pending_fssai_reviews || 0} kitchen registrations requiring review
                  </p>
                </button>

                <button
                  onClick={() => {
                    setReportStatusFilter('OPEN');
                    setActiveTab('reports');
                  }}
                  className="p-4 rounded-2xl bg-red-50 hover:bg-red-100/70 border border-red-200 text-left transition group"
                >
                  <div className="text-red-900 font-semibold text-sm flex items-center justify-between">
                    <span>Safety & Food Complaints</span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
                  </div>
                  <p className="text-xs text-red-800/80 mt-1">
                    {stats?.pending_complaints || 0} customer safety notices need attention
                  </p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: SELLERS & APPLICATIONS */}
        {/* ========================================================= */}
        {activeTab === 'sellers' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900">Seller Onboarding & Storefronts</h3>
                <p className="text-xs text-stone-500">Approve, reject, or manage home kitchen vendors across India</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search brand, city, state..."
                    value={sellerSearch}
                    onChange={(e) => setSellerSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadSellers()}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                  />
                </div>
                <select
                  value={sellerApprovalFilter}
                  onChange={(e) => {
                    setSellerApprovalFilter(e.target.value);
                  }}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-800"
                >
                  <option value="">All Approvals</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                </select>
                <button
                  onClick={loadSellers}
                  className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold"
                >
                  Filter
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-50/80 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                      <th className="py-3.5 px-6">Kitchen / Brand</th>
                      <th className="py-3.5 px-4">Location</th>
                      <th className="py-3.5 px-4">Aadhaar KYC</th>
                      <th className="py-3.5 px-4">FSSAI Status</th>
                      <th className="py-3.5 px-4">Approval</th>
                      <th className="py-3.5 px-4">Stats</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-sm">
                    {loadingSellers ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-xs text-stone-400">Loading sellers...</td>
                      </tr>
                    ) : sellers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-xs text-stone-400">No sellers matching filter.</td>
                      </tr>
                    ) : (
                      sellers.map((s) => (
                        <tr key={s.id} className="hover:bg-stone-50/60 transition">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              {s.profile_image ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewPhoto({
                                      url: s.profile_image!,
                                      name: s.owner_name || s.brand_name,
                                      brand: s.brand_name,
                                    })
                                  }
                                  className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-emerald-200 hover:border-emerald-600 shadow-xs shrink-0 transition"
                                  title="Click to inspect store logo"
                                >
                                  <img
                                    src={s.profile_image}
                                    alt={s.brand_name}
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              ) : (
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-sm font-serif font-bold text-emerald-800 shrink-0">
                                  {s.brand_name.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <div className="font-semibold text-stone-900">{s.brand_name}</div>
                                {s.owner_name && (
                                  <div className="text-xs font-medium text-emerald-800">
                                    Person: {s.owner_name}
                                  </div>
                                )}
                                <div className="text-[11px] text-stone-500 truncate max-w-xs">{s.tagline || s.city}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-xs text-stone-700">
                            <div>{s.city}, {s.state}</div>
                            <div className="text-stone-400">{s.pincode}</div>
                          </td>
                          <td className="py-4 px-4 text-xs">
                            <div className="font-mono text-stone-800 font-medium">{s.aadhaar_number || '—'}</div>
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold mt-0.5 ${
                              s.aadhaar_status === 'VERIFIED' || s.aadhaar_status === 'FORMAT_VERIFIED'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-stone-100 text-stone-500'
                            }`}>
                              {s.aadhaar_status || 'NOT_SUBMITTED'}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              s.fssai_status === 'VERIFIED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : s.fssai_status === 'REJECTED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {s.fssai_status}
                            </span>
                            {s.fssai_number && (
                              <div className="text-[10px] font-mono text-stone-500 mt-0.5">{s.fssai_number}</div>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              s.approval_status === 'APPROVED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : s.approval_status === 'REJECTED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {s.approval_status}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-xs text-stone-600">
                            <div>★ {(s.rating ?? s.rating_average)?.toFixed(1) || '5.0'} ({s.review_count ?? s.total_reviews ?? 0})</div>
                            <div className="text-stone-400">{s.views_count || 0} views</div>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {onViewSeller && (
                                <button
                                  onClick={() => onViewSeller(s.slug)}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition"
                                  title="View Storefront"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}
                              {s.approval_status !== 'APPROVED' && (
                                <button
                                  onClick={() => handleApproveSeller(s.id)}
                                  disabled={s.fssai_status !== 'VERIFIED'}
                                  title={s.fssai_status !== 'VERIFIED' ? 'Verify FSSAI first before approving storefront' : 'Approve storefront'}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition"
                                >
                                  Approve
                                </button>
                              )}
                              {s.approval_status !== 'REJECTED' && (
                                <button
                                  onClick={() => handleRejectSeller(s.id)}
                                  className="px-2.5 py-1 rounded-lg bg-stone-200 hover:bg-red-100 hover:text-red-700 text-stone-700 text-xs font-semibold transition"
                                >
                                  Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: FSSAI VERIFICATION QUEUE */}
        {/* ========================================================= */}
        {activeTab === 'fssai' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900">Food Safety (FSSAI) Review Queue</h3>
                <p className="text-xs text-stone-500">
                  Manual admin verification of 14-digit FSSAI registration numbers & certificates
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-500 font-medium">Filter Status:</span>
                <select
                  value={sellerFSSAIFilter}
                  onChange={(e) => {
                    setSellerFSSAIFilter(e.target.value);
                  }}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-800"
                >
                  <option value="">All FSSAI States</option>
                  <option value="PENDING_REVIEW">Needs Manual Review (Auto Failed)</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="VERIFIED">Verified</option>
                  <option value="REJECTED">Rejected</option>
                </select>
                <button
                  onClick={loadSellers}
                  className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold"
                >
                  Refresh
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sellers.map((s) => (
                <div key={s.id} className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {s.profile_image ? (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewPhoto({
                                url: s.profile_image!,
                                name: s.owner_name || s.brand_name,
                                brand: s.brand_name,
                              })
                            }
                            className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-emerald-200 hover:border-emerald-600 shrink-0 transition"
                            title="Inspect Store Logo"
                          >
                            <img
                              src={s.profile_image}
                              alt={s.brand_name}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ) : null}
                        <div>
                          <h4 className="font-serif text-lg font-bold text-stone-900">{s.brand_name}</h4>
                          {s.owner_name && (
                            <p className="text-xs font-semibold text-emerald-800">Registered Person: {s.owner_name}</p>
                          )}
                          <p className="text-xs text-stone-500">{s.city}, {s.state} • Phone: {s.whatsapp_number}</p>
                        </div>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        s.fssai_status === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : s.fssai_status === 'REJECTED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {s.fssai_status}
                      </span>
                    </div>

                    <div className="mt-4 p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-stone-500 font-medium">FSSAI Licence Number:</span>
                        <span className="font-mono font-bold text-stone-900 text-sm tracking-wide">
                          {s.fssai_number || 'NOT SUBMITTED'}
                        </span>
                      </div>
                      {s.fssai_document_url && (
                        <div className="text-xs text-stone-500">
                          <span>Attached Doc: </span>
                          <a
                            href={s.fssai_document_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-700 font-semibold underline"
                          >
                            View Certificate Document
                          </a>
                        </div>
                      )}
                      {s.fssai_auto_check_summary && (
                        <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2 font-medium">
                          {s.fssai_auto_check_summary}
                        </p>
                      )}
                      {s.aadhaar_number && (
                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="text-stone-500 font-medium">Aadhaar KYC:</span>
                          <span className="font-mono font-semibold text-stone-800">
                            {s.aadhaar_number} ({s.aadhaar_status})
                          </span>
                        </div>
                      )}
                      <p className="text-[11px] text-stone-400 italic">
                        Verify registered person name, Aadhaar KYC, and 14-digit FoSCoS structure before approval.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleRejectFSSAI(s.id)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200 transition"
                    >
                      Reject Certificate
                    </button>
                    <button
                      onClick={() => handleVerifyFSSAI(s.id)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Mark Verified
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: PRODUCTS & MODERATION */}
        {/* ========================================================= */}
        {activeTab === 'products' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900">Product Moderation</h3>
                <p className="text-xs text-stone-500">Suspend prohibited items, review food descriptions, and curate listings</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadProducts()}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-800"
                />
                <select
                  value={productActiveFilter}
                  onChange={(e) => setProductActiveFilter(e.target.value)}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-800"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="suspended">Suspended Only</option>
                </select>
                <button
                  onClick={loadProducts}
                  className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold"
                >
                  Search
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-50/80 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                      <th className="py-3.5 px-6">Product Item</th>
                      <th className="py-3.5 px-4">Seller Kitchen</th>
                      <th className="py-3.5 px-4">Price / Unit</th>
                      <th className="py-3.5 px-4">Shelf Life</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-6 text-right">Moderation Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-sm">
                    {loadingProducts ? (
                      <tr><td colSpan={6} className="py-12 text-center text-xs text-stone-400">Loading products...</td></tr>
                    ) : products.length === 0 ? (
                      <tr><td colSpan={6} className="py-12 text-center text-xs text-stone-400">No products found.</td></tr>
                    ) : (
                      products.map((p) => (
                        <tr key={p.id} className="hover:bg-stone-50/60 transition">
                          <td className="py-4 px-6">
                            <div className="font-semibold text-stone-900">{p.title}</div>
                            <div className="text-xs text-stone-500">{p.dietary_type} • {p.cuisine || 'Traditional'}</div>
                          </td>
                          <td className="py-4 px-4 text-xs text-stone-700">
                            {p.seller?.brand_name || 'Kitchen #' + p.seller_id}
                          </td>
                          <td className="py-4 px-4 text-xs font-mono font-medium text-stone-900">
                            ₹{p.price} / {p.unit}
                          </td>
                          <td className="py-4 px-4 text-xs text-stone-600">
                            {p.shelf_life_days} days
                          </td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {p.is_active ? 'ACTIVE' : 'SUSPENDED'}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {onViewProduct && (
                                <button
                                  onClick={() => onViewProduct(p.slug)}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100"
                                  title="View Product Page"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleToggleProductFeatured(p)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                                  p.is_featured
                                    ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                                }`}
                              >
                                {p.is_featured ? '★ Featured' : 'Feature'}
                              </button>
                              <button
                                onClick={() => handleToggleProductStatus(p)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                                  p.is_active
                                    ? 'bg-stone-200 text-stone-700 hover:bg-red-100 hover:text-red-700'
                                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                                }`}
                              >
                                {p.is_active ? 'Suspend' : 'Activate'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: REVIEWS MODERATION */}
        {/* ========================================================= */}
        {activeTab === 'reviews' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900">Customer Reviews & Ratings</h3>
                <p className="text-xs text-stone-500">Approve authentic feedback and remove offensive or fraudulent reviews</p>
              </div>
              <button
                onClick={loadReviews}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold"
              >
                Refresh
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {loadingReviews ? (
                <div className="col-span-2 py-12 text-center text-xs text-stone-400">Loading reviews...</div>
              ) : reviews.length === 0 ? (
                <div className="col-span-2 py-12 text-center text-xs text-stone-400">No customer reviews in database.</div>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex text-amber-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-current' : 'text-stone-300'}`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-bold text-stone-800">{r.rating}.0</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.moderation_status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.moderation_status === 'REJECTED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {r.moderation_status}
                      </span>
                    </div>

                    <p className="text-sm text-stone-700 italic">"{r.comment || 'No written text'}"</p>

                    <div className="text-[11px] text-stone-400 pt-2 border-t border-stone-100 flex items-center justify-between">
                      <span>Customer: {r.customer_name || 'Customer #' + r.customer_id}</span>
                      <span>Product #{r.product_id}</span>
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleReviewModeration(r.id, 'APPROVED')}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReviewModeration(r.id, 'REJECTED')}
                        className="px-3 py-1 rounded-lg bg-stone-100 hover:bg-red-100 text-stone-700 hover:text-red-700 text-xs font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 6: REPORTS & COMPLAINTS */}
        {/* ========================================================= */}
        {activeTab === 'reports' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900">Safety Complaints & Reports</h3>
                <p className="text-xs text-stone-500">Customer feedback on food quality, packaging, authenticity and seller conduct</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={reportStatusFilter}
                  onChange={(e) => setReportStatusFilter(e.target.value)}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-800"
                >
                  <option value="">All Reports</option>
                  <option value="OPEN">Open</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="DISMISSED">Dismissed</option>
                </select>
                <button
                  onClick={loadReports}
                  className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold"
                >
                  Filter
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {loadingReports ? (
                <div className="py-12 text-center text-xs text-stone-400">Loading reports...</div>
              ) : reports.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-stone-200/80">
                  <ShieldCheck className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                  <h4 className="font-serif text-lg font-bold text-stone-900">Queue is Clear</h4>
                  <p className="text-xs text-stone-500 mt-1">There are no open customer complaints at this time.</p>
                </div>
              ) : (
                reports.map((rep) => (
                  <div key={rep.id} className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-800 flex items-center justify-center font-bold">
                          <ShieldAlert className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-stone-900">{rep.reason}</h4>
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                              {rep.report_type}
                            </span>
                          </div>
                          <p className="text-xs text-stone-500">
                            Target: {rep.target_name || `${rep.target_type} #${rep.target_id}`} • Reported {new Date(rep.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        rep.status === 'RESOLVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : rep.status === 'DISMISSED'
                          ? 'bg-stone-200 text-stone-700'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {rep.status}
                      </span>
                    </div>

                    {rep.details && (
                      <div className="p-3.5 rounded-xl bg-stone-50 text-xs text-stone-700 border border-stone-200">
                        <span className="font-semibold text-stone-900 block mb-0.5">Customer Statement:</span>
                        {rep.details}
                      </div>
                    )}

                    {rep.resolution_notes && (
                      <div className="p-3.5 rounded-xl bg-emerald-50 text-xs text-emerald-900 border border-emerald-200">
                        <span className="font-semibold text-emerald-950 block mb-0.5">Admin Resolution Note:</span>
                        {rep.resolution_notes}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                      {rep.status !== 'RESOLVED' && (
                        <button
                          onClick={() => handleResolveReport(rep.id)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                        >
                          Mark Resolved
                        </button>
                      )}
                      {rep.status !== 'DISMISSED' && (
                        <button
                          onClick={() => handleDismissReport(rep.id)}
                          className="px-3.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 7: CATEGORIES */}
        {/* ========================================================= */}
        {activeTab === 'categories' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm">
              <h3 className="font-serif text-xl font-bold text-stone-900 mb-1">Create New Food Category</h3>
              <p className="text-xs text-stone-500 mb-4">Add regional specialties, confectionery, or seasonal bakery sections</p>
              
              <form onSubmit={handleCreateCategory} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Category Name *"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800"
                />
                <input
                  type="text"
                  placeholder="Short Description"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800"
                />
                <input
                  type="url"
                  placeholder="Image URL"
                  value={newCatImg}
                  onChange={(e) => setNewCatImg(e.target.value)}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800"
                />
                <button
                  type="submit"
                  disabled={creatingCat}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold px-4 py-2"
                >
                  {creatingCat ? 'Adding...' : '+ Add Category'}
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {categories.map((c) => (
                <div key={c.id} className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm flex items-center justify-between">
                  <div>
                    <h4 className="font-serif font-bold text-stone-900">{c.name}</h4>
                    <p className="text-xs text-stone-400">{c.slug}</p>
                    {c.description && <p className="text-xs text-stone-600 mt-1 line-clamp-1">{c.description}</p>}
                  </div>
                  <button
                    onClick={() => handleDeleteCategory(c.id, c.name)}
                    className="p-2 text-stone-400 hover:text-red-700 hover:bg-red-50 rounded-xl transition"
                    title="Delete Category"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 8: FEATURED LISTINGS */}
        {/* ========================================================= */}
        {activeTab === 'featured' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm">
              <h3 className="font-serif text-xl font-bold text-stone-900">Featured Homepage Curation</h3>
              <p className="text-xs text-stone-500">
                Products flagged as "Featured" appear prominently in the hero carousel and recommendations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {products.filter(p => p.is_featured).map((p) => (
                <div key={p.id} className="bg-white rounded-3xl p-5 border border-amber-200 shadow-sm relative flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Featured Pick
                      </span>
                      <span className="font-mono text-xs font-bold text-stone-900">₹{p.price}</span>
                    </div>
                    <h4 className="font-serif font-bold text-stone-900">{p.title}</h4>
                    <p className="text-xs text-stone-500 mt-0.5">{p.seller?.brand_name} • {p.seller?.city}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-[11px] text-stone-400">{p.views_count} customer views</span>
                    <button
                      onClick={() => handleToggleProductFeatured(p)}
                      className="text-xs font-semibold text-red-700 hover:underline"
                    >
                      Remove from Featured
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 9: USERS */}
        {/* ========================================================= */}
        {activeTab === 'users' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900">User Management</h3>
                <p className="text-xs text-stone-500">View customer, seller, and administrator accounts</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Search email, name..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-800"
                />
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-800"
                >
                  <option value="">All Roles</option>
                  <option value="customer">Customers</option>
                  <option value="seller">Sellers</option>
                  <option value="admin">Admins</option>
                </select>
                <button
                  onClick={loadUsers}
                  className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold"
                >
                  Filter
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50/80 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Joined</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {loadingUsers ? (
                    <tr><td colSpan={6} className="py-12 text-center text-xs text-stone-400">Loading users...</td></tr>
                  ) : users.map((u) => (
                    <tr key={u.id} className="hover:bg-stone-50/60 transition">
                      <td className="py-4 px-6 font-semibold text-stone-900">{u.full_name}</td>
                      <td className="py-4 px-4 text-xs text-stone-700">{u.email}</td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-800">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs text-stone-500">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {u.is_active ? 'ACTIVE' : 'SUSPENDED'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => handleToggleUserActive(u)}
                            className="text-xs font-semibold text-stone-600 hover:text-red-700 transition"
                          >
                            {u.is_active ? 'Suspend' : 'Reactivate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 10: AUDIT TRAIL */}
        {/* ========================================================= */}
        {activeTab === 'audit' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900">Marketplace Audit Trail</h3>
                <p className="text-xs text-stone-500">Immutable ledger of sensitive admin decisions, approvals, and moderations</p>
              </div>
              <button
                onClick={loadAudit}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold"
              >
                Refresh
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50/80 border-b border-stone-200 text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Timestamp</th>
                    <th className="py-3.5 px-4">Admin</th>
                    <th className="py-3.5 px-4">Action</th>
                    <th className="py-3.5 px-4">Target</th>
                    <th className="py-3.5 px-6">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs">
                  {loadingAudit ? (
                    <tr><td colSpan={5} className="py-12 text-center text-stone-400">Loading audit trail...</td></tr>
                  ) : auditLogs.length === 0 ? (
                    <tr><td colSpan={5} className="py-12 text-center text-stone-400">No audit records logged yet.</td></tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-stone-50/60 transition">
                        <td className="py-3.5 px-6 font-mono text-stone-500 whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-stone-900">{log.admin_email}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-800">{log.action}</td>
                        <td className="py-3.5 px-4 text-stone-700">
                          {log.target_type} #{log.target_id} {log.target_name ? `(${log.target_name})` : ''}
                        </td>
                        <td className="py-3.5 px-6 text-stone-600 max-w-sm truncate">{log.details || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Registered Person Photo Preview Modal */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="bg-white rounded-3xl p-5 max-w-md w-full shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-serif font-bold text-lg text-stone-900">{previewPhoto.brand}</h4>
                <p className="text-xs text-stone-500">Owner: {previewPhoto.name} — Store Logo</p>
              </div>
              <button
                onClick={() => setPreviewPhoto(null)}
                className="p-2 rounded-full hover:bg-stone-100 text-stone-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 aspect-square">
              <img
                src={previewPhoto.url}
                alt={previewPhoto.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
