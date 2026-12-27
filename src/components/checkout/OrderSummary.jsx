import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { MAX_QTY, asset, formatINR } from '../../utils/format.js';
import { getTotals } from '../../utils/whatsapp.js';

export default function OrderSummary({ items, setQty, remove, children }) {
  const t = getTotals(items);
  return (
    <aside className="osum card" aria-label="Order summary">
      <h2 className="osum__h">Your order</h2>
      <ul className="oitems">
        <AnimatePresence initial={false}>
          {items.map(({ key, product: p, variant: v, qty, unitPrice, lineTotal }) => (
            <motion.li key={key} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} style={{ '--bg': p.theme.bg }}>
              <div className="oitem">
                <Link to={`/shop/${p.slug}?variant=${v.id}`} className="oitem__img"><img src={asset(p.images[0])} alt={`${p.name} pack`} width="64" height="80" /></Link>
                <div className="oitem__info">
                  <h3>{p.name}</h3>
                  <p>Net weight: <strong>{v.netWeight}</strong></p><p>{formatINR(unitPrice)} each</p>
                  <div className="qty qty--sm">
                    <button type="button" onClick={() => setQty(key, qty - 1)} disabled={qty <= 1} aria-label={`Decrease ${p.name} ${v.netWeight} quantity`}><Minus size={14} /></button>
                    <motion.span key={qty} initial={{ scale: 1.35, color: '#C7A13B' }} animate={{ scale: 1, color: '#123D13' }} transition={{ duration: 0.25 }} aria-live="polite">{qty}</motion.span>
                    <button type="button" onClick={() => setQty(key, qty + 1)} disabled={qty >= MAX_QTY} aria-label={`Increase ${p.name} ${v.netWeight} quantity`}><Plus size={14} /></button>
                  </div>
                </div>
                <div className="oitem__end">
                  <motion.strong key={lineTotal} initial={{ opacity: 0.3, y: -4 }} animate={{ opacity: 1, y: 0 }}>{formatINR(lineTotal)}</motion.strong>
                  <button type="button" className="icon-btn" onClick={() => remove(key)} aria-label={`Remove ${p.name} ${v.netWeight}`}><Trash2 size={17} /></button>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <dl className="totals">
        <div><dt>Total quantity</dt><dd>{t.quantity}</dd></div>
        <div><dt>Product subtotal</dt><dd>{formatINR(t.subtotal)}</dd></div>
        <div><dt>Shipping</dt><dd>{t.shippingKnown ? (t.shipping === 0 ? 'Free' : formatINR(t.shipping)) : 'To be confirmed'}</dd></div>
        {t.shippingKnown && <div className="totals__grand"><dt>Total payable</dt><dd>{formatINR(t.total)}</dd></div>}
      </dl>
      {!t.shippingKnown && <p className="osum__note">Shipping charges will be confirmed on WhatsApp.</p>}
      {children}
    </aside>
  );
}
