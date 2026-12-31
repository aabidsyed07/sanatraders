import { useState } from 'react';
import { Check, MessageCircle, Minus, Plus, ShoppingCart } from 'lucide-react';
import { formatINR, getProductPriceDisplay } from '../data/products';
import { useStore } from '../store/StoreContext';
import type { ProductItem } from '../types';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: ProductItem;
  onRequestPrice: (productName: string) => void;
  onWhatsAppEnquiry: (title: string, message: string) => void;
  onViewDetails: (product: ProductItem) => void;
}

export function ProductCard({
  product,
  onWhatsAppEnquiry,
  onViewDetails,
}: ProductCardProps) {
  const { addToCart, setIsCartOpen, business } = useStore();
  const [qty, setQty] = useState(Math.max(1, product.minOrderQty || 1));
  const [justAdded, setJustAdded] = useState(false);

  const hasNumericPrice =
    typeof product.unitPrice === 'number' && product.unitPrice >= 0;
  const priceDisplay = getProductPriceDisplay(product);
  const lineCost = hasNumericPrice ? (product.unitPrice as number) * qty : null;

  const handleAdd = () => {
    addToCart(product.id, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl hover:border-amber-400/70 transition-all duration-300">
      {/* Product image */}
      <button
        type="button"
        onClick={() => onViewDetails(product)}
        className="relative block w-full text-left overflow-hidden cursor-pointer focus-visible:outline-none"
        aria-label={`View details for ${product.name}`}
      >
        <SmartImage
          src={product.image}
          alt={product.imageAlt}
          containerClassName="aspect-[4/3] w-full"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0f1419]/60 via-transparent to-transparent opacity-80"
          aria-hidden="true"
        />
        <span className="absolute top-3 left-3 inline-flex items-center rounded-md bg-[#0f1419]/88 backdrop-blur-sm border border-white/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
          {product.availability}
        </span>
      </button>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-[#0f1419] leading-tight group-hover:text-amber-700 transition-colors">
            {product.name}
          </h3>
        </div>

        <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
          {product.shortDescription}
        </p>

        {/* Editable spec preview */}
        {product.specs.length > 0 && (
          <dl className="mt-4 pt-3.5 border-t border-slate-100 space-y-1.5 text-xs">
            {product.specs.slice(0, 3).map((spec) => (
              <div key={spec.label} className="flex items-start justify-between gap-3">
                <dt className="font-semibold text-slate-500 shrink-0">{spec.label}</dt>
                <dd className="text-right text-slate-700">{spec.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {/* Owner requirement note if set */}
        {product.requirementsNote && (
          <p className="mt-3 rounded bg-amber-50 border border-amber-200/70 px-2.5 py-1.5 text-[11px] text-amber-900">
            <strong>Note:</strong> {product.requirementsNote}
          </p>
        )}

        {/* Price label */}
        <div className="mt-4 rounded-md bg-slate-50 border border-slate-200/80 px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Cost
            </span>
            <span
              className={`text-sm font-extrabold ${
                hasNumericPrice ? 'text-emerald-700' : 'text-[#0f1419]'
              }`}
            >
              {priceDisplay}
            </span>
          </div>
          {lineCost !== null && qty > 1 && (
            <div className="mt-1 pt-1 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-600">
              <span>{qty} × {formatINR(product.unitPrice as number)}</span>
              <span className="font-bold text-[#0f1419]">{formatINR(lineCost)}</span>
            </div>
          )}
        </div>

        {/* Quantity selector + Action buttons */}
        <div className="mt-4 pt-1 flex flex-col gap-2 mt-auto">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-md border border-slate-300 bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setQty((q) => Math.max(product.minOrderQty || 1, q - 1))
                }
                aria-label="Decrease quantity"
                className="p-2 text-slate-700 hover:bg-slate-200 rounded-l-md cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <input
                type="number"
                min={product.minOrderQty || 1}
                value={qty}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val) && val >= 1) setQty(val);
                }}
                aria-label={`Order quantity for ${product.name}`}
                className="w-11 bg-transparent text-center text-xs font-bold text-[#0f1419] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="p-2 text-slate-700 hover:bg-slate-200 rounded-r-md cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 text-[#0f1419] hover:bg-amber-400'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Added!</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Add to Order</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                addToCart(product.id, qty);
                setIsCartOpen(true);
              }}
              className="inline-flex items-center justify-center rounded-md bg-[#0f1419] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1e2732] transition-colors cursor-pointer"
            >
              Order Now
            </button>
            <button
              type="button"
              onClick={() => {
                const template =
                  business.whatsappMessageTemplate ||
                  'Hello {business}, I am interested in {product}. Please share the price and details.';
                const msg = template
                  .replace(/\{business\}/g, business.name)
                  .replace(/\{product\}/g, product.name);
                onWhatsAppEnquiry(product.name, msg);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>WhatsApp</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="text-xs font-semibold text-slate-600 hover:text-amber-700 py-1 transition-colors cursor-pointer"
          >
            View Details &amp; Specs →
          </button>
        </div>
      </div>
    </article>
  );
}
