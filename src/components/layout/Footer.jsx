import { Link } from 'react-router-dom';
import {
  MessageCircle,
  Phone,
  Mail,
  Instagram,
  Facebook
} from 'lucide-react';
import Logo from '../common/Logo.jsx';
import { SITE } from '../../config/site.js';

const CATS = ['Skin Care',];

export default function Footer() {
  const wa = SITE.whatsappNumber ? `https://wa.me/${SITE.whatsappNumber}` : '';
  return (
    <footer className="ftr">
      <div className="wrap ftr__grid">
        <div className="ftr__brand">
          <Link
            to="/"
            className="hdr__brand"
            aria-label="AMRITAVYA home"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo/footerlogo.png`}
              alt="AMRITAVYA"
              className="footer_hdr_logo"
            />
          </Link>
          <p lang="hi" className="deva ftr__tag">{SITE.tagline}</p>
        </div>
        <nav aria-label="Quick links">
          <h2 className="ftr__h">Explore</h2>
          <Link to="/">Home</Link><Link to="/shop">Shop</Link><Link to="/collections">Collections</Link>
          <Link to="/our-story">Our Story</Link><Link to="/contact">Contact</Link>
        </nav>
        <nav aria-label="Categories">
          <h2 className="ftr__h">Categories</h2>
          {CATS.map((c) => <Link key={c} to="/shop">{c}</Link>)}
        </nav>
        <div>
          <h2 className="ftr__h">Reach us</h2>

          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} /> WhatsApp
            </a>
          )}

          {SITE.contactNumber && (
            <a href={`tel:${SITE.contactNumber}`}>
              <Phone size={16} /> {SITE.contactNumber}
            </a>
          )}

          {SITE.email && (
            <a href={`mailto:${SITE.email}`}>
              <Mail size={16} /> {SITE.email}
            </a>
          )}

          {SITE.instagramUrl && (
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram size={16} /> Instagram
            </a>
          )}

          {SITE.facebookUrl && (
            <a
              href={SITE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Facebook size={16} /> Facebook
            </a>
          )}

          {!wa &&
            !SITE.contactNumber &&
            !SITE.email &&
            !SITE.instagramUrl &&
            !SITE.facebookUrl && (
              <Link to="/contact">Contact details</Link>
            )}
        </div>
      </div>
      <div className="wrap ftr__bar">
        <span>© {new Date().getFullYear()} {SITE.brandName}. All rights reserved.</span>
        <span className="ftr__pol">
          <Link to="/policy/shipping">Shipping Policy</Link><Link to="/policy/returns">Return Policy</Link><Link to="/policy/privacy">Privacy Policy</Link>
        </span>
      </div>
    </footer>
  );
}
