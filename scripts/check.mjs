// Static QA over dist/: broken internal links & anchors, missing assets, duplicate ids, missing alt, h1 count, meta.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib/util.mjs';

const DIST = path.join(ROOT, 'dist');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) files.push(p); } })(DIST);

const urlOf = (file) => '/' + path.relative(DIST, file).replace(/index\.html$/, '').split(path.sep).join('/');
const ids = new Map();
const docs = new Map();
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  docs.set(urlOf(f), html);
  ids.set(urlOf(f), new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

const problems = [];
const add = (page, msg) => problems.push(`${page}: ${msg}`);
const exists = (u) => {
  const clean = decodeURIComponent(u.split(/[?#]/)[0]);
  const p = path.join(DIST, clean);
  if (clean.endsWith('/')) return fs.existsSync(path.join(p, 'index.html'));
  return fs.existsSync(p);
};

let links = 0;
for (const [page, html] of docs) {
  if (/http-equiv="refresh"/.test(html)) continue;
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '');
  // duplicate ids
  const all = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = all.filter((x, i) => all.indexOf(x) !== i);
  if (dup.length) add(page, `duplicate id: ${[...new Set(dup)].join(', ')}`);
  // h1
  const h1 = (body.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1 && page !== '/404.html') add(page, `h1 count = ${h1}`);
  // title / description
  if (!/<title>[^<]{10,}<\/title>/.test(html)) add(page, 'missing/short <title>');
  if (!/<meta name="description" content="[^"]{40,}"/.test(html)) add(page, 'missing/short meta description');
  // img alt
  for (const m of body.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) add(page, `img without alt: ${m[0].slice(0, 90)}`);
  // links + assets
  for (const m of body.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const u = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|viber:|data:|javascript:)/i.test(u)) continue;
    links++;
    if (u.startsWith('#')) {
      if (u.length > 1 && !ids.get(page).has(u.slice(1))) add(page, `missing anchor ${u}`);
      continue;
    }
    if (!u.startsWith('/')) { add(page, `relative url ${u}`); continue; }
    if (!exists(u)) { add(page, `broken ${u}`); continue; }
    const hash = u.split('#')[1];
    if (hash) {
      const target = u.split(/[?#]/)[0];
      const t = ids.get(target);
      if (t && !t.has(hash)) add(page, `missing anchor ${u}`);
    }
  }
  for (const m of body.matchAll(/\ssrcset="([^"]+)"/g)) for (const part of m[1].split(',')) {
    const u = part.trim().split(/\s+/)[0];
    if (u.startsWith('/') && !exists(u)) add(page, `broken srcset ${u}`);
  }
  // remote images that still point to the old site (not yet optimised locally)
  const remote = [...body.matchAll(/<img[^>]+src="(https:\/\/dentalknysh\.com\.ua[^"]+)"/g)].length;
  if (remote) add(page, `${remote} image(s) still remote`);
}

const byType = {};
for (const p of problems) { const k = p.split(': ')[1].split(/[ :]/).slice(0, 2).join(' '); byType[k] = (byType[k] || 0) + 1; }
console.log(`Checked ${docs.size} pages, ${links} internal links/assets.`);
console.log(problems.length ? `${problems.length} problems:\n` + problems.slice(0, Number(process.env.LIMIT || 80)).join('\n') : 'No problems found.');
if (problems.length) console.log('\nSummary:', byType);
process.exitCode = problems.filter((p) => !/still remote/.test(p)).length ? 1 : 0;
