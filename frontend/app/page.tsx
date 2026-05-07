import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import MonasteryCard from '@/components/MonasteryCard';
import { MapPin, BookOpen, Music, Calendar, ArrowRight } from 'lucide-react';
import ContextImage from '@/components/ContextImage';
import { CONTEXT_IMAGES, getEventImage, getMonasteryImages } from '@/lib/contextImages';

// Server-side Supabase client (uses anon key — public data only)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function getFeatured() {
  const { data } = await supabase
    .from('monasteries')
    .select('*, monastery_media(type, url)')
    .order('popularity', { ascending: false })
    .limit(3);
  return (data || []).map(m => ({
    ...m,
    _id: m.id,
    images: getMonasteryImages(m.name, m.monastery_media?.filter((x: any) => x.type === 'image').map((x: any) => x.url) || []),
    location: { region: m.region, address: m.address },
    coordinates: { lat: m.latitude, lng: m.longitude },
    tags: m.tags || [],
    entryFee: m.entry_fee,
  }));
}

async function getUpcomingEvents() {
  const { data } = await supabase
    .from('events')
    .select('*, monasteries(name)')
    .gte('date', new Date().toISOString())
    .order('date', { ascending: true })
    .limit(3);
  return data || [];
}

export default async function HomePage() {
  const [monasteries, events] = await Promise.all([getFeatured(), getUpcomingEvents()]);

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${CONTEXT_IMAGES.hero}')` }} />
        <div className="absolute inset-0 hero-gradient" />
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <div className="inline-block bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-sm px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm">
            🏯 Digital Heritage Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Monastery<span className="text-[#D4AF37]">360</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-4 font-light">
            A Digital Heritage Platform for Sikkim's Monasteries
          </p>
          <p className="text-gray-300 mb-10 max-w-2xl mx-auto">
            Explore ancient monasteries virtually — with interactive maps, digital archives, audio guides, and cultural events.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/monasteries" className="bg-[#D4AF37] text-[#1a2744] px-8 py-3.5 rounded-full font-bold text-lg hover:bg-yellow-400 transition-all hover:scale-105">
              Explore Monasteries
            </Link>
            <Link href="/map" className="border-2 border-white text-white px-8 py-3.5 rounded-full font-semibold text-lg hover:bg-white hover:text-[#1a2744] transition-all">
              View on Map
            </Link>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center pt-2">
            <div className="w-1 h-3 bg-white/70 rounded-full" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#1a2744] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[['40+', 'Monasteries'], ['200+', 'Archive Items'], ['15+', 'Annual Events'], ['5', 'Regions']].map(([n, l]) => (
            <div key={l}>
              <div className="text-3xl font-bold text-[#D4AF37]">{n}</div>
              <div className="text-gray-300 text-sm mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] mb-3">Discover the Platform</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Everything you need to explore Sikkim's monastic heritage</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: <MapPin size={28} />, title: 'Interactive Map', desc: 'Geo-tagged monasteries on a live map with detailed previews.', href: '/map', color: 'bg-blue-50 text-blue-600' },
            { icon: <BookOpen size={28} />, title: 'Digital Archives', desc: 'Browse manuscripts, murals, and historical documents.', href: '/archives', color: 'bg-amber-50 text-amber-600' },
            { icon: <Music size={28} />, title: 'Audio Guides', desc: 'Multi-language audio tours for each monastery.', href: '/monasteries', color: 'bg-green-50 text-green-600' },
            { icon: <Calendar size={28} />, title: 'Cultural Events', desc: 'Festivals, ceremonies, and workshops with booking.', href: '/events', color: 'bg-red-50 text-red-600' },
          ].map(f => (
            <Link key={f.title} href={f.href}>
              <div className="card-hover bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full">
                <div className={`w-14 h-14 rounded-2xl ${f.color} flex items-center justify-center mb-4`}>{f.icon}</div>
                <h3 className="font-bold text-[#1a2744] text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Monasteries */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-[#1a2744]">Featured Monasteries</h2>
              <p className="text-gray-500 mt-1">Most visited sacred sites in Sikkim</p>
            </div>
            <Link href="/monasteries" className="flex items-center gap-1 text-[#FF6B35] font-medium hover:gap-2 transition-all">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {monasteries.map((m: any) => <MonasteryCard key={m.id} monastery={m} />)}
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      {events.length > 0 && (
        <section className="py-16 px-4 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-[#1a2744]">Upcoming Events</h2>
              <p className="text-gray-500 mt-1">Festivals and ceremonies at Sikkim's monasteries</p>
            </div>
            <Link href="/events" className="flex items-center gap-1 text-[#FF6B35] font-medium hover:gap-2 transition-all">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {events.map((e: any) => (
              <Link key={e.id} href={`/events/${e.id}`}>
                <div className="card-hover bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                  <ContextImage
                    src={getEventImage(e.category, e.title, e.monasteries?.name, e.image)}
                    fallback={CONTEXT_IMAGES.genericEvent}
                    alt={e.title}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-4">
                    <span className="text-xs bg-[#FF6B35]/10 text-[#FF6B35] px-2 py-0.5 rounded-full font-medium">{e.category}</span>
                    <h3 className="font-bold text-[#1a2744] mt-2 mb-1">{e.title}</h3>
                    <p className="text-gray-500 text-sm">{new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-r from-[#1a2744] to-[#8B1A1A] text-white text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Start Your Virtual Journey</h2>
        <p className="text-gray-300 mb-8 max-w-xl mx-auto">
          Create an account to save favorites, write reviews, and book cultural events.
        </p>
        <Link href="/auth/register" className="bg-[#D4AF37] text-[#1a2744] px-10 py-4 rounded-full font-bold text-lg hover:bg-yellow-400 transition-all hover:scale-105 inline-block">
          Join Monastery360
        </Link>
      </section>
    </div>
  );
}
