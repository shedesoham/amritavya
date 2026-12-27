import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { defaultVariant, getProductById, getVariant } from '../data/products.js';
import { clampQty, isPurchasable } from '../utils/format.js';

const KEY = 'amritavya.cart.v1';
const CartContext = createContext(null);
export const lineKey = (productId, variantId) => `${productId}:${variantId}`;

// Stored shape: [{ id, variantId, qty }]. Prices always come from the product data file, never from storage.
// Older carts (no variantId) are mapped to the product's default variant.
const sanitize = (raw) => {
  if (!Array.isArray(raw)) return [];
  const merged = new Map();
  raw.forEach((r) => {
    const p = getProductById(Number(r?.id));
    const v = p && (r.variantId ? getVariant(p, r.variantId) : defaultVariant(p));
    if (!p || !v || !isPurchasable(v, p)) return;
    const k = lineKey(p.id, v.id);
    merged.set(k, { id: p.id, variantId: v.id, qty: clampQty((merged.get(k)?.qty || 0) + clampQty(r.qty)) });
  });
  return [...merged.values()];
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

  // A cart line = product + variant. Adding the same product/variant again increases its quantity; a different variant is a separate line.
  const add = useCallback((product, variant, qty = 1) => {
    if (!isPurchasable(variant, product)) return false;
    const k = lineKey(product.id, variant.id);
    setLines((cur) => (cur.some((l) => lineKey(l.id, l.variantId) === k)
      ? cur.map((l) => (lineKey(l.id, l.variantId) === k ? { ...l, qty: clampQty(l.qty + qty) } : l))
      : [...cur, { id: product.id, variantId: variant.id, qty: clampQty(qty) }]));
    return true;
  }, []);
  const setQty = useCallback((key, qty) => setLines((cur) => cur.map((l) => (lineKey(l.id, l.variantId) === key ? { ...l, qty: clampQty(qty) } : l))), []);
  const remove = useCallback((key) => setLines((cur) => cur.filter((l) => lineKey(l.id, l.variantId) !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const items = lines.map((l) => {
      const product = getProductById(l.id), variant = getVariant(product, l.variantId);
      return { key: lineKey(l.id, l.variantId), product, variant, qty: l.qty, unitPrice: variant.price, lineTotal: variant.price * l.qty };
    });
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
