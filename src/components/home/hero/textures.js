import * as THREE from 'three';

const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function canvasTexture(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// Procedural natural stone (grain + soft veining)
export const stoneTexture = (repeat, seed = 7) => canvasTexture(512, 512, (g, w, h) => {
  const r = rng(seed);
  g.fillStyle = '#d6cdb8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i++) {
    const a = r() * 0.08; g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(90,75,50,${a})`;
    const s = 1 + r() * 5; g.fillRect(r() * w, r() * h, s, s);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    g.strokeStyle = `rgba(125,108,80,${0.07 + r() * 0.12})`; g.lineWidth = 0.6 + r() * 1.8;
    let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 170; y += (r() - 0.5) * 170; g.quadraticCurveTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90, x, y); }
    g.stroke();
  }
}, repeat);

const bez = (t, a, b, c, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };

// Leaf with veins; 'neem' adds serrated edges. Drawn base-up: base at bottom centre, tip at top.
export const leafTexture = (kind = 'leaf', dark = 1) => canvasTexture(256, 512, (g, w, h) => {
  g.translate(w / 2, h * 0.97);
  const L = h * 0.94, W = w * 0.5;
  const side = (s) => [[0, 0], [s * W, -L * 0.25], [s * W * 0.92, -L * 0.7], [0, -L]];
  const path = () => { g.beginPath(); g.moveTo(0, 0); let p = side(1); g.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]); p = side(-1); g.bezierCurveTo(p[2][0], p[2][1], p[1][0], p[1][1], 0, 0); };
  const grad = g.createLinearGradient(0, 0, 0, -L);
  grad.addColorStop(0, `rgb(${34 * dark},${78 * dark},${36 * dark})`); grad.addColorStop(0.6, `rgb(${70 * dark},${118 * dark},${52 * dark})`); grad.addColorStop(1, `rgb(${120 * dark},${160 * dark},${84 * dark})`);
  g.fillStyle = grad; path(); g.fill();
  if (kind === 'neem') { // teeth along both edges
    g.fillStyle = grad;
    [1, -1].forEach((s) => { const p = side(s); for (let i = 1; i < 14; i++) { const t = i / 14, x = bez(t, p[0][0], p[1][0], p[2][0], p[3][0]), y = bez(t, p[0][1], p[1][1], p[2][1], p[3][1]); g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x + s * 11, y - 5); g.lineTo(x, y - 12); g.fill(); } });
  }
  g.strokeStyle = 'rgba(230,240,200,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.97); g.stroke();
  g.lineWidth = 1.3; g.strokeStyle = 'rgba(230,240,200,.28)';
  for (let i = 1; i < 10; i++) { const y = -L * (i / 11); [1, -1].forEach((s) => { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * W * 0.4, y - 20, s * W * (0.82 - i * 0.05), y - 52); g.stroke(); }); }
});

export const petalTexture = () => canvasTexture(256, 256, (g, w, h) => {
  const grad = g.createRadialGradient(w / 2, h * 0.8, 8, w / 2, h * 0.5, h * 0.6);
  grad.addColorStop(0, '#f08aa4'); grad.addColorStop(0.7, '#c8365c'); grad.addColorStop(1, '#a31f45');
  g.fillStyle = grad; g.beginPath(); g.moveTo(w * 0.5, h * 0.96);
  g.bezierCurveTo(w * 0.02, h * 0.7, w * 0.0, h * 0.18, w * 0.5, h * 0.06);
  g.bezierCurveTo(w * 1.0, h * 0.18, w * 0.98, h * 0.7, w * 0.5, h * 0.96); g.fill();
  g.strokeStyle = 'rgba(255,220,230,.25)'; g.lineWidth = 1.5;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(w * 0.5, h * 0.92); g.quadraticCurveTo(w * (0.5 + i * 0.1), h * 0.5, w * (0.5 + i * 0.13), h * 0.14); g.stroke(); }
});

export const spriteTexture = (type = 'dust') => canvasTexture(64, 64, (g, w) => {
  if (type === 'drop') {
    g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(32, 32, 22, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.5; g.beginPath(); g.arc(32, 32, 22, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(24, 23, 6, 4, -0.6, 0, 7); g.fill();
  } else {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  }
});

export const shadowTexture = () => canvasTexture(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(0.55, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

export const rayTexture = () => canvasTexture(64, 256, (g, w, h) => {
  const x = g.createLinearGradient(0, 0, w, 0); x.addColorStop(0, 'rgba(255,255,255,0)'); x.addColorStop(0.5, 'rgba(255,255,255,1)'); x.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = x; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  const y = g.createLinearGradient(0, 0, 0, h); y.addColorStop(0, 'rgba(0,0,0,1)'); y.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = y; g.fillRect(0, 0, w, h);
});

// Mirror image of a product, fading out downward – used for the polished-stone reflection.
export const reflectionTexture = (img) => {
  const w = 256, h = Math.round((256 * img.height) / img.width);
  return canvasTexture(w, h, (g) => {
    g.translate(0, h); g.scale(1, -1); g.drawImage(img, 0, 0, w, h); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(0.55, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
};
