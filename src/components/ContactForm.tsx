import { type FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  buildFormQuoteMessage,
} from '../data/business';
import { useStore } from '../store/StoreContext';

interface ContactFormProps {
  preselectedProduct?: string;
  onWhatsAppClick: (title: string, message: string) => void;
}

interface FormState {
  name: string;
  phone: string;
  product: string;
  quantity: string;
  location: string;
  message: string;
}

export function ContactForm({
  preselectedProduct = '',
  onWhatsAppClick,
}: ContactFormProps) {
  const { business, products } = useStore();
  const productOptions = [
    ...products.map((p) => p.name),
    'Industrial Shed Materials',
    'Warehouse Shed Materials',
    'Commercial Shed Materials',
    'Agricultural Shed Materials',
    'Metal Roofing Structure Materials',
    'General Enquiry / Multiple Items',
  ];
  const [form, setForm] = useState<FormState>({
    name: '',
    phone: '',
    product: preselectedProduct || products[0]?.name || 'General Enquiry / Multiple Items',
    quantity: '',
    location: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<FormState | null>(null);

  useEffect(() => {
    if (preselectedProduct) {
      setForm((prev) => ({ ...prev, product: preselectedProduct }));
      setSubmittedData(null);
    }
  }, [preselectedProduct]);

  const validate = (values: FormState) => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!values.name.trim()) {
      next.name = 'Please enter your name.';
    }
    const phoneDigits = values.phone.replace(/\D/g, '');
    if (!values.phone.trim()) {
      next.phone = 'Please enter your phone number.';
    } else if (phoneDigits.length < 10) {
      next.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!values.product.trim()) {
      next.product = 'Please select a product or enquiry type.';
    }
    return next;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    // Client-side form handling (no fake backend/database claimed).
    window.setTimeout(() => {
      setSubmitting(false);
      setSubmittedData({ ...form });
    }, 450);
  };

  const handleReset = () => {
    setSubmittedData(null);
    setForm({
      name: '',
      phone: '',
      product: products[0]?.name || 'General Enquiry / Multiple Items',
      quantity: '',
      location: '',
      message: '',
    });
    setErrors({});
  };

  const hasPhone = business.phoneNumber.replace(/\D/g, '').length >= 10;
  const hasWhatsApp = business.whatsappNumber.replace(/\D/g, '').length >= 10;

  return (
    <section id="contact" className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-3">
            Contact Us
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-[#0f1419]">
            Request a Free{' '}
            <span className="text-amber-600">Quotation</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Share the roofing sheets or shed materials you need. After submitting your
            enquiry details below, you can continue directly on WhatsApp with a
            pre-filled message.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Contact Details & Map Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl bg-[#0f1419] text-white p-6 sm:p-7 border border-white/10 shadow-xl">
              <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-amber-400">
                {business.name}
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                Roofing Sheets, Steel Sheets &amp; Shed Materials
              </p>

              <div className="mt-6 space-y-5">
                {/* Address */}
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-400">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Address
                    </p>
                    <p className="mt-0.5 text-sm text-white leading-relaxed">
                      {business.address.full}
                    </p>
                    <a
                      href={business.mapExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                    >
                      Open in Google Maps
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-400">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Phone
                    </p>
                    {hasPhone ? (
                      <a
                        href={`tel:${business.phoneNumber}`}
                        className="mt-0.5 block text-sm font-semibold text-white hover:text-amber-400 transition-colors"
                      >
                        {business.phoneDisplay}
                      </a>
                    ) : (
                      <>
                        <p className="mt-0.5 text-sm text-slate-200">
                          {business.phoneDisplay}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Editable in <code className="text-amber-300">src/data/business.ts</code>
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-400">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      WhatsApp Contact
                    </p>
                    {hasWhatsApp ? (
                      <button
                        type="button"
                        onClick={() =>
                          onWhatsAppClick(
                            'WhatsApp Enquiry',
                            `Hello ${business.name}, I would like to enquire about roofing sheets and steel materials.`
                          )
                        }
                        className="mt-0.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        {business.whatsappDisplay}
                      </button>
                    ) : (
                      <>
                        <p className="mt-0.5 text-sm text-slate-200">
                          {business.whatsappDisplay}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Editable placeholder — no fake number used
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* Optional Email */}
                {business.email && (
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-400">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Email
                      </p>
                      <a
                        href={`mailto:${business.email}`}
                        className="mt-0.5 block text-sm text-white hover:text-amber-400 transition-colors"
                      >
                        {business.email}
                      </a>
                    </div>
                  </div>
                )}

                {/* Business Hours */}
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-400">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Business Hours
                    </p>
                    <ul className="mt-1 space-y-1 text-sm text-slate-200">
                      {business.businessHours.map((row) => (
                        <li
                          key={row.days}
                          className="flex items-center justify-between gap-3"
                        >
                          <span className="text-slate-300">{row.days}</span>
                          <span className="font-medium text-white text-xs sm:text-sm">
                            {row.hours}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {!business.hoursConfirmed && (
                      <p className="mt-1 text-[11px] text-amber-300/90">
                        Editable placeholder — update shop timings in{' '}
                        <code>src/data/business.ts</code>.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-white/10">
                <a
                  href={business.justdialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-amber-400 transition-colors"
                >
                  View Business Listing Reference (Justdial)
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Google Maps Embed */}
            <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm bg-slate-100">
              <iframe
                title={`Google Map location for ${business.name}, Chilakaluripeta`}
                src={business.mapEmbedUrl}
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
                <span>Beside RTC Bus Stand, Chilakaluripeta</span>
                <a
                  href={business.mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1"
                >
                  Directions
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Enquiry Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-[#f4f6f8] p-6 sm:p-8 shadow-sm">
              {submittedData ? (
                <div className="py-6 text-center space-y-5">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-3xl font-extrabold uppercase text-[#0f1419]">
                      Enquiry Ready to Send
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                      Thank you, <strong>{submittedData.name}</strong>. Your quotation
                      details have been prepared below. This static website does not store
                      submissions on a server—please click below to continue on WhatsApp.
                    </p>
                  </div>

                  <div className="mx-auto max-w-lg text-left rounded-lg bg-white border border-slate-200 p-4 text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                    {buildFormQuoteMessage(submittedData)}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        onWhatsAppClick(
                          'Send Quotation Enquiry via WhatsApp',
                          buildFormQuoteMessage(submittedData)
                        )
                      }
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Continue on WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full sm:w-auto inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#0f1419]">
                      Enquiry &amp; Quotation Form
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                      Fields marked with <span className="text-red-600">*</span> are
                      required.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="quote-name"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                      >
                        Customer Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="quote-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, name: e.target.value }));
                          if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                        }}
                        placeholder="Enter your full name"
                        className={`w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#0f1419] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/25 ${
                          errors.name
                            ? 'border-red-500 focus:border-red-500'
                            : 'border-slate-300 focus:border-amber-500'
                        }`}
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="quote-phone"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                      >
                        Phone Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="quote-phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, phone: e.target.value }));
                          if (errors.phone)
                            setErrors((p) => ({ ...p, phone: undefined }));
                        }}
                        placeholder="Enter 10-digit mobile number"
                        className={`w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#0f1419] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/25 ${
                          errors.phone
                            ? 'border-red-500 focus:border-red-500'
                            : 'border-slate-300 focus:border-amber-500'
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="quote-product"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                      >
                        Product Interested In <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="quote-product"
                        required
                        value={form.product}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, product: e.target.value }))
                        }
                        className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1419] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
                      >
                        {!productOptions.includes(form.product) && form.product && (
                          <option value={form.product}>{form.product}</option>
                        )}
                        {productOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="quote-quantity"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                      >
                        Quantity
                      </label>
                      <input
                        id="quote-quantity"
                        type="text"
                        value={form.quantity}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, quantity: e.target.value }))
                        }
                        placeholder="e.g. 40 sheets / 1,200 sq.ft"
                        className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1419] placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-location"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                    >
                      Location
                    </label>
                    <input
                      id="quote-location"
                      type="text"
                      value={form.location}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, location: e.target.value }))
                      }
                      placeholder="Town / village / delivery area"
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1419] placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quote-message"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="quote-message"
                      rows={4}
                      value={form.message}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, message: e.target.value }))
                      }
                      placeholder="Share preferred sheet profile, colour, length, or shed details..."
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1419] placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25 resize-y"
                    />
                  </div>

                  <div className="flex items-start gap-2 rounded-md bg-white border border-slate-200 px-3 py-2.5 text-xs text-slate-600">
                    <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Submitting prepares your quotation summary and provides a one-click
                      WhatsApp enquiry option. No backend database is required.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-amber-500 px-6 py-3.5 text-sm sm:text-base font-bold text-[#0f1419] hover:bg-amber-400 disabled:opacity-70 transition-colors shadow-md shadow-amber-500/15 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Preparing Enquiry...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Prepare Quotation Enquiry
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
