'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, X, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const EMPTY = { title: '', description: '', date: '', end_date: '', monastery_id: '', booking_limit: 100, category: 'Festival', is_free: true, price: 0, image: '' };

export default function AdminEventsPage() {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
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
    const { data } = await supabase.from('events').select('*, monasteries(id, name)').order('date', { ascending: true });
    setEvents(data || []);
  };

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (e: any) => {
    setEditing(e);
    setForm({
      title: e.title, description: e.description,
      date: e.date ? e.date.split('T')[0] : '',
      end_date: e.end_date ? e.end_date.split('T')[0] : '',
      monastery_id: e.monastery_id || '', booking_limit: e.booking_limit,
      category: e.category, is_free: e.is_free, price: e.price, image: e.image || '',
    });
    setModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title, description: form.description,
        date: new Date(form.date).toISOString(),
        end_date: form.end_date ? new Date(form.end_date).toISOString() : null,
        monastery_id: form.monastery_id,
        booking_limit: Number(form.booking_limit),
        category: form.category, is_free: form.is_free,
        price: Number(form.price) || 0,
        image: form.image || '',
      };
      if (editing) {
        const { error } = await supabase.from('events').update(payload).eq('id', editing.id);
        if (error) throw error;
        toast.success('Updated!');
      } else {
        const { error } = await supabase.from('events').insert({ ...payload, booked_count: 0 });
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
    if (!confirm('Delete this event?')) return;
    const { error } = await supabase.from('events').delete().eq('id', id);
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
        <h1 className="flex-1 text-3xl font-bold text-[#1a2744]">Manage Events</h1>
        <button onClick={openCreate} className="flex items-center gap-2 bg-[#1a2744] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#8B1A1A] transition-colors">
          <Plus size={16} /> Add New
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Title', 'Date', 'Category', 'Monastery', 'Bookings', 'Actions'].map(h => (
              <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {events.length === 0 && <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">No events yet</td></tr>}
            {events.map(e => (
              <tr key={e.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-5 py-3 font-medium text-[#1a2744]">{e.title}</td>
                <td className="px-5 py-3 text-gray-500">{new Date(e.date).toLocaleDateString()}</td>
                <td className="px-5 py-3"><span className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full text-xs">{e.category}</span></td>
                <td className="px-5 py-3 text-gray-500">{e.monasteries?.name || '—'}</td>
                <td className="px-5 py-3 text-gray-500">{e.booked_count} / {e.booking_limit}</td>
                <td className="px-5 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(e)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg"><Pencil size={14} /></button>
                    <button onClick={() => handleDelete(e.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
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
              <h3 className="font-bold text-[#1a2744] text-xl">{editing ? 'Edit' : 'Add'} Event</h3>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Title</label>
                <input required value={form.title} onChange={e => setForm((p: any) => ({ ...p, title: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Date</label>
                  <input required type="date" value={form.date} onChange={e => setForm((p: any) => ({ ...p, date: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">End Date</label>
                  <input type="date" value={form.end_date} onChange={e => setForm((p: any) => ({ ...p, end_date: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Category</label>
                  <select value={form.category} onChange={e => setForm((p: any) => ({ ...p, category: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]">
                    {['Festival', 'Ceremony', 'Tour', 'Workshop', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Booking Limit</label>
                  <input type="number" value={form.booking_limit} onChange={e => setForm((p: any) => ({ ...p, booking_limit: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Monastery</label>
                <select required value={form.monastery_id} onChange={e => setForm((p: any) => ({ ...p, monastery_id: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]">
                  <option value="">Select monastery</option>
                  {monasteries.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.is_free} onChange={e => setForm((p: any) => ({ ...p, is_free: e.target.checked }))} className="rounded" />
                  Free Event
                </label>
                {!form.is_free && (
                  <input type="number" placeholder="Price (₹)" value={form.price} onChange={e => setForm((p: any) => ({ ...p, price: e.target.value }))} className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
                )}
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Image URL</label>
                <input value={form.image} onChange={e => setForm((p: any) => ({ ...p, image: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Description</label>
                <textarea required value={form.description} onChange={e => setForm((p: any) => ({ ...p, description: e.target.value }))} rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744] resize-none" />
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
