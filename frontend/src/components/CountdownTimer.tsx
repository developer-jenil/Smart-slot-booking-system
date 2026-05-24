import React, { useEffect, useState } from 'react';
import { Clock, Timer } from 'lucide-react';

interface CountdownTimerProps {
  slotDate: string;
  endTime: string;
  onExpire?: () => void;
  compact?: boolean; // Compact mode for listing cards
}

interface TimeComponents {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

function getTimeLeft(slotDate: string, endTime: string): TimeComponents | null {
  const datePart = slotDate.split('T')[0];
  const targetDateTime = new Date(`${datePart}T${endTime}:00`);
  const now = new Date();
  const diff = targetDateTime.getTime() - now.getTime();
  if (diff <= 0) return null;

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    totalMs: diff,
  };
}

function pad(n: number) { return n.toString().padStart(2, '0'); }

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ slotDate, endTime, onExpire, compact = false }) => {
  const [time, setTime] = useState<TimeComponents | null>(() => getTimeLeft(slotDate, endTime));

  useEffect(() => {
    const calc = () => {
      const t = getTimeLeft(slotDate, endTime);
      setTime(t);
      if (!t && onExpire) onExpire();
      return !!t;
    };
    if (!calc()) return;
    const timer = setInterval(() => { if (!calc()) clearInterval(timer); }, 1000);
    return () => clearInterval(timer);
  }, [slotDate, endTime, onExpire]);

  // EXPIRED STATE
  if (!time) {
    if (compact) {
      return (
        <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">
          Expired
        </span>
      );
    }
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500">
        <Clock size={15} />
        <span className="text-sm font-bold">Offer Expired</span>
      </div>
    );
  }

  const isUrgent = time.totalMs < 1000 * 60 * 60 * 24 * 2; // < 2 days
  const isCritical = time.totalMs < 1000 * 60 * 60 * 3; // < 3 hours

  // COMPACT MODE — for offer cards in listing
  if (compact) {
    if (time.days > 7) {
      return (
        <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-full">
          {time.days}d left
        </span>
      );
    }
    return (
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${
        isCritical
          ? 'text-rose-500 bg-rose-500/10 border border-rose-500/20 animate-pulse'
          : isUrgent
          ? 'text-amber-500 bg-amber-500/10 border border-amber-500/20'
          : 'text-slate-500 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
      }`}>
        <Clock size={9} />
        {time.days > 0 ? `${time.days}d ${pad(time.hours)}h` : `${pad(time.hours)}:${pad(time.minutes)}:${pad(time.seconds)}`}
      </span>
    );
  }

  // FULL MODE — for offer detail page
  return (
    <div className={`inline-flex items-center gap-3 ${isCritical ? 'animate-pulse' : ''}`}>
      {time.days > 0 && (
        <div className={`countdown-block ${isCritical ? 'urgent' : ''}`}>
          <span className={`text-2xl font-bold font-mono font-outfit leading-none ${isCritical ? 'text-rose-500' : isUrgent ? 'text-amber-500' : 'text-brand-500'}`}>
            {pad(time.days)}
          </span>
          <span className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">days</span>
        </div>
      )}
      <div className={`countdown-block ${isCritical ? 'urgent' : ''}`}>
        <span className={`text-2xl font-bold font-mono font-outfit leading-none ${isCritical ? 'text-rose-500' : isUrgent ? 'text-amber-500' : 'text-brand-500'}`}>
          {pad(time.hours)}
        </span>
        <span className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">hrs</span>
      </div>
      <div className={`countdown-block ${isCritical ? 'urgent' : ''}`}>
        <span className={`text-2xl font-bold font-mono font-outfit leading-none ${isCritical ? 'text-rose-500' : isUrgent ? 'text-amber-500' : 'text-brand-500'}`}>
          {pad(time.minutes)}
        </span>
        <span className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">min</span>
      </div>
      <div className={`countdown-block ${isCritical ? 'urgent' : ''}`}>
        <span className={`text-2xl font-bold font-mono font-outfit leading-none ${isCritical ? 'text-rose-500' : isUrgent ? 'text-amber-500' : 'text-brand-500'}`}>
          {pad(time.seconds)}
        </span>
        <span className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">sec</span>
      </div>
    </div>
  );
};
