// Downloads every dentalknysh.com.ua image referenced in content/*.json,
// converts to responsive WebP and writes content/images.json (manifest).
// Usage: node scripts/images.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import sharp from 'sharp';

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CACHE = path.join(ROOT, '.cache/originals');
const OUT = path.join(ROOT, 'src/static/img/u');
const MANIFEST = path.join(ROOT, 'content/images.json');
const WIDTHS = [480, 800, 1200, 1800];
const HOST = 'dentalknysh.com.ua';

await fs.mkdir(CACHE, { recursive: true });
await fs.mkdir(OUT, { recursive: true });

const manifest = JSON.parse(await fs.readFile(MANIFEST, 'utf8').catch(() => '{}'));

async function collect() {
  const urls = new Set();
  const walk = async (dir) => {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) await walk(p);
      else if (e.name.endsWith('.json') && e.name !== 'images.json') {
        const txt = await fs.readFile(p, 'utf8');
        for (const m of txt.matchAll(/https?:\/\/(?:www\.)?dentalknysh\.com\.ua\/wp-content\/uploads\/[^"'\s)]+?\.(?:jpe?g|png|webp|gif)/gi)) urls.add(m[0]);
        for (const m of txt.matchAll(/"(\/wp-content\/uploads\/[^"]+?\.(?:jpe?g|png|webp))"/gi)) urls.add(`https://${HOST}${m[1]}`);
      }
    }
  };
  await walk(path.join(ROOT, 'content'));
  return [...urls];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchTo(url, file) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const { stdout } = await run('curl', ['-sL', '-A', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        '-H', 'Accept: image/avif,image/webp,image/*,*/*', '-o', file, '-w', '%{http_code}', url], { maxBuffer: 1e7 });
      if (stdout.trim() === '200') {
        const meta = await sharp(file).metadata().catch(() => null);
        if (meta && meta.width) return meta;
      }
      if (stdout.trim() === '404') return null;
    } catch { /* retry */ }
    await sleep(3000 * (attempt + 1));
  }
  return null;
}

// "foo-300x200.jpg" -> "foo.jpg" (WordPress resized variant -> original)
const original = (u) => u.replace(/-\d{2,4}x\d{2,4}(\.\w+)$/, '$1').replace(/-e\d{10,}(\.\w+)$/, '$1');

function baseName(u) {
  const p = new URL(u).pathname.replace('/wp-content/uploads/', '');
  return p.replace(/\.[a-z]+$/i, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(-90);
}

const urls = await collect();
console.log(`${urls.length} image URLs referenced`);
let done = 0, failed = [];
for (const url of urls) {
  if (manifest[url]) { done++; continue; }
  const base = baseName(url);
  const cacheFile = path.join(CACHE, base + path.extname(new URL(url).pathname));
  let meta = await sharp(cacheFile).metadata().catch(() => null);
  if (!meta) {
    const orig = original(url);
    if (orig !== url) meta = await fetchTo(orig, cacheFile);
    if (!meta) meta = await fetchTo(url, cacheFile);
    await sleep(700);
  }
  if (!meta) { failed.push(url); console.log('FAIL', url); continue; }
  const widths = WIDTHS.filter((w) => w < meta.width);
  widths.push(Math.min(meta.width, 2400));
  const uniq = [...new Set(widths)].sort((a, b) => a - b);
  for (const w of uniq) {
    const out = path.join(OUT, `${base}-${w}.webp`);
    try { await fs.access(out); } catch {
      await sharp(cacheFile).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 74, effort: 5 }).toFile(out);
    }
  }
  const h = Math.round((meta.height * uniq.at(-1)) / meta.width);
  manifest[url] = { base, widths: uniq, w: uniq.at(-1), h };
  done++;
  if (done % 20 === 0) {
    console.log(`${done}/${urls.length}`);
    await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 1));
  }
}
await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 1));
console.log(`done ${done}, failed ${failed.length}`);
if (failed.length) await fs.writeFile(path.join(ROOT, '.cache/failed-images.txt'), failed.join('\n'));
