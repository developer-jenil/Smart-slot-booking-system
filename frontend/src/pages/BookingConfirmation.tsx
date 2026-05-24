import React, { useEffect, useRef } from 'react';
import { Booking } from '../services/api';
import { CheckCircle2, Calendar, Clock, User, Phone, Mail, Printer, Ticket, Home, Share2 } from 'lucide-react';

interface BookingConfirmationProps {
  booking: Booking;
  onNavigateHome: () => void;
}

const BOOKING_STATUSES: Record<number, { label: string; color: string }> = {
  0: { label: 'Pending Confirmation', color: 'text-amber-500' },
  1: { label: 'Confirmed ✓', color: 'text-emerald-500' },
  2: { label: 'Cancelled', color: 'text-rose-500' },
  3: { label: 'Completed', color: 'text-blue-500' },
  4: { label: 'No Show', color: 'text-slate-500' },
};

// Confetti colors
const CONFETTI_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

export const BookingConfirmation: React.FC<BookingConfirmationProps> = ({ booking, onNavigateHome }) => {
  const confettiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Launch confetti animation on mount
    const container = confettiRef.current;
    if (!container) return;

    const pieces: HTMLDivElement[] = [];
    for (let i = 0; i < 60; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left = `${Math.random() * 100}vw`;
      el.style.top = '-20px';
      el.style.width = `${6 + Math.random() * 8}px`;
      el.style.height = `${6 + Math.random() * 8}px`;
      el.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      el.style.animationDuration = `${2 + Math.random() * 3}s`;
      el.style.animationDelay = `${Math.random() * 1.5}s`;
      document.body.appendChild(el);
      pieces.push(el);
    }

    const cleanup = setTimeout(() => {
      pieces.forEach(el => el.remove());
    }, 5000);

    return () => {
      clearTimeout(cleanup);
      pieces.forEach(el => el.remove());
    };
  }, []);

  const statusInfo = BOOKING_STATUSES[booking.status] || BOOKING_STATUSES[0];

  const handleCopyRef = () => {
    navigator.clipboard.writeText(booking.bookingReference).catch(() => {});
  };

  return (
    <div ref={confettiRef} className="max-w-2xl mx-auto py-6 space-y-8 animate-fade-in-up">

      {/* ── SUCCESS HERO ── */}
      <div className="flex flex-col items-center text-center space-y-4 print:hidden">
        {/* Animated success icon */}
        <div className="relative">
          <div className="h-20 w-20 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-full flex items-center justify-center shadow-xl shadow-emerald-500/10 animate-bounce-in">
            <CheckCircle2 size={40} className="text-emerald-500" />
          </div>
          <div className="absolute -inset-2 rounded-full border-2 border-emerald-500/20 animate-ping opacity-30" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold font-outfit tracking-tight">
            <span className="gradient-text-emerald">Booking Successful!</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            Your slot has been reserved. Present your reference code at the counter to claim your exclusive discount.
          </p>
        </div>
      </div>

      {/* ── BOOKING TICKET CARD ── */}
      <div className="glass rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-700/50 shadow-2xl print:border-slate-300">

        {/* Ticket Header */}
        <div className="gradient-brand p-6 text-white print:bg-slate-100 print:text-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Ticket size={22} />
              <div>
                <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest print:text-slate-500">Smart Slot</p>
                <p className="text-base font-bold font-outfit">Booking Voucher</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest mb-1 print:text-slate-500">Status</p>
              <span className="text-xs font-bold bg-white/15 border border-white/20 px-3 py-1 rounded-full print:bg-slate-200 print:text-slate-800">
                {statusInfo.label}
              </span>
            </div>
          </div>
        </div>

        {/* Ticket perforation line */}
        <div className="relative">
          <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-900 border-r border-slate-200/50 dark:border-slate-700" />
          <div className="absolute -right-3 top-0 w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-900 border-l border-slate-200/50 dark:border-slate-700" />
          <div className="border-t border-dashed border-slate-200 dark:border-slate-700 mx-6" />
        </div>

        {/* Ticket Body */}
        <div className="p-6 md:p-8 bg-white dark:bg-slate-900/80 print:bg-white">

          {/* Reference Code */}
          <div className="text-center py-6 rounded-2xl bg-gradient-to-b from-brand-500/5 to-brand-500/10 border border-dashed border-brand-500/25 space-y-2 mb-6">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Booking Reference Code</p>
            <p
              className="text-4xl md:text-5xl font-mono font-bold text-brand-600 dark:text-brand-400 select-all tracking-[0.15em] cursor-pointer hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
              title="Click to copy"
              onClick={handleCopyRef}
            >
              {booking.bookingReference}
            </p>
            <button
              onClick={handleCopyRef}
              className="text-[10px] font-semibold text-brand-500 hover:text-brand-700 flex items-center gap-1 mx-auto cursor-pointer print:hidden"
            >
              <Share2 size={10} /> Tap code to copy
            </button>
          </div>

          {/* Offer name */}
          {booking.offerTitle && (
            <div className="mb-5 text-center">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{booking.offerTitle}</p>
              {booking.businessName && <p className="text-xs text-slate-400 mt-0.5">@ {booking.businessName}</p>}
            </div>
          )}

          {/* Details grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Reservation Details */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2">
                Reservation Details
              </h3>
              <div className="space-y-3 text-sm">
                {booking.slotDate && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-brand-500/10 flex items-center justify-center shrink-0">
                      <Calendar size={14} className="text-brand-500" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Slot Date</p>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {new Date(booking.slotDate.split('T')[0] + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                )}

                {booking.startTime && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-violet-500/10 flex items-center justify-center shrink-0">
                      <Clock size={14} className="text-violet-500" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Time Slot</p>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{booking.startTime} – {booking.endTime}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <Ticket size={14} className="text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">Seats Reserved</p>
                    <p className="font-bold text-brand-600 dark:text-brand-400">{booking.peopleCount} {booking.peopleCount === 1 ? 'Seat' : 'Seats'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Guest Information */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2">
                Guest Information
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                    <User size={14} className="text-amber-500" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">Name</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{booking.customerName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                    <Phone size={14} className="text-blue-500" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">Phone</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{booking.customerPhone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0">
                    <Mail size={14} className="text-rose-500" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">Email</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100 text-xs break-all">{booking.customerEmail}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Special Note */}
          {booking.specialNote && (
            <div className="mt-5 p-4 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-700/50 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Special Note</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 italic">"{booking.specialNote}"</p>
            </div>
          )}

          {/* QR Mockup */}
          <div className="flex flex-col items-center mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-inner">
              <svg width="110" height="110" viewBox="0 0 110 110" className="text-slate-900">
                {/* QR Corner Anchors */}
                <rect x="5" y="5" width="30" height="5" fill="currentColor"/>
                <rect x="5" y="5" width="5" height="30" fill="currentColor"/>
                <rect x="5" y="30" width="30" height="5" fill="currentColor"/>
                <rect x="30" y="5" width="5" height="30" fill="currentColor"/>
                <rect x="12" y="12" width="18" height="18" fill="currentColor"/>

                <rect x="75" y="5" width="30" height="5" fill="currentColor"/>
                <rect x="75" y="5" width="5" height="30" fill="currentColor"/>
                <rect x="75" y="30" width="30" height="5" fill="currentColor"/>
                <rect x="100" y="5" width="5" height="30" fill="currentColor"/>
                <rect x="82" y="12" width="18" height="18" fill="currentColor"/>

                <rect x="5" y="75" width="30" height="5" fill="currentColor"/>
                <rect x="5" y="75" width="5" height="30" fill="currentColor"/>
                <rect x="5" y="100" width="30" height="5" fill="currentColor"/>
                <rect x="30" y="75" width="5" height="30" fill="currentColor"/>
                <rect x="12" y="82" width="18" height="18" fill="currentColor"/>

                {/* Data modules */}
                {[
                  [45,5], [55,5], [65,5], [45,15], [55,25], [65,15], [45,25], [65,25],
                  [45,45], [55,45], [45,55], [65,45], [55,55], [65,55], [45,65], [65,65],
                  [75,45], [85,45], [75,55], [85,55], [95,45], [75,65], [95,65],
                  [45,75], [55,75], [65,75], [45,85], [55,85], [45,95], [55,95], [65,85], [65,95],
                  [75,75], [95,75], [85,85], [75,95], [95,85], [95,95],
                ].map(([x, y], i) => (
                  <rect key={i} x={x} y={y} width="8" height="8" fill="currentColor" rx="1" />
                ))}
              </svg>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">
              Present at Redemption Counter
            </p>
          </div>
        </div>
      </div>

      {/* ── FOOTER ACTIONS ── */}
      <div className="flex flex-col sm:flex-row gap-3 print:hidden">
        <button
          id="back-to-home-btn"
          onClick={onNavigateHome}
          className="flex-1 btn-secondary justify-center"
        >
          <Home size={15} />
          Browse More Deals
        </button>

        <button
          id="print-voucher-btn"
          onClick={() => window.print()}
          className="flex-1 btn-primary justify-center"
        >
          <Printer size={15} />
          Print Voucher
        </button>
      </div>
    </div>
  );
};
