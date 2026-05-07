import Link from 'next/link';
import { Mountain, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#1a2744] text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Mountain className="text-[#D4AF37]" size={20} />
            <span className="text-white font-bold text-lg">Monastery360</span>
          </div>
          <p className="text-sm leading-relaxed">
            A digital heritage platform preserving and promoting the rich monastic culture of Sikkim.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Quick Links</h4>
          <div className="flex flex-col gap-2 text-sm">
            {[['/', 'Home'], ['/monasteries', 'Explore'], ['/map', 'Interactive Map'], ['/archives', 'Archives'], ['/events', 'Events']].map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-[#D4AF37] transition-colors">{label}</Link>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Contact</h4>
          <div className="flex flex-col gap-2 text-sm">
            <span className="flex items-center gap-2"><MapPin size={14} /> Gangtok, Sikkim, India</span>
            <span className="flex items-center gap-2"><Mail size={14} /> info@monastery360.com</span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 text-center py-4 text-xs text-gray-500">
        © {new Date().getFullYear()} Monastery360. All rights reserved.
      </div>
    </footer>
  );
}
