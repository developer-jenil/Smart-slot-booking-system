import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';
import { CreateOffer } from './pages/CreateOffer';
import { ManageOffers } from './pages/ManageOffers';
import { ManageBookings } from './pages/ManageBookings';
import { PublicListing } from './pages/PublicListing';
import { PublicDetail } from './pages/PublicDetail';
import { BookingConfirmation } from './pages/BookingConfirmation';
import { CustomerAuth } from './pages/CustomerAuth';
import { CustomerProfile } from './pages/CustomerProfile';
import { Booking } from './services/api';
import { Sun, Moon, LogOut, UserCheck, Menu, X, Ticket, LayoutDashboard, Tag, CalendarCheck, Sparkles, ChevronRight } from 'lucide-react';

type Page =
  | 'public-listing' | 'public-detail' | 'booking-confirmation'
  | 'customer-auth' | 'customer-profile'
  | 'admin-login' | 'admin-dashboard' | 'admin-create-offer'
  | 'admin-manage-offers' | 'admin-manage-bookings';

const AppContent: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated } = useAuth();
  const [page, setPage] = useState<Page>('public-listing');
  const [selectedOfferId, setSelectedOfferId] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Track scroll for header shadow
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Close mobile menu on page change
  useEffect(() => setMobileMenuOpen(false), [page]);

  const handleSelectOffer = (id: string) => {
    setSelectedOfferId(id);
    setPage('public-detail');
  };

  const handleBookingSuccess = (booking: Booking) => {
    setConfirmedBooking(booking);
    setPage('booking-confirmation');
  };

  const navigateToAdminPage = (targetPage: string) => {
    if (!isAuthenticated || user?.role !== 'Admin') {
      setPage('admin-login');
    } else {
      setPage(targetPage as Page);
    }
  };

  const handleMyBookingsClick = () => {
    if (!isAuthenticated) {
      setPage('customer-auth');
    } else if (user?.role === 'Admin') {
      setPage('admin-dashboard');
    } else {
      setPage('customer-profile');
    }
  };

  const handleLogout = () => {
    logout();
    setPage('public-listing');
  };

  const renderPage = () => {
    switch (page) {
      case 'public-listing':
        return <PublicListing onSelectOffer={handleSelectOffer} />;

      case 'public-detail':
        if (!selectedOfferId) return <PublicListing onSelectOffer={handleSelectOffer} />;
        return (
          <PublicDetail
            offerId={selectedOfferId}
            onBack={() => setPage('public-listing')}
            onBookingSuccess={handleBookingSuccess}
          />
        );

      case 'booking-confirmation':
        return confirmedBooking ? (
          <BookingConfirmation booking={confirmedBooking} onNavigateHome={() => setPage('public-listing')} />
        ) : (
          <PublicListing onSelectOffer={handleSelectOffer} />
        );

      case 'customer-auth':
        return <CustomerAuth onSuccess={() => setPage('customer-profile')} onNavigateToAdmin={() => setPage('admin-login')} />;

      case 'customer-profile':
        return isAuthenticated && user?.role === 'Customer' ? (
          <CustomerProfile />
        ) : (
          <CustomerAuth onSuccess={() => setPage('customer-profile')} onNavigateToAdmin={() => setPage('admin-login')} />
        );

      case 'admin-login':
        return <AdminLogin onLoginSuccess={() => setPage('admin-dashboard')} onNavigateToPublic={() => setPage('public-listing')} />;

      case 'admin-dashboard':
        return <AdminDashboard onNavigate={(target) => setPage(target as Page)} />;

      case 'admin-create-offer':
        return <CreateOffer onSuccess={() => setPage('admin-manage-offers')} onCancel={() => setPage('admin-dashboard')} />;

      case 'admin-manage-offers':
        return (
          <ManageOffers
            onNavigate={(target) => setPage(target as Page)}
            onViewOffer={(id) => {
              setSelectedOfferId(id);
              setPage('public-detail');
            }}
          />
        );

      case 'admin-manage-bookings':
        return <ManageBookings />;

      default:
        return <PublicListing onSelectOffer={handleSelectOffer} />;
    }
  };

  const isPublicPage = page === 'public-listing' || page === 'public-detail';
  const isAdminPage = page.startsWith('admin-');

  const navLinks = [
    {
      id: 'nav-browse',
      label: 'Browse Deals',
      icon: Sparkles,
      active: isPublicPage,
      onClick: () => setPage('public-listing'),
    },
    {
      id: 'nav-bookings',
      label: 'My Bookings',
      icon: CalendarCheck,
      active: page === 'customer-profile' || page === 'customer-auth',
      onClick: handleMyBookingsClick,
    },
  ];

  const adminLinks = isAuthenticated && user?.role === 'Admin' ? [
    { id: 'nav-dashboard', label: 'Dashboard', icon: LayoutDashboard, active: page === 'admin-dashboard', onClick: () => navigateToAdminPage('admin-dashboard') },
    { id: 'nav-offers', label: 'Offers', icon: Tag, active: page === 'admin-manage-offers' || page === 'admin-create-offer', onClick: () => navigateToAdminPage('admin-manage-offers') },
    { id: 'nav-manage-bookings', label: 'Bookings', icon: CalendarCheck, active: page === 'admin-manage-bookings', onClick: () => navigateToAdminPage('admin-manage-bookings') },
  ] : [];

  return (
    <div className="min-h-screen flex flex-col">

      {/* ── HEADER ── */}
      <header className={`sticky top-0 z-40 transition-all duration-300 print:hidden ${
        scrolled
          ? 'glass border-b border-slate-200/60 dark:border-slate-800/60 shadow-sm'
          : 'bg-transparent border-b border-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <button
              id="logo-home"
              className="flex items-center gap-2.5 cursor-pointer group"
              onClick={() => setPage('public-listing')}
            >
              <div className="h-9 w-9 gradient-brand rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/30 group-hover:scale-105 transition-transform duration-200">
                <Ticket size={18} />
              </div>
              <span className="font-extrabold font-outfit text-lg tracking-tight gradient-text">
                Smart Slot
              </span>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {[...navLinks, ...adminLinks].map(link => {
                const Icon = link.icon;
                return (
                  <button
                    key={link.id}
                    id={link.id}
                    onClick={link.onClick}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                      link.active
                        ? 'text-brand-600 dark:text-brand-400 bg-brand-500/10'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon size={14} />
                    {link.label}
                  </button>
                );
              })}
            </nav>

            {/* Desktop Right Controls */}
            <div className="hidden md:flex items-center gap-3">
              {/* Theme toggle */}
              <button
                id="theme-toggle"
                onClick={toggleTheme}
                title="Toggle Dark/Light Mode"
                className="p-2.5 glass border border-white/30 dark:border-slate-700/50 text-slate-500 dark:text-slate-400 rounded-xl hover:text-brand-500 hover:border-brand-500/30 transition-all cursor-pointer"
              >
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              </button>

              {/* Auth control */}
              {isAuthenticated ? (
                <div className="flex items-center gap-2 glass border border-white/30 dark:border-slate-700/50 rounded-xl px-3 py-2">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold ${user?.role === 'Admin' ? 'bg-brand-600' : 'bg-emerald-500'}`}>
                    {user?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 max-w-[100px] truncate">{user?.name}</p>
                    <p className="text-[10px] text-slate-400">{user?.role}</p>
                  </div>
                  <button
                    id="logout-btn"
                    onClick={handleLogout}
                    title="Sign Out"
                    className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer ml-1"
                  >
                    <LogOut size={13} />
                  </button>
                </div>
              ) : (
                <button
                  id="signin-btn"
                  onClick={() => setPage('customer-auth')}
                  className="btn-primary py-2 text-sm"
                >
                  Sign In
                </button>
              )}
            </div>

            {/* Mobile controls */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2 text-slate-500 dark:text-slate-400 cursor-pointer"
              >
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
              <button
                id="mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(v => !v)}
                className="p-2 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden glass border-t border-slate-200/50 dark:border-slate-800/50 p-4 space-y-1 shadow-xl animate-fade-in-up">
            {[...navLinks, ...adminLinks].map(link => {
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  id={`mobile-${link.id}`}
                  onClick={link.onClick}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    link.active
                      ? 'text-brand-600 dark:text-brand-400 bg-brand-500/10'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon size={16} />
                  <span className="flex-1 text-left">{link.label}</span>
                  {link.active && <ChevronRight size={14} className="text-brand-500" />}
                </button>
              );
            })}

            <div className="pt-2 border-t border-slate-200/50 dark:border-slate-700/50 mt-2">
              {isAuthenticated ? (
                <div className="flex items-center justify-between p-3 glass rounded-xl border border-white/20 dark:border-slate-700/50">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-sm font-bold ${user?.role === 'Admin' ? 'bg-brand-600' : 'bg-emerald-500'}`}>
                      {user?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{user?.name}</p>
                      <p className="text-[10px] text-slate-400">{user?.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 text-rose-500 text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <LogOut size={12} />
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setPage('customer-auth')}
                  className="w-full btn-primary justify-center"
                >
                  <UserCheck size={15} />
                  Sign In / Register
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {renderPage()}
      </main>

      {/* ── FOOTER ── */}
      <footer className="mt-16 py-8 border-t border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-950/20 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 gradient-brand rounded-lg flex items-center justify-center">
                <Ticket size={13} className="text-white" />
              </div>
              <span className="font-bold font-outfit text-sm gradient-text">Smart Slot</span>
            </div>
            <p className="text-xs text-slate-400 text-center">
              © {new Date().getFullYear()} Smart Slot Booking System — Built for maximum efficiency & robust booking transaction guards.
            </p>
            <div className="flex gap-4 text-xs text-slate-400">
              <button onClick={() => setPage('public-listing')} className="hover:text-brand-500 transition-colors cursor-pointer">Browse Deals</button>
              <button onClick={() => setPage('admin-login')} className="hover:text-brand-500 transition-colors cursor-pointer">Admin Access</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => (
  <ThemeProvider>
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  </ThemeProvider>
);
