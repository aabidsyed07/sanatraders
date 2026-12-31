import type { ProductItem } from '../types';

/**
 * ============================================================================
 * DEFAULT PRODUCTS CATALOG — INITIAL SEED DATA
 * ============================================================================
 * Once the website runs in the browser, the owner can add, edit, upload
 * images, set prices, update availability, and remove items directly from
 * the Owner Dashboard (#/owner) — no code editing required.
 *
 * No fabricated prices are seeded: `unitPrice` starts as `null` ("Price on
 * Request") until the owner sets real prices in the Owner Dashboard.
 */

export const PRODUCT_CATEGORIES = [
  'All Products',
  'Colour Coated Roofing Sheets',
  'Galvanized Iron (GI) Sheets',
  'Galvalume Sheets',
  'Polycarbonate Roofing Sheets',
  'Metal Roofing Sheets',
  'Roofing Accessories',
  'Steel Structural Materials',
  'Shed Construction Materials',
] as const;

export const PRODUCTS: ProductItem[] = [
  {
    id: 'colour-coated-roofing-sheets',
    name: 'Colour Coated Roofing Sheets',
    category: 'Colour Coated Roofing Sheets',
    shortDescription:
      'Pre-painted corrugated and trapezoidal metal roofing sheets suited for sheds, warehouses, commercial spaces, and residential roofs.',
    description:
      'Suggested category for colour coated steel sheets designed to provide weather resistance with a clean architectural finish. Available colours, coating options, profiles, and cut lengths vary by stock—please enquire or place an order request to confirm current availability and pricing.',
    image: '/images/prod-colour-coated.jpg',
    imageAlt: 'Colour coated corrugated metal roofing sheets stacked in a steel yard',
    unitPrice: null,
    unitLabel: 'per sheet',
    minOrderQty: 1,
    requirementsNote: 'Mention preferred colour and sheet length in order notes.',
    availability: 'Subject to confirmation',
    featured: true,
    specs: [
      { label: 'Profile', value: 'Corrugated / Trapezoidal (confirm stock)' },
      { label: 'Thickness', value: 'Editable — confirm on enquiry' },
      { label: 'Colour Options', value: 'Multiple shades — subject to availability' },
      { label: 'Length', value: 'Standard / custom — confirm on enquiry' },
    ],
    applications: ['Industrial & factory sheds', 'Commercial buildings', 'Parking & canopy roofs', 'Residential roofing'],
  },
  {
    id: 'galvanized-iron-gi-sheets',
    name: 'Galvanized Iron (GI) Sheets',
    category: 'Galvanized Iron (GI) Sheets',
    shortDescription:
      'Zinc-coated steel sheets widely chosen for general roofing, fencing, agricultural shelters, and utility structures.',
    description:
      'Suggested category for traditional Galvanized Iron (GI) corrugated and plain sheets offering dependable everyday protection for utility and storage roofing. Exact thickness, coating grade, and sheet sizes are confirmed on enquiry.',
    image: '/images/prod-gi-sheets.jpg',
    imageAlt: 'Stacked Galvanized Iron GI corrugated silver steel sheets',
    unitPrice: null,
    unitLabel: 'per sheet',
    minOrderQty: 1,
    requirementsNote: 'Confirm plain or corrugated profile when ordering.',
    availability: 'Subject to confirmation',
    featured: true,
    specs: [
      { label: 'Type', value: 'Corrugated / Plain (confirm stock)' },
      { label: 'Thickness', value: 'Editable — confirm on enquiry' },
      { label: 'Width / Length', value: 'Confirm available sheet sizes' },
      { label: 'Finish', value: 'Galvanized metallic zinc finish' },
    ],
    applications: ['Agricultural shelters', 'Storage sheds', 'Boundary & utility enclosures', 'Temporary site roofing'],
  },
  {
    id: 'galvalume-sheets',
    name: 'Galvalume Sheets',
    category: 'Galvalume Sheets',
    shortDescription:
      'Aluminium-zinc alloy coated steel sheets with a satin metallic appearance for long-span shed and industrial roofing.',
    description:
      'Suggested category for Galvalume roofing sheets suited for demanding outdoor exposure across warehouses, workshops, and industrial facilities. Please contact us to verify current stock options, sheet lengths, and quotation details.',
    image: '/images/prod-galvalume.jpg',
    imageAlt: 'Brushed metallic silver-grey Galvalume corrugated roofing sheets',
    unitPrice: null,
    unitLabel: 'per sheet',
    minOrderQty: 1,
    requirementsNote: 'Share required sheet length and thickness preference.',
    availability: 'Subject to confirmation',
    featured: true,
    specs: [
      { label: 'Coating Type', value: 'Aluminium-zinc coated (confirm specs)' },
      { label: 'Profile', value: 'Ribbed / trapezoidal — confirm stock' },
      { label: 'Thickness', value: 'Editable — confirm on enquiry' },
      { label: 'Length', value: 'Confirm cut-to-length availability' },
    ],
    applications: ['Warehouses & godowns', 'Workshops', 'Agricultural storage', 'Commercial roofing'],
  },
  {
    id: 'polycarbonate-roofing-sheets',
    name: 'Polycarbonate Roofing Sheets',
    category: 'Polycarbonate Roofing Sheets',
    shortDescription:
      'Translucent skylight and daylighting roofing panels that bring natural light into sheds, patios, and walkways.',
    description:
      'Suggested category for transparent and tinted polycarbonate sheets often paired with metal roofing sheds as daylight skylight strips. Sheet profiles, tints, and thicknesses are editable and confirmed upon enquiry.',
    image: '/images/prod-polycarbonate.jpg',
    imageAlt: 'Translucent polycarbonate skylight roofing sheets on a dark steel frame',
    unitPrice: null,
    unitLabel: 'per sheet',
    minOrderQty: 1,
    requirementsNote: 'Specify clear or tinted shade preference.',
    availability: 'Subject to confirmation',
    featured: true,
    specs: [
      { label: 'Sheet Type', value: 'Corrugated / Solid / Multi-wall (confirm)' },
      { label: 'Shade / Tint', value: 'Clear / Tinted — subject to stock' },
      { label: 'Thickness', value: 'Editable — confirm on enquiry' },
      { label: 'Dimensions', value: 'Confirm available sheet sizes' },
    ],
    applications: ['Shed skylight strips', 'Covered walkways', 'Atriums & canopies', 'Carport roofing'],
  },
  {
    id: 'metal-roofing-sheets',
    name: 'Metal Roofing Sheets',
    category: 'Metal Roofing Sheets',
    shortDescription:
      'Ribbed steel roofing panels designed for reliable water runoff and structural coverage on wide-span roofs.',
    description:
      'Suggested category covering heavy-duty metal roofing panels for commercial, warehouse, and general construction needs. Material grades, rib profiles, and availability are provided upon quotation request.',
    image: '/images/prod-metal-roofing.jpg',
    imageAlt: 'Wide expanse of dark grey ribbed metal roofing sheets installed on an industrial roof',
    unitPrice: null,
    unitLabel: 'per sheet',
    minOrderQty: 1,
    requirementsNote: 'Mention approximate roof area or sheet count.',
    availability: 'Subject to confirmation',
    featured: true,
    specs: [
      { label: 'Material', value: 'Steel roofing sheet (confirm grade)' },
      { label: 'Profile', value: 'Ribbed / standing seam (confirm stock)' },
      { label: 'Thickness', value: 'Editable — confirm on enquiry' },
      { label: 'Coverage Width', value: 'Confirm on enquiry' },
    ],
    applications: ['Commercial roofs', 'Industrial bays', 'Storage facilities', 'Utility extensions'],
  },
  {
    id: 'roofing-accessories',
    name: 'Roofing Accessories',
    category: 'Roofing Accessories',
    shortDescription:
      'Essential finishing and fastening items including ridge caps, flashings, gutters, and self-drilling roofing screws.',
    description:
      'Suggested category for supporting roofing accessories used to seal ridges, corners, eaves, and sheet overlaps neatly. Reach out with your roofing sheet selection to confirm matching accessories and quantities.',
    image: '/images/prod-accessories.jpg',
    imageAlt: 'Steel roofing accessories including ridge caps, flashings, gutters, and self-drilling screws',
    unitPrice: null,
    unitLabel: 'per piece',
    minOrderQty: 1,
    requirementsNote: 'List required accessory types (ridge caps, screws, gutters, etc.).',
    availability: 'Subject to confirmation',
    featured: true,
    specs: [
      { label: 'Items', value: 'Ridge caps, flashings, gutters, fasteners (confirm)' },
      { label: 'Matching Finish', value: 'Subject to sheet colour availability' },
      { label: 'Sizes', value: 'Editable — confirm on enquiry' },
      { label: 'Pack Quantity', value: 'Confirm per requirement' },
    ],
    applications: ['Roof ridge sealing', 'Rainwater drainage', 'Edge & corner trimming', 'Sheet fastening'],
  },
  {
    id: 'steel-structural-materials',
    name: 'Steel Structural Materials',
    category: 'Steel Structural Materials',
    shortDescription:
      'Supporting steel sections such as purlins, pipes, angles, and channels commonly used in shed framing.',
    description:
      'Suggested category for structural steel materials required alongside roofing sheets to build dependable frames and roof supports. Exact sections, weights, and current stock are subject to confirmation.',
    image: '/images/prod-structural-steel.jpg',
    imageAlt: 'Stacked structural steel materials including purlins, pipes, angles, and beams',
    unitPrice: null,
    unitLabel: 'per kg',
    minOrderQty: 1,
    requirementsNote: 'Mention section size (purlin/pipe/angle) and length.',
    availability: 'Subject to confirmation',
    featured: false,
    specs: [
      { label: 'Sections', value: 'Purlins, pipes, angles, channels (confirm)' },
      { label: 'Material Grade', value: 'Editable — confirm on enquiry' },
      { label: 'Lengths', value: 'Standard / confirm availability' },
      { label: 'Weight Basis', value: 'Quoted upon enquiry' },
    ],
    applications: ['Roof truss framing', 'Purlin supports', 'Wall girts', 'General steel framing'],
  },
  {
    id: 'shed-construction-materials',
    name: 'Shed Construction Materials',
    category: 'Shed Construction Materials',
    shortDescription:
      'Coordinated roofing sheets, side cladding, purlins, and finishing items supplied for complete shed projects.',
    description:
      'Suggested category for bundled material enquiries when planning an industrial, warehouse, commercial, or agricultural shed. Material supply only; please share your project dimensions for a tailored quotation.',
    image: '/images/prod-shed-materials.jpg',
    imageAlt: 'Organized steel shed construction materials staged inside a supply yard',
    unitPrice: null,
    unitLabel: 'per set',
    minOrderQty: 1,
    requirementsNote: 'Include shed length, width, and height in order notes.',
    availability: 'Subject to confirmation',
    featured: false,
    specs: [
      { label: 'Scope', value: 'Material supply (confirm specific items)' },
      { label: 'Roof & Wall Sheets', value: 'Colour coated / GI / Galvalume (confirm)' },
      { label: 'Support Items', value: 'Structural sections & accessories (confirm)' },
      { label: 'Quotation', value: 'Prepared per project requirement' },
    ],
    applications: ['Industrial sheds', 'Warehouse godowns', 'Agricultural sheds', 'Commercial workshops'],
  },
];

/** Format a numeric INR price nicely for Indian customers. */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Display string for a product price (either formatted unit price or "Price on Request"). */
export function getProductPriceDisplay(product: ProductItem): string {
  if (typeof product.unitPrice === 'number' && product.unitPrice >= 0) {
    return `${formatINR(product.unitPrice)} ${product.unitLabel || 'per unit'}`;
  }
  if (product.price && product.price.trim().length > 0) {
    return product.price;
  }
  return 'Price on Request';
}
