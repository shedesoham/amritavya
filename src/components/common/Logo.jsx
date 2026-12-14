import { useState } from 'react';
import { SITE } from '../../config/site.js';

// Uses the original logo from /public/logo. Falls back to a temporary typographic mark if the file is missing.
export default function Logo({ height = 48 }) {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    return (
      <img className="logo-img" style={{ height }} src={import.meta.env.BASE_URL + SITE.logoPath}
        alt={`${SITE.brandName} logo`} onError={() => setFailed(true)} />
    );
  }
  return (
    <span className="logo-fallback" style={{ height }} role="img" aria-label={SITE.brandName}>
      <svg viewBox="0 0 40 48" width={height * 0.8} height={height} aria-hidden="true">
        <path d="M20 44C6 34 6 16 20 4c14 12 14 30 0 40z" fill="#C7A13B" />
        <path d="M20 42V14" stroke="#123D13" strokeWidth="1.6" />
      </svg>
      <span>{SITE.brandName}</span>
    </span>
  );
}
