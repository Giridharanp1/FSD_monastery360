import Link from 'next/link';
import { MapPin, Star } from 'lucide-react';
import ContextImage from '@/components/ContextImage';
import { getMonasteryImage } from '@/lib/contextImages';

interface Props {
  monastery: {
    _id: string;
    name: string;
    description: string;
    images: string[];
    location: { region: string; address?: string };
    type: string;
    popularity: number;
    tags: string[];
  };
}

export default function MonasteryCard({ monastery }: Props) {
  const image = getMonasteryImage(monastery.name, monastery.images);

  return (
    <Link href={`/monasteries/${monastery._id}`}>
      <div className="card-hover bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 cursor-pointer">
        <div className="relative h-48 w-full bg-gray-200">
          <ContextImage src={image} alt={monastery.name} className="w-full h-full object-cover" />
          <span className="absolute top-3 right-3 bg-[#D4AF37] text-[#1a2744] text-xs font-bold px-2 py-1 rounded-full">
            {monastery.type}
          </span>
        </div>
        <div className="p-4">
          <h3 className="font-bold text-[#1a2744] text-lg mb-1 line-clamp-1">{monastery.name}</h3>
          <div className="flex items-center gap-1 text-gray-500 text-sm mb-2">
            <MapPin size={13} />
            <span>{monastery.location?.region} Sikkim</span>
          </div>
          <p className="text-gray-600 text-sm line-clamp-2 mb-3">{monastery.description}</p>
          <div className="flex items-center justify-between">
            <div className="flex gap-1 flex-wrap">
              {monastery.tags?.slice(0, 2).map(tag => (
                <span key={tag} className="bg-orange-50 text-[#FF6B35] text-xs px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
            <div className="flex items-center gap-1 text-[#D4AF37] text-sm font-medium">
              <Star size={13} fill="currentColor" />
              <span>{monastery.popularity}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
