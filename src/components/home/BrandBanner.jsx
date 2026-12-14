import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { BANNERS } from '../../data/banners.js';
import '../../styles/brand-banner.css';

const DELAY = 5000;

export default function BrandBanner({ banners = BANNERS }) {
  const n = banners.length;
  const reduced = !!useReducedMotion();
  const multi = n > 1;
  const slides = multi ? [banners[n - 1], ...banners, banners[0]] : banners; // clones enable seamless looping
  const [pos, setPos] = useState(multi ? 1 : 0);
  const [anim, setAnim] = useState(true);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [hidden, setHidden] = useState(false);
  const busy = useRef(false);
  const drag = useRef(null);
  const vp = useRef(null);

  const active = multi ? (pos - 1 + n) % n : 0;
  const playing = multi && !userPaused && !hover && !focus && !hidden && !dragging;

  const posRef = useRef(pos);
  posRef.current = pos;
  const go = useCallback((p) => {
    if (busy.current || p === posRef.current) return;
    busy.current = !reduced;
    setAnim(true);
    setPos(p);
  }, [reduced]);
  const step = (d) => go(pos + d);

  // after reaching a clone, jump (without animation) to the real slide
  const settle = useCallback(() => {
    busy.current = false;
    const p = posRef.current;
    if (p === 0) { setAnim(false); setPos(n); }
    else if (p === n + 1) { setAnim(false); setPos(1); }
  }, [n]);

  useEffect(() => { // reduced motion has no transition → settle immediately
    if (multi && reduced && (pos === 0 || pos === n + 1)) settle();
    return undefined;
  }, [pos, reduced, multi, n, settle]);

  useEffect(() => { // re-enable animation after an instant jump
    if (anim) return undefined;
    let r2;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setAnim(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [anim]);

  useEffect(() => { // safety net: never stay locked if transitionend is missed
    if (!busy.current) return undefined;
    const t = setTimeout(settle, 900);
    return () => clearTimeout(t);
  }, [pos, settle]);

  useEffect(() => { // autoplay, restarted after every slide change / interaction
    if (!playing) return undefined;
    const t = setTimeout(() => go(pos + 1), DELAY);
    return () => clearTimeout(t);
  }, [playing, pos, go]);

  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  // swipe / drag
  const down = (e) => {
    if (!multi || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag.current = { id: e.pointerId, x: e.clientX, w: vp.current.clientWidth, moved: false };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; setDragging(true); vp.current.setPointerCapture?.(e.pointerId); }
    if (d.moved) setDragX(dx);
  };
  const up = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const dx = e.clientX - d.x;
    setDragging(false); setDragX(0);
    if (d.moved && Math.abs(dx) > Math.min(60, d.w * 0.15)) step(dx < 0 ? 1 : -1);
  };
  const cancel = () => { drag.current = null; setDragging(false); setDragX(0); };
  const key = (e) => {
    if (!multi) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  };
  const mouseOnly = (fn) => (e) => e.pointerType === 'mouse' && fn();
  const seen = useRef(new Set()); // banner ids already requested (current slide and its neighbours load first)
  slides.forEach((b, i) => { if (!multi || Math.abs(i - pos) <= 1) seen.current.add(b.id); });

  return (
    <section className="bb" aria-roledescription="carousel" aria-label="AMRITAVYA promotions"
      onFocus={() => setFocus(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocus(false)}
      onPointerEnter={mouseOnly(() => setHover(true))} onPointerLeave={mouseOnly(() => setHover(false))}>
      <div className="wrap">
        <div className="bb__stage">
          <div className="bb__vp" ref={vp} tabIndex={0} onKeyDown={key} aria-label="Banners. Use left and right arrow keys to navigate."
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}>
            <div className="bb__track" aria-live={playing ? 'off' : 'polite'} onTransitionEnd={(e) => e.target === e.currentTarget && settle()}
              style={{ transform: `translate3d(calc(${-pos * 100}% + ${dragX}px),0,0)`, transition: anim && !dragging && !reduced ? 'transform .7s cubic-bezier(.22,.7,.2,1)' : 'none' }}>
              {slides.map((b, i) => {
                const clone = multi && (i === 0 || i === n + 1);
                const idx = multi ? (i - 1 + n) % n : i;
                return (
                  <div className="bb__slide" key={`${i}-${b.id}`} role="group" aria-roledescription="slide" aria-label={`${idx + 1} of ${n}`} aria-hidden={clone || undefined}>
                    {seen.current.has(b.id) && (
                      <>
                        <img className="bb__bg" src={b.src} alt="" aria-hidden="true" draggable="false" decoding="async" />
                        <img className="bb__img" src={b.src} alt={clone ? '' : b.alt} width={b.width} height={b.height} draggable="false" decoding="async" />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          {multi && (
            <>
              <button className="bb__arrow bb__arrow--prev" onClick={() => step(-1)} aria-label="Previous banner"><ChevronLeft size={22} /></button>
              <button className="bb__arrow bb__arrow--next" onClick={() => step(1)} aria-label="Next banner"><ChevronRight size={22} /></button>
            </>
          )}
        </div>
        {multi && (
          <div className="bb__bar">
            <span />
            <div className="bb__dots" role="group" aria-label="Choose banner">
              {banners.map((b, i) => (
                <button key={b.id} className={'bb__dot' + (i === active ? ' is-on' : '')} onClick={() => go(i + 1)} aria-label={`Show banner ${i + 1} of ${n}`} aria-current={i === active || undefined}><i /></button>
              ))}
            </div>
            <button className="bb__pp" onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? 'Play banner slideshow' : 'Pause banner slideshow'}>
              {userPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
