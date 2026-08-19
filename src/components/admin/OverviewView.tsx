import React from 'react';
import {
  Calendar,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  CheckSquare,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  Eye,
  MapPin,
  Plus,
  TreePine,
  Sparkles,
  Compass,
} from 'lucide-react';
import { Booking, BookingStats, Destination } from '../../types';
import { formatDate, formatDateTime, formatPrice } from '../../lib/supabase';
import { StatusBadge } from '../common/StatusBadge';

interface OverviewViewProps {
  stats: BookingStats;
  bookings: Booking[];
  destinations: Destination[];
  isLoading: boolean;
  onRefresh: () => void;
  onSelectBooking: (booking: Booking) => void;
  onNavigateTab: (tab: 'overview' | 'bookings' | 'destinations' | 'settings') => void;
  onOpenCreateBooking: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  stats,
  bookings,
  destinations,
  isLoading,
  onRefresh,
  onSelectBooking,
  onNavigateTab,
  onOpenCreateBooking,
}) => {
  const recentBookings = bookings.slice(0, 8);

  // Status distribution percentages
  const pendingPct = stats.total ? Math.round((stats.pending / stats.total) * 100) : 0;
  const confirmedPct = stats.total ? Math.round((stats.confirmed / stats.total) * 100) : 0;
  const completedPct = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const cancelledPct = stats.total ? Math.round((stats.cancelled / stats.total) * 100) : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner Card inspired by image.png layout */}
      <div className="bg-gradient-to-r from-[#0d241f] via-[#102d26] to-[#0d241f] border border-[#1d4a40] rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        {/* Mint graphic ring */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full border-[24px] border-[#52e396]/10 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#12322b] border border-[#1d4a40] text-[#52e396] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Live Operational Snapshot</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Solis Expeditions & Fleet Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-[#9ab3aa] leading-relaxed">
              Monitoring real-time booking inquiries, confirmation pipelines, active itineraries, and verified travel manifests across Supabase.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="overview-refresh-btn"
              onClick={onRefresh}
              disabled={isLoading}
              className="px-4 py-2.5 rounded-full bg-[#0a1c18] hover:bg-[#12322b] text-[#9ab3aa] hover:text-white border border-[#1d4a40] text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#52e396]' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              id="overview-new-booking-btn"
              onClick={onOpenCreateBooking}
              className="px-4 py-2.5 rounded-full bg-[#12322b] hover:bg-[#184138] text-[#52e396] border border-[#1d4a40] text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Reservation</span>
            </button>

            <button
              id="overview-view-all-bookings-btn"
              onClick={() => onNavigateTab('bookings')}
              className="px-5 py-2.5 rounded-full bg-[#52e396] hover:bg-[#43d487] text-[#0a1c18] text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#52e396]/20 group"
            >
              <span>Manage Bookings</span>
              <div className="w-5 h-5 rounded-full bg-[#0a1c18] text-[#52e396] flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="w-3 h-3" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 6 Key Performance Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Total Bookings */}
        <div
          id="stat-card-total"
          className="bg-[#0d241f] border border-[#184138] rounded-2xl p-4.5 relative overflow-hidden transition-all hover:border-[#1d4a40]"
        >
          <div className="flex items-center justify-between text-[#8caaa0] mb-2">
            <span className="text-[11px] uppercase tracking-wider font-bold">Total Bookings</span>
            <TrendingUp className="w-4 h-4 text-[#52e396]" />
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {isLoading ? <span className="animate-pulse">--</span> : stats.total}
          </div>
          <p className="text-[10px] text-[#7ea095] mt-1">All time records</p>
        </div>

        {/* Pending Bookings */}
        <div
          id="stat-card-pending"
          className="bg-[#0d241f] border border-[#ffb84d]/30 rounded-2xl p-4.5 relative overflow-hidden transition-all hover:border-[#ffb84d]/50"
        >
          <div className="flex items-center justify-between text-[#ffc066] mb-2">
            <span className="text-[11px] uppercase tracking-wider font-bold">Pending</span>
            <Clock className="w-4 h-4 text-[#ffb84d]" />
          </div>
          <div className="text-2xl font-black text-[#ffb84d] tracking-tight">
            {isLoading ? <span className="animate-pulse">--</span> : stats.pending}
          </div>
          <p className="text-[10px] text-[#ffb84d]/70 mt-1">Awaiting review</p>
        </div>

        {/* Confirmed Bookings */}
        <div
          id="stat-card-confirmed"
          className="bg-[#0d241f] border border-[#52e396]/40 rounded-2xl p-4.5 relative overflow-hidden transition-all hover:border-[#52e396]"
        >
          <div className="flex items-center justify-between text-[#52e396] mb-2">
            <span className="text-[11px] uppercase tracking-wider font-bold">Confirmed</span>
            <CheckCircle2 className="w-4 h-4 text-[#52e396]" />
          </div>
          <div className="text-2xl font-black text-[#52e396] tracking-tight">
            {isLoading ? <span className="animate-pulse">--</span> : stats.confirmed}
          </div>
          <p className="text-[10px] text-[#52e396]/70 mt-1">Ready for departure</p>
        </div>

        {/* Completed Trips */}
        <div
          id="stat-card-completed"
          className="bg-[#0d241f] border border-[#38bdf8]/30 rounded-2xl p-4.5 relative overflow-hidden transition-all hover:border-[#38bdf8]/50"
        >
          <div className="flex items-center justify-between text-[#38bdf8] mb-2">
            <span className="text-[11px] uppercase tracking-wider font-bold">Completed</span>
            <CheckSquare className="w-4 h-4 text-[#38bdf8]" />
          </div>
          <div className="text-2xl font-black text-[#38bdf8] tracking-tight">
            {isLoading ? <span className="animate-pulse">--</span> : stats.completed}
          </div>
          <p className="text-[10px] text-[#38bdf8]/70 mt-1">Fulfilled journeys</p>
        </div>

        {/* Cancelled Bookings */}
        <div
          id="stat-card-cancelled"
          className="bg-[#0d241f] border border-rose-500/20 rounded-2xl p-4.5 relative overflow-hidden transition-all hover:border-rose-500/40"
        >
          <div className="flex items-center justify-between text-rose-400 mb-2">
            <span className="text-[11px] uppercase tracking-wider font-bold">Cancelled</span>
            <XCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-300 tracking-tight">
            {isLoading ? <span className="animate-pulse">--</span> : stats.cancelled}
          </div>
          <p className="text-[10px] text-rose-400/70 mt-1">Voided or declined</p>
        </div>

        {/* Total Guests Manifest */}
        <div
          id="stat-card-passengers"
          className="bg-[#0d241f] border border-[#184138] rounded-2xl p-4.5 relative overflow-hidden transition-all hover:border-[#1d4a40]"
        >
          <div className="flex items-center justify-between text-[#8caaa0] mb-2">
            <span className="text-[11px] uppercase tracking-wider font-bold">Passengers</span>
            <Users className="w-4 h-4 text-[#52e396]" />
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {isLoading ? <span className="animate-pulse">--</span> : stats.total_passengers}
          </div>
          <p className="text-[10px] text-[#7ea095] mt-1">Total guest manifest</p>
        </div>
      </div>

      {/* Mid Section: Bento Grid (Pipeline distribution + Quick Destinations) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pipeline Distribution Card */}
        <div className="lg:col-span-5 bg-[#0d241f] border border-[#184138] rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Reservation Pipeline
              </h2>
              <p className="text-xs text-[#8caaa0]">Active breakdown across lifecycle</p>
            </div>
            <div className="px-2.5 py-1 rounded-full bg-[#12322b] border border-[#1d4a40] text-[11px] font-mono text-[#52e396]">
              {stats.total} Total
            </div>
          </div>

          {/* Stacked Progress Bar */}
          <div className="space-y-2">
            <div className="w-full h-3.5 bg-[#061410] rounded-full overflow-hidden flex border border-[#184138]">
              {pendingPct > 0 && (
                <div
                  style={{ width: `${pendingPct}%` }}
                  className="bg-[#ffb84d] transition-all duration-500"
                  title={`Pending: ${pendingPct}%`}
                />
              )}
              {confirmedPct > 0 && (
                <div
                  style={{ width: `${confirmedPct}%` }}
                  className="bg-[#52e396] transition-all duration-500"
                  title={`Confirmed: ${confirmedPct}%`}
                />
              )}
              {completedPct > 0 && (
                <div
                  style={{ width: `${completedPct}%` }}
                  className="bg-[#38bdf8] transition-all duration-500"
                  title={`Completed: ${completedPct}%`}
                />
              )}
              {cancelledPct > 0 && (
                <div
                  style={{ width: `${cancelledPct}%` }}
                  className="bg-[#fb7185] transition-all duration-500"
                  title={`Cancelled: ${cancelledPct}%`}
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#061410] border border-[#184138]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ffb84d]" />
                  <span className="text-xs font-semibold text-[#c8ded6]">Pending</span>
                </div>
                <span className="text-xs font-mono font-bold text-[#ffb84d]">
                  {stats.pending} ({pendingPct}%)
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#061410] border border-[#184138]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#52e396]" />
                  <span className="text-xs font-semibold text-[#c8ded6]">Confirmed</span>
                </div>
                <span className="text-xs font-mono font-bold text-[#52e396]">
                  {stats.confirmed} ({confirmedPct}%)
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#061410] border border-[#184138]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" />
                  <span className="text-xs font-semibold text-[#c8ded6]">Completed</span>
                </div>
                <span className="text-xs font-mono font-bold text-[#38bdf8]">
                  {stats.completed} ({completedPct}%)
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#061410] border border-[#184138]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#fb7185]" />
                  <span className="text-xs font-semibold text-[#c8ded6]">Cancelled</span>
                </div>
                <span className="text-xs font-mono font-bold text-rose-400">
                  {stats.cancelled} ({cancelledPct}%)
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#184138]">
            <div className="flex items-center justify-between text-xs text-[#8caaa0]">
              <span>Active catalog destinations:</span>
              <span className="font-bold text-[#52e396]">{destinations.length}</span>
            </div>
          </div>
        </div>

        {/* Featured Catalog & Quick Actions (Inspired by bottom cards of image.png) */}
        <div className="lg:col-span-7 bg-[#0d241f] border border-[#184138] rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Active Itineraries & RV Expeditions
              </h2>
              <p className="text-xs text-[#8caaa0]">Live offerings available for booking</p>
            </div>
            <button
              onClick={() => onNavigateTab('destinations')}
              className="text-xs font-bold text-[#52e396] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Manage Catalog</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mini Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {destinations.slice(0, 2).map((dest) => (
              <div
                key={dest.id}
                className="bg-[#061410] border border-[#184138] rounded-2xl p-3 flex gap-3 items-center group hover:border-[#52e396]/50 transition-colors"
              >
                {dest.image_url ? (
                  <img
                    src={dest.image_url}
                    alt={dest.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[#12322b] flex items-center justify-center text-[#52e396] shrink-0">
                    <TreePine className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] text-[#52e396] font-mono">
                    <MapPin className="w-3 h-3" />
                    <span>{dest.country}</span>
                  </div>
                  <h3 className="text-xs font-bold text-white truncate">{dest.name}</h3>
                  <div className="text-xs font-black text-[#52e396] mt-1">
                    {formatPrice(dest.base_price, dest.currency)}
                    <span className="text-[10px] font-normal text-[#8caaa0]"> / guest</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Banner Action */}
          <div className="p-3.5 rounded-2xl bg-[#12322b]/60 border border-[#1d4a40] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#52e396]/20 text-[#52e396] flex items-center justify-center font-bold">
                ✓
              </div>
              <span className="text-neutral-200">
                Supabase realtime synchronization is active for all incoming customer requests.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reservations Table Section */}
      <div className="bg-[#0d241f] border border-[#184138] rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Recent Reservation Requests
            </h2>
            <p className="text-xs text-[#8caaa0]">
              Showing the latest customer booking inquiries and status
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('bookings')}
            className="text-xs font-bold text-[#52e396] hover:underline inline-flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>View all ({bookings.length})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentBookings.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#8caaa0] bg-[#061410] rounded-2xl border border-[#184138]">
            <Calendar className="w-8 h-8 text-[#5c7a70] mx-auto mb-2" />
            <p>No customer reservations recorded yet.</p>
            <button
              onClick={onOpenCreateBooking}
              className="mt-3 px-4 py-2 rounded-full bg-[#52e396] text-[#0a1c18] font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Test Reservation</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#184138] text-[11px] uppercase tracking-wider text-[#8caaa0]">
                  <th className="pb-3 font-semibold">Reference</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Destination</th>
                  <th className="pb-3 font-semibold">Travel Date</th>
                  <th className="pb-3 font-semibold">Guests</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#184138]/60">
                {recentBookings.map((b) => (
                  <tr
                    key={b.id}
                    className="hover:bg-[#12322b]/50 transition-colors group cursor-pointer"
                    onClick={() => onSelectBooking(b)}
                  >
                    <td className="py-3.5 font-mono font-bold text-[#52e396]">
                      {b.booking_reference}
                    </td>
                    <td className="py-3.5">
                      <div className="font-semibold text-white">{b.customer_name}</div>
                      <div className="text-[11px] text-[#8caaa0] truncate max-w-[160px]">
                        {b.customer_email}
                      </div>
                    </td>
                    <td className="py-3.5 text-neutral-200">
                      <div className="font-medium">{b.destinations?.name || 'Custom Itinerary'}</div>
                      <div className="text-[11px] text-[#8caaa0]">{b.destinations?.country || ''}</div>
                    </td>
                    <td className="py-3.5 text-[#c8ded6] font-mono">
                      {formatDate(b.travel_date)}
                    </td>
                    <td className="py-3.5 text-white font-bold">
                      {b.number_of_persons}
                    </td>
                    <td className="py-3.5">
                      <StatusBadge status={b.status} size="sm" />
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectBooking(b);
                        }}
                        className="p-1.5 rounded-full text-[#9ab3aa] hover:text-white hover:bg-[#184138] transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
