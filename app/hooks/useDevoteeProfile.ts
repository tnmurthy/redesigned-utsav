'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import type { User } from '@supabase/supabase-js';

export interface DevoteeProfile {
  id: string;
  user_id: string;
  full_name: string;
  gender: string;
  date_of_birth: string | null;
  preferred_language: string;
  city: string;
  state: string;
  country: string;
  gothra: string;
  nakshatra: string;
  rashi: string;
  interests: string[];
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export function useDevoteeProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<DevoteeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
      if (authError || !authUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }
      setUser(authUser);

      // Fetch or create profile
      const { data, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', authUser.id)
        .single();
      let profileData = data;

      if (profileError && profileError.code === 'PGRST116') {
        // Profile doesn't exist, create one
        const newProfile = {
          user_id: authUser.id,
          full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || '',
          city: '',
          state: '',
          country: 'India',
        };
        const { data: created, error: createError } = await supabase
          .from('user_profiles')
          .insert(newProfile)
          .select()
          .single();

        if (createError) throw createError;
        profileData = created;
      } else if (profileError) {
        throw profileError;
      }

      setProfile(profileData as DevoteeProfile);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (updates: Partial<DevoteeProfile>) => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('user_id', user.id)
        .select()
        .single();
      if (error) throw error;
      setProfile(data as DevoteeProfile);
      return data;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
      throw err;
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  return { user, profile, loading, error, updateProfile, signOut, refetch: fetchProfile };
}
