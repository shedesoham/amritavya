import { useEffect } from 'react';
import { SITE } from '../../config/site.js';

export default function Seo({ title, description }) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE.brandName}` : `${SITE.brandName} | Pure Herbal Beauty & Wellness`;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
  return null;
}
