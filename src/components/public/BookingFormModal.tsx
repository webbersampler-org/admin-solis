import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Users,
  MapPin,
  Mail,
  Phone,
  User,
  FileText,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Send,
  Compass,
  Sparkles,
} from 'lucide-react';
import { Destination } from '../../types';
import { formatDate, formatPrice } from '../../lib/supabase';

interface BookingFormModalProps {
  isOpen: boolean;
  selectedDestination: Destination | null;
  activeDestinations: Destination[];
  onClose: () => void;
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

export const BookingFormModal: React.FC<BookingFormModalProps> = ({
  isOpen,
  selectedDestination,
  activeDestinations,
  onClose,
  onSubmitBooking,
}) => {
  const [destinationId, setDestinationId] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [travelDate, setTravelDate] = useState<string>('');
  const [returnDate, setReturnDate] = useState<string>('');
  const [numberOfPersons, setNumberOfPersons] = useState<number>(2);
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState<boolean>(false);

  // Set initial destination when opened
  useEffect(() => {
    if (selectedDestination) {
      setDestinationId(selectedDestination.id);
    } else if (activeDestinations.length > 0 && !destinationId) {
      setDestinationId(activeDestinations[0].id);
    }
  }, [selectedDestination, activeDestinations, destinationId]);

  // Set default departure date to 14 days in future
  useEffect(() => {
    if (!travelDate) {
      const defaultDep = new Date();
      defaultDep.setDate(defaultDep.getDate() + 14);
      setTravelDate(defaultDep.toISOString().split('T')[0]);

      const defaultRet = new Date();
      defaultRet.setDate(defaultRet.getDate() + 21);
      setReturnDate(defaultRet.toISOString().split('T')[0]);
    }
  }, [travelDate]);

  if (!isOpen) return null;

  const currentDest = activeDestinations.find((d) => d.id === destinationId) || selectedDestination;
  const totalPrice = currentDest ? (currentDest.base_price || 0) * numberOfPersons : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destinationId) {
      setErrorMsg('Please choose a destination.');
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMsg('Please provide a contact phone number.');
      return;
    }
    if (!travelDate) {
      setErrorMsg('Please choose a departure date.');
      return;
    }
    if (returnDate && returnDate < travelDate) {
      setErrorMsg('Return date cannot be earlier than departure date.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      const result = await onSubmitBooking({
        destination_id: destinationId,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        travel_date: travelDate,
        return_date: returnDate || null,
        number_of_persons: numberOfPersons,
        notes: notes || null,
      });

      if (result.error) {
        setErrorMsg(result.error);
      } else {
        setConfirmedRef(result.booking_reference);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Booking submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyRef = () => {
    if (confirmedRef) {
      navigator.clipboard.writeText(confirmedRef);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  const handleResetAndClose = () => {
    setConfirmedRef(null);
    setCustomerName('');
    setCustomerEmail('');
    setCustomerPhone('');
    setNotes('');
    setErrorMsg(null);
    onClose();
  };

  return (
    <div
      id="booking-form-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-form-title"
    >
      <div
        id="booking-form-modal-container"
        className="relative w-full max-w-2xl bg-[#0d241f] border border-[#184138] rounded-3xl shadow-2xl overflow-hidden my-8 text-[#f1f5f3]"
      >
        {/* If successfully confirmed, show receipt */}
        {confirmedRef ? (
          <div className="p-8 text-center space-y-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-[#52e396]/15 border border-[#52e396]/40 flex items-center justify-center text-[#52e396] mx-auto shadow-lg shadow-[#52e396]/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Reservation Request Created
              </h2>
              <p className="text-xs text-[#8caaa0] max-w-md mx-auto leading-relaxed">
                Reservation for <span className="text-white font-bold">{customerName}</span> has been saved in Supabase and is now visible in the admin pipeline.
              </p>
            </div>

            {/* Reference Number Box */}
            <div className="bg-[#061410] p-5 rounded-2xl border border-[#184138] max-w-md mx-auto space-y-2">
              <span className="text-[11px] uppercase tracking-wider text-[#8caaa0] font-bold block">
                Booking Reference Code
              </span>
              <div className="flex items-center justify-center gap-3">
                <span className="text-2xl font-mono font-bold text-[#52e396] tracking-wider">
                  {confirmedRef}
                </span>
                <button
                  id="copy-booking-ref-btn"
                  onClick={handleCopyRef}
                  className="p-1.5 rounded-lg bg-[#12322b] hover:bg-[#184138] text-[#52e396] transition-colors cursor-pointer"
                  title="Copy Reference"
                  aria-label="Copy booking reference"
                >
                  {copiedRef ? <Check className="w-4 h-4 text-[#52e396]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Trip Details Summary */}
            <div className="bg-[#061410] p-4 rounded-2xl border border-[#184138] text-left text-xs space-y-2 max-w-md mx-auto">
              <div className="flex justify-between border-b border-[#184138] pb-1.5">
                <span className="text-[#8caaa0]">Destination:</span>
                <span className="font-bold text-white">{currentDest?.name} ({currentDest?.country})</span>
              </div>
              <div className="flex justify-between border-b border-[#184138] pb-1.5">
                <span className="text-[#8caaa0]">Departure:</span>
                <span className="font-bold text-white font-mono">{formatDate(travelDate)}</span>
              </div>
              <div className="flex justify-between border-b border-[#184138] pb-1.5">
                <span className="text-[#8caaa0]">Party Size:</span>
                <span className="font-bold text-white">{numberOfPersons} Guests</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8caaa0]">Status:</span>
                <span className="font-bold text-[#ffb84d] font-mono">Pending Review</span>
              </div>
            </div>

            <div className="pt-2 flex justify-center">
              <button
                id="booking-success-done-btn"
                onClick={handleResetAndClose}
                className="px-6 py-3 bg-[#52e396] hover:bg-[#43d487] text-[#0a1c18] text-xs font-black rounded-full transition-colors cursor-pointer shadow-lg shadow-[#52e396]/20"
              >
                Close & Return
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#184138] bg-[#0a1c18]/90">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#52e396]/15 border border-[#52e396]/30 flex items-center justify-center text-[#52e396]">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="booking-form-title" className="text-lg font-bold text-white">
                    Create Travel Reservation
                  </h2>
                  <p className="text-xs text-[#8caaa0]">
                    Direct booking entry with instant Supabase persistence
                  </p>
                </div>
              </div>
              <button
                id="booking-form-close-btn"
                onClick={onClose}
                className="p-2 rounded-full text-[#8caaa0] hover:text-white hover:bg-[#12322b] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Destination Selector */}
              <div className="space-y-1.5">
                <label htmlFor="public-dest-select" className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]">
                  Select Destination *
                </label>
                <div className="relative">
                  <select
                    id="public-dest-select"
                    value={destinationId}
                    onChange={(e) => setDestinationId(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#061410] border border-[#184138] text-white text-xs focus:outline-none focus:border-[#52e396]"
                  >
                    {activeDestinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} — {d.country} ({formatPrice(d.base_price, d.currency)}/guest)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="public-cust-name" className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]">
                    Lead Guest Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#5c7a70] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="public-cust-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full pl-9 pr-3 py-2 bg-[#061410] border border-[#184138] rounded-xl text-white placeholder-[#4e6a61] text-xs focus:outline-none focus:border-[#52e396]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="public-cust-email" className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#5c7a70] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="public-cust-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full pl-9 pr-3 py-2 bg-[#061410] border border-[#184138] rounded-xl text-white placeholder-[#4e6a61] text-xs focus:outline-none focus:border-[#52e396]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="public-cust-phone" className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#5c7a70] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="public-cust-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="w-full pl-9 pr-3 py-2 bg-[#061410] border border-[#184138] rounded-xl text-white placeholder-[#4e6a61] text-xs focus:outline-none focus:border-[#52e396]"
                    />
                  </div>
                </div>
              </div>

              {/* Dates & Travelers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="public-travel-date" className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]">
                    Departure Date *
                  </label>
                  <input
                    id="public-travel-date"
                    type="date"
                    required
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#061410] border border-[#184138] rounded-xl text-white text-xs focus:outline-none focus:border-[#52e396]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="public-return-date" className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]">
                    Return Date (Optional)
                  </label>
                  <input
                    id="public-return-date"
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#061410] border border-[#184138] rounded-xl text-white text-xs focus:outline-none focus:border-[#52e396]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="public-travellers-num" className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]">
                    Party Size (Guests)
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-[#5c7a70] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="public-travellers-num"
                      type="number"
                      min="1"
                      max="20"
                      required
                      value={numberOfPersons}
                      onChange={(e) => setNumberOfPersons(parseInt(e.target.value) || 1)}
                      className="w-full pl-9 pr-3 py-2 bg-[#061410] border border-[#184138] rounded-xl text-white text-xs focus:outline-none focus:border-[#52e396] font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Special Notes */}
              <div className="space-y-1.5">
                <label htmlFor="public-notes-input" className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]">
                  Special Requests / Preferences
                </label>
                <textarea
                  id="public-notes-input"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. VIP handling, airport pickup, dietary preferences..."
                  className="w-full px-3 py-2 bg-[#061410] border border-[#184138] rounded-xl text-white placeholder-[#4e6a61] text-xs focus:outline-none focus:border-[#52e396] resize-none"
                />
              </div>

              {/* Pricing Estimate Card */}
              <div className="p-4 bg-[#061410] rounded-2xl border border-[#184138] flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#8caaa0] block">Estimated Investment</span>
                  <span className="text-[11px] text-[#5c7a70]">
                    {formatPrice(currentDest?.base_price || 0, currentDest?.currency)} × {numberOfPersons} guests
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold font-mono text-[#52e396]">
                    {formatPrice(totalPrice, currentDest?.currency)}
                  </span>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#184138]">
                <button
                  id="public-modal-cancel-btn"
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 text-xs font-bold rounded-full text-[#8caaa0] hover:text-white bg-[#12322b] hover:bg-[#184138] transition-colors cursor-pointer border border-[#1d4a40]"
                >
                  Cancel
                </button>
                <button
                  id="public-modal-submit-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 text-xs font-black rounded-full text-[#0a1c18] bg-[#52e396] hover:bg-[#43d487] transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-[#52e396]/20 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 border-2 border-[#0a1c18]/30 border-t-[#0a1c18] rounded-full animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{isSubmitting ? 'Saving Reservation...' : 'Submit Reservation'}</span>
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
