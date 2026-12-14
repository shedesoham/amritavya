// Pseudo-3D hero scene: shaded cylindrical packaging, floor reflection, contact shadows,
// depth-layered botanicals (sharp mid-ground, soft foreground). GSAP hooks: see animations/heroTimeline.js
const LEAVES = [
  [130, 700, -28, 1.15], [150, 690, -8, 1.3], [110, 722, -50, 0.9], [220, 330, 35, 0.7], [60, 520, -70, 0.6],
  [690, 720, 28, 1.15], [670, 705, 8, 1.3], [710, 725, 52, 0.9], [610, 320, -32, 0.7], [740, 520, 70, 0.6]
];
const DROP_ON = [0, 1, 5, 6];
const N = typeof window !== 'undefined' && window.innerWidth < 640 ? 14 : 22;
const PARTS = Array.from({ length: N }, (_, i) => ({ cx: 80 + ((i * 137) % 640), cy: 140 + ((i * 263) % 520), r: 2 + (i % 3) }));
const RAYS = Array.from({ length: 10 }, (_, i) => {
  const a = (i * 36 * Math.PI) / 180;
  return { x1: 600 + Math.cos(a) * 215, y1: 170 + Math.sin(a) * 215, x2: 600 + Math.cos(a) * 258, y2: 170 + Math.sin(a) * 258 };
});
const LEAF = 'M0 0C34-30 46-96 0-150C-46-96-34-30 0 0Z';
const Mark = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 14C-9 7-9-5 0-13c9 8 9 20 0 27z" fill="url(#goldG)" /><path d="M0 12V-8" stroke="#FAF7EF" strokeWidth="1.2" />
  </g>
);
const Shine = ({ x, y, h }) => <rect x={x} y={y} width="6" height={h} rx="3" fill="#fff" opacity=".38" />;

export default function HeroScene() {
  return (
    <svg className="scene" viewBox="0 0 800 800" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="sunG"><stop offset="0" stopColor="#E9CF7E" stopOpacity=".9" /><stop offset=".55" stopColor="#C7A13B" stopOpacity=".28" /><stop offset="1" stopColor="#C7A13B" stopOpacity="0" /></radialGradient>
        <radialGradient id="glowG"><stop offset="0" stopColor="#F3DE9A" stopOpacity=".55" /><stop offset="1" stopColor="#C7A13B" stopOpacity="0" /></radialGradient>
        <radialGradient id="floorG"><stop offset="0" stopColor="#E9CF7E" stopOpacity=".35" /><stop offset=".6" stopColor="#0A2A0B" stopOpacity=".7" /><stop offset="1" stopColor="#0A2A0B" stopOpacity="0" /></radialGradient>
        <linearGradient id="leafG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#3F5A36" /><stop offset="1" stopColor="#B4C6A0" /></linearGradient>
        <linearGradient id="shineG" x1="0" x2="1"><stop offset="0" stopColor="#E9CF7E" stopOpacity="0" /><stop offset=".5" stopColor="#FFF3C4" stopOpacity=".75" /><stop offset="1" stopColor="#E9CF7E" stopOpacity="0" /></linearGradient>
        <linearGradient id="cylG" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".42" /><stop offset=".16" stopColor="#000" stopOpacity=".04" /><stop offset=".3" stopColor="#fff" stopOpacity=".3" />
          <stop offset=".44" stopColor="#fff" stopOpacity="0" /><stop offset=".78" stopColor="#000" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id="goldG" x1="0" x2="1"><stop offset="0" stopColor="#8A6A1C" /><stop offset=".28" stopColor="#F2DC8E" /><stop offset=".52" stopColor="#C7A13B" /><stop offset=".82" stopColor="#9B7A22" /><stop offset="1" stopColor="#6F5415" /></linearGradient>
        <linearGradient id="fadeG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <mask id="refMask"><rect x="150" y="430" width="500" height="190" fill="url(#fadeG)" /></mask>
        <filter id="soft" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="fgBlur"><feGaussianBlur stdDeviation="3.5" /></filter>
        {[0, 1, 2].map((i) => <clipPath id={`rv${i}`} key={i}><rect className="rv" x="150" y="640" width="500" height="0" /></clipPath>)}
      </defs>

      <g className="plx" data-depth="8">
        <circle className="sun" cx="600" cy="170" r="200" fill="url(#sunG)" opacity="0" />
        <g className="rays" opacity="0" stroke="#C7A13B" strokeWidth="2" strokeLinecap="round">{RAYS.map((r, i) => <line key={i} {...r} />)}</g>
      </g>

      <g className="plx" data-depth="16">
        {['M130 720C150 580 105 450 205 310', 'M690 735C660 580 700 440 612 305'].map((d, i) => (
          <path key={i} className="stem" d={d} pathLength="1" fill="none" stroke="#80956C" strokeWidth="3" strokeLinecap="round" strokeDasharray="1" strokeDashoffset="1" />
        ))}
        {LEAVES.map(([x, y, r, s], i) => (
          <g key={i} className="leaf" data-x={x} data-y={y} data-r={r} data-s={s} opacity="0">
            <path d={LEAF} fill="url(#leafG)" />
            <path d="M0 0C20-40 22-90 0-148C-4-90-6-40 0 0Z" fill="#fff" opacity=".1" />
            <path d="M0 0V-138" stroke="#FAF7EF" strokeOpacity=".35" strokeWidth="1.5" />
            {DROP_ON.includes(i) && <circle className="drop" cx="0" cy="0" r="5" fill="#FFFFFF" opacity="0" />}
          </g>
        ))}
      </g>

      <circle className="glow" cx="400" cy="470" r="290" fill="url(#glowG)" opacity="0" />

      <g className="plx" data-depth="12">
        <g transform="translate(0 -22)">
          <ellipse className="ped" cx="400" cy="626" rx="0" ry="18" fill="url(#floorG)" />
          {/* Jar */}
          <g id="ref0" clipPath="url(#rv0)"><g className="prod">
            <ellipse cx="270" cy="620" rx="64" ry="9" fill="#000" opacity=".55" filter="url(#soft)" />
            <rect x="215" y="455" width="110" height="34" rx="8" fill="url(#goldG)" /><ellipse cx="270" cy="456" rx="52" ry="5" fill="#F6E7AE" opacity=".8" />
            <rect x="220" y="489" width="100" height="131" rx="26" fill="#FAF7EF" /><rect x="220" y="489" width="100" height="131" rx="26" fill="url(#cylG)" />
            <rect x="235" y="525" width="70" height="60" rx="8" fill="#80956C" /><Mark x={270} y={555} /><Shine x={229} y={505} h={90} />
          </g></g>
          {/* Bottle */}
          <g id="ref1" clipPath="url(#rv1)"><g className="prod">
            <ellipse cx="400" cy="620" rx="68" ry="10" fill="#000" opacity=".55" filter="url(#soft)" />
            <rect x="388" y="330" width="24" height="40" fill="url(#goldG)" /><rect x="388" y="322" width="52" height="11" rx="5" fill="url(#goldG)" />
            <rect x="378" y="366" width="44" height="26" rx="4" fill="url(#goldG)" />
            <rect x="350" y="390" width="100" height="230" rx="24" fill="#80956C" /><rect x="350" y="390" width="100" height="230" rx="24" fill="url(#cylG)" />
            <rect x="365" y="450" width="70" height="110" rx="10" fill="#FAF7EF" /><Mark x={400} y={505} s={1.2} /><Shine x={359} y={410} h={150} />
          </g></g>
          {/* Tube */}
          <g id="ref2" clipPath="url(#rv2)"><g className="prod">
            <ellipse cx="530" cy="620" rx="52" ry="8" fill="#000" opacity=".55" filter="url(#soft)" />
            <rect x="510" y="590" width="40" height="30" rx="5" fill="url(#goldG)" />
            <path d="M508 590L492 432Q530 418 568 432L552 590Z" fill="#FAF7EF" /><path d="M508 590L492 432Q530 418 568 432L552 590Z" fill="url(#cylG)" />
            <rect x="490" y="412" width="80" height="16" rx="3" fill="#E4DCC6" /><rect x="490" y="412" width="80" height="16" rx="3" fill="url(#cylG)" />
            <path d="M501 520L559 520L556 556L504 556Z" fill="#123D13" /><Mark x={530} y={538} s={0.8} />
          </g></g>
          {/* floor reflection */}
          <g transform="translate(0 1244) scale(1 -1)" mask="url(#refMask)" opacity=".4">
            <use href="#ref0" /><use href="#ref1" /><use href="#ref2" />
          </g>
          <rect className="shine" x="300" y="300" width="120" height="340" fill="url(#shineG)" opacity="0" transform="skewX(-14)" />
        </g>
      </g>

      <g className="plx" data-depth="26">
        {PARTS.map((p, i) => <circle key={i} className="part" cx={p.cx} cy={p.cy} r={p.r} fill="#E9CF7E" opacity="0" />)}
      </g>

      {/* soft foreground botanicals (depth of field) */}
      <g className="plx" data-depth="44" filter="url(#fgBlur)">
        <g transform="translate(40 800) rotate(-38) scale(2.2)"><g className="fg" opacity="0"><path d={LEAF} fill="#2F4A2C" /><path d="M0 0V-140" stroke="#80956C" strokeOpacity=".5" strokeWidth="2" /></g></g>
        <g transform="translate(790 790) rotate(40) scale(1.9)"><g className="fg" opacity="0"><path d={LEAF} fill="#3A5A34" /><path d="M0 0V-140" stroke="#80956C" strokeOpacity=".5" strokeWidth="2" /></g></g>
      </g>
    </svg>
  );
}
