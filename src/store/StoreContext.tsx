import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { BUSINESS, type BusinessConfig } from '../data/business';
import { GALLERY_ITEMS } from '../data/gallery';
import { PRODUCTS, formatINR } from '../data/products';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  CartItem,
  CustomerOrder,
  GalleryItem,
  OrderLineItem,
  OrderStatus,
  ProductItem,
  ProductSpec,
} from '../types';

const STORAGE_KEYS = {
  products: 'sst_products_v1',
  gallery: 'sst_gallery_v1',
  orders: 'sst_orders_v1',
  cart: 'sst_cart_v1',
  business: 'sst_business_v1',
  orderSeq: 'sst_order_seq_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// ============================================================================
// DB <-> App mappers for Supabase
// ============================================================================

interface DbProductRow {
  id: string;
  name: string;
  category: string;
  short_description: string;
  description: string;
  image: string;
  image_alt: string;
  unit_price: number | string | null;
  unit_label: string;
  min_order_qty: number | null;
  requirements_note: string | null;
  availability: string;
  specs: ProductSpec[] | null;
  applications: string[] | null;
  featured: boolean | null;
}

function fromDbProduct(row: DbProductRow): ProductItem {
  const numPrice =
    row.unit_price === null || row.unit_price === undefined || row.unit_price === ''
      ? null
      : Number(row.unit_price);
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    shortDescription: row.short_description ?? '',
    description: row.description ?? '',
    image: row.image || '/images/prod-colour-coated.jpg',
    imageAlt: row.image_alt || row.name,
    unitPrice: numPrice !== null && !Number.isNaN(numPrice) ? numPrice : null,
    unitLabel: row.unit_label || 'per sheet',
    minOrderQty: row.min_order_qty ?? 1,
    requirementsNote: row.requirements_note ?? undefined,
    availability: row.availability || 'Subject to confirmation',
    specs: Array.isArray(row.specs) ? row.specs : [],
    applications: Array.isArray(row.applications) ? row.applications : [],
    featured: Boolean(row.featured),
  };
}

function toDbProduct(item: ProductItem): DbProductRow {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    short_description: item.shortDescription,
    description: item.description,
    image: item.image,
    image_alt: item.imageAlt,
    unit_price: item.unitPrice,
    unit_label: item.unitLabel || 'per sheet',
    min_order_qty: item.minOrderQty ?? 1,
    requirements_note: item.requirementsNote ?? null,
    availability: item.availability,
    specs: item.specs,
    applications: item.applications,
    featured: Boolean(item.featured),
  };
}

interface DbOrderRow {
  id: string;
  created_at: string;
  status: OrderStatus;
  customer_name: string;
  customer_phone: string;
  delivery_location: string;
  notes: string;
  items: OrderLineItem[];
  estimated_total: number | string;
  has_unpriced_items: boolean;
}

function fromDbOrder(row: DbOrderRow): CustomerOrder {
  return {
    id: row.id,
    createdAt: row.created_at,
    status: row.status,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    deliveryLocation: row.delivery_location ?? '',
    notes: row.notes ?? '',
    items: Array.isArray(row.items) ? row.items : [],
    estimatedTotal: Number(row.estimated_total) || 0,
    hasUnpricedItems: Boolean(row.has_unpriced_items),
  };
}

function toDbOrder(order: CustomerOrder): DbOrderRow {
  return {
    id: order.id,
    created_at: order.createdAt,
    status: order.status,
    customer_name: order.customerName,
    customer_phone: order.customerPhone,
    delivery_location: order.deliveryLocation,
    notes: order.notes,
    items: order.items,
    estimated_total: order.estimatedTotal,
    has_unpriced_items: order.hasUnpricedItems,
  };
}

/**
 * Compresses an uploaded image file to a manageable JPEG blob/data URL.
 */
async function compressToCanvas(file: File): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export async function compressUploadedImage(file: File): Promise<string> {
  const canvas = await compressToCanvas(file);
  if (supabase && isSupabaseConfigured) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.82)
    );
    if (blob) {
      const path = `items/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await supabase.storage
        .from('product-images')
        .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
      if (!error) {
        const { data } = supabase.storage.from('product-images').getPublicUrl(path);
        if (data?.publicUrl) return data.publicUrl;
      }
    }
  }
  return canvas.toDataURL('image/jpeg', 0.78);
}

export function buildOrderWhatsAppMessage(
  order: CustomerOrder,
  businessName: string
): string {
  const itemLines = order.items.map((item) => {
    const costText =
      item.lineTotal !== null
        ? formatINR(item.lineTotal)
        : 'Price on Request';
    const unitText =
      item.unitPrice !== null
        ? `${formatINR(item.unitPrice)} ${item.unitLabel}`
        : 'Rate to be confirmed';
    return `• ${item.name} × ${item.quantity} (${unitText}) = ${costText}`;
  });

  const totalLine = order.hasUnpricedItems
    ? order.estimatedTotal > 0
      ? `Estimated Subtotal (priced items): ${formatINR(order.estimatedTotal)} (+ items to be quoted)`
      : 'Total: To be quoted upon confirmation'
    : `Estimated Order Total: ${formatINR(order.estimatedTotal)}`;

  return [
    `Hello ${businessName}, I have placed an order request.`,
    '',
    `Order ID: ${order.id}`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    order.deliveryLocation ? `Location: ${order.deliveryLocation}` : null,
    '',
    'Items:',
    ...itemLines,
    '',
    totalLine,
    order.notes ? `Requirements / Notes: ${order.notes}` : null,
  ]
    .filter((line): line is string => Boolean(line))
    .join('\n');
}

interface DbGalleryRow {
  id: string;
  title: string;
  category: GalleryItem['category'];
  caption: string;
  image: string;
  image_alt: string;
  is_placeholder: boolean;
}

function fromDbGallery(row: DbGalleryRow): GalleryItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category || 'Roofing Sheets',
    caption: row.caption ?? '',
    image: row.image,
    imageAlt: row.image_alt || row.title,
    isPlaceholder: Boolean(row.is_placeholder),
  };
}

function toDbGallery(item: GalleryItem): DbGalleryRow {
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    caption: item.caption,
    image: item.image,
    image_alt: item.imageAlt,
    is_placeholder: Boolean(item.isPlaceholder),
  };
}

interface StoreContextValue {
  products: ProductItem[];
  gallery: GalleryItem[];
  categories: string[];
  orders: CustomerOrder[];
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartHasUnpricedItems: boolean;
  business: BusinessConfig;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  storageWarning: string | null;
  clearStorageWarning: () => void;

  // Cloud / Auth state
  isCloudEnabled: boolean;
  authLoading: boolean;
  session: Session | null;
  signInOwner: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOutOwner: () => Promise<void>;
  changeOwnerPassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  refreshCloudData: () => Promise<void>;

  // Cart & Order actions (Customer)
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (input: {
    customerName: string;
    customerPhone: string;
    deliveryLocation: string;
    notes: string;
  }) => Promise<CustomerOrder>;

  // Product management actions (Owner)
  addProduct: (product: Omit<ProductItem, 'id'>) => Promise<ProductItem>;
  updateProduct: (id: string, updates: Partial<Omit<ProductItem, 'id'>>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  // Gallery management actions (Owner)
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => Promise<GalleryItem>;
  deleteGalleryItem: (id: string) => Promise<void>;

  // Order management actions (Owner)
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;

  // Business settings (Owner)
  updateBusiness: (updates: Partial<BusinessConfig>) => Promise<void>;

  // Backup & Reset (Owner)
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => { ok: boolean; message: string };
  resetCatalogToDefaults: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<ProductItem[]>(() =>
    readStorage<ProductItem[]>(STORAGE_KEYS.products, PRODUCTS)
  );
  const [gallery, setGallery] = useState<GalleryItem[]>(() =>
    readStorage<GalleryItem[]>(STORAGE_KEYS.gallery, GALLERY_ITEMS)
  );
  const [orders, setOrders] = useState<CustomerOrder[]>(() =>
    readStorage<CustomerOrder[]>(STORAGE_KEYS.orders, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [business, setBusiness] = useState<BusinessConfig>(() => {
    const saved = readStorage<Partial<BusinessConfig>>(STORAGE_KEYS.business, {});
    return {
      ...BUSINESS,
      ...saved,
      address: {
        ...BUSINESS.address,
        ...(saved.address ?? {}),
      },
    };
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);

  // Sync localStorage cache when not in cloud mode (and keep cart local always)
  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    const ok = writeStorage(STORAGE_KEYS.products, products);
    if (!ok) {
      setStorageWarning(
        'Browser storage is nearly full. Try uploading smaller images or deleting unused items.'
      );
    }
  }, [products]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    writeStorage(STORAGE_KEYS.gallery, gallery);
  }, [gallery]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    writeStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    writeStorage(STORAGE_KEYS.business, business);
  }, [business]);

  // Fetch public products + business settings (and orders if owner is signed in)
  const refreshCloudData = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) return;

    const [{ data: prodRows }, { data: galleryRows }, { data: bizRow }] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('gallery_items').select('*').order('created_at', { ascending: false }),
      supabase.from('business_settings').select('data').eq('id', 'main').maybeSingle(),
    ]);

    if (prodRows && prodRows.length > 0) {
      setProducts((prodRows as DbProductRow[]).map(fromDbProduct));
    }

    if (galleryRows && galleryRows.length > 0) {
      setGallery((galleryRows as DbGalleryRow[]).map(fromDbGallery));
    }

    if (bizRow?.data && typeof bizRow.data === 'object') {
      const remoteBiz = bizRow.data as Partial<BusinessConfig>;
      setBusiness((prev) => ({
        ...prev,
        ...remoteBiz,
        address: {
          ...prev.address,
          ...(remoteBiz.address ?? {}),
        },
      }));
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session) {
      const { data: orderRows } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (orderRows) {
        setOrders((orderRows as DbOrderRow[]).map(fromDbOrder));
      }
    }
  }, []);

  // Initialize Supabase auth listener + initial cloud data load
  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setAuthLoading(false);
      refreshCloudData();
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        refreshCloudData();
      } else {
        setOrders([]);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, [refreshCloudData]);

  const signInOwner = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (!supabase || !isSupabaseConfigured) {
        return { ok: false, error: 'Supabase is not configured yet.' };
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      await refreshCloudData();
      return { ok: true };
    },
    [refreshCloudData]
  );

  const signOutOwner = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setOrders([]);
  }, []);

  const changeOwnerPassword = useCallback(
    async (newPassword: string): Promise<{ ok: boolean; error?: string }> => {
      if (!supabase || !isSupabaseConfigured) {
        return { ok: false, error: 'Connect Supabase first to enable owner passwords.' };
      }
      if (newPassword.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },
    []
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category.trim()).filter(Boolean))
    );
    return ['All Products', ...unique];
  }, [products]);

  const cartSummary = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    let hasUnpriced = false;

    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      count += item.quantity;
      if (typeof product.unitPrice === 'number' && product.unitPrice >= 0) {
        subtotal += product.unitPrice * item.quantity;
      } else {
        hasUnpriced = true;
      }
    }
    return { count, subtotal, hasUnpriced };
  }, [cart, products]);

  const addToCart = useCallback((productId: string, quantity = 1) => {
    const qty = Math.max(1, Math.floor(quantity));
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { productId, quantity: qty }];
    });
  }, []);

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.floor(quantity) } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    async (input: {
      customerName: string;
      customerPhone: string;
      deliveryLocation: string;
      notes: string;
    }): Promise<CustomerOrder> => {
      const seq = readStorage<number>(STORAGE_KEYS.orderSeq, 1001);
      writeStorage(STORAGE_KEYS.orderSeq, seq + 1);
      const shortCode = isSupabaseConfigured
        ? `SST-${Date.now().toString(36).toUpperCase().slice(-5)}`
        : `SST-${seq}`;

      const lineItems: OrderLineItem[] = cart
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          if (!product) return null;
          const unitPrice =
            typeof product.unitPrice === 'number' && product.unitPrice >= 0
              ? product.unitPrice
              : null;
          return {
            productId: product.id,
            name: product.name,
            image: product.image,
            unitPrice,
            unitLabel: product.unitLabel || 'per unit',
            quantity: item.quantity,
            lineTotal: unitPrice !== null ? unitPrice * item.quantity : null,
          };
        })
        .filter((i): i is OrderLineItem => i !== null);

      const estimatedTotal = lineItems.reduce(
        (sum, item) => sum + (item.lineTotal ?? 0),
        0
      );
      const hasUnpricedItems = lineItems.some((item) => item.lineTotal === null);

      const order: CustomerOrder = {
        id: shortCode,
        createdAt: new Date().toISOString(),
        status: 'New',
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        deliveryLocation: input.deliveryLocation.trim(),
        notes: input.notes.trim(),
        items: lineItems,
        estimatedTotal,
        hasUnpricedItems,
      };

      if (supabase && isSupabaseConfigured) {
        const { error } = await supabase.from('orders').insert(toDbOrder(order));
        if (error) {
          setStorageWarning(`Could not save order online: ${error.message}`);
        } else if (session) {
          setOrders((prev) => [order, ...prev]);
        }
      } else {
        setOrders((prev) => [order, ...prev]);
      }

      setCart([]);
      return order;
    },
    [cart, products, session]
  );

  const addProduct = useCallback(
    async (productData: Omit<ProductItem, 'id'>): Promise<ProductItem> => {
      const slug = productData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 40);
      const id = `${slug || 'item'}-${Date.now().toString(36)}`;
      const newItem: ProductItem = { ...productData, id };

      if (supabase && isSupabaseConfigured) {
        const { error } = await supabase.from('products').insert(toDbProduct(newItem));
        if (error) {
          setStorageWarning(`Failed to save item online: ${error.message}`);
          throw error;
        }
      }
      setProducts((prev) => [newItem, ...prev]);
      return newItem;
    },
    []
  );

  const updateProduct = useCallback(
    async (id: string, updates: Partial<Omit<ProductItem, 'id'>>) => {
      let nextItem: ProductItem | null = null;
      setProducts((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          nextItem = { ...item, ...updates };
          return nextItem;
        })
      );

      if (supabase && isSupabaseConfigured && nextItem) {
        const { error } = await supabase
          .from('products')
          .upsert(toDbProduct(nextItem));
        if (error) {
          setStorageWarning(`Failed to update item online: ${error.message}`);
        }
      }
    },
    []
  );

  const deleteProduct = useCallback(async (id: string) => {
    if (supabase && isSupabaseConfigured) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        setStorageWarning(`Failed to delete item online: ${error.message}`);
        return;
      }
    }
    setProducts((prev) => prev.filter((item) => item.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
  }, []);

  const addGalleryItem = useCallback(
    async (itemData: Omit<GalleryItem, 'id'>): Promise<GalleryItem> => {
      const newItem: GalleryItem = {
        ...itemData,
        id: `gal-${Date.now().toString(36)}`,
      };
      if (supabase && isSupabaseConfigured) {
        const { error } = await supabase
          .from('gallery_items')
          .insert(toDbGallery(newItem));
        if (error) {
          setStorageWarning(`Failed to add gallery photo online: ${error.message}`);
          throw error;
        }
      }
      setGallery((prev) => [newItem, ...prev]);
      return newItem;
    },
    []
  );

  const deleteGalleryItem = useCallback(async (id: string) => {
    if (supabase && isSupabaseConfigured) {
      const { error } = await supabase.from('gallery_items').delete().eq('id', id);
      if (error) {
        setStorageWarning(`Failed to delete gallery photo online: ${error.message}`);
        return;
      }
    }
    setGallery((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (supabase && isSupabaseConfigured) {
        const { error } = await supabase
          .from('orders')
          .update({ status })
          .eq('id', orderId);
        if (error) {
          setStorageWarning(`Failed to update order status: ${error.message}`);
          return;
        }
      }
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status } : order))
      );
    },
    []
  );

  const deleteOrder = useCallback(async (orderId: string) => {
    if (supabase && isSupabaseConfigured) {
      const { error } = await supabase.from('orders').delete().eq('id', orderId);
      if (error) {
        setStorageWarning(`Failed to delete order: ${error.message}`);
        return;
      }
    }
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  }, []);

  const updateBusiness = useCallback(
    async (updates: Partial<BusinessConfig>) => {
      let nextBiz: BusinessConfig | null = null;
      setBusiness((prev) => {
        nextBiz = {
          ...prev,
          ...updates,
          address: {
            ...prev.address,
            ...(updates.address ?? {}),
          },
        };
        return nextBiz;
      });

      if (supabase && isSupabaseConfigured && nextBiz) {
        const { error } = await supabase
          .from('business_settings')
          .upsert({ id: 'main', data: nextBiz, updated_at: new Date().toISOString() });
        if (error) {
          setStorageWarning(`Failed to save business settings online: ${error.message}`);
        }
      }
    },
    []
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        products,
        orders,
        business,
      },
      null,
      2
    );
  }, [products, orders, business]);

  const importBackupJson = useCallback(
    (jsonText: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(jsonText);
        if (Array.isArray(parsed.products)) {
          setProducts(parsed.products);
        }
        if (Array.isArray(parsed.orders)) {
          setOrders(parsed.orders);
        }
        if (parsed.business && typeof parsed.business === 'object') {
          setBusiness((prev) => ({
            ...prev,
            ...parsed.business,
            address: {
              ...prev.address,
              ...(parsed.business.address ?? {}),
            },
          }));
        }
        return { ok: true, message: 'Backup data imported successfully.' };
      } catch {
        return { ok: false, message: 'Invalid JSON backup file.' };
      }
    },
    []
  );

  const resetCatalogToDefaults = useCallback(async () => {
    if (supabase && isSupabaseConfigured) {
      const { error } = await supabase
        .from('products')
        .upsert(PRODUCTS.map(toDbProduct));
      if (error) {
        setStorageWarning(`Failed to seed defaults online: ${error.message}`);
        return;
      }
      await refreshCloudData();
    } else {
      setProducts(PRODUCTS);
    }
    setCart([]);
  }, [refreshCloudData]);

  const value: StoreContextValue = {
    products,
    gallery,
    categories,
    orders,
    cart,
    cartCount: cartSummary.count,
    cartSubtotal: cartSummary.subtotal,
    cartHasUnpricedItems: cartSummary.hasUnpriced,
    business,
    isCartOpen,
    setIsCartOpen,
    storageWarning,
    clearStorageWarning: () => setStorageWarning(null),
    isCloudEnabled: isSupabaseConfigured,
    authLoading,
    session,
    signInOwner,
    signOutOwner,
    changeOwnerPassword,
    refreshCloudData,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeOrder,
    addProduct,
    updateProduct,
    deleteProduct,
    addGalleryItem,
    deleteGalleryItem,
    updateOrderStatus,
    deleteOrder,
    updateBusiness,
    exportBackupJson,
    importBackupJson,
    resetCatalogToDefaults,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
