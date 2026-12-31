import {
  ArrowRight,
  BadgeIndianRupee,
  Headphones,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { BUSINESS, buildGeneralEnquiryMessage } from '../data/business';

interface HeroProps {
  onExploreProducts: () => void;
  onGetQuote: () => void;
  onWhatsAppClick: (title: string, message: string) => void;
}

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Quality Products',
    description: 'Dependable roofing sheets and steel materials for lasting builds.',
  },
  {
    icon: BadgeIndianRupee,
    title: 'Competitive Pricing',
    description: 'Transparent quotations prepared based on your exact requirements.',
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    description: 'Friendly assistance to help you select suitable sheet options.',
  },
  {
    icon: MapPin,
    title: 'Local Business in Chilakaluripeta',
    description: 'Conveniently located beside RTC Bus Stand, Andhra Pradesh.',
  },
];

export function Hero({ onExploreProducts, onGetQuote, onWhatsAppClick }: HeroProps) {
  return (
    <section
      id="hero"
      className="relative bg-[#0f1419] text-white overflow-hidden"
      aria-label="Sana Steel Traders Hero"
    >
      {/* Background image with layered dark charcoal architectural scrim */}
      <div className="absolute inset-0">
        <img
          src="/images/prod-metal-roofing.jpg"
          alt="Sleek dark grey ribbed industrial metal roofing sheets"
          className="h-full w-full object-cover object-center opacity-60"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0b0f14] via-[#0f1419]/88 to-[#0f1419]/45"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0b0f14] via-transparent to-[#0b0f14]/40"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-steel-grid opacity-40" aria-hidden="true" />
      </div>

      {/* Main hero content */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-16 pb-16 sm:pt-24 sm:pb-20 lg:pt-28 lg:pb-24">
        <div className="max-w-3xl animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase text-amber-300 mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
            {BUSINESS.address.city}, {BUSINESS.address.state}
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.98] text-white">
            Strong Roofing Solutions.{' '}
            <span className="text-amber-400">Built to Last.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base sm:text-lg lg:text-xl text-slate-200 leading-relaxed">
            Quality Roofing Sheets and Steel Solutions for Every Project.
          </p>

          <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-300/90 leading-relaxed">
            Supplying roofing sheets, structural steel materials, and shed construction
            supplies from beside RTC Bus Stand, Chilakaluripeta.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5">
            <button
              type="button"
              onClick={onExploreProducts}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-amber-500 px-6 py-3.5 text-sm sm:text-base font-bold text-[#0f1419] hover:bg-amber-400 active:bg-amber-600 transition-colors shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              Explore Products
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onGetQuote}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-white/25 bg-white/10 backdrop-blur-sm px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-white/20 hover:border-white/40 transition-colors cursor-pointer"
            >
              Get a Free Quote
            </button>

            <button
              type="button"
              onClick={() =>
                onWhatsAppClick('WhatsApp Enquiry', buildGeneralEnquiryMessage())
              }
              className="inline-flex items-center justify-center gap-2 rounded-md border border-emerald-400/40 bg-emerald-600/90 px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Us
            </button>
          </div>
        </div>
      </div>

      {/* Highlights strip */}
      <div className="relative border-t border-white/10 bg-[#0b0f14]/90 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 group"
                >
                  <div className="shrink-0 flex h-11 w-11 items-center justify-center rounded-md bg-amber-500/12 border border-amber-500/25 text-amber-400 group-hover:bg-amber-500 group-hover:text-[#0f1419] transition-colors">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold tracking-wide uppercase text-white">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-300 leading-snug">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
