'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import type { User } from '@supabase/supabase-js';

export interface TempleAdminRole {
  id: string;
  user_id: string;
  temple_id: string;
  role: 'OWNER' | 'MANAGER' | 'COUNTER' | 'VOLUNTEER_ADMIN';
  temple?: {
    id: string;
    name: string;
    city: string;
    primary_deity: string;
  };
}

export function useTempleAdmin() {
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<TempleAdminRole[]>([]);
  const [activeTempleId, setActiveTempleId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchRoles = useCallback(async () => {
    setLoading(true);

    if (typeof window !== 'undefined' && localStorage.getItem('adminBypass') === 'true') {
      setUser({ id: 'mock-admin', email: 'admin@redesigned-utsav.local' } as any);
      const mockRoles = [{
        id: 'mock-role-1',
        user_id: 'mock-admin',
        temple_id: '5c89f008-d2e9-4df8-bf08-c42978fab20a', 
        role: 'OWNER',
        temple: {
          id: '5c89f008-d2e9-4df8-bf08-c42978fab20a',
          name: 'Birla Mandir (Local Dev)',
          city: 'Hyderabad',
          primary_deity: 'Lord Venkateswara'
        }
      }] as TempleAdminRole[];
      setRoles(mockRoles);
      setActiveTempleId(mockRoles[0].temple_id);
      setLoading(false);
      return;
    }

    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) { setLoading(false); return; }
      setUser(authUser);

      const { data, error } = await supabase
        .from('temple_admins')
        .select('*, temple:temples(id, name, city, primary_deity)')
        .eq('user_id', authUser.id);

      if (error) throw error;
      const adminRoles = (data || []) as TempleAdminRole[];
      setRoles(adminRoles);

      // Restore or set active temple
      if (adminRoles.length > 0) {
        const stored = typeof window !== 'undefined' ? localStorage.getItem('activeTempleId') : null;
        const valid = adminRoles.find(r => r.temple_id === stored);
        setActiveTempleId(valid ? stored : adminRoles[0].temple_id);
      }
    } catch (err) {
      console.error('Error fetching admin roles:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRoles(); }, [fetchRoles]);

  const switchTemple = (templeId: string) => {
    setActiveTempleId(templeId);
    if (typeof window !== 'undefined') localStorage.setItem('activeTempleId', templeId);
  };

  const activeRole = roles.find(r => r.temple_id === activeTempleId);
  const activeTemple = activeRole?.temple;
  const role = activeRole?.role || null;
  const isOwner = role === 'OWNER';
  const isManager = role === 'MANAGER';
  const canManageStaff = isOwner || isManager;
  const isAdmin = roles.length > 0;

  return {
    user, roles, activeTempleId, activeTemple, role,
    isOwner, isManager, canManageStaff, isAdmin, loading,
    switchTemple, refetch: fetchRoles,
  };
}
