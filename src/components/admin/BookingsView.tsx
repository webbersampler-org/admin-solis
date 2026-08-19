import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  X,
  Eye,
  Calendar,
  Users,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Inbox,
  AlertCircle,
  Phone,
  Mail,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  AlertTriangle,
} from 'lucide-react';
import { Booking, BookingFilters, BookingStatus, Destination } from '../../types';
import { formatDate, formatDateTime } from '../../lib/supabase';
import { StatusBadge } from '../common/StatusBadge';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface BookingsViewProps {
  bookings: Booking[];
  destinations: Destination[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSelectBooking: (booking: Booking) => void;
  onOpenCreateBooking?: () => void;
  onDeleteBooking?: (bookingId: string) => Promise<{ success: boolean; error: string | null }>;
  onQuickStatusChange?: (bookingId: string, status: BookingStatus) => Promise<{ success: boolean; error: string | null }>;
}

export const BookingsView: React.FC<BookingsViewProps> = ({
  bookings,
  destinations,
  isLoading,
  error,
  onRefresh,
  onSelectBooking,
  onOpenCreateBooking,
  onDeleteBooking,
}) => {
  const [filters, setFilters] = useState<BookingFilters>({
    search: '',
    status: 'all',
    destinationId: 'all',
    startDate: '',
    endDate: '',
    onlyPending: false,
  });

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Single delete state
  const [bookingToDelete, setBookingToDelete] = useState<Booking | null>(null);
  const [isDeletingSingle, setIsDeletingSingle] = useState<boolean>(false);

  // Multi-selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBatchDeleteConfirm, setShowBatchDeleteConfirm] = useState<boolean>(false);
  const [isDeletingBatch, setIsDeletingBatch] = useState<boolean>(false);

  // Feedback banner state
  const [feedback, setFeedback] = useState<{ message: string; isError: boolean } | null>(null);

  // Filter logic
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      // Pending quick filter
      if (filters.onlyPending && b.status !== 'pending') {
        return false;
      }

      // Status filter
      if (filters.status !== 'all' && b.status !== filters.status) {
        return false;
      }

      // Destination filter
      if (filters.destinationId !== 'all' && b.destination_id !== filters.destinationId) {
        return false;
      }

      // Date range filter (departure date)
      if (filters.startDate && b.travel_date < filters.startDate) {
        return false;
      }
      if (filters.endDate && b.travel_date > filters.endDate) {
        return false;
      }

      // Search query
      if (filters.search.trim()) {
        const query = filters.search.toLowerCase().trim();
        const refMatch = b.booking_reference?.toLowerCase().includes(query);
        const nameMatch = b.customer_name?.toLowerCase().includes(query);
        const emailMatch = b.customer_email?.toLowerCase().includes(query);
        const phoneMatch = b.customer_phone?.toLowerCase().includes(query);
        const destMatch = b.destinations?.name?.toLowerCase().includes(query);

        if (!refMatch && !nameMatch && !emailMatch && !phoneMatch && !destMatch) {
          return false;
        }
      }

      return true;
    });
  }, [bookings, filters]);

  // Pagination logic
  const totalPages = Math.ceil(filteredBookings.length / pageSize) || 1;
  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredBookings.slice(start, start + pageSize);
  }, [filteredBookings, currentPage, pageSize]);

  const hasActiveFilters =
    filters.search !== '' ||
    filters.status !== 'all' ||
    filters.destinationId !== 'all' ||
    filters.startDate !== '' ||
    filters.endDate !== '' ||
    filters.onlyPending;

  const resetFilters = () => {
    setFilters({
      search: '',
      status: 'all',
      destinationId: 'all',
      startDate: '',
      endDate: '',
      onlyPending: false,
    });
    setCurrentPage(1);
  };

  // Toggle single selection
  const toggleSelectOne = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Select/Deselect all on current page
  const toggleSelectAllPage = () => {
    const pageIds = paginatedBookings.map((b) => b.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  // Handle single deletion
  const handleConfirmSingleDelete = async () => {
    if (!bookingToDelete || !onDeleteBooking) return;
    try {
      setIsDeletingSingle(true);
      const res = await onDeleteBooking(bookingToDelete.id);
      if (res.success) {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(bookingToDelete.id);
          return next;
        });
        setFeedback({
          message: `Reservation ${bookingToDelete.booking_reference} has been deleted.`,
          isError: false,
        });
        setBookingToDelete(null);
        setTimeout(() => setFeedback(null), 4000);
      } else {
        setFeedback({
          message: res.error || 'Failed to delete reservation.',
          isError: true,
        });
        setBookingToDelete(null);
      }
    } catch (err: unknown) {
      setFeedback({
        message: err instanceof Error ? err.message : 'Error deleting reservation',
        isError: true,
      });
      setBookingToDelete(null);
    } finally {
      setIsDeletingSingle(false);
    }
  };

  // Handle batch deletion
  const handleConfirmBatchDelete = async () => {
    if (!onDeleteBooking || selectedIds.size === 0) return;
    try {
      setIsDeletingBatch(true);
      const idsToDelete = Array.from(selectedIds);
      let successCount = 0;
      let failureCount = 0;

      for (const id of idsToDelete) {
        const res = await onDeleteBooking(id);
        if (res.success) successCount++;
        else failureCount++;
      }

      setSelectedIds(new Set());
      setShowBatchDeleteConfirm(false);

      if (failureCount === 0) {
        setFeedback({
          message: `Successfully deleted ${successCount} reservation request${successCount === 1 ? '' : 's'}.`,
          isError: false,
        });
      } else {
        setFeedback({
          message: `Deleted ${successCount} reservations, but failed to delete ${failureCount}.`,
          isError: true,
        });
      }
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: unknown) {
      setFeedback({
        message: err instanceof Error ? err.message : 'Batch deletion error',
        isError: true,
      });
      setShowBatchDeleteConfirm(false);
    } finally {
      setIsDeletingBatch(false);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredBookings.length === 0) return;

    const headers = [
      'Booking Reference',
      'Customer Name',
      'Customer Email',
      'Customer Phone',
      'Destination',
      'Country',
      'Departure Date',
      'Return Date',
      'Number of Persons',
      'Status',
      'Notes',
      'Created At',
    ];

    const rows = filteredBookings.map((b) => [
      `"${b.booking_reference}"`,
      `"${b.customer_name.replace(/"/g, '""')}"`,
      `"${b.customer_email.replace(/"/g, '""')}"`,
      `"${(b.customer_phone || '').replace(/"/g, '""')}"`,
      `"${(b.destinations?.name || '').replace(/"/g, '""')}"`,
      `"${(b.destinations?.country || '').replace(/"/g, '""')}"`,
      `"${b.travel_date}"`,
      `"${b.return_date || ''}"`,
      b.number_of_persons,
      `"${b.status}"`,
      `"${(b.notes || '').replace(/"/g, '""')}"`,
      `"${b.created_at}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `solis-bookings-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAllPageSelected =
    paginatedBookings.length > 0 &&
    paginatedBookings.every((b) => selectedIds.has(b.id));

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-[#143830]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Reservation Requests
          </h1>
          <p className="text-xs text-[#8caaa0] mt-1">
            Review, inspect, lifecycle-manage, and delete customer expedition bookings in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {selectedIds.size > 0 && onDeleteBooking && (
            <button
              id="bookings-batch-delete-btn"
              onClick={() => setShowBatchDeleteConfirm(true)}
              className="px-3.5 py-2 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Delete Selected ({selectedIds.size})</span>
            </button>
          )}

          {onOpenCreateBooking && (
            <button
              id="bookings-manual-create-btn"
              onClick={onOpenCreateBooking}
              className="px-4 py-2 rounded-full bg-[#52e396] hover:bg-[#43d487] text-[#0a1c18] text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-[#52e396]/20"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Reservation</span>
            </button>
          )}

          <button
            id="bookings-export-csv-btn"
            onClick={handleExportCSV}
            disabled={filteredBookings.length === 0}
            className="px-3.5 py-2 rounded-full bg-[#0a1c18] hover:bg-[#12322b] text-[#9ab3aa] hover:text-white border border-[#1d4a40] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            id="bookings-refresh-btn"
            onClick={onRefresh}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-full bg-[#0a1c18] hover:bg-[#12322b] text-[#9ab3aa] hover:text-white border border-[#1d4a40] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#52e396]' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2.5 transition-all ${
            feedback.isError
              ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
              : 'bg-[#52e396]/10 border border-[#52e396]/30 text-[#52e396]'
          }`}
        >
          {feedback.isError ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckSquare className="w-4 h-4 text-[#52e396] shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Global Error Banner */}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters Control Panel */}
      <div className="bg-[#0d241f] border border-[#184138] rounded-3xl p-5 space-y-4 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          {/* Search bar */}
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-[#5c7a70] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="bookings-search-input"
              type="text"
              value={filters.search}
              onChange={(e) => {
                setFilters({ ...filters, search: e.target.value });
                setCurrentPage(1);
              }}
              placeholder="Search reference, guest name, email, phone..."
              className="w-full pl-9 pr-4 py-2.5 bg-[#061410] border border-[#184138] rounded-full text-white placeholder-[#4e6a61] text-xs focus:outline-none focus:border-[#52e396]"
            />
          </div>

          {/* Status Dropdown */}
          <div className="lg:col-span-3">
            <select
              id="bookings-status-filter"
              value={filters.status}
              onChange={(e) => {
                setFilters({ ...filters, status: e.target.value as BookingStatus | 'all' });
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2.5 bg-[#061410] border border-[#184138] rounded-full text-white text-xs focus:outline-none focus:border-[#52e396]"
            >
              <option value="all">All Booking Statuses</option>
              <option value="pending">Pending Review</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Destination Dropdown */}
          <div className="lg:col-span-3">
            <select
              id="bookings-destination-filter"
              value={filters.destinationId}
              onChange={(e) => {
                setFilters({ ...filters, destinationId: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2.5 bg-[#061410] border border-[#184138] rounded-full text-white text-xs focus:outline-none focus:border-[#52e396]"
            >
              <option value="all">All Destinations</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.country})
                </option>
              ))}
            </select>
          </div>

          {/* Quick Pending Toggle */}
          <div className="lg:col-span-2 flex items-center gap-2">
            <button
              id="bookings-pending-toggle-btn"
              onClick={() => {
                setFilters({ ...filters, onlyPending: !filters.onlyPending });
                setCurrentPage(1);
              }}
              className={`w-full py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border ${
                filters.onlyPending
                  ? 'bg-[#ffb84d] text-[#0a1c18] border-[#ffb84d]'
                  : 'bg-[#061410] text-[#9ab3aa] hover:text-white border-[#184138]'
              }`}
            >
              <span>Pending Only</span>
            </button>
          </div>
        </div>

        {/* Date range row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#184138]/60 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[#8caaa0]">Departure Range:</span>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => {
                setFilters({ ...filters, startDate: e.target.value });
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 bg-[#061410] border border-[#184138] rounded-xl text-white text-xs"
            />
            <span className="text-[#5c7a70]">to</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => {
                setFilters({ ...filters, endDate: e.target.value });
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 bg-[#061410] border border-[#184138] rounded-xl text-white text-xs"
            />
          </div>

          {hasActiveFilters && (
            <button
              id="bookings-reset-filters-btn"
              onClick={resetFilters}
              className="text-[#52e396] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Bookings Table / Results */}
      <div className="bg-[#0d241f] border border-[#184138] rounded-3xl overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-[#184138] flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 text-xs font-bold text-white">
            <span>
              Matching Requests:{' '}
              <span className="text-[#52e396] font-mono">{filteredBookings.length}</span>
            </span>
            {selectedIds.size > 0 && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#12322b] text-[#52e396] border border-[#1d4a40]">
                {selectedIds.size} Selected
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#8caaa0]">
            <span>Show:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-[#061410] border border-[#184138] rounded-lg px-2 py-1 text-white text-xs"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {paginatedBookings.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#8caaa0] space-y-2">
            <Inbox className="w-10 h-10 text-[#5c7a70] mx-auto" />
            <p className="text-sm font-semibold text-white">No reservations found</p>
            <p className="text-[#8caaa0]">Try modifying your search criteria or resetting filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#0a1c18]/80 text-[#8caaa0] uppercase text-[10px] tracking-wider border-b border-[#184138]">
                  <th className="py-3 px-4 w-10 text-center">
                    <button
                      onClick={toggleSelectAllPage}
                      className="text-[#8caaa0] hover:text-[#52e396] cursor-pointer"
                      title={isAllPageSelected ? 'Deselect all' : 'Select all on page'}
                    >
                      {isAllPageSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#52e396]" />
                      ) : (
                        <Square className="w-4 h-4 text-[#5c7a70]" />
                      )}
                    </button>
                  </th>
                  <th className="py-3 px-4 font-bold">Reference</th>
                  <th className="py-3 px-4 font-bold">Customer Contact</th>
                  <th className="py-3 px-4 font-bold">Destination</th>
                  <th className="py-3 px-4 font-bold">Travel Dates</th>
                  <th className="py-3 px-4 font-bold">Guests</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-6 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#184138]/60">
                {paginatedBookings.map((b) => {
                  const isSelected = selectedIds.has(b.id);
                  return (
                    <tr
                      key={b.id}
                      onClick={() => onSelectBooking(b)}
                      className={`transition-colors cursor-pointer group ${
                        isSelected ? 'bg-[#12322b]/80' : 'hover:bg-[#12322b]/50'
                      }`}
                    >
                      <td
                        className="py-4 px-4 text-center"
                        onClick={(e) => toggleSelectOne(b.id, e)}
                      >
                        <button className="cursor-pointer text-[#8caaa0] hover:text-[#52e396]">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-[#52e396]" />
                          ) : (
                            <Square className="w-4 h-4 text-[#5c7a70]" />
                          )}
                        </button>
                      </td>
                      <td className="py-4 px-4 font-mono font-bold text-[#52e396]">
                        {b.booking_reference}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-bold text-white">{b.customer_name}</div>
                        <div className="text-[11px] text-[#8caaa0] flex items-center gap-1.5 mt-0.5">
                          <Mail className="w-3 h-3 text-[#5c7a70]" />
                          <span>{b.customer_email}</span>
                        </div>
                        {b.customer_phone && (
                          <div className="text-[11px] text-[#8caaa0] flex items-center gap-1.5 mt-0.5">
                            <Phone className="w-3 h-3 text-[#5c7a70]" />
                            <span>{b.customer_phone}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-white">
                          {b.destinations?.name || 'Custom Booking'}
                        </div>
                        <div className="text-[11px] text-[#8caaa0]">
                          {b.destinations?.country || ''}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono text-[#c8ded6]">
                        <div>{formatDate(b.travel_date)}</div>
                        {b.return_date && (
                          <div className="text-[11px] text-[#8caaa0]">
                            to {formatDate(b.return_date)}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-bold text-white px-2.5 py-1 rounded-full bg-[#061410] border border-[#184138] font-mono">
                          {b.number_of_persons}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={b.status} size="sm" />
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            id={`inspect-booking-btn-${b.booking_reference}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectBooking(b);
                            }}
                            className="px-3 py-1.5 rounded-full bg-[#12322b] hover:bg-[#52e396] hover:text-[#0a1c18] text-[#52e396] font-bold text-xs transition-colors cursor-pointer border border-[#1d4a40]"
                          >
                            Details
                          </button>

                          {onDeleteBooking && (
                            <button
                              id={`delete-booking-btn-${b.booking_reference}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setBookingToDelete(b);
                              }}
                              className="p-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/30 transition-colors cursor-pointer"
                              title="Delete this reservation request"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination footer */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-[#184138] flex items-center justify-between text-xs text-[#8caaa0]">
            <div>
              Page <span className="font-bold text-white">{currentPage}</span> of{' '}
              <span className="font-bold text-white">{totalPages}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-xl bg-[#061410] border border-[#184138] text-[#9ab3aa] hover:text-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-xl bg-[#061410] border border-[#184138] text-[#9ab3aa] hover:text-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Single Delete Modal */}
      {bookingToDelete && (
        <ConfirmDialog
          isOpen={!!bookingToDelete}
          title="Delete Reservation Request?"
          message={`Are you sure you want to permanently delete reservation ${bookingToDelete.booking_reference} for guest "${bookingToDelete.customer_name}"? This record will be permanently deleted from Supabase.`}
          confirmLabel="Yes, Delete Reservation"
          cancelLabel="Keep Request"
          isDangerous={true}
          isLoading={isDeletingSingle}
          onConfirm={handleConfirmSingleDelete}
          onCancel={() => setBookingToDelete(null)}
        />
      )}

      {/* Confirm Batch Delete Modal */}
      <ConfirmDialog
        isOpen={showBatchDeleteConfirm}
        title={`Delete ${selectedIds.size} Selected Reservations?`}
        message={`Are you sure you want to delete all ${selectedIds.size} selected reservation requests from the database? This action is permanent and cannot be undone.`}
        confirmLabel={`Yes, Delete ${selectedIds.size} Requests`}
        cancelLabel="Cancel"
        isDangerous={true}
        isLoading={isDeletingBatch}
        onConfirm={handleConfirmBatchDelete}
        onCancel={() => setShowBatchDeleteConfirm(false)}
      />
    </div>
  );
};
