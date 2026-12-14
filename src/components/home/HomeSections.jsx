import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Leaf, Droplets, Sparkles, Flower2, ShoppingBag, ListPlus, ClipboardPen, MessageCircle } from 'lucide-react';
import Reveal from '../common/Reveal.jsx';
import Logo from '../common/Logo.jsx';
import { SITE } from '../../config/site.js';

export function Philosophy() {
  const items = [
    [Leaf, 'Herbal at heart', 'Plant-inspired care, kept simple and honest.'],
    [Droplets, 'Purity first', 'A clear, uncluttered approach to what touches your skin.'],
    [Flower2, 'Rooted in tradition', 'Drawing on the long Indian heritage of herbal care.'],
    [Sparkles, 'Modern self-care', 'Small daily rituals with a quietly luxurious feel.']
  ];
  return (
    <section className="sec phil">
      <div className="wrap phil__grid">
        <Reveal>
          <h2>Beauty that begins in the garden.</h2>
          <p className="lead">AMRITAVYA brings the calm of herbal tradition into everyday beauty and wellness — gentle in spirit, refined in presentation.</p>
        </Reveal>
        <ul className="phil__list">
          {items.map(([Icon, t, d], i) => (
            <li key={t}><Reveal delay={i * 0.08}><span className="ico"><Icon size={22} strokeWidth={1.5} /></span><h3>{t}</h3><p>{d}</p></Reveal></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const COLLECTIONS = [
  { name: 'Skin Care', icon: Sparkles, tone: 'forest', note: 'Daily glow rituals' },
  { name: 'Hair Care', icon: Droplets, tone: 'herb', note: 'Roots to ends' },
  { name: 'Body Care', icon: Flower2, tone: 'gold', note: 'Soft, nourished feel' },
  { name: 'Herbal Wellness', icon: Leaf, tone: 'sand', note: 'Moments of calm' }
];

export function Collections() {
  return (
    <section className="sec coll">
      <div className="wrap">
        <Reveal className="sec__head"><h2>Shop by collection</h2><Link className="textlink" to="/collections">View all collections</Link></Reveal>
        <div className="coll__grid">
          {COLLECTIONS.map(({ name, icon: Icon, tone, note }, i) => (
            <Reveal key={name} delay={i * 0.1} className="coll__item">
              <Link to="/shop" className="coll__link" aria-label={`Shop ${name}`}>
                <Reveal mask delay={i * 0.1}>
                  <div className={`arch arch--${tone}`}>
                    <svg viewBox="0 0 200 260" aria-hidden="true">
                      <path d="M100 250C40 200 36 110 100 40c64 70 60 160 0 210z" fill="currentColor" opacity=".16" />
                      <path d="M100 246V70" stroke="currentColor" strokeOpacity=".4" />
                      <path d="M100 160C70 150 52 128 50 104c28 4 46 24 50 56zM100 130c30-8 48-30 50-54-28 4-46 22-50 54z" fill="currentColor" opacity=".3" />
                    </svg>
                    <Icon className="arch__icon" size={34} strokeWidth={1.2} />
                  </div>
                </Reveal>
                <h3>{name}</h3><p>{note}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function NatureMeetsBeauty() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], [60, -80]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-40, 90]);
  const rot = useTransform(scrollYProgress, [0, 1], [-8, 10]);
  const st = (y, extra = {}) => (reduce ? extra : { y, ...extra });
  return (
    <section className="sec nmb" ref={ref}>
      <motion.svg className="nmb__leaf nmb__leaf--a" viewBox="0 0 200 320" style={st(y1, { rotate: reduce ? 0 : rot })} aria-hidden="true">
        <path d="M100 310C10 240 0 110 100 6c100 104 90 234 0 304z" fill="#80956C" opacity=".35" /><path d="M100 306V30" stroke="#FAF7EF" strokeOpacity=".4" strokeWidth="2" />
      </motion.svg>
      <motion.svg className="nmb__leaf nmb__leaf--b" viewBox="0 0 200 320" style={st(y2)} aria-hidden="true">
        <path d="M100 310C10 240 0 110 100 6c100 104 90 234 0 304z" fill="#C7A13B" opacity=".22" /><path d="M100 306V30" stroke="#C7A13B" strokeOpacity=".5" strokeWidth="2" />
      </motion.svg>
      <div className="wrap nmb__in">
        <Reveal><h2>Where nature meets beauty.</h2></Reveal>
        <div className="nmb__cols">
          {[['Nature', 'Herbs, leaves and botanicals are where every idea begins.'], ['Beauty', 'Refined through thoughtful, elegant everyday rituals.'], ['Wellness', 'A calmer routine that feels as good as it looks.']].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.12}><h3>{t}</h3><p>{d}</p></Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BrandStory() {
  return (
    <section className="sec story">
      <div className="wrap story__grid">
        <Reveal mask>
          <div className="story__plate"><Logo height={96} /><p lang="hi" className="deva">{SITE.tagline}</p></div>
        </Reveal>
        <Reveal>
          <h2>A touch of purity, a promise of nature.</h2>
          <p className="lead">AMRITAVYA is built on a simple belief: the most graceful beauty is rooted in nature. We draw on India’s herbal traditions and present them in a modern, elegant way.</p>
          <p>Every detail — from how a product is described to how an order reaches you — is meant to feel personal, calm and trustworthy.</p>
          <Link className="textlink" to="/our-story">Read our story</Link>
        </Reveal>
      </div>
    </section>
  );
}

export function WhyChoose() {
  const items = [
    ['Herbal at heart', 'Every collection is shaped around plant-inspired care.'],
    ['Clear information', 'Ingredients and usage directions are listed on each product page.'],
    ['Personal ordering', 'Orders are confirmed with you on WhatsApp, so you can ask before you buy.'],
    ['Rooted in India', 'Inspired by the country’s long tradition of herbal self-care.']
  ];
  return (
    <section className="sec why">
      <div className="wrap">
        <Reveal><h2>Why choose AMRITAVYA</h2></Reveal>
        <div className="why__grid">
          {items.map(([t, d], i) => <Reveal key={t} delay={i * 0.08} className="why__item"><h3>{t}</h3><p>{d}</p></Reveal>)}
        </div>
      </div>
    </section>
  );
}

export function OrderSteps() {
  const steps = [[ShoppingBag, 'Choose your products'], [ListPlus, 'Add them to your cart'], [ClipboardPen, 'Enter your shipping details'], [MessageCircle, 'Place your order via WhatsApp']];
  return (
    <section className="sec steps">
      <div className="wrap">
        <Reveal><h2>Order in four simple steps</h2><p className="lead">No accounts, no payment forms — just a friendly chat with us on WhatsApp.</p></Reveal>
        <ol className="steps__list">
          {steps.map(([Icon, t], i) => (
            <li key={t}><Reveal delay={i * 0.1}><span className="steps__n">{i + 1}</span><Icon size={26} strokeWidth={1.4} /><h3>{t}</h3></Reveal></li>
          ))}
        </ol>
        <Link className="btn btn--forest" to="/shop">Explore Products</Link>
      </div>
    </section>
  );
}
