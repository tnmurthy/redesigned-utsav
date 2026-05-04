'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Camera, Upload, Check, X, Clock, Eye, Trash2, Image } from 'lucide-react';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import { createClient } from '@/utils/supabase/client';

interface Asset { id: string; image_url: string; source_type: string; caption: string; status: string; extracted_text: string; created_at: string; }

const STATUS_COLORS: Record<string, string> = {
  UPLOADED: 'bg-blue-100 text-blue-700', PROCESSING: 'bg-yellow-100 text-yellow-700',
  REVIEW_PENDING: 'bg-purple-100 text-purple-700', APPROVED: 'bg-green-100 text-green-700', REJECTED: 'bg-red-100 text-red-600',
};
const SOURCE_EMOJI: Record<string, string> = { BOARD: '📋', POSTER: '🪧', PDF: '📄', HANDWRITTEN: '✍️' };

export default function IngestPage() {
  const { activeTempleId, user } = useTempleAdmin();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<Asset | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  useEffect(() => {
    if (!activeTempleId) return;
    supabase.from('ingested_assets').select('*').eq('temple_id', activeTempleId)
      .order('created_at', { ascending: false })
      .then(({ data }) => { setAssets(data || []); setLoading(false); });
  }, [activeTempleId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeTempleId || !user) return;
    setUploading(true);

    try {
      const ext = file.name.split('.').pop();
      const path = `ingested/${activeTempleId}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('temple-assets').upload(path, file);
      if (uploadErr) throw uploadErr;

      const { data: { publicUrl } } = supabase.storage.from('temple-assets').getPublicUrl(path);

      const { data, error } = await supabase.from('ingested_assets').insert({
        temple_id: activeTempleId, uploaded_by_id: user.id,
        image_url: publicUrl, source_type: 'BOARD', caption: file.name, status: 'UPLOADED',
      }).select().single();

      if (error) throw error;
      if (data) setAssets([data, ...assets]);
    } catch (err: any) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('ingested_assets').update({ status }).eq('id', id);
    setAssets(assets.map(a => a.id === id ? { ...a, status } : a));
    setPreview(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this upload?')) return;
    await supabase.from('ingested_assets').delete().eq('id', id);
    setAssets(assets.filter(a => a.id !== id));
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-black text-gray-900 font-outfit">Schedule Ingestion</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Upload pooja schedules & event posters</p></div>
      </div>

      {/* Upload Zone */}
      <div className="bg-white rounded-3xl border-2 border-dashed border-gray-200 p-8 mb-8 text-center hover:border-brand-saffron/50 transition-colors cursor-pointer"
        onClick={() => fileRef.current?.click()}>
        <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleUpload} />
        {uploading ? (
          <div><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-maroon mx-auto mb-3"></div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Uploading...</p></div>
        ) : (
          <div>
            <div className="w-16 h-16 bg-brand-saffron/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Camera className="w-7 h-7 text-brand-saffron" />
            </div>
            <p className="text-sm font-black text-gray-700 font-outfit mb-1">Tap to Upload</p>
            <p className="text-[10px] text-gray-400 font-bold">Photo of temple board, poster, or handwritten schedule</p>
            <p className="text-[9px] text-gray-300 font-bold mt-2">JPG, PNG, or PDF — Max 10MB</p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setPreview(null)}></div>
          <div className="relative bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl max-h-[80vh] overflow-y-auto">
            <button onClick={() => setPreview(null)} className="absolute top-4 right-4 p-2 rounded-xl bg-gray-50"><X className="w-5 h-5 text-gray-400" /></button>
            <img src={preview.image_url} alt={preview.caption} className="w-full rounded-2xl mb-4 max-h-60 object-cover" />
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">{SOURCE_EMOJI[preview.source_type] || '📋'}</span>
              <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-wider ${STATUS_COLORS[preview.status]}`}>{preview.status}</span>
            </div>
            <p className="text-xs font-bold text-gray-600 mb-2">{preview.caption}</p>
            <p className="text-[10px] text-gray-400 mb-4">{new Date(preview.created_at).toLocaleString('en-IN')}</p>
            {preview.extracted_text && (
              <div className="bg-gray-50 rounded-2xl p-4 mb-4">
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Extracted Text</p>
                <p className="text-xs text-gray-600 whitespace-pre-wrap">{preview.extracted_text}</p>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => updateStatus(preview.id, 'APPROVED')}
                className="flex-1 py-3 bg-green-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                <Check className="w-4 h-4" /> Approve
              </button>
              <button onClick={() => updateStatus(preview.id, 'REJECTED')}
                className="flex-1 py-3 bg-red-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                <X className="w-4 h-4" /> Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assets Grid */}
      {loading ? <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-maroon mx-auto"></div></div> :
        assets.length === 0 ? <div className="p-16 text-center"><Image className="w-10 h-10 text-gray-200 mx-auto mb-3" /><p className="text-xs font-bold text-gray-300 uppercase tracking-widest">No uploads yet</p></div> :
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map(a => (
            <div key={a.id} className="bg-white rounded-2xl border border-gray-50 shadow-sm overflow-hidden group">
              <div className="relative aspect-[4/3] bg-gray-100 cursor-pointer" onClick={() => setPreview(a)}>
                <img src={a.image_url} alt={a.caption} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                  <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                </div>
                <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-wider ${STATUS_COLORS[a.status]}`}>{a.status}</span>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-[10px] font-black text-gray-700 truncate">{a.caption}</p>
                  <p className="text-[9px] text-gray-400">{new Date(a.created_at).toLocaleDateString('en-IN')}</p>
                </div>
                <button onClick={() => handleDelete(a.id)} className="p-1.5 rounded-lg bg-red-50 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      }
    </div>
  );
}
