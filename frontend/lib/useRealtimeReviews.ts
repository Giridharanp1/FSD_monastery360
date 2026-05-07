'use client';
import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

/**
 * Subscribes to real-time INSERT events on the reviews table
 * for a specific monastery. Calls onNew with the new review row.
 */
export function useRealtimeReviews(monasteryId: string, onNew: (review: any) => void) {
  const onNewRef = useRef(onNew);
  onNewRef.current = onNew;

  useEffect(() => {
    if (!monasteryId) return;

    const channel = supabase
      .channel(`reviews:${monasteryId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'reviews',
          filter: `monastery_id=eq.${monasteryId}`,
        },
        async (payload) => {
          // Fetch the full review with user info
          const { data } = await supabase
            .from('reviews')
            .select('*, users(id, name)')
            .eq('id', payload.new.id)
            .single();

          if (data) {
            onNewRef.current({
              ...data,
              _id: data.id,
              userId: data.users ? { _id: data.users.id, name: data.users.name } : { name: 'Anonymous' },
            });
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [monasteryId]);
}
