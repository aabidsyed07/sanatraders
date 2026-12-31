import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Image wrapper with subtle loading shimmer and clean fallback state
 * if a local or external photo has not yet been replaced.
 */
export function SmartImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  containerClassName = '',
  loading = 'lazy',
}: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-slate-200 ${containerClassName}`}>
      {!loaded && !errored && (
        <div className="absolute inset-0 img-skeleton" aria-hidden="true" />
      )}
      {errored ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#161d25] text-slate-400 p-4 text-center">
          <ImageOff className="h-7 w-7 text-amber-500/80 mb-2" aria-hidden="true" />
          <span className="text-xs font-medium text-slate-300">Image placeholder</span>
          <span className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{alt}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={loading}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setErrored(true);
            setLoaded(true);
          }}
          className={`${className} transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
