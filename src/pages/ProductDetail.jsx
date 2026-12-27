import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Minus, Plus, ShieldAlert } from 'lucide-react';
import Seo from '../components/common/Seo.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import AddToCartButton from '../components/products/AddToCartButton.jsx';
import PriceTag from '../components/products/PriceTag.jsx';
import ProductCard from '../components/products/ProductCard.jsx';
import VariantSelector from '../components/products/VariantSelector.jsx';
import { useCart } from '../context/CartContext.jsx';
import { PRODUCTS, defaultVariant, getProduct, getVariant, getVariants } from '../data/products.js';
import { MAX_QTY, asset, clampQty, isPurchasable } from '../utils/format.js';

const Section = ({ title, open, children, icon }) => (
  <details className="acc" open={open}><summary>{icon}{title}</summary><div className="acc__in">{children}</div></details>
);

function Viewer({ src, alt, bg }) {
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const track = (e) => { const b = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - b.left) / b.width) * 100}% ${((e.clientY - b.top) / b.height) * 100}%`); };
  return (
    <div className={'viewer' + (zoom ? ' is-zoom' : '')} style={{ '--bg': bg }} onClick={(e) => { track(e); setZoom((z) => !z); }}
      onPointerMove={(e) => zoom && e.pointerType === 'mouse' && track(e)} onPointerLeave={() => setZoom(false)}>
      <img className="viewer__bg" src={src} alt="" aria-hidden="true" />
      <img className="viewer__img" src={src} alt={alt} style={{ transformOrigin: origin }} width="710" height="887" />
      <span className="viewer__hint">{zoom ? 'Click to zoom out' : 'Click to zoom'}</span>
    </div>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  return <Detail key={slug} slug={slug} />; // fresh quantity/gallery state per product
}

function Detail({ slug }) {
  const product = getProduct(slug);
  const nav = useNavigate();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [idx, setIdx] = useState(0);
  const [sp] = useSearchParams();
  const [vid, setVid] = useState(() => { // ?variant=250g preselects a weight (used by cart links)
    const p = getProduct(slug); if (!p) return null;
    const q = getVariant(p, sp.get('variant'));
    return (q && q.available !== false ? q : defaultVariant(p)).id;
  });

  if (!product) {
    return (<><Seo title="Product not found" /><section className="sec"><div className="wrap narrow"><EmptyState title="Product not found" text="This product may have moved or no longer exists." to="/shop" /></div></section></>);
  }
  const t = product.theme;
  const variants = getVariants(product);
  const variant = getVariant(product, vid) || defaultVariant(product);
  const ok = isPurchasable(variant, product);
  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);
  const buyNow = () => { if (add(product, variant, qty)) nav('/checkout'); };

  return (
    <>
      <Seo title={product.name} description={product.description} />
      <section className="sec pd" style={{ '--bg': t.bg, '--accent': t.accent, '--ink-c': t.ink }} key={product.slug}>
        <div className="wrap">
          <nav className="crumbs crumbs--dark" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/shop">Shop</Link><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></nav>
          <div className="pd__grid">
            <motion.div className="pd__gallery" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <Viewer key={idx} src={asset(product.images[idx])} alt={`AMRITAVYA ${product.name} ${variant.netWeight}`} bg={t.bg} />
              {product.images.length > 1 && (
                <div className="thumbs" role="group" aria-label="Product images">
                  {product.images.map((im, i) => (
                    <button key={im} type="button" className={i === idx ? 'is-on' : ''} onClick={() => setIdx(i)} aria-label={`Show image ${i + 1}`} aria-pressed={i === idx}><img src={asset(im)} alt="" loading="lazy" /></button>
                  ))}
                </div>
              )}
            </motion.div>
            <motion.div className="pd__info" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
              <p className="pc__cat">{product.category}</p>
              <h1>{product.name}</h1>
              <p className="pd__size">Net weight: <strong>{variant.netWeight}</strong></p>
              <div className="pd__price"><PriceTag product={product} variant={variant} /></div>
              {variants.length > 1 && (
                <div className="pd__vars"><span className="pd__vlabel">Choose net weight</span>
                  <VariantSelector size="lg" variants={variants} value={variant.id} onChange={setVid} label="Net weight" product={product} /></div>
              )}
              <p className="pd__desc">{product.description}</p>
              {product.highlights?.length > 0 && <ul className="tags" aria-label="Highlights printed on the pack">{product.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}

              {product.available === false && <p className="notice">This product is currently unavailable.</p>}
              {product.available !== false && !ok && <p className="notice">The price for this product will be announced soon. Online ordering opens once it is set.</p>}

              <div className="pd__buy">
                <div className="qty" aria-label="Quantity">
                  <button type="button" onClick={() => setQty((q) => clampQty(q - 1))} disabled={!ok || qty <= 1} aria-label="Decrease quantity"><Minus size={16} /></button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" onClick={() => setQty((q) => clampQty(q + 1))} disabled={!ok || qty >= MAX_QTY} aria-label="Increase quantity"><Plus size={16} /></button>
                </div>
                <AddToCartButton product={product} variant={variant} qty={qty} />
                <button type="button" className="btn btn--gold" disabled={!ok} onClick={buyNow}>Buy Now</button>
              </div>

              <div className="accs">
                <Section title="Ingredients" open>{product.ingredients.length ? <ul>{product.ingredients.map((i) => <li key={i}>{i}</li>)}</ul> : <p>To be added.</p>}</Section>
                <Section title="Directions for use">{product.directions.length ? <ol>{product.directions.map((d) => <li key={d}>{d}</li>)}</ol> : <p>Directions for use will be added soon. Please follow the instructions printed on the pack.</p>}</Section>
                <Section title="Safety information" icon={<ShieldAlert size={18} />}>{product.caution ? <p><strong>{product.caution}</strong></p> : <p>Please read the pack before use.</p>}</Section>
                <Section title="Storage">{product.storage ? <p>{product.storage}</p> : <p>To be added.</p>}</Section>
              </div>
            </motion.div>
          </div>

          <div className="pd__rel">
            <h2>You may also like</h2>
            <ul className="pgrid pgrid--3">{related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</ul>
          </div>
        </div>
      </section>
    </>
  );
}
