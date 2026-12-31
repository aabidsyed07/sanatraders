import type { GalleryItem } from '../types';

/**
 * ============================================================================
 * GALLERY ITEMS — EASY PHOTO REPLACEMENT
 * ============================================================================
 * Currently uses temporary placeholder photography.
 * To swap in your own shop / stock / project photos:
 * 1. Drop your image files into `public/images/` (e.g. `my-sheet-stock.jpg`).
 * 2. Update the `image` path, `title`, and `caption` below.
 * 3. Set `isPlaceholder: false`.
 */

export const GALLERY_CATEGORIES = [
  'All',
  'Roofing Sheets',
  'Steel Materials',
  'Industrial Sheds',
  'Shed Projects',
] as const;

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Colour Coated Sheet Profiles',
    category: 'Roofing Sheets',
    caption: 'Illustrative preview of corrugated and trapezoidal colour coated roofing sheets.',
    image: '/images/prod-colour-coated.jpg',
    imageAlt: 'Colour coated corrugated steel roofing sheets stacked in a warehouse',
    isPlaceholder: true,
  },
  {
    id: 'gal-2',
    title: 'Industrial Shed Roof Interior',
    category: 'Industrial Sheds',
    caption: 'Reference view of steel roof beams, corrugated sheets, and skylight strips.',
    image: '/images/shed-metal-structure.jpg',
    imageAlt: 'Interior view of industrial steel roof framing with metal panels and skylight strips',
    isPlaceholder: true,
  },
  {
    id: 'gal-3',
    title: 'Structural Steel Yard',
    category: 'Steel Materials',
    caption: 'Placeholder photograph representing stacked purlins, hollow pipes, angles, and beams.',
    image: '/images/prod-structural-steel.jpg',
    imageAlt: 'Stacked structural steel purlins, hollow pipes, angles, and I-beams',
    isPlaceholder: true,
  },
  {
    id: 'gal-4',
    title: 'Galvanized Iron (GI) Sheets',
    category: 'Roofing Sheets',
    caption: 'Placeholder photo showing galvanized zinc-coated corrugated sheet texture.',
    image: '/images/prod-gi-sheets.jpg',
    imageAlt: 'Galvanized Iron corrugated silver steel sheets',
    isPlaceholder: true,
  },
  {
    id: 'gal-5',
    title: 'Shed Construction Material Kit',
    category: 'Shed Projects',
    caption: 'Reference image of staged steel trusses, purlins, cladding sheets, and anchor bolts.',
    image: '/images/prod-shed-materials.jpg',
    imageAlt: 'Staged steel shed materials including trusses, purlins, and sheets',
    isPlaceholder: true,
  },
  {
    id: 'gal-6',
    title: 'Galvalume Sheet Bundles',
    category: 'Roofing Sheets',
    caption: 'Placeholder preview of satin silver-grey Galvalume corrugated roofing panels.',
    image: '/images/prod-galvalume.jpg',
    imageAlt: 'Galvalume metallic corrugated roofing sheets',
    isPlaceholder: true,
  },
  {
    id: 'gal-7',
    title: 'Ribbed Metal Roofing Surface',
    category: 'Industrial Sheds',
    caption: 'Illustrative preview of heavy-duty dark grey metal roofing panel alignment.',
    image: '/images/prod-metal-roofing.jpg',
    imageAlt: 'Expansive dark grey ribbed metal roofing sheets',
    isPlaceholder: true,
  },
  {
    id: 'gal-8',
    title: 'Steel Roof Truss Framing',
    category: 'Shed Projects',
    caption: 'Illustrative reference of metal truss framework for wide-span shed roofs.',
    image: '/images/shed-truss.jpg',
    imageAlt: 'Steel roof truss structure in golden light',
    isPlaceholder: true,
  },
  {
    id: 'gal-9',
    title: 'Translucent Skylight Panels',
    category: 'Roofing Sheets',
    caption: 'Placeholder image representing daylighting skylight panels on steel framing.',
    image: '/images/prod-polycarbonate.jpg',
    imageAlt: 'Translucent skylight roofing panels on a dark steel frame',
    isPlaceholder: true,
  },
  {
    id: 'gal-10',
    title: 'Roofing Fasteners & Hardware',
    category: 'Steel Materials',
    caption: 'Reference photograph representing hardware fasteners used alongside roofing sheets.',
    image: '/images/prod-accessories.jpg',
    imageAlt: 'Close-up of coated metal screws and fasteners',
    isPlaceholder: true,
  },
];
