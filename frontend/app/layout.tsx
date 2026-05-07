import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Monastery360 – Digital Heritage Platform for Sikkim',
  description: 'Explore Sikkim monasteries virtually with maps, archives, audio guides, and cultural events.',
  keywords: 'Sikkim, monasteries, Buddhist, heritage, digital archive, Rumtek, Pemayangtse',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <Toaster position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
