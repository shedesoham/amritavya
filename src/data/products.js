
const CAUTION = 'For external use only. Avoid contact with eyes. Stop use if irritation occurs.'; // CONFIRM
const STORAGE = 'Store in a cool, dry place away from direct sunlight.'; // CONFIRM

export const CATEGORIES = ['Herbal Powders', 'Facial Clay', 'Floral Care'];

export const PRODUCTS = [
  {
    id: 1, slug: 'rose-powder', name: 'Rose Powder', category: 'Herbal Powders', size: '50 g', price: 149 ,priceNote: 'MRP',
    images: ['images/products/rose-powder.jpg', 'images/products/rose-powder-2.jpg'],
    description: 'AMRITAVYA Rose Powder – natural herbal care in a 50 g pouch, made for everyday self-care rituals.',
    short: 'Natural herbal care rose powder for your everyday self-care ritual.',
    highlights: ['100% Natural', 'Natural Glow', 'Skin Care'],
    ingredients: ['Rose Powder'], // CONFIRM full ingredient list from back label
    directions: ["Mix required quantity with water or rose water.",
  "Apply on skin or hair.",
  "Leave for some time and rinse well."], caution: CAUTION, storage: 'For external use only. Avoid contact with eyes. Store in a cool, dry place away from moisture and direct sunlight.',
    theme: { bg: '#FBE9EC', accent: '#D9708A', ink: '#5B1F31' }, featured: true, available: true
  },
  {
    id: 2, slug: 'neem-leaf-powder', name: 'Neem Leaf Powder', category: 'Herbal Powders', size: '50 g', price: 129 ,priceNote: 'MRP',
    images: ['images/products/Amritavya Neem Leaf Powder Pouch.jpg', 'images/products/neem-leaf-powder-2.jpg'],
    description: 'AMRITAVYA Neem Leaf Powder – natural herbal care in a 50 g pouch.',
    short: 'Natural herbal care neem leaf powder from AMRITAVYA.',
    highlights: ['100% Natural', 'Natural Glow', 'Skin Care'],
    ingredients: ['Neem Leaf Powder'], directions: ["Mix required quantity with water or other suitable base.",
      "Apply on skin or hair.",
      "Leave for some time and rinse well."], caution: CAUTION, storage: 'For external use only. Avoid contact with eyes. Store in a cool, dry place away from moisture and direct sunlight.',
    theme: { bg: '#E8F0DC', accent: '#80956C', ink: '#123D13' }, featured: true, available: true
  },
  {
    id: 3, slug: 'pure-multani-mitti', name: 'Pure Multani Mitti', category: 'Facial Clay', size: '100 g', price: 149 ,priceNote: 'MRP',
    images: ['images/products/multani-mitti.jpg', 'images/products/multani-mitti-2.jpg'],
    description: 'AMRITAVYA Pure Multani Mitti – facial clay powder in a 100 g pouch.',
    short: 'Pure facial clay powder for your skin-care routine.',
    highlights: ['100% Natural', 'Natural Glow', 'Oil Control', 'Deep Cleansing', 'Skin Care'],
    ingredients: ['Multani Mitti'], directions: ["Required quantity with water to make a smooth paste.",
      "Apply evenly on face or skin.",
      "Let it dry and rinse with water.",
      "Do a patch test before first use."], caution: CAUTION, storage: 'For external use only. Avoid contact with eyes. Store in a cool, dry place away from moisture and direct sunlight.',
    theme: { bg: '#F3EAD3', accent: '#C7A13B', ink: '#4A3A12' }, featured: true, available: true
  },
  {
    id: 4, slug: 'rose-water', name: 'Rose Water', category: 'Floral Care', size: '100 ml', price: 50, priceNote: 'MRP',
    images: ['images/products/rose-water.jpg', 'images/products/rose-water-2.jpg'],
    description: 'AMRITAVYA Rose Water – pure and refreshing floral care in a 100 ml bottle.',
    short: 'Pure, refreshing rose water for natural everyday care.',
    highlights: ['Natural Care', 'Pure & Refreshing', 'Skin Nourishment'],
    ingredients: ['Rose Water'], directions: ["Wash face with lukewarm water and dry with towel.",
      "Apply the rose water all over the face as well as neck and rub gently.",
      "Gently massage in upward direction."], caution: CAUTION, storage: 'For external use only. Avoid contact with eyes. Store in a cool, dry place away from moisture and direct sunlight.',
    theme: { bg: '#FDEBEF', accent: '#E58BA3', ink: '#5B1F31' }, featured: true, available: true
  }
];

export const getProduct = (slug) => PRODUCTS.find((p) => p.slug === slug);
export const getProductById = (id) => PRODUCTS.find((p) => p.id === id);
