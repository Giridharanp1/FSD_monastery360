'use client';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import MonasteryCard from '@/components/MonasteryCard';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { getMonasteryImages } from '@/lib/contextImages';

const REGIONS = ['', 'North', 'South', 'East', 'West', 'Gangtok'];
const TYPES = ['', 'Buddhist', 'Tibetan', 'Sikkimese', 'Other'];
const LIMIT = 9;

export default function MonasteriesPage() {
  const [monasteries, setMonasteries] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('');
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const offset = (page - 1) * LIMIT;
      let q = supabase
        .from('monasteries')
        .select('*, monastery_media(type, url)', { count: 'exact' })
        .order('popularity', { ascending: false })
        .range(offset, offset + LIMIT - 1);

      if (search) q = q.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
      if (region) q = q.eq('region', region);
      if (type) q = q.eq('type', type);

      const { data, count, error } = await q;
      if (error) throw error;

      setMonasteries((data || []).map(m => ({
        ...m,
        _id: m.id,
        images: getMonasteryImages(m.name, m.monastery_media?.filter((x: any) => x.type === 'image').map((x: any) => x.url) || []),
        location: { region: m.region, address: m.address },
        coordinates: { lat: m.latitude, lng: m.longitude },
        tags: m.tags || [],
        entryFee: m.entry_fee,
      })));
      setTotal(count || 0);
    } finally {
      setLoading(false);
    }
  }, [page, search, region, type]);

  useEffect(() => { load(); }, [load]);

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#1a2744] mb-2">Explore Monasteries</h1>
        <p className="text-gray-500">Discover {total} sacred sites across Sikkim</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search monasteries..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]"
            />
          </div>
          <select value={region} onChange={e => { setRegion(e.target.value); setPage(1); }} className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]">
            {REGIONS.map(r => <option key={r} value={r}>{r || 'All Regions'}</option>)}
          </select>
          <select value={type} onChange={e => { setType(e.target.value); setPage(1); }} className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]">
            {TYPES.map(t => <option key={t} value={t}>{t || 'All Types'}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => <div key={i} className="bg-gray-100 rounded-2xl h-72 animate-pulse" />)}
        </div>
      ) : monasteries.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <span className="text-5xl block mb-4">🏯</span>
          <p className="text-lg">No monasteries found. Try different filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {monasteries.map(m => <MonasteryCard key={m.id} monastery={m} />)}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-10">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-full border border-gray-200 disabled:opacity-40 hover:bg-gray-50">
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-gray-600">Page {page} of {pages}</span>
          <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="p-2 rounded-full border border-gray-200 disabled:opacity-40 hover:bg-gray-50">
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
