'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, X, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const EMPTY = {
  name: '', description: '', history: '', architecture: '',
  region: 'East', address: '', latitude: '', longitude: '',
  images: '', tags: '', type: 'Buddhist', established: '', entry_fee: 'Free',
};

export default function AdminMonasteriesPage() {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();
  const [monasteries, setMonasteries] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!isAdmin) { router.push('/'); return; }
    load();
  }, [isAdmin, loading]);

  const load = async () => {
    const { data } = await supabase
      .from('monasteries')
      .select('*, monastery_media(type, url)')
      .order('popularity', { ascending: false });
    setMonasteries(data || []);
  };

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };

  const openEdit = (m: any) => {
    setEditing(m);
    const images = m.monastery_media?.filter((x: any) => x.type === 'image').map((x: any) => x.url).join(', ') || '';
    setForm({
      name: m.name, description: m.description, history: m.history || '',
      architecture: m.architecture || '', region: m.region || 'East',
      address: m.address || '', latitude: m.latitude || '', longitude: m.longitude || '',
      images, tags: (m.tags || []).join(', '), type: m.type || 'Buddhist',
      established: m.established || '', entry_fee: m.entry_fee || 'Free',
    });
    setModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name, description: form.description, history: form.history,
        architecture: form.architecture, region: form.region, address: form.address,
        latitude: Number(form.latitude), longitude: Number(form.longitude),
        tags: form.tags.split(',').map((s: string) => s.trim()).filter(Boolean),
        type: form.type, established: form.established, entry_fee: form.entry_fee,
      };

      let monasteryId: string;
      if (editing) {
        const { error } = await supabase.from('monasteries').update(payload).eq('id', editing.id);
        if (error) throw error;
        monasteryId = editing.id;
        toast.success('Updated!');
      } else {
        const { data, error } = await supabase.from('monasteries').insert(payload).select().single();
        if (error) throw error;
        monasteryId = data.id;
        toast.success('Created!');
      }

      // Replace media
      await supabase.from('monastery_media').delete().eq('monastery_id', monasteryId);
      const imageUrls = form.images.split(',').map((s: string) => s.trim()).filter(Boolean);
      if (imageUrls.length) {
        await supabase.from('monastery_media').insert(
          imageUrls.map((url: string) => ({ monastery_id: monasteryId, type: 'image', url }))
        );
      }

      setModal(false);
      load();
    } catch (err: any) {
      toast.error(err.message || 'Error saving');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this monastery?')) return;
    const { error } = await supabase.from('monasteries').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Deleted');
    load();
  };

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-10"><div className="h-64 bg-gray-100 rounded-2xl animate-pulse" /></div>;
  if (!isAdmin) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin" className="text-gray-500 hover:text-[#1a2744]"><ChevronLeft size={20} /></Link>
        <h1 className="flex-1 text-3xl font-bold text-[#1a2744]">Manage Monasteries</h1>
        <button onClick={openCreate} className="flex items-center gap-2 bg-[#1a2744] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#8B1A1A] transition-colors">
          <Plus size={16} /> Add New
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Name', 'Region', 'Type', 'Popularity', 'Actions'].map(h => (
              <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {monasteries.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-gray-400">No monasteries yet</td></tr>
            )}
            {monasteries.map(m => (
              <tr key={m.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3 font-medium text-[#1a2744]">{m.name}</td>
                <td className="px-5 py-3 text-gray-500">{m.region}</td>
                <td className="px-5 py-3"><span className="bg-[#D4AF37]/10 text-[#1a2744] px-2 py-0.5 rounded-full text-xs">{m.type}</span></td>
                <td className="px-5 py-3 text-gray-500">{m.popularity}</td>
                <td className="px-5 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(m)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg"><Pencil size={14} /></button>
                    <button onClick={() => handleDelete(m.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl p-6 my-4">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-[#1a2744] text-xl">{editing ? 'Edit' : 'Add'} Monastery</h3>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: 'Name', key: 'name', required: true },
                { label: 'Type', key: 'type', type: 'select', options: ['Buddhist', 'Tibetan', 'Sikkimese', 'Other'] },
                { label: 'Region', key: 'region', type: 'select', options: ['North', 'South', 'East', 'West', 'Gangtok'] },
                { label: 'Address', key: 'address' },
                { label: 'Latitude', key: 'latitude', required: true },
                { label: 'Longitude', key: 'longitude', required: true },
                { label: 'Established', key: 'established' },
                { label: 'Entry Fee', key: 'entry_fee' },
                { label: 'Images (comma-separated URLs)', key: 'images', span: true },
                { label: 'Tags (comma-separated)', key: 'tags', span: true },
                { label: 'Description', key: 'description', type: 'textarea', span: true, required: true },
                { label: 'History', key: 'history', type: 'textarea', span: true },
                { label: 'Architecture', key: 'architecture', type: 'textarea', span: true },
              ].map(f => (
                <div key={f.key} className={f.span ? 'md:col-span-2' : ''}>
                  <label className="text-xs font-medium text-gray-600 block mb-1">{f.label}</label>
                  {f.type === 'select' ? (
                    <select value={form[f.key]} onChange={e => setForm((p: any) => ({ ...p, [f.key]: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]">
                      {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : f.type === 'textarea' ? (
                    <textarea value={form[f.key]} onChange={e => setForm((p: any) => ({ ...p, [f.key]: e.target.value }))} rows={3} required={f.required} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744] resize-none" />
                  ) : (
                    <input value={form[f.key]} onChange={e => setForm((p: any) => ({ ...p, [f.key]: e.target.value }))} required={f.required} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
                  )}
                </div>
              ))}
              <div className="md:col-span-2 flex gap-3 justify-end mt-2">
                <button type="button" onClick={() => setModal(false)} className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={saving} className="px-6 py-2.5 bg-[#1a2744] text-white rounded-xl text-sm font-medium hover:bg-[#8B1A1A] disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
