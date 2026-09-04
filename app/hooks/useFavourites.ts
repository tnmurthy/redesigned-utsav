'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';

export interface Favourite {
  id: string;
  user_id: string;
  temple_id: string;
  note: string;
  photo_url: string | null;
  created_at: string;
  temple?: {
    id: string;
    name: string;
    city: string;
    state: string;
    primary_deity: string;
    latitude: number;
    longitude: number;
  };
}

export function useFavourites() {
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchFavourites = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data, error } = await supabase
        .from('devotee_favourites')
        .select(`*, temple:temples(id, name, city, state, primary_deity, latitude, longitude)`)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFavourites((data || []) as Favourite[]);
    } catch (err) {
      console.error('Error fetching favourites:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavourites();
  }, [fetchFavourites]);

  const addFavourite = async (templeId: string, note = '', photoUrl?: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('devotee_favourites')
      .insert({ user_id: user.id, temple_id: templeId, note, photo_url: photoUrl })
      .select(`*, temple:temples(id, name, city, state, primary_deity, latitude, longitude)`)
      .single();

    if (error) throw error;
    setFavourites(prev => [data as Favourite, ...prev]);
    return data;
  };

  const removeFavourite = async (templeId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('devotee_favourites')
      .delete()
      .eq('user_id', user.id)
      .eq('temple_id', templeId);

    if (error) throw error;
    setFavourites(prev => prev.filter(f => f.temple_id !== templeId));
  };

  return { favourites, loading, addFavourite, removeFavourite, refetch: fetchFavourites };
}

export function useIsFavourite(templeId: string) {
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const check = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setLoading(false); return; }

        const { data } = await supabase
          .from('devotee_favourites')
          .select('id')
          .eq('user_id', user.id)
          .eq('temple_id', templeId)
          .maybeSingle();

        setIsFav(!!data);
      } catch {
        setIsFav(false);
      } finally {
        setLoading(false);
      }
    };
    check();
  }, [templeId]);

  const toggle = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    if (isFav) {
      await supabase
        .from('devotee_favourites')
        .delete()
        .eq('user_id', user.id)
        .eq('temple_id', templeId);
      setIsFav(false);
    } else {
      await supabase
        .from('devotee_favourites')
        .insert({ user_id: user.id, temple_id: templeId })
        .select();
      setIsFav(true);
    }
  };

  return { isFavourite: isFav, loading, toggle };
}
