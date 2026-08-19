import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useDestinations } from './hooks/useDestinations';
import { useBookings } from './hooks/useBookings';
import { AdminLayout, AdminTab } from './components/admin/AdminLayout';
import { AdminLoginView } from './components/admin/AdminLoginView';
import { AccessDeniedView } from './components/admin/AccessDeniedView';
import { Compass } from 'lucide-react';

function AppContent() {
  const { user, isAdmin, isLoading: isAuthLoading } = useAuth();

  // State to manage active admin tab (defaulting to overview)
  const [adminTab, setAdminTab] = useState<AdminTab>(() => {
    const hash = window.location.hash;
    if (hash.includes('bookings')) return 'bookings';
    if (hash.includes('destinations')) return 'destinations';
    if (hash.includes('settings')) return 'settings';
    return 'overview';
  });

  // Keep route synced with hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.includes('bookings')) setAdminTab('bookings');
      else if (hash.includes('destinations')) setAdminTab('destinations');
      else if (hash.includes('settings')) setAdminTab('settings');
      else setAdminTab('overview');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateToAdminTab = (tab: AdminTab) => {
    setAdminTab(tab);
    window.location.hash = `#/admin/${tab}`;
  };

  // Destinations hook
  const {
    destinations,
    isLoading: isLoadingDestinations,
    error: destinationsError,
    refreshDestinations,
    createDestination,
    updateDestination,
    toggleActive,
    seedDatabaseIfEmpty,
  } = useDestinations();

  // Bookings hook (fetches real-time booking records for authorized admin)
  const {
    bookings,
    stats,
    isLoading: isLoadingBookings,
    error: bookingsError,
    lastNotification,
    isUpdatingStatus,
    fetchBookings,
    updateBookingStatus,
    deleteBooking,
    createPublicBooking,
    clearNotification,
  } = useBookings(isAdmin);

  // 1. Loading state during auth verification
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#0a1c18] flex flex-col items-center justify-center text-[#f1f5f3] space-y-4">
        <div className="w-14 h-14 rounded-3xl bg-[#52e396]/15 border border-[#52e396]/40 flex items-center justify-center text-[#52e396] animate-pulse shadow-lg shadow-[#52e396]/20">
          <Compass className="w-7 h-7" />
        </div>
        <div className="space-y-1 text-center">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Verifying Administrator Credentials...
          </h3>
          <p className="text-xs text-[#8caaa0]">Checking active Supabase authorization session</p>
        </div>
      </div>
    );
  }

  // 2. Step 1: Very first view seen is the Admin Login Page
  if (!user) {
    return <AdminLoginView />;
  }

  // 3. Step 2 (Restricted): If authenticated with Supabase but not designated in public.admin_users
  if (!isAdmin) {
    return <AccessDeniedView />;
  }

  // 4. Step 2 (Authorized): Verified administrator sees the Admin Dashboard
  return (
    <AdminLayout
      currentTab={adminTab}
      onTabChange={navigateToAdminTab}
      bookings={bookings}
      destinations={destinations}
      stats={stats}
      isLoadingBookings={isLoadingBookings}
      isLoadingDestinations={isLoadingDestinations}
      bookingsError={bookingsError}
      destinationsError={destinationsError}
      lastNotification={lastNotification}
      isUpdatingStatus={isUpdatingStatus}
      onRefreshBookings={fetchBookings}
      onRefreshDestinations={refreshDestinations}
      onUpdateBookingStatus={updateBookingStatus}
      onDeleteBooking={deleteBooking}
      onCreateDestination={createDestination}
      onUpdateDestination={updateDestination}
      onToggleDestinationActive={toggleActive}
      onSeedDestinations={seedDatabaseIfEmpty}
      onCreateBooking={createPublicBooking}
      onClearNotification={clearNotification}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
