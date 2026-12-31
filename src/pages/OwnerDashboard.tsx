import { type ChangeEvent, type FormEvent, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  Image as ImageIcon,
  ImagePlus,
  Info,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatINR, getProductPriceDisplay, PRODUCT_CATEGORIES } from '../data/products';
import {
  buildOrderWhatsAppMessage,
  compressUploadedImage,
  useStore,
} from '../store/StoreContext';
import type { GalleryItem, OrderStatus, ProductItem, ProductSpec } from '../types';
import { SmartImage } from '../components/SmartImage';

interface OwnerDashboardProps {
  onBackToSite: () => void;
  onWhatsAppClick: (title: string, message: string) => void;
}

type OwnerTab = 'overview' | 'products' | 'gallery' | 'orders' | 'settings';

const AVAILABILITY_OPTIONS = [
  'In Stock',
  'Subject to confirmation',
  'Limited Stock',
  'Out of Stock',
];

const UNIT_OPTIONS = [
  'per sheet',
  'per sq.ft',
  'per piece',
  'per kg',
  'per meter',
  'per bundle',
  'per set',
  'per box',
];

const ORDER_STATUSES: OrderStatus[] = [
  'New',
  'Contacted',
  'Confirmed',
  'Completed',
  'Cancelled',
];

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  New: 'bg-amber-100 text-amber-800 border-amber-300',
  Contacted: 'bg-blue-100 text-blue-800 border-blue-300',
  Confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Completed: 'bg-slate-200 text-slate-800 border-slate-300',
  Cancelled: 'bg-red-100 text-red-700 border-red-300',
};

interface ProductFormState {
  name: string;
  category: string;
  unitPrice: string;
  unitLabel: string;
  minOrderQty: string;
  availability: string;
  image: string;
  shortDescription: string;
  description: string;
  requirementsNote: string;
  featured: boolean;
  specs: ProductSpec[];
  applicationsText: string;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  category: 'Colour Coated Roofing Sheets',
  unitPrice: '',
  unitLabel: 'per sheet',
  minOrderQty: '1',
  availability: 'In Stock',
  image: '/images/prod-colour-coated.jpg',
  shortDescription: '',
  description: '',
  requirementsNote: '',
  featured: true,
  specs: [{ label: 'Thickness', value: '' }],
  applicationsText: '',
};

export function OwnerDashboard({
  onBackToSite,
  onWhatsAppClick,
}: OwnerDashboardProps) {
  const {
    products,
    gallery,
    orders,
    business,
    storageWarning,
    clearStorageWarning,
    isCloudEnabled,
    authLoading,
    session,
    signInOwner,
    signOutOwner,
    changeOwnerPassword,
    refreshCloudData,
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
  } = useStore();

  const [galForm, setGalForm] = useState<{
    title: string;
    category: GalleryItem['category'];
    caption: string;
    image: string;
  }>({
    title: '',
    category: 'Roofing Sheets',
    caption: '',
    image: '/images/prod-colour-coated.jpg',
  });
  const [galUploading, setGalUploading] = useState(false);
  const galFileInputRef = useRef<HTMLInputElement | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<OwnerTab>('overview');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  // Business settings local form state
  const [bizForm, setBizForm] = useState({
    name: business.name,
    addressFull: business.address.full,
    phoneNumber: business.phoneNumber,
    phoneDisplay: business.phoneDisplay,
    whatsappNumber: business.whatsappNumber,
    whatsappDisplay: business.whatsappDisplay,
    email: business.email,
    weekdayHours: business.businessHours[0]?.hours ?? '',
    sundayHours: business.businessHours[1]?.hours ?? '',
    hoursConfirmed: business.hoursConfirmed,
    supplyScopeNote: business.supplyScopeNote,
    whatsappMessageTemplate:
      business.whatsappMessageTemplate ||
      'Hello {business}, I am interested in {product}. Please share the price, availability, and details.',
    securityNote: business.securityNote || '',
    privacyPolicyText: business.privacyPolicyText || '',
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const openAddProduct = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowProductForm(true);
    setActiveTab('products');
  };

  const openEditProduct = (product: ProductItem) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      unitPrice: product.unitPrice !== null ? String(product.unitPrice) : '',
      unitLabel: product.unitLabel || 'per sheet',
      minOrderQty: String(product.minOrderQty || 1),
      availability: product.availability,
      image: product.image,
      shortDescription: product.shortDescription,
      description: product.description,
      requirementsNote: product.requirementsNote || '',
      featured: Boolean(product.featured),
      specs: product.specs.length > 0 ? product.specs : [{ label: '', value: '' }],
      applicationsText: product.applications.join(', '),
    });
    setShowProductForm(true);
    setActiveTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.');
      return;
    }
    setUploadingImage(true);
    try {
      const compressed = await compressUploadedImage(file);
      setForm((prev) => ({ ...prev, image: compressed }));
      showToast('Image uploaded and ready to save.');
    } catch {
      showToast('Failed to process uploaded image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleOwnerLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);
    const result = await signInOwner(loginEmail, loginPassword);
    setLoginSubmitting(false);
    if (!result.ok) {
      setLoginError(result.error || 'Invalid email or password.');
    } else {
      setLoginPassword('');
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Product name is required.');
      return;
    }

    const parsedPrice =
      form.unitPrice.trim() === '' ? null : Number(form.unitPrice.trim());
    const validPrice =
      parsedPrice !== null && !Number.isNaN(parsedPrice) && parsedPrice >= 0
        ? parsedPrice
        : null;

    const cleanSpecs = form.specs.filter(
      (s) => s.label.trim().length > 0 && s.value.trim().length > 0
    );
    const applications = form.applicationsText
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);

    const payload: Omit<ProductItem, 'id'> = {
      name: form.name.trim(),
      category: form.category.trim() || 'General',
      unitPrice: validPrice,
      unitLabel: form.unitLabel.trim() || 'per unit',
      minOrderQty: Math.max(1, parseInt(form.minOrderQty, 10) || 1),
      availability: form.availability,
      image: form.image.trim() || '/images/prod-colour-coated.jpg',
      imageAlt: form.name.trim(),
      shortDescription:
        form.shortDescription.trim() ||
        'Quality roofing and steel material available on order.',
      description:
        form.description.trim() ||
        form.shortDescription.trim() ||
        'Contact Sana Steel Traders to confirm stock and specifications.',
      requirementsNote: form.requirementsNote.trim() || undefined,
      featured: form.featured,
      specs: cleanSpecs,
      applications,
    };

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
        showToast(`Updated "${payload.name}" on the website.`);
      } else {
        await addProduct(payload);
        showToast(`Added "${payload.name}" — now live on the website!`);
      }
      setShowProductForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch {
      showToast('Failed to save item. Please check connection and try again.');
    }
  };

  const handleSaveBusiness = async (e: FormEvent) => {
    e.preventDefault();
    await updateBusiness({
      name: bizForm.name.trim() || business.name,
      address: {
        ...business.address,
        full: bizForm.addressFull.trim() || business.address.full,
      },
      phoneNumber: bizForm.phoneNumber.trim(),
      phoneDisplay: bizForm.phoneDisplay.trim() || 'Contact number to be added',
      whatsappNumber: bizForm.whatsappNumber.replace(/\D/g, ''),
      whatsappDisplay: bizForm.whatsappDisplay.trim() || 'WhatsApp number to be added',
      email: bizForm.email.trim(),
      businessHours: [
        { days: 'Monday – Saturday', hours: bizForm.weekdayHours.trim() || 'Hours to be updated' },
        { days: 'Sunday', hours: bizForm.sundayHours.trim() || 'Hours to be updated' },
      ],
      hoursConfirmed: bizForm.hoursConfirmed,
      supplyScopeNote: bizForm.supplyScopeNote.trim(),
      whatsappMessageTemplate: bizForm.whatsappMessageTemplate.trim(),
      securityNote: bizForm.securityNote.trim(),
      privacyPolicyText: bizForm.privacyPolicyText.trim(),
    });
    showToast('Business, WhatsApp & privacy settings saved.');
  };

  const handleGalleryImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setGalUploading(true);
    try {
      const url = await compressUploadedImage(file);
      setGalForm((prev) => ({ ...prev, image: url }));
      showToast('Gallery photo ready to save.');
    } catch {
      showToast('Could not process gallery image.');
    } finally {
      setGalUploading(false);
    }
  };

  const handleAddGalleryItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!galForm.title.trim()) {
      showToast('Please enter a title for the photo.');
      return;
    }
    try {
      await addGalleryItem({
        title: galForm.title.trim(),
        category: galForm.category,
        caption: galForm.caption.trim(),
        image: galForm.image.trim() || '/images/prod-colour-coated.jpg',
        imageAlt: galForm.title.trim(),
        isPlaceholder: false,
      });
      setGalForm({
        title: '',
        category: 'Roofing Sheets',
        caption: '',
        image: '/images/prod-colour-coated.jpg',
      });
      showToast('Photo added to the live Gallery!');
    } catch {
      showToast('Failed to add gallery photo.');
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPwSaving(true);
    const res = await changeOwnerPassword(newPassword);
    setPwSaving(false);
    if (res.ok) {
      setNewPassword('');
      showToast('Owner password updated successfully.');
    } else {
      showToast(res.error || 'Could not update password.');
    }
  };

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sana-steel-traders-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importBackupJson(String(reader.result ?? ''));
      showToast(result.message);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const pricedCount = products.filter(
    (p) => typeof p.unitPrice === 'number' && p.unitPrice >= 0
  ).length;
  const newOrdersCount = orders.filter((o) => o.status === 'New').length;
  const totalOrderValue = orders.reduce((s, o) => s + o.estimatedTotal, 0);

  const visibleOrders =
    orderStatusFilter === 'All'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  // Real Supabase Owner Auth gate when cloud database is connected
  if (isCloudEnabled && authLoading) {
    return (
      <div className="min-h-screen bg-[#0f1419] text-white flex items-center justify-center p-6">
        <p className="text-sm text-slate-300">Checking owner session...</p>
      </div>
    );
  }

  if (isCloudEnabled && !session) {
    return (
      <div className="min-h-screen bg-[#0f1419] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl bg-white p-7 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0f1419] text-amber-400">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold uppercase text-[#0f1419] leading-none">
                Owner Sign In
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">{business.name}</p>
            </div>
          </div>

          {loginError && (
            <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
              {loginError}
            </div>
          )}

          <form onSubmit={handleOwnerLogin} className="space-y-4">
            <div>
              <label
                htmlFor="owner-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1"
              >
                Owner Email
              </label>
              <input
                id="owner-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="owner@example.com"
                className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="owner-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1"
              >
                Password
              </label>
              <input
                id="owner-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={loginSubmitting}
              className="w-full rounded-md bg-amber-500 px-4 py-3 text-sm font-bold text-[#0f1419] hover:bg-amber-400 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loginSubmitting ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0f1419] pt-1 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Customer Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f3f6]">
      {/* Owner Header Bar */}
      <div className="bg-[#0f1419] text-white border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 mb-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Customer Website
            </button>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight">
              Owner <span className="text-amber-400">Dashboard</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Add items, upload images, set costs &amp; requirements, and manage customer orders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openAddProduct}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add New Item
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export Backup
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import
            </button>
            {isCloudEnabled && (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    await refreshCloudData();
                    showToast('Synced latest data from cloud.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-3 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Sync
                </button>
                <button
                  type="button"
                  onClick={() => signOutOwner()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-red-400/40 bg-red-500/15 px-3 py-2.5 text-xs font-semibold text-red-200 hover:bg-red-500/25 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              </>
            )}
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex gap-1 overflow-x-auto">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              {
                id: 'products',
                label: `Items & Pricing (${products.length})`,
                icon: Package,
              },
              {
                id: 'gallery',
                label: `Gallery Photos (${gallery.length})`,
                icon: ImageIcon,
              },
              {
                id: 'orders',
                label: `Customer Orders (${orders.length})`,
                icon: ClipboardList,
                badge: newOrdersCount > 0 ? newOrdersCount : undefined,
              },
              { id: 'settings', label: 'Settings & Privacy', icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-amber-400 text-amber-400 bg-white/5'
                    : 'border-transparent text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
                {'badge' in tab && tab.badge ? (
                  <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-[#0f1419]">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
        {/* Cloud Sync / Local Mode Status Notice */}
        {isCloudEnabled ? (
          <div className="flex items-start gap-3 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-950">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Cloud Sync Active (Supabase):</strong> Signed in as{' '}
              <strong>{session?.user?.email}</strong>. Items, uploaded images, prices,
              phone/WhatsApp numbers, and customer orders sync live across all devices.
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-950">
            <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Local Mode (Supabase keys not yet added):</strong> To enable real
              owner login and live syncing across all customer phones, run{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                supabase/schema.sql
              </code>{' '}
              in Supabase and add{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                VITE_SUPABASE_URL
              </code>{' '}
              and{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              in Render Environment Variables.
            </p>
          </div>
        )}

        {storageWarning && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
            <span>{storageWarning}</span>
            <button
              type="button"
              onClick={clearStorageWarning}
              className="text-red-700 hover:text-red-900 cursor-pointer"
              aria-label="Dismiss warning"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Toast notification */}
        {toast && (
          <div
            role="status"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-lg bg-[#0f1419] px-5 py-3 text-sm font-semibold text-white shadow-2xl border border-amber-500/40"
          >
            <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>{toast}</span>
          </div>
        )}

        {/* ===================== OVERVIEW TAB ===================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Catalog Items', value: String(products.length), sub: `${pricedCount} with prices set` },
                { label: 'Total Orders', value: String(orders.length), sub: `${newOrdersCount} new order(s)` },
                { label: 'Priced Order Value', value: totalOrderValue > 0 ? formatINR(totalOrderValue) : '₹0', sub: 'Sum of priced items' },
                { label: 'WhatsApp Setup', value: business.whatsappNumber.length >= 10 ? 'Active' : 'Pending', sub: 'Set in Business Settings' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-[#0f1419]">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">{stat.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="font-display text-2xl font-bold uppercase text-[#0f1419]">
                  Quick Actions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={openAddProduct}
                    className="flex items-center gap-2 rounded-lg bg-amber-500 p-4 text-left font-bold text-sm text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <Plus className="h-5 w-5 shrink-0" />
                    <span>Add New Product &amp; Cost</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="flex items-center gap-2 rounded-lg bg-[#0f1419] p-4 text-left font-bold text-sm text-white hover:bg-[#1e2732] transition-colors cursor-pointer"
                  >
                    <ClipboardList className="h-5 w-5 text-amber-400 shrink-0" />
                    <span>View Customer Orders ({orders.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-left font-semibold text-sm text-[#0f1419] hover:border-amber-400 transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-5 w-5 text-amber-600 shrink-0" />
                    <span>Edit Existing Prices</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-left font-semibold text-sm text-[#0f1419] hover:border-amber-400 transition-colors cursor-pointer"
                  >
                    <Settings className="h-5 w-5 text-amber-600 shrink-0" />
                    <span>Update Phone &amp; WhatsApp</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-2xl font-bold uppercase text-[#0f1419]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">
                    No customer orders placed yet. Orders placed from the website will
                    appear here automatically.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {orders.slice(0, 4).map((order) => (
                      <li
                        key={order.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0f1419]">
                            {order.id} — {order.customerName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {order.items.length} item(s) • {order.customerPhone}
                          </p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE_STYLES[order.status]}`}
                          >
                            {order.status}
                          </span>
                          <p className="text-xs font-bold text-[#0f1419] mt-1">
                            {order.estimatedTotal > 0
                              ? formatINR(order.estimatedTotal)
                              : 'To quote'}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================== PRODUCTS TAB ===================== */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#0f1419]">
                  Manage Items, Images &amp; Costs
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Changes appear immediately on the customer website.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!showProductForm && (
                  <button
                    type="button"
                    onClick={openAddProduct}
                    className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-bold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Item
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        'Reset all products back to the default starter catalog?'
                      )
                    ) {
                      resetCatalogToDefaults();
                      showToast('Catalog reset to defaults.');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </button>
              </div>
            </div>

            {/* Add / Edit Product Form */}
            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="rounded-xl border border-amber-300 bg-white p-6 shadow-md space-y-5"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="font-display text-2xl font-bold uppercase text-[#0f1419]">
                    {editingId ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProductForm(false);
                      setEditingId(null);
                    }}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                    aria-label="Close form"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Image Upload column */}
                  <div className="lg:col-span-4 space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Item Image
                    </label>
                    <SmartImage
                      src={form.image}
                      alt={form.name || 'Product preview'}
                      containerClassName="aspect-[4/3] w-full rounded-lg border border-slate-200"
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0f1419] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1e2732] disabled:opacity-60 cursor-pointer"
                    >
                      <ImagePlus className="h-4 w-4 text-amber-400" />
                      {uploadingImage ? 'Compressing Image...' : 'Upload Image from Device'}
                    </button>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Or paste image path / URL
                      </label>
                      <input
                        type="text"
                        value={form.image.startsWith('data:') ? '' : form.image}
                        onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                        placeholder="/images/prod-colour-coated.jpg"
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Details column */}
                  <div className="lg:col-span-8 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Item Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                          placeholder="e.g. 0.5mm Colour Coated Sheet"
                          className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Category
                        </label>
                        <input
                          list="sst-categories"
                          type="text"
                          value={form.category}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, category: e.target.value }))
                          }
                          placeholder="Select or type category"
                          className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                        />
                        <datalist id="sst-categories">
                          {PRODUCT_CATEGORIES.filter((c) => c !== 'All Products').map(
                            (cat) => (
                              <option key={cat} value={cat} />
                            )
                          )}
                        </datalist>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Cost (₹ INR)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={form.unitPrice}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, unitPrice: e.target.value }))
                          }
                          placeholder="Leave empty = Quote"
                          className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Unit Label
                        </label>
                        <select
                          value={form.unitLabel}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, unitLabel: e.target.value }))
                          }
                          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:border-amber-500 focus:outline-none"
                        >
                          {UNIT_OPTIONS.map((unit) => (
                            <option key={unit} value={unit}>
                              {unit}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Min. Order Qty
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={form.minOrderQty}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, minOrderQty: e.target.value }))
                          }
                          className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Availability
                        </label>
                        <select
                          value={form.availability}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, availability: e.target.value }))
                          }
                          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:border-amber-500 focus:outline-none"
                        >
                          {AVAILABILITY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Short Description
                      </label>
                      <textarea
                        rows={2}
                        value={form.shortDescription}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, shortDescription: e.target.value }))
                        }
                        placeholder="Brief summary shown on the product card..."
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Order Requirements / Notes for Customer
                      </label>
                      <input
                        type="text"
                        value={form.requirementsNote}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, requirementsNote: e.target.value }))
                        }
                        placeholder="e.g. Specify colour & sheet length, minimum 10 sheets for custom cut..."
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    {/* Editable Specifications */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                          Specifications
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              specs: [...p.specs, { label: '', value: '' }],
                            }))
                          }
                          className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                        >
                          + Add Spec Row
                        </button>
                      </div>
                      {form.specs.map((spec, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input
                            type="text"
                            value={spec.label}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                specs: p.specs.map((s, i) =>
                                  i === idx ? { ...s, label: e.target.value } : s
                                ),
                              }))
                            }
                            placeholder="Label (e.g. Thickness)"
                            className="w-1/3 rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-amber-500 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={spec.value}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                specs: p.specs.map((s, i) =>
                                  i === idx ? { ...s, value: e.target.value } : s
                                ),
                              }))
                            }
                            placeholder="Value (e.g. 0.50 mm)"
                            className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-amber-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm((p) => ({
                                ...p,
                                specs: p.specs.filter((_, i) => i !== idx),
                              }))
                            }
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label="Remove spec row"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.featured}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, featured: e.target.checked }))
                          }
                          className="h-4 w-4 accent-amber-500"
                        />
                        Feature this item on the Home Page
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowProductForm(false);
                            setEditingId(null);
                          }}
                          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-5 py-2 text-sm font-bold text-[#0f1419] hover:bg-amber-400 cursor-pointer"
                        >
                          <Save className="h-4 w-4" />
                          {editingId ? 'Save Changes' : 'Add to Website'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* Products List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col rounded-xl bg-white border border-slate-200 overflow-hidden shadow-sm"
                >
                  <SmartImage
                    src={product.image}
                    alt={product.imageAlt}
                    containerClassName="aspect-[16/10] w-full"
                  />
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-xl font-bold uppercase text-[#0f1419] leading-tight">
                        {product.name}
                      </h3>
                      <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                        {product.availability}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{product.category}</p>
                    <p className="mt-2 text-sm font-extrabold text-emerald-700">
                      {getProductPriceDisplay(product)}
                    </p>
                    {product.requirementsNote && (
                      <p className="mt-1.5 text-[11px] text-amber-800 line-clamp-2">
                        Req: {product.requirementsNote}
                      </p>
                    )}

                    <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => openEditProduct(product)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0f1419] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1e2732] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit / Set Cost
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete "${product.name}"?`)) {
                            deleteProduct(product.id);
                            showToast(`Deleted "${product.name}".`);
                          }
                        }}
                        className="inline-flex items-center justify-center rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== GALLERY TAB ===================== */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#0f1419]">
                Manage Website Gallery Photos
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Upload real shop, stock, or shed photographs — visible to all customers immediately.
              </p>
            </div>

            <form
              onSubmit={handleAddGalleryItem}
              className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-5"
            >
              <div className="md:col-span-4 space-y-2.5">
                <SmartImage
                  src={galForm.image}
                  alt={galForm.title || 'Gallery preview'}
                  containerClassName="aspect-[4/3] w-full rounded-lg border border-slate-200"
                />
                <input
                  ref={galFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={galUploading}
                  onClick={() => galFileInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0f1419] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e2732] disabled:opacity-60 cursor-pointer"
                >
                  <ImagePlus className="h-4 w-4 text-amber-400" />
                  {galUploading ? 'Uploading...' : 'Upload Photo from Device'}
                </button>
              </div>

              <div className="md:col-span-8 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Photo Title <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={galForm.title}
                      onChange={(e) => setGalForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="e.g. Godown Sheet Stock"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Category
                    </label>
                    <select
                      value={galForm.category}
                      onChange={(e) =>
                        setGalForm((p) => ({
                          ...p,
                          category: e.target.value as GalleryItem['category'],
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:border-amber-500 focus:outline-none"
                    >
                      <option value="Roofing Sheets">Roofing Sheets</option>
                      <option value="Steel Materials">Steel Materials</option>
                      <option value="Industrial Sheds">Industrial Sheds</option>
                      <option value="Shed Projects">Shed Projects</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Caption / Description
                  </label>
                  <input
                    type="text"
                    value={galForm.caption}
                    onChange={(e) => setGalForm((p) => ({ ...p, caption: e.target.value }))}
                    placeholder="Short description shown under the photo"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-amber-500 px-5 py-2.5 text-sm font-bold text-[#0f1419] hover:bg-amber-400 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Photo to Gallery
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl overflow-hidden bg-white border border-slate-200 shadow-sm flex flex-col"
                >
                  <SmartImage
                    src={item.image}
                    alt={item.imageAlt}
                    containerClassName="aspect-[4/3] w-full"
                  />
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0f1419] truncate">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Remove "${item.title}" from gallery?`)) {
                          deleteGalleryItem(item.id);
                          showToast('Gallery photo removed.');
                        }
                      }}
                      className="rounded-md border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100 cursor-pointer shrink-0"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== ORDERS TAB ===================== */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#0f1419]">
                  Customer Orders
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Review placed orders, update statuses, or contact customers directly.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['All', ...ORDER_STATUSES] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setOrderStatusFilter(status)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                      orderStatusFilter === status
                        ? 'bg-[#0f1419] text-amber-400'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-amber-400'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {visibleOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 px-6 text-center">
                <ClipboardList className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <h3 className="font-display text-2xl font-bold uppercase text-[#0f1419]">
                  No orders in this view
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  When customers add items to their cart and click Confirm &amp; Place
                  Order, they appear right here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleOrders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-2xl font-extrabold text-[#0f1419]">
                            {order.id}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE_STYLES[order.status]}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {new Date(order.createdAt).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Order status for ${order.id}`}
                          value={order.status}
                          onChange={(e) => {
                            updateOrderStatus(order.id, e.target.value as OrderStatus);
                            showToast(`Order ${order.id} marked as ${e.target.value}.`);
                          }}
                          className="rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0f1419] focus:border-amber-500 focus:outline-none"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            onWhatsAppClick(
                              `Order ${order.id}`,
                              buildOrderWhatsAppMessage(order, business.name)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </button>

                        <a
                          href={`tel:${order.customerPhone}`}
                          className="inline-flex items-center gap-1 rounded-md bg-[#0f1419] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e2732]"
                        >
                          <Phone className="h-3.5 w-3.5 text-amber-400" />
                          Call
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete order ${order.id}?`)) {
                              deleteOrder(order.id);
                            }
                          }}
                          className="rounded-md border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
                          aria-label={`Delete order ${order.id}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 rounded-lg p-3 border border-slate-100">
                      <div>
                        <span className="font-bold uppercase text-slate-500 block">
                          Customer
                        </span>
                        <span className="font-semibold text-[#0f1419]">
                          {order.customerName}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold uppercase text-slate-500 block">
                          Phone
                        </span>
                        <span className="font-semibold text-[#0f1419]">
                          {order.customerPhone}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold uppercase text-slate-500 block">
                          Location
                        </span>
                        <span className="font-semibold text-[#0f1419]">
                          {order.deliveryLocation || 'Not specified'}
                        </span>
                      </div>
                    </div>

                    {order.notes && (
                      <p className="text-xs bg-amber-50 border border-amber-200 rounded-md px-3 py-2 text-amber-950">
                        <strong>Customer Requirements:</strong> {order.notes}
                      </p>
                    )}

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 uppercase">
                            <th className="py-2 pr-3">Item</th>
                            <th className="py-2 px-3">Unit Cost</th>
                            <th className="py-2 px-3 text-center">Qty</th>
                            <th className="py-2 pl-3 text-right">Line Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {order.items.map((item) => (
                            <tr key={item.productId}>
                              <td className="py-2 pr-3 font-semibold text-[#0f1419]">
                                {item.name}
                              </td>
                              <td className="py-2 px-3 text-slate-600">
                                {item.unitPrice !== null
                                  ? `${formatINR(item.unitPrice)} ${item.unitLabel}`
                                  : 'Price on Request'}
                              </td>
                              <td className="py-2 px-3 text-center font-bold">
                                {item.quantity}
                              </td>
                              <td className="py-2 pl-3 text-right font-bold text-[#0f1419]">
                                {item.lineTotal !== null
                                  ? formatINR(item.lineTotal)
                                  : 'To quote'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {order.hasUnpricedItems
                          ? 'Subtotal (priced items — rest to be quoted)'
                          : 'Estimated Order Total'}
                      </span>
                      <span className="font-display text-2xl font-extrabold text-emerald-700">
                        {order.estimatedTotal > 0
                          ? formatINR(order.estimatedTotal)
                          : 'To be quoted'}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===================== SETTINGS TAB ===================== */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveBusiness}
            className="rounded-xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm max-w-3xl space-y-5"
          >
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#0f1419]">
                Business Contact Settings
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Updates phone, WhatsApp, address, and timings across the entire website.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  value={bizForm.name}
                  onChange={(e) => setBizForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={bizForm.email}
                  onChange={(e) => setBizForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Optional business email"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Full Address
              </label>
              <input
                type="text"
                value={bizForm.addressFull}
                onChange={(e) =>
                  setBizForm((p) => ({ ...p, addressFull: e.target.value }))
                }
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Phone Number (for click-to-call)
                </label>
                <input
                  type="tel"
                  value={bizForm.phoneNumber}
                  onChange={(e) =>
                    setBizForm((p) => ({ ...p, phoneNumber: e.target.value }))
                  }
                  placeholder="e.g. +9198XXXXXXXX"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Phone Display Text
                </label>
                <input
                  type="text"
                  value={bizForm.phoneDisplay}
                  onChange={(e) =>
                    setBizForm((p) => ({ ...p, phoneDisplay: e.target.value }))
                  }
                  placeholder="e.g. +91 98XXX XXXXX"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  WhatsApp Number (digits with country code)
                </label>
                <input
                  type="text"
                  value={bizForm.whatsappNumber}
                  onChange={(e) =>
                    setBizForm((p) => ({ ...p, whatsappNumber: e.target.value }))
                  }
                  placeholder="e.g. 9198XXXXXXXX"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  WhatsApp Display Text
                </label>
                <input
                  type="text"
                  value={bizForm.whatsappDisplay}
                  onChange={(e) =>
                    setBizForm((p) => ({ ...p, whatsappDisplay: e.target.value }))
                  }
                  placeholder="e.g. +91 98XXX XXXXX"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Monday – Saturday Hours
                </label>
                <input
                  type="text"
                  value={bizForm.weekdayHours}
                  onChange={(e) =>
                    setBizForm((p) => ({ ...p, weekdayHours: e.target.value }))
                  }
                  placeholder="e.g. 9:00 AM – 7:00 PM"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Sunday Hours
                </label>
                <input
                  type="text"
                  value={bizForm.sundayHours}
                  onChange={(e) =>
                    setBizForm((p) => ({ ...p, sundayHours: e.target.value }))
                  }
                  placeholder="e.g. Closed"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={bizForm.hoursConfirmed}
                onChange={(e) =>
                  setBizForm((p) => ({ ...p, hoursConfirmed: e.target.checked }))
                }
                className="h-4 w-4 accent-amber-500"
              />
              Mark business hours as confirmed (hides placeholder reminder)
            </label>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                WhatsApp Message Template (use {'{business}'} and {'{product}'})
              </label>
              <textarea
                rows={2}
                value={bizForm.whatsappMessageTemplate}
                onChange={(e) =>
                  setBizForm((p) => ({ ...p, whatsappMessageTemplate: e.target.value }))
                }
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Catalog / Supply Scope Notice
              </label>
              <textarea
                rows={2}
                value={bizForm.supplyScopeNote}
                onChange={(e) =>
                  setBizForm((p) => ({ ...p, supplyScopeNote: e.target.value }))
                }
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="font-display text-xl font-bold uppercase text-[#0f1419] flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                Security &amp; Privacy Settings
              </h3>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Safe Ordering Commitment Note
                </label>
                <textarea
                  rows={2}
                  value={bizForm.securityNote}
                  onChange={(e) =>
                    setBizForm((p) => ({ ...p, securityNote: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Privacy Policy Text (shown on #/privacy)
                </label>
                <textarea
                  rows={4}
                  value={bizForm.privacyPolicyText}
                  onChange={(e) =>
                    setBizForm((p) => ({ ...p, privacyPolicyText: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-amber-500 px-6 py-3 text-sm font-bold text-[#0f1419] hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save All Settings
            </button>
          </form>
        )}

        {activeTab === 'settings' && isCloudEnabled && (
          <form
            onSubmit={handlePasswordChange}
            className="rounded-xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm max-w-3xl space-y-4"
          >
            <h3 className="font-display text-xl font-bold uppercase text-[#0f1419] flex items-center gap-2">
              <Lock className="h-5 w-5 text-amber-600" aria-hidden="true" />
              Change Owner Login Password
            </h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="password"
                minLength={6}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 6 characters)"
                className="flex-1 rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={pwSaving}
                className="rounded-md bg-[#0f1419] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1e2732] disabled:opacity-60 cursor-pointer"
              >
                {pwSaving ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
