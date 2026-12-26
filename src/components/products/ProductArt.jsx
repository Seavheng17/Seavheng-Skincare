/**
 * Original packaging illustrations for the demonstration catalogue.
 * Drawn in SVG so they stay sharp, consistent and weightless. Replace with real
 * product photography (same 4:5 ratio) when genuine listings are added.
 */
import { useId } from 'react';
import { BRANDS } from '../../data/taxonomy.js';

// One plain backdrop for every product, so the eye goes to the pack alone.
const BACKDROP = '#ece4d8';

// Where each shape sits (top, bottom), used to centre it in the frame.
const BOUNDS = { tube: [96, 442], pump: [98, 442], bottle: [92, 442], dropper: [108, 442], jar: [254, 442], pouch: [134, 442] };

// Widest the brand name may be on each pack, so long names stay on the label.
const BRAND_WIDTH = { tube: 90, pump: 116, bottle: 72, dropper: 98, jar: 154, pouch: 150 };

const TONES = {
  sage: { body: '#a3ab94', cap: '#6f7862', ink: '#20271f' },
  cream: { body: '#f6f1e6', cap: '#b9a98c', ink: '#303e32' },
  sand: { body: '#dccbac', cap: '#8f7a5a', ink: '#2a2418' },
  mist: { body: '#cbd3ce', cap: '#f4f2ec', ink: '#26332d' },
  forest: { body: '#3b4a3d', cap: '#26312a', ink: '#f4f1e8' },
  clay: { body: '#98655b', cap: '#e8ddd0', ink: '#fbf6ef' },
  amber: { body: '#8c5f36', cap: '#2b2a26', ink: '#fbf4e6' },
};

function wrap(text, max) {
  return text.split(' ').reduce((lines, word) => {
    const last = lines.at(-1);
    if (last && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
    return lines;
  }, []);
}

function Label({ product, y, ink, max = 13, scale = 1 }) {
  const lines = wrap((product.short || product.name.en).replace(/ SPF ?\d+\+?/, ''), max);
  const spf = product.name.en.match(/SPF ?\d+\+?/)?.[0];
  const brand = BRANDS[product.brand].name.toUpperCase();
  const room = BRAND_WIDTH[product.art.shape] || BRAND_WIDTH.jar;
  const fit = brand.length * 8.4 > room ? { textLength: room, lengthAdjust: 'spacingAndGlyphs' } : {};
  return (
    <g fill={ink} textAnchor="middle" transform={`translate(200 ${y}) scale(${scale})`}>
      <text y="0" fontSize="9" fontWeight="700" letterSpacing="2.4" style={{ fontFamily: 'var(--font-sans)' }} {...fit}>
        {brand}
      </text>
      <line x1="-14" x2="14" y1="11" y2="11" stroke={ink} strokeOpacity="0.5" />
      {lines.map((line, i) => (
        <text key={line} y={34 + i * 19} fontSize="15.5" style={{ fontFamily: "'Gilda Display', Georgia, serif" }}>
          {line}
        </text>
      ))}
      <text y={34 + lines.length * 19 + 8} fontSize="8.5" letterSpacing="1.4" opacity="0.85" style={{ fontFamily: 'var(--font-sans)' }}>
        {[spf, product.size && `${product.size} ${(product.unit || 'ml').toUpperCase()}`].filter(Boolean).join('  ·  ')}
      </text>
    </g>
  );
}

function Package({ product, tone, shade }) {
  const { body, cap, ink } = tone;
  const lit = (d, fill) => (
    <>
      <path d={d} fill={fill} />
      <path d={d} fill={shade} stroke="#21231f" strokeOpacity="0.14" strokeWidth="0.8" />
    </>
  );
  switch (product.art.shape) {
    case 'tube':
      return (
        <>
          {lit('M142 96 H258 L250 388 Q250 394 244 394 H156 Q150 394 150 388 Z', body)}
          <path d="M142 96 H258 L257.6 112 H142.4 Z" fill="#000" opacity="0.08" />
          {lit('M154 394 H246 V436 Q246 442 240 442 H160 Q154 442 154 436 Z', cap)}
          <Label product={product} y={190} ink={ink} max={12} />
        </>
      );
    case 'pump':
      return (
        <>
          {lit('M188 120 H212 V180 H188 Z', cap)}
          {lit('M166 98 H216 Q222 98 222 104 V122 H178 V112 H166 Z', cap)}
          {lit('M174 162 H226 V190 H174 Z', cap)}
          {lit('M134 214 Q134 190 160 190 H240 Q266 190 266 214 V430 Q266 442 254 442 H146 Q134 442 134 430 Z', body)}
          <Label product={product} y={258} ink={ink} />
        </>
      );
    case 'bottle':
      return (
        <>
          {lit('M172 92 H228 Q232 92 232 96 V142 H168 V96 Q168 92 172 92 Z', cap)}
          {lit('M168 142 H232 Q232 156 251 168 V434 Q251 442 243 442 H157 Q149 442 149 434 V168 Q168 156 168 142 Z', body)}
          <Label product={product} y={226} ink={ink} max={10} />
        </>
      );
    case 'dropper':
      return (
        <>
          {lit('M184 132 Q184 108 200 108 Q216 108 216 132 V178 H184 Z', cap)}
          {lit('M170 178 H230 V222 H170 Z', cap)}
          {lit('M170 222 H230 Q230 232 256 246 V430 Q256 442 244 442 H156 Q144 442 144 430 V246 Q170 232 170 222 Z', body)}
          <Label product={product} y={278} ink={ink} max={12} scale={0.92} />
        </>
      );
    case 'pouch':
      return (
        <>
          {lit('M108 134 H292 V434 Q292 442 284 442 H116 Q108 442 108 434 Z', body)}
          <path d="M108 160 H292" stroke="#21231f" strokeOpacity="0.2" strokeDasharray="3 4" />
          <Label product={product} y={260} ink={ink} max={14} />
        </>
      );
    default: // jar
      return (
        <>
          {lit('M112 262 Q112 254 120 254 H280 Q288 254 288 262 V300 H112 Z', cap)}
          {lit('M116 300 H284 V414 Q284 442 256 442 H144 Q116 442 116 414 Z', body)}
          <Label product={product} y={330} ink={ink} max={18} scale={0.95} />
        </>
      );
  }
}

// Real photos: save a file named after the product id (for example
// cosrx-aloe-sun.jpg) in src/assets/products/ and it replaces the drawing.
const byName = (files) => Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]));
const PHOTOS = byName(import.meta.glob('../../assets/products/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' }));
// 640 px copies for cards and phones, made by `npm run photos`. A photo without one simply loads in full size.
const SMALL = byName(import.meta.glob('../../assets/products/small/*.jpg', { eager: true, query: '?url', import: 'default' }));

/** A photo uploaded in the dashboard wins over the file. */
const photoOf = (product) => product.photo || PHOTOS[product.id];

export const hasPhoto = (product) => Boolean(photoOf(product));

/** `sizes` is how wide the photo shows, so the browser can pick the small or the full file. `priority` loads it at once. */
export default function ProductArt({ product, alt, className = '', sizes = '(min-width: 1024px) 310px, 46vw', priority = false }) {
  const id = useId().replace(/:/g, '');
  const tone = TONES[product.art.tone];
  const label = alt ?? `${product.name.en} — ${BRANDS[product.brand].name}`;
  if (hasPhoto(product)) {
    const small = !product.photo && SMALL[product.id];
    return <img src={photoOf(product)} srcSet={small ? `${small} 640w, ${photoOf(product)} 1280w` : undefined} sizes={small ? sizes : undefined} alt={label} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" className={`block h-full w-full bg-olive object-contain ${className}`} />;
  }
  // Every tall pack fills 80% of the frame, matching the photos. Jars are wide, so they are kept smaller to look balanced.
  const [top, bottom] = BOUNDS[product.art.shape] || BOUNDS.jar;
  const scale = product.art.shape === 'jar' ? 1.4 : product.art.shape === 'pouch' ? 1.2 : 400 / (bottom - top);
  const base = 250 + ((bottom - top) * scale) / 2;
  return (
    <svg viewBox="0 0 400 500" className={`block h-full w-full ${className}`} preserveAspectRatio="xMidYMid meet" style={{ background: BACKDROP }} role="img" aria-label={label}>
      <defs>
        {/* soft side shading with one narrow highlight, like a studio softbox */}
        <linearGradient id={`${id}s`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.14" />
          <stop offset="0.14" stopColor="#000" stopOpacity="0.02" />
          <stop offset="0.28" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="0.78" stopColor="#000" stopOpacity="0.03" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
        <radialGradient id={`${id}f`}>
          <stop offset="0" stopColor="#21231f" stopOpacity="0.24" />
          <stop offset="1" stopColor="#21231f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill={BACKDROP} />
      <ellipse cx="200" cy={base} rx={100} ry="9" fill={`url(#${id}f)`} />
      <g className="zoom-target" style={{ transformOrigin: `200px ${base}px` }}>
        <g transform={`translate(200 ${base}) scale(${scale}) translate(-200 ${-bottom})`}>
          <Package product={product} tone={tone} shade={`url(#${id}s)`} />
        </g>
      </g>
    </svg>
  );
}
