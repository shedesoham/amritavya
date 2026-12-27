import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { isPurchasable } from '../../utils/format.js';

export default function AddToCartButton({ product, variant, qty = 1, className = '' }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!isPurchasable(variant, product)) {
    return <button type="button" className={`btn btn--off ${className}`} disabled>{product.available === false || variant?.available === false ? 'Currently unavailable' : 'Price to be announced'}</button>;
  }
  const click = () => {
    if (!add(product, variant, qty)) return;
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 1600);
  };
  return (
    <motion.button type="button" className={`btn btn--forest atc ${done ? 'is-done' : ''} ${className}`} onClick={click} whileTap={{ scale: 0.97 }} aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={done ? 'd' : 'a'} className="atc__in" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.18 }}>
          {done ? <><Check size={18} /> Added to cart</> : <><ShoppingBag size={18} /> Add to Cart</>}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
