import React, { useEffect, useState } from 'react';
import { api, Offer } from '../services/api';
import { Tag, Trash2, Calendar, Search, RefreshCw, AlertCircle, Plus, Eye } from 'lucide-react';

interface ManageOffersProps {
  onNavigate: (page: string) => void;
  onViewOffer: (offerId: string) => void;
}

export const ManageOffers: React.FC<ManageOffersProps> = ({ onNavigate, onViewOffer }) => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const loadOffers = async () => {
    setLoading(true);
    setError(null);
    try {
      // Call endpoint with publicView=false to get ALL offers (including Draft, Paused, Cancelled)
      const data = await api.offers.getAll(false);
      setOffers(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load offers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this offer? All slots and related bookings might be impacted.')) {
      return;
    }

    try {
      await api.offers.delete(id);
      setOffers(prev => prev.filter(o => o.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete offer.');
    }
  };

  const getStatusBadge = (status: number) => {
    switch (status) {
      case 0: return <span className="badge badge-draft">Draft</span>;
      case 1: return <span className="badge badge-active">● Active</span>;
      case 2: return <span className="badge badge-paused">Paused</span>;
      case 3: return <span className="badge badge-expired">Expired</span>;
      case 4: return <span className="badge badge-cancelled">Cancelled</span>;
      default: return null;
    }
  };

  const filteredOffers = offers.filter(o => {
    const matchesSearch = o.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.businessName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || o.status.toString() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit tracking-tight">Manage Offers</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review offers, inspect created slots, and manage status</p>
        </div>
        <div className="flex gap-3">
          <button
            id="create-offer-link"
            onClick={() => onNavigate('admin-create-offer')}
            className="btn-primary"
          >
            <Plus size={16} />
            Create Offer
          </button>
          <button
            id="refresh-offers-btn"
            onClick={loadOffers}
            disabled={loading}
            className="p-3 glass border border-white/30 dark:border-slate-700/50 rounded-xl text-slate-500 hover:text-brand-500 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex gap-3 text-rose-500">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Filters Bar */}
      <div className="glass rounded-2xl p-4 border border-white/30 dark:border-slate-700/50 flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="search-offers"
            type="text"
            className="form-input pl-10"
            placeholder="Search by title, category, or business..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 items-center w-full sm:w-auto">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap hidden sm:block">Status:</label>
          <select
            id="status-filter"
            className="form-input w-full sm:w-40 cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="0">Draft</option>
            <option value="1">Active</option>
            <option value="2">Paused</option>
            <option value="3">Expired</option>
            <option value="4">Cancelled</option>
          </select>
        </div>
      </div>

      {/* List Table */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4].map(i => <div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
      ) : filteredOffers.length === 0 ? (
        <div className="glass rounded-3xl p-14 text-center space-y-3 border border-white/30 dark:border-slate-700/50">
          <div className="text-4xl">🏷️</div>
          <p className="text-slate-500 font-medium">No offers match your search.</p>
          <button onClick={() => onNavigate('admin-create-offer')} className="btn-primary mx-auto">
            <Plus size={14} /> Create New Offer
          </button>
        </div>
      ) : (
        <div className="glass rounded-2xl border border-white/30 dark:border-slate-700/50 overflow-hidden shadow-sm">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{filteredOffers.length} offer{filteredOffers.length !== 1 ? 's' : ''} found</span>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Offer</th>
                  <th>Pricing</th>
                  <th>Slots</th>
                  <th>Date Range</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOffers.map((o) => (
                  <tr key={o.id}>
                    <td className="max-w-[200px]">
                      <p className="font-bold text-slate-900 dark:text-slate-100 truncate">{o.title}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[9px] font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-1.5 py-0.5 rounded">{o.category}</span>
                        <span className="text-xs text-slate-400 truncate">{o.businessName}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-bold text-slate-900 dark:text-slate-100">${o.offerPrice}</span>
                        <span className="text-xs text-slate-400 line-through">${o.originalPrice}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full block w-fit mt-0.5">
                        {o.discountPercentage}% OFF
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 font-semibold text-sm text-slate-700 dark:text-slate-300">
                        <span className="w-2 h-2 rounded-full bg-brand-500" />
                        {o.slotCount ?? 0} slots
                      </div>
                    </td>
                    <td className="text-xs">
                      <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                        <Calendar size={11} className="text-slate-400" />
                        {new Date(o.startDate).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1 text-slate-400 mt-0.5">
                        <Calendar size={11} />
                        → {new Date(o.endDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td>{getStatusBadge(o.status)}</td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <button
                          id={`view-offer-${o.id}`}
                          onClick={() => onViewOffer(o.id)}
                          title="View Public Detail"
                          className="p-2 rounded-xl text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors cursor-pointer"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          id={`delete-offer-${o.id}`}
                          onClick={() => handleDelete(o.id)}
                          title="Delete Offer"
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
