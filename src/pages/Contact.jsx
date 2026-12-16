import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, Check, Copy, ExternalLink, Facebook, Info, Instagram, Lock, Mail, MapPin, MessageSquare, Phone, Smartphone, Tag, User } from 'lucide-react';
import Seo from '../components/common/Seo.jsx';
import WhatsAppIcon from '../components/checkout/WhatsAppIcon.jsx';
import { SITE } from '../config/site.js';
import { buildWhatsAppUrl, isValidBusinessNumber } from '../utils/whatsapp.js';
import { EMPTY_ENQUIRY, SUBJECTS, buildEnquiryMessage, validateEnquiry, validateEnquiryField } from '../utils/enquiry.js';
import '../styles/checkout.css'; // shared field / WhatsApp button styles
import '../styles/contact.css';

const rise = (i = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: 0.1 * i, ease: [0.2, 0.7, 0.2, 1] } });

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
  document.body.removeChild(ta); return ok;
}

function Field({ id, label, required, error, icon: Icon, children }) {
  return (
    <div className={'fld fld--wide' + (error ? ' has-error' : '')}>
      <label htmlFor={id}>{label}{required ? <span className="req" aria-hidden="true"> *</span> : <span className="opt"> (optional)</span>}</label>
      <div className="fld__box"><Icon size={18} aria-hidden="true" />{children}</div>
      {error && <p className="fld__err" id={`${id}-err`} role="alert"><AlertCircle size={14} aria-hidden="true" /> {error}</p>}
    </div>
  );
}

export default function Contact() {
  const rows = [
    SITE.contactNumber && [Phone, 'Call us', `tel:${SITE.contactNumber}`, SITE.contactNumber],
    SITE.email && [Mail, 'Email', `mailto:${SITE.email}`, SITE.email],
    SITE.address && [MapPin, 'Address', null, SITE.address],
    SITE.whatsappNumber && [WhatsAppIcon, 'WhatsApp', `https://wa.me/${SITE.whatsappNumber}`, 'Chat with us'],
    SITE.instagramUrl && [Instagram, 'Instagram', SITE.instagramUrl, 'Follow us'],
    SITE.facebookUrl && [Facebook, 'Facebook', SITE.facebookUrl, 'Follow us']
  ].filter(Boolean);

  const [values, setValues] = useState(EMPTY_ENQUIRY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState(null);
  const [copied, setCopied] = useState(false);
  const refs = useRef({});
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onChange = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (submitted || errors[name]) setErrors((e) => ({ ...e, [name]: validateEnquiryField(name, value) }));
  };
  const onBlur = (name) => setErrors((e) => ({ ...e, [name]: validateEnquiryField(name, values[name]) }));
  const p = (name, extra = {}) => ({
    id: `c-${name}`, name, value: values[name], ref: (el) => { refs.current[name] = el; },
    onChange: (e) => onChange(name, e.target.value), onBlur: () => onBlur(name),
    'aria-invalid': errors[name] ? 'true' : undefined, 'aria-describedby': errors[name] ? `c-${name}-err` : undefined, ...extra
  });

  const copy = async (message) => {
    setCopied((await copyText(message)) ? 'ok' : 'fail');
    clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2400);
  };

  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const { errors: errs, clean, firstInvalid } = validateEnquiry(values);
    setErrors(errs);
    if (firstInvalid) { refs.current[firstInvalid]?.focus(); return; }
    setValues((v) => ({ ...v, ...clean }));
    const message = buildEnquiryMessage(clean);
    if (!isValidBusinessNumber(SITE.whatsappNumber)) { setStatus({ type: 'config', message }); return; }
    const url = buildWhatsAppUrl(SITE.whatsappNumber, message);
    window.open(url, '_blank', 'noopener,noreferrer'); // inside the submit gesture so popup blockers allow it
    setStatus({ type: 'opened', url, message });
  };

  return (
    <>
      <Seo title="Contact" description="Get in touch with AMRITAVYA – send us your enquiry on WhatsApp." />
      <div className="pagehead"><div className="wrap"><h1>Contact</h1></div></div>
      <section className="sec ct-sec">
        <div className="wrap ct">
          <motion.div className="ct__info" {...rise()}>
            <h2>Let’s talk</h2>
            <p className="lead">Questions about our herbal products? Reach us any way you like, or send an enquiry directly on WhatsApp.</p>
            {rows.length ? (
              <ul className="contact ct__list">
                {rows.map(([Icon, label, href, text]) => (
                  <motion.li key={label} whileHover={{ x: 4 }}>
                    <span className="ico"><Icon size={22} strokeWidth={1.5} /></span>
                    <div><h3 className="h3">{label}</h3>
                      {href ? <a className="textlink" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{text}</a> : <p>{text}</p>}</div>
                  </motion.li>
                ))}
              </ul>
            ) : <p className="notice">Contact details will appear here once they are added in <code>src/config/site.js</code>.</p>}
          </motion.div>

          <motion.form className="ct__form card" onSubmit={submit} noValidate aria-label="Customer enquiry" {...rise(1)}>
            <h2>Send an enquiry</h2>
            <p className="ct__sub">Fill in the details and we’ll open WhatsApp with your message ready to send.</p>
            <div className="ct__fields">
              <Field id="c-name" label="Full name" icon={User} required error={errors.name}><input {...p('name', { type: 'text', autoComplete: 'name' })} /></Field>
              <Field id="c-mobile" label="Mobile number" icon={Smartphone} required error={errors.mobile}><input {...p('mobile', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', maxLength: 16, placeholder: '98765 43210' })} /></Field>
              <Field id="c-email" label="Email address" icon={Mail} error={errors.email}><input {...p('email', { type: 'email', inputMode: 'email', autoComplete: 'email', placeholder: 'name@example.com' })} /></Field>
              <Field id="c-subject" label="Subject" icon={Tag} required error={errors.subject}>
                <select {...p('subject')}><option value="">Select a subject</option>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</select>
              </Field>
              <Field id="c-message" label="Message" icon={MessageSquare} required error={errors.message}><textarea {...p('message', { rows: 5, maxLength: 1100, placeholder: 'How can we help you?' })} /></Field>
            </div>
            <button type="submit" className="btn btn--wa"><WhatsAppIcon /> Send Message via WhatsApp</button>
            <p className="osum__privacy"><Lock size={14} aria-hidden="true" /> Your name, mobile number and message are shared with AMRITAVYA through WhatsApp. Nothing is stored on this website.</p>

            <div aria-live="polite">
              {status?.type === 'opened' && (
                <motion.div className="stat stat--info" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <p><Info size={18} aria-hidden="true" /> <span><strong>One last step:</strong> WhatsApp should now be open with your message typed in. Please tap <strong>Send</strong> to deliver it — it isn’t sent until you do.</span></p>
                  <div className="stat__act">
                    <a className="btn btn--ghost-dark" href={status.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> Open WhatsApp again</a>
                    <button type="button" className="btn btn--ghost-dark" onClick={() => copy(status.message)}>{copied === 'ok' ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy message</>}</button>
                  </div>
                  {copied === 'fail' && <p className="stat__small">Couldn’t copy automatically — please select the text manually.</p>}
                </motion.div>
              )}
              {status?.type === 'config' && (
                <motion.div className="stat stat--err" role="alert" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <p><AlertTriangle size={18} aria-hidden="true" /> <span>We couldn’t open WhatsApp because the business number isn’t set up correctly. Please try another contact method.</span></p>
                  <p className="stat__small">Site owner: set <code>whatsappNumber</code> (country code + number, digits only) in <code>src/config/site.js</code>.</p>
                  <div className="stat__act"><button type="button" className="btn btn--ghost-dark" onClick={() => copy(status.message)}>{copied === 'ok' ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy message</>}</button></div>
                </motion.div>
              )}
            </div>
          </motion.form>
        </div>
      </section>
    </>
  );
}
