import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { CartDrawer } from './components/CartDrawer';
import { ContactForm } from './components/ContactForm';
import { Footer } from './components/Footer';
import { Gallery } from './components/Gallery';
import { Hero } from './components/Hero';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { ProductGrid } from './components/ProductGrid';
import { ShedSolutions } from './components/ShedSolutions';
import { WhatsAppButton, WhatsAppModal } from './components/WhatsAppButton';
import { WhyChooseUs } from './components/WhyChooseUs';
import { buildGeneralEnquiryMessage } from './data/business';
import { OwnerDashboard } from './pages/OwnerDashboard';
import { StoreProvider, useStore } from './store/StoreContext';
import type { PageRoute, WhatsAppModalState } from './types';

function parseRouteFromHash(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  const valid: PageRoute[] = [
    'home',
    'about',
    'products',
    'shed-solutions',
    'gallery',
    'contact',
    'privacy',
    'owner',
  ];
  return valid.includes(raw as PageRoute) ? (raw as PageRoute) : 'home';
}

function AppContent() {
  const { business } = useStore();
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() =>
    parseRouteFromHash()
  );
  const [preselectedProduct, setPreselectedProduct] = useState<string>('');
  const [headerSearchQuery, setHeaderSearchQuery] = useState<string>('');
  const [waModal, setWaModal] = useState<WhatsAppModalState>({
    isOpen: false,
    title: 'WhatsApp Enquiry',
    message: '',
  });

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(parseRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<PageRoute, { title: string; description: string }> = {
      home: {
        title: `${business.name} | Roofing Sheets & Steel Materials in Chilakaluripeta`,
        description:
          'Sana Steel Traders in Chilakaluripeta, Andhra Pradesh supplies roofing sheets, steel sheets, structural materials, and shed construction materials.',
      },
      about: {
        title: `About Us | ${business.name} — Chilakaluripeta`,
        description:
          'Learn about Sana Steel Traders, a local supplier of roofing sheets and steel materials beside RTC Bus Stand, Chilakaluripeta, Andhra Pradesh.',
      },
      products: {
        title: `Products & Ordering | ${business.name}`,
        description:
          'Browse roofing sheets, steel sheets, accessories, view costs, add items to your order list, and place orders directly.',
      },
      'shed-solutions': {
        title: `Shed Solutions | ${business.name} — Chilakaluripeta`,
        description:
          'Roofing sheets and shed construction material options for industrial, warehouse, commercial, agricultural sheds, and metal roofing structures.',
      },
      gallery: {
        title: `Gallery | ${business.name} — Roofing & Shed Showcase`,
        description:
          'View roofing sheet categories, steel materials, industrial sheds, and shed showcase imagery from Sana Steel Traders.',
      },
      contact: {
        title: `Contact & Free Quote | ${business.name} — Chilakaluripeta`,
        description:
          'Contact Sana Steel Traders beside RTC Bus Stand, Chilakaluripeta, Andhra Pradesh to request a roofing sheet or steel material quotation.',
      },
      privacy: {
        title: `Security & Privacy Policy | ${business.name}`,
        description:
          'How Sana Steel Traders protects customer enquiry and order information.',
      },
      owner: {
        title: `Owner Dashboard | ${business.name}`,
        description:
          'Manage products, upload images, set costs and order requirements, and view customer orders.',
      },
    };
    const meta = titles[currentRoute];
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.description);
  }, [currentRoute, business.name]);

  const navigateTo = useCallback((route: PageRoute) => {
    setCurrentRoute(route);
    const nextHash = `#/${route}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleHeaderSearch = useCallback(
    (query: string) => {
      setHeaderSearchQuery(query);
      navigateTo('products');
    },
    [navigateTo]
  );

  const handleRequestQuoteForProduct = useCallback(
    (productName: string) => {
      setPreselectedProduct(productName);
      navigateTo('contact');
    },
    [navigateTo]
  );

  const handleWhatsAppAction = useCallback(
    (title: string, message: string) => {
      const digits = business.whatsappNumber.replace(/\D/g, '');
      if (digits.length >= 10) {
        window.open(
          `https://wa.me/${digits}?text=${encodeURIComponent(message)}`,
          '_blank',
          'noopener,noreferrer'
        );
        return;
      }
      setWaModal({ isOpen: true, title, message });
    },
    [business.whatsappNumber]
  );

  // Separate Owner Dashboard workspace
  if (currentRoute === 'owner') {
    return (
      <>
        <OwnerDashboard
          onBackToSite={() => navigateTo('home')}
          onWhatsAppClick={handleWhatsAppAction}
        />
        <WhatsAppModal
          state={waModal}
          onClose={() => setWaModal((prev) => ({ ...prev, isOpen: false }))}
        />
      </>
    );
  }

  const renderPageHeader = (eyebrow: string, title: string, subtitle: string) => (
    <section className="relative bg-[#0f1419] text-white py-14 sm:py-18 overflow-hidden border-b border-white/10">
      <div className="absolute inset-0 bg-steel-grid opacity-50" aria-hidden="true" />
      <div
        className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-amber-500/8 to-transparent"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-amber-400 mb-2.5">
          {eyebrow}
        </span>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141920] pb-16 lg:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-amber-500 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0f1419]"
      >
        Skip to main content
      </a>

      <Navbar
        currentRoute={currentRoute}
        onNavigate={navigateTo}
        onQuoteClick={() => navigateTo('contact')}
        onWhatsAppClick={handleWhatsAppAction}
        onSearch={handleHeaderSearch}
      />

      <main id="main-content" className="flex-1">
        {currentRoute === 'home' && (
          <>
            <Hero
              onExploreProducts={() => navigateTo('products')}
              onGetQuote={() => navigateTo('contact')}
              onWhatsAppClick={handleWhatsAppAction}
            />
            <AboutSection
              compact
              onLearnMore={() => navigateTo('about')}
              onContactClick={() => navigateTo('contact')}
            />
            <ProductGrid
              featuredOnly
              onRequestPrice={handleRequestQuoteForProduct}
              onWhatsAppEnquiry={handleWhatsAppAction}
              onViewAllProducts={() => navigateTo('products')}
            />
            <ShedSolutions
              compact
              onRequestQuote={handleRequestQuoteForProduct}
              onWhatsAppEnquiry={handleWhatsAppAction}
              onExploreAll={() => navigateTo('shed-solutions')}
            />
            <WhyChooseUs />
            <Gallery
              compact
              onViewFullGallery={() => navigateTo('gallery')}
            />
            <section className="relative bg-[#0f1419] text-white py-14 sm:py-16 overflow-hidden">
              <div className="absolute inset-0 bg-steel-grid opacity-40" aria-hidden="true" />
              <div className="relative mx-auto max-w-7xl px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="max-w-2xl">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                    Ready to Place an Order?
                  </span>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight">
                    Select Roofing &amp; Shed Materials and Get Your Estimate
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-slate-300">
                    Visit us {business.address.line1.toLowerCase()},{' '}
                    {business.address.city}, or place an order request online.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigateTo('products')}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-amber-500 px-6 py-3.5 text-sm font-bold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    Order Products
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleWhatsAppAction(
                        'WhatsApp Enquiry',
                        buildGeneralEnquiryMessage()
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp Us
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {currentRoute === 'about' && (
          <>
            {renderPageHeader(
              'About Us',
              `About ${business.name}`,
              `Local supplier of roofing sheets, steel materials, and shed supplies in ${business.address.city}, ${business.address.state}.`
            )}
            <AboutSection onContactClick={() => navigateTo('contact')} />
            <WhyChooseUs />
          </>
        )}

        {currentRoute === 'products' && (
          <>
            {renderPageHeader(
              'Products & Ordering',
              'Roofing Sheets & Steel Materials',
              'View item costs, add quantities to your order list, and place an order request directly.'
            )}
            <ProductGrid
              initialSearchQuery={headerSearchQuery}
              onRequestPrice={handleRequestQuoteForProduct}
              onWhatsAppEnquiry={handleWhatsAppAction}
            />
          </>
        )}

        {currentRoute === 'shed-solutions' && (
          <>
            {renderPageHeader(
              'Shed Solutions',
              'Materials for Shed Construction',
              'Explore sheet and structural material options for industrial, warehouse, commercial, and agricultural sheds.'
            )}
            <ShedSolutions
              onRequestQuote={handleRequestQuoteForProduct}
              onWhatsAppEnquiry={handleWhatsAppAction}
            />
            <WhyChooseUs />
          </>
        )}

        {currentRoute === 'gallery' && (
          <>
            {renderPageHeader(
              'Showcase',
              'Materials & Shed Gallery',
              'Placeholder preview gallery showcasing roofing sheets, steel supplies, and shed references.'
            )}
            <Gallery />
          </>
        )}

        {currentRoute === 'contact' && (
          <>
            {renderPageHeader(
              'Get In Touch',
              `Contact ${business.name}`,
              `${business.address.full}. Request a quotation or send a WhatsApp enquiry.`
            )}
            <ContactForm
              preselectedProduct={preselectedProduct}
              onWhatsAppClick={handleWhatsAppAction}
            />
          </>
        )}

        {currentRoute === 'privacy' && (
          <>
            {renderPageHeader(
              'Trust & Safety',
              'Security & Privacy Policy',
              `How ${business.name} handles your order and enquiry information.`
            )}
            <section className="mx-auto max-w-4xl px-4 sm:px-6 py-14 sm:py-18 space-y-6">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 flex items-start gap-3">
                <ShieldCheck className="h-6 w-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase text-emerald-950">
                    Safe Ordering Commitment
                  </h2>
                  <p className="mt-1 text-sm text-emerald-900 leading-relaxed">
                    {business.securityNote}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
                <h3 className="font-display text-2xl font-bold uppercase text-[#0f1419]">
                  Privacy Policy
                </h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                  {business.privacyPolicyText}
                </p>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer
        onNavigate={navigateTo}
        onWhatsAppClick={handleWhatsAppAction}
      />

      <MobileBottomNav
        currentRoute={currentRoute}
        onNavigate={navigateTo}
        onWhatsAppClick={() =>
          handleWhatsAppAction('WhatsApp Enquiry', buildGeneralEnquiryMessage())
        }
      />

      <CartDrawer
        onWhatsAppClick={handleWhatsAppAction}
        onBrowseProducts={() => navigateTo('products')}
      />

      <WhatsAppButton onOpenModal={handleWhatsAppAction} />

      <WhatsAppModal
        state={waModal}
        onClose={() => setWaModal((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
