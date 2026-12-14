import gsap from 'gsap';

/**
 * 12-second "From Nature to Beauty" sequence.
 *  Scene 1 (0–3s)  leaves, sunlight, dew drops
 *  Scene 2 (3–6s)  floating herbs + gold particles converge to centre
 *  Scene 3 (6–9s)  botanicals transform into products (masked reveal)
 *  Scene 4 (9–12s) products settle, logo + Hindi tagline appear
 * Leaves/rays use plain state objects rendered on the GSAP ticker so SVG pivots are exact.
 */
export function createHeroAnimation(root, { reduced = false, onProgress } = {}) {
  const $ = (s) => gsap.utils.toArray(root.querySelectorAll(s));
  const leaves = $('.leaf').map((el) => {
    const d = el.dataset;
    return { el, hx: +d.x, hy: +d.y, hr: +d.r, hs: +d.s, x: +d.x, y: +d.y, r: +d.r, s: 0, o: 0 };
  });
  const rayEl = root.querySelector('.rays');
  const ray = { rot: 0 };
  const parts = $('.part');
  const prods = $('.prod');
  const [sun, glow, ped, shine] = ['.sun', '.glow', '.ped', '.shine'].map((s) => root.querySelector(s));
  const brand = root.querySelector('.hero__brand');
  const tagline = root.querySelector('.hero__tagline');
  const stems = $('.stem');
  const drops = $('.drop');
  const rv = $('.rv');
  const fg = $('.fg');
  const scene = root.querySelector('.scene');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  gsap.set(scene, { transformPerspective: 1100, transformOrigin: '50% 62%' });
  let ambient = [];
  let userPaused = false;
  let visible = true;

  const render = () => {
    for (const l of leaves) {
      l.el.setAttribute('transform', `translate(${l.x} ${l.y}) rotate(${l.r}) scale(${Math.max(l.s, 0.0001)})`);
      l.el.setAttribute('opacity', l.o);
    }
    rayEl.setAttribute('transform', `rotate(${ray.rot} 600 170)`);
  };
  gsap.ticker.add(render);

  const stopAmbient = () => { ambient.forEach((t) => t.kill()); ambient = []; };
  const sync = () => {
    const p = userPaused || !visible;
    tl.paused(p);
    ambient.forEach((t) => t.paused(p));
  };
  const startAmbient = () => {
    if (reduced) return;
    stopAmbient();
    ambient.push(
      gsap.to(parts, { y: '-=14', duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.15, from: 'random' } }),
      gsap.to(glow, { opacity: 0.65, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to(ray, { rot: 360, duration: 240, ease: 'none', repeat: -1 }),
      gsap.to(prods, { y: -6, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.5 }),
      gsap.to(fg, { y: 12, duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.8 })
    );
    if (!fine) ambient.push(gsap.to(scene, { rotationY: 4, rotationX: -2, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    sync();
  };

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' }, onUpdate: () => onProgress?.(tl.progress()), onComplete: startAmbient });
  // initial state (re-applied on restart)
  tl.set(leaves, { x: (i, t) => t.hx, y: (i, t) => t.hy, r: (i, t) => t.hr, s: 0, o: 0 }, 0)
    .set(parts, { x: 0, y: 0, opacity: 0 }, 0)
    .set(prods, { y: 0 }, 0)
    .set(rv, { attr: { y: 640, height: 0 } }, 0)
    .set(ray, { rot: 0 }, 0)
    .set(fg, { opacity: 0, y: 0 }, 0)
    .set([brand, tagline], { opacity: 0 }, 0);

  // Scene 1 – birth of nature
  tl.fromTo(sun, { opacity: 0, attr: { r: 110 } }, { opacity: 1, attr: { r: 200 }, duration: 3 }, 0)
    .fromTo(rayEl, { opacity: 0 }, { opacity: 0.6, duration: 2.2 }, 0.4)
    .fromTo(stems, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, stagger: 0.3, ease: 'power1.inOut' }, 0.2)
    .to(leaves, { s: (i, t) => t.hs, o: 1, duration: 1.1, ease: 'back.out(1.6)', stagger: 0.2 }, 0.5)
    .fromTo(drops, { y: -125, opacity: 0 }, { y: -30, opacity: 0.9, duration: 1.3, ease: 'power1.in', stagger: 0.25 }, 1.3)
    .to(drops, { opacity: 0, duration: 0.3, stagger: 0.25 }, 2.6);

  // Scene 2 – goodness of herbs
  tl.to(parts, { opacity: 0.9, duration: 1, stagger: 0.05 }, 2.6)
    .to(parts, { y: -40, x: (i) => (i % 2 ? 18 : -18), duration: 3, ease: 'sine.inOut', stagger: 0.03 }, 3)
    .to(leaves, { y: (i, t) => t.hy - 18, r: (i, t) => t.hr + (i % 2 ? 5 : -5), duration: 1.4, ease: 'sine.inOut' }, 3)
    .to(leaves, { x: 400, y: 540, r: (i, t) => t.hr * 0.2, s: (i, t) => t.hs * 0.45, duration: 1.6, ease: 'power3.inOut', stagger: 0.06 }, 4.4)
    .to(parts, { x: (i, t) => 400 - +t.getAttribute('cx'), y: (i, t) => 500 - +t.getAttribute('cy'), duration: 1.4, ease: 'power2.in', stagger: 0.03 }, 4.6)
    .to(parts, { opacity: 0, duration: 0.5 }, 6.0);

  // Scene 3 – transformation
  tl.to(leaves, { s: 0, o: 0, duration: 0.8, ease: 'power2.in' }, 5.9)
    .fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 1.6 }, 6)
    .fromTo(ped, { attr: { rx: 0 } }, { attr: { rx: 190 }, duration: 1.2 }, 6.3)
    .to(rv, { attr: { y: 300, height: 340 }, duration: 1.3, ease: 'power3.out', stagger: 0.4 }, 6.4)
    .fromTo(prods, { y: 24 }, { y: 0, duration: 1.3, stagger: 0.4 }, 6.4)
    .fromTo(shine, { x: -260, opacity: 0 }, { x: 380, opacity: 1, duration: 1.4, ease: 'power1.inOut' }, 8)
    .to(shine, { opacity: 0, duration: 0.3 }, 9.2);

  // Scene 4 – brand reveal
  tl.to(parts, {
      opacity: 0.85, duration: 1.2, stagger: 0.04,
      x: (i, t) => 400 + Math.cos((i / parts.length) * Math.PI * 2) * (240 + (i % 3) * 30) - +t.getAttribute('cx'),
      y: (i, t) => 470 + Math.sin((i / parts.length) * Math.PI * 2) * (210 + (i % 3) * 25) - +t.getAttribute('cy')
    }, 9)
    .to(fg, { opacity: 0.9, duration: 1.8, stagger: 0.3 }, 7.5)
    .to(stems, { opacity: 0.35, duration: 1.5 }, 9)
    .to(sun, { opacity: 0.55, duration: 1.5 }, 9)
    .fromTo(brand, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2 }, 9.2)
    .fromTo(tagline, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 1.1 }, 10.3)
    .to({}, { duration: 0.01 }, 11.99);

  // Mouse parallax (desktop / fine pointer only)
  const stage = root.querySelector('.hero__stage');
  let offParallax = () => {};
  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const layers = $('.plx').map((el) => ({ d: +el.dataset.depth, qx: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), qy: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }) }));
    const rY = gsap.quickTo(scene, 'rotationY', { duration: 1, ease: 'power3' }), rX = gsap.quickTo(scene, 'rotationX', { duration: 1, ease: 'power3' });
    const move = (e) => {
      const b = stage.getBoundingClientRect();
      const nx = (e.clientX - b.left) / b.width - 0.5, ny = (e.clientY - b.top) / b.height - 0.5;
      layers.forEach((l) => { l.qx(-nx * l.d * 2); l.qy(-ny * l.d * 2); });
      rY(nx * 12); rX(-ny * 8);
    };
    const leave = () => { layers.forEach((l) => { l.qx(0); l.qy(0); }); rY(0); rX(0); };
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', leave);
    offParallax = () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); };
  }

  if (reduced) { tl.progress(1, true); render(); onProgress?.(1); }

  return {
    play: () => { if (!reduced) tl.play(0); },
    replay: () => { stopAmbient(); userPaused = false; tl.restart(); sync(); },
    setPaused: (p) => { userPaused = p; sync(); },
    setVisible: (v) => { visible = v; sync(); },
    destroy: () => { gsap.set(scene, { clearProps: 'all' }); gsap.ticker.remove(render); stopAmbient(); offParallax(); tl.kill(); }
  };
}
