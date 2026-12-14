import { SITE } from '../config/site.js';

export const MAX_QTY = 10;
export const asset = (path) => import.meta.env.BASE_URL + path;
export const isPurchasable = (p) => !!p && p.available !== false && Number.isFinite(p.price) && p.price > 0;
export const clampQty = (q) => Math.min(MAX_QTY, Math.max(1, Math.floor(Number(q)) || 1));
export const formatINR = (n) =>
  SITE.currencySymbol + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
