// Promotional banners – add, remove or reorder freely. Files live in /public/images/banners/.
// width/height = real pixel size of each file (reserves space, prevents layout shift).
const base = import.meta.env.BASE_URL + 'images/banners/';
export const BANNERS = [
  { id: 'brand', file: 'brand-banner.png', width: 2172, height: 724, alt: 'AMRITAVYA – Nature’s Purity. Your Natural Beauty. Rose Powder, Neem Leaf Powder, Multani Mitti and Rose Water' },
  { id: 'rose-water', file: 'rose-water-banner.png', width: 2172, height: 724, alt: 'AMRITAVYA Rose Water – natural care for fresh and radiant skin' },
  { id: 'multani-mitti', file: 'multani-mitti-banner.png', width: 1774, height: 887, alt: 'AMRITAVYA Pure Multani Mitti facial clay powder' },
  { id: 'rose-powder', file: 'rose-powder-banner.png', width: 1774, height: 887, alt: 'AMRITAVYA Rose Powder – for fresh and radiant skin' },
  { id: 'neem', file: 'neem-banner.png', width: 1774, height: 887, alt: 'AMRITAVYA Neem Leaf Powder – natural herbal care' },
  { id: 'herbal-care', file: 'herbal-care-banner.png', width: 1774, height: 887, alt: 'Herbal Products – nature’s care for your skin' },
  { id: 'bhringraj-oil', file: 'Bhringraj-banner.png', width: 1774, height: 887, alt: 'Bhringraj-Oil – nature’s care for your skin' }
].map((b) => ({ ...b, src: base + b.file }));
