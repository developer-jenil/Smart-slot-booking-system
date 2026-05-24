import React, { useEffect, useState, useCallback } from 'react';
import { api, Offer, OfferSlot, Booking } from '../services/api';
import { CountdownTimer } from '../components/CountdownTimer';
import { useAuth } from '../context/AuthContext';
import {
  Calendar, Clock, MapPin, ShieldCheck, AlertCircle, RefreshCw,
  ChevronLeft, Ticket, Users, CheckCircle2, Lock, Zap, Info,
  Star, BadgePercent
} from 'lucide-react';

interface PublicDetailProps {
  offerId: string;
  onBack: () => void;
  onBookingSuccess: (booking: Booking) => void;
}

const BUSINESS_TYPES: Record<number, { label: string; icon: string }> = {
  0: { label: 'Restaurant', icon: '🍽️' },
  1: { label: 'Gym', icon: '💪' },
  2: { label: 'Salon', icon: '✂️' },
  3: { label: 'Clinic', icon: '🏥' },
  4: { label: 'Coaching', icon: '📚' },
  5: { label: 'Turf', icon: '⚽' },
  6: { label: 'Other', icon: '🏢' },
};

const STATUS_MAP: Record<number, { label: string; cls: string; badge: string }> = {
  0: { label: 'Available', cls: 'slot-card-available', badge: 'badge-available' },
  1: { label: 'Sold Out', cls: 'slot-card-unavailable', badge: 'badge-full' },
  2: { label: 'Closed', cls: 'slot-card-unavailable', badge: 'badge-expired' },
  3: { label: 'Expired', cls: 'slot-card-unavailable', badge: 'badge-expired' },
  4: { label: 'Cancelled', cls: 'slot-card-unavailable', badge: 'badge-cancelled' },
};

export const PublicDetail: React.FC<PublicDetailProps> = ({ offerId, onBack, onBookingSuccess }) => {
  const { user } = useAuth();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [slots, setSlots] = useState<OfferSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Group slots by date
  const [dateFilter, setDateFilter] = useState<string>('all');

  // Booking modal
  const [selectedSlot, setSelectedSlot] = useState<OfferSlot | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [peopleCount, setPeopleCount] = useState('1');
  const [note, setNote] = useState('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [offerData, slotsData] = await Promise.all([
        api.offers.getById(offerId),
        api.slots.getByOfferId(offerId),
      ]);
      setOffer(offerData);
      setSlots(slotsData);
    } catch (err: any) {
      setError(err.message || 'Failed to load offer details.');
    } finally {
      setLoading(false);
    }
  }, [offerId]);

  useEffect(() => { loadDetails(); }, [loadDetails]);

  // Derive unique dates from slots
  const slotDates = Array.from(new Set(slots.map(s => s.slotDate.split('T')[0]))).sort();

  const displayedSlots = dateFilter === 'all' ? slots : slots.filter(s => s.slotDate.startsWith(dateFilter));

  const handleOpenBooking = (slot: OfferSlot) => {
    if (slot.status !== 0) return;
    setSelectedSlot(slot);
    setBookingError(null);
    setName(user?.role === 'Customer' ? user.name : '');
    setPhone('');
    setEmail(user?.role === 'Customer' ? user.email : '');
    setPeopleCount('1');
    setNote('');
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !offer) return;
    setBookingError(null);

    const count = parseInt(peopleCount);
    if (isNaN(count) || count <= 0) {
      setBookingError('People count must be at least 1.');
      return;
    }
    const remaining = selectedSlot.capacity - selectedSlot.bookedCount;
    if (count > remaining) {
      setBookingError(`Only ${remaining} seat${remaining !== 1 ? 's' : ''} remaining in this slot.`);
      return;
    }

    setBookingLoading(true);
    try {
      const result = await api.bookings.create({
        offerId: offer.id,
        slotId: selectedSlot.id,
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        peopleCount: count,
        specialNote: note,
      });
      setSelectedSlot(null);
      onBookingSuccess(result);
    } catch (err: any) {
      setBookingError(err.message || 'Booking submission failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  // ── LOADING ──
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div className="skeleton h-6 w-32 rounded-xl" />
        <div className="glass rounded-3xl p-8 space-y-6">
          <div className="skeleton h-8 w-2/3" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-4/5" />
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <div key={i} className="skeleton h-28" />)}
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="animate-spin text-brand-500" size={28} />
        </div>
      </div>
    );
  }

  // ── ERROR ──
  if (error || !offer) {
    return (
      <div className="max-w-xl mx-auto py-12 space-y-5 text-center animate-fade-in-up">
        <div className="text-6xl">😕</div>
        <h2 className="text-xl font-bold font-outfit">Offer Not Found</h2>
        <div className="glass border border-rose-500/20 text-rose-500 rounded-2xl p-4 text-sm">
          {error || 'This offer could not be found or has been removed.'}
        </div>
        <button onClick={onBack} className="btn-secondary mx-auto">
          <ChevronLeft size={16} />
          Back to Listings
        </button>
      </div>
    );
  }

  const bizType = BUSINESS_TYPES[offer.businessType ?? 6];
  const availableSlots = slots.filter(s => s.status === 0 && s.capacity > s.bookedCount);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">

      {/* Back navigation */}
      <button
        id="back-to-listing"
        onClick={onBack}
        className="flex items-center gap-1.5 text-slate-500 hover:text-brand-500 text-sm font-semibold transition-colors cursor-pointer group"
      >
        <ChevronLeft size={17} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to Offer Catalog
      </button>

      {/* ── OFFER HERO CARD ── */}
      <div className="glass rounded-3xl overflow-hidden shadow-lg border border-white/30 dark:border-slate-800/50">

        {/* Top accent bar */}
        <div className="h-1.5 w-full gradient-brand" />

        <div className="p-6 md:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="flex-1 space-y-3">
              {/* Meta badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base">{bizType.icon}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 bg-brand-500/10 border border-brand-500/20 px-2.5 py-1 rounded-lg">
                  {offer.category}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                  <MapPin size={11} /> {offer.businessName}
                </span>
                <span className={`badge ${offer.status === 1 ? 'badge-active' : offer.status === 2 ? 'badge-paused' : 'badge-expired'}`}>
                  {offer.status === 1 ? '● Active' : offer.status === 2 ? 'Paused' : 'Expired'}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold font-outfit leading-tight text-slate-900 dark:text-slate-100">
                {offer.title}
              </h1>

              {/* Price */}
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold font-outfit text-slate-900 dark:text-white">${offer.offerPrice}</span>
                <span className="text-base text-slate-400 line-through">${offer.originalPrice}</span>
                <span className="flex items-center gap-1 text-sm font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                  <BadgePercent size={14} />
                  {offer.discountPercentage}% OFF
                </span>
              </div>
            </div>

            {/* Countdown Timer Block */}
            <div className="glass rounded-2xl p-5 text-center space-y-3 min-w-[200px] border border-brand-500/10">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Time Remaining</div>
              <CountdownTimer slotDate={offer.endDate} endTime="23:59" />
              <div className="text-[10px] text-slate-400">
                Valid until: <span className="font-semibold text-slate-600 dark:text-slate-300">{new Date(offer.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          {/* Description + Terms */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 border-t border-slate-100 dark:border-slate-800/60">
            <div className="md:col-span-2 space-y-3">
              <h3 className="font-bold text-sm font-outfit text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Info size={14} className="text-brand-500" /> Offer Details
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{offer.description}</p>
            </div>

            <div className="space-y-3">
              <h3 className="font-bold text-sm font-outfit text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-500" /> Terms
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                {offer.termsAndConditions || 'Standard terms apply. Verify schedule before booking.'}
              </p>
              {offer.maxBookingPerCustomer > 0 && (
                <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-500/8 border border-amber-500/15 rounded-xl px-3 py-2">
                  <Star size={11} fill="currentColor" />
                  Max {offer.maxBookingPerCustomer} booking{offer.maxBookingPerCustomer > 1 ? 's' : ''} per customer
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Availability summary bar */}
        <div className="px-6 md:px-8 py-4 bg-slate-50/60 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2 text-sm">
            <Ticket size={15} className="text-brand-500" />
            <span className="text-slate-500">Total Slots:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{slots.length}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 size={15} className="text-emerald-500" />
            <span className="text-slate-500">Available:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{availableSlots.length}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Users size={15} className="text-brand-500" />
            <span className="text-slate-500">Open Seats:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {availableSlots.reduce((a, s) => a + (s.capacity - s.bookedCount), 0)}
            </span>
          </div>
        </div>
      </div>

      {/* ── SLOT SELECTION ── */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold font-outfit">Select Your Time Slot</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose an available slot to reserve your spot at this discounted rate
            </p>
          </div>

          {/* Date filter chips */}
          {slotDates.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setDateFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  dateFilter === 'all' ? 'bg-brand-600 text-white shadow-md' : 'glass border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-brand-500/40'
                }`}
              >
                All Dates
              </button>
              {slotDates.slice(0, 5).map(d => (
                <button
                  key={d}
                  onClick={() => setDateFilter(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    dateFilter === d ? 'bg-brand-600 text-white shadow-md' : 'glass border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-brand-500/40'
                  }`}
                >
                  {new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </button>
              ))}
            </div>
          )}
        </div>

        {displayedSlots.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center space-y-3">
            <div className="text-4xl">📅</div>
            <p className="text-slate-500 font-medium">No slots found for this date.</p>
            <button onClick={() => setDateFilter('all')} className="text-brand-500 text-sm font-semibold cursor-pointer">
              View all dates
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedSlots.map((slot, idx) => {
              const remaining = slot.capacity - slot.bookedCount;
              const isAvailable = slot.status === 0 && remaining > 0;
              const fillPct = slot.capacity > 0 ? (slot.bookedCount / slot.capacity) * 100 : 0;
              const st = STATUS_MAP[slot.status] || STATUS_MAP[0];
              const isAlmostFull = isAvailable && remaining <= 3;

              return (
                <div
                  key={slot.id}
                  id={`slot-${slot.id}`}
                  onClick={() => isAvailable && handleOpenBooking(slot)}
                  className={`slot-card transition-all duration-300 ${isAvailable ? 'slot-card-available' : 'slot-card-unavailable'}`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  {/* Hot indicator */}
                  {isAlmostFull && (
                    <div className="absolute top-3 right-3">
                      <span className="text-[9px] font-bold text-rose-500 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded-full animate-pulse">
                        Almost Full!
                      </span>
                    </div>
                  )}

                  <div className="space-y-3">
                    {/* Date + Status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                        <Calendar size={13} className="text-brand-500" />
                        {new Date(slot.slotDate.split('T')[0] + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </div>
                      <span className={`badge ${st.badge}`}>
                        {isAvailable ? '● Available' : st.label}
                      </span>
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                      <Clock size={14} className="text-slate-400" />
                      <span>{slot.startTime} – {slot.endTime}</span>
                    </div>

                    {/* Capacity bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-500">Seats</span>
                        <span className={`font-mono font-bold ${remaining <= 3 && isAvailable ? 'text-rose-500' : 'text-slate-600 dark:text-slate-300'}`}>
                          {remaining} / {slot.capacity} left
                        </span>
                      </div>
                      <div className="capacity-bar">
                        <div
                          className="capacity-fill"
                          style={{
                            width: `${fillPct}%`,
                            background: fillPct >= 90
                              ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                              : fillPct >= 60
                              ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                              : 'linear-gradient(90deg, #10b981, #059669)'
                          }}
                        />
                      </div>
                    </div>

                    {/* CTA */}
                    {isAvailable && (
                      <button
                        className="w-full mt-2 py-2 bg-brand-600/90 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                        onClick={e => { e.stopPropagation(); handleOpenBooking(slot); }}
                      >
                        <Zap size={12} />
                        Reserve This Slot
                      </button>
                    )}

                    {!isAvailable && (
                      <div className="w-full mt-2 py-2 text-xs font-semibold text-slate-400 flex items-center justify-center gap-1.5">
                        <Lock size={11} /> {st.label}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── BOOKING MODAL ── */}
      {selectedSlot && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div
            className="w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200/20 dark:border-slate-700/50 bg-white dark:bg-slate-900 animate-fade-in-up"
            style={{ maxHeight: '95vh', overflowY: 'auto' }}
          >
            {/* Modal header */}
            <div className="gradient-brand p-6 rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-white">
                  <Ticket size={22} />
                  <div>
                    <h3 className="text-lg font-bold font-outfit">Reserve Your Slot</h3>
                    <p className="text-brand-200 text-xs mt-0.5">Complete your booking below</p>
                  </div>
                </div>
                <button
                  id="close-booking-modal"
                  onClick={() => setSelectedSlot(null)}
                  className="text-white/70 hover:text-white transition-colors cursor-pointer p-1 rounded-lg hover:bg-white/10"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Slot Info Summary */}
              <div className="glass rounded-2xl p-4 space-y-2 border border-brand-500/15">
                <div className="text-xs font-bold text-brand-600 dark:text-brand-400">{offer.title}</div>
                <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} className="text-slate-400" />
                    {new Date(selectedSlot.slotDate.split('T')[0] + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} className="text-slate-400" />
                    {selectedSlot.startTime} – {selectedSlot.endTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={11} className="text-slate-400" />
                    {selectedSlot.capacity - selectedSlot.bookedCount} seats remaining
                  </span>
                </div>
              </div>

              {/* Error alert */}
              {bookingError && (
                <div className="flex gap-2.5 items-start bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 text-rose-500 text-sm animate-fade-in">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{bookingError}</span>
                </div>
              )}

              {/* Booking Form */}
              <form id="booking-form" onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Full Name *</label>
                  <input
                    type="text" required
                    className="form-input"
                    placeholder="e.g. John Doe"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Phone *</label>
                    <input
                      type="tel" required
                      className="form-input"
                      placeholder="1234567890"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Email *</label>
                    <input
                      type="email" required
                      className="form-input"
                      placeholder="you@email.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Number of People *</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPeopleCount(p => String(Math.max(1, parseInt(p || '1') - 1)))}
                      className="w-10 h-10 flex items-center justify-center glass border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-lg hover:border-brand-500 transition-colors cursor-pointer"
                    >−</button>
                    <input
                      type="number" min="1"
                      max={selectedSlot.capacity - selectedSlot.bookedCount}
                      required
                      className="form-input text-center font-mono font-bold text-lg flex-1"
                      value={peopleCount}
                      onChange={e => setPeopleCount(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const max = selectedSlot.capacity - selectedSlot.bookedCount;
                        setPeopleCount(p => String(Math.min(max, parseInt(p || '1') + 1)));
                      }}
                      className="w-10 h-10 flex items-center justify-center glass border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-lg hover:border-brand-500 transition-colors cursor-pointer"
                    >+</button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Special Notes (optional)</label>
                  <textarea
                    rows={2}
                    className="form-input resize-none"
                    placeholder="Dietary preferences, accessibility needs, celebration setup..."
                    value={note}
                    onChange={e => setNote(e.target.value)}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSlot(null)}
                    className="flex-1 py-3 btn-secondary justify-center"
                  >
                    Cancel
                  </button>
                  <button
                    id="confirm-booking-btn"
                    type="submit"
                    disabled={bookingLoading}
                    className="flex-2 flex-1 py-3 btn-primary justify-center disabled:opacity-60"
                  >
                    {bookingLoading ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={14} />
                        Confirm Booking
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
