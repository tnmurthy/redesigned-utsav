'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

type FamilyMember = {
  id: string;
  full_name: string;
  relationship: string;
  gothra?: string;
  nakshatra?: string;
  rashi?: string;
};

const RELATIONSHIP_LABELS: Record<string, string> = {
  spouse: 'Spouse',
  child: 'Child',
  parent: 'Parent',
  sibling: 'Sibling',
  other: 'Other',
};

export default function FamilyManagementPage() {
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchFamily = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setFamilyMembers([]); setLoading(false); return; }

      const { data, error } = await supabase
        .from('family_members')
        .select('id, full_name, relationship, gothra, nakshatra, rashi')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setFamilyMembers(data || []);
    } catch (error) {
      console.error('Error fetching family members', error);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => { fetchFamily(); }, [fetchFamily]);

  const handleRemove = async (id: string) => {
    const previous = familyMembers;
    setFamilyMembers(previous.filter((m) => m.id !== id));
    const { error } = await supabase.from('family_members').delete().eq('id', id);
    if (error) {
      console.error('Error removing family member', error);
      setFamilyMembers(previous);
    }
  };

  return (
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-surface/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/profile" className="p-2 rounded-xl bg-surface-dim text-on-surface-variant/40">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-serif font-bold text-on-surface text-lg">Family Members</h2>
        <div className="w-10" />
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-2 pb-28 space-y-6">
        <p className="text-sm text-on-surface-variant/60">
          Manage your family details for quicker booking of Sevas and Events.
        </p>

        <Link
          href="/profile/family/add"
          className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-secondary text-on-secondary font-bold text-sm shadow-level-1 active:scale-[0.98] transition-transform"
        >
          <Plus className="w-4 h-4" /> Add Family Member
        </Link>

        {loading ? (
          <p className="text-sm text-on-surface-variant/50 text-center py-8">Loading…</p>
        ) : familyMembers.length === 0 ? (
          <p className="text-sm text-on-surface-variant/50 text-center py-8">
            No family members added yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {familyMembers.map((member) => (
              <div
                key={member.id}
                className="p-4 border border-outline/10 rounded-2xl bg-surface-bright flex justify-between items-start shadow-sm"
              >
                <div>
                  <h3 className="font-bold text-on-surface">{member.full_name}</h3>
                  <p className="text-sm text-on-surface-variant/70">
                    {RELATIONSHIP_LABELS[member.relationship] || member.relationship}
                  </p>
                  <div className="mt-2 text-xs text-on-surface-variant/50">
                    {member.gothra && <span>Gothra: {member.gothra} • </span>}
                    {member.nakshatra && <span>Nakshatra: {member.nakshatra}</span>}
                  </div>
                </div>
                <button
                  onClick={() => handleRemove(member.id)}
                  className="text-red-500 hover:opacity-80 p-2"
                  aria-label={`Remove ${member.full_name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
