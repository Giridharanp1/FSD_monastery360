'use client';

import { useState } from 'react';
import { CONTEXT_IMAGES } from '@/lib/contextImages';

interface ContextImageProps {
  src?: string;
  fallback?: string;
  alt: string;
  className?: string;
}

export default function ContextImage({
  src,
  fallback = CONTEXT_IMAGES.genericMonastery,
  alt,
  className = '',
}: ContextImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || fallback);

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (currentSrc !== fallback) setCurrentSrc(fallback);
      }}
    />
  );
}
