'use client';

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, Plus, User, Trash2, Edit2, Users, Star
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';

interface FamilyMember {
  id: string;
  full_name: string;
  relationship: string;
  gothra: string;
  nakshatra: string;
  rashi: string;
  date_of_birth: string | null;
}

export default function FamilyMembersPage() {
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchFamily = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setLoading(false); return; }

        const { data, error } = await supabase
          .from('family_members')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true });

        if (error) throw error;
        setFamilyMembers(data || []);
      } catch (error) {
        console.error('Error fetching family:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFamily();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this family member?')) {
      try {
        const { error } = await supabase
          .from('family_members')
          .delete()
          .eq('id', id);

        if (error) throw error;
        setFamilyMembers(familyMembers.filter(m => m.id !== id));
      } catch (error) {
        console.error('Error deleting member:', error);
      }
    }
  };

  const getRelationEmoji = (relationship: string) => {
    const map: Record<string, string> = {
      spouse: '💑',
      child: '👶',
      parent: '👨‍👩‍👧',
      sibling: '👫',
      other: '🙏',
    };
    return map[relationship] || '🙏';
  };

  return (
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">
      
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-surface/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/profile" className="p-2 rounded-xl bg-surface-dim text-on-surface-variant/40">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-serif font-bold text-on-surface text-lg">Family Members</h2>
        <Link href="/profile/family/add" className="p-2 rounded-xl bg-secondary/5 text-secondary">
           <Plus className="w-5 h-5" />
        </Link>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-28">
        
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
          </div>
        ) : familyMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <div className="w-20 h-20 bg-surface-dim rounded-full flex items-center justify-center mb-6">
              <Users className="w-8 h-8 text-on-surface-variant/40" />
            </div>
            <h3 className="text-lg font-serif font-bold text-on-surface mb-2">No Family Members Yet</h3>
            <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-tight max-w-[200px] leading-relaxed">
              Add your family members to make Seva bookings easier for everyone.
            </p>
            <Link href="/profile/family/add" className="mt-8 px-8 py-4 bg-secondary text-on-secondary rounded-full font-bold text-[10px] uppercase tracking-[0.25em] shadow-level-2 active:scale-95 transition-all">
              Add First Member
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {familyMembers.map((member) => (
              <div key={member.id} className="bg-surface-bright rounded-[2rem] p-5 shadow-level-1 border border-outline/5 transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl flex-shrink-0">
                    {getRelationEmoji(member.relationship)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-bold text-on-surface text-base">{member.full_name}</h4>
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{member.relationship}</span>
                    
                    {/* Spiritual details */}
                    {(member.gothra || member.nakshatra || member.rashi) && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {member.gothra && (
                          <span className="px-2.5 py-1 rounded-full bg-surface-dim text-[9px] font-bold text-on-surface-variant/70 uppercase tracking-wider">
                            🙏 {member.gothra}
                          </span>
                        )}
                        {member.nakshatra && (
                          <span className="px-2.5 py-1 rounded-full bg-surface-dim text-[9px] font-bold text-on-surface-variant/70 uppercase tracking-wider">
                            ⭐ {member.nakshatra}
                          </span>
                        )}
                        {member.rashi && (
                          <span className="px-2.5 py-1 rounded-full bg-surface-dim text-[9px] font-bold text-on-surface-variant/70 uppercase tracking-wider">
                            🌙 {member.rashi}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Link href={`/profile/family/add?edit=${member.id}`} className="p-2.5 rounded-xl bg-surface-dim text-on-surface-variant/40 hover:text-secondary transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </Link>
                    <button 
                      onClick={() => handleDelete(member.id)}
                      className="p-2.5 rounded-xl bg-red-50 text-red-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
