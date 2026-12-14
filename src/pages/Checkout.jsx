import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check, Copy, ExternalLink, Info, Lock, ShoppingBag } from 'lucide-react';
import Seo from '../components/common/Seo.jsx';
import ShippingForm from '../components/checkout/ShippingForm.jsx';
import OrderSummary from '../components/checkout/OrderSummary.jsx';
import WhatsAppIcon from '../components/checkout/WhatsAppIcon.jsx';
import { useCart } from '../context/CartContext.jsx';
import { SITE } from '../config/site.js';
import { EMPTY_FORM, cleanField, validateAll, validateField } from '../utils/checkoutValidation.js';
import { buildOrderMessage, buildWhatsAppUrl, cartProblem, isValidBusinessNumber } from '../utils/whatsapp.js';
import '../styles/checkout.css';

const rise = (i = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: 0.08 * i, ease: [0.2, 0.7, 0.2, 1] } });

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
  document.body.removeChild(ta); return ok;
}

export default function Checkout() {
  const { items, setQty, remove, clear, setOpen } = useCart();
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState(null);
  const [copied, setCopied] = useState(false);
  const refs = useRef({});
  const timer = useRef(null);
  const problem = cartProblem(items);
  const sig = useMemo(() => items.map((i) => `${i.product.id}:${i.qty}`).join(','), [items]);

  useEffect(() => { setStatus((s) => (s && s.type === 'opened' ? null : s)); return undefined; }, [sig]); // cart changed → earlier message is stale
  useEffect(() => () => clearTimeout(timer.current), []);

  const onChange = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (submitted || errors[name]) setErrors((e) => ({ ...e, [name]: validateField(name, value) }));
  };
  const onBlur = (name) => setErrors((e) => ({ ...e, [name]: validateField(name, values[name]) }));

  const copy = async (message) => {
    const ok = await copyText(message);
    setCopied(ok ? 'ok' : 'fail');
    clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2400);
  };

  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const { errors: errs, clean, firstInvalid } = validateAll(values);
    setErrors(errs);
    if (firstInvalid) { refs.current[firstInvalid]?.focus(); return; }   // invalid form never opens WhatsApp
    setValues((v) => ({ ...v, ...clean }));
    if (problem) { setStatus({ type: 'cart', text: problem }); return; }
    const message = buildOrderMessage(items, clean);
    if (!isValidBusinessNumber(SITE.whatsappNumber)) { setStatus({ type: 'config', message }); return; }
    const url = buildWhatsAppUrl(SITE.whatsappNumber, message);
    window.open(url, '_blank', 'noopener,noreferrer'); // directly inside the submit gesture so popup blockers allow it
    setStatus({ type: 'opened', url, message });
  };

  if (!items.length) {
    return (
      <>
        <Seo title="Checkout" />
        <section className="sec"><div className="wrap narrow">
          <motion.div className="cempty" {...rise()} role="status">
            <motion.span className="ico" animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}><ShoppingBag size={26} strokeWidth={1.4} /></motion.span>
            <h1>Your cart is empty</h1>
            <p>Add a few herbal essentials to begin your order.</p>
            <Link className="btn btn--forest" to="/shop">Continue Shopping</Link>
          </motion.div>
        </div></section>
      </>
    );
  }

  return (
    <>
      <Seo title="Checkout" description="Complete your AMRITAVYA order and send it on WhatsApp." />
      <header className="chead">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span aria-hidden="true">/</span>
            <button type="button" className="crumbs__btn" onClick={() => setOpen(true)}>Cart</button><span aria-hidden="true">/</span>
            <span aria-current="page">Checkout</span>
          </nav>
          <motion.h1 {...rise()}>Complete Your Order</motion.h1>
          <motion.p {...rise(1)}>Your journey to natural beauty starts here.</motion.p>
        </div>
      </header>

      <section className="sec co-sec">
        <div className="wrap co">
          <motion.form id="checkout-form" className="co__form" onSubmit={submit} noValidate {...rise(2)} aria-label="Shipping information">
            <ShippingForm values={values} errors={errors} onChange={onChange} onBlur={onBlur} setRef={(n, el) => { refs.current[n] = el; }} />
          </motion.form>

          <motion.div className="co__side" {...rise(3)}>
            <OrderSummary items={items} setQty={setQty} remove={remove}>
              {problem && <p className="notice" role="alert">{problem}</p>}
              <button type="submit" form="checkout-form" className="btn btn--wa" disabled={!!problem}>
                <WhatsAppIcon /> Place Order via WhatsApp
              </button>
              <p className="osum__privacy"><Lock size={14} aria-hidden="true" /> Your name, phone number and address are included in the WhatsApp message to AMRITAVYA so we can deliver your order. Nothing is stored on this website.</p>
              <div aria-live="polite">
                <AnimatePresence mode="wait">
                  {status?.type === 'opened' && (
                    <motion.div key="o" className="stat stat--info" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      <p><Info size={18} aria-hidden="true" /> <strong>One last step:</strong> WhatsApp should now be open with your order typed in. Please tap <strong>Send</strong> to submit it. Your order is not placed until you send the message.</p>
                      <p className="stat__small">Your cart and details are kept here, so you can come back and change anything.</p>
                      <div className="stat__act">
                        <a className="btn btn--ghost-dark" href={status.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> Open WhatsApp again</a>
                        <button type="button" className="btn btn--ghost-dark" onClick={() => copy(status.message)}>{copied === 'ok' ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy order message</>}</button>
                      </div>
                      {copied === 'fail' && <p className="stat__small">Couldn’t copy automatically — please select the text manually.</p>}
                      <button type="button" className="textbtn stat__clear" onClick={() => { clear(); setStatus(null); }}>I’ve sent my order – clear my cart</button>
                    </motion.div>
                  )}
                  {status?.type === 'config' && (
                    <motion.div key="c" className="stat stat--err" role="alert" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      <p><AlertTriangle size={18} aria-hidden="true" /> We couldn’t open WhatsApp because the ordering number isn’t set up correctly. Please try again later or contact us directly.</p>
                      <p className="stat__small">Site owner: set <code>whatsappNumber</code> (country code + number, digits only, e.g. 919876543210) in <code>src/config/site.js</code>.</p>
                      <div className="stat__act"><button type="button" className="btn btn--ghost-dark" onClick={() => copy(status.message)}>{copied === 'ok' ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy order message</>}</button></div>
                    </motion.div>
                  )}
                  {status?.type === 'cart' && <motion.p key="k" className="notice" role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{status.text}</motion.p>}
                </AnimatePresence>
              </div>
            </OrderSummary>
          </motion.div>
        </div>
      </section>
    </>
  );
}
