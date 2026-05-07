'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AudioPlayer from '@/components/AudioPlayer';
import ReviewSection from '@/components/ReviewSection';
import { useRealtimeReviews } from '@/lib/useRealtimeReviews';
import { MapPin, Calendar, Tag, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import ContextImage from '@/components/ContextImage';
import { getMonasteryImages } from '@/lib/contextImages';

export default function MonasteryDetailPage() {
  const { id } = useParams();
  const [monastery, setMonastery] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [imgIdx, setImgIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [{ data: m }, { data: r }] = await Promise.all([
          supabase.from('monasteries').select('*, monastery_media(type, url, title, language)').eq('id', id).single(),
          supabase.from('reviews').select('*, users(id, name)').eq('monastery_id', id).order('created_at', { ascending: false }),
        ]);
        if (m) setMonastery({
          ...m,
          _id: m.id,
          images: getMonasteryImages(m.name, m.monastery_media?.filter((x: any) => x.type === 'image').map((x: any) => x.url) || []),
          audioGuides: m.monastery_media?.filter((x: any) => x.type === 'audio').map((x: any) => ({ url: x.url, title: x.title || 'Audio Guide', language: x.language || 'English' })) || [],
          location: { region: m.region, address: m.address },
          coordinates: { lat: m.latitude, lng: m.longitude },
          tags: m.tags || [],
          entryFee: m.entry_fee,
          nearbyAttractions: m.nearby_attractions || [],
        });
        setReviews((r || []).map(rv => ({
          ...rv,
          _id: rv.id,
          userId: rv.users ? { _id: rv.users.id, name: rv.users.name } : { name: 'Anonymous' },
        })));
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  useRealtimeReviews(id as string, (newReview) => {
    setReviews(prev => prev.find(r => r.id === newReview.id) ? prev : [newReview, ...prev]);
  });

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="h-96 bg-gray-100 rounded-2xl animate-pulse mb-6" />
      <div className="h-8 bg-gray-100 rounded animate-pulse mb-4 w-1/2" />
      <div className="h-4 bg-gray-100 rounded animate-pulse mb-2" />
      <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4" />
    </div>
  );

  if (!monastery) return <div className="text-center py-20 text-gray-400">Monastery not found.</div>;

  const imgs = monastery.images || [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link href="/monasteries" className="flex items-center gap-1 text-gray-500 hover:text-[#1a2744] text-sm mb-6 transition-colors">
        <ChevronLeft size={16} /> Back to Monasteries
      </Link>

      {imgs.length > 0 && (
        <div className="relative rounded-3xl overflow-hidden h-80 md:h-[480px] mb-8 bg-gray-200">
          <ContextImage src={imgs[imgIdx]} fallback={imgs[0]} alt={monastery.name} className="w-full h-full object-cover" />
          {imgs.length > 1 && (
            <>
              <button onClick={() => setImgIdx(i => (i - 1 + imgs.length) % imgs.length)} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60">
                <ChevronLeft size={20} />
              </button>
              <button onClick={() => setImgIdx(i => (i + 1) % imgs.length)} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60">
                <ChevronRight size={20} />
              </button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {imgs.map((_: any, i: number) => (
                  <button key={i} onClick={() => setImgIdx(i)} className={`w-2 h-2 rounded-full transition-colors ${i === imgIdx ? 'bg-white' : 'bg-white/40'}`} />
                ))}
              </div>
            </>
          )}
          <div className="absolute top-4 right-4 bg-[#D4AF37] text-[#1a2744] text-sm font-bold px-3 py-1 rounded-full">
            {monastery.type}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h1 className="text-3xl md:text-4xl font-bold text-[#1a2744] mb-3">{monastery.name}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
            <span className="flex items-center gap-1"><MapPin size={14} /> {monastery.address || monastery.region + ' Sikkim'}</span>
            {monastery.established && <span className="flex items-center gap-1"><Calendar size={14} /> Est. {monastery.established}</span>}
            <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full">Entry: {monastery.entry_fee}</span>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {monastery.tags?.map((t: string) => (
              <span key={t} className="flex items-center gap-1 bg-orange-50 text-[#FF6B35] text-xs px-3 py-1 rounded-full">
                <Tag size={10} /> {t}
              </span>
            ))}
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-bold text-[#1a2744] mb-3">About</h2>
            <p className="text-gray-600 leading-relaxed">{monastery.description}</p>
            {monastery.history && (
              <>
                <h2 className="text-xl font-bold text-[#1a2744] mt-6 mb-3">History</h2>
                <p className="text-gray-600 leading-relaxed">{monastery.history}</p>
              </>
            )}
            {monastery.architecture && (
              <>
                <h2 className="text-xl font-bold text-[#1a2744] mt-6 mb-3">Architecture</h2>
                <p className="text-gray-600 leading-relaxed">{monastery.architecture}</p>
              </>
            )}
          </div>

          {monastery.audioGuides?.length > 0 && (
            <div className="mb-8"><AudioPlayer guides={monastery.audioGuides} /></div>
          )}

          <ReviewSection
            monasteryId={monastery.id}
            reviews={reviews}
            onNewReview={(r) => setReviews(prev => [r, ...prev])}
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold text-[#1a2744]">Location</h3>
            </div>
            <iframe
              title="map"
              width="100%"
              height="220"
              loading="lazy"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${monastery.longitude - 0.05},${monastery.latitude - 0.05},${monastery.longitude + 0.05},${monastery.latitude + 0.05}&layer=mapnik&marker=${monastery.latitude},${monastery.longitude}`}
              className="border-0"
            />
            <div className="p-3">
              <a href={`https://www.openstreetmap.org/?mlat=${monastery.latitude}&mlon=${monastery.longitude}#map=14/${monastery.latitude}/${monastery.longitude}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-[#1a2744] hover:text-[#FF6B35] transition-colors">
                <ExternalLink size={13} /> Open in Maps
              </a>
            </div>
          </div>

          {monastery.nearbyAttractions?.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <h3 className="font-bold text-[#1a2744] mb-3">Nearby Attractions</h3>
              <div className="flex flex-col gap-2">
                {monastery.nearbyAttractions.map((a: any) => (
                  <div key={a.name} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">{a.name}</span>
                    <span className="text-gray-400 text-xs">{a.distance}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
