'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Menu, X, Mountain, User, LogOut } from 'lucide-react';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/monasteries', label: 'Explore' },
  { href: '/map', label: 'Map' },
  { href: '/archives', label: 'Archives' },
  { href: '/events', label: 'Events' },
];

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-[#1a2744] text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Mountain className="text-[#D4AF37]" size={24} />
          <span className="text-[#D4AF37]">Monastery</span>
          <span className="text-white">360</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {navLinks.map(l => (
            <Link key={l.href} href={l.href} className="text-sm hover:text-[#D4AF37] transition-colors">
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className="text-sm text-[#FF6B35] hover:text-[#D4AF37] transition-colors font-medium">
              Admin
            </Link>
          )}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-300 flex items-center gap-1">
                <User size={14} /> {user.name}
              </span>
              <button onClick={logout} className="flex items-center gap-1 text-sm text-gray-300 hover:text-red-400 transition-colors">
                <LogOut size={14} /> Logout
              </button>
            </div>
          ) : (
            <>
              <Link href="/auth/login" className="text-sm hover:text-[#D4AF37] transition-colors">Login</Link>
              <Link href="/auth/register" className="bg-[#D4AF37] text-[#1a2744] px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-yellow-400 transition-colors">
                Register
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-[#1a2744] border-t border-white/10 px-4 py-4 flex flex-col gap-4">
          {navLinks.map(l => (
            <Link key={l.href} href={l.href} className="text-sm hover:text-[#D4AF37]" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          {isAdmin && <Link href="/admin" className="text-sm text-[#FF6B35]" onClick={() => setOpen(false)}>Admin</Link>}
          {user ? (
            <button onClick={() => { logout(); setOpen(false); }} className="text-sm text-left text-red-400">Logout</button>
          ) : (
            <div className="flex gap-4">
              <Link href="/auth/login" className="text-sm" onClick={() => setOpen(false)}>Login</Link>
              <Link href="/auth/register" className="text-sm text-[#D4AF37]" onClick={() => setOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
