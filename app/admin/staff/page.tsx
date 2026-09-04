'use client';

import React, { useState, useEffect } from 'react';
import { UserPlus, Shield, Trash2, Crown, Briefcase, Building2, HandHelping } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { createClient } from '@/utils/supabase/client';

interface StaffMember { id: string; user_id: string; role: string; created_at: string; user?: { full_name: string; phone: string; }; }

const ROLE_INFO: Record<string, { icon: React.ReactElement; color: string; desc: string }> = {
  OWNER: { icon: <Crown className="w-4 h-4" />, color: 'bg-yellow-100 text-yellow-700', desc: 'Full access' },
  MANAGER: { icon: <Briefcase className="w-4 h-4" />, color: 'bg-blue-100 text-blue-700', desc: 'Manage events & bookings' },
  COUNTER: { icon: <Building2 className="w-4 h-4" />, color: 'bg-green-100 text-green-700', desc: 'Walk-in booking' },
  VOLUNTEER_ADMIN: { icon: <HandHelping className="w-4 h-4" />, color: 'bg-purple-100 text-purple-700', desc: 'Volunteers' },
};

export default function StaffPage() {
  const { activeTempleId, canManageStaff, isOwner } = useTempleAdmin();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [invitePhone, setInvitePhone] = useState('');
  const [inviteRole, setInviteRole] = useState('COUNTER');
  const supabase = createClient();

  useEffect(() => {
    if (!activeTempleId) return;
    supabase.from('temple_admins')
      .select('id, user_id, role, created_at')
      .eq('temple_id', activeTempleId)
      .then(({ data }) => { setStaff(data || []); setLoading(false); });
  }, [activeTempleId]);

  const handleRemove = async (id: string) => {
    if (!confirm('Remove this staff member?')) return;
    await supabase.from('temple_admins').delete().eq('id', id);
    setStaff(staff.filter(s => s.id !== id));
  };

  const handleChangeRole = async (m: StaffMember, r: string) => {
    await supabase.from('temple_admins').update({ role: r }).eq('id', m.id);
    setStaff(staff.map(s => s.id === m.id ? { ...s, role: r } : s));
  };

  if (!canManageStaff) {
    return (
      <div className="p-6 lg:p-10 text-center">
        <Shield className="w-10 h-10 text-red-300 mx-auto mb-4" />
        <h2 className="text-lg font-black text-gray-900 font-outfit">Access Restricted</h2>
        <p className="text-xs text-gray-400 font-bold mt-1">Only OWNER and MANAGER can manage staff.</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-black text-gray-900 font-outfit">Staff</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{staff.length} members</p></div>
        {isOwner && <button onClick={() => setShowInvite(!showInvite)}
          className="flex items-center gap-2 px-5 py-3 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-lg">
          <UserPlus className="w-4 h-4" /> Invite
        </button>}
      </div>

      {/* Role Legend */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-8">
        {Object.entries(ROLE_INFO).map(([r, i]) => (
          <div key={r} className={`${i.color} rounded-2xl p-3`}>
            <div className="flex items-center gap-2 mb-1">{i.icon}<span className="text-[9px] font-black uppercase tracking-wider">{r}</span></div>
            <p className="text-[9px] font-medium opacity-70">{i.desc}</p>
          </div>
        ))}
      </div>

      {showInvite && (
        <div className="bg-white rounded-3xl p-6 border shadow-lg mb-8">
          <h3 className="text-sm font-black text-gray-900 font-outfit mb-4">Invite Staff</h3>
          <input placeholder="Phone of registered user" value={invitePhone} onChange={e => setInvitePhone(e.target.value)}
            className="w-full p-4 bg-gray-50 rounded-2xl text-sm font-bold text-gray-700 placeholder:text-gray-300 outline-none mb-3" />
          <div className="flex gap-2 mb-4">
            {['MANAGER', 'COUNTER', 'VOLUNTEER_ADMIN'].map(r => (
              <button key={r} onClick={() => setInviteRole(r)}
                className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider ${inviteRole === r ? 'bg-brand-maroon text-white' : 'bg-gray-50 text-gray-400'}`}>
                {r.replace('_', ' ')}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowInvite(false)} className="flex-1 py-4 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-widest">✅ Invite</button>
            <button onClick={() => setShowInvite(false)} className="px-6 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
          </div>
        </div>
      )}

      {loading ? <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-maroon mx-auto"></div></div> :
        <div className="space-y-3">
          {staff.map(m => {
            const ri = ROLE_INFO[m.role] || ROLE_INFO.VOLUNTEER_ADMIN;
            return (
              <div key={m.id} className="bg-white rounded-2xl p-5 border border-gray-50 shadow-sm flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${ri.color}`}>{ri.icon}</div>
                <div className="flex-1"><p className="text-sm font-black text-gray-900">{m.user?.full_name || m.user_id.slice(0, 8)}</p>
                  <p className="text-[10px] text-gray-400">{m.user?.phone || 'Staff'}</p></div>
                {isOwner && m.role !== 'OWNER' && (
                  <><select value={m.role} onChange={e => handleChangeRole(m, e.target.value)}
                    className="text-[9px] font-black uppercase bg-gray-50 rounded-xl px-3 py-2 outline-none text-gray-600">
                    <option value="MANAGER">MANAGER</option><option value="COUNTER">COUNTER</option><option value="VOLUNTEER_ADMIN">VOLUNTEER</option>
                  </select>
                  <button onClick={() => handleRemove(m.id)} className="p-2 rounded-xl bg-red-50 text-red-400"><Trash2 className="w-4 h-4" /></button></>
                )}
                {(!isOwner || m.role === 'OWNER') && <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-wider ${ri.color}`}>{m.role}</span>}
              </div>
            );
          })}
        </div>
      }
    </div>
  );
}
