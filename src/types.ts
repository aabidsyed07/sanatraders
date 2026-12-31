export type PageRoute =
  | 'home'
  | 'about'
  | 'products'
  | 'shed-solutions'
  | 'gallery'
  | 'contact'
  | 'privacy'
  | 'owner';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  image: string;
  imageAlt: string;
  /** Numeric price per unit (in INR). Leave null until owner sets a real price. */
  unitPrice: number | null;
  /** Unit label shown beside the price, e.g. "per sheet", "per sq.ft", "per piece". */
  unitLabel: string;
  /** Optional legacy display price override. Leave empty to format from unitPrice. */
  price?: string;
  /** Minimum order quantity (optional). */
  minOrderQty?: number;
  /** Extra ordering requirements set by the owner (e.g. specify colour/length). */
  requirementsNote?: string;
  /** Availability status label — editable from Owner Dashboard. */
  availability: string;
  /** Editable specification rows. */
  specs: ProductSpec[];
  /** Common applications for customer clarity. */
  applications: string[];
  /** Featured on Home page preview. */
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus =
  | 'New'
  | 'Contacted'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export interface OrderLineItem {
  productId: string;
  name: string;
  image: string;
  unitPrice: number | null;
  unitLabel: string;
  quantity: number;
  lineTotal: number | null;
}

export interface CustomerOrder {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  deliveryLocation: string;
  notes: string;
  items: OrderLineItem[];
  /** Sum of all priced line items. */
  estimatedTotal: number;
  /** True if at least one item in the order does not yet have a unit price set. */
  hasUnpricedItems: boolean;
}

export interface ShedSolutionItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  suggestedMaterials: string[];
  enquirySubject: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Roofing Sheets' | 'Steel Materials' | 'Industrial Sheds' | 'Shed Projects';
  caption: string;
  image: string;
  imageAlt: string;
  isPlaceholder?: boolean;
}

export interface WhatsAppModalState {
  isOpen: boolean;
  title: string;
  message: string;
}
