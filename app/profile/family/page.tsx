'use client';

import { useState, useEffect } from 'react';

export default function FamilyManagementPage() {
    const [familyMembers, setFamilyMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        full_name: '',
        relation: '',
        gothra: '',
        nakshatra: '',
        rashi: '',
    });

    useEffect(() => {
        // Mock fetch or fetch from real API if auth is set up
        const fetchFamily = async () => {
            try {
                // In production: const res = await api.get('/identity/family-members/');
                // setFamilyMembers(res.data);
                
                // Using mock data for UI visualization
                setTimeout(() => {
                    setFamilyMembers([
                        { id: '1', full_name: 'Aditi Sharma', relation: 'Spouse', gothra: 'Kashyapa', nakshatra: 'Rohini', rashi: 'Vrishabha' },
                        { id: '2', full_name: 'Rohan Sharma', relation: 'Son', gothra: 'Kashyapa', nakshatra: 'Pushya', rashi: 'Vrishabha' }
                    ]);
                    setLoading(false);
                }, 500);
            } catch (error) {
                console.error("Error fetching family members", error);
                setLoading(false);
            }
        };
        fetchFamily();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // In production: await api.post('/identity/family-members/', formData);
        
        const newMember = {
            id: Math.random().toString(),
            ...formData
        };
        
        setFamilyMembers([...familyMembers, newMember]);
        setFormData({ full_name: '', relation: '', gothra: '', nakshatra: '', rashi: '' });
    };

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8">
            <h1 className="text-3xl font-bold text-orange-900">Family Members</h1>
            <p className="text-gray-600">Manage your family details for quicker booking of Sevas and Events.</p>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h2 className="text-xl font-semibold mb-4 text-gray-800">Add New Member</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Full Name</label>
                            <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Relation</label>
                            <input type="text" name="relation" value={formData.relation} onChange={handleChange} required placeholder="e.g. Spouse, Son, Daughter" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Gothra</label>
                            <input type="text" name="gothra" value={formData.gothra} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nakshatra</label>
                            <input type="text" name="nakshatra" value={formData.nakshatra} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" />
                        </div>
                    </div>
                    <button type="submit" className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition">Save Member</button>
                </form>
            </div>

            <div>
                <h2 className="text-xl font-semibold mb-4 text-gray-800">Saved Members</h2>
                {loading ? (
                    <p>Loading...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {familyMembers.map((member) => (
                            <div key={member.id} className="p-4 border border-orange-100 rounded-lg bg-orange-50 flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-gray-900">{member.full_name}</h3>
                                    <p className="text-sm text-gray-600">{member.relation}</p>
                                    <div className="mt-2 text-xs text-gray-500">
                                        {member.gothra && <span>Gothra: {member.gothra} • </span>}
                                        {member.nakshatra && <span>Nakshatra: {member.nakshatra}</span>}
                                    </div>
                                </div>
                                <button className="text-red-500 hover:text-red-700 text-sm font-medium">Remove</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
