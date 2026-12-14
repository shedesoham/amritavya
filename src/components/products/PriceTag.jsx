import { formatINR, isPurchasable } from '../../utils/format.js';

export default function PriceTag({ product }) {
  if (product.available === false) return <span className="price price--na">Unavailable</span>;
  if (!isPurchasable(product)) return <span className="price price--na">Price to be announced</span>;
  return <span className="price">{formatINR(product.price)}{product.priceNote && <small>{product.priceNote}</small>}</span>;
}
