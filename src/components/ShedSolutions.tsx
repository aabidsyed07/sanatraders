import { ArrowRight, Check, Info, MessageCircle } from 'lucide-react';
import { buildProductEnquiryMessage } from '../data/business';
import { SHED_SOLUTIONS } from '../data/shedSolutions';
import { SmartImage } from './SmartImage';

interface ShedSolutionsProps {
  compact?: boolean;
  onRequestQuote: (subject: string) => void;
  onWhatsAppEnquiry: (title: string, message: string) => void;
  onExploreAll?: () => void;
}

export function ShedSolutions({
  compact = false,
  onRequestQuote,
  onWhatsAppEnquiry,
  onExploreAll,
}: ShedSolutionsProps) {
  const items = compact ? SHED_SOLUTIONS.slice(0, 3) : SHED_SOLUTIONS;

  return (
    <section
      id="shed-solutions"
      className="bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-10">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-3">
              Shed Solutions
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-[#0f1419]">
              Materials for Every{' '}
              <span className="text-slate-600">Shed Application</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Source roofing sheets, cladding options, structural sections, and
              accessories suited for industrial, warehouse, commercial, and agricultural
              shed requirements.
            </p>
          </div>

          {compact && onExploreAll && (
            <button
              type="button"
              onClick={onExploreAll}
              className="self-start md:self-auto inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0f1419] hover:border-amber-500 hover:bg-amber-50 transition-colors cursor-pointer shrink-0"
            >
              View All Shed Solutions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Clear supply scope note — no unconfirmed fabrication/installation claims */}
        <div className="mb-8 flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-700">
          <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Material supply focus:</strong> Sana Steel Traders supplies roofing
            sheets and shed construction materials. Installation and fabrication services
            are not claimed on this website—please contact us directly to confirm your
            requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((shed, index) => {
            const isWide = !compact && index === 0;
            return (
              <article
                key={shed.id}
                className={`group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl hover:border-amber-400/70 transition-all duration-300 ${
                  isWide ? 'lg:col-span-2 lg:flex-row' : ''
                }`}
              >
                <div
                  className={`relative overflow-hidden ${
                    isWide ? 'lg:w-1/2' : 'w-full'
                  }`}
                >
                  <SmartImage
                    src={shed.image}
                    alt={shed.imageAlt}
                    containerClassName={
                      isWide ? 'aspect-[4/3] lg:aspect-auto lg:h-full' : 'aspect-[4/3]'
                    }
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0f1419]/65 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-3 left-3 inline-flex rounded bg-amber-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0f1419]">
                    {shed.subtitle}
                  </span>
                </div>

                <div
                  className={`flex flex-1 flex-col p-6 ${isWide ? 'lg:w-1/2 lg:justify-center' : ''}`}
                >
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#0f1419]">
                    {shed.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {shed.description}
                  </p>

                  <ul className="mt-4 space-y-1.5">
                    {shed.suggestedMaterials.map((mat) => (
                      <li
                        key={mat}
                        className="flex items-center gap-2 text-xs sm:text-sm text-slate-700"
                      >
                        <Check className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                        <span>{mat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5 mt-auto">
                    <button
                      type="button"
                      onClick={() => onRequestQuote(shed.enquirySubject)}
                      className="flex-1 inline-flex items-center justify-center rounded-md bg-[#0f1419] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e2732] transition-colors cursor-pointer"
                    >
                      Request Quote
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onWhatsAppEnquiry(
                          shed.title,
                          buildProductEnquiryMessage(shed.enquirySubject)
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      WhatsApp
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
