import React, { useEffect, useState, useCallback } from 'react';
import { api, DashboardSummary, Offer, Booking } from '../services/api';
import {
  Tag, CalendarCheck, BarChart3, Users,
  Percent, ArrowRight, Plus, RefreshCw, AlertCircle,
  TrendingUp, Zap, Activity, Clock
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

const BOOKING_STATUS_LABELS: Record<number, { label: string; cls: string }> = {
  0: { label: 'Pending', cls: 'badge badge-pending' },
  1: { label: 'Confirmed', cls: 'badge badge-confirmed' },
  2: { label: 'Cancelled', cls: 'badge badge-cancelled' },
  3: { label: 'Completed', cls: 'badge badge-completed' },
  4: { label: 'No Show', cls: 'badge badge-draft' },
};

const OFFER_STATUS_LABELS: Record<number, { label: string; cls: string }> = {
  0: { label: 'Draft', cls: 'badge badge-draft' },
  1: { label: 'Active', cls: 'badge badge-active' },
  2: { label: 'Paused', cls: 'badge badge-paused' },
  3: { label: 'Expired', cls: 'badge badge-expired' },
  4: { label: 'Cancelled', cls: 'badge badge-cancelled' },
};

interface KpiConfig {
  title: string;
  value: string | number;
  sub: string;
  icon: React.ElementType;
  gradient: string;
  textColor: string;
  iconBg: string;
  change?: string;
  changeUp?: boolean;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.dashboard.getSummary();
      setSummary(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSummary(); }, [fetchSummary]);

  const handleStatusChange = async (bookingId: string, newStatus: number) => {
    try {
      await api.bookings.updateStatus(bookingId, newStatus);
      await fetchSummary();
    } catch (err: any) {
      alert(err.message || 'Failed to update booking status.');
    }
  };

  if (loading && !summary) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="skeleton h-8 w-52" />
            <div className="skeleton h-4 w-64" />
          </div>
          <div className="skeleton h-10 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  const kpis: KpiConfig[] = [
    {
      title: 'Total Offers',
      value: summary?.totalOffers || 0,
      sub: 'In system',
      icon: Tag,
      gradient: 'from-blue-500/10 to-blue-600/5',
      textColor: 'text-blue-500',
      iconBg: 'bg-blue-500/15',
    },
    {
      title: 'Active Offers',
      value: summary?.activeOffers || 0,
      sub: 'Currently live',
      icon: Activity,
      gradient: 'from-emerald-500/10 to-emerald-600/5',
      textColor: 'text-emerald-500',
      iconBg: 'bg-emerald-500/15',
    },
    {
      title: 'Total Bookings',
      value: summary?.totalBookings || 0,
      sub: 'All time',
      icon: CalendarCheck,
      gradient: 'from-brand-500/10 to-brand-600/5',
      textColor: 'text-brand-500',
      iconBg: 'bg-brand-500/15',
    },
    {
      title: "Today's Bookings",
      value: summary?.todayBookings || 0,
      sub: 'New today',
      icon: Clock,
      gradient: 'from-violet-500/10 to-violet-600/5',
      textColor: 'text-violet-500',
      iconBg: 'bg-violet-500/15',
    },
    {
      title: 'Total Capacity',
      value: summary?.totalCapacity || 0,
      sub: 'All slot seats',
      icon: BarChart3,
      gradient: 'from-amber-500/10 to-amber-600/5',
      textColor: 'text-amber-500',
      iconBg: 'bg-amber-500/15',
    },
    {
      title: 'Booked Seats',
      value: summary?.bookedSeats || 0,
      sub: 'Claimed',
      icon: Users,
      gradient: 'from-rose-500/10 to-rose-600/5',
      textColor: 'text-rose-500',
      iconBg: 'bg-rose-500/15',
    },
    {
      title: 'Available Seats',
      value: summary?.availableSeats || 0,
      sub: 'Open vacancies',
      icon: Zap,
      gradient: 'from-teal-500/10 to-teal-600/5',
      textColor: 'text-teal-500',
      iconBg: 'bg-teal-500/15',
    },
    {
      title: 'Conversion Rate',
      value: `${summary?.conversionRate || 0}%`,
      sub: 'Booked / capacity',
      icon: TrendingUp,
      gradient: 'from-fuchsia-500/10 to-fuchsia-600/5',
      textColor: 'text-fuchsia-500',
      iconBg: 'bg-fuchsia-500/15',
    },
  ];

  const fillPct = summary
    ? Math.min(100, (summary.bookedSeats / Math.max(1, summary.totalCapacity)) * 100)
    : 0;

  return (
    <div className="space-y-8 animate-fade-in-up">

      {/* ── HEADER ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <Activity size={13} className="text-emerald-500" />
            Live occupancy analytics & booking management
          </p>
        </div>
        <div className="flex gap-3">
          <button
            id="create-offer-btn"
            onClick={() => onNavigate('admin-create-offer')}
            className="btn-primary"
          >
            <Plus size={16} />
            New Offer
          </button>
          <button
            id="refresh-dashboard-btn"
            onClick={fetchSummary}
            disabled={loading}
            title="Refresh"
            className="p-3 glass border border-white/30 dark:border-slate-700/50 rounded-xl text-slate-500 hover:text-brand-500 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex gap-3 text-rose-500">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* ── OCCUPANCY OVERVIEW BANNER ── */}
      {summary && (
        <div className="glass rounded-2xl p-5 border border-white/30 dark:border-slate-700/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Overall Seat Occupancy</p>
              <p className="text-2xl font-bold font-outfit mt-0.5 text-slate-800 dark:text-slate-100">
                {summary.bookedSeats} / {summary.totalCapacity} seats
              </p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold font-outfit gradient-text">{summary.conversionRate}%</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">Fill Rate</p>
            </div>
          </div>
          <div className="capacity-bar h-3">
            <div
              className="capacity-fill"
              style={{
                width: `${fillPct}%`,
                background: fillPct >= 80
                  ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                  : fillPct >= 50
                  ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                  : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
              }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
            <span>0 seats</span>
            <span>{summary.totalCapacity} total capacity</span>
          </div>
        </div>
      )}

      {/* ── KPI CARDS GRID ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className={`stat-card glass border border-white/30 dark:border-slate-700/50 bg-gradient-to-br ${kpi.gradient}`}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2.5 rounded-xl ${kpi.iconBg}`}>
                  <Icon size={18} className={kpi.textColor} />
                </div>
              </div>
              <div className="space-y-0.5">
                <p className={`text-2xl font-bold font-outfit ${kpi.textColor}`}>{kpi.value}</p>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{kpi.title}</p>
                <p className="text-[10px] text-slate-400">{kpi.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Create New Offer', desc: 'Add an offer with slots', target: 'admin-create-offer', icon: Plus, color: 'bg-brand-500' },
          { label: 'Manage Offers', desc: 'Edit, pause, or cancel', target: 'admin-manage-offers', icon: Tag, color: 'bg-violet-500' },
          { label: 'View All Bookings', desc: 'Track & update reservations', target: 'admin-manage-bookings', icon: CalendarCheck, color: 'bg-emerald-500' },
        ].map(action => {
          const Icon = action.icon;
          return (
            <button
              key={action.target}
              id={`quick-${action.target}`}
              onClick={() => onNavigate(action.target)}
              className="glass rounded-2xl p-5 text-left border border-white/30 dark:border-slate-700/50 hover:border-brand-500/30 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-500/5 transition-all duration-300 cursor-pointer group flex items-center gap-4"
            >
              <div className={`w-10 h-10 ${action.color} rounded-xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform`}>
                <Icon size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-slate-800 dark:text-slate-100 group-hover:text-brand-500 transition-colors">{action.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{action.desc}</p>
              </div>
              <ArrowRight size={14} className="text-slate-400 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
            </button>
          );
        })}
      </div>

      {/* ── RECENT BOOKINGS TABLE ── */}
      <div className="glass rounded-2xl border border-white/30 dark:border-slate-700/50 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarCheck size={18} className="text-brand-500" />
            <h2 className="text-base font-bold font-outfit">Recent Bookings</h2>
            {summary && (
              <span className="ml-1 text-[10px] font-bold px-2 py-0.5 bg-brand-500/10 text-brand-500 rounded-full">
                {summary.recentBookings.length} shown
              </span>
            )}
          </div>
          <button
            id="view-all-bookings"
            onClick={() => onNavigate('admin-manage-bookings')}
            className="text-xs font-semibold text-brand-500 hover:text-brand-600 flex items-center gap-1 cursor-pointer transition-colors"
          >
            View All <ArrowRight size={12} />
          </button>
        </div>

        {!summary || summary.recentBookings.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="text-4xl">📋</div>
            <p className="text-slate-400 font-medium">No bookings registered yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Offer</th>
                  <th>Schedule</th>
                  <th className="text-center">Seats</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentBookings.map((b: Booking) => {
                  const st = BOOKING_STATUS_LABELS[b.status] || BOOKING_STATUS_LABELS[0];
                  return (
                    <tr key={b.id}>
                      <td>
                        <span className="font-mono text-[11px] font-bold text-brand-600 dark:text-brand-400 bg-brand-500/8 px-2 py-1 rounded-lg">
                          {b.bookingReference}
                        </span>
                      </td>
                      <td>
                        <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{b.customerName}</p>
                        <p className="text-xs text-slate-400">{b.customerPhone}</p>
                      </td>
                      <td className="max-w-[180px]">
                        <p className="font-medium text-sm text-slate-800 dark:text-slate-200 truncate">{b.offerTitle}</p>
                        {b.specialNote && (
                          <p className="text-[11px] text-slate-400 italic truncate">{b.specialNote}</p>
                        )}
                      </td>
                      <td>
                        {b.slotDate && (
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            {new Date(b.slotDate.split('T')[0] + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </p>
                        )}
                        <p className="text-xs text-slate-400">{b.startTime} – {b.endTime}</p>
                      </td>
                      <td className="text-center">
                        <span className="font-bold text-sm text-slate-700 dark:text-slate-300">{b.peopleCount}</span>
                      </td>
                      <td>
                        <select
                          value={b.status}
                          onChange={e => handleStatusChange(b.id, parseInt(e.target.value))}
                          className={`text-[11px] font-bold rounded-xl px-3 py-1.5 border-0 focus:outline-none focus:ring-2 focus:ring-brand-500/40 cursor-pointer transition-all ${
                            b.status === 0 ? 'bg-amber-500/10 text-amber-600' :
                            b.status === 1 ? 'bg-emerald-500/10 text-emerald-600' :
                            b.status === 2 ? 'bg-rose-500/10 text-rose-500' :
                            b.status === 3 ? 'bg-blue-500/10 text-blue-500' :
                            'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          <option value={0}>Pending</option>
                          <option value={1}>Confirmed</option>
                          <option value={2}>Cancelled</option>
                          <option value={3}>Completed</option>
                          <option value={4}>No Show</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── RECENT OFFERS TABLE ── */}
      <div className="glass rounded-2xl border border-white/30 dark:border-slate-700/50 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag size={18} className="text-violet-500" />
            <h2 className="text-base font-bold font-outfit">Recent Offers</h2>
          </div>
          <button
            id="view-all-offers"
            onClick={() => onNavigate('admin-manage-offers')}
            className="text-xs font-semibold text-brand-500 hover:text-brand-600 flex items-center gap-1 cursor-pointer transition-colors"
          >
            Manage All <ArrowRight size={12} />
          </button>
        </div>

        {!summary || summary.recentOffers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="text-4xl">🏷️</div>
            <p className="text-slate-400 font-medium">No offers created yet.</p>
            <button
              onClick={() => onNavigate('admin-create-offer')}
              className="btn-primary mx-auto"
            >
              <Plus size={14} /> Create First Offer
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Offer</th>
                  <th>Business</th>
                  <th>Pricing</th>
                  <th className="text-center">Slots</th>
                  <th>Status</th>
                  <th>Validity</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentOffers.map((o: Offer) => {
                  const st = OFFER_STATUS_LABELS[o.status] || OFFER_STATUS_LABELS[0];
                  return (
                    <tr key={o.id}>
                      <td className="max-w-[200px]">
                        <p className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{o.title}</p>
                        <span className="inline-block text-[9px] font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-1.5 py-0.5 rounded mt-0.5">{o.category}</span>
                      </td>
                      <td>
                        <p className="text-sm text-slate-600 dark:text-slate-300">{o.businessName}</p>
                      </td>
                      <td>
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-bold text-slate-800 dark:text-slate-200">${o.offerPrice}</span>
                          <span className="text-xs text-slate-400 line-through">${o.originalPrice}</span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full block mt-0.5 w-fit">
                          {o.discountPercentage}% OFF
                        </span>
                      </td>
                      <td className="text-center">
                        <span className="inline-flex items-center gap-1 font-bold text-sm text-slate-700 dark:text-slate-300">
                          <span className="w-2 h-2 rounded-full bg-brand-500 inline-block" />
                          {o.slotCount ?? 0}
                        </span>
                      </td>
                      <td>
                        <span className={st.cls}>{st.label.replace('●', '').trim()}</span>
                      </td>
                      <td>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {new Date(o.startDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-slate-400">
                          → {new Date(o.endDate).toLocaleDateString()}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
