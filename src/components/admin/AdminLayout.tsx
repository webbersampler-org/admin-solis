import React, { useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck2,
  MapPin,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  TreePine,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Booking, BookingStats, Destination, BookingStatus } from '../../types';
import { OverviewView } from './OverviewView';
import { BookingsView } from './BookingsView';
import { DestinationsView } from './DestinationsView';
import { AdminSettingsView } from './AdminSettingsView';
import { BookingDetailModal } from './BookingDetailModal';
import { BookingFormModal } from '../public/BookingFormModal';
import { BrandLogo } from '../common/BrandLogo';
import { Toast } from '../common/Toast';

export type AdminTab = 'overview' | 'bookings' | 'destinations' | 'settings';

interface AdminLayoutProps {
  currentTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  bookings: Booking[];
  destinations: Destination[];
  stats: BookingStats;
  isLoadingBookings: boolean;
  isLoadingDestinations: boolean;
  bookingsError: string | null;
  destinationsError: string | null;
  lastNotification: string | null;
  isUpdatingStatus: boolean;
  onRefreshBookings: () => void;
  onRefreshDestinations: () => void;
  onUpdateBookingStatus: (id: string, status: BookingStatus) => Promise<{ success: boolean; error: string | null }>;
  onDeleteBooking: (id: string) => Promise<{ success: boolean; error: string | null }>;
  onCreateDestination: (data: Omit<Destination, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error: string | null }>;
  onUpdateDestination: (id: string, data: Partial<Destination>) => Promise<{ error: string | null }>;
  onToggleDestinationActive: (id: string, currentStatus: boolean) => Promise<{ error: string | null }>;
  onSeedDestinations: () => Promise<{ success: boolean }>;
  onCreateBooking: (data: {
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    destination_id: string;
    travel_date: string;
    return_date?: string | null;
    number_of_persons: number;
    notes?: string | null;
  }) => Promise<{ error: string | null; booking_reference: string | null }>;
  onClearNotification: () => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentTab,
  onTabChange,
  bookings,
  destinations,
  stats,
  isLoadingBookings,
  isLoadingDestinations,
  bookingsError,
  destinationsError,
  lastNotification,
  isUpdatingStatus,
  onRefreshBookings,
  onRefreshDestinations,
  onUpdateBookingStatus,
  onDeleteBooking,
  onCreateDestination,
  onUpdateDestination,
  onToggleDestinationActive,
  onSeedDestinations,
  onCreateBooking,
  onClearNotification,
}) => {
  const { user, adminUser, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isManualBookingModalOpen, setIsManualBookingModalOpen] = useState(false);

  const adminName =
    adminUser?.display_name ||
    user?.user_metadata?.display_name ||
    user?.email?.split('@')[0] ||
    'Administrator';

  const navItems = [
    {
      id: 'overview' as AdminTab,
      label: 'Overview',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'bookings' as AdminTab,
      label: 'Reservations',
      icon: CalendarCheck2,
      badge: stats.pending > 0 ? `${stats.pending} pending` : `${bookings.length}`,
      badgeActive: stats.pending > 0,
    },
    {
      id: 'destinations' as AdminTab,
      label: 'Destinations & Fleet',
      icon: MapPin,
      badge: `${destinations.length}`,
      badgeActive: false,
    },
    {
      id: 'settings' as AdminTab,
      label: 'System Settings',
      icon: Settings,
      badge: null,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a1c18] text-[#f1f5f3] flex flex-col font-sans selection:bg-[#52e396] selection:text-[#0a1c18]">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-[#0a1c18]/90 backdrop-blur-xl border-b border-[#143830]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo matching SOLIS EXPEDITIONS */}
          <div className="flex items-center">
            <BrandLogo size="md" showSubtitle={true} badgeText="EXPEDITIONS" />
          </div>

          {/* Desktop Nav Pills (Matching the capsule/pill aesthetic) */}
          <nav className="hidden md:flex items-center gap-1.5 bg-[#0d241f] p-1.5 rounded-full border border-[#184138]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => onTabChange(item.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#52e396] text-[#0a1c18] shadow-md shadow-[#52e396]/15'
                      : 'text-[#9ab3aa] hover:text-white hover:bg-[#12322b]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                        isActive
                          ? 'bg-[#0a1c18] text-[#52e396]'
                          : item.badgeActive
                          ? 'bg-[#ffb84d]/20 text-[#ffc066] border border-[#ffb84d]/30'
                          : 'bg-[#12322b] text-[#7ea095]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Header Actions */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Quick Action: New Reservation */}
            <button
              id="header-create-booking-btn"
              onClick={() => setIsManualBookingModalOpen(true)}
              className="px-4 py-2 rounded-full bg-[#12322b] hover:bg-[#184138] text-white border border-[#1d4a40] text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-[#52e396]" />
              <span>New Booking</span>
            </button>

            {/* Admin User Chip */}
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#0d241f] border border-[#184138]">
              <div className="w-6 h-6 rounded-full bg-[#52e396] text-[#0a1c18] font-black text-xs flex items-center justify-center">
                {adminName.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-bold text-white max-w-[120px] truncate">
                {adminName}
              </span>
            </div>

            {/* Sign Out Button */}
            <button
              id="admin-signout-btn"
              onClick={() => signOut()}
              className="p-2 rounded-full text-[#8caaa0] hover:text-white hover:bg-[#12322b] transition-colors cursor-pointer"
              title="Sign Out of Console"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-[#8caaa0] hover:text-white hover:bg-[#12322b]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#143830] bg-[#0d241f] px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-1 gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onTabChange(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-[#52e396] text-[#0a1c18]'
                        : 'text-[#9ab3aa] hover:bg-[#12322b] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-[#0a1c18] text-[#52e396]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#184138] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-[#8caaa0]">
                <div className="w-6 h-6 rounded-full bg-[#52e396] text-[#0a1c18] font-bold text-xs flex items-center justify-center">
                  {adminName.charAt(0).toUpperCase()}
                </div>
                <span>{adminName}</span>
              </div>
              <button
                onClick={() => signOut()}
                className="px-3 py-1.5 rounded-full text-xs text-rose-300 hover:bg-rose-500/10 flex items-center gap-1.5 cursor-pointer font-bold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentTab === 'overview' && (
          <OverviewView
            stats={stats}
            bookings={bookings}
            destinations={destinations}
            isLoading={isLoadingBookings}
            onSelectBooking={(b) => setSelectedBooking(b)}
            onViewAllBookings={() => onTabChange('bookings')}
            onManageDestinations={() => onTabChange('destinations')}
            onOpenBookingModal={() => setIsManualBookingModalOpen(true)}
            onRefresh={onRefreshBookings}
          />
        )}

        {currentTab === 'bookings' && (
          <BookingsView
            bookings={bookings}
            destinations={destinations}
            isLoading={isLoadingBookings}
            error={bookingsError}
            onRefresh={onRefreshBookings}
            onSelectBooking={(b) => setSelectedBooking(b)}
            onDeleteBooking={onDeleteBooking}
            onQuickStatusChange={onUpdateBookingStatus}
          />
        )}

        {currentTab === 'destinations' && (
          <DestinationsView
            destinations={destinations}
            isLoading={isLoadingDestinations}
            error={destinationsError}
            onRefresh={onRefreshDestinations}
            onCreateDestination={onCreateDestination}
            onUpdateDestination={onUpdateDestination}
            onToggleActive={onToggleDestinationActive}
            onSeedData={onSeedDestinations}
          />
        )}

        {currentTab === 'settings' && <AdminSettingsView />}
      </main>

      {/* Modal Dialogs */}
      <BookingDetailModal
        booking={selectedBooking}
        isOpen={!!selectedBooking}
        isUpdating={isUpdatingStatus}
        onClose={() => setSelectedBooking(null)}
        onStatusChange={onUpdateBookingStatus}
        onDeleteBooking={onDeleteBooking}
      />

      <BookingFormModal
        isOpen={isManualBookingModalOpen}
        selectedDestination={null}
        activeDestinations={destinations.filter((d) => d.is_active)}
        onClose={() => setIsManualBookingModalOpen(false)}
        onSubmitBooking={onCreateBooking}
      />

      {/* Real-time Toast Notifications */}
      {lastNotification && (
        <Toast
          type="notification"
          title="Live Reservation Event"
          message={lastNotification}
          onClose={onClearNotification}
          duration={6000}
        />
      )}
    </div>
  );
};
