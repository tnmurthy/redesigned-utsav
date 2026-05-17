'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';

export interface NotificationPrefs {
  id: string;
  user_id: string;
  sms_enabled: boolean;
  whatsapp_enabled: boolean;
  email_enabled: boolean;
  push_enabled: boolean;
  booking_reminders: boolean;
  festival_alerts: boolean;
  donation_receipts: boolean;
  updated_at: string;
}

const DEFAULT_PREFS: Omit<NotificationPrefs, 'id' | 'user_id' | 'updated_at'> = {
  sms_enabled: true,
  whatsapp_enabled: true,
  email_enabled: false,
  push_enabled: true,
  booking_reminders: true,
  festival_alerts: true,
  donation_receipts: true,
};

export function useNotificationPrefs() {
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchPrefs = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();
      let prefsData = data;

      if (error && error.code === 'PGRST116') {
        // Create default preferences
        const { data: created, error: createError } = await supabase
          .from('notification_preferences')
          .insert({ user_id: user.id, ...DEFAULT_PREFS })
          .select()
          .single();
        if (createError) throw createError;
        prefsData = created;
      } else if (error) {
        throw error;
      }

      setPrefs(prefsData as NotificationPrefs);
    } catch (err) {
      console.error('Error fetching notification prefs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrefs();
  }, [fetchPrefs]);

  const updatePref = async (key: keyof Omit<NotificationPrefs, 'id' | 'user_id' | 'updated_at'>, value: boolean) => {
    if (!prefs) return;

    // Optimistic update
    setPrefs(prev => prev ? { ...prev, [key]: value } : null);

    try {
      const { error } = await supabase
        .from('notification_preferences')
        .update({ [key]: value })
        .eq('id', prefs.id);

      if (error) throw error;
    } catch (err) {
      // Rollback on error
      setPrefs(prev => prev ? { ...prev, [key]: !value } : null);
      console.error('Error updating notification pref:', err);
    }
  };

  return { prefs, loading, updatePref, refetch: fetchPrefs };
}
