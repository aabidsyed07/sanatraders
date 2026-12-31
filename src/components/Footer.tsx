import { ExternalLink, LayoutDashboard, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildGeneralEnquiryMessage } from '../data/business';
import { useStore } from '../store/StoreContext';
import type { PageRoute } from '../types';
import { Logo } from './Logo';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onWhatsAppClick: (title: string, message: string) => void;
}

const QUICK_LINKS: Array<{ label: string; route: PageRoute }> = [
  { label: 'Home', route: 'home' },
  { label: 'About Us', route: 'about' },
  { label: 'Products & Ordering', route: 'products' },
  { label: 'Shed Solutions', route: 'shed-solutions' },
  { label: 'Gallery', route: 'gallery' },
  { label: 'Contact Us', route: 'contact' },
];

export function Footer({ onNavigate, onWhatsAppClick }: FooterProps) {
  const { business, products } = useStore();
  const hasPhone = business.phoneNumber.replace(/\D/g, '').length >= 10;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0b0f14] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <a
              href="#/home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              aria-label={`${business.name} Home`}
            >
              <Logo variant="light" />
            </a>
            <p className="text-sm text-slate-400 leading-relaxed">
              {business.shortDescription}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onWhatsAppClick('WhatsApp Enquiry', buildGeneralEnquiryMessage())
                }
                className="inline-flex items-center gap-2 rounded-md bg-emerald-600/90 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </button>
              <a
                href="#/owner"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('owner');
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                Owner Dashboard
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.route}>
                  <a
                    href={`#/${link.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.route);
                    }}
                    className="text-slate-400 hover:text-amber-400 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Categories */}
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white mb-4">
              Product Items
            </h3>
            <ul className="space-y-2.5 text-sm">
              {products.slice(0, 6).map((product) => (
                <li key={product.id}>
                  <a
                    href="#/products"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('products');
                    }}
                    className="text-slate-400 hover:text-amber-400 transition-colors"
                  >
                    {product.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white mb-4">
              Business Location
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-1" aria-hidden="true" />
                <span className="text-slate-300 leading-relaxed">
                  {business.address.full}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-amber-400 shrink-0 mt-1" aria-hidden="true" />
                {hasPhone ? (
                  <a
                    href={`tel:${business.phoneNumber}`}
                    className="text-slate-300 hover:text-amber-400 transition-colors"
                  >
                    {business.phoneDisplay}
                  </a>
                ) : (
                  <span className="text-slate-400">{business.phoneDisplay}</span>
                )}
              </li>
              <li className="pt-1 flex flex-wrap gap-3 text-xs">
                <a
                  href={business.mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300"
                >
                  Google Maps
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={business.justdialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-amber-400"
                >
                  Justdial Listing
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {year} {business.name}. All rights reserved.
          </p>
          <p className="max-w-xl sm:text-right">
            Manage products, images, prices, and customer orders via the{' '}
            <a
              href="#/owner"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('owner');
              }}
              className="text-amber-400 hover:underline"
            >
              Owner Dashboard
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
