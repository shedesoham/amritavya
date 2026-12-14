import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { leafTexture, petalTexture, rayTexture, reflectionTexture, shadowTexture, spriteTexture, stoneTexture } from './textures.js';
//import { asset } from '../../../utils/format.js';

const asset = (path) => import.meta.env.BASE_URL + path;

const ITEMS = [
  { k: 'rose-powder', x: -2.35, z: 0.12, ry: 0.26, h: 2.35 },
  { k: 'neem-leaf-powder', x: -0.78, z: -0.3, ry: 0.1, h: 2.45 },
  { k: 'multani-mitti', x: 0.98, z: -0.3, ry: -0.1, h: 2.4 },
  { k: 'rose-water', x: 2.5, z: 0.16, ry: -0.26, h: 2.3 }
];
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const STENCIL_WRITE = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp };
const STENCIL_TEST = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp };

/* ---------- Podium (natural stone) ---------- */
function Podium({ shadow }) {
  const side = useMemo(() => stoneTexture([4, 1], 11), []);
  const top = useMemo(() => stoneTexture([1.2, 1.2], 5), []);
  return (
    <group>
      <mesh position={[0, -0.5, 0]}><cylinderGeometry args={[3.45, 3.6, 1, 72, 1, true]} /><meshStandardMaterial map={side} bumpMap={side} bumpScale={1.5} roughness={0.62} color="#bdb39d" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -1.12, 0]}><cylinderGeometry args={[3.95, 4.05, 0.26, 72]} /><meshStandardMaterial map={side} roughness={0.7} color="#8f8772" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} renderOrder={1}>
        <circleGeometry args={[3.45, 72]} /><meshStandardMaterial map={top} bumpMap={top} bumpScale={0.6} roughness={0.24} metalness={0.06} color="#d2c9b3" {...STENCIL_WRITE} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}><torusGeometry args={[3.47, 0.022, 8, 120]} /><meshStandardMaterial color="#C7A13B" metalness={0.7} roughness={0.35} emissive="#3a2c06" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.26, 0]}><planeGeometry args={[11, 5]} /><meshBasicMaterial map={shadow} transparent opacity={0.55} depthWrite={false} /></mesh>
    </group>
  );
}

/* ---------- Product: real cut-out label texture on a gently bulged pack ---------- */
function Product({ item, tex, shadow, S, i, rig, reduced }) {
  const img = tex.image, w = item.h * (img.width / img.height), h = item.h;
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), -50), []);
  const refl = useMemo(() => reflectionTexture(img), [img]);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 24, 1), p = g.attributes.position, bulge = item.k === 'rose-water' ? 0.06 : 0.1;
    for (let n = 0; n < p.count; n++) { const x = p.getX(n) / (w / 2); p.setZ(n, bulge * (1 - x * x)); }
    g.computeVertexNormals(); return g;
  }, [w, h, item.k]);
  const grp = useRef();
  const reflMat = useRef();
  useFrame(() => {
    const r = ease(S.r[i]);
    plane.constant = rig.current.position.y + h * 1.08 * r + (r > 0.999 ? 6 : 0);
    grp.current.position.y = (1 - r) * -0.3; grp.current.scale.setScalar(0.95 + 0.05 * r);
    if (reflMat.current) reflMat.current.opacity = r * 0.9;
  });
  const clip = [plane];
  return (
    <group ref={grp} position={[item.x, 0, item.z]} rotation={[0, item.ry, 0]}>
      <mesh geometry={geo} position={[0, h / 2, 0]} renderOrder={3}>
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.34} roughness={0.5} metalness={0.06} alphaTest={0.5} side={THREE.DoubleSide} clippingPlanes={clip} />
      </mesh>
      {[1, 2, 3].map((n) => (
        <mesh key={n} geometry={geo} position={[0, h / 2, -0.017 * n]} renderOrder={3}>
          <meshStandardMaterial map={tex} color="#4d3e12" roughness={0.7} alphaTest={0.5} side={THREE.DoubleSide} clippingPlanes={clip} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.03]} renderOrder={2}>
        <planeGeometry args={[w * 1.5, w * 0.62]} /><meshBasicMaterial map={shadow} transparent opacity={0.75} depthWrite={false} />
      </mesh>
      <mesh position={[0, -h / 2, 0.02]} renderOrder={2}>
        <planeGeometry args={[w, h]} /><meshBasicMaterial ref={reflMat} map={refl} transparent opacity={0} depthTest={false} depthWrite={false} {...STENCIL_TEST} />
      </mesh>
    </group>
  );
}

/* ---------- Floating botanicals: petals, neem leaves, powder dust, dew ---------- */
function Instanced({ tex, count, size, S, reduced, seed, speed, kind }) {
  const mesh = useRef();
  const d = useMemo(() => { const r = rnd(seed); return Array.from({ length: count }, () => ({ x: (r() - 0.5) * 9, y: r() * 6.5, z: (r() - 0.5) * 6 + 0.5, p: r() * 6.28, s: 0.7 + r() * 0.6, f: 0.5 + r(), rx: r() * 3, rz: r() * 3 })); }, [count, seed]);
  const o = useMemo(() => new THREE.Object3D(), []);
  const t = useRef(0);
  const place = () => {
    d.forEach((q, i) => {
      const fall = (((q.y - t.current * speed * q.f) % 6.5) + 6.5) % 6.5 - 0.8;
      const pull = 1 - 0.3 * S.essence;
      o.position.set(q.x * pull + Math.sin(t.current * 0.5 * q.f + q.p) * 0.55, fall, q.z + Math.cos(t.current * 0.4 + q.p) * 0.4);
      o.rotation.set(q.rx + t.current * 0.7 * q.f, t.current * 0.5 + q.p, q.rz + Math.sin(t.current + q.p) * 0.6);
      o.scale.setScalar(size * q.s * ease(S.awaken));
      o.updateMatrix(); mesh.current.setMatrixAt(i, o.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  };
  useFrame((_, dt) => { if (!reduced) t.current += Math.min(dt, 0.05); place(); });
  return (
    <instancedMesh ref={mesh} args={[null, null, count]} frustumCulled={false}>
      <planeGeometry args={kind === 'leaf' ? [0.5, 1, 1, 1] : [0.5, 0.62, 1, 1]} />
      <meshStandardMaterial map={tex} alphaTest={0.4} side={THREE.DoubleSide} roughness={0.55} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.25} />
    </instancedMesh>
  );
}

function Particles({ count, S, reduced, type, size, seed }) {
  const ref = useRef(), mat = useRef();
  const sprite = useMemo(() => spriteTexture(type), [type]);
  const { base, arr, col } = useMemo(() => {
    const r = rnd(seed), base = [], arr = new Float32Array(count * 3), col = new Float32Array(count * 3);
    const palette = type === 'drop' ? [[1, 1, 1]] : [[0.95, 0.86, 0.6], [0.95, 0.86, 0.6], [0.55, 0.72, 0.4], [0.93, 0.5, 0.62]];
    for (let i = 0; i < count; i++) { base.push({ x: (r() - 0.5) * 9, y: r() * 6, z: (r() - 0.5) * 6 + 0.5, p: r() * 6.28, f: 0.5 + r() }); const c = palette[i % palette.length]; col.set(c, i * 3); }
    return { base, arr, col };
  }, [count, seed, type]);
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!reduced) t.current += Math.min(dt, 0.05);
    const dir = type === 'drop' ? -1 : 1, pull = 1 - 0.35 * S.essence;
    base.forEach((b, i) => {
      arr[i * 3] = b.x * pull + Math.sin(t.current * 0.3 * b.f + b.p) * 0.5;
      arr[i * 3 + 1] = ((((b.y + dir * t.current * (type === 'drop' ? 0.22 : 0.09) * b.f) % 6) + 6) % 6) - 0.7;
      arr[i * 3 + 2] = b.z + Math.cos(t.current * 0.25 + b.p) * 0.4;
    });
    ref.current.geometry.attributes.position.needsUpdate = true;
    mat.current.opacity = (type === 'drop' ? 0.9 : 0.85) * ease(S.awaken);
  });
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} /><bufferAttribute attach="attributes-color" args={[col, 3]} /></bufferGeometry>
      <pointsMaterial ref={mat} map={sprite} size={size} vertexColors transparent depthWrite={false} blending={type === 'drop' ? THREE.NormalBlending : THREE.AdditiveBlending} />
    </points>
  );
}

function Foliage({ S, reduced }) {
  const leaf = useMemo(() => leafTexture('leaf', 0.8), []);
  const dark = useMemo(() => leafTexture('leaf', 0.45), []);
  const items = [
    { x: -4.2, y: 3.0, z: 3.4, r: 0.9, s: 3.2, t: leaf }, { x: 4.4, y: -0.1, z: 3.6, r: -2.2, s: 3.0, t: leaf },
    { x: -4.9, y: -0.2, z: -3, r: 0.6, s: 4.2, t: dark }, { x: 4.9, y: 3.6, z: -3.2, r: -0.8, s: 4.0, t: dark }, { x: 0.6, y: 5.0, z: -3.6, r: 3.5, s: 3.4, t: dark }
  ];
  const refs = useRef([]);
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!reduced) t.current += Math.min(dt, 0.05);
    refs.current.forEach((m, i) => { if (!m) return; m.rotation.z = items[i].r + Math.sin(t.current * 0.3 + i) * 0.05; m.material.opacity = 0.92 * ease(S.awaken); });
  });
  return items.map((it, i) => (
    <mesh key={i} ref={(m) => (refs.current[i] = m)} position={[it.x, it.y, it.z]} rotation={[0, 0, it.r]} scale={it.s}>
      <planeGeometry args={[0.8, 1.6]} /><meshStandardMaterial map={it.t} transparent alphaTest={0.05} side={THREE.DoubleSide} roughness={0.7} depthWrite={false} opacity={0} />
    </mesh>
  ));
}

/* ---------- Light: warm key, golden shafts, moving highlight ---------- */
function Light({ S, reduced }) {
  const key = useRef(), rim = useRef(), amb = useRef(), sweep = useRef(), glow = useRef(), shafts = useRef([]);
  const ray = useMemo(() => rayTexture(), []);
  const sprite = useMemo(() => spriteTexture('dust'), []);
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!reduced) t.current += Math.min(dt, 0.05);
    const L = ease(S.light);
    key.current.intensity = 0.35 + 1.35 * L; rim.current.intensity = 0.3 + 0.7 * L; amb.current.intensity = 0.4 + 0.1 * L;
    sweep.current.position.set(Math.sin(t.current * 0.35) * 4.2, 3, 3.5); sweep.current.intensity = 14 * ease(S.podium);
    glow.current.material.opacity = 0.42 * L;
    shafts.current.forEach((m, i) => m && (m.material.opacity = (0.1 + 0.03 * Math.sin(t.current * 0.4 + i)) * L));
  });
  return (
    <>
      <ambientLight ref={amb} color="#fff1d6" />
      <directionalLight ref={key} color="#ffd98a" position={[5, 7, 6]} />
      <directionalLight ref={rim} color="#a8d28e" position={[-6, 4, -4]} />
      <pointLight ref={sweep} color="#ffe2a0" distance={14} decay={2} />
      <mesh ref={glow} position={[4, 4.6, -3]}><planeGeometry args={[9, 9]} /><meshBasicMaterial map={sprite} color="#f3d37a" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => (shafts.current[i] = m)} position={[2.4 + i * 1.5, 2.5, -2.2]} rotation={[0, 0, 0.5 + i * 0.07]}>
          <planeGeometry args={[1.3 + i * 0.4, 11]} /><meshBasicMaterial map={ray} color="#f5dc9a" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </>
  );
}

function CameraRig({ S, reduced, S0 }) {
  const { camera, size, pointer } = useThree();
  const m = useRef({ x: 0, y: 0 });
  useFrame(() => {
    const d = ease(S.dolly), a = size.width / size.height;
    const dist = 7.0 / (2 * Math.tan((camera.fov * Math.PI) / 360) * a);
    if (!reduced) { m.current.x = lerp(m.current.x, pointer.x * 0.55, 0.05); m.current.y = lerp(m.current.y, pointer.y * 0.25, 0.05); }
    camera.position.set(m.current.x + lerp(-0.8, 0, d), lerp(3.6, 1.95, d) + m.current.y, dist * lerp(1.22, 1, d));
    camera.lookAt(0, lerp(0.8, 1.05, d), 0);
  });
  return null;
}

function Scene({ S, reduced, mobile, onReady }) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const tex = useLoader(THREE.TextureLoader, ITEMS.map((i) => asset(`images/hero/${i.k}-cutout.webp`)));
  const shadow = useMemo(() => shadowTexture(), []);
  const petal = useMemo(() => petalTexture(), []);
  const neem = useMemo(() => leafTexture('neem', 1), []);
  const rig = useRef();
  const frames = useRef(0);
  useEffect(() => { gl.localClippingEnabled = true; tex.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }); return undefined; }, [gl, tex]);
  useEffect(() => { // demand-mode: render a few frames while textures upload
    if (!reduced) return undefined;
    const ids = [0, 80, 200, 500, 1000].map((ms) => setTimeout(invalidate, ms));
    return () => ids.forEach(clearTimeout);
  }, [reduced, invalidate]);
  useFrame(() => {
    const e = ease(S.podium);
    rig.current.position.y = -1.7 * (1 - e); rig.current.visible = S.podium > 0.001;
    if (++frames.current === 3) onReady?.();
  });
  return (
    <>
      <CameraRig S={S} reduced={reduced} />
      <Light S={S} reduced={reduced} />
      <Foliage S={S} reduced={reduced} />
      <group ref={rig}>
        <Podium shadow={shadow} />
        {ITEMS.map((it, i) => <Product key={it.k} item={it} tex={tex[i]} shadow={shadow} S={S} i={i} rig={rig} reduced={reduced} />)}
      </group>
      <Instanced kind="petal" tex={petal} count={mobile ? 9 : 16} size={0.55} S={S} reduced={reduced} seed={11} speed={0.14} />
      <Instanced kind="leaf" tex={neem} count={mobile ? 7 : 13} size={0.7} S={S} reduced={reduced} seed={29} speed={0.1} />
      <Particles type="dust" count={mobile ? 70 : 150} size={0.07} S={S} reduced={reduced} seed={5} />
      <Particles type="drop" count={mobile ? 8 : 16} size={0.16} S={S} reduced={reduced} seed={17} />
    </>
  );
}

const FINAL = { awaken: 1, essence: 0, light: 1, podium: 1, dolly: 1, r: [1, 1, 1, 1] };
const START = { awaken: 0, essence: 0, light: 0, podium: 0, dolly: 0, r: [0, 0, 0, 0] };

const HeroStage = forwardRef(function HeroStage({ reduced, active, mobile, onReady }, ref) {
  const S = useRef(null);
  if (!S.current) S.current = { ...(reduced ? FINAL : START), r: [...(reduced ? FINAL.r : START.r)] };
  const tl = useRef(null);
  const ready = useRef(false);

  useEffect(() => {
    const s = S.current;
    const ctx = gsap.context(() => {
      const t = gsap.timeline({ paused: true });
      t.set(s, { awaken: 0, essence: 0, light: 0, podium: 0, dolly: 0 }, 0).set(s.r, { 0: 0, 1: 0, 2: 0, 3: 0 }, 0)
        .to(s, { awaken: 1, duration: 2.8, ease: 'power2.out' }, 0)        // Scene 1 – nature awakens
        .to(s, { light: 1, duration: 3.2, ease: 'power1.inOut' }, 0.2)
        .to(s, { dolly: 0.5, duration: 6, ease: 'power1.inOut' }, 0)
        .to(s, { essence: 1, duration: 3, ease: 'sine.inOut' }, 3)         // Scene 2 – essence of herbs
        .to(s, { podium: 1, duration: 1.7, ease: 'power3.out' }, 5.6)      // Scene 3 – podium + product reveal
        .to(s.r, { 0: 1, duration: 1.5, ease: 'power2.out' }, 6.4)
        .to(s.r, { 1: 1, duration: 1.5, ease: 'power2.out' }, 6.75)
        .to(s.r, { 2: 1, duration: 1.5, ease: 'power2.out' }, 7.1)
        .to(s.r, { 3: 1, duration: 1.5, ease: 'power2.out' }, 7.45)
        .to(s, { essence: 0, duration: 2.5, ease: 'sine.inOut' }, 7)
        .to(s, { dolly: 1, duration: 3.2, ease: 'power2.inOut' }, 8.6);    // Scene 4 – final composition
      tl.current = t;
    });
    return () => { ctx.revert(); tl.current = null; };
  }, []);

  const start = () => {
    const t = tl.current, s = S.current;
    if (!t) return;
    if (reduced) { Object.assign(s, { ...FINAL }); s.r = [1, 1, 1, 1]; t.pause(); } else { t.play(); t.paused(!active); }
  };
  useEffect(() => { if (ready.current) { if (reduced) start(); else tl.current?.paused(!active); } }); // follow pause / visibility
  useImperativeHandle(ref, () => ({ replay: () => tl.current?.restart() }));

  const dpr = mobile ? [1, 1.5] : [1, 1.8];
  return (
    <Canvas flat dpr={dpr} frameloop={reduced ? 'demand' : active ? 'always' : 'never'} camera={{ fov: 32, position: [0, 1.6, 12], near: 0.1, far: 60 }}
      gl={{ antialias: !mobile, alpha: true, stencil: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); gl.localClippingEnabled = true; }} style={{ touchAction: 'pan-y' }}>
      <Scene S={S.current} reduced={reduced} mobile={mobile} onReady={() => { ready.current = true; start(); onReady?.(); }} />
    </Canvas>
  );
});
export default HeroStage;
