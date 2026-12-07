// Global layout: <head>, header + navigation, drawer, booking CTA, footer
import { esc, attr, md, icon, img, imgFull, SITE_URL, SOCIAL, readJSON, truncate } from './util.mjs';

export const SITE = readJSON('content/site.json');
const PHONE = SITE.phones[0];
export const phone = { display: '+38 (063) 67-98-196', href: PHONE.href };

/* ---------- Information architecture ---------- */
export const NAV = [
  {
    label: 'Послуги', href: '/vsi-poslugi/', mega: [
      { title: 'Імплантація та хірургія', href: '/xirurgiya/', links: [
        ['Імплантація зубів', '/implantaciya-zybiv/'],
        ['All-on-4 / All-on-6', '/implantaciya-zybiv/all-on-6-vartist-povnogo-komplektu-implantacii-zubiv/'],
        ['Синус-ліфтинг', '/synuslifting/'],
        ['Нарощування кістки', '/naroshuvannya-kistky-cina/'],
        ['Видалення зубів', '/vidalennya-zubiv/'],
        ['Хірургічна стоматологія', '/xirurgiya/'],
      ] },
      { title: 'Естетика та ортопедія', href: '/estetichna-stomatologiya/', links: [
        ['Керамічні вініри', '/viniry/'],
        ['Відбілювання зубів', '/bleaching/'],
        ['Художня реставрація', '/restavraciya-zubiv-lviv/'],
        ['Протезування', '/protezuvannya/'],
        ['Мікропротезування', '/mikroprotezuvannya/'],
        ['Ортопедична стоматологія', '/ortopedichna-stomatologiya/'],
      ] },
      { title: 'Лікування', href: '/terapevtichna-stomatologiya/', links: [
        ['Лікування карієсу', '/likuvannya-kariyesu/'],
        ['Лікування каналів', '/likuvannya-kanaliv/'],
        ['Лікування під мікроскопом', '/likuvannya-zubiv-pid-mikroscopom-lviv/'],
        ['Лікування ясен', '/likuvannya-yasen/'],
        ['Гнатологія (суглоби)', '/gnatologiya/'],
      ], more: { title: 'Гігієна', href: '/profesijna-gigiyena/', links: [
        ['Професійна чистка зубів', '/profesijna-chistka-zubiv/'],
      ] } },
      { title: 'Ортодонтія', href: '/ortodontiya/', links: [
        ['Брекети', '/breketi/'],
        ['Елайнери', '/elaineri/'],
        ['Виправлення прикусу', '/vypravlennya-prykusu/'],
      ], more: { title: 'Дітям і діагностика', href: '/dytyachiy-stomatolog-lviv/', links: [
        ['Дитячий стоматолог', '/dytyachiy-stomatolog-lviv/'],
        ['Дитячий ортодонт', '/dytyachiy-ortodont-lviv/'],
        ['КТ, панорамний знімок', '/panoramnyy-znimok-zubiv-lviv/'],
      ] } },
    ],
  },
  {
    label: 'Імплантація', href: '/implantaciya-zybiv/', links: [
      ['Про імплантацію зубів', '/implantaciya-zybiv/'],
      ['Фото до / після', '/implantaciya-zybiv/implantaciya-zubiv-do-pislya/'],
      ['Тест: який варіант підійде', '/yakyj-variant-implantacii-pidiyde/', 'icon:quiz'],
      ['Калькулятор вартості', '/calkulator-vartosti-implantacii-zubiv-pid-kluch/', 'icon:calc'],
      '-',
      ['Ціна імпланта: з чого складається', '/cina-implanta-zuba/'],
      ['Як спланувати бюджет', '/yak-splanuvaty-byudzhet-na-implantacziyu-zubiv/'],
      ['All-on-6: вартість', '/implantaciya-zybiv/all-on-6-vartist-povnogo-komplektu-implantacii-zubiv/'],
      ['Цирконієві імпланти', '/czyrkoniyevyj-implant-czina-lviv/'],
      ['Швейцарські імпланти', '/cini/shveycarski-zubni-implant-cina/'],
    ],
  },
  {
    label: 'Вініри', href: '/viniry/', links: [
      ['Про керамічні вініри', '/viniry/'],
      ['Вініри до / після', '/viniry-do-pislya/'],
      ['Ціни на вініри', '/viniry-lviv-ciny/'],
      ['Відгуки про вініри', '/keramichni-viniry-vidguky/'],
    ],
  },
  { label: 'Лікарі', href: '/likari-stomatologiyi-dentalknysh-lviv/' },
  {
    label: 'Ціни', href: '/cini/', links: [
      ['Усі ціни', '/cini/'],
      ['Знижки для пенсіонерів і військових', '/cini/prays-na-stomatologichni-poslugy/'],
      ['Знижка для нових пацієнтів', '/znuzhka-na-stomatologichni-poslugy-lviv/'],
      ['Калькулятор імплантації', '/calkulator-vartosti-implantacii-zubiv-pid-kluch/'],
    ],
  },
  {
    label: 'Клініка', href: '/pro-nas/', links: [
      ['Про нас', '/pro-nas/'],
      ['Наше обладнання', '/nashe-obladnannya/'],
      ['Відгуки пацієнтів', '/vidguki/'],
      ['Новини', '/novyny/'],
      ['Блог', '/blog/'],
      ['Запитання та відповіді', '/zapytannya-ta-vidpovidi-po-stomatologii/'],
      ['Доступність для крісел колісних', '/stomatologia-lviv/stomatologiya-dlya-invalidiv-na-vizkah/'],
      '-',
      ['Інтернет-магазин', 'https://store.dentalknysh.com.ua', 'ext'],
      ['Академія DentalKnysh', 'https://academy.dentalknysh.com.ua', 'ext'],
    ],
  },
  { label: 'Контакти', href: '/kontakty/' },
];

/* ---------- <head> ---------- */
export function head(p) {
  const url = SITE_URL + p.path;
  const title = p.metaTitle ? (p.metaTitle.includes('DentalKnysh') ? p.metaTitle : `${p.metaTitle} | DentalKnysh`) : 'Стоматологія DentalKnysh у Львові';
  const desc = truncate(p.metaDescription || p.lead || '', 165);
  const og = p.ogImage ? SITE_URL + imgFull(p.ogImage, 1200) : `${SITE_URL}/img/og.jpg`;
  return `<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${attr(desc)}">
<link rel="canonical" href="${attr(p.canonical ? SITE_URL + p.canonical : url)}">
${p.noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="DentalKnysh">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:url" content="${attr(url)}">
<meta property="og:image" content="${attr(og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/img/brand/favicon-32.png" type="image/png">
<link rel="apple-touch-icon" href="/img/brand/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/montserrat-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/onest-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/main.css?v=${BUILD_ID}">
<script>document.documentElement.classList.add('js')</script>
${(p.jsonld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>`;
}
export const BUILD_ID = Date.now().toString(36);

/* ---------- Header ---------- */
function isActive(item, path) {
  if (item.href === path) return true;
  if (item.links && item.links.some((l) => Array.isArray(l) && l[1] === path)) return true;
  if (item.mega && item.mega.some((c) => c.href === path || c.links.some((l) => l[1] === path) || c.more?.links.some((l) => l[1] === path))) return true;
  return false;
}
function ddLink(l) {
  if (l === '-') return '<div class="dropdown__sep" role="separator"></div>';
  const [label, h, extra] = l;
  if (extra === 'ext') return `<a href="${attr(h)}" target="_blank" rel="noopener">${esc(label)} ${icon('external', 'xs')}</a>`;
  const ic = extra && extra.startsWith('icon:') ? icon(extra.slice(5)) : '';
  return `<a href="${attr(h)}">${esc(label)}${ic}</a>`;
}
export function header(path) {
  const items = NAV.map((it, i) => {
    const active = isActive(it, path) ? ' is-active' : '';
    if (!it.links && !it.mega) return `<li class="nav__item"><a class="nav__link${active}" href="${it.href}"${it.href === path ? ' aria-current="page"' : ''}>${esc(it.label)}</a></li>`;
    const id = `dd-${i}`;
    let panel;
    if (it.mega) {
      panel = `<div class="dropdown mega" id="${id}">${it.mega.map((c) => `<div class="mega__col"><div class="mega__group"><h3><a href="${c.href}">${esc(c.title)}</a></h3>${c.links.map(ddLink).join('')}</div>${c.more ? `<div class="mega__group"><h3><a href="${c.more.href}">${esc(c.more.title)}</a></h3>${c.more.links.map(ddLink).join('')}</div>` : ''}</div>`).join('')}
        <div class="mega__feature"><span class="eyebrow eyebrow--plain" style="margin:0;color:#8CCBEB">Перший крок</span><strong>Консультація з діагностикою всіх зубів</strong><p>Лікар складе 2–3 плани лікування на вибір — під ваш бюджет.</p><a class="btn btn--primary btn--sm" href="#booking">Записатися ${icon('arrow')}</a><a class="link-arrow" style="color:#fff;font-size:.86rem" href="/vsi-poslugi/">Усі послуги ${icon('arrow')}</a></div></div>`;
    } else panel = `<div class="dropdown" id="${id}">${it.links.map(ddLink).join('')}</div>`;
    return `<li class="nav__item has-dd"><a class="nav__link${active}" href="${it.href}" aria-haspopup="true" aria-expanded="false" aria-controls="${id}">${esc(it.label)}${icon('chev', 'chev')}</a>${panel}</li>`;
  }).join('');

  const drawer = NAV.map((it, i) => {
    if (!it.links && !it.mega) return `<div class="drawer__group"><a href="${it.href}">${esc(it.label)}</a></div>`;
    let sub;
    if (it.mega) sub = it.mega.map((c) => `<h4>${esc(c.title)}</h4>${c.links.map((l) => `<a href="${l[1]}">${esc(l[0])}</a>`).join('')}${c.more ? `<h4>${esc(c.more.title)}</h4>${c.more.links.map((l) => `<a href="${l[1]}">${esc(l[0])}</a>`).join('')}` : ''}`).join('') + `<a href="/vsi-poslugi/"><b>Усі послуги →</b></a>`;
    else sub = it.links.filter((l) => l !== '-').map((l) => `<a href="${l[1]}"${l[2] === 'ext' ? ' target="_blank" rel="noopener"' : ''}>${esc(l[0])}</a>`).join('');
    return `<div class="drawer__group"><button type="button" aria-expanded="false" aria-controls="dr-${i}">${esc(it.label)}${icon('chev', 'chev')}</button><div class="drawer__sub" id="dr-${i}">${sub}</div></div>`;
  }).join('');

  return `<a class="skip-link" href="#main">Перейти до змісту</a>
<aside class="topbar" aria-label="Контакти та графік"><div class="container">
  <span class="topbar__item">${icon('pin')}<a href="/kontakty/">${esc(SITE.address.full)}</a></span>
  <span class="topbar__item">${icon('clock')}Пн–Пт 9:00–20:00 · Сб 9:00–15:00</span>
  <span class="topbar__item">${icon('bolt')}Працюємо навіть у blackout — є генератор</span>
  <div class="topbar__right">
    <span class="topbar__item"><a href="viber://chat?number=%2B380636798196">Viber</a> · <a href="https://t.me/+380636798196" target="_blank" rel="noopener">Telegram</a> · <a href="https://wa.me/380636798196" target="_blank" rel="noopener">WhatsApp</a></span>
    <nav class="lang" aria-label="Мова сайту"><span aria-current="true" lang="uk">UA</span><a href="https://dentalknysh.com.ua/en/" lang="en" hreflang="en">EN</a><a href="https://dentalknysh.com.ua/pl/" lang="pl" hreflang="pl">PL</a></nav>
  </div>
</div></aside>
<header class="header">
  <div class="container header__inner">
    <a class="logo" href="/" aria-label="DentalKnysh — на головну"><img class="no-bg" src="/img/brand/logo.png" width="440" height="82" alt="DentalKnysh"></a>
    <nav class="nav" aria-label="Головне меню"><ul class="nav__list" style="display:flex;list-style:none;margin:0;padding:0;gap:2px">${items}</ul></nav>
    <div class="header__actions">
      <a class="header__phone" href="${phone.href}">${esc(phone.display)}<small>Viber · Telegram · WhatsApp</small></a>
      <a class="btn btn--primary btn--sm" href="#booking">Записатися</a>
      <button class="burger" type="button" aria-controls="drawer" aria-expanded="false" aria-label="Відкрити меню"><span></span></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" aria-hidden="true">
  ${drawer}
  <div class="drawer__contacts">
    <a class="btn btn--primary btn--block" href="#booking">Записатися на консультацію</a>
    <a class="btn btn--outline btn--block" href="${phone.href}">${icon('phone')} ${esc(phone.display)}</a>
    <p>${esc(SITE.address.full)}<br>Пн–Пт 9:00–20:00, Сб 9:00–15:00</p>
  </div>
</div>`;
}

/* ---------- Breadcrumbs ---------- */
export function crumbs(list = [], current) {
  const all = [{ label: 'Головна', href: '/' }, ...list.filter((c) => c.href !== '/')];
  return `<nav class="crumbs" aria-label="Навігаційний ланцюжок"><ol>${all.map((c) => `<li><a href="${attr(c.href)}">${esc(c.label)}</a></li>`).join('')}<li><span aria-current="page">${esc(current)}</span></li></ol></nav>`;
}
export function crumbsLd(list = [], current, path) {
  const all = [{ label: 'Головна', href: '/' }, ...list.filter((c) => c.href !== '/'), { label: current, href: path }];
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: SITE_URL + c.href })) };
}

/* ---------- Booking form + CTA band ---------- */
const SERVICES = ['Консультація', 'Імплантація', 'Вініри', 'Гігієна', 'Відбілювання', 'Карієс', 'Канали', 'Брекети', 'Елайнери', 'Коронки', 'Протези', 'Видалення зубів', 'Пародонтолог (ясна)', 'Гнатолог (суглоби)', 'Дитячий лікар', 'Інше'];
export function bookingForm({ id = 'booking-form', service = '', title = 'Запис на консультацію', sub = SITE.bookingForm.text, level = 'h3' } = {}) {
  return `<div class="form" id="${id}">
  <form action="/send.php" method="post" data-booking${service ? ` data-service="${attr(service)}"` : ''} novalidate>
    <${level} class="form__title">${esc(title)}</${level}>
    <p class="form__sub">${esc(sub)}</p>
    <div class="fields-2">
      <div class="field"><label for="${id}-name">Ім’я</label><input id="${id}-name" name="name" type="text" autocomplete="name" required placeholder="Як до вас звертатися"><p class="field__err">Вкажіть, будь ласка, ім’я</p></div>
      <div class="field"><label for="${id}-phone">Телефон</label><input id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+380 (__) ___-__-__"><p class="field__err">Перевірте номер телефону</p></div>
    </div>
    <fieldset class="chips-field"><legend>Що вас цікавить? <span class="muted" style="font-weight:400">(необов’язково)</span></legend><div class="opts">${SERVICES.map((s) => `<label><input type="checkbox" name="service[]" value="${attr(s)}"><span>${esc(s)}</span></label>`).join('')}</div></fieldset>
    <div class="field"><label for="${id}-msg">Коментар <span class="opt">(необов’язково)</span></label><textarea id="${id}-msg" name="message" rows="3" placeholder="Зручний час для дзвінка, побажання до лікаря…"></textarea></div>
    <div class="hp" aria-hidden="true"><label>Не заповнюйте це поле<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    <label class="consent"><input type="checkbox" name="consent" value="1" required checked> <span>Погоджуюсь на обробку персональних даних відповідно до <a href="/privacy/">політики конфіденційності</a></span></label>
    <button class="btn btn--primary btn--block" type="submit">Надіслати заявку ${icon('arrow')}</button>
    <div class="form__status" role="alert" aria-live="polite"></div>
  </form>
  <div class="form__done" role="status">${icon('check')}<h3>Дякуємо! Заявку надіслано</h3><p class="muted">Адміністратор зв’яжеться з вами у робочий час (Пн–Пт 9:00–20:00, Сб 9:00–15:00) і підбере зручний час візиту.</p><a class="btn btn--outline" href="${phone.href}">${icon('phone')} ${esc(phone.display)}</a></div>
</div>`;
}

export function bookingSection(opts = {}) {
  const { title = 'Запишіться на консультацію', text = 'Лікар оцінить ситуацію та запропонує рішення.', service = '' } = opts;
  const uma = SITE.badges?.[0];
  return `<section class="section cta" id="booking" aria-labelledby="booking-title">
  <svg class="cta__mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".35" aria-hidden="true"><path d="${'M7.5 3.5c-2.4 0-4 1.9-4 4.6 0 2 .8 3.4 1.4 5.2.7 2.1.9 7.2 2.9 7.2 1.8 0 1.7-4.6 4.2-4.6s2.4 4.6 4.2 4.6c2 0 2.2-5.1 2.9-7.2.6-1.8 1.4-3.2 1.4-5.2 0-2.7-1.6-4.6-4-4.6-1.9 0-2.6 1-4.5 1s-2.6-1-4.5-1z'}"/></svg>
  <div class="container cta__grid">
    <div data-reveal>
      <p class="eyebrow">Запис на прийом</p>
      <h2 id="booking-title">${esc(title)}</h2>
      <p class="lead">${md(text)}</p>
      <ul class="checks mt-m">
        <li>Пояснимо можливі варіанти лікування саме для вашого випадку</li>
        <li>Запропонуємо індивідуальний план лікування</li>
        <li>Узгодимо зручний час візиту до клініки</li>
      </ul>
      <div class="cta__contacts">
        <a class="cta__contact" href="${phone.href}">${icon('phone')}<span><small>Телефон · Viber · Telegram · WhatsApp</small><b>${esc(phone.display)}</b></span></a>
        <a class="cta__contact" href="/kontakty/">${icon('pin')}<span><small>Адреса</small><b>${esc(SITE.address.full)}</b></span></a>
        <div class="cta__contact">${icon('clock')}<span><small>Графік роботи</small><b>Пн–Пт 9:00–20:00 · Сб 9:00–15:00</b></span></div>
      </div>
      ${uma ? `<a class="cta__badge" href="${attr(uma.href)}" target="_blank" rel="noopener">${img(uma.image, { sizes: '76px', cls: 'no-bg' })}<span>${esc(uma.text.replace(/^клініка /, 'Клініка '))}</span></a>` : ''}
    </div>
    <div data-reveal>${bookingForm({ service })}</div>
  </div>
</section>`;
}

/* ---------- Footer ---------- */
export function footer() {
  const col = (title, links) => `<div><h2>${esc(title)}</h2><ul>${links.map(([l, h]) => `<li><a href="${attr(h)}">${esc(l)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="footer">
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <img class="no-bg" src="/img/brand/logo-light.png" width="440" height="82" alt="DentalKnysh" loading="lazy">
        <p>${esc(SITE.familyOwned.text)}. Імплантація, естетична стоматологія, лікування під мікроскопом і цифрова діагностика.</p>
        <p class="xsmall" style="margin-top:14px">${esc(SITE.licenseShort)}</p>
        <div class="social">${SITE.social.map((s) => `<a href="${attr(s.href)}" target="_blank" rel="noopener" aria-label="${attr(s.name)}">${SOCIAL[s.name] || ''}</a>`).join('')}</div>
      </div>
      ${col('Послуги', [['Імплантація зубів', '/implantaciya-zybiv/'], ['Керамічні вініри', '/viniry/'], ['Брекети', '/breketi/'], ['Елайнери', '/elaineri/'], ['Лікування під мікроскопом', '/likuvannya-zubiv-pid-mikroscopom-lviv/'], ['Лікування каналів', '/likuvannya-kanaliv/'], ['Гігієна та відбілювання', '/profesijna-gigiyena/'], ['Дитяча стоматологія', '/dytyachiy-stomatolog-lviv/'], ['Усі послуги →', '/vsi-poslugi/']])}
      ${col('Пацієнтам', [['Ціни', '/cini/'], ['Калькулятор імплантації', '/calkulator-vartosti-implantacii-zubiv-pid-kluch/'], ['Знижки', '/cini/prays-na-stomatologichni-poslugy/'], ['Лікарі', '/likari-stomatologiyi-dentalknysh-lviv/'], ['Відгуки', '/vidguki/'], ['Запитання та відповіді', '/zapytannya-ta-vidpovidi-po-stomatologii/'], ['Блог', '/blog/'], ['Про клініку', '/pro-nas/']])}
      <div>
        <h2>Контакти</h2>
        <ul>
          <li><a href="${phone.href}" style="font-family:var(--f-display);font-weight:650;color:#fff;font-size:1.05rem">${esc(phone.display)}</a></li>
          <li>Viber · Telegram · WhatsApp</li>
          <li><a href="mailto:dentalknysh@gmail.com">dentalknysh@gmail.com</a></li>
          <li><a href="/kontakty/">${esc(SITE.address.full)}</a></li>
          <li>Пн–Пт: 9:00–20:00<br>Субота: 9:00–15:00<br>Неділя: вихідний</li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© <span data-year>2026</span> Стоматологічна клініка DentalKnysh. Копіювання матеріалів — лише з письмового дозволу адміністрації.</span>
      <ul>${SITE.legal.map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`).join('')}</ul>
      <div class="footer__pay" aria-label="Способи оплати"><span>VISA</span><span>Mastercard</span><span>LiqPay</span></div>
    </div>
  </div>
</footer>
<nav class="actionbar" aria-label="Швидкі дії"><a class="btn btn--outline" href="${phone.href}">${icon('phone')} Подзвонити</a><a class="btn btn--primary" href="#booking">Записатися</a></nav>`;
}

export function page(p, body, { scripts = [], booking = true } = {}) {
  const html = `${head(p)}
<body>
${header(p.path)}
<main id="main">
${body}
${booking ? bookingSection(booking === true ? {} : booking) : ''}
</main>
${footer()}
<script src="/js/main.js?v=${BUILD_ID}" defer></script>
${scripts.map((s) => `<script src="${s}?v=${BUILD_ID}" defer></script>`).join('\n')}
</body>
</html>`;
  // pages without an on-page booking block send "Записатися" links to the booking page
  let out = booking || body.includes('id="booking"') ? html : html.replaceAll('href="#booking"', 'href="/zapysatysya-do-stomatologa/"');
  // scrollable tables: name each region after the nearest heading above it (unique landmark names)
  const used = new Map();
  out = out.replace(/<div class="tablewrap([^"]*)" tabindex="0" role="region" aria-label="[^"]*">/g, (m, cls, offset) => {
    const before = out.slice(Math.max(0, offset - 40000), offset);
    const hs = [...before.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/g)];
    let name = hs.length ? hs.at(-1)[1].replace(/<a\b[\s\S]*?<\/a>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
    name = name ? `Таблиця: ${name}` : 'Таблиця';
    const n = (used.get(name) || 0) + 1; used.set(name, n);
    return `<div class="tablewrap${cls}" tabindex="0" role="region" aria-label="${attr(n > 1 ? `${name} (${n})` : name)}">`;
  });
  // empty header cells are corner cells, not headers
  return out.replace(/<th scope="col">\s*<\/th>/g, '<td></td>');
}

/* ---------- Organisation JSON-LD ---------- */
export function orgLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    '@id': SITE_URL + '/#clinic',
    name: 'DentalKnysh',
    alternateName: 'Стоматологія DentalKnysh',
    url: SITE_URL + '/',
    logo: SITE_URL + '/img/brand/logo.png',
    image: SITE_URL + '/img/og.jpg',
    telephone: PHONE.e164,
    email: 'dentalknysh@gmail.com',
    foundingDate: '1989',
    priceRange: '₴₴',
    address: { '@type': 'PostalAddress', streetAddress: 'вул. Василя Стуса, 24', addressLocality: 'Львів', addressCountry: 'UA' },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.map.geo.lat, longitude: SITE.map.geo.lng },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '20:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '15:00' },
    ],
    aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.8', reviewCount: '405', bestRating: '5' },
    sameAs: SITE.social.map((s) => s.href),
  };
}
