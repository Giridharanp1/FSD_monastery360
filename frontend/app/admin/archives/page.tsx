'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, X, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const EMPTY = { title: '', description: '', type: 'image', file_url: '', thumbnail_url: '', monastery_id: '', tags: '', year: '' };

export default function AdminArchivesPage() {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();
  const [archives, setArchives] = useState<any[]>([]);
  const [monasteries, setMonasteries] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!isAdmin) { router.push('/'); return; }
    load();
    supabase.from('monasteries').select('id, name').order('name').then(({ data }) => setMonasteries(data || []));
  }, [isAdmin, loading]);

  const load = async () => {
    const { data } = await supabase.from('archives').select('*, monasteries(id, name)').order('created_at', { ascending: false });
    setArchives(data || []);
  };

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (a: any) => {
    setEditing(a);
    setForm({ title: a.title, description: a.description || '', type: a.type, file_url: a.file_url, thumbnail_url: a.thumbnail_url || '', monastery_id: a.monastery_id || '', tags: (a.tags || []).join(', '), year: a.year || '' });
    setModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title, description: form.description, type: form.type,
        file_url: form.file_url, thumbnail_url: form.thumbnail_url,
        monastery_id: form.monastery_id || null,
        tags: form.tags.split(',').map((s: string) => s.trim()).filter(Boolean),
        year: form.year || null,
      };
      if (editing) {
        const { error } = await supabase.from('archives').update(payload).eq('id', editing.id);
        if (error) throw error;
        toast.success('Updated!');
      } else {
        const { error } = await supabase.from('archives').insert(payload);
        if (error) throw error;
        toast.success('Created!');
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
    if (!confirm('Delete this archive?')) return;
    const { error } = await supabase.from('archives').delete().eq('id', id);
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
        <h1 className="flex-1 text-3xl font-bold text-[#1a2744]">Manage Archives</h1>
        <button onClick={openCreate} className="flex items-center gap-2 bg-[#1a2744] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#8B1A1A] transition-colors">
          <Plus size={16} /> Add New
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Title', 'Type', 'Monastery', 'Year', 'Actions'].map(h => (
              <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {archives.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-gray-400">No archives yet</td></tr>}
            {archives.map(a => (
              <tr key={a.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-5 py-3 font-medium text-[#1a2744]">{a.title}</td>
                <td className="px-5 py-3"><span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full text-xs capitalize">{a.type}</span></td>
                <td className="px-5 py-3 text-gray-500">{a.monasteries?.name || '—'}</td>
                <td className="px-5 py-3 text-gray-500">{a.year || '—'}</td>
                <td className="px-5 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(a)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg"><Pencil size={14} /></button>
                    <button onClick={() => handleDelete(a.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-auto">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 my-4">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-[#1a2744] text-xl">{editing ? 'Edit' : 'Add'} Archive</h3>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Title</label>
                <input required value={form.title} onChange={e => setForm((p: any) => ({ ...p, title: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Type</label>
                  <select value={form.type} onChange={e => setForm((p: any) => ({ ...p, type: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]">
                    {['image', 'pdf', 'audio', 'manuscript', 'mural'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Year</label>
                  <input value={form.year} onChange={e => setForm((p: any) => ({ ...p, year: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Monastery</label>
                <select value={form.monastery_id} onChange={e => setForm((p: any) => ({ ...p, monastery_id: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]">
                  <option value="">None</option>
                  {monasteries.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">File URL</label>
                <input required value={form.file_url} onChange={e => setForm((p: any) => ({ ...p, file_url: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Tags (comma-separated)</label>
                <input value={form.tags} onChange={e => setForm((p: any) => ({ ...p, tags: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm((p: any) => ({ ...p, description: e.target.value }))} rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744] resize-none" />
              </div>
              <div className="flex gap-3 justify-end">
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
