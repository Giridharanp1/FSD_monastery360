'use client';
import { useState } from 'react';
import { Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

interface Review {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  created_at: string;
  userId: { name: string };
}

interface Props {
  monasteryId: string;
  reviews: Review[];
  onNewReview: (r: Review) => void;
}

export default function ReviewSection({ monasteryId, reviews, onNewReview }: Props) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setLoading(true);
    try {
      // Check duplicate
      const { data: existing } = await supabase
        .from('reviews')
        .select('id')
        .eq('user_id', user!.id)
        .eq('monastery_id', monasteryId)
        .maybeSingle();

      if (existing) { toast.error('You already reviewed this monastery'); return; }

      const { data, error } = await supabase
        .from('reviews')
        .insert({ user_id: user!.id, monastery_id: monasteryId, rating, comment })
        .select('*, users(id, name)')
        .single();

      if (error) throw error;

      // Increment popularity
      await supabase.rpc('increment_popularity', { monastery_id_input: monasteryId });

      onNewReview({
        ...data,
        _id: data.id,
        userId: data.users ? { name: data.users.name } : { name: user!.name },
      });
      setComment('');
      toast.success('Review submitted!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <h3 className="text-xl font-bold text-[#1a2744]">Reviews</h3>
        {avg && (
          <div className="flex items-center gap-1 bg-[#D4AF37]/10 px-3 py-1 rounded-full">
            <Star size={14} className="text-[#D4AF37]" fill="currentColor" />
            <span className="font-bold text-[#1a2744]">{avg}</span>
            <span className="text-gray-500 text-sm">({reviews.length})</span>
          </div>
        )}
      </div>

      {user && (
        <form onSubmit={submit} className="bg-gray-50 rounded-2xl p-5 mb-6">
          <p className="font-medium text-[#1a2744] mb-3">Write a Review</p>
          <div className="flex gap-1 mb-3">
            {[1, 2, 3, 4, 5].map(s => (
              <button key={s} type="button" onClick={() => setRating(s)}>
                <Star size={22} className={s <= rating ? 'text-[#D4AF37]' : 'text-gray-300'} fill={s <= rating ? 'currentColor' : 'none'} />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Share your experience..."
            rows={3}
            className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#1a2744]"
          />
          <button type="submit" disabled={loading}
            className="mt-3 bg-[#1a2744] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#8B1A1A] transition-colors disabled:opacity-50">
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      )}

      {!user && (
        <div className="bg-gray-50 rounded-2xl p-4 mb-6 text-sm text-gray-500 text-center">
          <a href="/auth/login" className="text-[#FF6B35] font-medium hover:underline">Login</a> to write a review
        </div>
      )}

      <div className="flex flex-col gap-4">
        {reviews.length === 0 && <p className="text-gray-500 text-sm">No reviews yet. Be the first!</p>}
        {reviews.map(r => (
          <div key={r._id || (r as any).id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-[#1a2744]">{r.userId?.name || 'Anonymous'}</span>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star key={s} size={13} className={s <= r.rating ? 'text-[#D4AF37]' : 'text-gray-200'} fill={s <= r.rating ? 'currentColor' : 'none'} />
                ))}
              </div>
            </div>
            <p className="text-gray-600 text-sm">{r.comment}</p>
            <p className="text-gray-400 text-xs mt-2">{new Date(r.created_at || r.createdAt).toLocaleDateString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
