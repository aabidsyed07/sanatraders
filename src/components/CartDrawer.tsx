import { type FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatINR } from '../data/products';
import { buildOrderWhatsAppMessage, useStore } from '../store/StoreContext';
import type { CustomerOrder } from '../types';
import { SmartImage } from './SmartImage';

interface CartDrawerProps {
  onWhatsAppClick: (title: string, message: string) => void;
  onBrowseProducts: () => void;
}

export function CartDrawer({ onWhatsAppClick, onBrowseProducts }: CartDrawerProps) {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    cartCount,
    cartSubtotal,
    cartHasUnpricedItems,
    business,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeOrder,
  } = useStore();

  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<CustomerOrder | null>(null);

  useEffect(() => {
    if (!isCartOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isCartOpen, setIsCartOpen]);

  useEffect(() => {
    if (!isCartOpen) {
      if (step === 'done') {
        setStep('cart');
        setPlacedOrder(null);
      }
      setError('');
    }
  }, [isCartOpen, step]);

  if (!isCartOpen) return null;

  const detailedItems = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      const unitPrice =
        typeof product.unitPrice === 'number' && product.unitPrice >= 0
          ? product.unitPrice
          : null;
      return {
        ...ci,
        product,
        unitPrice,
        lineTotal: unitPrice !== null ? unitPrice * ci.quantity : null,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const hasPhone = business.phoneNumber.replace(/\D/g, '').length >= 10;

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please enter your name.');
      return;
    }
    const digits = customerPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const order = await placeOrder({
        customerName,
        customerPhone,
        deliveryLocation,
        notes,
      });
      setPlacedOrder(order);
      setCustomerName('');
      setCustomerPhone('');
      setDeliveryLocation('');
      setNotes('');
      setStep('done');
    } catch {
      setError('Could not place order. Please try again or contact us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Order Cart"
      onClick={() => setIsCartOpen(false)}
    >
      <div
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0f1419] px-5 py-4 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold uppercase tracking-wide leading-none">
                {step === 'cart' && `Your Order (${cartCount})`}
                {step === 'checkout' && 'Place Order'}
                {step === 'done' && 'Order Placed'}
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">{business.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close order drawer"
            className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 'done' && placedOrder ? (
            <div className="space-y-5 text-center py-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Order ID: {placedOrder.id}
                </p>
                <h3 className="mt-1 font-display text-2xl font-extrabold uppercase text-[#0f1419]">
                  Thank you, {placedOrder.customerName}!
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Your order has been saved to the Owner Dashboard in this browser.
                  You can also send this order directly to the owner via WhatsApp or call.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-left space-y-2.5 text-xs">
                <p className="font-bold uppercase tracking-wider text-slate-500">
                  Order Summary
                </p>
                <ul className="divide-y divide-slate-200">
                  {placedOrder.items.map((item) => (
                    <li
                      key={item.productId}
                      className="py-2 flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-[#0f1419]">{item.name}</p>
                        <p className="text-slate-500">
                          Qty: {item.quantity}{' '}
                          {item.unitPrice !== null
                            ? `× ${formatINR(item.unitPrice)} ${item.unitLabel}`
                            : '(Rate to be confirmed)'}
                        </p>
                      </div>
                      <span className="font-bold text-[#0f1419] shrink-0">
                        {item.lineTotal !== null
                          ? formatINR(item.lineTotal)
                          : 'To be quoted'}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-slate-300 flex items-center justify-between text-sm font-bold text-[#0f1419]">
                  <span>
                    {placedOrder.hasUnpricedItems ? 'Subtotal (priced)' : 'Estimated Total'}
                  </span>
                  <span>
                    {placedOrder.estimatedTotal > 0
                      ? formatINR(placedOrder.estimatedTotal)
                      : 'To be quoted'}
                  </span>
                </div>
                {placedOrder.hasUnpricedItems && (
                  <p className="text-[11px] text-amber-800">
                    Some items are marked "Price on Request" and will be confirmed by the
                    owner.
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onWhatsAppClick(
                      `Send Order ${placedOrder.id}`,
                      buildOrderWhatsAppMessage(placedOrder, business.name)
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Send Order on WhatsApp
                </button>
                {hasPhone && (
                  <a
                    href={`tel:${business.phoneNumber}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0f1419] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1e2732] transition-colors"
                  >
                    <Phone className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    Call Owner ({business.phoneDisplay})
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full inline-flex items-center justify-center rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-12 w-12 text-slate-300 mb-3" aria-hidden="true" />
              <h3 className="font-display text-2xl font-bold uppercase text-[#0f1419]">
                Your order list is empty
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 max-w-xs">
                Add roofing sheets, steel materials, or accessories to see costs and place
                an order request.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  onBrowseProducts();
                }}
                className="mt-5 inline-flex items-center justify-center rounded-md bg-amber-500 px-5 py-2.5 text-sm font-bold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
              >
                Browse Products
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {detailedItems.map(({ product, quantity, unitPrice, lineTotal }) => (
                <div
                  key={product.id}
                  className="flex gap-3.5 rounded-lg border border-slate-200 p-3 bg-white"
                >
                  <SmartImage
                    src={product.image}
                    alt={product.imageAlt}
                    containerClassName="h-20 w-20 rounded-md shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#0f1419] leading-snug line-clamp-2">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {unitPrice !== null
                        ? `${formatINR(unitPrice)} ${product.unitLabel}`
                        : 'Price on Request'}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-md border border-slate-300 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded-l-md cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          value={quantity}
                          aria-label={`Quantity for ${product.name}`}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!Number.isNaN(val) && val >= 1) {
                              updateCartQty(product.id, val);
                            }
                          }}
                          className="w-12 bg-transparent text-center text-xs font-bold text-[#0f1419] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded-r-md cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#0f1419]">
                        {lineTotal !== null ? formatINR(lineTotal) : 'To be quoted'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
              >
                Clear all items
              </button>
            </div>
          ) : (
            <form
              id="checkout-order-form"
              onSubmit={handleCheckoutSubmit}
              className="space-y-4"
            >
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
              >
                ← Back to Order Items
              </button>

              {error && (
                <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="order-name"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1"
                >
                  Your Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="order-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1"
                >
                  Phone Number <span className="text-red-600">*</span>
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="order-location"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1"
                >
                  Delivery Location
                </label>
                <input
                  id="order-location"
                  type="text"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  placeholder="Town / village / site address"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="order-notes"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1"
                >
                  Special Requirements / Notes
                </label>
                <textarea
                  id="order-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred colour, sheet length, thickness, or delivery notes..."
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 resize-y"
                />
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                <p className="font-bold text-[#0f1419]">
                  {detailedItems.length} item(s) • {cartCount} total unit(s)
                </p>
                <p className="text-slate-600">
                  Final cost and availability will be confirmed by {business.name}.
                </p>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals & Action */}
        {step !== 'done' && detailedItems.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {cartHasUnpricedItems ? 'Estimated Subtotal (priced)' : 'Estimated Total'}
              </span>
              <span className="font-display text-2xl font-extrabold text-[#0f1419]">
                {cartSubtotal > 0 ? formatINR(cartSubtotal) : 'Price on Request'}
              </span>
            </div>
            {cartHasUnpricedItems && (
              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                Includes items with "Price on Request". The owner will confirm the final
                price.
              </p>
            )}

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full inline-flex items-center justify-center rounded-md bg-amber-500 px-5 py-3 text-sm font-bold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
              >
                Proceed to Place Order
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-order-form"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center rounded-md bg-[#0f1419] px-5 py-3 text-sm font-bold text-white hover:bg-[#1e2732] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
