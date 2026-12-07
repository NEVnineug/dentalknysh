// DentalKnysh static site build: content/*.json → dist/
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT, SITE_URL, readJSON } from './lib/util.mjs';
import {
  contentPage, doctorPage, doctorsHub, pricesPage, contactsPage, blogList, articlePage,
  bookingPage, thanksPage, notFoundPage, redirectPage, setRegistry, setProfiles, CAT,
} from './lib/pages.mjs';
import { homePage, servicesPage, calculatorPage, quizPage, reminderPage } from './lib/home.mjs';

const DIST = path.join(ROOT, 'dist');
const t0 = Date.now();

/* ---------- Load content ---------- */
const pages = fs.readdirSync(path.join(ROOT, 'content/pages')).filter((f) => f.endsWith('.json')).map((f) => readJSON(`content/pages/${f}`));
const articles = fs.readdirSync(path.join(ROOT, 'content/articles')).filter((f) => f.endsWith('.json')).map((f) => readJSON(`content/articles/${f}`));
const calculator = readJSON('content/calculator.json');
const quiz = readJSON('content/quiz.json');

/* Duplicate / obsolete URLs → canonical destination (301 in .htaccess + meta refresh fallback) */
const REDIRECTS = {
  '/vidguky/': '/vidguki/',
  '/stomatolog-lviv-vidguky/': '/likari-stomatologiyi-dentalknysh-lviv/',
  '/parodontolog-lviv-komarnycka-iryna/': '/likuvannya-yasen/',
  '/blog/keramichni-viniry-akciya-lviv/': '/keramichni-viniry-akciya-lviv/',
  '/avtochernetkayak-vybraty-zubnu-shitku/': '/blog/yak-vybraty-zubnu-shitku/',
};
const LEGAL = new Set(['/privacy/', '/publichnij-dogovir-oferta-2/']);
const BLOG_PATHS = ['/blog/', '/blog/blog-2/', '/blog/blog-3-storinka/', '/blog/blog-dentalknysh-4-storinka/', '/blog/blog-dentalknysh-5-storinka/', '/blog/blog-dentalknysh-6-storinka/', '/blog/blog-dentalknysh-7-storinka/'];

// the draft-slug article gets a clean URL (old one redirects)
for (const a of articles) if (a.path === '/avtochernetkayak-vybraty-zubnu-shitku/') a.path = '/blog/yak-vybraty-zubnu-shitku/';

/* Article clean-ups (content bugs in the source) */
for (const a of articles) {
  if (a.path === '/novyny/') {
    a.html = a.html.replace(/<a href="\/sorry\/">([^<]+)<\/a>/, '$1') // spam-notice page is not migrated
      .replace(/(<p><a href="\/(?:dyakuemo-za-zapovnennya-formy|ru\/blagodarim-za-zapolnenie-formy|pl\/dziekujemy|en\/thank-you)\/">\w+<\/a><\/p>)+$/, ''); // stray "thank you" links
  }
  if (a.path === '/privacy/') {
    const heads = { ua: /<p><strong>Політика конфіденційності/, pl: /<p><strong>Polityka prywatności/, en: /<p><strong>Privacy Policy/i, ru: /<p><strong>Политика конфиденциальности/ };
    for (const [k, re] of Object.entries(heads)) {
      const idx = a.html.search(re);
      if (idx >= 0) { const i = idx; a.html = a.html.slice(0, i) + `<p id="privacy-${k}"` + a.html.slice(i + 2); }
      else a.html = a.html.replace(new RegExp(`<p><a href="/privacy/#privacy-${k}">[\\s\\S]*?</p>`), '');
    }
  }
}

const livePages = pages.filter((p) => !REDIRECTS[p.path]);
const liveArticles = articles.filter((a) => !REDIRECTS[a.path]);

/* ---------- Registry (titles for "see also" blocks) ---------- */
const registry = {};
const short = (t = '') => t.replace(/\s+(у|в)\s+Львові.*$/i, '').replace(/\s*[–—|-]\s*DentalKnysh.*$/i, '');
for (const p of livePages) registry[p.path] = { title: short(p.h1), label: CAT[p.category]?.label || '', image: p.heroImage };
for (const a of liveArticles) registry[a.path] = { title: a.title, label: LEGAL.has(a.path) ? 'Документи' : 'Блог' };
Object.assign(registry, {
  '/cini/': { title: 'Ціни на стоматологічні послуги', label: 'Ціни' },
  '/likari-stomatologiyi-dentalknysh-lviv/': { title: 'Лікарі DentalKnysh', label: 'Клініка' },
  '/blog/': { title: 'Блог DentalKnysh', label: 'Блог' },
  [calculator.path]: { title: 'Калькулятор вартості імплантації', label: 'Імплантація' },
  [quiz.path]: { title: 'Тест: який варіант імплантації підійде', label: 'Імплантація' },
  '/zapysatysya-do-stomatologa/': { title: 'Записатися до стоматолога', label: 'Запис' },
});
setRegistry(registry);
setProfiles(livePages);

/* ---------- Output helpers ---------- */
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const written = [];
function write(urlPath, html, { sitemap = true } = {}) {
  const file = urlPath.endsWith('.html') ? path.join(DIST, urlPath) : path.join(DIST, urlPath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  if (sitemap && !/noindex/.test(html.slice(0, 3000))) written.push(urlPath);
}

/* ---------- Pages ---------- */
for (const p of livePages) {
  let html;
  if (p.path === '/') html = homePage(p);
  else if (p.path === '/vsi-poslugi/') html = servicesPage(p);
  else if (p.path === '/kontakty/') html = contactsPage(p);
  else if (p.kind === 'doctor' && p.doctorId) html = doctorPage(p);
  else html = contentPage(p);
  write(p.path, html);
}
write('/cini/', pricesPage('/cini/'));
write('/likari-stomatologiyi-dentalknysh-lviv/', doctorsHub('/likari-stomatologiyi-dentalknysh-lviv/'));
write(calculator.path, calculatorPage(calculator));
write(quiz.path, quizPage(quiz));
write('/remind-cleaning-ua/', reminderPage('/remind-cleaning-ua/'));
write('/zapysatysya-do-stomatologa/', bookingPage('/zapysatysya-do-stomatologa/'));
write('/dyakuemo-za-zapovnennya-formy/', thanksPage('/dyakuemo-za-zapovnennya-formy/'), { sitemap: false });
write('/404.html', notFoundPage(), { sitemap: false });

/* ---------- Blog ---------- */
const posts = liveArticles.filter((a) => !LEGAL.has(a.path)).sort((a, b) => (b.published || '').localeCompare(a.published || ''));
const perPage = Math.ceil(posts.length / BLOG_PATHS.length);
const pageCount = Math.ceil(posts.length / perPage);
for (let i = 0; i < pageCount; i++) write(BLOG_PATHS[i], blogList(posts.slice(i * perPage, (i + 1) * perPage), i + 1, pageCount, BLOG_PATHS.slice(0, pageCount)));
const tokens = (a) => new Set(`${a.path} ${a.title}`.toLowerCase().split(/[^a-zа-яіїєґ0-9]+/i).filter((w) => w.length > 4 && !['blog', 'dentalknysh', 'stomatolog'].includes(w)));
for (const a of liveArticles) {
  if (LEGAL.has(a.path)) { write(a.path, articlePage(a, { legal: true })); continue; }
  const tk = tokens(a);
  const related = posts.filter((b) => b !== a).map((b) => ({ b, s: [...tokens(b)].filter((w) => tk.has(w)).length })).sort((x, y) => y.s - x.s || (y.b.published || '').localeCompare(x.b.published || '')).slice(0, 4).map((x) => x.b);
  write(a.path, articlePage(a, { related }));
}

/* ---------- Redirect stubs ---------- */
for (const [from, to] of Object.entries(REDIRECTS)) write(from, redirectPage(from, to), { sitemap: false });

/* ---------- Static assets ---------- */
fs.cpSync(path.join(ROOT, 'src/static'), DIST, { recursive: true });

// favicon.ico (PNG-in-ICO)
{
  const png = await sharp(path.join(ROOT, 'src/static/img/brand/favicon-32.png')).resize(32, 32).png().toBuffer();
  const hdr = Buffer.alloc(22);
  hdr.writeUInt16LE(0, 0); hdr.writeUInt16LE(1, 2); hdr.writeUInt16LE(1, 4);
  hdr.writeUInt8(32, 6); hdr.writeUInt8(32, 7); hdr.writeUInt8(0, 8); hdr.writeUInt8(0, 9);
  hdr.writeUInt16LE(1, 10); hdr.writeUInt16LE(32, 12); hdr.writeUInt32LE(png.length, 14); hdr.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(DIST, 'favicon.ico'), Buffer.concat([hdr, png]));
}
// default social image 1200×630: logo on white with brand rule
{
  const logo = await sharp(path.join(ROOT, 'src/static/img/brand/logo.png')).resize({ width: 640 }).toBuffer();
  const meta = await sharp(logo).metadata();
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#fff"/><rect y="606" width="1200" height="24" fill="#2B96CC"/><text x="600" y="470" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" fill="#3E3F3A">Стоматологія у Львові · вул. Стуса, 24</text></svg>`);
  await sharp(svg).composite([{ input: logo, left: Math.round((1200 - meta.width) / 2), top: Math.round(300 - meta.height / 2 - 20) }]).jpeg({ quality: 86 }).toFile(path.join(DIST, 'img/og.jpg'));
}
fs.writeFileSync(path.join(DIST, 'site.webmanifest'), JSON.stringify({
  name: 'Стоматологія DentalKnysh', short_name: 'DentalKnysh', lang: 'uk', start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#2B96CC',
  icons: [{ src: '/img/brand/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/img/brand/icon-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 2));

/* ---------- SEO files ---------- */
const today = new Date().toISOString().slice(0, 10);
const prio = (u) => (u === '/' ? '1.0' : /^\/(implantaciya-zybiv|viniry|cini|vsi-poslugi|likari-stomatologiyi-dentalknysh-lviv|kontakty)\/$/.test(u) ? '0.9' : u.startsWith('/blog/') ? '0.5' : '0.7');
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.filter((u) => !u.endsWith('.html')).sort().map((u) => `  <url><loc>${SITE_URL}${encodeURI(u)}</loc><lastmod>${today}</lastmod><priority>${prio(u)}</priority></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /send.php\nDisallow: /dyakuemo-za-zapovnennya-formy/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

/* ---------- Server files ---------- */
fs.writeFileSync(path.join(DIST, '.htaccess'), `# DentalKnysh — Apache config
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html
AddDefaultCharset utf-8
AddType application/manifest+json .webmanifest
AddType image/webp .webp
AddType font/woff2 .woff2

<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
${Object.entries(REDIRECTS).map(([f, t]) => `RewriteRule ^${f.slice(1).replace(/\./g, '\\.')}?$ ${t} [L,R=301]`).join('\n')}
# add trailing slash to directory-style URLs
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_URI} !(\\.[a-z0-9]+|/)$ [NC]
RewriteRule ^(.*)$ /$1/ [L,R=301]
</IfModule>

<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set X-Frame-Options "SAMEORIGIN"
<FilesMatch "\\.(css|js)$">
Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
<FilesMatch "\\.(webp|png|jpg|jpeg|svg|ico|woff2)$">
Header set Cache-Control "public, max-age=2592000"
</FilesMatch>
<FilesMatch "\\.html$">
Header set Cache-Control "no-cache"
</FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml application/manifest+json
</IfModule>
`);

fs.writeFileSync(path.join(DIST, 'send.php'), `<?php
/**
 * DentalKnysh — booking form handler.
 * Receives the site forms (POST), validates them and e-mails the request to the clinic.
 * JSON answer for fetch() requests; redirect for plain form posts (no-JS fallback).
 */
declare(strict_types=1);
const MAIL_TO   = 'dentalknysh@gmail.com';
const MAIL_FROM = 'no-reply@dentalknysh.com.ua';
const THANKS    = '/dyakuemo-za-zapovnennya-formy/';

$wantsJson = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
function finish(bool $ok, string $error = ''): void {
  global $wantsJson;
  if ($wantsJson) {
    http_response_code($ok ? 200 : 422);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => $ok, 'error' => $error], JSON_UNESCAPED_UNICODE);
  } else {
    header('Location: ' . ($ok ? THANKS : '/zapysatysya-do-stomatologa/?error=1#booking'), true, 303);
  }
  exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); header('Allow: POST'); exit; }

$clean = static fn($v, int $max = 300): string => mb_substr(trim(preg_replace('/[\\r\\n\\t]+/u', ' ', strip_tags((string)$v))), 0, $max);

// honeypot: bots fill the hidden "website" field — pretend success
if (!empty($_POST['website'])) finish(true);

$name    = $clean($_POST['name'] ?? '', 80);
$phone   = $clean($_POST['phone'] ?? '', 30);
$message = mb_substr(trim(strip_tags((string)($_POST['message'] ?? ''))), 0, 2000);
$page    = $clean($_POST['page'] ?? ($_SERVER['HTTP_REFERER'] ?? ''), 200);
$services = array_map(fn($s) => $clean($s, 60), array_slice((array)($_POST['service'] ?? []), 0, 20));
$digits  = preg_replace('/\\D/', '', $phone);

if (mb_strlen($name) < 2) finish(false, 'name');
if (strlen($digits) < 10 || strlen($digits) > 13) finish(false, 'phone');
if (empty($_POST['consent'])) finish(false, 'consent');

// simple rate limit: 1 request / 20 s per IP
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$lock = sys_get_temp_dir() . '/dk_form_' . md5($ip);
if (is_file($lock) && time() - filemtime($lock) < 20) finish(true); // repeated submit within 20 s — already received
@touch($lock);

$body  = "Нова заявка з сайту DentalKnysh\\n\\n";
$body .= "Ім'я: {$name}\\nТелефон: {$phone}\\n";
if ($services) $body .= 'Послуги: ' . implode(', ', $services) . "\\n";
if ($message !== '') $body .= "Коментар:\\n{$message}\\n";
$body .= "\\nСторінка: {$page}\\nЧас: " . date('Y-m-d H:i:s') . "\\nIP: {$ip}\\n";

$subject = '=?UTF-8?B?' . base64_encode('Заявка з сайту: ' . $name . ' ' . $phone) . '?=';
$headers = implode("\\r\\n", [
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
  'From: DentalKnysh <' . MAIL_FROM . '>',
]);
$sent = @mail(MAIL_TO, $subject, $body, $headers);

// keep a local copy so no request is lost if mail() is unavailable
$logDir = __DIR__ . '/../form-log';
if (!is_dir($logDir)) @mkdir($logDir, 0750, true);
@file_put_contents($logDir . '/' . date('Y-m') . '.log', $body . str_repeat('-', 40) . "\\n", FILE_APPEND | LOCK_EX);

finish($sent || is_dir($logDir), $sent ? '' : 'mail');
`);

/* ---------- Coverage report against the crawled source ---------- */
const crawlDir = process.env.CRAWL_DIR;
if (crawlDir && fs.existsSync(crawlDir)) {
  const src = fs.readdirSync(crawlDir).filter((f) => f.endsWith('.html')).map((f) => (f === 'home.html' ? '/' : '/' + f.replace(/\.html$/, '').replace(/__/g, '/') + '/'));
  const missing = src.filter((u) => !fs.existsSync(path.join(DIST, u, 'index.html')));
  console.log(`Source pages: ${src.length}; not generated: ${missing.length ? missing.join(', ') : 'none'}`);
}

console.log(`Built ${written.length} indexable pages (+${Object.keys(REDIRECTS).length} redirects) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
