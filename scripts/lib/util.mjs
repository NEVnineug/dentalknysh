// Shared helpers for the static site generator
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const SITE_URL = 'https://dentalknysh.com.ua';

export const readJSON = (p, fallback) => {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')); } catch (e) {
    if (fallback !== undefined) return fallback;
    throw new Error(`Cannot read ${p}: ${e.message}`);
  }
};

export const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const attr = esc;

/** Internal-link normaliser: absolute site URLs -> root-relative paths. */
export function href(u = '') {
  if (!u) return '#';
  u = u.trim();
  u = u.replace(/^https?:\/\/(www\.)?dentalknysh\.com\.ua/i, '');
  if (u === '') return '/';
  if (/^#form/.test(u)) return '#booking'; // legacy form anchors (#form, #form-ua-1 …)
  u = u.replace(/[?&]wpo_single_page_cache_purged=1/, '');
  const pdf = u.match(/^\/wp-content\/uploads\/.+\/([^/]+\.pdf)$/i);
  if (pdf && fs.existsSync(path.join(ROOT, 'src/static/files', pdf[1]))) return '/files/' + pdf[1];
  if (/^\/wp-content\//.test(u)) return 'https://dentalknysh.com.ua' + u;
  if (/^(mailto|tel|viber|https?):/i.test(u) || u.startsWith('#')) return u;
  if (!u.startsWith('/')) u = '/' + u;
  // add trailing slash to page paths (not to files / anchors / queries)
  const [p, rest = ''] = u.split(/(?=[#?])/);
  if (!/\.[a-z0-9]{2,5}$/i.test(p) && !p.endsWith('/')) return p + '/' + u.slice(p.length);
  return p + rest + u.slice(p.length + rest.length);
}
export const isExternal = (u) => /^https?:\/\//i.test(u) && !/dentalknysh\.com\.ua\/(?!.*academy|.*store)/i.test(u);

/** Inline markdown: **bold**, [text](url). Escapes everything else. */
export function md(s = '') {
  let out = esc(s);
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
    const raw = u.replace(/&amp;/g, '&');
    const h = href(raw);
    const ext = /^https?:/i.test(h);
    return `<a href="${attr(h)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
  });
  return out;
}
export const plain = (s = '') => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
export const para = (arr = []) => (Array.isArray(arr) ? arr : [arr]).filter(Boolean).map((p) => `<p>${md(p)}</p>`).join('');

export const slugify = (s = '') => s.toLowerCase().replace(/[^a-z0-9а-яіїєґ]+/gi, '-').replace(/^-|-$/g, '');

export function truncate(s = '', n = 160) {
  s = plain(s).replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  return s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
}

/* ---------- Responsive images ---------- */
let MANIFEST = null;
const manifest = () => (MANIFEST ??= readJSON('content/images.json', {}));
const normUrl = (u = '') => {
  if (u.startsWith('/wp-content/')) return 'https://dentalknysh.com.ua' + u;
  return u.replace(/^http:/, 'https:').replace('//www.dentalknysh', '//dentalknysh');
};
export function imgInfo(src) {
  const m = manifest();
  const u = normUrl(src);
  return m[u] || m[u.replace(/-\d{2,4}x\d{2,4}(\.\w+)$/, '$1')] || null;
}
/**
 * <img> with srcset from the processed manifest.
 * opts: sizes, cls, eager, w/h override, style
 */
export function img(image, opts = {}) {
  if (!image) return '';
  const { src, alt = '' } = typeof image === 'string' ? { src: image } : image;
  if (!src) return '';
  const { sizes = '100vw', cls = '', eager = false, max } = opts;
  if (src.startsWith('/img/') || src.startsWith('/static/')) {
    return `<img src="${attr(src)}" alt="${attr(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${opts.w ? ` width="${opts.w}" height="${opts.h}"` : ''}>`;
  }
  const info = imgInfo(src);
  if (!info) {
    return `<img src="${attr(normUrl(src))}" alt="${attr(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }
  let widths = info.widths;
  if (max) widths = widths.filter((w) => w <= max).length ? widths.filter((w) => w <= max) : [widths[0]];
  const largest = widths.at(-1);
  const fallback = widths.find((w) => w >= 800) || largest;
  const h = Math.round((info.h * largest) / info.w);
  const srcset = widths.map((w) => `/img/u/${info.base}-${w}.webp ${w}w`).join(', ');
  return `<img src="/img/u/${info.base}-${fallback}.webp" srcset="${srcset}" sizes="${attr(sizes)}" width="${largest}" height="${h}" alt="${attr(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'} decoding="async">`;
}
/** URL of the largest local rendition (for lightbox / og:image). */
export function imgFull(src, cap = 1800) {
  const info = imgInfo(src || '');
  if (!info) return normUrl(src || '');
  const w = info.widths.filter((x) => x <= cap).at(-1) || info.widths[0];
  return `/img/u/${info.base}-${w}.webp`;
}

/* ---------- Icons (inline SVG, stroke-based) ---------- */
const P = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  arrowL: 'M19 12H5M11 6l-6 6 6 6',
  chev: 'M6 9l6 6 6-6',
  chevR: 'M9 6l6 6-6 6',
  chevL: 'M15 6l-6 6 6 6',
  phone: 'M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z',
  pin: 'M12 21s-7-6.1-7-11.5a7 7 0 1 1 14 0C19 14.9 12 21 12 21zM12 12.2a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  mail: 'M3.5 6.5h17v11h-17zM4 7l8 6 8-6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z',
  shield: 'M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6zM8.5 12l2.5 2.5 4.5-5',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.01',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S10.5 3.5 8 4s-1 3 4 3zM12 7s1.5-3.5 4-3 1 3-4 3z',
  alert: 'M12 4l9 16H3zM12 10v4M12 17v.01',
  tooth: 'M7.5 3.5c-2.4 0-4 1.9-4 4.6 0 2 .8 3.4 1.4 5.2.7 2.1.9 7.2 2.9 7.2 1.8 0 1.7-4.6 4.2-4.6s2.4 4.6 4.2 4.6c2 0 2.2-5.1 2.9-7.2.6-1.8 1.4-3.2 1.4-5.2 0-2.7-1.6-4.6-4-4.6-1.9 0-2.6 1-4.5 1s-2.6-1-4.5-1z',
  implant: 'M8 3h8l-1 5H9zM9.5 8h5M10 11h4M10 14h4M10.5 17h3M11 20h2M9.5 8l.5 13h4l.5-13',
  sparkle: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
  scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8M12 8v8',
  micro: 'M9 4h4l1 4h-6zM10 8v4M7 21h10M12 21v-3a5 5 0 0 0 5-5M8 12h5a2 2 0 0 1 0 4H9',
  align: 'M4 9c2.5-2 5.3-3 8-3s5.5 1 8 3M4 15c2.5 2 5.3 3 8 3s5.5-1 8-3M8 7.3v9.4M12 6v12M16 7.3v9.4',
  drop: 'M12 3.5s6 6.4 6 10.5a6 6 0 1 1-12 0c0-4.1 6-10.5 6-10.5z',
  crown: 'M4 18h16M5 18l-1-9 4.5 3L12 6l3.5 6L20 9l-1 9',
  joint: 'M6 5c3 0 4 2 4 4s-1 3-1 5 1 5 3 5 3-3 3-5-1-3-1-5 1-4 4-4M6 5c-1.5 0-2.5 1-2.5 2.5',
  child: 'M12 8.5a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zM7 21v-6l-2-3 4-2h6l4 2-2 3v6M10 21v-4h4v4',
  calc: 'M6 3h12v18H6zM9 7h6M9 11h.01M12 11h.01M15 11h.01M9 14h.01M12 14h.01M15 14h.01M9 17h.01M12 17h3',
  quiz: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.01',
  play: 'M8 5.5v13l11-6.5z',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  card: 'M3 6h18v12H3zM3 10h18M7 15h3',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.7.8 2.8 2.6 3 5.2',
  wheel: 'M10 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM10 6v6h6l3 6M10 9h5M8 10.3A6 6 0 1 0 15.5 18',
  bolt: 'M13 3L5 13h6l-1 8 8-10h-6z',
  car: 'M5 16l1.5-5h11L19 16M4 16h16v3H4zM7 19v1.5M17 19v1.5M7.5 13.5h.01M16.5 13.5h.01',
  tram: 'M7 3h10a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 10h14M9 14h.01M15 14h.01M8 21l1.5-4M16 21l-1.5-4',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  percent: 'M19 5L5 19M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
  chat: 'M4 5h16v11H9l-5 4z',
};
export function icon(name, cls = '') {
  const d = P[name];
  if (!d) return '';
  if (name === 'play') return `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}><path d="${d}"/></svg>`;
  if (name === 'star') return `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}" fill="currentColor"><path d="${d}"/></svg>`;
  return `<svg class="icon${name === 'arrow' ? ' i-arrow' : ''}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
}

/* social glyphs (filled) */
export const SOCIAL = {
  Facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.5-1 1-1h2.3V2.2L14.2 2C10.8 2 10 4.3 10 6.3v2.2H7.7V12H10v10h4V12h2.9l.4-3.5H14z"/></svg>',
  Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2zM17 5.8a1.1 1.1 0 1 0 0 2.3 1.1 1.1 0 0 0 0-2.3zM21.9 8c-.1-1.6-.4-3-1.6-4.2S17.6 2.2 16 2.1C14.4 2 9.6 2 8 2.1 6.4 2.2 5 2.5 3.8 3.7S2.2 6.4 2.1 8C2 9.6 2 14.4 2.1 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4 0-8zm-2.1 9.7a3.3 3.3 0 0 1-1.8 1.8c-1.3.5-4.3.4-5.7.4s-4.4.1-5.7-.4a3.3 3.3 0 0 1-1.8-1.8c-.5-1.3-.4-4.3-.4-5.7s-.1-4.4.4-5.7a3.3 3.3 0 0 1 1.8-1.8C7.6 4 10.6 4.1 12 4.1s4.4-.1 5.7.4a3.3 3.3 0 0 1 1.8 1.8c.5 1.3.4 4.3.4 5.7s.1 4.4-.4 5.7z"/></svg>',
  TikTok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 2h-3.4v13.6a2.9 2.9 0 1 1-2.1-2.8V9.3a6.3 6.3 0 1 0 5.5 6.3V8.7a8 8 0 0 0 4.6 1.5V6.8c-2.5 0-4.6-2.1-4.6-4.8z"/></svg>',
  YouTube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>',
  Twitter: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>',
};
