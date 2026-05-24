import React, { useState, useEffect } from 'react';
import { api, Business } from '../services/api';
import { Tag, DollarSign, Calendar, Percent, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';

interface CreateOfferProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const CreateOffer: React.FC<CreateOfferProps> = ({ onSuccess, onCancel }) => {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [terms, setTerms] = useState('');
  const [status, setStatus] = useState('1'); // 1 = Active (default)
  const [maxBooking, setMaxBooking] = useState('3');
  
  // Slot generator config
  const [autoGenSlots, setAutoGenSlots] = useState(false);
  const [slotStartTimes, setSlotStartTimes] = useState('12:00, 15:00, 19:00');
  const [slotDuration, setSlotDuration] = useState('2');
  const [slotCapacity, setSlotCapacity] = useState('10');

  const [discount, setDiscount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch businesses for selection dropdown
    const loadBusinesses = async () => {
      try {
        const list = await api.business.getAll();
        setBusinesses(list);
        if (list.length > 0) {
          setBusinessId(list[0].id);
        }
      } catch (err) {
        console.error('Failed to load businesses list', err);
      }
    };
    loadBusinesses();
  }, []);

  // Calculate discount percentage when prices change
  useEffect(() => {
    const orig = parseFloat(originalPrice);
    const off = parseFloat(offerPrice);
    if (orig > 0 && off < orig && off > 0) {
      const pct = ((orig - off) / orig) * 100;
      setDiscount(Math.round(pct * 100) / 100);
    } else {
      setDiscount(0);
    }
  }, [originalPrice, offerPrice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const orig = parseFloat(originalPrice);
    const off = parseFloat(offerPrice);

    if (isNaN(orig) || orig <= 0) {
      setError('Original price must be greater than 0.');
      return;
    }
    if (isNaN(off) || off <= 0) {
      setError('Offer price must be greater than 0.');
      return;
    }
    if (off >= orig) {
      setError('Offer price must strictly be less than original price.');
      return;
    }
    if (!businessId) {
      setError('Please select or create a business profile first.');
      return;
    }

    setLoading(true);

    const timesArray = slotStartTimes
      .split(',')
      .map(t => t.trim())
      .filter(t => /^([01]\d|2[0-3]):([0-5]\d)$/.test(t)); // validation regex for HH:MM

    if (autoGenSlots && timesArray.length === 0) {
      setError('Please enter at least one valid start time in HH:MM format (e.g. "12:00, 18:30").');
      setLoading(false);
      return;
    }

    const payload = {
      businessId,
      title,
      description,
      category,
      originalPrice: orig,
      offerPrice: off,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      termsAndConditions: terms,
      status: parseInt(status),
      maxBookingPerCustomer: parseInt(maxBooking),
      slotGenerator: autoGenSlots ? {
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        startTimes: timesArray,
        durationHours: parseInt(slotDuration),
        capacity: parseInt(slotCapacity)
      } : null
    };

    try {
      await api.offers.create(payload);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to create offer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-extrabold font-outfit tracking-tight">Create Smart Offer</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Design a new discount offer and generate corresponding bookable time slots</p>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex gap-3 text-rose-500">
          <AlertCircle className="shrink-0 mt-0.5" size={18} />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Details */}
        <div className="glass p-6 rounded-2xl space-y-4">
          <h2 className="text-base font-bold font-outfit border-b border-slate-200 dark:border-slate-800 pb-2.5 flex items-center gap-2">
            <Tag size={16} className="text-brand-500" />
            <span>Basic Offer Information</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Associated Business</label>
              <select
                required
                className="form-input cursor-pointer"
                value={businessId}
                onChange={(e) => setBusinessId(e.target.value)}
              >
                {businesses.length === 0 ? (
                  <option value="">No businesses found - Seed data enabled</option>
                ) : (
                  businesses.map(b => (
                    <option key={b.id} value={b.id}>{b.name} ({b.city})</option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Offer Category</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="e.g. Lunch, Spa Pass, Membership"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Offer Title</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="e.g. 50% Off Couples Massage Therapy"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Detailed Description</label>
              <textarea
                required
                rows={3}
                className="form-input"
                placeholder="Describe the offer details, highlights, features, inclusions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Pricing & Limits */}
        <div className="glass p-6 rounded-2xl space-y-4">
          <h2 className="text-base font-bold font-outfit border-b border-slate-200 dark:border-slate-800 pb-2.5 flex items-center gap-2">
            <DollarSign size={16} className="text-brand-500" />
            <span>Pricing & Restrictions</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Original Price ($)</label>
              <input
                type="number"
                step="0.01"
                required
                className="form-input"
                placeholder="100.00"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Offer Price ($)</label>
              <input
                type="number"
                step="0.01"
                required
                className="form-input"
                placeholder="49.00"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Discount Percentage</label>
              <div className="relative">
                <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 font-bold text-sm">
                  <Percent size={14} />
                </span>
                <input
                  type="text"
                  disabled
                  className="w-full px-3.5 py-2.5 bg-slate-200 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-bold rounded-xl text-sm cursor-not-allowed"
                  value={discount}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Max Bookings Per Client</label>
              <input
                type="number"
                required
                className="form-input"
                placeholder="3"
                value={maxBooking}
                onChange={(e) => setMaxBooking(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Offer Status</label>
              <select
                required
                className="form-input cursor-pointer"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value={0}>Draft</option>
                <option value={1}>Active</option>
                <option value={2}>Paused</option>
                <option value={3}>Expired</option>
                <option value={4}>Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Date Ranges & Slot Generator */}
        <div className="glass p-6 rounded-2xl space-y-4">
          <h2 className="text-base font-bold font-outfit border-b border-slate-200 dark:border-slate-800 pb-2.5 flex items-center gap-2">
            <Calendar size={16} className="text-brand-500" />
            <span>Validity Dates & Slot Generation</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Start Date & Time</label>
              <input
                type="datetime-local"
                required
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">End Date & Time</label>
              <input
                type="datetime-local"
                required
                className="form-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Terms & Conditions</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Booking non-refundable. ID required at desk."
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
              />
            </div>

            {/* Auto Slot Generation Panel */}
            <div className="md:col-span-2 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 space-y-4">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded text-brand-600 focus:ring-brand-500 h-4 w-4"
                  checked={autoGenSlots}
                  onChange={(e) => setAutoGenSlots(e.target.checked)}
                />
                <span className="text-sm font-semibold flex items-center gap-1.5 select-none">
                  <Sparkles size={14} className="text-amber-500" />
                  Auto-generate time slots for validity range?
                </span>
              </label>

              {autoGenSlots && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800 animate-fade-in-up">
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Slot Daily Start Times (comma separated)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 10:00, 14:00, 18:00"
                      value={slotStartTimes}
                      onChange={(e) => setSlotStartTimes(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Duration (Hours)</label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="2"
                      value={slotDuration}
                      onChange={(e) => setSlotDuration(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Capacity (Seats)</label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="10"
                      value={slotCapacity}
                      onChange={(e) => setSlotCapacity(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex justify-end gap-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 border border-slate-200 dark:border-slate-700/80 text-sm font-semibold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-600/50 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-brand-500/10 transition-all cursor-pointer"
          >
            {loading ? 'Creating Offer...' : 'Save & Publish Offer'}
          </button>
        </div>
      </form>
    </div>
  );
};
