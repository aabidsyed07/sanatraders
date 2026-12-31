import { useEffect, useState } from 'react';
import {
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingCart,
  X,
} from 'lucide-react';
import { buildGeneralEnquiryMessage } from '../data/business';
import { useStore } from '../store/StoreContext';
import type { PageRoute } from '../types';
import { Logo } from './Logo';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onQuoteClick: () => void;
  onWhatsAppClick: (title: string, message: string) => void;
  onSearch?: (query: string) => void;
}

const NAV_ITEMS: Array<{ label: string; route: PageRoute }> = [
  { label: 'Home', route: 'home' },
  { label: 'About', route: 'about' },
  { label: 'Products', route: 'products' },
  { label: 'Shed Solutions', route: 'shed-solutions' },
  { label: 'Gallery', route: 'gallery' },
  { label: 'Contact', route: 'contact' },
];

export function Navbar({
  currentRoute,
  onNavigate,
  onQuoteClick,
  onWhatsAppClick,
  onSearch,
}: NavbarProps) {
  const { business, cartCount, setIsCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const hasPhone = business.phoneNumber.replace(/\D/g, '').length >= 10;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(headerQuery.trim());
    }
    setMobileOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNavSelect = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#0f1419]/98 shadow-lg shadow-black/25 backdrop-blur-md border-b border-white/10'
          : 'bg-[#0f1419] border-b border-white/10'
      }`}
    >
      {/* Top subtle location utility strip on desktop */}
      <div className="hidden md:block bg-[#0b0f14] border-b border-white/5 text-xs text-slate-300">
        <div className="mx-auto max-w-7xl px-6 h-8 flex items-center justify-between">
          <span className="truncate">{business.address.full}</span>
          <div className="flex items-center gap-5 shrink-0">
            {hasPhone ? (
              <a
                href={`tel:${business.phoneNumber}`}
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-amber-400 transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>{business.phoneDisplay}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => handleNavSelect('contact')}
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
              >
                <Phone className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Enquire for Contact Number</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onWhatsAppClick('WhatsApp Enquiry', buildGeneralEnquiryMessage())
              }
              className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp Enquiry</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-18 flex items-center justify-between gap-3 sm:gap-4">
        <a
          href="#/home"
          onClick={(e) => {
            e.preventDefault();
            handleNavSelect('home');
          }}
          className="shrink-0 focus-visible:outline-amber-400 rounded-md"
          aria-label={`${business.name} — Home`}
        >
          <Logo variant="light" />
        </a>

        {/* Marketplace-style Search Bar (Desktop) */}
        {onSearch && (
          <form
            onSubmit={submitSearch}
            className="hidden md:flex flex-1 max-w-md items-center rounded-md overflow-hidden bg-white shadow-inner focus-within:ring-2 focus-within:ring-amber-400"
            role="search"
          >
            <input
              type="search"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder="Search sheets, GI, Galvalume, purlins..."
              aria-label="Search roofing products"
              className="flex-1 bg-white px-3.5 py-2 text-sm text-[#0f1419] placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="bg-amber-500 px-3.5 py-2 text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        )}

        <nav className="hidden xl:flex items-center gap-0.5" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={`#/${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavSelect(item.route);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative px-3.5 py-2 text-sm font-medium rounded-md transition-colors ${
                  active
                    ? 'text-amber-400'
                    : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute bottom-0.5 left-3.5 right-3.5 h-0.5 bg-amber-400 rounded-full"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Live Order Cart Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open order list (${cartCount} items)`}
            className="relative inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span className="hidden sm:inline">Order</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold ${
                cartCount > 0
                  ? 'bg-amber-500 text-[#0f1419]'
                  : 'bg-white/15 text-slate-200'
              }`}
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onQuoteClick}
            className="hidden xl:inline-flex items-center justify-center rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-[#0f1419] hover:bg-amber-400 active:bg-amber-600 transition-colors cursor-pointer"
          >
            Get a Free Quote
          </button>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center rounded-md p-2 text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav"
          className="xl:hidden border-t border-white/10 bg-[#121820] px-4 pt-3 pb-5 shadow-2xl"
        >
          {onSearch && (
            <form
              onSubmit={submitSearch}
              className="mb-3 flex md:hidden items-center rounded-md overflow-hidden bg-white"
              role="search"
            >
              <input
                type="search"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search roofing products"
                className="flex-1 bg-white px-3 py-2 text-sm text-[#0f1419] placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="bg-amber-500 px-3 py-2 text-[#0f1419]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          )}
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={`#/${item.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavSelect(item.route);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'bg-amber-500/15 text-amber-400 border-l-2 border-amber-400'
                      : 'text-slate-200 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onQuoteClick();
              }}
              className="w-full inline-flex items-center justify-center rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
            >
              Get a Free Quote
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onWhatsAppClick('WhatsApp Enquiry', buildGeneralEnquiryMessage());
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Us
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-400">{business.address.full}</p>
        </div>
      )}
    </header>
  );
}
