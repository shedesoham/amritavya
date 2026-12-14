import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { SITE } from '../../config/site.js';
import { asset } from '../../utils/format.js';
import './hero/hero.css';

// Three.js / R3F is code-split: it only downloads when the hero mounts and WebGL is available.
const HeroStage = lazy(() => import('./hero/HeroStage.jsx'));

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError?.(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const hasWebGL = () => {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; }
};

export default function Hero() {
  const root = useRef(null);
  const stage = useRef(null);
  const reduced = !!useReducedMotion();
  const [gl] = useState(hasWebGL);
  const [mobile] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => { // let the headline paint first, then fetch the 3D chunk
    const id = setTimeout(() => setMount(true), 120);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const live = gl && !failed;
  const replay = () => { setPaused(false); stage.current?.replay(); };

  return (
    <section className="hx" ref={root} aria-labelledby="hx-title">
      <div className="hx__bg" aria-hidden="true"><i className="hx__shaft" /><i className="hx__bokeh hx__bokeh--a" /><i className="hx__bokeh hx__bokeh--b" /><i className="hx__bokeh hx__bokeh--c" /></div>
      <div className="wrap hx__grid">
        <div className="hx__copy">
          <p className="hx__eyebrow">INSPIRED BY NATURE</p>
          <h1 id="hx-title">Beauty Begins <em>with Nature.</em></h1>
          <p className="hx__lead">Discover the timeless goodness of herbal beauty and wellness — Rose Powder, Neem Leaf Powder, Pure Multani Mitti and Rose Water, rooted in Indian herbal traditions.</p>
          <p className="hx__hindi deva" lang="hi">{SITE.tagline}</p>
          <div className="hx__cta">
            <Link className="btn btn--gold" to="/shop">Explore Products</Link>
            <Link className="btn btn--ghost" to="/our-story">Discover Our Story</Link>
          </div>
        </div>
        <div className="hx__stage">
          <div className={'hx__view' + (ready ? ' is-ready' : '')} role="img" aria-label="AMRITAVYA Rose Powder, Neem Leaf Powder, Pure Multani Mitti and Rose Water presented on a natural stone podium among leaves and rose petals">
            <img className="hx__poster" src={asset('images/hero/hero-fallback.jpg')} alt="" width="1352" height="724" decoding="async" fetchpriority="high" />
            {live && mount && (
              <Boundary onError={() => setFailed(true)}>
                <Suspense fallback={null}>
                  <HeroStage ref={stage} reduced={reduced} mobile={mobile} active={visible && !paused} onReady={() => setReady(true)} />
                </Suspense>
              </Boundary>
            )}
          </div>
          {live && ready && !reduced && (
            <div className="hx__ctrl">
              <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play animation' : 'Pause animation'}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>
              <button type="button" onClick={replay} aria-label="Replay animation"><RotateCcw size={17} /></button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
