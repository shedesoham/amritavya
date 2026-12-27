import { useId } from 'react';
import { motion } from 'framer-motion';
import { formatINR, isPurchasable } from '../../utils/format.js';
import '../../styles/variants.css';

// Net-weight selector (radio group). size="sm" for cards, "lg" (shows each price) for the product page.
export default function VariantSelector({ variants, value, onChange, label = 'Net weight', size = 'sm', product }) {
  const uid = useId();
  return (
    <div className={`vs vs--${size}`} role="radiogroup" aria-label={label}>
      {variants.map((v) => {
        const on = v.id === value, off = v.available === false || product?.available === false;
        return (
          <button key={v.id} type="button" role="radio" aria-checked={on} disabled={off} className={'vs__b' + (on ? ' is-on' : '')} onClick={() => onChange(v.id)}>
            {on && <motion.span layoutId={`vs-${uid}`} className="vs__bg" transition={{ type: 'spring', stiffness: 520, damping: 38 }} />}
            <span className="vs__w">{v.netWeight}</span>
            {size === 'lg' && <span className="vs__p">{off ? 'Sold out' : isPurchasable(v, product) ? formatINR(v.price) : 'TBA'}</span>}
          </button>
        );
      })}
    </div>
  );
}
