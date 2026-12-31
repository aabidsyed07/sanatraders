import type { ShedSolutionItem } from '../types';

/**
 * ============================================================================
 * SHED SOLUTIONS — MATERIAL SUPPLY CATEGORIES
 * ============================================================================
 * Note: Framed strictly as material supply without unconfirmed fabrication or
 * installation claims. Update if those services are later confirmed.
 */

export const SHED_SOLUTIONS: ShedSolutionItem[] = [
  {
    id: 'industrial-sheds',
    title: 'Industrial Sheds',
    subtitle: 'Factory & Manufacturing Units',
    description:
      'Roofing sheets, side cladding panels, structural sections, and finishing accessories suited for industrial production units and workshops.',
    image: '/images/shed-metal-structure.jpg',
    imageAlt: 'Interior view of industrial steel roof framing with metal panels and skylight strips',
    suggestedMaterials: [
      'Colour Coated / Galvalume Sheets',
      'Roofing Accessories & Flashings',
      'Structural Support Materials',
      'Skylight Polycarbonate Strips',
    ],
    enquirySubject: 'Industrial Shed Materials',
  },
  {
    id: 'warehouse-sheds',
    title: 'Warehouse Sheds',
    subtitle: 'Storage Facilities & Godowns',
    description:
      'Durable metal roofing options and coordinated shed materials for wide-span storage spaces, logistics godowns, and stock depots.',
    image: '/images/prod-shed-materials.jpg',
    imageAlt: 'Staged warehouse shed construction materials including trusses, purlins, and sheets',
    suggestedMaterials: [
      'Galvalume Roofing Sheets',
      'Side Cladding Sheets',
      'Ridge Caps & Gutter Accessories',
      'Purlins & Fasteners',
    ],
    enquirySubject: 'Warehouse Shed Materials',
  },
  {
    id: 'commercial-sheds',
    title: 'Commercial Sheds',
    subtitle: 'Showrooms, Workshops & Depots',
    description:
      'Clean architectural colour coated sheets and metal roofing profiles suitable for retail yards, service bays, and commercial enclosures.',
    image: '/images/prod-colour-coated.jpg',
    imageAlt: 'Colour coated trapezoidal metal roofing sheets stacked inside a clean warehouse',
    suggestedMaterials: [
      'Colour Coated Roofing Sheets',
      'Polycarbonate Canopy Sheets',
      'Corner & Fascia Trims',
      'Matching Roofing Fasteners',
    ],
    enquirySubject: 'Commercial Shed Materials',
  },
  {
    id: 'agricultural-sheds',
    title: 'Agricultural Sheds',
    subtitle: 'Farm Storage & Equipment Shelters',
    description:
      'Practical galvanized iron, Galvalume, and metal roofing materials suited for crop storage, tractor shelters, and airy farm sheds.',
    image: '/images/prod-gi-sheets.jpg',
    imageAlt: 'Stacked galvanized iron corrugated steel sheets suited for agricultural sheds',
    suggestedMaterials: [
      'GI Corrugated Sheets',
      'Galvalume Sheets',
      'Basic Ridge & Fastener Kits',
      'Steel Support Sections',
    ],
    enquirySubject: 'Agricultural Shed Materials',
  },
  {
    id: 'metal-roofing-structures',
    title: 'Metal Roofing Structures',
    subtitle: 'Canopies, Extensions & Roof Overlays',
    description:
      'Material options for metal-framed roofs, parking canopies, terrace covers, and structural roof additions using steel and polycarbonate sheets.',
    image: '/images/shed-truss.jpg',
    imageAlt: 'Architectural steel roof truss structure silhouetted in warm golden light',
    suggestedMaterials: [
      'Metal Roofing Sheets',
      'Polycarbonate Skylight Sheets',
      'Purlins & Framing Sections',
      'Sealant & Fastening Accessories',
    ],
    enquirySubject: 'Metal Roofing Structure Materials',
  },
];
