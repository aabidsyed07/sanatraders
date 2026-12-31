import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Info,
  MessageCircle,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { buildProductEnquiryMessage } from '../data/business';
import { getProductPriceDisplay } from '../data/products';
import { useStore } from '../store/StoreContext';
import type { ProductItem } from '../types';
import { ProductCard } from './ProductCard';
import { SmartImage } from './SmartImage';

interface ProductGridProps {
  /** Show compact featured preview (Home page) or full searchable catalog (Products page). */
  featuredOnly?: boolean;
  initialSearchQuery?: string;
  onRequestPrice: (productName: string) => void;
  onWhatsAppEnquiry: (title: string, message: string) => void;
  onViewAllProducts?: () => void;
}

export function ProductGrid({
  featuredOnly = false,
  initialSearchQuery = '',
  onRequestPrice,
  onWhatsAppEnquiry,
  onViewAllProducts,
}: ProductGridProps) {
  const { products, categories, business, addToCart, setIsCartOpen } = useStore();
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Products');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name-asc'>('featured');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'in-stock' | 'priced'>('all');
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);

  useEffect(() => {
    if (initialSearchQuery !== undefined && initialSearchQuery !== '') {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  useEffect(() => {
    if (!activeProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProduct(null);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeProduct]);

  const filteredProducts = useMemo(() => {
    const source = featuredOnly
      ? products.filter((p) => p.featured).slice(0, 6)
      : products;
    if (featuredOnly) return source.length > 0 ? source : products.slice(0, 6);

    const q = searchQuery.trim().toLowerCase();
    const list = source.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All Products' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.applications.some((app) => app.toLowerCase().includes(q));
      const matchesAvail =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'in-stock' &&
          product.availability.toLowerCase().includes('in stock')) ||
        (availabilityFilter === 'priced' &&
          typeof product.unitPrice === 'number' &&
          product.unitPrice >= 0);
      return matchesCategory && matchesQuery && matchesAvail;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.unitPrice ?? Infinity) - (b.unitPrice ?? Infinity));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.unitPrice ?? -1) - (a.unitPrice ?? -1));
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [featuredOnly, products, searchQuery, selectedCategory, availabilityFilter, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Products');
    setAvailabilityFilter('all');
    setSortBy('featured');
  };

  return (
    <section
      id="products"
      className="bg-[#f4f6f8] bg-light-grid py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-10">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-3">
              {featuredOnly ? 'Featured Categories' : 'Product Catalog & Ordering'}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-[#0f1419]">
              Roofing Sheets &amp;{' '}
              <span className="text-slate-600">Steel Materials</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Add items to your order list to calculate estimated costs and place an order
              request directly with {business.name}.
            </p>
          </div>

          {featuredOnly && onViewAllProducts && (
            <button
              type="button"
              onClick={onViewAllProducts}
              className="self-start md:self-auto inline-flex items-center gap-2 rounded-md bg-[#0f1419] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1e2732] transition-colors cursor-pointer shrink-0"
            >
              View All {products.length} Items
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Honesty / Editable Catalog Notice */}
        <div className="mb-8 flex items-start gap-3 rounded-lg border border-amber-300/70 bg-amber-50/90 px-4 py-3 text-xs sm:text-sm text-amber-950">
          <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>{business.supplyScopeNote}</p>
        </div>

        {/* Search & Category Filter Controls (Products Page) */}
        {!featuredOnly && (
          <div className="mb-8 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search roofing sheets, GI, Galvalume, purlins..."
                  aria-label="Search products"
                  className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-[#0f1419] placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600 font-medium">
                <select
                  aria-label="Filter by availability"
                  value={availabilityFilter}
                  onChange={(e) =>
                    setAvailabilityFilter(e.target.value as 'all' | 'in-stock' | 'priced')
                  }
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-[#0f1419] focus:border-amber-500 focus:outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="in-stock">In Stock Only</option>
                  <option value="priced">With Listed Price</option>
                </select>

                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'name-asc'
                    )
                  }
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-[#0f1419] focus:border-amber-500 focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>

                <div className="inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <span>
                    <strong className="text-[#0f1419]">{filteredProducts.length}</strong> / {products.length}
                  </span>
                </div>

                {(searchQuery ||
                  selectedCategory !== 'All Products' ||
                  availabilityFilter !== 'all' ||
                  sortBy !== 'featured') && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-amber-700 hover:text-amber-800 underline underline-offset-2 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter products by category"
            >
              {categories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0f1419] text-amber-400 shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-amber-400 hover:text-[#0f1419]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Grid or Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <Search className="h-10 w-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
            <h3 className="font-display text-2xl font-bold uppercase text-[#0f1419]">
              No matching products found
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              Try a different keyword or reset the category filter to browse all items.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center justify-center rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onRequestPrice={onRequestPrice}
                onWhatsAppEnquiry={onWhatsAppEnquiry}
                onViewDetails={setActiveProduct}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Details Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveProduct(null)}
              aria-label="Close product details"
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#0f1419]/85 text-white hover:bg-[#0f1419] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <SmartImage
                src={activeProduct.image}
                alt={activeProduct.imageAlt}
                containerClassName="aspect-[4/3] md:aspect-auto md:min-h-[340px]"
              />

              <div className="p-6 flex flex-col">
                <span className="inline-flex self-start rounded bg-amber-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  {activeProduct.availability}
                </span>

                <h3
                  id="product-modal-title"
                  className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight text-[#0f1419]"
                >
                  {activeProduct.name}
                </h3>

                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {activeProduct.description}
                </p>

                {activeProduct.requirementsNote && (
                  <p className="mt-3 rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    <strong>Order Requirements:</strong> {activeProduct.requirementsNote}
                  </p>
                )}

                {activeProduct.specs.length > 0 && (
                  <div className="mt-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Specifications
                    </h4>
                    <dl className="divide-y divide-slate-100 border-y border-slate-200 text-xs sm:text-sm">
                      {activeProduct.specs.map((spec) => (
                        <div key={spec.label} className="py-2 flex justify-between gap-4">
                          <dt className="font-semibold text-slate-600">{spec.label}</dt>
                          <dd className="text-right text-[#0f1419]">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {activeProduct.applications.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Common Applications
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProduct.applications.map((app) => (
                        <span
                          key={app}
                          className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {app}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs uppercase font-semibold tracking-wider text-slate-500">
                    Cost
                  </span>
                  <span className="text-base font-extrabold text-[#0f1419]">
                    {getProductPriceDisplay(activeProduct)}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(activeProduct.id, Math.max(1, activeProduct.minOrderQty || 1));
                      setActiveProduct(null);
                      setIsCartOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-bold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                    Add &amp; Order
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const name = activeProduct.name;
                      onWhatsAppEnquiry(name, buildProductEnquiryMessage(name));
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
