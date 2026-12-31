/**
 * ============================================================================
 * BUSINESS CONFIGURATION — EASY OWNER UPDATES
 * ============================================================================
 * Update this single file to change your business name, phone number,
 * WhatsApp number, address, business hours, and map location across
 * the entire website.
 *
 * IMPORTANT:
 * - Leave `phoneNumber` and `whatsappNumber` empty ("") until you add your
 *   real business numbers. No fake numbers are used anywhere on the site.
 * - For `whatsappNumber`, use digits only including country code,
 *   for example: "9198XXXXXXXX" (no "+", spaces, or dashes).
 * - For `phoneNumber`, use international format, e.g. "+9198XXXXXXXX".
 */

export interface BusinessConfig {
  name: string;
  tagline: string;
  shortDescription: string;
  address: {
    line1: string;
    locality: string;
    city: string;
    state: string;
    country: string;
    full: string;
  };
  /** Digits only with country code, e.g. "9198XXXXXXXX". Leave "" if not yet added. */
  phoneNumber: string;
  /** Human-readable phone label shown on the website. */
  phoneDisplay: string;
  /** Digits only with country code, e.g. "9198XXXXXXXX". Leave "" if not yet added. */
  whatsappNumber: string;
  /** Human-readable WhatsApp label shown on the website. */
  whatsappDisplay: string;
  /** Optional email address. Leave "" to hide. */
  email: string;
  /** Editable business hours rows. */
  businessHours: Array<{ days: string; hours: string }>;
  /** Flag to show a helpful placeholder note while hours are pending confirmation. */
  hoursConfirmed: boolean;
  /** Google Maps embed query (works without an API key). */
  mapEmbedUrl: string;
  /** External link to open the location in Google Maps. */
  mapExternalUrl: string;
  /** Verified business directory reference link. */
  justdialUrl: string;
  /** Notice shown regarding supply scope. */
  supplyScopeNote: string;
  /** Default WhatsApp enquiry message template (editable by owner). Use {product} for product name. */
  whatsappMessageTemplate: string;
  /** Custom privacy & security policy text (editable by owner). */
  privacyPolicyText: string;
  /** Owner contact note for customer queries. */
  securityNote: string;
}

export const BUSINESS: BusinessConfig = {
  name: 'Sana Steel Traders',
  tagline: 'Strong Roofing Solutions. Built to Last.',
  shortDescription:
    'Local supplier of roofing sheets, steel sheets, structural materials, and shed construction supplies in Chilakaluripeta, Andhra Pradesh.',
  address: {
    line1: 'Beside RTC Bus Stand',
    locality: 'CR Colony',
    city: 'Chilakaluripeta',
    state: 'Andhra Pradesh',
    country: 'India',
    full: 'Beside RTC Bus Stand, Chilakaluripeta, Andhra Pradesh, India',
  },
  // TODO (Owner): Replace with your real phone number, e.g. "+919XXXXXXXXX"
  phoneNumber: '',
  phoneDisplay: 'Contact number to be added',

  // TODO (Owner): Replace with your real WhatsApp number (digits only), e.g. "919XXXXXXXXX"
  whatsappNumber: '',
  whatsappDisplay: 'WhatsApp number to be added',

  // TODO (Owner): Optional — add your business email address
  email: '',

  // TODO (Owner): Update with your actual shop timings and set hoursConfirmed to true
  businessHours: [
    { days: 'Monday – Saturday', hours: 'Hours to be updated' },
    { days: 'Sunday', hours: 'Hours to be updated' },
  ],
  hoursConfirmed: false,

  mapEmbedUrl:
    'https://maps.google.com/maps?q=RTC%20Bus%20Stand%2C%20Chilakaluripeta%2C%20Andhra%20Pradesh%2C%20India&t=&z=15&ie=UTF8&iwloc=&output=embed',
  mapExternalUrl:
    'https://www.google.com/maps/search/?api=1&query=Sana+Steel+Traders+Beside+RTC+Bus+Stand+Chilakaluripeta+Andhra+Pradesh',
  justdialUrl:
    'https://www.justdial.com/Chilakaluripeta/Sana-Steel-Traders-Beside-Rtc-Bustand-Cr-Colony/9999P8646-8646-170929000751-G8N3_BZDET',
  supplyScopeNote:
    'Product availability, thicknesses, finishes, and quotations are subject to confirmation. Please contact us directly to confirm current stock.',
  whatsappMessageTemplate:
    'Hello {business}, I am interested in {product}. Please share the price, availability, and details.',
  securityNote:
    'We never ask for card numbers, UPI PINs, or OTPs on this website. Orders are placed as requests and confirmed directly with Sana Steel Traders.',
  privacyPolicyText:
    'Sana Steel Traders respects your privacy. Information submitted through our order or enquiry forms (name, phone number, delivery location, and item requirements) is used solely to respond to your enquiry, prepare quotations, and coordinate your order. We do not sell or share customer contact details with third parties. Customers can only submit orders and cannot view other customers’ order details.',
};

/** Helper to check whether a real WhatsApp number has been configured. */
export function isWhatsAppConfigured(): boolean {
  const digits = BUSINESS.whatsappNumber.replace(/\D/g, '');
  return digits.length >= 10;
}

/** Helper to check whether a real phone number has been configured. */
export function isPhoneConfigured(): boolean {
  const digits = BUSINESS.phoneNumber.replace(/\D/g, '');
  return digits.length >= 10;
}

/** Builds a WhatsApp wa.me URL when a real number is configured. */
export function buildWhatsAppUrl(message: string): string | null {
  const digits = BUSINESS.whatsappNumber.replace(/\D/g, '');
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Builds a product-specific WhatsApp enquiry message matching the required format. */
export function buildProductEnquiryMessage(productName: string): string {
  return `Hello ${BUSINESS.name}, I am interested in ${productName}. Please share the price and details.`;
}

/** Builds a general WhatsApp enquiry message. */
export function buildGeneralEnquiryMessage(): string {
  return `Hello ${BUSINESS.name}, I would like to enquire about roofing sheets and steel materials. Please share availability and pricing details.`;
}

/** Builds a detailed quote WhatsApp message from the Contact form submission. */
export function buildFormQuoteMessage(data: {
  name: string;
  phone: string;
  product: string;
  quantity: string;
  location: string;
  message: string;
}): string {
  const lines = [
    `Hello ${BUSINESS.name}, I would like to request a quotation.`,
    '',
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Product: ${data.product}`,
    data.quantity ? `Quantity: ${data.quantity}` : null,
    data.location ? `Location: ${data.location}` : null,
    data.message ? `Message: ${data.message}` : null,
  ].filter(Boolean);
  return lines.join('\n');
}
