import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Users } from 'lucide-react';
import { BUSINESS } from '../data/business';
import { SmartImage } from './SmartImage';

interface AboutSectionProps {
  compact?: boolean;
  onLearnMore?: () => void;
  onContactClick?: () => void;
}

const PILLARS = [
  {
    title: 'Product Quality Focus',
    text: 'Roofing sheets, structural sections, and accessories selected for practical performance and durability.',
  },
  {
    title: 'Customer-Oriented Service',
    text: 'Clear communication, helpful product guidance, and responsive quotation support for every enquiry.',
  },
  {
    title: 'Local Presence in Chilakaluripeta',
    text: `Conveniently positioned ${BUSINESS.address.line1.toLowerCase()}, serving nearby residential, agricultural, commercial, and industrial needs.`,
  },
];

export function AboutSection({
  compact = false,
  onLearnMore,
  onContactClick,
}: AboutSectionProps) {
  return (
    <section
      id="about"
      className="bg-white py-16 sm:py-20 lg:py-24 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Image column */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-xl overflow-hidden shadow-2xl shadow-slate-900/12 border border-slate-200">
              <SmartImage
                src="/images/prod-shed-materials.jpg"
                alt="Staged steel roof trusses, purlins, and corrugated roofing sheets at an industrial supply yard"
                containerClassName="aspect-[4/3] w-full"
              />
            </div>

            {/* Subtle architectural accent bar */}
            <div
              className="hidden sm:block -z-0 absolute -bottom-4 -left-4 h-24 w-24 rounded-lg border-b-4 border-l-4 border-amber-500"
              aria-hidden="true"
            />

            {/* Location card overlay */}
            <div className="sm:absolute sm:bottom-5 sm:right-5 mt-4 sm:mt-0 rounded-lg bg-[#0f1419] text-white p-4 shadow-xl border border-white/10 max-w-xs">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-amber-500 text-[#0f1419]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold uppercase tracking-wider text-amber-400">
                    Visit Our Location
                  </p>
                  <p className="text-xs text-slate-200 mt-0.5 leading-snug">
                    {BUSINESS.address.full}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Content column */}
          <div className="lg:col-span-6">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-3">
              About {BUSINESS.name}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-[#0f1419] leading-[1.03]">
              Local Supplier of Roofing Sheets &amp;{' '}
              <span className="text-slate-600">Steel Materials</span>
            </h2>

            <p className="mt-5 text-sm sm:text-base text-slate-600 leading-relaxed">
              {BUSINESS.name} is a local supplier of roofing sheets, steel sheets, and
              shed construction materials serving customers in {BUSINESS.address.city},{' '}
              {BUSINESS.address.state}. Whether you are sourcing sheets for a home roof
              extension, agricultural shelter, commercial space, or industrial warehouse,
              we focus on helping you enquire for the right material options with clarity.
            </p>

            <div className="mt-7 space-y-4">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="flex items-start gap-3 rounded-lg bg-slate-50 border border-slate-200/80 p-3.5"
                >
                  <CheckCircle2
                    className="h-5 w-5 text-amber-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-[#0f1419]">{pillar.title}</h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {pillar.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {!compact && (
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-200">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0f1419]">
                      Transparent Enquiries
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Specifications, availability, and pricing are confirmed directly
                      based on current stock.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0f1419]">
                      Material Supply Focus
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Please contact us directly for product availability before placing
                      project orders.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {compact && onLearnMore && (
                <button
                  type="button"
                  onClick={onLearnMore}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0f1419] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1e2732] transition-colors cursor-pointer"
                >
                  More About Us
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              {onContactClick && (
                <button
                  type="button"
                  onClick={onContactClick}
                  className="inline-flex items-center gap-2 rounded-md bg-amber-500 px-5 py-3 text-sm font-semibold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
