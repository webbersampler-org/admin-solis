import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Destination } from '../types';

export const INITIAL_DESTINATIONS_DATA: Omit<Destination, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    name: 'Santorini Sunset Caldera',
    slug: 'santorini-sunset-caldera',
    country: 'Greece',
    short_description: 'Experience ethereal cliffside whitewashed architecture, Aegean sunsets, and private catamaran cruises.',
    image_url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
    base_price: 2450,
    currency: 'USD',
    is_active: true,
    sort_order: 1,
  },
  {
    name: 'Kyoto Imperial Heritage',
    slug: 'kyoto-imperial-heritage',
    country: 'Japan',
    short_description: 'Tranquil bamboo groves, ancient Zen temples, authentic tea ceremonies, and curated ryokan retreats.',
    image_url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    base_price: 3200,
    currency: 'USD',
    is_active: true,
    sort_order: 2,
  },
  {
    name: 'Amalfi Coast Luxury Escape',
    slug: 'amalfi-coast-luxury-escape',
    country: 'Italy',
    short_description: 'Spectacular coastal roads, cliffside Michelin dining, pastel villas, and private Capri yacht tours.',
    image_url: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
    base_price: 2850,
    currency: 'USD',
    is_active: true,
    sort_order: 3,
  },
  {
    name: 'Swiss Alps Glacier Express',
    slug: 'swiss-alps-glacier-express',
    country: 'Switzerland',
    short_description: 'Panoramic Alpine railways, Zermatt Matterhorn views, pristine glacial peaks, and luxury chalets.',
    image_url: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80',
    base_price: 3600,
    currency: 'USD',
    is_active: true,
    sort_order: 4,
  },
  {
    name: 'Serengeti Wildlife Safari',
    slug: 'serengeti-wildlife-safari',
    country: 'Tanzania',
    short_description: 'Great migration game drives, luxury tented suites under the stars, and sunrise hot air balloon safaris.',
    image_url: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
    base_price: 4500,
    currency: 'USD',
    is_active: true,
    sort_order: 5,
  },
  {
    name: 'Bora Bora Overwater Sanctuary',
    slug: 'bora-bora-overwater-sanctuary',
    country: 'French Polynesia',
    short_description: 'Turquoise lagoon overwater bungalows, vibrant coral reef diving, and exclusive Polynesian wellness.',
    image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    base_price: 5200,
    currency: 'USD',
    is_active: true,
    sort_order: 6,
  },
];

export function useDestinations() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDestinations = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('destinations')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      // If database has records, use them
      if (data && data.length > 0) {
        setDestinations(data as Destination[]);
      } else {
        // If table exists but is empty, try seeding default destinations or fallback
        setDestinations(
          INITIAL_DESTINATIONS_DATA.map((d, index) => ({
            ...d,
            id: `temp-dest-${index + 1}`,
            created_at: new Date().toISOString(),
          })) as Destination[]
        );
      }
    } catch (err: unknown) {
      console.error('Error fetching destinations:', err);
      setError(err instanceof Error ? err.message : 'Failed to load destinations');
      // Graceful fallback to initial destinations
      setDestinations(
        INITIAL_DESTINATIONS_DATA.map((d, index) => ({
          ...d,
          id: `temp-dest-${index + 1}`,
          created_at: new Date().toISOString(),
        })) as Destination[]
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  const createDestination = async (destinationData: Omit<Destination, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      // Check for slug uniqueness
      const existingSlug = destinations.find(
        (d) => d.slug.toLowerCase() === destinationData.slug.toLowerCase()
      );
      if (existingSlug) {
        throw new Error(`A destination with slug "${destinationData.slug}" already exists.`);
      }

      const { data, error: insertError } = await supabase
        .from('destinations')
        .insert([destinationData])
        .select()
        .single();

      if (insertError) {
        throw insertError;
      }

      if (data) {
        setDestinations((prev) => [...prev, data as Destination]);
      }
      await fetchDestinations();
      return { data, error: null };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create destination';
      return { data: null, error: errorMsg };
    }
  };

  const updateDestination = async (id: string, updates: Partial<Destination>) => {
    try {
      if (updates.slug) {
        const duplicate = destinations.find(
          (d) => d.id !== id && d.slug.toLowerCase() === updates.slug?.toLowerCase()
        );
        if (duplicate) {
          throw new Error(`Another destination with slug "${updates.slug}" already exists.`);
        }
      }

      const { data, error: updateError } = await supabase
        .from('destinations')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (updateError) {
        throw updateError;
      }

      setDestinations((prev) =>
        prev.map((d) => (d.id === id ? { ...d, ...updates } : d))
      );
      await fetchDestinations();
      return { data, error: null };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update destination';
      return { data: null, error: errorMsg };
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    return updateDestination(id, { is_active: !currentStatus });
  };

  const seedDatabaseIfEmpty = async () => {
    try {
      const { data: existing } = await supabase.from('destinations').select('id').limit(1);
      if (!existing || existing.length === 0) {
        const { error: seedError } = await supabase.from('destinations').insert(INITIAL_DESTINATIONS_DATA);
        if (!seedError) {
          await fetchDestinations();
          return { success: true };
        }
      }
      return { success: true };
    } catch (e) {
      console.warn('Seed destinations failed:', e);
      return { success: false };
    }
  };

  const activeDestinations = destinations.filter((d) => d.is_active);

  return {
    destinations,
    activeDestinations,
    isLoading,
    error,
    refreshDestinations: fetchDestinations,
    createDestination,
    updateDestination,
    toggleActive,
    seedDatabaseIfEmpty,
  };
}
