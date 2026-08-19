import React, { useState } from 'react';
import {
  X,
  Calendar,
  Users,
  MapPin,
  Mail,
  Phone,
  Clock,
  FileText,
  CheckCircle2,
  XCircle,
  CheckSquare,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { Booking, BookingStatus } from '../../types';
import { formatDate, formatDateTime } from '../../lib/supabase';
import { StatusBadge } from '../common/StatusBadge';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface BookingDetailModalProps {
  booking: Booking | null;
  isOpen: boolean;
  isUpdating: boolean;
  onClose: () => void;
  onStatusChange: (bookingId: string, status: BookingStatus) => Promise<{ success: boolean; error: string | null }>;
  onDeleteBooking?: (bookingId: string) => Promise<{ success: boolean; error: string | null }>;
}

export const BookingDetailModal: React.FC<BookingDetailModalProps> = ({
  booking,
  isOpen,
  isUpdating,
  onClose,
  onStatusChange,
  onDeleteBooking,
}) => {
  const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !booking) return null;

  const handleStatusClick = async (newStatus: BookingStatus) => {
    if (newStatus === booking.status || isUpdating || isDeleting) return;

    if (newStatus === 'cancelled') {
      setShowCancelConfirm(true);
      return;
    }

    setErrorMsg(null);
    const result = await onStatusChange(booking.id, newStatus);
    if (!result.success) {
      setErrorMsg(result.error);
    }
  };

  const handleConfirmCancel = async () => {
    setErrorMsg(null);
    const result = await onStatusChange(booking.id, 'cancelled');
    setShowCancelConfirm(false);
    if (!result.success) {
      setErrorMsg(result.error);
    }
  };

  const handleConfirmDelete = async () => {
    if (!onDeleteBooking) return;
    try {
      setIsDeleting(true);
      setErrorMsg(null);
      const result = await onDeleteBooking(booking.id);
      if (result.success) {
        setShowDeleteConfirm(false);
        onClose();
      } else {
        setErrorMsg(result.error || 'Failed to delete reservation request.');
        setShowDeleteConfirm(false);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error deleting reservation');
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div
        id="booking-detail-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
      >
        <div
          id="booking-detail-modal-container"
          className="relative w-full max-w-2xl bg-[#0d241f] border border-[#184138] rounded-3xl shadow-2xl overflow-hidden my-8 text-[#f1f5f3]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#184138] bg-[#0a1c18]/90">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono uppercase tracking-wider text-[#52e396] bg-[#52e396]/10 px-3 py-1 rounded-full border border-[#52e396]/30 font-bold">
                  {booking.booking_reference}
                </span>
                <StatusBadge status={booking.status} size="md" />
              </div>
              <h2 id="booking-modal-title" className="text-xl font-bold text-white mt-2">
                Booking Request Details
              </h2>
            </div>
            <button
              id="booking-detail-close-btn"
              onClick={onClose}
              className="p-2 rounded-full text-[#8caaa0] hover:text-white hover:bg-[#12322b] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {errorMsg && (
            <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            {/* Status Change Toolbar */}
            <div className="p-4 bg-[#061410] rounded-2xl border border-[#184138] space-y-2.5">
              <span className="text-[11px] font-bold text-[#8caaa0] uppercase tracking-wider block">
                Update Lifecycle Status
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => handleStatusClick('pending')}
                  disabled={isUpdating || isDeleting || booking.status === 'pending'}
                  className={`py-2 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    booking.status === 'pending'
                      ? 'bg-[#ffb84d] text-[#0a1c18] border-[#ffb84d] font-black'
                      : 'bg-[#0d241f] text-[#ffc066] border-[#ffb84d]/30 hover:bg-[#ffb84d]/10'
                  } disabled:opacity-50`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pending</span>
                </button>

                <button
                  onClick={() => handleStatusClick('confirmed')}
                  disabled={isUpdating || isDeleting || booking.status === 'confirmed'}
                  className={`py-2 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    booking.status === 'confirmed'
                      ? 'bg-[#52e396] text-[#0a1c18] border-[#52e396] font-black'
                      : 'bg-[#0d241f] text-[#52e396] border-[#52e396]/30 hover:bg-[#52e396]/10'
                  } disabled:opacity-50`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirm</span>
                </button>

                <button
                  onClick={() => handleStatusClick('completed')}
                  disabled={isUpdating || isDeleting || booking.status === 'completed'}
                  className={`py-2 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    booking.status === 'completed'
                      ? 'bg-[#38bdf8] text-[#0a1c18] border-[#38bdf8] font-black'
                      : 'bg-[#0d241f] text-[#38bdf8] border-[#38bdf8]/30 hover:bg-[#38bdf8]/10'
                  } disabled:opacity-50`}
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Complete</span>
                </button>

                <button
                  onClick={() => handleStatusClick('cancelled')}
                  disabled={isUpdating || isDeleting || booking.status === 'cancelled'}
                  className={`py-2 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    booking.status === 'cancelled'
                      ? 'bg-rose-600 text-white border-rose-600 font-black'
                      : 'bg-[#0d241f] text-rose-300 border-rose-500/30 hover:bg-rose-500/10'
                  } disabled:opacity-50`}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>

            {/* Guest & Contact Info */}
            <div className="bg-[#061410] rounded-2xl border border-[#184138] p-4 space-y-3">
              <span className="text-[11px] font-bold text-[#8caaa0] uppercase tracking-wider block">
                Primary Passenger Information
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#5c7a70] block">Guest Full Name</span>
                  <span className="text-sm font-bold text-white mt-0.5 block">
                    {booking.customer_name}
                  </span>
                </div>
                <div>
                  <span className="text-[#5c7a70] block">Party Size</span>
                  <span className="text-sm font-bold text-[#52e396] mt-0.5 block font-mono">
                    {booking.number_of_persons} {booking.number_of_persons === 1 ? 'Guest' : 'Guests'}
                  </span>
                </div>
                <div>
                  <span className="text-[#5c7a70] block">Email Address</span>
                  <div className="flex items-center gap-1.5 text-white mt-0.5">
                    <Mail className="w-3.5 h-3.5 text-[#52e396]" />
                    <a
                      href={`mailto:${booking.customer_email}`}
                      className="hover:text-[#52e396] hover:underline"
                    >
                      {booking.customer_email}
                    </a>
                  </div>
                </div>
                <div>
                  <span className="text-[#5c7a70] block">Contact Telephone</span>
                  <div className="flex items-center gap-1.5 text-white mt-0.5 font-mono">
                    <Phone className="w-3.5 h-3.5 text-[#52e396]" />
                    {booking.customer_phone ? (
                      <a
                        href={`tel:${booking.customer_phone}`}
                        className="hover:text-[#52e396] hover:underline"
                      >
                        {booking.customer_phone}
                      </a>
                    ) : (
                      <span className="text-[#5c7a70]">Not provided</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Expedition / Destination Info */}
            <div className="bg-[#061410] rounded-2xl border border-[#184138] p-4 space-y-3">
              <span className="text-[11px] font-bold text-[#8caaa0] uppercase tracking-wider block">
                Expedition & Travel Schedule
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#5c7a70] block">Itinerary / Destination</span>
                  <div className="flex items-center gap-1.5 text-white mt-0.5 font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-[#52e396]" />
                    <span>{booking.destinations?.name || 'Custom Expedition'}</span>
                  </div>
                </div>
                <div>
                  <span className="text-[#5c7a70] block">Country Region</span>
                  <span className="text-white mt-0.5 block font-medium">
                    {booking.destinations?.country || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-[#5c7a70] block">Departure Date</span>
                  <div className="flex items-center gap-1.5 text-white mt-0.5 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-[#52e396]" />
                    <span>{formatDate(booking.travel_date)}</span>
                  </div>
                </div>
                <div>
                  <span className="text-[#5c7a70] block">Return Date</span>
                  <div className="flex items-center gap-1.5 text-white mt-0.5 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-[#5c7a70]" />
                    <span>
                      {booking.return_date ? formatDate(booking.return_date) : 'Open return'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Special Notes & Requests */}
            {booking.notes && (
              <div className="bg-[#061410] rounded-2xl border border-[#184138] p-4 space-y-2">
                <span className="text-[11px] font-bold text-[#8caaa0] uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#52e396]" />
                  Guest Notes & Preferences
                </span>
                <p className="text-xs text-[#c8ded6] leading-relaxed bg-[#0d241f] p-3 rounded-xl border border-[#184138]">
                  {booking.notes}
                </p>
              </div>
            )}

            {/* Metadata Timestamps */}
            <div className="text-[11px] text-[#7ea095] flex items-center justify-between pt-2 border-t border-[#184138]">
              <span>Created: {formatDateTime(booking.created_at)}</span>
              <span>Updated: {formatDateTime(booking.updated_at)}</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 border-t border-[#184138] bg-[#0a1c18]/90 flex flex-wrap items-center justify-between gap-3">
            {onDeleteBooking && (
              <button
                id="booking-detail-delete-btn"
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isUpdating || isDeleting}
                className="px-4 py-2 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                <span>Delete Reservation</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="ml-auto px-5 py-2.5 rounded-full bg-[#12322b] hover:bg-[#184138] text-white text-xs font-bold transition-colors cursor-pointer border border-[#1d4a40]"
            >
              Close Details
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showCancelConfirm}
        title="Cancel This Reservation?"
        message={`Are you sure you want to mark reference ${booking.booking_reference} for ${booking.customer_name} as cancelled?`}
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Reservation"
        isDangerous={true}
        isLoading={isUpdating}
        onConfirm={handleConfirmCancel}
        onCancel={() => setShowCancelConfirm(false)}
      />

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Reservation Permanently?"
        message={`This will permanently remove reservation ${booking.booking_reference} (${booking.customer_name}) from the Supabase database. This action cannot be undone.`}
        confirmLabel="Yes, Delete Permanently"
        cancelLabel="Keep Request"
        isDangerous={true}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </>
  );
};
