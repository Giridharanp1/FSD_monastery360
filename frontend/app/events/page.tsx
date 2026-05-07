'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Calendar, MapPin, Users } from 'lucide-react';
import ContextImage from '@/components/ContextImage';
import { CONTEXT_IMAGES, getEventImage } from '@/lib/contextImages';

const CATEGORIES = ['', 'Festival', 'Ceremony', 'Tour', 'Workshop', 'Other'];

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [category, setCategory] = useState('');
  const [upcoming, setUpcoming] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        let q = supabase
          .from('events')
          .select('*, monasteries(id, name, region)')
          .order('date', { ascending: true });

        if (category) q = q.eq('category', category);
        if (upcoming) q = q.gte('date', new Date().toISOString());

        const { data, error } = await q;
        if (error) throw error;

        setEvents((data || []).map(e => ({
          ...e,
          _id: e.id,
          monasteryId: e.monasteries ? { _id: e.monasteries.id, name: e.monasteries.name } : null,
          bookingLimit: e.booking_limit,
          bookedCount: e.booked_count,
          isFree: e.is_free,
        })));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [category, upcoming]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#1a2744] mb-2">Cultural Events</h1>
        <p className="text-gray-500">Festivals, ceremonies, and workshops at Sikkim's monasteries</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-8 flex flex-wrap gap-4 items-center">
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${category === c ? 'bg-[#1a2744] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {c || 'All'}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-600 ml-auto cursor-pointer">
          <input type="checkbox" checked={upcoming} onChange={e => setUpcoming(e.target.checked)} className="rounded" />
          Upcoming only
        </label>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => <div key={i} className="h-72 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Calendar size={48} className="mx-auto mb-4 opacity-30" />
          <p>No events found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(e => {
            const date = new Date(e.date);
            const isPast = date < new Date();
            return (
              <Link key={e.id} href={`/events/${e.id}`}>
                <div className={`card-hover bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 ${isPast ? 'opacity-70' : ''}`}>
                  <ContextImage
                    src={getEventImage(e.category, e.title, e.monasteryId?.name, e.image)}
                    fallback={CONTEXT_IMAGES.genericEvent}
                    alt={e.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs bg-[#FF6B35]/10 text-[#FF6B35] px-2 py-0.5 rounded-full font-medium">{e.category}</span>
                      {isPast
                        ? <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Past</span>
                        : <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">Upcoming</span>}
                    </div>
                    <h3 className="font-bold text-[#1a2744] text-lg mb-2">{e.title}</h3>
                    <div className="flex flex-col gap-1.5 text-sm text-gray-500">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} />
                        {date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                      {e.monasteryId && (
                        <span className="flex items-center gap-1.5"><MapPin size={13} /> {e.monasteryId.name}</span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Users size={13} /> {e.booking_limit - e.booked_count} seats left
                      </span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="font-bold text-[#1a2744]">{e.is_free ? 'Free' : `₹${e.price}`}</span>
                      <span className="text-sm text-[#FF6B35] font-medium">{isPast ? 'View Details' : 'Book Now ->'}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
