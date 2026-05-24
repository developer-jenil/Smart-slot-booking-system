import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api, Booking } from '../services/api';
import { 
  User, Calendar, Clock, Tag, Ticket, CheckCircle, 
  AlertCircle, XCircle, RefreshCw, ChevronDown, ChevronUp, MapPin
} from 'lucide-react';

export const CustomerProfile: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.bookings.getMyBookings();
      setBookings(data);
      if (data.length > 0 && !expandedBookingId) {
        // Expand the first one by default to show tracking
        setExpandedBookingId(data[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Helper to render booking status label
  const renderStatusBadge = (status: number) => {
    switch (status) {
      case 0:
        return <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/25 animate-pulse">Pending Review</span>;
      case 1:
        return <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/25">Confirmed</span>;
      case 2:
        return <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/25">Cancelled</span>;
      case 3:
        return <span className="text-[10px] font-bold text-slate-500 bg-slate-500/10 px-2 py-0.5 rounded-full border border-slate-500/25">Completed</span>;
      case 4:
        return <span className="text-[10px] font-bold text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded-full border border-rose-400/25">No Show</span>;
      default:
        return <span className="text-[10px] font-bold text-slate-400 bg-slate-400/10 px-2 py-0.5 rounded-full">Unknown</span>;
    }
  };

  // Timeline tracking rendering
  const renderLiveTracker = (booking: Booking) => {
    // Booking Statuses: 0=Pending, 1=Confirmed, 2=Cancelled, 3=Completed, 4=NoShow
    const status = booking.status;
    const isCancelled = status === 2;
    const isNoShow = status === 4;

    const steps = [
      {
        title: 'Reservation Request Placed',
        description: `Your booking was registered on ${new Date(booking.createdAt).toLocaleDateString()}`,
        status: 'completed', // always done
      },
      {
        title: isCancelled ? 'Reservation Cancelled' : 'Merchant Approval Status',
        description: status === 0 
          ? 'Merchant is reviewing your request. Please wait...' 
          : status === 1 || status === 3
            ? 'Approved and Confirmed!' 
            : isCancelled 
              ? 'Merchant rejected or you cancelled this booking.' 
              : 'Expired due to no-show.',
        status: status === 0 ? 'active' : (status === 1 || status === 3) ? 'completed' : 'failed',
      },
      {
        title: 'Voucher Redemption',
        description: status === 3 
          ? 'Redeemed successfully at the venue.' 
          : isCancelled 
            ? 'Redemption unavailable (Cancelled).' 
            : isNoShow 
              ? 'Redemption expired (No Show).' 
              : `Present code ${booking.bookingReference} at venue to redeem discount.`,
        status: status === 3 ? 'completed' : (status === 1) ? 'active' : (status === 0) ? 'upcoming' : 'failed',
      }
    ];

    return (
      <div className="bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/50 rounded-xl p-5 mt-4 space-y-4">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Live Booking Status Tracker</h4>
        <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-3 pl-6 space-y-6">
          {steps.map((step, idx) => {
            let iconColor = 'bg-slate-200 dark:bg-slate-800 text-slate-400';
            let pulse = '';

            if (step.status === 'completed') {
              iconColor = 'bg-emerald-500 text-white';
            } else if (step.status === 'active') {
              iconColor = 'bg-amber-500 text-white';
              pulse = 'ring-4 ring-amber-500/20 animate-pulse';
            } else if (step.status === 'failed') {
              iconColor = 'bg-rose-500 text-white';
            }

            return (
              <div key={idx} className="relative">
                {/* Bullet node */}
                <div className={`absolute -left-[35px] top-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${iconColor} ${pulse}`}>
                  {step.status === 'completed' && <CheckCircle size={14} />}
                  {step.status === 'active' && <RefreshCw className="animate-spin" size={13} />}
                  {step.status === 'failed' && <XCircle size={14} />}
                  {step.status === 'upcoming' && <span>{idx + 1}</span>}
                </div>
                <div className="space-y-0.5">
                  <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">{step.title}</h5>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      
      {/* Profile Welcome Header */}
      <div className="glass p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200/50 dark:border-slate-800/50">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500 shrink-0">
            <User size={28} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black font-outfit text-slate-900 dark:text-slate-100">
              Hello, {user?.name || 'Customer'}
            </h1>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={fetchBookings}
          className="flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl text-xs font-semibold cursor-pointer active:scale-95 transition-all text-slate-600 dark:text-slate-300"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Bookings</span>
        </button>
      </div>

      {/* Bookings log */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold font-outfit">My Slot Reservations</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tap a booking to see your ticket voucher and track approval status live.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <RefreshCw className="animate-spin text-brand-500" size={32} />
            <p className="text-slate-500 text-sm">Loading reservations...</p>
          </div>
        ) : error ? (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl p-6 text-center text-sm">
            {error}
          </div>
        ) : bookings.length === 0 ? (
          <div className="glass p-12 text-center text-slate-400 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
            <Ticket className="mx-auto text-slate-300 dark:text-slate-800 mb-3" size={40} />
            <h3 className="font-bold text-slate-600 dark:text-slate-400 text-sm">No reservations found</h3>
            <p className="text-xs text-slate-500 mt-1">You haven't reserved any discount slots yet. Browse current offers to start booking!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const isExpanded = expandedBookingId === booking.id;
              return (
                <div 
                  key={booking.id}
                  className={`glass rounded-2xl overflow-hidden border transition-all duration-300 ${
                    isExpanded 
                      ? 'border-brand-500/50 shadow-md ring-1 ring-brand-500/10' 
                      : 'border-slate-200/60 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {/* Summary Bar */}
                  <div 
                    onClick={() => setExpandedBookingId(isExpanded ? null : booking.id)}
                    className="p-5 flex items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                          {booking.offerTitle || 'Special Promotion Deal'}
                        </h3>
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded">
                          {booking.bookingReference}
                        </span>
                      </div>
                      {booking.businessName && (
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-brand-500 bg-brand-500/10 px-2 py-0.5 rounded-full w-fit border border-brand-500/15">
                          <MapPin size={10} />
                          <span>{booking.businessName}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {booking.slotDate ? new Date(booking.slotDate).toLocaleDateString() : 'N/A'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {booking.startTime} - {booking.endTime}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {renderStatusBadge(booking.status)}
                      {isExpanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                    </div>
                  </div>

                  {/* Expanded Detail and Live Timeline */}
                  {isExpanded && (
                    <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800/80 pt-4 space-y-4 animate-fade-in">
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1.5">
                          <div className="text-slate-400">Visitor Profile</div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200">{booking.customerName}</div>
                          <div className="text-slate-500">{booking.customerEmail} | {booking.customerPhone}</div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-slate-400">Reservation Details</div>
                          <div>Guests: <span className="font-bold text-slate-800 dark:text-slate-200">{booking.peopleCount} People</span></div>
                          {booking.specialNote && (
                            <div className="text-slate-500 italic mt-0.5">Note: "{booking.specialNote}"</div>
                          )}
                        </div>
                      </div>

                      {/* Timeline status */}
                      {renderLiveTracker(booking)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
