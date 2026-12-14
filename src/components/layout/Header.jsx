import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
//import Logo from '../common/Logo.jsx';

export const NAV = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/collections', label: 'Collections' },
  { to: '/our-story', label: 'Our Story' },
  { to: '/contact', label: 'Contact' }
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { count, setOpen: openCart } = useCart();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc); };
  }, [open]);

  const link = ({ isActive }) => 'nav-link' + (isActive ? ' is-active' : '');
  return (
    <header className={'hdr' + (scrolled ? ' is-scrolled' : '')}>
      <div className="wrap hdr__in">
        <Link
          to="/"
          className="hdr__brand"
          aria-label="AMRITAVYA home"
        >
          <img
            src={`${import.meta.env.BASE_URL}logo/amritavya-logo.png`}
            alt="AMRITAVYA"
            className="hdr__logo"
          />
        </Link>
        <nav className="hdr__nav" aria-label="Primary">
          {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.to === '/'} className={link}>{n.label}</NavLink>)}
        </nav>
        <div className="hdr__tools">
          <button className="icon-btn cartbtn" onClick={() => openCart(true)} aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <ShoppingBag size={24} />
            <AnimatePresence>
              {count > 0 && <motion.span key={count} className="cartbtn__n" initial={{ scale: 0.4 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}>{count}</motion.span>}
            </AnimatePresence>
          </button>
          <button className="icon-btn burger" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><Menu size={24} /></button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside className="drawer" role="dialog" aria-modal="true" aria-label="Menu"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.38, ease: [0.2, 0.7, 0.2, 1] }}>
              <button className="icon-btn drawer__x" onClick={() => setOpen(false)} aria-label="Close menu"><X size={26} /></button>
              <nav aria-label="Mobile">
                {NAV.map((n, i) => (
                  <motion.div key={n.to} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.06 }}>
                    <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => 'drawer__link' + (isActive ? ' is-active' : '')}>{n.label}</NavLink>
                  </motion.div>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
