'use client';
import { useState, useRef } from 'react';
import { Play, Pause, Volume2 } from 'lucide-react';

interface AudioGuide { title: string; language: string; url: string; }

export default function AudioPlayer({ guides }: { guides: AudioGuide[] }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play(); setPlaying(true); }
  };

  const select = (i: number) => {
    setCurrent(i);
    setPlaying(false);
    setTimeout(() => { audioRef.current?.load(); }, 50);
  };

  if (!guides?.length) return null;

  return (
    <div className="bg-[#1a2744] rounded-2xl p-5 text-white">
      <div className="flex items-center gap-2 mb-4">
        <Volume2 size={18} className="text-[#D4AF37]" />
        <h3 className="font-semibold">Audio Guide</h3>
      </div>
      <div className="flex gap-2 flex-wrap mb-4">
        {guides.map((g, i) => (
          <button
            key={i}
            onClick={() => select(i)}
            className={`text-xs px-3 py-1.5 rounded-full transition-colors ${i === current ? 'bg-[#D4AF37] text-[#1a2744] font-bold' : 'bg-white/10 hover:bg-white/20'}`}
          >
            {g.language}
          </button>
        ))}
      </div>
      <p className="text-sm text-gray-300 mb-3">{guides[current].title}</p>
      <audio ref={audioRef} className="w-full" controls onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
        <source src={guides[current].url} />
        Your browser does not support audio.
      </audio>
    </div>
  );
}
