import React, { useEffect, useState } from 'react';
import { api, Booking } from '../services/api';
import { RefreshCw, Download, FileSpreadsheet, Search, Check, X, Ban, Clock } from 'lucide-react';

export const ManageBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.bookings.getAll();
      setBookings(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load bookings database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleStatusUpdate = async (id: string, newStatus: number) => {
    try {
      await api.bookings.updateStatus(id, newStatus);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
    } catch (err: any) {
      alert(err.message || 'Failed to update booking status.');
    }
  };

  // CSV Export Functionality
  const handleExportCSV = () => {
    if (bookings.length === 0) {
      alert('No booking records to export.');
      return;
    }

    const headers = [
      'Booking Reference', 'Customer Name', 'Customer Email', 'Customer Phone', 
      'Offer Title', 'Slot Date', 'Start Time', 'End Time', 'People Count', 
      'Special Note', 'Status', 'Date Booked'
    ];

    const escapeCSV = (str: string) => {
      if (!str) return '""';
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = bookings.map(b => {
      const statusText = 
        b.status === 0 ? 'Pending' :
        b.status === 1 ? 'Confirmed' :
        b.status === 2 ? 'Cancelled' :
        b.status === 3 ? 'Completed' : 'No Show';

      const dateStr = b.slotDate ? new Date(b.slotDate).toLocaleDateString() : '';

      return [
        escapeCSV(b.bookingReference),
        escapeCSV(b.customerName),
        escapeCSV(b.customerEmail),
        escapeCSV(b.customerPhone),
        escapeCSV(b.offerTitle || ''),
        escapeCSV(dateStr),
        escapeCSV(b.startTime || ''),
        escapeCSV(b.endTime || ''),
        b.peopleCount,
        escapeCSV(b.specialNote || ''),
        statusText,
        escapeCSV(new Date(b.createdAt).toLocaleString())
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `offer_bookings_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusLabel = (status: number) => {
    // Pending=0, Confirmed=1, Cancelled=2, Completed=3, NoShow=4
    switch (status) {
      case 0: return <span className="bg-amber-500/10 text-amber-500 text-xs px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 w-fit"><Clock size={12}/> Pending</span>;
      case 1: return <span className="bg-emerald-500/10 text-emerald-500 text-xs px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 w-fit"><Check size={12}/> Confirmed</span>;
      case 2: return <span className="bg-rose-500/10 text-rose-500 text-xs px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 w-fit"><X size={12}/> Cancelled</span>;
      case 3: return <span className="bg-blue-500/10 text-blue-500 text-xs px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 w-fit"><Check size={12}/> Completed</span>;
      case 4: return <span className="bg-slate-500/10 text-slate-500 text-xs px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 w-fit"><Ban size={12}/> No Show</span>;
      default: return null;
    }
  };

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.bookingReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerPhone.includes(searchTerm) ||
      (b.offerTitle || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || b.status.toString() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit tracking-tight">Manage Bookings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review reservations, update statuses, and export records</p>
        </div>
        <div className="flex gap-3">
          <button
            id="export-csv-btn"
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-500/20"
          >
            <Download size={15} />
            Export CSV
          </button>
          <button
            id="refresh-bookings-btn"
            onClick={loadBookings}
            disabled={loading}
            className="p-3 glass border border-white/30 dark:border-slate-700/50 rounded-xl text-slate-500 hover:text-brand-500 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex gap-3 text-rose-500">
          <FileSpreadsheet size={16} className="shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Filter Bar */}
      <div className="glass rounded-2xl p-4 border border-white/30 dark:border-slate-700/50 flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="search-bookings"
            type="text"
            className="form-input pl-10"
            placeholder="Search reference, customer, phone, offer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 items-center w-full sm:w-auto">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap hidden sm:block">Status:</label>
          <select
            id="booking-status-filter"
            className="form-input w-full sm:w-40 cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Bookings</option>
            <option value="0">Pending</option>
            <option value="1">Confirmed</option>
            <option value="2">Cancelled</option>
            <option value="3">Completed</option>
            <option value="4">No Show</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="glass rounded-3xl p-14 text-center space-y-3 border border-white/30 dark:border-slate-700/50">
          <div className="text-4xl">📋</div>
          <p className="text-slate-500 font-medium">No reservations match your search.</p>
        </div>
      ) : (
        <div className="glass rounded-2xl border border-white/30 dark:border-slate-700/50 overflow-hidden shadow-sm">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{filteredBookings.length} reservation{filteredBookings.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking Ref</th>
                  <th>Customer</th>
                  <th>Offer</th>
                  <th>Schedule</th>
                  <th className="text-center">Seats</th>
                  <th>Status</th>
                  <th>Update</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map(b => (
                  <tr key={b.id}>
                    <td>
                      <span className="font-mono text-[11px] font-bold text-brand-600 dark:text-brand-400 bg-brand-500/8 px-2 py-1 rounded-lg">
                        {b.bookingReference}
                      </span>
                    </td>
                    <td>
                      <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{b.customerName}</p>
                      <p className="text-xs text-slate-400">{b.customerEmail}</p>
                      <p className="text-xs text-slate-400">{b.customerPhone}</p>
                    </td>
                    <td className="max-w-[180px]">
                      <p className="font-medium text-sm text-slate-800 dark:text-slate-200 truncate">{b.offerTitle}</p>
                      {b.specialNote && (
                        <p className="text-[11px] text-slate-400 italic truncate">"{b.specialNote}"</p>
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
                    <td>{getStatusLabel(b.status)}</td>
                    <td>
                      <select
                        className={`text-[11px] font-bold rounded-xl px-3 py-1.5 border-0 focus:outline-none focus:ring-2 focus:ring-brand-500/40 cursor-pointer ${
                          b.status === 0 ? 'bg-amber-500/10 text-amber-600' :
                          b.status === 1 ? 'bg-emerald-500/10 text-emerald-600' :
                          b.status === 2 ? 'bg-rose-500/10 text-rose-500' :
                          b.status === 3 ? 'bg-blue-500/10 text-blue-500' :
                          'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}
                        value={b.status}
                        onChange={(e) => handleStatusUpdate(b.id, parseInt(e.target.value))}
                      >
                        <option value={0}>Pending</option>
                        <option value={1}>Confirmed</option>
                        <option value={2}>Cancelled</option>
                        <option value={3}>Completed</option>
                        <option value={4}>No Show</option>
                      </select>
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
