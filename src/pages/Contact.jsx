import { Mail, Instagram, MessageCircle, Phone, MapPin } from 'lucide-react';
import Seo from '../components/common/Seo.jsx';
import { SITE } from '../config/site.js';

export default function Contact() {
  const rows = [
    SITE.whatsappNumber && [MessageCircle, 'WhatsApp', `https://wa.me/${SITE.whatsappNumber}`, 'Chat with us'],
    SITE.contactNumber && [Phone, 'Phone', `tel:${SITE.contactNumber}`, SITE.contactNumber],
    SITE.email && [Mail, 'Email', `mailto:${SITE.email}`, SITE.email],
    SITE.instagramUrl && [Instagram, 'Instagram', SITE.instagramUrl, 'Follow us'],
    SITE.address && [MapPin, 'Address', null, SITE.address]
  ].filter(Boolean);
  return (
    <>
      <Seo title="Contact" description="Get in touch with AMRITAVYA." />
      <div className="pagehead"><div className="wrap"><h1>Contact</h1></div></div>
      <section className="sec"><div className="wrap narrow">
        {rows.length ? (
          <ul className="contact">
            {rows.map(([Icon, label, href, text]) => (
              <li key={label}><span className="ico"><Icon size={22} strokeWidth={1.5} /></span><div><h2 className="h3">{label}</h2>
                {href ? <a className="textlink" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{text}</a> : <p>{text}</p>}</div></li>
            ))}
          </ul>
        ) : <p className="lead">Contact details will appear here once they are added in <code>src/config/site.js</code>.</p>}
      </div></section>
    </>
  );
}
