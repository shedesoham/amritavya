import { motion, useReducedMotion } from 'framer-motion';

// Scroll-triggered reveal. mask = clip-path wipe (used for arch images), otherwise soft fade-rise.
export default function Reveal({ children, delay = 0, mask = false, className = '' }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const from = mask ? { clipPath: 'inset(100% 0 0 0)' } : { opacity: 0, y: 22 };
  const to = mask ? { clipPath: 'inset(0% 0 0 0)' } : { opacity: 1, y: 0 };
  return (
    <motion.div className={className} initial={from} whileInView={to}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}
