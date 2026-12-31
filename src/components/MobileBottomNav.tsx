import { Home, MessageCircle, Package, ShoppingCart } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import type { PageRoute } from '../types';

interface MobileBottomNavProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onWhatsAppClick: () => void;
}

/**
 * Sticky bottom navigation bar shown only on mobile devices,
 * giving the website an Amazon/Flipkart-style app experience.
 */
export function MobileBottomNav({
  currentRoute,
  onNavigate,
  onWhatsAppClick,
}: MobileBottomNavProps) {
  const { cartCount, setIsCartOpen } = useStore();

  return (
    <nav
      aria-label="Mobile quick actions"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#0f1419]/98 border-t border-white/10 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.28)]"
    >
      <div className="grid grid-cols-4 h-16">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            currentRoute === 'home' ? 'text-amber-400' : 'text-slate-300'
          }`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('products')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            currentRoute === 'products' ? 'text-amber-400' : 'text-slate-300'
          }`}
        >
          <Package className="h-5 w-5" aria-hidden="true" />
          <span>Products</span>
        </button>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-slate-200 cursor-pointer"
          aria-label={`Open cart (${cartCount} items)`}
        >
          <span className="relative">
            <ShoppingCart className="h-5 w-5 text-amber-400" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-extrabold text-[#0f1419]">
                {cartCount}
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>

        <button
          type="button"
          onClick={onWhatsAppClick}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-emerald-400 cursor-pointer"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>WhatsApp</span>
        </button>
      </div>
    </nav>
  );
}
