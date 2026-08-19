import React, { useState, useMemo } from 'react';
import {
  Compass,
  MapPin,
  Calendar,
  Users,
  ArrowRight,
  Shield,
  Sparkles,
  Search,
  Star,
  CheckCircle2,
  Lock,
  Globe2,
} from 'lucide-react';
import { Destination } from '../../types';
import { formatPrice } from '../../lib/supabase';
import { BookingFormModal } from './BookingFormModal';

interface PublicWebsiteProps {
  activeDestinations: Destination[];
  isLoadingDestinations: boolean;
  onNavigateAdmin: () => void;
  onSubmitBooking: (data: {
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    destination_id: string;
    travel_date: string;
    return_date?: string | null;
    number_of_persons: number;
    notes?: string | null;
  }) => Promise<{ error: string | null; booking_reference: string | null }>;
}

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  activeDestinations,
  isLoadingDestinations,
  onNavigateAdmin,
  onSubmitBooking,
}) => {
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');

  const countries = useMemo(() => {
    const list = Array.from(new Set(activeDestinations.map((d) => d.country)));
    return ['all', ...list];
  }, [activeDestinations]);

  const filteredDestinations = useMemo(() => {
    return activeDestinations.filter((d) => {
      if (selectedCountry !== 'all' && d.country !== selectedCountry) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = d.name.toLowerCase().includes(q);
        const matchCountry = d.country.toLowerCase().includes(q);
        const matchDesc = d.short_description?.toLowerCase().includes(q);
        if (!matchName && !matchCountry && !matchDesc) return false;
      }
      return true;
    });
  }, [activeDestinations, selectedCountry, searchQuery]);

  const handleOpenBooking = (dest?: Destination) => {
    setSelectedDestination(dest || (activeDestinations[0] ?? null));
    setIsBookingModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0b0f17] text-neutral-100 font-sans selection:bg-amber-500 selection:text-black">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-neutral-950/80 backdrop-blur-xl border-b border-neutral-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-md shadow-amber-950/40">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white block">
                SOLIS<span className="text-[#52e396]"> EXPEDITIONS</span>
              </span>
              <span className="text-[10px] tracking-widest uppercase font-mono text-[#8caaa0]">
                Roam Free • Stays & Adventures
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              id="public-hero-book-nav-btn"
              onClick={() => handleOpenBooking()}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-lg shadow-amber-950/40 transition-colors cursor-pointer"
            >
              Book a Journey
            </button>

            <button
              id="public-to-admin-btn"
              onClick={onNavigateAdmin}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 text-xs font-medium transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 overflow-hidden border-b border-neutral-800/60">
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="max-w-5xl mx-auto px-4 text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Private Expeditions & Tailored Luxury</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight max-w-3xl mx-auto leading-tight">
            Curated Journeys to <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200">Extraordinary</span> Destinations
          </h1>

          <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Reserve unforgettable bespoke travel itineraries. Every reservation connects directly to our Supabase operations console for dedicated concierge fulfillment.
          </p>

          {/* Quick Search & Filter Bar */}
          <div className="max-w-2xl mx-auto bg-neutral-900/90 border border-neutral-800 p-2 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col sm:flex-row gap-2 mt-8">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="public-hero-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Santorini, Kyoto, Safari, Alps..."
                className="w-full pl-9 pr-3 py-2.5 bg-neutral-950/80 border border-neutral-800/80 rounded-xl text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="sm:w-44">
              <select
                id="public-country-filter"
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full px-3 py-2.5 bg-neutral-950/80 border border-neutral-800/80 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
              >
                <option value="all">All Countries</option>
                {countries.filter((c) => c !== 'all').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              id="public-hero-find-btn"
              onClick={() => handleOpenBooking()}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer shrink-0 shadow-md shadow-amber-950/40"
            >
              Start Booking
            </button>
          </div>
        </div>
      </section>

      {/* Destinations Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-500 uppercase tracking-wider mb-1">
              <Globe2 className="w-4 h-4" />
              <span>Available Expeditions</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Featured Luxury Itineraries
            </h2>
          </div>
          <span className="text-xs text-neutral-400 font-mono">
            {filteredDestinations.length} active itinerary option{filteredDestinations.length === 1 ? '' : 's'}
          </span>
        </div>

        {isLoadingDestinations ? (
          <div className="p-16 text-center text-neutral-400 space-y-3">
            <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs">Loading destinations catalog...</p>
          </div>
        ) : filteredDestinations.length === 0 ? (
          <div className="p-16 text-center bg-neutral-900/40 rounded-2xl border border-neutral-800 text-neutral-400 space-y-2">
            <MapPin className="w-8 h-8 text-neutral-600 mx-auto" />
            <h3 className="text-base font-semibold text-neutral-300">No destinations match your search</h3>
            <p className="text-xs text-neutral-500">Try changing your search keywords or country filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDestinations.map((dest) => (
              <div
                key={dest.id}
                id={`destination-card-${dest.slug}`}
                className="group bg-neutral-900/80 border border-neutral-800 hover:border-amber-500/40 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col backdrop-blur-sm"
              >
                {/* Destination Image */}
                <div className="relative h-56 w-full overflow-hidden bg-neutral-950">
                  {dest.image_url ? (
                    <img
                      src={dest.image_url}
                      alt={dest.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-neutral-900 text-neutral-600">
                      <Compass className="w-12 h-12" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-black/30" />

                  {/* Country Badge */}
                  <div className="absolute top-3.5 left-3.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                      <MapPin className="w-3 h-3 text-amber-400" />
                      {dest.country}
                    </span>
                  </div>

                  {/* Price Tag */}
                  <div className="absolute bottom-3.5 right-3.5 text-right">
                    <span className="text-[10px] text-neutral-300 block uppercase">Starting from</span>
                    <span className="text-lg font-bold font-mono text-amber-400">
                      {formatPrice(dest.base_price, dest.currency)}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">
                      {dest.name}
                    </h3>
                    <p className="text-xs text-neutral-400 leading-relaxed line-clamp-3">
                      {dest.short_description || 'Experience extraordinary luxury travel with customized private tours and deluxe accommodations.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      Signature Luxury
                    </span>

                    <button
                      id={`book-card-btn-${dest.slug}`}
                      type="button"
                      onClick={() => handleOpenBooking(dest)}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-amber-950/30"
                    >
                      <span>Request Booking</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Trust & Operations Info */}
      <section className="border-t border-neutral-800/80 bg-neutral-950/60 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-neutral-400">
            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/60">
              <Shield className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-white text-sm mb-1">Direct Supabase Integration</h4>
                <p>Every booking submission triggers a direct record creation in Supabase with RLS protection.</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/60">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-white text-sm mb-1">Instant Realtime Visibility</h4>
                <p>Authorized admins immediately see new reservations in the operations dashboard.</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/60">
              <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-white text-sm mb-1">Restricted Admin Portal</h4>
                <p>Only validated accounts in public.admin_users have access to manage bookings.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-800 bg-neutral-950 py-8 text-center text-xs text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#52e396]" />
            <span className="font-bold text-white">SOLIS EXPEDITIONS</span>
            <span className="text-neutral-500">— Roam Free • Stays & Adventures</span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={() => handleOpenBooking()}
              className="hover:text-amber-400 transition-colors cursor-pointer"
            >
              Book Journey
            </button>
            <button
              id="footer-admin-link"
              onClick={onNavigateAdmin}
              className="text-amber-400 hover:text-amber-300 font-medium transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Dashboard</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Booking Form Modal */}
      <BookingFormModal
        isOpen={isBookingModalOpen}
        selectedDestination={selectedDestination}
        activeDestinations={activeDestinations}
        onClose={() => setIsBookingModalOpen(false)}
        onSubmitBooking={onSubmitBooking}
      />
    </div>
  );
};
