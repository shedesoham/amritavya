import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AddToCartButton from './AddToCartButton.jsx';
import PriceTag from './PriceTag.jsx';
import VariantSelector from './VariantSelector.jsx';
import { defaultVariant, getVariant, getVariants } from '../../data/products.js';
import { asset } from '../../utils/format.js';

export default function ProductCard({ product, index = 0 }) {
  const t = product.theme;
  const variants = getVariants(product);
  const [vid, setVid] = useState(() => defaultVariant(product).id);
  const variant = getVariant(product, vid) || defaultVariant(product);
  const to = `/shop/${product.slug}`;
  return (
    <motion.li layout className="pc" style={{ '--bg': t.bg, '--accent': t.accent, '--ink-c': t.ink }}
      initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.55, delay: Math.min(index, 8) * 0.07, ease: [0.2, 0.7, 0.2, 1] }}>
      <Link to={to} className="pc__media" aria-label={`View details: ${product.name}`} tabIndex={-1}>
        <img src={asset(product.images[0])} alt={`AMRITAVYA ${product.name} ${variant.netWeight}`} width="710" height="887" loading="lazy" decoding="async" />
        {product.available === false && <span className="pc__badge">Unavailable</span>}
      </Link>
      <div className="pc__body">
        <p className="pc__cat">{product.category}</p>
        <h3><Link to={to}>{product.name}</Link></h3>
        <div className="pc__vars">{variants.length > 1 ? <VariantSelector variants={variants} value={vid} onChange={setVid} label={`${product.name} net weight`} product={product} /> : <span>{variant.netWeight}</span>}</div>
        <p className="pc__desc">{product.short}</p>
        <div className="pc__foot">
          <PriceTag product={product} variant={variant} />
          <AddToCartButton product={product} variant={variant} />
          <Link to={to} className="pc__more">View Details</Link>
        </div>
      </div>
    </motion.li>
  );
}
