// Page templates
import { esc, attr, md, para, icon, img, imgFull, href, plain, truncate, readJSON, SITE_URL } from './util.mjs';
import { page, crumbs, crumbsLd, orgLd, SITE, phone, bookingForm } from './layout.mjs';
import { renderSections, renderSection, priceRow, galleryItems } from './sections.mjs';

export const PRICES = readJSON('content/prices.json');
export const DOCTORS = readJSON('content/doctors.json');
export const DOC = Object.fromEntries(DOCTORS.map((d) => [d.id, d]));
export let REGISTRY = {}; // path -> {title, label, category}
export const setRegistry = (r) => { REGISTRY = r; };

const CAT = {
  implant: { label: 'Імплантація', service: 'Імплантація', icon: 'implant' },
  aesthetic: { label: 'Естетика', service: 'Вініри', icon: 'sparkle' },
  ortho: { label: 'Ортодонтія', service: 'Брекети', icon: 'align' },
  therapy: { label: 'Терапія', service: 'Карієс', icon: 'tooth' },
  surgery: { label: 'Хірургія', service: 'Видалення зубів', icon: 'implant' },
  prosthetics: { label: 'Ортопедія', service: 'Коронки', icon: 'crown' },
  hygiene: { label: 'Гігієна', service: 'Гігієна', icon: 'drop' },
  gnathology: { label: 'Гнатологія', service: 'Гнатолог (суглоби)', icon: 'joint' },
  kids: { label: 'Дітям', service: 'Дитячий лікар', icon: 'child' },
  diagnostics: { label: 'Діагностика', service: 'Консультація', icon: 'scan' },
  clinic: { label: 'Клініка', service: '', icon: 'tooth' },
  prices: { label: 'Ціни', service: '', icon: 'percent' },
};

/* profile path per doctor (explicit profilePath, else first doctor page about them) */
export const PROFILE = {};
export function setProfiles(pages) {
  for (const d of DOCTORS) if (d.profilePath) PROFILE[d.id] = d.profilePath;
  for (const p of pages) if (p.kind === 'doctor' && p.doctorId && !PROFILE[p.doctorId]) PROFILE[p.doctorId] = p.path;
}

/* ---------- shared blocks ---------- */
function heroActions(p) {
  const acts = p.heroActions?.length ? p.heroActions : [{ label: 'Записатися на консультацію', href: '#booking' }];
  return `<div class="btn-row">${acts.map((a, i) => `<a class="btn ${i === 0 ? 'btn--primary' : 'btn--outline'}" href="${attr(a.href === '#form' ? '#booking' : href(a.href))}">${esc(a.label)}${i === 0 ? ' ' + icon('arrow') : ''}</a>`).join('')}${!p.heroActions?.length && (p.priceRefs || []).length ? `<a class="btn btn--outline" href="#ciny">Ціни</a>` : ''}</div>`;
}
function facts(list = []) {
  if (!list.length) return '';
  return `<div class="phero__facts">${list.slice(0, 4).map((f) => `<div class="phero__fact"><b>${esc(f.value)}</b><span>${md(f.label)}</span></div>`).join('')}</div>`;
}
const toothPath = 'M7.5 3.5c-2.4 0-4 1.9-4 4.6 0 2 .8 3.4 1.4 5.2.7 2.1.9 7.2 2.9 7.2 1.8 0 1.7-4.6 4.2-4.6s2.4 4.6 4.2 4.6c2 0 2.2-5.1 2.9-7.2.6-1.8 1.4-3.2 1.4-5.2 0-2.7-1.6-4.6-4-4.6-1.9 0-2.6 1-4.5 1s-2.6-1-4.5-1z';
const mark = (cls) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".3" aria-hidden="true"><path d="${toothPath}"/></svg>`;

// Hero photos keep their own proportions (wide promo banners must not lose their text), within 4:5…2:1.
function heroRatio(html) {
  const w = +(html.match(/\swidth="(\d+)"/) || [])[1], h = +(html.match(/\sheight="(\d+)"/) || [])[1];
  if (!w || !h) return '';
  const r = Math.min(2, Math.max(0.8, w / h));
  return ` style="aspect-ratio:${r.toFixed(3)}"`;
}
function pageHero(p, { media } = {}) {
  const image = media !== undefined ? media : p.heroImage ? img(p.heroImage, { sizes: '(min-width: 960px) 42vw, 92vw', eager: true }) : '';
  return `<section class="phero">
  ${mark('phero__mark')}
  <div class="container">
    ${crumbs(p.breadcrumb || [], p.crumbLabel || p.h1)}
    <div class="phero__grid${image ? ' has-media' : ''}">
      <div>
        ${p.eyebrow ? `<p class="eyebrow">${esc(p.eyebrow)}</p>` : ''}
        <h1>${esc(p.h1)}</h1>
        ${p.lead ? `<p class="lead">${md(p.lead)}</p>` : ''}
        ${p.noActions ? '' : heroActions(p)}
      </div>
      ${image ? `<div class="phero__media"${heroRatio(image)}>${image}</div>` : ''}
    </div>
    ${facts(p.facts)}
  </div>
</section>`;
}

export function priceBlock(ids = [], { title = 'Ціни', id = 'ciny' } = {}) {
  const secs = ids.map((i) => PRICES.find((s) => s.id === i) || PRICES.flatMap((s) => s.blocks.filter((b) => b.id === i).map(() => s))[0]).filter(Boolean);
  const uniq = [...new Set(secs)];
  if (!uniq.length) return '';
  return `<section class="block" id="${id}"><p class="eyebrow">Прейскурант</p><h2>${esc(title)}</h2>
  <p class="block__intro">Актуальні ціни з прайсу клініки. Знижка 10% військовим (у т.ч. ветеранам) і людям похилого віку — на всі послуги, крім акційних.</p>
  ${uniq.map((s) => `<div class="pricegroup"><h3 class="pricegroup__title">${esc(s.title)}<a class="link-arrow small" href="/cini/#${s.id}">у прайсі ${icon('arrow')}</a></h3><div class="pricelist" style="border-top-color:var(--line-strong)">${priceBlocks(s.blocks, { ids: false })}</div></div>`).join('')}
  </section>`;
}

export function priceBlocks(blocks, { ids = true } = {}) {
  let out = '';
  blocks.forEach((b, i) => {
    if (b.type === 'sub') {
      const next = blocks[i + 1];
      if (next && next.type === 'sub' && !b.id) return; // empty duplicate heading
      out += `<div class="prow prow--sub"${b.id && ids ? ` id="${attr(b.id)}"` : ''}><span class="prow__name">${esc(b.title.replace(/:$/, ''))}</span></div>`;
    } else if (b.type === 'table') {
      if (b.rows[0] && /^country$/i.test(b.rows[0][0])) {
        out += `<div class="tablewrap mt-s" tabindex="0" role="region" aria-label="Таблиця (прокручується горизонтально)"><table class="dtable"><thead><tr>${b.rows[0].map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.slice(1).map((r) => `<tr${r[0].includes('DentalKnysh') ? ' class="is-highlight"' : ''}>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      } else out += b.rows.map((r) => priceRow(r[0], r.slice(1).join(' '))).join('');
    } else if (b.type === 'promo') {
      out += `<div class="promo"><span class="promo__tag">${icon('gift')} ${esc(b.title)}</span>${b.lines.map((l) => {
        const m = l.match(/^(.*?)\s+–\s+([\d\s]+(?:євро|грн|евро))\s+–\s+([\d\s]+(?:євро|грн|евро))$/);
        if (m) return `<div class="promo__row"><span class="prow__name">${esc(m[1])}</span><span class="prow__price"><s>${esc(m[2])}</s>${esc(m[3])}</span></div>`;
        return `<div class="promo__row"><span class="prow__name">${esc(l)}</span><span></span></div>`;
      }).join('')}</div>`;
    } else if (b.type === 'note') out += `<p class="price-note">${esc(b.title)}</p>`;
  });
  return out;
}

export function doctorCard(d, { compact = false } = {}) {
  const prof = PROFILE[d.id];
  const tags = docTags(d).join(' ');
  const name = prof ? `<a href="${prof}">${esc(d.name)}</a>` : esc(d.name);
  const since = d.since ? `Практикує з ${d.since} р.` : d.experience ? `Досвід: ${d.experience}` : '';
  if (compact) return `<article class="doc doc--row"><div class="doc__photo">${img(d.photo, { sizes: '84px', max: 480 })}</div><div><p class="doc__role">${esc(d.role)}</p><h3>${name}</h3></div></article>`;
  return `<article class="doc" data-tags="${tags}" id="doc-${d.id}">
    <div class="doc__photo">${img(d.photo, { sizes: '(min-width: 1100px) 22vw, (min-width: 640px) 45vw, 92vw', max: 1200 })}${d.rating ? `<span class="doc__rating">${icon('star')} ${esc(d.rating)} / 10</span>` : ''}</div>
    <p class="doc__role">${esc(d.role)}</p>
    <h3>${name}</h3>
    <p class="doc__meta">${esc((d.specialization || []).join(', '))}${since ? `<br>${esc(since)}` : ''}</p>
    ${!prof && d.bio?.length ? `<details class="doc__more" style="margin-top:10px;position:relative;z-index:1"><summary class="link-arrow small" style="cursor:pointer;list-style:none">Про лікаря ${icon('chev')}</summary><div class="small muted" style="margin-top:8px">${para(d.bio)}</div></details>` : ''}
  </article>`;
}
function docTags(d) {
  const s = (d.specialization || []).join(' ') + ' ' + d.role;
  const t = [];
  if (/хірург|імплант/i.test(s)) t.push('surgery');
  if (/ортопед/i.test(s)) t.push('prosth');
  if (/ендодонт/i.test(s)) t.push('endo');
  if (/терапевт/i.test(s)) t.push('therapy');
  if (/ортодонт/i.test(s)) t.push('ortho');
  if (/гнатолог/i.test(s)) t.push('gnato');
  if (/дитяч/i.test(s)) t.push('kids');
  if (d.group === 'hygienist' || /гігієн/i.test(s)) t.push('hygiene');
  return t;
}

function doctorsBlock(ids = [], exclude, id = 'likari') {
  const list = ids.filter((i) => i !== exclude).map((i) => DOC[i]).filter(Boolean);
  if (!list.length) return '';
  return `<section class="block" id="${id}"><p class="eyebrow">Лікарі напряму</p><h2>${list.length > 1 ? 'Хто проводить лікування' : 'Лікар, який веде напрям'}</h2><div class="doctors" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr))">${list.map((d) => doctorCard(d)).join('')}</div></section>`;
}

export function faqBlock(faq = [], { title = 'Часті запитання', id = 'faq', layout = false } = {}) {
  if (!faq.length) return '';
  const items = `<div class="faq">${faq.map((f, i) => `<details${i === 0 && !layout ? ' open' : ''}><summary>${esc(plain(f.q))}<span class="pm" aria-hidden="true"></span></summary><div class="faq__a">${para(f.a)}</div></details>`).join('')}</div>`;
  if (layout) return `<div class="faq-layout"><div class="sh"><p class="eyebrow">FAQ</p><h2>${esc(title)}</h2><p class="sh__note">Не знайшли відповідь? Зателефонуйте: <a href="${phone.href}">${esc(phone.display)}</a></p></div>${items}</div>`;
  return `<section class="block" id="${id}"><p class="eyebrow">FAQ</p><h2>${esc(title)}</h2>${items}</section>`;
}
export const faqLd = (faq) => (faq?.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: plain(f.q), acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) } : null);

function relatedBlock(paths = []) {
  const list = paths.map((p) => href(p)).filter((p) => REGISTRY[p]);
  if (!list.length) return '';
  return `<section class="section section--mist" aria-labelledby="rel-title"><div class="container"><div class="sh sh--split"><h2 id="rel-title">Дивіться також</h2></div><div class="related" data-reveal-stagger>${list.slice(0, 6).map((p) => `<a class="rel" href="${p}"><span><small>${esc(REGISTRY[p].label || '')}</small><b>${esc(REGISTRY[p].title)}</b></span>${icon('arrow')}</a>`).join('')}</div></div></section>`;
}

function toc(p, extra = []) {
  const items = [...(p.sections || []).filter((s) => s.title && s.id && s.type !== 'callout').map((s) => [s.id, plain(s.title)]), ...extra];
  if (items.length < 4) return '';
  return `<aside class="toc" aria-label="Зміст сторінки" data-spy><p>Зміст</p><ol>${items.map(([id, t]) => `<li><a href="#${attr(id)}">${esc(t)}</a></li>`).join('')}</ol><div class="toc-cta"><b>Потрібна консультація?</b>Лікар огляне, проведе діагностику та запропонує 2–3 плани лікування.<a class="btn btn--primary btn--sm" href="#booking">Записатися</a></div></aside>`;
}

/* ---------- Generic content page (services, info, promo, gallery, price pages) ---------- */
export function contentPage(p) {
  const pid = (p.sections || []).some((s) => s.id === 'ciny') ? 'prais' : 'ciny';
  const priceHtml = priceBlock(p.priceRefs || [], { id: pid, title: pid === 'prais' ? 'Прайс' : 'Ціни' });
  const did = (p.sections || []).some((s) => s.id === 'likari') ? 'komanda' : 'likari';
  const docs = doctorsBlock(p.doctors || [], p.doctorId, did);
  const faq = faqBlock(p.faq || []);
  const extra = [];
  if (priceHtml) extra.push([pid, pid === 'prais' ? 'Прайс' : 'Ціни']);
  if (docs) extra.push([did, 'Лікарі']);
  if (faq) extra.push(['faq', 'Часті запитання']);
  const tocHtml = p.toc !== false ? toc(p, extra) : '';
  const body = `${pageHero(p)}
<section class="section" style="padding-top:clamp(48px,6vw,88px)"><div class="container">
  <div class="page-body${tocHtml ? ' has-toc' : ''}">
    ${tocHtml}
    <div class="content-col">
      ${renderSections(p.sections)}
      ${priceHtml}
      ${docs}
      ${faq}
    </div>
  </div>
</div></section>
${relatedBlock(p.related)}`;
  const ld = [orgLd(), crumbsLd(p.breadcrumb, p.h1, p.path)];
  const f = faqLd(p.faq); if (f) ld.push(f);
  if (p.kind === 'service') ld.push({ '@context': 'https://schema.org', '@type': 'MedicalProcedure', name: p.h1, description: truncate(p.metaDescription || p.lead, 300), url: SITE_URL + p.path, provider: { '@id': SITE_URL + '/#clinic' } });
  return page({ ...p, ogImage: p.heroImage?.src, jsonld: ld }, body, { booking: { title: p.cta?.title || 'Запишіться на консультацію', text: p.cta?.text || 'Лікар оцінить ситуацію та запропонує рішення.', service: CAT[p.category]?.service || '' } });
}

/* ---------- Doctor profile ---------- */
export function doctorPage(p) {
  const d = DOC[p.doctorId];
  if (!d) return contentPage(p);
  const rows = [
    ['Посада', d.role],
    ['Спеціалізація', (d.specialization || []).join(', ')],
    d.since && ['Практикує з', `${d.since} р.${d.experience ? ` (${d.experience})` : ''}`],
    !d.since && d.experience && ['Досвід', d.experience],
    d.education && ['Освіта', d.education],
    d.languages?.length && ['Мови', d.languages.join(', ')],
    d.rating && ['Рейтинг клініки', `${d.rating} з 10`],
  ].filter(Boolean);
  const photo = p.heroImage?.src ? p.heroImage : d.photo;
  const priceHtml = priceBlock(p.priceRefs || []);
  const faq = faqBlock(p.faq || []);
  const body = `<section class="phero phero--plain"><div class="container">${crumbs(p.breadcrumb || [{ label: 'Лікарі', href: '/likari-stomatologiyi-dentalknysh-lviv/' }], d.name)}
  <div class="dprofile">
    <aside class="dprofile__aside">
      <div class="dprofile__photo">${img(photo, { sizes: '(min-width: 960px) 36vw, 92vw', eager: true })}</div>
      <dl class="dlist">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <a class="btn btn--primary btn--block" href="/zapysatysya-do-stomatologa/?doctor=${encodeURIComponent(d.name)}#booking">Записатися до лікаря ${icon('arrow')}</a>
    </aside>
    <div class="content-col">
      <p class="eyebrow">${esc(p.eyebrow || d.role)}</p>
      <h1 style="max-width:20ch">${esc(p.h1)}</h1>
      ${p.lead ? `<p class="lead">${md(p.lead)}</p>` : ''}
      ${facts(p.facts)}
      <div class="mt-l">${renderSections(p.sections)}${priceHtml}${faq}</div>
    </div>
  </div></div></section>
  ${relatedBlock(p.related)}`;
  const ld = [orgLd(), crumbsLd(p.breadcrumb || [{ label: 'Лікарі', href: '/likari-stomatologiyi-dentalknysh-lviv/' }], d.name, p.path),
    { '@context': 'https://schema.org', '@type': 'Physician', name: d.name, jobTitle: d.role, image: SITE_URL + imgFull(photo.src, 1200), worksFor: { '@id': SITE_URL + '/#clinic' }, knowsLanguage: d.languages, url: SITE_URL + p.path }];
  const f = faqLd(p.faq); if (f) ld.push(f);
  return page({ ...p, ogImage: photo.src, ogType: 'profile', jsonld: ld }, body, { booking: { title: p.cta?.title || `Запис до лікаря: ${d.name}`, text: p.cta?.text || 'Адміністратор підбере зручний час візиту.' } });
}

/* ---------- Doctors hub ---------- */
export function doctorsHub(path) {
  const p = { path, h1: 'Лікарі DentalKnysh', metaTitle: 'Лікарі стоматології DentalKnysh у Львові', metaDescription: 'Лікарі стоматології DentalKnysh у Львові: хірурги-імплантологи, ортопеди, ендодонтисти, ортодонти, гнатолог, терапевти та гігієністи. Рейтинги, досвід, запис.' };
  const filters = [['all', 'Усі'], ['surgery', 'Хірурги та імплантологи'], ['prosth', 'Ортопеди'], ['endo', 'Ендодонтисти'], ['therapy', 'Терапевти'], ['ortho', 'Ортодонти'], ['gnato', 'Гнатолог'], ['kids', 'Дитячий лікар'], ['hygiene', 'Гігієністи']];
  const count = (f) => (f === 'all' ? DOCTORS.length : DOCTORS.filter((d) => docTags(d).includes(f)).length);
  const body = `<section class="phero phero--plain"><div class="container">${crumbs([], 'Лікарі')}
    <div class="sh sh--split" style="margin-bottom:0"><div><p class="eyebrow">Команда клініки</p><h1 style="max-width:16ch">Лікарі стоматології DentalKnysh</h1></div>
    <p class="sh__note">Усі лікарі DentalKnysh мають досвід, уважні до пацієнтів, дотримуються європейських протоколів лікування та щороку проходять курси підвищення кваліфікації.</p></div>
  </div></section>
  <section class="section" style="padding-top:8px"><div class="container">
    <div class="filters" data-doc-filter role="group" aria-label="Фільтр за спеціалізацією">${filters.filter(([f]) => count(f)).map(([f, l], i) => `<button class="chip" type="button" data-filter="${f}" aria-pressed="${i === 0}">${esc(l)} <small>${count(f)}</small></button>`).join('')}</div>
    <h2 class="sr-only">Наші лікарі</h2>
    <div class="doctors">${DOCTORS.map((d) => doctorCard(d)).join('')}</div>
  </div></section>
  <section class="section section--mist"><div class="container"><div class="textimg has-img" style="align-items:center">
    <div class="prose"><p class="eyebrow">Прозорість</p><h2>Як ми рахуємо рейтинги</h2><p>Кожні пів року лікарі стоматології DentalKnysh проходять кваліфікацію. У рейтинг зараховуються курси підвищення кваліфікації. Також на рейтинг впливають відгуки пацієнтів.</p><p>Стоматолог повинен мати високий рейтинг обслуговування пацієнтів і позитивні відгуки про свою роботу. Сподіваємось, ця інформація допоможе вам обрати лікаря.</p><p><a class="link-arrow" href="/vidguki/">Відгуки про роботу наших лікарів ${icon('arrow')}</a></p></div>
    <div class="quote"><p>Дбаємо про здоров’я зубів та створюємо гарні посмішки.</p><cite>— Головний лікар, Книш І. І.</cite></div>
  </div></div></section>`;
  return page({ ...p, jsonld: [orgLd(), crumbsLd([], 'Лікарі', path)] }, body, { booking: { title: 'Запишіться до лікаря DentalKnysh', text: 'Не знаєте, до кого саме? Адміністратор підбере лікаря відповідно до вашого запиту.' } });
}

/* ---------- Prices ---------- */
const LEGACY_ANCHORS = { 'stomatologiya-lviv-ciny': ['terapevtychna-stomatologiya-ciny'], 'koronky-viniry-protezy-na-zuby-lviv-ciny': ['koronky-na-zuby-lviv-ciny'] };
export function pricesPage(path) {
  const p = { path, h1: 'Ціни на стоматологічні послуги', metaTitle: 'Ціни стоматологія Львів — прайс DentalKnysh', metaDescription: 'Прайс стоматології DentalKnysh у Львові: імплантація, вініри, лікування каналів під мікроскопом, брекети, елайнери, гігієна, КТ. Гарантія на матеріали та роботи.' };
  // merge empty wrapper section "implant-zuba-cina" with the following one
  const secs = [];
  for (let i = 0; i < PRICES.length; i++) {
    const s = PRICES[i];
    if (!s.blocks.length && PRICES[i + 1]) { secs.push({ ...PRICES[i + 1], id: s.id, alias: PRICES[i + 1].id, title: s.title }); i++; continue; }
    secs.push(s);
  }
  const short = (t) => t.replace(/^(Естетична стоматологія|Терапевтична стоматологія|Ендодонтична стоматологія|Хірургічна стоматологія|Ортопедична стоматологія|Ортодонтична стоматологія):\s*/i, '').replace(/^./, (c) => c.toUpperCase());
  const nav = `<nav class="pnav" aria-label="Розділи прайсу" data-spy><p class="pnav__title">Розділи прайсу</p><ol>${secs.map((s) => `<li><a href="#${s.id}">${esc(short(s.title))}</a></li>`).join('')}</ol></nav>`;
  const body = `<section class="phero"><div class="container">${crumbs([], 'Ціни')}
    <div class="phero__grid has-media" style="align-items:end"><div><p class="eyebrow">Прейскурант · оновлено 20.11.2026</p><h1>Ціни на стоматологічні послуги</h1>
    <p class="lead">У нас власне приміщення, тому ціни клініки нижчі за ринкові. Надаємо гарантію на матеріали та роботи — позначено в прайсі.</p>
    <div class="btn-row"><a class="btn btn--primary" href="#booking">Записатися на консультацію ${icon('arrow')}</a><a class="btn btn--outline" href="/calkulator-vartosti-implantacii-zubiv-pid-kluch/">${icon('calc')} Калькулятор імплантації</a></div></div>
    <div class="grid" style="--g:12px">
      <div class="callout">${icon('percent')}<div><p class="callout__title">Знижка 10%</p><p>Військовим з дійсним посвідченням (у т.ч. ветеранам) та людям похилого віку з пенсійним посвідченням або посвідченням ветерана праці — на всі послуги, крім акційних. <a href="/cini/prays-na-stomatologichni-poslugy/">Детальніше</a></p></div></div>
      <div class="callout callout--promo">${icon('gift')}<div><p class="callout__title">Зафіксуйте ціну</p><p>Залиште заявку зараз: якщо ціни піднімуться, а ви зможете прийти лише через місяць, для вас діятимуть ціни до підвищення.</p></div></div>
    </div></div>
  </div></section>
  <section class="section" style="padding-top:clamp(40px,5vw,72px)"><div class="container"><div class="prices-layout">
    ${nav}
    <div class="content-col">
      <div class="psearch">${icon('search')}<label class="sr-only" for="price-search">Пошук послуги в прайсі</label><input id="price-search" type="search" placeholder="Знайти послугу: наприклад, «вінір», «канал», «КТ»…" autocomplete="off"></div>
      <p class="psearch__empty">Нічого не знайдено. Спробуйте інше слово або <a href="#booking">запитайте адміністратора</a>.</p>
      ${secs.map((s) => `<section class="psection" id="${s.id}" aria-labelledby="h-${s.id}">${s.alias ? `<span id="${s.alias}"></span>` : ''}${(LEGACY_ANCHORS[s.id] || []).map((a) => `<span id="${a}"></span>`).join('')}<h2 id="h-${s.id}">${esc(short(s.title))}</h2><div class="pricelist">${priceBlocks(s.blocks)}</div></section>`).join('')}
      <div class="mt-l grid" style="--g:16px">
        <p class="price-note">Ціни в євро — оплата здійснюється в гривнях за курсом на дату оплати. Враховуйте, будь ласка, в загальну вартість ціну консультації. Стоматологічні товари для догляду можна подивитися й замовити на рецепції.</p>
      </div>
    </div>
  </div></div></section>
  <section class="section section--mist"><div class="container">
    <div class="sh sh--split"><div><p class="eyebrow">Для застрахованих пацієнтів</p><h2>Обслуговуємо страхові поліси</h2></div><p class="sh__note">Для осіб, застрахованих за програмами медичного страхування, клініка надає весь пакет документів для виплати за страховкою — в Україні та за кордоном.</p></div>
    <ol class="cards" style="list-style:none;padding:0;margin:0">${['Рахунок на оплату наданих медичних послуг', 'Акт виконаних робіт з докладним описом наданих медичних послуг та їхньої вартості', 'Фіскальний чек, що підтверджує оплату наданих медичних послуг', 'Копія установчих документів'].map((t, i) => `<li class="card"><span class="card__n">${String(i + 1).padStart(2, '0')}</span><p style="color:var(--ink)">${esc(t)}</p></li>`).join('')}</ol>
  </div></section>`;
  return page({ ...p, jsonld: [orgLd(), crumbsLd([], 'Ціни', path)] }, body, { scripts: [], booking: { title: 'Отримайте точний кошторис', text: 'Точну вартість лікар визначає після огляду й діагностики. Консультація з планом лікування та кошторисом — 700 грн.' } });
}

/* ---------- Contacts ---------- */
export function contactsPage(p) {
  const a = SITE.address;
  const gallery = (p.sections || []).find((s) => s.type === 'gallery');
  const body = `<section class="phero phero--plain"><div class="container">${crumbs([], 'Контакти')}
    <div class="sh sh--split" style="margin-bottom:0"><div><p class="eyebrow">Стоматологія DentalKnysh у Львові</p><h1>Контакти</h1></div><p class="sh__note">${esc(SITE.license)}</p></div></div></section>
  <section class="section" style="padding-top:16px"><div class="container contacts">
    <div>
      <div class="cinfo">
        <div class="cinfo__row"><span class="dir__icon">${icon('phone')}</span><div><small>Телефон · Viber · Telegram · WhatsApp</small><a href="${phone.href}">${esc(phone.display)}</a><p><a style="font-size:.9rem;font-family:var(--f-body);font-weight:500;color:var(--brand-700)" href="viber://chat?number=%2B380636798196">Viber</a> · <a style="font-size:.9rem;font-family:var(--f-body);font-weight:500;color:var(--brand-700)" href="https://t.me/+380636798196" target="_blank" rel="noopener">Telegram</a> · <a style="font-size:.9rem;font-family:var(--f-body);font-weight:500;color:var(--brand-700)" href="https://wa.me/380636798196" target="_blank" rel="noopener">WhatsApp</a></p></div></div>
        <div class="cinfo__row"><span class="dir__icon">${icon('pin')}</span><div><small>Адреса</small><b>${esc(a.full)}</b><p>${esc(a.landmark.replace(/^./, (c) => c.toUpperCase()))}.</p><p><a class="link-arrow small" href="${attr(SITE.map.url)}" target="_blank" rel="noopener">Прокласти маршрут у Google Maps ${icon('external')}</a></p></div></div>
        <div class="cinfo__row"><span class="dir__icon">${icon('clock')}</span><div><small>Графік роботи</small><ul class="hours"><li><span>Понеділок – п’ятниця</span><span>09:00–20:00</span></li><li><span>Субота</span><span>09:00–15:00</span></li><li><span>Неділя</span><span>вихідний</span></li></ul><p style="margin-top:8px"><span class="open-now" data-open-now hidden></span></p><p>${esc(SITE.schedule.blackout)}.</p></div></div>
        <div class="cinfo__row"><span class="dir__icon">${icon('mail')}</span><div>${SITE.emails.map((e) => `<small>${esc(e.purpose)}</small><a href="mailto:${attr(e.email)}" style="display:block;margin-bottom:10px">${esc(e.email)}</a>`).join('')}</div></div>
        <div class="cinfo__row"><span class="dir__icon">${icon('tram')}</span><div><small>Як дістатися</small><b>${esc(a.transport)}</b></div></div>
        <div class="cinfo__row"><span class="dir__icon">${icon('car')}</span><div><small>Паркування</small><b>${esc(a.parking)}</b></div></div>
        <div class="cinfo__row"><span class="dir__icon">${icon('wheel')}</span><div><small>Доступність</small><b>${esc(a.accessibility)}</b><p><a href="/stomatologia-lviv/stomatologiya-dlya-invalidiv-na-vizkah/">Детальніше про доступність клініки</a></p></div></div>
      </div>
      <div class="chips-links">${SITE.social.map((s) => `<a class="btn btn--outline btn--sm" href="${attr(s.href)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('')}</div>
    </div>
    <div>
      <div class="map" data-map="${attr(SITE.map.embed)}" style="aspect-ratio:1/1">${img(SITE.map.image, { sizes: '(min-width: 960px) 45vw, 92vw' })}<button class="btn btn--white map__btn" type="button">${icon('pin')} Показати інтерактивну карту</button></div>
      ${p.heroImage ? `<figure class="gitem mt-s"><button type="button" data-full="${attr(imgFull(p.heroImage.src))}" data-group="contacts" data-caption="${attr(p.heroImage.alt)}" aria-label="Збільшити фото: ${attr(p.heroImage.alt)}">${img(p.heroImage, { sizes: '(min-width: 960px) 45vw, 92vw' })}</button><figcaption>${esc(p.heroImage.alt)}</figcaption></figure>` : ''}
    </div>
  </div></section>
  ${gallery ? `<section class="section section--mist"><div class="container"><div class="sh sh--split"><h2>${esc(gallery.title)}</h2><p class="sh__note">Вхід без порогів, з вулиці Стуса.</p></div><div class="gallery">${galleryItems(gallery.items, 'find')}</div></div></section>` : ''}`;
  return page({ ...p, h1: 'Контакти', jsonld: [orgLd(), crumbsLd([], 'Контакти', p.path)] }, body, { booking: { title: 'Записатися на прийом', text: 'Залиште номер — адміністратор зателефонує в робочий час.' } });
}

/* ---------- Blog ---------- */
const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
export const fmtDate = (d) => { if (!d) return ''; const [y, m, dd] = d.split('-').map(Number); return `${dd} ${MONTHS[m - 1]} ${y}`; };

export function blogList(articles, pageNo, pages, paths) {
  const path = paths[pageNo - 1];
  const p = { path, h1: 'Блог DentalKnysh', metaTitle: pageNo > 1 ? `Блог DentalKnysh — сторінка ${pageNo}` : 'Блог стоматології DentalKnysh', metaDescription: 'Корисні статті від лікарів DentalKnysh: імплантація, вініри, брекети, гігієна, лікування ясен і каналів, догляд за зубами дітей і дорослих.' };
  const body = `<section class="phero phero--plain"><div class="container">${crumbs(pageNo > 1 ? [{ label: 'Блог', href: '/blog/' }] : [], pageNo > 1 ? `Сторінка ${pageNo}` : 'Блог')}
    <div class="sh sh--split" style="margin-bottom:0"><div><p class="eyebrow">Корисне від лікарів</p><h1>Блог DentalKnysh</h1></div><p class="sh__note">Пояснюємо простими словами, як працюють сучасні методи лікування, скільки це коштує і як доглядати за зубами.</p></div></div></section>
  <section class="section" style="padding-top:8px"><div class="container">
    <h2 class="sr-only">Статті</h2>
    <div class="posts">${articles.map(postCard).join('')}</div>
    ${pages > 1 ? `<nav class="pager" aria-label="Сторінки блогу">${paths.map((u, i) => (i + 1 === pageNo ? `<span aria-current="page">${i + 1}</span>` : `<a href="${u}">${i + 1}</a>`)).join('')}</nav>` : ''}
  </div></section>`;
  return page({ ...p, jsonld: [orgLd(), crumbsLd([], 'Блог', path)] }, body);
}
export function postCard(a) {
  return `<article class="post"><div class="post__img">${a.cover ? img({ src: a.cover, alt: '' }, { sizes: '(min-width: 1100px) 30vw, (min-width: 640px) 45vw, 92vw', max: 1200 }) : ''}</div><p class="post__meta">${fmtDate(a.published)}${a.words ? ` · ${Math.max(1, Math.round(a.words / 180))} хв читання` : ''}</p><h3><a href="${a.path}">${esc(a.title)}</a></h3><p>${esc(truncate(a.metaDescription || '', 170))}</p></article>`;
}

export function articlePage(a, { related = [], legal = false } = {}) {
  let html = a.html;
  html = html.replace(/<a\b[^>]*>(\s|&nbsp;)*<\/a>/g, ' ');
  // keep heading levels sequential (h1 → h2 → h3) without changing the order of the source text
  { let prev = 1; html = html.replace(/<(\/?)h([2-6])(\b[^>]*)>/g, (m, close, l, rest) => { l = +l; if (close) return `</h${prev}>`; prev = Math.min(l, prev + 1); return `<h${prev}${rest}>`; }); }
  // remove the first figure if it is the cover (avoid duplicates)
  if (a.cover) html = html.replace(new RegExp(`^<figure><img src="${a.cover.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*></figure>`), '');
  // responsive images inside article body
  html = html.replace(/<img src="([^"]+)" alt="([^"]*)">/g, (_, src, alt) => `<button type="button" class="gitem" style="border:0;padding:0;background:none;display:block;width:100%;cursor:zoom-in" data-full="${attr(imgFull(src))}" data-group="art" data-caption="${alt}" aria-label="Збільшити фото${alt ? `: ${alt}` : ''}">${img({ src, alt: alt.replace(/&quot;/g, '"') }, { sizes: '(min-width: 1100px) 720px, 92vw' })}</button>`);
  html = html.replace(/<a href="(#form[^"]*)"/g, '<a href="#booking"').replace(/<a href="(\/[^"]*)"/g, (m, u) => `<a href="${href(u)}"`).replace(/<a href="(https?:[^"]+)"/g, (m, u) => (/dentalknysh\.com\.ua/.test(u) && !/academy|store/.test(u) ? `<a href="${href(u)}"` : `<a href="${u}" target="_blank" rel="noopener"`));
  html = html.replace(/<table>/g, '<div class="tablewrap" tabindex="0" role="region" aria-label="Таблиця (прокручується горизонтально)"><table class="dtable">').replace(/<\/table>/g, '</table></div>');
  const isBlog = !legal;
  const crumbsList = legal ? [] : [{ label: 'Блог', href: '/blog/' }];
  const p = { path: a.path, h1: a.title, metaTitle: a.metaTitle || a.title, metaDescription: a.metaDescription, ogImage: a.cover };
  const body = `<article>
  <header class="article-hero"><div class="container">${crumbs(crumbsList, a.title)}
    <h1>${esc(a.title)}</h1>
    ${isBlog ? `<div class="article-meta">${a.published ? `<span>${icon('calendar')} ${fmtDate(a.published)}</span>` : ''}<span>${Math.max(1, Math.round(a.words / 180))} хв читання</span><span>Стоматологія DentalKnysh</span></div>` : a.modified ? `<div class="article-meta"><span>Редакція від ${fmtDate(a.modified)}</span></div>` : ''}
  </div></header>
  <div class="container">
    ${isBlog && a.cover ? `<div class="article-cover">${img({ src: a.cover, alt: a.title }, { sizes: '(min-width: 1320px) 1280px, 96vw', eager: true })}</div>` : ''}
    <div class="article-layout" style="padding-bottom:var(--section)">
      <div class="prose" style="max-width:74ch">${html}</div>
      <aside class="article-aside">
        <div class="aside-card aside-card--dark"><h2>Консультація лікаря</h2><p>Огляд, діагностика і 2–3 плани лікування на вибір — під ваш бюджет.</p><a class="btn btn--primary btn--block" href="#booking">Записатися</a><a class="btn btn--ghost-light btn--block mt-s" href="${phone.href}">${icon('phone')} ${esc(phone.display)}</a></div>
        ${related.length ? `<div class="aside-card"><h2>Читайте також</h2><ul class="bullets small">${related.map((r) => `<li><a href="${r.path}">${esc(r.title)}</a></li>`).join('')}</ul></div>` : ''}
      </aside>
    </div>
  </div>
</article>`;
  const ld = [orgLd(), crumbsLd(crumbsList, a.title, a.path)];
  if (isBlog) ld.push({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: a.title, datePublished: a.published || undefined, dateModified: a.modified || undefined, image: a.cover ? SITE_URL + imgFull(a.cover, 1200) : undefined, publisher: { '@id': SITE_URL + '/#clinic' }, mainEntityOfPage: SITE_URL + a.path, inLanguage: 'uk' });
  return page({ ...p, ogType: isBlog ? 'article' : 'website', jsonld: ld }, body);
}

/* ---------- Simple utility pages ---------- */
export function bookingPage(path) {
  const p = { path, h1: 'Записатися до стоматолога', metaTitle: 'Записатися до лікаря стоматолога у Львові', metaDescription: 'Запис на прийом або консультацію до стоматолога DentalKnysh у Львові, вул. Стуса, 24: онлайн-форма, телефон, Viber, Telegram, WhatsApp.' };
  const body = `<section class="phero"><div class="container">${crumbs([], 'Запис на прийом')}
  <div class="cta__grid" style="display:grid;gap:40px"><div>
    <p class="eyebrow">${esc(SITE.address.full)}</p><h1>Записатися до стоматолога</h1>
    <p class="lead">Записатися на прийом або консультацію можна у формі, за телефоном або в месенджері — як вам зручніше.</p>
    <div class="cinfo mt-m">
      <div class="cinfo__row"><span class="dir__icon">${icon('phone')}</span><div><small>Телефон</small><a href="${phone.href}">${esc(phone.display)}</a></div></div>
      <div class="cinfo__row"><span class="dir__icon">${icon('chat')}</span><div><small>Месенджери</small><b><a href="viber://chat?number=%2B380636798196">Viber</a> · <a href="https://t.me/+380636798196" target="_blank" rel="noopener">Telegram</a> · <a href="https://wa.me/380636798196" target="_blank" rel="noopener">WhatsApp</a></b></div></div>
      <div class="cinfo__row"><span class="dir__icon">${icon('clock')}</span><div><small>Графік</small><b>Пн–Пт 9:00–20:00 · Сб 9:00–15:00</b></div></div>
    </div>
  </div><div id="booking">${bookingForm({ id: 'booking-page-form', level: 'h2' })}</div></div>
  </div></section>`;
  return page({ ...p, jsonld: [orgLd()] }, body, { booking: false });
}

export function thanksPage(path) {
  const p = { path, h1: 'Дякуємо за заявку!', metaTitle: 'Дякуємо за заявку', metaDescription: 'Заявку надіслано. Адміністратор DentalKnysh зв’яжеться з вами найближчим часом.', noindex: true };
  const body = `<section class="notfound"><div class="container container--narrow">${icon('check', 'accent')}<h1>Дякуємо! Вашу заявку надіслано</h1><p class="lead" style="margin-inline:auto">Адміністратор зв’яжеться з вами якнайшвидше. Якщо заявка надійшла в неробочий час — у найближчу робочу годину.</p><div class="btn-row" style="justify-content:center;margin-top:28px"><a class="btn btn--primary" href="/">На головну</a><a class="btn btn--outline" href="/zapytannya-ta-vidpovidi-po-stomatologii/">Часті запитання</a><a class="btn btn--outline" href="/blog/">Блог</a></div></div></section>`;
  return page(p, body, { booking: false });
}

export function notFoundPage() {
  const p = { path: '/404.html', h1: 'Сторінку не знайдено', metaTitle: 'Сторінку не знайдено', metaDescription: 'Сторінку не знайдено. Перейдіть на головну або скористайтеся меню.', noindex: true };
  // Illustrated 404: the "0" is a missing tooth — an implant is already in place and the crown is on its way.
  const links = [
    ['Усі послуги', '/vsi-poslugi/'],
    ['Імплантація', '/implantaciya-zybiv/'],
    ['Вініри', '/viniry/'],
    ['Дитяча стоматологія', '/dytyachiy-stomatolog-lviv/'],
    ['Лікарі', '/likari-stomatologiyi-dentalknysh-lviv/'],
    ['Ціни', '/cini/'],
    ['Калькулятор імплантації', '/calkulator-vartosti-implantacii-zubiv-pid-kluch/'],
    ['Контакти', '/kontakty/'],
  ];
  const body = `<style>
.dk404{position:relative;overflow:hidden;padding:clamp(48px,7vw,104px) 0 clamp(64px,8vw,120px);background:linear-gradient(180deg,#fff 0%,var(--brand-50) 100%)}
.dk404__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(32px,5vw,72px);align-items:center}
.dk404__title{margin:0 0 .5em;font-size:clamp(2rem,1.4rem + 2.5vw,3.35rem);line-height:1.06}
.dk404__title span{color:var(--brand)}
.dk404 .lead{margin:0}
.dk404 .btn-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.dk404__label{margin:34px 0 12px;font-family:var(--f-display);font-size:.75rem;font-weight:650;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.dk404__links{display:flex;flex-wrap:wrap;gap:8px}
.dk404__links .chip{text-decoration:none}
.dk404__links .chip:hover{border-color:var(--brand-600);color:var(--brand-700)}
.dk404__phone{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:26px 0 0;color:var(--muted);font-size:var(--fs-sm)}
.dk404__phone a{display:inline-flex;align-items:center;gap:8px;font-family:var(--f-display);font-weight:700;font-size:1.1rem;color:var(--ink);text-decoration:none}
.dk404__phone a .icon{color:var(--brand)}
.dk404__phone a:hover{color:var(--brand-700)}

.dk404__art{position:relative;width:100%;max-width:580px;justify-self:center;padding-bottom:96px}
.dk404__art svg{width:100%;height:auto;background:none}
.dk404__crown{animation:dk404Place 4.2s cubic-bezier(.45,0,.3,1) infinite}
.dk404__guide{animation:dk404Guide 4.2s ease-in-out infinite}
.dk404__spark{transform-box:fill-box;transform-origin:center;animation:dk404Twinkle 2.6s ease-in-out infinite}
.dk404__spark--b{animation-delay:-.9s}
.dk404__spark--c{animation-delay:-1.7s}
.dk404__card{position:absolute;left:0;bottom:0;width:min(300px,66%);background:#fff;border:1px solid var(--line);border-radius:var(--r-lg);box-shadow:var(--shadow);padding:16px 18px;font-size:.875rem;line-height:1.45}
.dk404__card h2{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:.72rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--brand-700)}
.dk404__card h2 .icon{width:18px;height:18px}
.dk404__card dl{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;margin:0}
.dk404__card dt{color:var(--muted)}
.dk404__card dd{margin:0;font-weight:600;color:var(--ink)}
.dk404__card dd.is-ok{color:var(--ok)}

@keyframes dk404Place{0%,100%{transform:translateY(0)}45%,60%{transform:translateY(22px)}}
@keyframes dk404Guide{0%,100%{opacity:.9}45%,60%{opacity:.25}}
@keyframes dk404Twinkle{0%,100%{transform:scale(.6);opacity:.35}50%{transform:scale(1);opacity:1}}
@media (max-width:960px){.dk404__grid{grid-template-columns:minmax(0,1fr)}.dk404__art{max-width:540px}}
@media (max-width:560px){
  .dk404 .btn-row .btn{flex:1 1 100%}
  .dk404__art{padding-bottom:0}
  .dk404__card{position:relative;width:100%;margin-top:-8px}
}
@media (prefers-reduced-motion:reduce){.dk404__crown,.dk404__guide,.dk404__spark{animation:none}}
</style>
<section class="dk404" aria-labelledby="dk404-title"><div class="container dk404__grid">
  <div class="dk404__text">
    <p class="eyebrow">Помилка 404</p>
    <h1 class="dk404__title" id="dk404-title">Цієї сторінки бракує, <span>як зуба в усмішці</span></h1>
    <p class="lead">Не хвилюйтеся: заповнювати прогалини — наша спеціалізація. Можливо, сторінку перенесено або в адресі є помилка. Почніть з головної або оберіть потрібний розділ.</p>
    <div class="btn-row"><a class="btn btn--primary" href="/">На головну ${icon('arrow')}</a><a class="btn btn--outline" href="/zapysatysya-do-stomatologa/">Записатися на консультацію</a></div>
    <p class="dk404__label">Популярні розділи</p>
    <nav class="dk404__links" aria-label="Популярні розділи">${links.map(([t, h]) => `<a class="chip" href="${h}">${t}</a>`).join('')}</nav>
    <p class="dk404__phone">Підкажемо телефоном: <a href="${phone.href}">${icon('phone')}${phone.display}</a></p>
  </div>
  <div class="dk404__art" aria-hidden="true">
    <svg viewBox="0 0 560 430" focusable="false">
      <defs>
        <linearGradient id="dk404Enamel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E7F3FB"/></linearGradient>
        <linearGradient id="dk404Ti" x1="0" x2="1"><stop offset="0" stop-color="#8E959B"/><stop offset=".45" stop-color="#D5DADE"/><stop offset="1" stop-color="#7C8389"/></linearGradient>
        <linearGradient id="dk404Gum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3C4C7"/><stop offset="1" stop-color="#E9A9AE"/></linearGradient>
      </defs>
      <!-- backdrop: brand rings like the hero -->
      <circle cx="280" cy="206" r="186" fill="#F2F8FC"/>
      <g fill="none" stroke="#C9E7F9" stroke-width="1.5"><circle cx="280" cy="206" r="204"/><path d="M40 120c60-70 170-96 260-70"/></g>

      <!-- 4 _ 4 -->
      <g font-family="Montserrat,Arial,sans-serif" font-weight="800" font-size="206" text-anchor="middle" letter-spacing="-4">
        <text x="112" y="318" fill="#3E3F3A">4</text>
        <text x="448" y="318" fill="#2B96CC">4</text>
      </g>

      <!-- implant in the gum -->
      <g>
        <path d="M262 262h36l-3 10h-30z" fill="url(#dk404Ti)"/>
        <rect x="268" y="244" width="24" height="20" rx="3" fill="url(#dk404Ti)"/>
        <path d="M264 272h32l-2 54h-28z" fill="url(#dk404Ti)"/>
        <g stroke="#6C7378" stroke-width="2.4" stroke-linecap="round"><path d="M262 282h36M263 294h34M264 306h32M266 318h28"/></g>
        <path d="M266 326l14 14 14-14z" fill="url(#dk404Ti)"/>
      </g>
      <path d="M196 300c22-14 50-14 70-4 9 5 19 5 28 0 20-10 48-10 70 4v36c0 8-6 14-14 14H210c-8 0-14-6-14-14z" fill="url(#dk404Gum)"/>
      <path d="M208 304c18-8 36-8 52-2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>

      <!-- guide arrows -->
      <g class="dk404__guide" fill="none" stroke="#2B96CC" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2 7"><path d="M232 176v50M328 176v50"/></g>

      <!-- the crown = the missing 0 -->
      <g class="dk404__crown">
        <path d="M280 116c-14-10-28-14-44-10-22 6-30 26-26 50 3 18 10 30 16 46 4 10 8 20 14 26 4 4 10 6 16 4l24-6 24 6c6 2 12 0 16-4 6-6 10-16 14-26 6-16 13-28 16-46 4-24-4-44-26-50-16-4-30 0-44 10z" fill="url(#dk404Enamel)" stroke="#2B96CC" stroke-width="4" stroke-linejoin="round"/>
        <path d="M232 130c-8 6-10 18-8 30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
        <path d="M262 122c8 6 12 12 18 12s10-6 18-12" fill="none" stroke="#C9E7F9" stroke-width="3" stroke-linecap="round"/>
      </g>

      <!-- sparkles -->
      <g fill="#2B96CC">
        <path class="dk404__spark" d="M370 96l5 13 13 5-13 5-5 13-5-13-13-5 13-5z"/>
        <path class="dk404__spark dk404__spark--b" d="M196 98l3.5 8.5 8.5 3.5-8.5 3.5-3.5 8.5-3.5-8.5-8.5-3.5 8.5-3.5z"/>
        <path class="dk404__spark dk404__spark--c" d="M402 186l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#3E3F3A"/>
      </g>
    </svg>
    <div class="dk404__card">
      <h2>${icon('tooth')}Карта пацієнта</h2>
      <dl>
        <dt>Зуб №:</dt><dd>404 — немає в зубній формулі</dd>
        <dt>Діагноз:</dt><dd>сторінку не знайдено</dd>
        <dt>План:</dt><dd class="is-ok">повернутися на головну</dd>
      </dl>
    </div>
  </div>
</div></section>`;
  return page(p, body, { booking: false });
}

export function redirectPage(from, to) {
  return `<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>Перенаправлення…</title><link rel="canonical" href="${SITE_URL}${to}"><meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p>Сторінку перенесено: <a href="${to}">${SITE_URL}${to}</a></p></body></html>`;
}

export { CAT, pageHero, relatedBlock, toc, facts, heroActions, doctorsBlock, mark };
