import React, { useState } from 'react';
import { AlertTriangle, X, ShieldAlert, CheckCircle, Send } from 'lucide-react';
import { submitReportApi } from '../services/api';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'PRODUCT' | 'SELLER' | 'REVIEW';
  targetId: number;
  targetName?: string;
  sellerId?: number;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetName,
  sellerId
}) => {
  const [reportType, setReportType] = useState<string>('FOOD_SAFETY');
  const [reason, setReason] = useState<string>('');
  const [details, setDetails] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide a reason for this report.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const res = await submitReportApi({
      report_type: reportType,
      target_type: targetType,
      target_id: targetId,
      target_name: targetName,
      reported_seller_id: sellerId,
      reason: reason.trim(),
      details: details.trim() || undefined
    });

    setSubmitting(false);

    if (res.ok) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setReason('');
        setDetails('');
        onClose();
      }, 2000);
    } else {
      setError(res.error || 'Failed to submit report. Please log in or try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-stone-50 border border-stone-200 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-stone-900">Report Listing or Seller</h3>
            <p className="text-xs text-stone-500">Help protect the community & maintain food quality standards</p>
          </div>
        </div>

        {targetName && (
          <div className="bg-stone-100 rounded-xl p-3 border border-stone-200 text-xs text-stone-700 mb-4">
            <span className="font-semibold text-stone-900 uppercase tracking-wider text-[10px] block mb-0.5">
              Target ({targetType})
            </span>
            <span className="font-medium text-stone-800">{targetName}</span>
          </div>
        )}

        {success ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
            <h4 className="font-serif text-lg font-bold text-stone-900">Report Submitted</h4>
            <p className="text-sm text-stone-600">
              Thank you for keeping Yummora safe. Our trust and safety team will review this notice promptly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Category of Issue
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              >
                <option value="FOOD_SAFETY">Food Safety / Hygiene / Quality Concern</option>
                <option value="FRAUD">Fraudulent Listing / Misrepresentation</option>
                <option value="SELLER">Unresponsive or Inappropriate Seller Behaviour</option>
                <option value="PRODUCT">Incorrect Ingredients or Allergen Information</option>
                <option value="OTHER">Other Violation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Reason *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Broken seal, expired product, or false claims"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Additional Details (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Provide dates, batch details, or description of what occurred..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-xl p-3 text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-stone-600 hover:text-stone-900 text-sm font-medium hover:bg-stone-200 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold shadow-sm transition flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Report
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
