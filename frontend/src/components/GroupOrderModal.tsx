import React, { useState, useEffect } from 'react';
import {
  Users, X, Copy, Check, Plus, Trash2, MessageCircle, MapPin, Share2, Sparkles
} from 'lucide-react';
import { GroupOrderOut, Product } from '../types';
import {
  fetchGroupOrderApi,
  addGroupOrderItemApi,
  removeGroupOrderItemApi,
  fetchSellerProductsBySlug,
  generateGroupOrderWhatsAppUrl,
} from '../services/api';

interface GroupOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGroupOrder: GroupOrderOut | null;
}

export const GroupOrderModal: React.FC<GroupOrderModalProps> = ({
  isOpen,
  onClose,
  initialGroupOrder,
}) => {
  const [groupOrder, setGroupOrder] = useState<GroupOrderOut | null>(initialGroupOrder);
  const [sellerProducts, setSellerProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number>(0);
  const [participantName, setParticipantName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [customization, setCustomization] = useState('');
  const [adding, setAdding] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setGroupOrder(initialGroupOrder);
    if (initialGroupOrder?.seller?.slug) {
      fetchSellerProductsBySlug(initialGroupOrder.seller.slug).then((prods) => {
        setSellerProducts(prods);
        if (prods.length > 0) setSelectedProductId(prods[0].id);
      });
    }
  }, [initialGroupOrder]);

  if (!isOpen || !groupOrder) return null;

  const shareUrl = `${window.location.origin}/?group=${groupOrder.share_code}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefresh = async () => {
    const fresh = await fetchGroupOrderApi(groupOrder.share_code);
    if (fresh) setGroupOrder(fresh);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantName.trim() || !selectedProductId) return;
    setError(null);
    setAdding(true);
    try {
      const updated = await addGroupOrderItemApi(groupOrder.share_code, {
        product_id: selectedProductId,
        participant_name: participantName.trim(),
        quantity,
        customization_note: customization.trim() || undefined,
      });
      setGroupOrder(updated);
      setParticipantName('');
      setQuantity(1);
      setCustomization('');
    } catch (err: any) {
      setError(err.message || 'Could not add item to group pool.');
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    const updated = await removeGroupOrderItemApi(groupOrder.share_code, itemId);
    if (updated) setGroupOrder(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/65 backdrop-blur-sm overflow-y-auto">
      <div className="bg-cream-50 rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-cream-300 space-y-5 my-8 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-cream-200 text-stone-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3 pr-8">
          <div className="w-11 h-11 rounded-2xl bg-forest-800 text-cream-50 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-amberGold-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-serif text-xl font-bold text-forest-950">
                Neighborhood / Hostel Group Order
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono text-[11px] font-bold">
                {groupOrder.share_code}
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-0.5 flex items-center gap-1.5">
              <span>Kitchen: <strong>{groupOrder.seller?.brand_name}</strong></span>
              <span>•</span>
              <MapPin className="w-3 h-3 text-terracotta-600" />
              <span>Deliver to {groupOrder.delivery_locality ? `${groupOrder.delivery_locality}, ` : ''}{groupOrder.delivery_city}</span>
            </p>
          </div>
        </div>

        {/* Shareable Link Box */}
        <div className="p-3.5 rounded-2xl bg-white border border-cream-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
              Share with flatmates, neighbors or hostel friends to split shipping:
            </span>
            <span className="text-xs font-mono text-forest-900 truncate block">{shareUrl}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyLink}
              className="px-3.5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-bold flex items-center gap-1.5 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Link'}</span>
            </button>
            <button
              onClick={handleRefresh}
              className="px-3 py-2 rounded-xl bg-cream-200 hover:bg-cream-300 text-stone-800 text-xs font-semibold"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Add Participant Item Form */}
        <form onSubmit={handleAddItem} className="p-4 rounded-2xl bg-white border border-cream-200 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-terracotta-600" />
              Add Your Dish to This Group Pool
            </h4>
          </div>
          {error && <p className="text-xs text-rose-700 font-medium">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-4">
              <input
                type="text"
                required
                placeholder="Your Name *"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs"
              />
            </div>
            <div className="sm:col-span-5">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs"
              >
                {sellerProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} (₹{p.discount_price || p.price})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs"
              />
            </div>
            <div className="sm:col-span-9">
              <input
                type="text"
                placeholder="Customization note (e.g. Less spicy)"
                value={customization}
                onChange={(e) => setCustomization(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={adding || sellerProducts.length === 0}
                className="w-full py-2 px-3 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white text-xs font-bold disabled:opacity-50"
              >
                {adding ? 'Adding...' : '+ Add Dish'}
              </button>
            </div>
          </div>
        </form>

        {/* Items List */}
        <div className="bg-white rounded-2xl border border-cream-200 divide-y divide-cream-100 max-h-60 overflow-y-auto">
          {groupOrder.items.length === 0 ? (
            <p className="p-6 text-center text-xs text-stone-500">
              No dishes added yet. Add the first item above!
            </p>
          ) : (
            groupOrder.items.map((item) => (
              <div key={item.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-forest-950">
                    {item.product_title} <span className="text-stone-500 font-normal">x{item.quantity} ({item.product_unit})</span>
                  </div>
                  <div className="text-[11px] text-stone-600">
                    For <strong>{item.participant_name}</strong>
                    {item.customization_note ? ` • ${item.customization_note}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-bold text-forest-950">₹{item.line_total}</span>
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="p-1 text-stone-400 hover:text-rose-600"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Combined Subtotal & Send to WhatsApp */}
        <div className="p-4 rounded-2xl bg-forest-950 text-cream-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] text-cream-300 block">
              Organizer: {groupOrder.organizer_name} • {groupOrder.total_items} total item(s)
            </span>
            <span className="font-serif text-2xl font-bold text-amber-300">
              Combined Subtotal: ₹{groupOrder.subtotal}
            </span>
          </div>
          <button
            disabled={groupOrder.items.length === 0}
            onClick={() => window.open(generateGroupOrderWhatsAppUrl(groupOrder), '_blank')}
            className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Send Combined Group Order on WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};
