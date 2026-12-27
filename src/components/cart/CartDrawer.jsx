import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { MAX_QTY, asset, formatINR } from '../../utils/format.js';

export default function CartDrawer() {
  const { open, setOpen, items, setQty, remove, subtotal, count } = useCart();
  const nav = useNavigate();
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', esc);
    closeRef.current?.focus();
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc); };
  }, [open, setOpen]);

  const checkout = () => { setOpen(false); nav('/checkout'); };
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside className="cart" role="dialog" aria-modal="true" aria-label="Shopping cart"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.38, ease: [0.2, 0.7, 0.2, 1] }}>
            <div className="cart__head"><h2 className="h3">Your Cart {count > 0 && <span>({count})</span>}</h2>
              <button ref={closeRef} className="icon-btn" onClick={() => setOpen(false)} aria-label="Close cart"><X size={22} /></button></div>
            {items.length === 0 ? (
              <div className="cart__empty"><ShoppingBag size={42} strokeWidth={1.2} /><p>Your cart is empty.</p>
                <Link className="btn btn--forest" to="/shop" onClick={() => setOpen(false)}>Continue Shopping</Link></div>
            ) : (
              <>
                <ul className="cart__list">
                  {items.map(({ key, product: p, variant: v, qty, unitPrice, lineTotal }) => (
                    <li key={key} style={{ '--bg': p.theme.bg }}>
                      <Link to={`/shop/${p.slug}?variant=${v.id}`} onClick={() => setOpen(false)} className="cart__img"><img src={asset(p.images[0])} alt="" width="56" height="70" /></Link>
                      <div className="cart__info">
                        <h3>{p.name}</h3><p>{v.netWeight} · {formatINR(unitPrice)}</p>
                        <div className="qty qty--sm">
                          <button onClick={() => setQty(key, qty - 1)} disabled={qty <= 1} aria-label={`Decrease ${p.name} ${v.netWeight} quantity`}><Minus size={14} /></button>
                          <span aria-live="polite">{qty}</span>
                          <button onClick={() => setQty(key, qty + 1)} disabled={qty >= MAX_QTY} aria-label={`Increase ${p.name} ${v.netWeight} quantity`}><Plus size={14} /></button>
                        </div>
                      </div>
                      <div className="cart__end"><strong>{formatINR(lineTotal)}</strong>
                        <button className="icon-btn" onClick={() => remove(key)} aria-label={`Remove ${p.name} ${v.netWeight}`}><Trash2 size={18} /></button></div>
                    </li>
                  ))}
                </ul>
                <div className="cart__foot">
                  <div className="cart__sub"><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div>
                  <p>Shipping charges are confirmed on WhatsApp.</p>
                  <button className="btn btn--forest" onClick={checkout}>Proceed to Checkout</button>
                  <button className="btn btn--ghost-dark" onClick={() => setOpen(false)}>Continue Shopping</button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
