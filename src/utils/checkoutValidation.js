export const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'];

export const FIELD_ORDER = ['name', 'mobile', 'altMobile', 'email', 'house', 'street', 'landmark', 'city', 'state', 'pin', 'instructions'];
export const EMPTY_FORM = Object.fromEntries(FIELD_ORDER.map((k) => [k, '']));

const squash = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const MOBILE = /^(?:\+?91|0)?([6-9]\d{9})$/;
const cleanMobile = (v) => squash(v).replace(/[\s-]/g, '');

// Returns the cleaned value to store/send for one field (whitespace trimmed, mobiles normalised to +91 XXXXXXXXXX).
export function cleanField(name, value) {
  if (name === 'instructions') return String(value ?? '').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
  if (name === 'mobile' || name === 'altMobile') { const m = MOBILE.exec(cleanMobile(value)); return m ? `+91 ${m[1]}` : squash(value); }
  if (name === 'email') return squash(value).toLowerCase();
  if (name === 'pin') return squash(value).replace(/\s/g, '');
  return squash(value);
}

// Returns an error message or ''.
export function validateField(name, raw) {
  const v = cleanField(name, raw);
  switch (name) {
    case 'name':
      if (!v) return 'Please enter your full name.';
      if (v.length < 2 || !/^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u.test(v)) return 'Please enter a valid name (letters only).';
      return '';
    case 'mobile': return !v ? 'Please enter your mobile number.' : MOBILE.test(cleanMobile(raw)) ? '' : 'Enter a valid 10-digit Indian mobile number.';
    case 'altMobile': return !v || MOBILE.test(cleanMobile(raw)) ? '' : 'Enter a valid 10-digit Indian mobile number.';
    case 'email': return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email address.';
    case 'house': return v ? '' : 'Please enter your house / flat number.';
    case 'street': return v ? '' : 'Please enter your street or area.';
    case 'city': return !v ? 'Please enter your city.' : /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u.test(v) ? '' : 'Enter a valid city name.';
    case 'state': return STATES.includes(v) ? '' : 'Please select your state or union territory.';
    case 'pin': return !v ? 'Please enter your PIN code.' : /^[1-9]\d{5}$/.test(v) ? '' : 'PIN code must be 6 digits and cannot start with 0.';
    case 'instructions': return v.length > 300 ? 'Please keep instructions within 300 characters.' : '';
    default: return '';
  }
}

export function validateAll(values) {
  const errors = {}, clean = {};
  FIELD_ORDER.forEach((k) => { clean[k] = cleanField(k, values[k]); const e = validateField(k, values[k]); if (e) errors[k] = e; });
  return { errors, clean, firstInvalid: FIELD_ORDER.find((k) => errors[k]) || null };
}
