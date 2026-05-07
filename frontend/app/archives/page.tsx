'use client';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, FileText, Image, Music, BookOpen, Eye, X } from 'lucide-react';
import ContextImage from '@/components/ContextImage';
import { CONTEXT_IMAGES, getArchiveImage } from '@/lib/contextImages';

const TYPES = ['', 'image', 'pdf', 'audio', 'manuscript', 'mural'];
const TYPE_ICONS: Record<string, any> = { image: Image, pdf: FileText, audio: Music, manuscript: BookOpen, mural: Image };
const LIMIT = 12;

export default function ArchivesPage() {
  const [archives, setArchives] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const offset = (page - 1) * LIMIT;
      let q = supabase
        .from('archives')
        .select('*, monasteries(id, name)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(offset, offset + LIMIT - 1);

      if (search) q = q.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
      if (type) q = q.eq('type', type);

      const { data, count, error } = await q;
      if (error) throw error;

      setArchives((data || []).map(a => ({
        ...a,
        _id: a.id,
        fileUrl: a.file_url,
        thumbnailUrl: a.thumbnail_url || '',
        monasteryId: a.monasteries ? { _id: a.monasteries.id, name: a.monasteries.name } : null,
        tags: a.tags || [],
      })));
      setTotal(count || 0);
    } finally {
      setLoading(false);
    }
  }, [page, search, type]);

  useEffect(() => { load(); }, [load]);

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#1a2744] mb-2">Digital Archives</h1>
        <p className="text-gray-500">{total} items — manuscripts, murals, documents, and more</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-8 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search archives..."
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {TYPES.map(t => (
            <button key={t} onClick={() => { setType(t); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${type === t ? 'bg-[#1a2744] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {t || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => <div key={i} className="h-64 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : archives.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
          <p>No archives found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {archives.map(a => {
            const Icon = TYPE_ICONS[a.type] || FileText;
            return (
              <div key={a.id} className="card-hover bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                <div className="relative h-44 bg-gray-100">
                  {(a.type === 'image' || a.type === 'mural' || a.type === 'manuscript') ? (
                    <ContextImage
                      src={getArchiveImage(a.type, a.title, a.monasteryId?.name, a.fileUrl)}
                      fallback={CONTEXT_IMAGES.genericArchive}
                      alt={a.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1a2744]/10 to-[#8B1A1A]/10">
                      <Icon size={40} className="text-[#1a2744]/30" />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 bg-[#1a2744] text-white text-xs px-2 py-1 rounded-full capitalize">{a.type}</span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-[#1a2744] mb-1 line-clamp-1">{a.title}</h3>
                  {a.monasteryId && <p className="text-xs text-gray-400 mb-1">{a.monasteryId.name}</p>}
                  <p className="text-gray-500 text-sm line-clamp-2 mb-3">{a.description}</p>
                  <button onClick={() => setPreview(a)} className="flex items-center gap-1 text-sm text-[#FF6B35] font-medium hover:text-[#1a2744] transition-colors">
                    <Eye size={14} /> Preview
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded-full text-sm font-medium transition-colors ${p === page ? 'bg-[#1a2744] text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>{p}</button>
          ))}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-bold text-[#1a2744] text-lg">{preview.title}</h3>
              <button onClick={() => setPreview(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-5">
              {(preview.type === 'image' || preview.type === 'mural' || preview.type === 'manuscript') && (
                <ContextImage
                  src={getArchiveImage(preview.type, preview.title, preview.monasteryId?.name, preview.fileUrl)}
                  fallback={CONTEXT_IMAGES.genericArchive}
                  alt={preview.title}
                  className="w-full rounded-xl mb-4"
                />
              )}
              {preview.type === 'pdf' && (
                <iframe src={preview.fileUrl} className="w-full h-96 rounded-xl mb-4" title={preview.title} />
              )}
              {preview.type === 'audio' && (
                <audio controls className="w-full mb-4"><source src={preview.fileUrl} /></audio>
              )}
              <p className="text-gray-600 text-sm">{preview.description}</p>
              {preview.year && <p className="text-gray-400 text-xs mt-2">Year: {preview.year}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
