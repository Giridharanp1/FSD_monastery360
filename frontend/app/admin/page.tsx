'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Building2, BookOpen, Calendar, MessageSquare, ArrowRight } from 'lucide-react';

export default function AdminDashboard() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ monasteries: 0, archives: 0, events: 0, reviews: 0 });

  useEffect(() => {
    if (loading) return;
    if (!user) { router.push('/auth/login'); return; }
    if (!isAdmin) { router.push('/'); return; }

    Promise.all([
      supabase.from('monasteries').select('*', { count: 'exact', head: true }),
      supabase.from('archives').select('*', { count: 'exact', head: true }),
      supabase.from('events').select('*', { count: 'exact', head: true }),
      supabase.from('reviews').select('*', { count: 'exact', head: true }),
    ]).then(([m, a, e, r]) => {
      setStats({ monasteries: m.count || 0, archives: a.count || 0, events: e.count || 0, reviews: r.count || 0 });
    });
  }, [user, isAdmin, loading, router]);

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array(4).fill(0).map((_, i) => <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />)}
      </div>
    </div>
  );

  if (!isAdmin) return null;

  const cards = [
    { label: 'Monasteries', value: stats.monasteries, icon: Building2, href: '/admin/monasteries', color: 'bg-blue-50 text-blue-600' },
    { label: 'Archives',    value: stats.archives,    icon: BookOpen,   href: '/admin/archives',    color: 'bg-amber-50 text-amber-600' },
    { label: 'Events',      value: stats.events,      icon: Calendar,   href: '/admin/events',      color: 'bg-green-50 text-green-600' },
    { label: 'Reviews',     value: stats.reviews,     icon: MessageSquare, href: '#',              color: 'bg-red-50 text-red-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#1a2744]">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map(c => (
          <Link key={c.label} href={c.href}>
            <div className="card-hover bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className={`w-12 h-12 rounded-xl ${c.color} flex items-center justify-center mb-4`}>
                <c.icon size={22} />
              </div>
              <p className="text-3xl font-bold text-[#1a2744]">{c.value}</p>
              <p className="text-gray-500 text-sm mt-1">{c.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Manage Monasteries', desc: 'Add, edit, or remove monastery listings', href: '/admin/monasteries', icon: Building2 },
          { title: 'Manage Archives',    desc: 'Upload and organize digital archive items', href: '/admin/archives',    icon: BookOpen },
          { title: 'Manage Events',      desc: 'Create and manage cultural events',         href: '/admin/events',      icon: Calendar },
        ].map(item => (
          <Link key={item.title} href={item.href}>
            <div className="card-hover bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-start gap-4">
              <div className="w-10 h-10 bg-[#1a2744]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <item.icon size={18} className="text-[#1a2744]" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-[#1a2744] mb-1">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
              <ArrowRight size={16} className="text-gray-400 mt-1" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
