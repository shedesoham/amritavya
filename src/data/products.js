// SINGLE SOURCE OF TRUTH for products (shop, product page, cart, related items).
// Every product has one or more VARIANTS (net weights). Each variant has its own price:
//   variants: [{ id, netWeight, price, available, priceNote? }]   price: null → "Price to be announced", cannot be bought.
// Images live in /public/images/products/ (paths are relative to /public).
// Text below is limited to what is visible on the packaging. Fields marked CONFIRM should be checked against your back label.
import { isPurchasable } from '../utils/format.js';

const CAUTION = 'For external use only. Avoid contact with eyes. Stop use if irritation occurs.'; // CONFIRM
const STORAGE = 'Store in a cool, dry place away from direct sunlight.'; // CONFIRM
const v = (netWeight, price = null, extra = {}) => ({ id: netWeight.replace(/\s+/g, '').toLowerCase(), netWeight, price, available: true, ...extra });

export const CATEGORIES = ['Herbal Powders', 'Facial Clay', 'Floral Care'];

export const PRODUCTS = [
  {
    id: 1, slug: 'rose-powder', name: 'Rose Powder', category: 'Herbal Powders',
    // EXAMPLE PRICES – replace with your real prices (or set price: null to hide a weight's price)
    variants: [v('100g', 149),],
    images: ['images/products/rose-powder.png', 'images/products/rose-powder-2.png'],
    description: 'AMRITAVYA Rose Powder – natural herbal care, made for everyday self-care rituals.',
    short: 'Natural herbal care rose powder for your everyday self-care ritual.',
    highlights: ['100% Natural', 'Natural Glow', 'Skin Care'],
    ingredients: ['Rose Powder'], // CONFIRM full ingredient list from back label
    directions: [], caution: CAUTION, storage: STORAGE,
    theme: { bg: '#FBE9EC', accent: '#D9708A', ink: '#5B1F31' }, featured: true, available: true
  },
  {
    id: 2, slug: 'neem-leaf-powder', name: 'Neem Leaf Powder', category: 'Herbal Powders',
    variants: [v('100g', 149)],
    images: ['images/products/neem-leaf-powder.png', 'images/products/neem-leaf-powder-2.png'],
    description: 'AMRITAVYA Neem Leaf Powder – natural herbal care.',
    short: 'Natural herbal care neem leaf powder from AMRITAVYA.',
    highlights: ['100% Natural', 'Natural Glow', 'Skin Care'],
    ingredients: ['Neem Leaf Powder'], directions: [], caution: CAUTION, storage: STORAGE,
    theme: { bg: '#E8F0DC', accent: '#80956C', ink: '#123D13' }, featured: true, available: true
  },
  {
    id: 3, slug: 'pure-multani-mitti', name: 'Pure Multani Mitti', category: 'Facial Clay',
    variants: [v('100g', 99), v('200g', 149)],
    images: ['images/products/multani-mitti.png', 'images/products/multani-mitti-2.png'],
    description: 'AMRITAVYA Pure Multani Mitti – facial clay powder.',
    short: 'Pure facial clay powder for your skin-care routine.',
    highlights: ['100% Natural', 'Natural Glow', 'Oil Control', 'Deep Cleansing', 'Skin Care'],
    ingredients: ['Multani Mitti'], directions: [], caution: CAUTION, storage: STORAGE,
    theme: { bg: '#F3EAD3', accent: '#C7A13B', ink: '#4A3A12' }, featured: true, available: true
  },
  {
    id: 4, slug: 'rose-water', name: 'Rose Water', category: 'Floral Care',
    variants: [v('100ml', 50, { priceNote: 'MRP' })],
    images: ['images/products/rose-water.jpg', 'images/products/rose-water-2.jpg'],
    description: 'AMRITAVYA Rose Water – pure and refreshing floral care.',
    short: 'Pure, refreshing rose water for natural everyday care.',
    highlights: ['Natural Care', 'Pure & Refreshing', 'Skin Nourishment'],
    ingredients: ['Rose Water'], directions: [], caution: CAUTION, storage: STORAGE,
    theme: { bg: '#FDEBEF', accent: '#E58BA3', ink: '#5B1F31' }, featured: true, available: true
  },
  {
    id: 5,
    slug: 'bhringraj-herbal-hair-oil',
    name: 'Bhringraj Herbal Hair Oil',
    category: 'Hair Care',

    variants: [v('100ml',149)],

    images: [
      'images/products/bhringraj.jpeg', 'images/products/bhringraj2.jpeg', 'images/products/bhringraj3.jpeg'
    ],

    description: 'AMRITAVYA Bhringraj Herbal Hair Oil – a herbal hair oil formulated with Bhringraj, Amla, Brahmi, Neem and nourishing natural oils.',

    short: 'Herbal hair oil that nourishes hair, strengthens roots and promotes healthy-looking hair.',

    highlights: [
      '100% Herbal',
      'Promotes Hair Growth',
      'Reduces Hair Fall',
      'Strengthens Hair Roots',
      'Nourishes Hair',
      'Adds Shine'
    ],

    ingredients: [
      'Bhringraj Extract',
      'Amla',
      'Brahmi',
      'Neem',
      'Coconut Oil',
      'Sesame Oil',
      'Almond Oil',
      'Essential Herbs & Natural Extracts'
    ],

    directions: [
      'Apply a sufficient amount of oil to the scalp and hair.',
      'Gently massage for 5–10 minutes.',
      'Leave for at least 1 hour or overnight.',
      'Wash with mild shampoo.'
    ],

    caution: CAUTION,
    storage: STORAGE,

    theme: {
      bg: '#F3F5D8',
      accent: '#D6B52C',
      ink: '#174D19'
    },

    featured: true,
    available: true
  }

];

export const getProduct = (slug) => PRODUCTS.find((p) => p.slug === slug);
export const getProductById = (id) => PRODUCTS.find((p) => p.id === id);

// ---- variant helpers (the only place that knows how variants are resolved) ----
const LEGACY = (p) => [{ id: 'default', netWeight: p.size || '', price: p.price ?? null, available: p.available !== false, priceNote: p.priceNote }]; // old single-size products still work
export const getVariants = (p) => (p.variants?.length ? p.variants : LEGACY(p));
export const getVariant = (p, id) => getVariants(p).find((x) => x.id === id);
export const defaultVariant = (p) => { const vs = getVariants(p); return vs.find((x) => isPurchasable(x, p)) || vs.find((x) => x.available !== false) || vs[0]; };
export const startingPrice = (p) => { const ps = getVariants(p).filter((x) => isPurchasable(x, p)).map((x) => x.price); return ps.length ? Math.min(...ps) : null; };
