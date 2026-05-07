'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { MapPin, X } from 'lucide-react';
import ContextImage from '@/components/ContextImage';
import { getMonasteryImages } from '@/lib/contextImages';

const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-gray-100 animate-pulse flex items-center justify-center"><p className="text-gray-400">Loading map...</p></div>,
});

export default function MapPage() {
  const [monasteries, setMonasteries] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('monasteries')
      .select('id, name, description, region, latitude, longitude, monastery_media(type, url)')
      .then(({ data }) => {
        setMonasteries((data || []).map(m => ({
          ...m,
          _id: m.id,
          images: getMonasteryImages(m.name, m.monastery_media?.filter((x: any) => x.type === 'image').map((x: any) => x.url) || []),
          location: { region: m.region },
          coordinates: { lat: m.latitude, lng: m.longitude },
        })));
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-[#1a2744] mb-2">Interactive Map</h1>
        <p className="text-gray-500">Click on a marker to explore monasteries across Sikkim</p>
      </div>
      <div className="relative rounded-3xl overflow-hidden shadow-lg border border-gray-200" style={{ height: '70vh' }}>
        {loading ? (
          <div className="w-full h-full bg-gray-100 animate-pulse flex items-center justify-center">
            <p className="text-gray-400">Loading monasteries...</p>
          </div>
        ) : (
          <MapView monasteries={monasteries} onSelect={setSelected} />
        )}
        {selected && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-2xl shadow-xl p-4 w-80 z-[1000]">
            <button onClick={() => setSelected(null)} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
              <X size={16} />
            </button>
            <ContextImage src={selected.images?.[0]} alt={selected.name} className="w-full h-32 object-cover rounded-xl mb-3" />
            <h3 className="font-bold text-[#1a2744] text-lg">{selected.name}</h3>
            <p className="text-gray-500 text-sm flex items-center gap-1 mb-2">
              <MapPin size={12} /> {selected.region} Sikkim
            </p>
            <p className="text-gray-600 text-sm line-clamp-2 mb-3">{selected.description}</p>
            <Link href={`/monasteries/${selected.id}`} className="block text-center bg-[#1a2744] text-white py-2 rounded-xl text-sm font-medium hover:bg-[#8B1A1A] transition-colors">
              View Details
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
