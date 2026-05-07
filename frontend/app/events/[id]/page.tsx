'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Calendar, MapPin, Users, ChevronLeft, X } from 'lucide-react';
import toast from 'react-hot-toast';
import ContextImage from '@/components/ContextImage';
import { CONTEXT_IMAGES, getEventImage } from '@/lib/contextImages';

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', seats: 1 });
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('events')
      .select('*, monasteries(id, name, region, latitude, longitude)')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (data) setEvent(data);
        setLoading(false);
      });
  }, [id]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBooking(true);
    try {
      // Check duplicate
      const { data: existing } = await supabase
        .from('event_bookings')
        .select('id')
        .eq('event_id', id)
        .eq('email', form.email)
        .maybeSingle();

      if (existing) { toast.error('Already booked with this email'); return; }

      const seatsLeft = event.booking_limit - (event.booked_count || 0);
      if (form.seats < 1) { toast.error('Select at least one seat'); return; }
      if (form.seats > seatsLeft) { toast.error('Not enough seats available'); return; }

      // Insert booking
      const { error: bookErr } = await supabase.from('event_bookings').insert({
        event_id: id,
        name: form.name,
        email: form.email,
        seats: form.seats,
      });
      if (bookErr) throw bookErr;

      // Update booked_count
      await supabase.from('events').update({ booked_count: (event.booked_count || 0) + form.seats }).eq('id', id);

      setEvent((prev: any) => ({ ...prev, booked_count: (prev.booked_count || 0) + form.seats }));
      toast.success('Booking confirmed!');
      setShowBooking(false);
    } catch (err: any) {
      toast.error(err.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-10"><div className="h-96 bg-gray-100 rounded-2xl animate-pulse" /></div>;
  if (!event) return <div className="text-center py-20 text-gray-400">Event not found.</div>;

  const date = new Date(event.date);
  const seatsLeft = event.booking_limit - (event.booked_count || 0);
  const isPast = date < new Date();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/events" className="flex items-center gap-1 text-gray-500 hover:text-[#1a2744] text-sm mb-6 transition-colors">
        <ChevronLeft size={16} /> Back to Events
      </Link>

      <ContextImage
        src={getEventImage(event.category, event.title, event.monasteries?.name, event.image)}
        fallback={CONTEXT_IMAGES.genericEvent}
        alt={event.title}
        className="w-full h-72 object-cover rounded-3xl mb-8"
      />

      <div className="flex flex-wrap gap-2 mb-4">
        <span className="bg-[#FF6B35]/10 text-[#FF6B35] text-sm px-3 py-1 rounded-full font-medium">{event.category}</span>
        {isPast
          ? <span className="bg-gray-100 text-gray-500 text-sm px-3 py-1 rounded-full">Past Event</span>
          : <span className="bg-green-50 text-green-600 text-sm px-3 py-1 rounded-full">Upcoming</span>}
      </div>

      <h1 className="text-3xl md:text-4xl font-bold text-[#1a2744] mb-6">{event.title}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-50 rounded-2xl p-4">
          <Calendar size={18} className="text-[#FF6B35] mb-2" />
          <p className="text-xs text-gray-400 mb-1">Date</p>
          <p className="font-semibold text-[#1a2744] text-sm">{date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        {event.monasteries && (
          <div className="bg-gray-50 rounded-2xl p-4">
            <MapPin size={18} className="text-[#FF6B35] mb-2" />
            <p className="text-xs text-gray-400 mb-1">Location</p>
            <Link href={`/monasteries/${event.monasteries.id}`} className="font-semibold text-[#1a2744] text-sm hover:text-[#FF6B35]">
              {event.monasteries.name}
            </Link>
          </div>
        )}
        <div className="bg-gray-50 rounded-2xl p-4">
          <Users size={18} className="text-[#FF6B35] mb-2" />
          <p className="text-xs text-gray-400 mb-1">Availability</p>
          <p className="font-semibold text-[#1a2744] text-sm">{seatsLeft} / {event.booking_limit} seats</p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-bold text-[#1a2744] mb-3">About this Event</h2>
        <p className="text-gray-600 leading-relaxed">{event.description}</p>
      </div>

      <div className="bg-gradient-to-r from-[#1a2744] to-[#8B1A1A] rounded-2xl p-6 text-white flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="text-gray-300 text-sm">Entry Fee</p>
          <p className="text-2xl font-bold">{event.is_free ? 'Free' : `₹${event.price}`}</p>
        </div>
        {!isPast && seatsLeft > 0 ? (
          <button onClick={() => setShowBooking(true)} className="bg-[#D4AF37] text-[#1a2744] px-8 py-3 rounded-full font-bold hover:bg-yellow-400 transition-colors">
            Book Now
          </button>
        ) : (
          <span className="bg-white/20 px-6 py-3 rounded-full text-sm">{isPast ? 'Event Ended' : 'Fully Booked'}</span>
        )}
      </div>

      {showBooking && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-[#1a2744] text-xl">Book Your Spot</h3>
              <button onClick={() => setShowBooking(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleBook} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Full Name</label>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" placeholder="Your name" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Email</label>
                <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" placeholder="your@email.com" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Number of Seats</label>
                <input type="number" min={1} max={Math.min(10, seatsLeft)} value={form.seats}
                  onChange={e => setForm(f => ({ ...f, seats: Number(e.target.value) }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]" />
              </div>
              <button type="submit" disabled={booking} className="bg-[#1a2744] text-white py-3 rounded-xl font-bold hover:bg-[#8B1A1A] transition-colors disabled:opacity-50">
                {booking ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
