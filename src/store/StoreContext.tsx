import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { BUSINESS, type BusinessConfig } from '../data/business';
import { PRODUCTS, formatINR } from '../data/products';
import type {
  CartItem,
  CustomerOrder,
  OrderLineItem,
  OrderStatus,
  ProductItem,
} from '../types';

const STORAGE_KEYS = {
  products: 'sst_products_v1',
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

/**
 * Compresses an uploaded image file to a manageable JPEG data URL so it
 * persists reliably in browser localStorage and renders immediately everywhere.
 */
export async function compressUploadedImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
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

interface StoreContextValue {
  products: ProductItem[];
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
  }) => CustomerOrder;

  // Product management actions (Owner)
  addProduct: (product: Omit<ProductItem, 'id'>) => ProductItem;
  updateProduct: (id: string, updates: Partial<Omit<ProductItem, 'id'>>) => void;
  deleteProduct: (id: string) => void;

  // Order management actions (Owner)
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  deleteOrder: (orderId: string) => void;

  // Business settings (Owner)
  updateBusiness: (updates: Partial<BusinessConfig>) => void;

  // Backup & Reset (Owner)
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => { ok: boolean; message: string };
  resetCatalogToDefaults: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<ProductItem[]>(() =>
    readStorage<ProductItem[]>(STORAGE_KEYS.products, PRODUCTS)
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

  useEffect(() => {
    const ok = writeStorage(STORAGE_KEYS.products, products);
    if (!ok) {
      setStorageWarning(
        'Browser storage is nearly full. Try uploading smaller images or deleting unused items.'
      );
    }
  }, [products]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.business, business);
  }, [business]);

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
    (input: {
      customerName: string;
      customerPhone: string;
      deliveryLocation: string;
      notes: string;
    }): CustomerOrder => {
      const seq = readStorage<number>(STORAGE_KEYS.orderSeq, 1001);
      writeStorage(STORAGE_KEYS.orderSeq, seq + 1);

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
        id: `SST-${seq}`,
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

      setOrders((prev) => [order, ...prev]);
      setCart([]);
      return order;
    },
    [cart, products]
  );

  const addProduct = useCallback(
    (productData: Omit<ProductItem, 'id'>): ProductItem => {
      const slug = productData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 40);
      const id = `${slug || 'item'}-${Date.now().toString(36)}`;
      const newItem: ProductItem = {
        ...productData,
        id,
      };
      setProducts((prev) => [newItem, ...prev]);
      return newItem;
    },
    []
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Omit<ProductItem, 'id'>>) => {
      setProducts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
    },
    []
  );

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  }, []);

  const deleteOrder = useCallback((orderId: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  }, []);

  const updateBusiness = useCallback((updates: Partial<BusinessConfig>) => {
    setBusiness((prev) => ({
      ...prev,
      ...updates,
      address: {
        ...prev.address,
        ...(updates.address ?? {}),
      },
    }));
  }, []);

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

  const resetCatalogToDefaults = useCallback(() => {
    setProducts(PRODUCTS);
    setCart([]);
  }, []);

  const value: StoreContextValue = {
    products,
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
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeOrder,
    addProduct,
    updateProduct,
    deleteProduct,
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
