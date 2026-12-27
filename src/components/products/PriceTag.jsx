import { formatINR, isPurchasable } from '../../utils/format.js';

export default function PriceTag({ product, variant }) {
  if (product.available === false || variant?.available === false) return <span className="price price--na">Unavailable</span>;
  if (!isPurchasable(variant, product)) return <span className="price price--na">Price to be announced</span>;
  return <span className="price">{formatINR(variant.price)}{variant.priceNote && <small>{variant.priceNote}</small>}</span>;
}
