import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProductById } from '../data/products.js';
import { clampQty, isPurchasable } from '../utils/format.js';

const KEY = 'amritavya.cart.v1';
const CartContext = createContext(null);

// Stored shape: [{ id, qty }]. Prices always come from the product data file, never from storage.
const sanitize = (raw) => {
  if (!Array.isArray(raw)) return [];
  const merged = new Map();
  raw.forEach((r) => {
    const p = getProductById(Number(r?.id));
    if (p && isPurchasable(p)) merged.set(p.id, clampQty((merged.get(p.id) || 0) + clampQty(r.qty)));
  });
  return [...merged].map(([id, qty]) => ({ id, qty }));
};
const load = () => {
  try { return sanitize(JSON.parse(localStorage.getItem(KEY))); } catch { return []; }
};

export function CartProvider({ children }) {
  const [lines, setLines] = useState(load);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* storage unavailable */ }
    return undefined;
  }, [lines]);
  useEffect(() => { // keep several tabs in sync
    const on = (e) => e.key === KEY && setLines(load());
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);

  const add = useCallback((product, qty = 1) => {
    if (!isPurchasable(product)) return false;
    setLines((cur) => {
      const found = cur.find((l) => l.id === product.id);
      return found ? cur.map((l) => (l.id === product.id ? { ...l, qty: clampQty(l.qty + qty) } : l)) : [...cur, { id: product.id, qty: clampQty(qty) }];
    });
    return true;
  }, []);
  const setQty = useCallback((id, qty) => setLines((cur) => cur.map((l) => (l.id === id ? { ...l, qty: clampQty(qty) } : l))), []);
  const remove = useCallback((id) => setLines((cur) => cur.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const items = lines.map((l) => { const product = getProductById(l.id); return { product, qty: l.qty, lineTotal: product.price * l.qty }; });
    return {
      items, add, setQty, remove, clear, open, setOpen,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.lineTotal, 0)
    };
  }, [lines, open, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
