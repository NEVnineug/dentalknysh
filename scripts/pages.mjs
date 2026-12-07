// Publishes the preview for GitHub Pages in "Deploy from a branch → / (root)" mode.
// The built site goes to site/ (served as https://<user>.github.io/<repo>/site/),
// the repo root gets index.html + 404.html that lead there, and .nojekyll so that
// GitHub serves the files as they are instead of rendering README.md.
// Usage: npm run pages   (then commit site/, index.html, 404.html, .nojekyll and push)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { ROOT } from './lib/util.mjs';

const REPO = process.env.REPO || 'dentalknysh';
const DIR = 'site';
const BASE = `/${REPO}/${DIR}`;
const run = (cmd, env = {}) => execSync(cmd, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...env } });

run('node scripts/build.mjs');
run('node scripts/check.mjs');
run('node scripts/preview.mjs', { BASE });

const out = path.join(ROOT, DIR);
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'dist'), out, { recursive: true });

const target = `${BASE}/`;
fs.writeFileSync(path.join(ROOT, 'index.html'), `<!DOCTYPE html>
<html lang="uk"><head><meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Стоматологія DentalKnysh — демо-версія сайту</title>
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="https://dentalknysh.com.ua/">
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
</head><body style="font-family:system-ui,sans-serif;padding:40px">
<p>Відкриваємо сайт… <a href="${target}">Перейти до сайту DentalKnysh</a></p>
</body></html>
`);
// GitHub Pages serves the root 404.html for any missing path; the built 404 already uses BASE-prefixed assets.
fs.copyFileSync(path.join(out, '404.html'), path.join(ROOT, '404.html'));
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');
console.log(`GitHub Pages preview ready in ${DIR}/ → https://<user>.github.io${target}`);
