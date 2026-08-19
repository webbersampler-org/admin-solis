export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface AdminUser {
  user_id: string;
  display_name: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  country: string;
  short_description?: string | null;
  image_url?: string | null;
  base_price: number;
  currency: string;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Booking {
  id: string;
  booking_reference: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  destination_id: string;
  travel_date: string;
  return_date?: string | null;
  number_of_persons: number;
  status: BookingStatus;
  notes?: string | null;
  created_by?: string | null;
  created_at: string;
  updated_at?: string | null;
  destinations?: {
    id: string;
    name: string;
    country: string;
    image_url?: string | null;
    base_price?: number;
    currency?: string;
  } | null;
}

export interface BookingFilters {
  search: string;
  status: 'all' | BookingStatus;
  destinationId: 'all' | string;
  startDate: string;
  endDate: string;
  onlyPending: boolean;
}

export interface BookingStats {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  completed: number;
  totalTravellers: number;
}
