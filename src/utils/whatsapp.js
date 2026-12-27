import { SITE } from '../config/site.js';
import { formatINR, isPurchasable } from './format.js';

const LINE = '━━━━━━━━━━━━━━━━';
// WhatsApp reads * _ ~ ` as formatting – remove them from customer-typed text so the message stays intact.
const plain = (v) => String(v ?? '').replace(/[*_~`]/g, '').trim();

export const isValidBusinessNumber = (n) => /^[1-9]\d{10,14}$/.test(String(n ?? ''));
export const shippingKnown = (c = SITE.shippingCharge) => Number.isFinite(c) && c >= 0;

export function getTotals(items, shippingCharge = SITE.shippingCharge) {
  const quantity = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.variant.price * i.qty, 0);
  const known = shippingKnown(shippingCharge);
  return { quantity, subtotal, shippingKnown: known, shipping: known ? shippingCharge : null, total: known ? subtotal + shippingCharge : null };
}

export const cartProblem = (items) =>
  !items.length ? 'Your cart is empty.' : items.some((i) => !isPurchasable(i.variant, i.product)) ? 'Some products in your cart are unavailable or have no price. Please remove them to continue.' : '';

export function buildOrderMessage(items, c, shippingCharge = SITE.shippingCharge) {
  const t = getTotals(items, shippingCharge);
  const out = [`🌿 *${SITE.brandName} – New Order Request*`, '', `Hello ${SITE.brandName},`, '', 'I would like to place the following order.', '', LINE, '', '🛍️ *ORDER DETAILS*', ''];
  items.forEach(({ product: p, variant: v, qty }, n) => {
    out.push(`*${n + 1}. ${p.name}*`, `Net Weight: ${v.netWeight}`, `Quantity: ${qty}`, `Unit Price: ${formatINR(v.price)}`, `Subtotal: ${formatINR(v.price * qty)}`, '');
  });
  out.push(LINE, '', '💰 *ORDER SUMMARY*', '', `Total Items: ${t.quantity}`, `Order Subtotal: ${formatINR(t.subtotal)}`,
    `Shipping Charges: ${t.shippingKnown ? (t.shipping === 0 ? 'Free' : formatINR(t.shipping)) : 'To be confirmed'}`);
  if (t.shippingKnown) out.push(`Total Payable: ${formatINR(t.total)}`);
  out.push('', LINE, '', '📦 *SHIPPING INFORMATION*', '', `Customer Name: ${plain(c.name)}`, `Mobile Number: ${plain(c.mobile)}`);
  if (c.altMobile) out.push(`Alternate Mobile: ${plain(c.altMobile)}`);
  if (c.email) out.push(`Email: ${plain(c.email)}`);
  out.push('', `House / Flat No: ${plain(c.house)}`, `Street / Area: ${plain(c.street)}`);
  if (c.landmark) out.push(`Landmark: ${plain(c.landmark)}`);
  out.push(`City: ${plain(c.city)}`, `State: ${plain(c.state)}`, `PIN Code: ${plain(c.pin)}`, '', LINE);
  if (c.instructions) out.push('', '📝 *ORDER INSTRUCTIONS*', '', plain(c.instructions), '', LINE);
  out.push('', 'Please confirm product availability, final payable amount, payment details and delivery information.', '', 'Thank you!');
  return out.join('\n');
}

export const buildWhatsAppUrl = (number, message) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
