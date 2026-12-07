// Renders content "sections" (see content/SCHEMA.md) into HTML blocks
import { esc, attr, md, para, icon, img, imgFull, href, plain, imgInfo, readJSON } from './util.mjs';
const SITE = readJSON('content/site.json');

let gid = 0;
/** 'gallery--portrait' when most photos are vertical (before/after collages), '' otherwise */
export function shapeClass(items = []) {
  const r = items.map((it) => imgInfo(it.src)).filter(Boolean).map((i) => i.h / i.w).sort((a, b) => a - b);
  if (!r.length) return '';
  const med = r[Math.floor(r.length / 2)];
  return med > 1.12 ? ' gallery--portrait' : med < 0.9 ? '' : ' gallery--square';
}
const sid = (s) => (s.id ? ` id="${attr(s.id)}"` : '');
const head = (s, { level = 2 } = {}) => {
  let h = '';
  if (s.eyebrow) h += `<p class="eyebrow">${esc(s.eyebrow)}</p>`;
  if (s.title) h += `<h${level}>${md(s.title)}</h${level}>`;
  if (s.intro) h += `<div class="block__intro">${para(s.intro)}</div>`;
  return h;
};
const ext = (u) => /^https?:/i.test(u) && !/dentalknysh\.com\.ua\/(?!.*(academy|store))/.test(u);
const linkAttrs = (u) => (ext(u) ? ' target="_blank" rel="noopener"' : '');

export function galleryItems(items, group, { sizes = '(min-width: 1100px) 30vw, (min-width: 640px) 45vw, 92vw', limit = 0 } = {}) {
  return items.map((it, i) => {
    const hidden = limit && i >= limit ? ' hidden data-more-item' : '';
    const cap = it.caption ? `<figcaption>${md(it.caption)}</figcaption>` : '';
    return `<figure class="gitem"${hidden}><button type="button" data-full="${attr(imgFull(it.src))}" data-group="${group}" data-caption="${attr(plain(it.caption || it.alt || ''))}" aria-label="Збільшити фото${it.alt ? ': ' + attr(it.alt) : ''}">${img(it, { sizes })}</button>${cap}</figure>`;
  }).join('');
}

function moreButton(total, limit, label = 'Показати всі фото') {
  if (!limit || total <= limit) return '';
  return `<div class="center mt-m"><button class="btn btn--outline" type="button" data-more>${esc(label)} <span class="muted">(${total})</span></button></div>`;
}

const R = {
  text(s) {
    const hasImg = !!s.image;
    const mapBlock = s.map ? `<div class="map mt-m" data-map="${attr(s.map.embed || SITE.map.embed)}">${img(s.map.image || SITE.map.image, { sizes: '(min-width: 900px) 40vw, 92vw' })}<button class="btn btn--white map__btn" type="button">${icon('pin')} Показати карту</button></div>` : '';
    return `<div class="textimg${hasImg ? ' has-img' : ''}">
      <div class="prose flow">${head(s)}${para(s.paragraphs)}${s.aside ? `<div class="aside-note">${md(s.aside)}</div>` : ''}${s.link ? `<p><a class="link-arrow" href="${attr(href(s.link.href))}">${esc(s.link.label)} ${icon('arrow')}</a></p>` : ''}${mapBlock}</div>
      ${hasImg ? `<div class="textimg__img">${img(s.image, { sizes: '(min-width: 900px) 38vw, 92vw' })}</div>` : ''}
    </div>`;
  },

  list(s) {
    const items = s.items || [];
    const style = s.style || 'bullet';
    let body;
    if (style === 'cards') {
      body = `<div class="cards" data-reveal-stagger>${items.map((it, i) => `<div class="card">${it.image ? `<div style="margin-bottom:18px;border-radius:6px;overflow:hidden;aspect-ratio:16/10">${img(it.image, { sizes: '(min-width: 900px) 25vw, 90vw' })}</div>` : `<span class="card__n">${String(i + 1).padStart(2, '0')}</span>`}${it.title ? `<h3>${md(it.title)}</h3>` : ''}${it.text ? `<p>${md(it.text)}</p>` : ''}</div>`).join('')}</div>`;
    } else if (style === 'numbered') {
      body = `<ol class="numlist">${items.map((it) => `<li><div>${it.title ? `<b>${md(it.title)}</b>` : ''}${md(it.text || '')}</div></li>`).join('')}</ol>`;
    } else {
      const cls = style === 'check' ? `checks${items.length > 4 ? ' checks--2' : ''}` : 'bullets';
      body = `<ul class="${cls}">${items.map((it) => `<li>${it.title ? `<strong>${md(it.title)}</strong>${it.text ? ' — ' : ''}` : ''}${md(it.text || '')}</li>`).join('')}</ul>`;
    }
    const link = s.link ? `<p class="mt-m"><a class="link-arrow" href="${attr(href(s.link.href))}">${esc(s.link.label)} ${icon('arrow')}</a></p>` : '';
    if (s.image) {
      return `<div class="textimg has-img"><div>${head(s)}${body}${link}</div><div class="textimg__img">${img(s.image, { sizes: '(min-width: 900px) 38vw, 92vw' })}</div></div>`;
    }
    return head(s) + body + link;
  },

  steps(s) {
    const items = s.items || [];
    const short = items.length >= 3 && items.length <= 4 && items.every((it) => (it.text || '').length < 230 && !it.image);
    return `${head(s)}<ol class="steps${short ? ' steps--h' : ''}" style="--n:${items.length}" data-reveal-stagger>${items.map((it) => `<li class="step"><h3>${md(it.title || '')}</h3>${it.text ? `<p>${md(it.text)}</p>` : ''}${it.meta ? `<span class="step__meta">${esc(it.meta)}</span>` : ''}${it.image ? `<div style="margin-top:14px;max-width:420px;border-radius:8px;overflow:hidden">${img(it.image, { sizes: '420px' })}</div>` : ''}</li>`).join('')}</ol>`;
  },

  split(s) {
    return `${head(s)}<div class="split">${(s.columns || []).map((c) => `<div class="split__col"><h3>${md(c.title || '')}</h3><ul class="bullets">${(c.items || []).map((x) => `<li>${md(typeof x === 'string' ? x : x.text || '')}</li>`).join('')}</ul></div>`).join('')}</div>`;
  },

  table(s) {
    const rows = s.rows || [];
    return `${head(s)}<div class="tablewrap" tabindex="0" role="region" aria-label="Таблиця (прокручується горизонтально)"><table class="dtable">${s.head ? `<thead><tr>${s.head.map((h) => `<th scope="col">${md(h)}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r) => `<tr${r.join(' ').includes('DentalKnysh') ? ' class="is-highlight"' : ''}>${r.map((c) => `<td>${md(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${s.note ? `<p class="table-note">${md(s.note)}</p>` : ''}`;
  },

  brands(s) {
    return `${head(s)}<div class="brands" data-reveal-stagger>${(s.items || []).map((b) => `<div class="brand">${b.image ? `<div class="brand__logo">${img(b.image, { sizes: '200px', cls: 'no-bg' })}</div>` : ''}<b>${esc(b.name)}</b>${b.origin ? `<span>${esc(b.origin)}</span>` : ''}${b.text ? `<p>${md(b.text)}</p>` : ''}</div>`).join('')}</div>`;
  },

  gallery(s) {
    const items = s.items || [];
    const g = `g${++gid}`;
    const limit = items.length > 12 ? 9 : 0;
    const big = items.length <= 4;
    return `${head(s)}<div class="gallery${big ? ' gallery--lg' : ''}${shapeClass(items)}" data-more-wrap>${galleryItems(items, g, { limit })}</div>${moreButton(items.length, limit)}`;
  },

  videos(s) {
    return `${head(s)}<div class="videos">${(s.items || []).map((v) => {
      const yt = /youtu/.test(v.url || '');
      const src = yt ? 'YouTube' : /instagram/.test(v.url || '') ? 'Instagram' : /tiktok/.test(v.url || '') ? 'TikTok' : 'Відео';
      return `<a class="vcard" href="${attr(v.url)}" target="_blank" rel="noopener"><span class="vcard__thumb">${v.thumb ? img(v.thumb, { sizes: '(min-width: 900px) 24vw, 80vw' }) : ''}<span class="vcard__play">${icon('play')}</span></span><span class="vcard__title">${esc(v.title || 'Відео')}</span><span class="vcard__src">${src} ↗</span></a>`;
    }).join('')}</div>`;
  },

  quote(s) {
    return `${s.title ? `<h2>${md(s.title)}</h2>` : ''}<blockquote class="quote" style="margin:0"><p>${md(s.text)}</p>${s.author ? `<cite>— ${esc(s.author)}</cite>` : ''}</blockquote>`;
  },

  reviews(s) {
    const items = s.items || [];
    const text = items.filter((r) => r.text);
    const shots = items.flatMap((r) => (r.images || []).map((im) => ({ ...im, caption: r.author || im.caption })));
    const photosOnly = items.filter((r) => !r.text && r.photo).map((r) => ({ ...r.photo, caption: r.author }));
    const allShots = [...shots, ...photosOnly];
    const g = `g${++gid}`;
    let out = head(s);
    if (text.length) out += `<div class="reviews">${text.map((r) => `<article class="review"><div class="review__stars" role="img" aria-label="Оцінка 5 з 5">${icon('star').repeat(5)}</div><p>${md(r.text)}</p><footer><span class="review__avatar" aria-hidden="true">${esc((r.author || 'П').trim()[0])}</span><span><b>${esc(r.author || 'Пацієнт')}</b>${[r.location, r.source, r.date].filter(Boolean).map(esc).join(' · ')}</span></footer></article>`).join('')}</div>`;
    if (allShots.length) {
      const limit = allShots.length > 12 ? 9 : 0;
      out += `<div class="gallery gallery--natural mt-m" data-more-wrap>${galleryItems(allShots, g, { limit })}</div>${moreButton(allShots.length, limit, 'Показати всі відгуки')}`;
    }
    return out;
  },

  prices(s) {
    return `${head(s)}<div class="pricelist">${(s.rows || []).map((r) => priceRow(r.name, r.price, r.note)).join('')}</div>${s.note ? `<p class="price-note">${md(s.note)}</p>` : ''}<p class="mt-s"><a class="link-arrow" href="/cini/">Повний прайс клініки ${icon('arrow')}</a></p>`;
  },

  links(s) {
    return `${head(s)}<div class="linkcards">${(s.items || []).map((l) => `<a class="linkcard" href="${attr(href(l.href))}"${linkAttrs(l.href)}><span><b>${md(l.title)}</b>${l.text ? `<span>${md(l.text)}</span>` : ''}</span>${icon('arrow')}</a>`).join('')}</div>`;
  },

  callout(s) {
    const tone = s.tone || 'info';
    const ic = tone === 'promo' ? 'gift' : tone === 'warning' ? 'alert' : 'info';
    return `<div class="callout callout--${tone}">${icon(ic)}<div>${s.title ? `<p class="callout__title">${md(s.title)}</p>` : ''}${para(s.text)}</div></div>${s.image ? `<div class="mt-s" style="max-width:520px;border-radius:12px;overflow:hidden">${img(s.image, { sizes: '520px' })}</div>` : ''}`;
  },
};

export function priceRow(name, price, note) {
  if (!price || !String(price).trim().replace(/﻿/g, '')) return `<div class="prow prow--sub"><span class="prow__name">${md(name.replace(/:$/, ''))}</span></div>`;
  return `<div class="prow"><span class="prow__name">${md(name)}${note ? `<small>${md(note)}</small>` : ''}</span><span class="prow__price">${esc(price)}</span></div>`;
}

export function renderSection(s) {
  const fn = R[s.type];
  if (!fn) return '';
  return `<section class="block block--${s.type}"${sid(s)}${s.type === 'quote' || s.type === 'callout' ? ' data-reveal' : ''}>${fn(s)}</section>`;
}
export const renderSections = (list = []) => list.map(renderSection).join('\n');
