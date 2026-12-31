import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Info,
  X,
} from 'lucide-react';
import { GALLERY_CATEGORIES } from '../data/gallery';
import { useStore } from '../store/StoreContext';
import { SmartImage } from './SmartImage';

interface GalleryProps {
  compact?: boolean;
  onViewFullGallery?: () => void;
}

export function Gallery({ compact = false, onViewFullGallery }: GalleryProps) {
  const { gallery } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleItems = useMemo(() => {
    if (compact) return gallery.slice(0, 6);
    if (selectedCategory === 'All') return gallery;
    return gallery.filter((item) => item.category === selectedCategory);
  }, [compact, gallery, selectedCategory]);

  const goPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev - 1 + visibleItems.length) % visibleItems.length;
    });
  }, [visibleItems.length]);

  const goNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % visibleItems.length;
    });
  }, [visibleItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [lightboxIndex, goPrev, goNext]);

  const activeItem = lightboxIndex !== null ? visibleItems[lightboxIndex] : null;

  return (
    <section id="gallery" className="bg-[#f4f6f8] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-3">
              Gallery
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-[#0f1419]">
              Materials &amp;{' '}
              <span className="text-slate-600">Shed Showcase</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Visual preview of roofing sheets, steel materials, industrial sheds, and
              typical shed applications.
            </p>
          </div>

          {compact && onViewFullGallery && (
            <button
              type="button"
              onClick={onViewFullGallery}
              className="self-start md:self-auto inline-flex items-center gap-2 rounded-md bg-[#0f1419] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e2732] transition-colors cursor-pointer shrink-0"
            >
              View Full Gallery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Transparent placeholder image disclaimer */}
        <div className="mb-8 flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs sm:text-sm text-slate-600">
          <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Placeholder imagery:</strong> Current photographs are temporary
            illustrative images representing product categories. They can be replaced with
            actual business photographs in{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-800">
              src/data/gallery.ts
            </code>
            .
          </p>
        </div>

        {/* Category Filter Tabs (Full Gallery Page) */}
        {!compact && (
          <div className="flex flex-wrap gap-2 mb-8">
            {GALLERY_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0f1419] text-amber-400'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-amber-400'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {/* Masonry-feel responsive grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative rounded-xl overflow-hidden bg-[#0f1419] text-left shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer focus-visible:outline-amber-500"
              aria-label={`Open ${item.title} in gallery viewer`}
            >
              <SmartImage
                src={item.image}
                alt={item.imageAlt}
                containerClassName="aspect-[4/3] w-full"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0b0f14]/90 via-[#0b0f14]/25 to-transparent"
                aria-hidden="true"
              />

              <span className="absolute top-3 left-3 inline-flex rounded bg-[#0f1419]/80 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300 border border-white/10">
                {item.category}
              </span>

              <span
                className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                aria-hidden="true"
              >
                <Expand className="h-4 w-4" />
              </span>

              <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                <h3 className="font-display text-xl font-bold uppercase tracking-wide">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-300 line-clamp-2">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close gallery viewer"
            className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {visibleItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next image"
                className="absolute right-3 sm:right-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="relative max-w-4xl w-full rounded-xl overflow-hidden bg-[#0f1419] border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeItem.image}
              alt={activeItem.imageAlt}
              className="w-full max-h-[70vh] object-contain bg-black"
            />
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  {activeItem.category} • {lightboxIndex + 1} / {visibleItems.length}
                </p>
                <h3 className="font-display text-2xl font-bold uppercase tracking-wide">
                  {activeItem.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                  {activeItem.caption}
                </p>
              </div>
              {activeItem.isPlaceholder && (
                <span className="self-start sm:self-center shrink-0 rounded border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-300">
                  Placeholder image
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
