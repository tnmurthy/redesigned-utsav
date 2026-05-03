'use client';

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  User, 
  Trash2, 
  Edit2,
  Users
} from 'lucide-react';
import Link from 'next/link';

export default function FamilyMembersPage() {
  const [familyMembers, setFamilyMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for now if API fails, but we should try to fetch
    const fetchFamily = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch('http://localhost:8000/api/identity/family-members/', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setFamilyMembers(data);
        }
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
        const token = localStorage.getItem('access_token');
        const response = await fetch(`http://localhost:8000/api/identity/family-members/${id}/`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          setFamilyMembers(familyMembers.filter(m => m.id !== id));
        }
      } catch (error) {
        console.error('Error deleting member:', error);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      
      {/* Header */}
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/profile" className="p-2 rounded-xl bg-gray-50 text-gray-400">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-black text-gray-900 text-base font-outfit">Family Members</h2>
        <Link href="/profile/family/add" className="p-2 rounded-xl bg-brand-maroon/5 text-brand-maroon">
           <Plus className="w-5 h-5" />
        </Link>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-6 pb-24">
        
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-maroon"></div>
          </div>
        ) : familyMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <Users className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-900 font-outfit mb-2">No Family Members Yet</h3>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest max-w-[200px] leading-relaxed">
              Add your family members to make Seva bookings easier for everyone.
            </p>
            <Link href="/profile/family/add" className="mt-8 px-8 py-4 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-brand-maroon/20 active:scale-95 transition-all">
              Add First Member
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {familyMembers.map((member) => (
              <div key={member.id} className="p-5 bg-white rounded-3xl shadow-sm border border-gray-50 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-saffron/10 flex items-center justify-center text-brand-maroon">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-black text-gray-900 text-sm font-outfit">{member.full_name}</h4>
                    <span className="text-[10px] font-bold text-brand-saffron uppercase tracking-widest">{member.relationship}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2.5 rounded-xl bg-gray-50 text-gray-400 hover:text-brand-maroon transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(member.id)}
                    className="p-2.5 rounded-xl bg-red-50 text-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  );
}
