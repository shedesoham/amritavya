import { SITE } from '../config/site.js';
import { cleanField, validateField } from './checkoutValidation.js';

export const SUBJECTS = ['Product information', 'Pricing and availability', 'Order status', 'Shipping and delivery', 'Feedback', 'Other'];
export const ENQUIRY_FIELDS = ['name', 'mobile', 'email', 'subject', 'message'];
export const EMPTY_ENQUIRY = Object.fromEntries(ENQUIRY_FIELDS.map((k) => [k, '']));

const plain = (v) => String(v ?? '').replace(/[*_~`]/g, '').trim(); // keep WhatsApp formatting characters out of typed text

export const cleanEnquiryField = (name, v) => (name === 'subject' ? String(v ?? '').trim() : name === 'message' ? cleanField('instructions', v) : cleanField(name, v));

export function validateEnquiryField(name, raw) {
  const v = cleanEnquiryField(name, raw);
  if (name === 'subject') return SUBJECTS.includes(v) ? '' : 'Please select a subject.';
  if (name === 'message') return !v ? 'Please write your message.' : v.length < 10 ? 'Please add a little more detail (at least 10 characters).' : v.length > 1000 ? 'Please keep your message within 1000 characters.' : '';
  return validateField(name, raw);
}

export function validateEnquiry(values) {
  const errors = {}, clean = {};
  ENQUIRY_FIELDS.forEach((k) => { clean[k] = cleanEnquiryField(k, values[k]); const e = validateEnquiryField(k, values[k]); if (e) errors[k] = e; });
  return { errors, clean, firstInvalid: ENQUIRY_FIELDS.find((k) => errors[k]) || null };
}

export function buildEnquiryMessage(c) {
  const out = [`🌿 *${SITE.brandName} – Customer Enquiry*`, '', '*Customer Details*', `Name: ${plain(c.name)}`, `Mobile: ${plain(c.mobile)}`];
  if (c.email) out.push(`Email: ${plain(c.email)}`);
  out.push('', '*Enquiry Details*', `Subject: ${plain(c.subject)}`, `Message: ${plain(c.message)}`, '', 'Thank you!');
  return out.join('\n');
}
