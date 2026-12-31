import {
  BadgeIndianRupee,
  Headphones,
  Layers,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { BUSINESS } from '../data/business';

const REASONS = [
  {
    icon: ShieldCheck,
    title: 'Quality-Focused Products',
    description:
      'We focus on dependable roofing sheets and steel materials suited for residential, commercial, agricultural, and industrial requirements.',
  },
  {
    icon: BadgeIndianRupee,
    title: 'Competitive Quotations',
    description:
      'Request clear, straightforward pricing tailored to your material selection, required dimensions, and order quantity.',
  },
  {
    icon: Layers,
    title: 'Multiple Roofing Options',
    description:
      'Compare colour coated, GI, Galvalume, polycarbonate, and ribbed metal sheet options along with essential roofing accessories.',
  },
  {
    icon: Headphones,
    title: 'Customer-Friendly Support',
    description:
      'Practical assistance with product enquiries, sheet availability confirmation, and preparation of quotation requests.',
  },
  {
    icon: MapPin,
    title: 'Convenient Local Location',
    description: `Situated ${BUSINESS.address.line1.toLowerCase()} in ${BUSINESS.address.city}, making local visits and coordination easy.`,
  },
];

export function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      className="relative bg-[#0f1419] text-white py-16 sm:py-20 lg:py-24 overflow-hidden"
    >
      <div className="absolute inset-0 bg-steel-grid opacity-50" aria-hidden="true" />
      <div
        className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-400 mb-3">
              Why Choose Us
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-white">
              Reliable Supply.{' '}
              <span className="text-amber-400">Straightforward Service.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-slate-300 leading-relaxed">
            Built around practical local service in {BUSINESS.address.city}, helping
            builders, property owners, and businesses source roofing materials with
            clarity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {REASONS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="group relative rounded-lg border border-white/10 bg-[#161d25]/90 p-6 hover:border-amber-500/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-amber-500/12 border border-amber-500/25 text-amber-400 group-hover:bg-amber-500 group-hover:text-[#0f1419] transition-colors">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="font-display text-2xl font-bold text-white/15 group-hover:text-amber-500/35 transition-colors">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </article>
            );
          })}

          {/* Practical Callout Tile balancing the 3-column grid */}
          <div className="rounded-lg border border-amber-500/35 bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-[#0f1419] flex flex-col justify-between">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#0f1419]/80">
                Local Supply Desk
              </span>
              <h3 className="mt-2 font-display text-2xl font-extrabold uppercase leading-tight">
                Need help estimating material needs?
              </h3>
              <p className="mt-2 text-sm text-[#0f1419]/85 leading-relaxed">
                Share your roof type, approximate quantity, or project location to
                receive a quotation enquiry response.
              </p>
            </div>
            <p className="mt-5 pt-4 border-t border-[#0f1419]/20 text-xs font-semibold">
              {BUSINESS.address.full}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
