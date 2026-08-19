import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase, generateBookingReference } from '../lib/supabase';
import { Booking, BookingFilters, BookingStats, BookingStatus } from '../types';

export function useBookings(isAdmin: boolean) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastNotification, setLastNotification] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<boolean>(false);

  const fetchBookings = useCallback(async () => {
    if (!isAdmin) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('bookings')
        .select(`
          id,
          booking_reference,
          customer_name,
          customer_email,
          customer_phone,
          destination_id,
          travel_date,
          return_date,
          number_of_persons,
          status,
          notes,
          created_by,
          created_at,
          updated_at,
          destinations ( id, name, country )
        `)
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      setBookings((data as unknown as Booking[]) || []);
    } catch (err: unknown) {
      console.error('Error fetching bookings from Supabase:', err);
      setError(err instanceof Error ? err.message : 'Failed to retrieve bookings');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin]);

  // Initial fetch when admin status is verified
  useEffect(() => {
    if (isAdmin) {
      fetchBookings();
    }
  }, [isAdmin, fetchBookings]);

  // Supabase Realtime subscription for authenticated administrators
  useEffect(() => {
    if (!isAdmin) return;

    const channel = supabase
      .channel('admin-bookings-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newRecord = payload.new as Booking;
            setLastNotification(`New booking received: ${newRecord.booking_reference || 'New'} (${newRecord.customer_name || 'Guest'})`);
            fetchBookings();
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as Booking;
            setLastNotification(`Booking ${updated.booking_reference || ''} updated to ${updated.status}`);
            setBookings((prev) =>
              prev.map((b) => (b.id === updated.id ? { ...b, ...updated } : b))
            );
          } else if (payload.eventType === 'DELETE') {
            fetchBookings();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAdmin, fetchBookings]);

  // Calculate statistics
  const stats: BookingStats = useMemo(() => {
    let pending = 0;
    let confirmed = 0;
    let cancelled = 0;
    let completed = 0;
    let totalTravellers = 0;

    bookings.forEach((b) => {
      const p = Number(b.number_of_persons) || 1;
      totalTravellers += p;
      if (b.status === 'pending') pending++;
      else if (b.status === 'confirmed') confirmed++;
      else if (b.status === 'cancelled') cancelled++;
      else if (b.status === 'completed') completed++;
    });

    return {
      total: bookings.length,
      pending,
      confirmed,
      cancelled,
      completed,
      totalTravellers,
    };
  }, [bookings]);

  // Update status function
  const updateBookingStatus = async (bookingId: string, nextStatus: BookingStatus) => {
    try {
      setIsUpdatingStatus(true);
      const { error: updateError } = await supabase
        .from('bookings')
        .update({
          status: nextStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', bookingId);

      if (updateError) {
        throw updateError;
      }

      // Optimistically update local state
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: nextStatus, updated_at: new Date().toISOString() }
            : b
        )
      );

      return { success: true, error: null };
    } catch (err: unknown) {
      console.error('Error updating booking status:', err);
      const msg = err instanceof Error ? err.message : 'Failed to update booking status';
      return { success: false, error: msg };
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Delete booking function
  const deleteBooking = async (bookingId: string) => {
    try {
      setIsUpdatingStatus(true);
      const { error: deleteError } = await supabase
        .from('bookings')
        .delete()
        .eq('id', bookingId);

      if (deleteError) {
        throw deleteError;
      }

      // Optimistically remove from local state
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      return { success: true, error: null };
    } catch (err: unknown) {
      console.error('Error deleting booking:', err);
      const msg = err instanceof Error ? err.message : 'Failed to delete booking';
      return { success: false, error: msg };
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Submit new booking (used by public customer booking form)
  const createPublicBooking = async (bookingData: {
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    destination_id: string;
    travel_date: string;
    return_date?: string | null;
    number_of_persons: number;
    notes?: string | null;
  }) => {
    try {
      const booking_reference = generateBookingReference();

      const payload = {
        booking_reference,
        customer_name: bookingData.customer_name.trim(),
        customer_email: bookingData.customer_email.trim().toLowerCase(),
        customer_phone: bookingData.customer_phone.trim(),
        destination_id: bookingData.destination_id,
        travel_date: bookingData.travel_date,
        return_date: bookingData.return_date || null,
        number_of_persons: Number(bookingData.number_of_persons) || 1,
        status: 'pending' as BookingStatus,
        notes: bookingData.notes?.trim() || null,
        created_at: new Date().toISOString(),
      };

      const { data, error: insertError } = await supabase
        .from('bookings')
        .insert([payload])
        .select(`
          id,
          booking_reference,
          customer_name,
          customer_email,
          customer_phone,
          destination_id,
          travel_date,
          return_date,
          number_of_persons,
          status,
          notes,
          created_at,
          destinations ( id, name, country )
        `)
        .single();

      if (insertError) {
        throw insertError;
      }

      // Refresh bookings if currently in admin mode
      if (isAdmin) {
        fetchBookings();
      }

      return { data: data as unknown as Booking, error: null, booking_reference };
    } catch (err: unknown) {
      console.error('Error creating public booking:', err);
      const msg = err instanceof Error ? err.message : 'Could not submit booking';
      return { data: null, error: msg, booking_reference: null };
    }
  };

  const clearNotification = () => setLastNotification(null);

  return {
    bookings,
    stats,
    isLoading,
    error,
    lastNotification,
    isUpdatingStatus,
    fetchBookings,
    updateBookingStatus,
    deleteBooking,
    createPublicBooking,
    clearNotification,
  };
}
