// Turns a built dist/ into a preview that works under a sub-path (e.g. GitHub Pages: /dentalknysh/).
// Usage: npm run build && BASE=/dentalknysh node scripts/preview.mjs
// - prefixes every root-relative URL (href, src, srcset, action, data-full, CSS url(), manifest, meta refresh)
// - marks pages noindex (the preview must not compete with dentalknysh.com.ua in search)
// - flags the page as a preview so the booking form explains that sending works only on the PHP hosting
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib/util.mjs';

const DIST = path.join(ROOT, 'dist');
const BASE = (process.env.BASE || '').replace(/\/+$/, '');
if (BASE && !BASE.startsWith('/')) { console.error('BASE must start with "/", e.g. BASE=/dentalknysh'); process.exit(1); }

const pre = (u) => (BASE && u.startsWith('/') && !u.startsWith('//') ? BASE + u : u);
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else files.push(p); } })(DIST);

let n = 0;
for (const file of files) {
  const ext = path.extname(file);
  if (!['.html', '.css', '.webmanifest'].includes(ext)) continue;
  let s = fs.readFileSync(file, 'utf8');
  if (ext === '.html') {
    s = s.replace(/(\s(?:href|src|action|data-full|poster)=")(\/[^"]*)"/g, (_, a, u) => `${a}${pre(u)}"`);
    s = s.replace(/(\ssrcset=")([^"]+)"/g, (_, a, v) => a + v.split(',').map((part) => part.replace(/^(\s*)(\S+)/, (m, sp, u) => sp + pre(u))).join(',') + '"');
    s = s.replace(/(content="\d+;\s*url=)(\/[^"]*)"/g, (_, a, u) => `${a}${pre(u)}"`);
    s = s.replace(/url\((\/[^)]*)\)/g, (_, u) => `url(${pre(u)})`);
    s = s.replace(/<html\b([^>]*)>/, (m, a) => (/data-preview/.test(a) ? m : `<html${a} data-preview>`));
    if (!/name="robots"/.test(s)) s = s.replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">');
    else s = s.replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex, nofollow">');
  } else if (ext === '.css') {
    s = s.replace(/url\((["']?)(\/[^)"']*)\1\)/g, (_, q, u) => `url(${q}${pre(u)}${q})`);
  } else {
    const m = JSON.parse(s);
    m.start_url = pre(m.start_url || '/');
    m.scope = BASE + '/';
    for (const i of m.icons || []) i.src = pre(i.src);
    s = JSON.stringify(m, null, 2);
  }
  fs.writeFileSync(file, s);
  n++;
}
// Server-only files are useless on static hosting
for (const f of ['.htaccess', 'send.php']) fs.rmSync(path.join(DIST, f), { force: true });
fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
console.log(`Preview for base ${BASE}/: rewrote ${n} files.`);
