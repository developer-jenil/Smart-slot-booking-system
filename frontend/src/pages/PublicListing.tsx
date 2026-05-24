import React, { useEffect, useState, useCallback } from 'react';
import { api, Offer } from '../services/api';
import { CountdownTimer } from '../components/CountdownTimer';
import {
  Search, SlidersHorizontal, MapPin, Sparkles, RefreshCw,
  Star, Clock, ChevronDown, X, Zap, TrendingUp, Shield
} from 'lucide-react';

interface PublicListingProps {
  onSelectOffer: (offerId: string) => void;
}

const BUSINESS_TYPES: Record<number, { label: string; icon: string; color: string }> = {
  0: { label: 'Restaurant', icon: '🍽️', color: 'text-orange-500 bg-orange-500/10' },
  1: { label: 'Gym', icon: '💪', color: 'text-blue-500 bg-blue-500/10' },
  2: { label: 'Salon', icon: '✂️', color: 'text-pink-500 bg-pink-500/10' },
  3: { label: 'Clinic', icon: '🏥', color: 'text-emerald-500 bg-emerald-500/10' },
  4: { label: 'Coaching', icon: '📚', color: 'text-violet-500 bg-violet-500/10' },
  5: { label: 'Turf', icon: '⚽', color: 'text-lime-500 bg-lime-500/10' },
  6: { label: 'Other', icon: '🏢', color: 'text-slate-500 bg-slate-500/10' },
};

const HERO_STATS = [
  { icon: Shield, label: 'Verified Businesses', value: '200+' },
  { icon: Zap, label: 'Instant Booking', value: '< 30s' },
  { icon: TrendingUp, label: 'Avg. Savings', value: '45%' },
];

function OfferCardSkeleton() {
  return (
    <div className="glass card overflow-hidden">
      <div className="p-6 space-y-4">
        <div className="flex justify-between">
          <div className="skeleton h-5 w-20 rounded-full" />
          <div className="skeleton h-5 w-24 rounded-full" />
        </div>
        <div className="space-y-2">
          <div className="skeleton h-6 w-3/4" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
        </div>
        <div className="skeleton h-4 w-32" />
      </div>
      <div className="px-6 py-5 border-t border-slate-100 dark:border-slate-800/60 flex justify-between items-center">
        <div className="space-y-1.5">
          <div className="skeleton h-7 w-16" />
          <div className="skeleton h-4 w-12" />
        </div>
        <div className="skeleton h-9 w-28 rounded-xl" />
      </div>
    </div>
  );
}

export const PublicListing: React.FC<PublicListingProps> = ({ onSelectOffer }) => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBizType, setSelectedBizType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number>(9999);
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'discount' | 'price_asc' | 'price_desc' | 'newest'>('discount');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.offers.getAll(true);
      setOffers(data);
      const cats = Array.from(new Set(data.map(o => o.category)));
      setCategories(cats);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch public offers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedBizType('all');
    setSelectedCategory('all');
    setSelectedDate('');
    setMaxPrice(9999);
    setAvailableOnly(false);
    setSortBy('discount');
  };

  const hasActiveFilters = searchTerm || selectedBizType !== 'all' || selectedCategory !== 'all' || selectedDate || maxPrice < 9999 || availableOnly;

  const filteredOffers = offers
    .filter(o => {
      const matchesSearch =
        o.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (o.businessName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBizType = selectedBizType === 'all' || o.businessType?.toString() === selectedBizType;
      const matchesCategory = selectedCategory === 'all' || o.category === selectedCategory;
      const matchesPrice = o.offerPrice <= maxPrice;
      let matchesDate = true;
      if (selectedDate) {
        const sel = new Date(selectedDate); sel.setHours(0, 0, 0, 0);
        const start = new Date(o.startDate); start.setHours(0, 0, 0, 0);
        const end = new Date(o.endDate); end.setHours(23, 59, 59, 999);
        matchesDate = sel >= start && sel <= end;
      }
      const matchesAvailability = !availableOnly || (o.slotCount && o.slotCount > 0);
      return matchesSearch && matchesBizType && matchesCategory && matchesPrice && matchesDate && matchesAvailability;
    })
    .sort((a, b) => {
      if (sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
      if (sortBy === 'price_asc') return a.offerPrice - b.offerPrice;
      if (sortBy === 'price_desc') return b.offerPrice - a.offerPrice;
      if (sortBy === 'newest') return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      return 0;
    });

  return (
    <div className="space-y-10 animate-fade-in-up">

      {/* === HERO SECTION === */}
      <div className="relative overflow-hidden rounded-3xl">
        {/* Background glow orbs */}
        <div className="absolute top-0 left-1/4 hero-glow bg-brand-500 pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 hero-glow bg-violet-500 pointer-events-none" />

        <div className="relative text-center py-14 px-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-brand-500/20 text-brand-500 text-xs font-bold shadow-sm">
            <Sparkles size={13} className="animate-pulse" />
            <span>Exclusive Time-Limited Offers</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-5xl md:text-6xl font-extrabold font-outfit tracking-tight leading-none">
              <span className="gradient-text">Smart Slot</span>
              <br />
              <span className="text-slate-800 dark:text-slate-100">Bookings</span>
            </h1>
            <p className="text-base text-slate-500 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
              Reserve premium slots from top restaurants, gyms, salons & wellness centers at unbeatable prices — before they sell out.
            </p>
          </div>

          {/* Quick stats */}
          <div className="inline-flex items-center gap-6 glass rounded-2xl px-8 py-4 shadow-sm border border-white/30 dark:border-slate-800/50">
            {HERO_STATS.map((s, i) => {
              const Icon = s.icon;
              return (
                <React.Fragment key={i}>
                  {i > 0 && <div className="w-px h-8 bg-slate-200 dark:bg-slate-700" />}
                  <div className="text-center space-y-0.5">
                    <div className="flex items-center justify-center gap-1.5 text-brand-500">
                      <Icon size={14} />
                      <span className="text-lg font-bold font-outfit text-slate-900 dark:text-slate-100">{s.value}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">{s.label}</div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* === SEARCH + FILTER BAR === */}
      <div className="space-y-3">
        <div className="flex gap-3">
          {/* Search input */}
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="offer-search"
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search offers, businesses, categories..."
              className="w-full pl-11 pr-10 py-3 glass border border-white/30 dark:border-slate-700/50 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50 transition-all"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={14} />
              </button>
            )}
          </div>

          {/* Sort select */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="glass border border-white/30 dark:border-slate-700/50 rounded-2xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/50 cursor-pointer hidden sm:block"
          >
            <option value="discount">Best Discount</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="newest">Newest First</option>
          </select>

          {/* Filter toggle */}
          <button
            id="toggle-filters"
            onClick={() => setFiltersOpen(v => !v)}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
              filtersOpen || hasActiveFilters
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25'
                : 'glass border border-white/30 dark:border-slate-700/50 text-slate-600 dark:text-slate-300'
            }`}
          >
            <SlidersHorizontal size={15} />
            <span className="hidden sm:block">Filters</span>
            {hasActiveFilters && <span className="bg-white/25 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">ON</span>}
          </button>

          <button
            id="refresh-offers"
            onClick={loadData}
            disabled={loading}
            className="p-3 glass border border-white/30 dark:border-slate-700/50 rounded-2xl text-slate-500 hover:text-brand-500 transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh Offers"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Expanded Filters Panel */}
        {filtersOpen && (
          <div className="glass border border-white/30 dark:border-slate-700/50 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-fade-in">
            {/* Business Type */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Business Type</label>
              <select
                value={selectedBizType}
                onChange={e => setSelectedBizType(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 cursor-pointer"
              >
                <option value="all">All Businesses</option>
                {Object.entries(BUSINESS_TYPES).map(([k, v]) => (
                  <option key={k} value={k}>{v.icon} {v.label}</option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Category</label>
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 cursor-pointer"
              >
                <option value="all">All Categories</option>
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            {/* Date */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Available On</label>
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50"
              />
            </div>

            {/* Price Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Max Price</label>
                <span className="text-brand-500 font-bold font-outfit text-sm">
                  {maxPrice >= 9999 ? '∞ Any' : `$${maxPrice}`}
                </span>
              </div>
              <input
                type="range" min="10" max="9999" step="10"
                value={maxPrice}
                onChange={e => setMaxPrice(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* Available Only */}
            <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div
                  onClick={() => setAvailableOnly(v => !v)}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer ${availableOnly ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'}`}
                >
                  <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${availableOnly ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 group-hover:text-brand-500 transition-colors">
                  Only show offers with available slots
                </span>
              </label>

              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="text-xs font-semibold text-accent-500 hover:text-accent-600 flex items-center gap-1 cursor-pointer"
                >
                  <X size={12} />
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active filter chips */}
        {hasActiveFilters && !filtersOpen && (
          <div className="flex flex-wrap gap-2 animate-fade-in">
            {searchTerm && (
              <FilterChip label={`"${searchTerm}"`} onRemove={() => setSearchTerm('')} />
            )}
            {selectedBizType !== 'all' && (
              <FilterChip label={BUSINESS_TYPES[parseInt(selectedBizType)]?.label || selectedBizType} onRemove={() => setSelectedBizType('all')} />
            )}
            {selectedCategory !== 'all' && (
              <FilterChip label={selectedCategory} onRemove={() => setSelectedCategory('all')} />
            )}
            {selectedDate && (
              <FilterChip label={new Date(selectedDate).toLocaleDateString()} onRemove={() => setSelectedDate('')} />
            )}
            {maxPrice < 9999 && (
              <FilterChip label={`Max $${maxPrice}`} onRemove={() => setMaxPrice(9999)} />
            )}
            {availableOnly && (
              <FilterChip label="Available Only" onRemove={() => setAvailableOnly(false)} />
            )}
          </div>
        )}
      </div>

      {/* === RESULTS === */}
      <div>
        {loading ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="skeleton h-5 w-40" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => <OfferCardSkeleton key={i} />)}
            </div>
          </div>
        ) : error ? (
          <div className="glass rounded-2xl p-8 text-center space-y-3">
            <div className="text-4xl">⚠️</div>
            <p className="text-rose-500 font-medium">{error}</p>
            <button onClick={loadData} className="btn-primary mx-auto">
              <RefreshCw size={14} /> Try Again
            </button>
          </div>
        ) : filteredOffers.length === 0 ? (
          <div className="glass rounded-3xl p-16 text-center space-y-4">
            <div className="text-6xl">🔍</div>
            <h3 className="text-xl font-bold font-outfit text-slate-700 dark:text-slate-300">No Offers Found</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              No active offers match your current filters. Try adjusting your search criteria.
            </p>
            <button onClick={resetFilters} className="btn-secondary mx-auto cursor-pointer">
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-5">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing <span className="font-bold text-slate-700 dark:text-slate-200">{filteredOffers.length}</span> {filteredOffers.length === 1 ? 'offer' : 'offers'}
              </p>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="sm:hidden px-3 py-2 bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs font-medium focus:outline-none cursor-pointer"
              >
                <option value="discount">Best Discount</option>
                <option value="price_asc">Price ↑</option>
                <option value="price_desc">Price ↓</option>
                <option value="newest">Newest</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOffers.map((o, index) => (
                <OfferCard
                  key={o.id}
                  offer={o}
                  onSelect={() => onSelectOffer(o.id)}
                  index={index}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// === FILTER CHIP COMPONENT ===
function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400 text-xs font-semibold rounded-full">
      {label}
      <button onClick={onRemove} className="hover:text-brand-800 dark:hover:text-brand-200 cursor-pointer transition-colors">
        <X size={11} />
      </button>
    </span>
  );
}

// === OFFER CARD COMPONENT ===
function OfferCard({ offer: o, onSelect, index }: { offer: Offer; onSelect: () => void; index: number }) {
  const bizType = BUSINESS_TYPES[o.businessType ?? 6];
  const isHotDeal = o.discountPercentage >= 40;
  const daysLeft = Math.ceil((new Date(o.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isUrgent = daysLeft <= 3;

  return (
    <div
      className="glass card card-hover flex flex-col group cursor-pointer border border-transparent hover:border-brand-500/20 transition-all duration-300"
      style={{ animationDelay: `${index * 60}ms`, animation: 'fade-in-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards', opacity: 0 }}
      onClick={onSelect}
      id={`offer-card-${o.id}`}
    >
      {/* Card color banner */}
      <div className={`h-1.5 w-full ${isHotDeal ? 'gradient-brand' : 'bg-gradient-to-r from-brand-500/30 to-violet-500/30'}`} />

      <div className="p-6 flex-1 space-y-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className={`text-lg leading-none`}>{bizType.icon}</span>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg ${bizType.color}`}>
              {bizType.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isHotDeal && (
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-full">
                <Star size={9} fill="currentColor" /> HOT
              </span>
            )}
            <CountdownTimer slotDate={o.endDate} endTime="23:59" compact />
          </div>
        </div>

        {/* Title & description */}
        <div className="space-y-2">
          <h3 className="text-base font-bold font-outfit leading-snug text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">
            {o.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {o.description}
          </p>
        </div>

        {/* Business & meta info */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-500">
            <MapPin size={12} className="shrink-0" />
            <span className="truncate max-w-[130px]">{o.businessName}</span>
          </div>
          {isUrgent && (
            <span className="text-[10px] font-bold text-accent-500 bg-accent-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Clock size={9} /> {daysLeft}d left
            </span>
          )}
        </div>
      </div>

      {/* Bottom CTA section */}
      <div className="px-6 py-5 bg-slate-50/60 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-outfit text-slate-900 dark:text-slate-100">${o.offerPrice}</span>
            <span className="text-xs text-slate-400 line-through">${o.originalPrice}</span>
          </div>
          <span className="inline-block mt-0.5 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            {o.discountPercentage}% OFF
          </span>
        </div>

        <button
          id={`book-offer-${o.id}`}
          className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-md shadow-brand-500/20 hover:shadow-brand-500/35 transition-all duration-200 group-hover:scale-105 cursor-pointer flex items-center gap-1.5"
          onClick={e => { e.stopPropagation(); onSelect(); }}
        >
          <Zap size={12} />
          Book Now
        </button>
      </div>
    </div>
  );
}
