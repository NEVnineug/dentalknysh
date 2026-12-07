// Custom templates: home, services hub, implant calculator, implant quiz, calendar reminder
import { esc, attr, md, para, icon, img, imgFull, href, plain, SITE_URL, readJSON } from './util.mjs';
import { page, crumbs, crumbsLd, orgLd, SITE, phone } from './layout.mjs';
import { renderSections, galleryItems, shapeClass } from './sections.mjs';
import { DOC, PROFILE, priceBlock, faqBlock, faqLd, relatedBlock, pageHero, mark, REGISTRY } from './pages.mjs';

/* ---------- Service directory (shared by home + /vsi-poslugi/) ---------- */
export const DIRECTORY = [
  { title: 'Імплантація та хірургія', href: '/xirurgiya/', icon: 'implant', links: [
    ['Імплантація зубів', '/implantaciya-zybiv/'],
    ['All-on-4 / All-on-6', '/implantaciya-zybiv/all-on-6-vartist-povnogo-komplektu-implantacii-zubiv/'],
    ['Цирконієві імпланти', '/czyrkoniyevyj-implant-czina-lviv/'],
    ['Імплантація для людей похилого віку', '/implantaciya-zubiv-dlya-litnih-ludey/'],
    ['Синус-ліфтинг', '/synuslifting/'],
    ['Нарощування кістки', '/naroshuvannya-kistky-cina/'],
    ['Видалення зубів', '/vidalennya-zubiv/'],
  ] },
  { title: 'Естетика', href: '/estetichna-stomatologiya/', icon: 'sparkle', links: [
    ['Керамічні вініри', '/viniry/'],
    ['Відбілювання зубів', '/bleaching/'],
    ['Художня реставрація', '/restavraciya-zubiv-lviv/'],
    ['Естетична стоматологія', '/estetichna-stomatologiya/'],
  ] },
  { title: 'Ортопедія', href: '/ortopedichna-stomatologiya/', icon: 'crown', links: [
    ['Протезування зубів', '/protezuvannya/'],
    ['Мікропротезування', '/mikroprotezuvannya/'],
    ['Ортопедична стоматологія', '/ortopedichna-stomatologiya/'],
  ] },
  { title: 'Терапія та ендодонтія', href: '/terapevtichna-stomatologiya/', icon: 'tooth', links: [
    ['Лікування карієсу', '/likuvannya-kariyesu/'],
    ['Лікування каналів', '/likuvannya-kanaliv/'],
    ['Ендодонтичне лікування', '/endodontyche-likuvannya-lviv/'],
    ['Лікування під мікроскопом', '/likuvannya-zubiv-pid-mikroscopom-lviv/'],
    ['Терапевтична стоматологія', '/terapevtichna-stomatologiya/'],
  ] },
  { title: 'Ясна та гігієна', href: '/profesijna-gigiyena/', icon: 'drop', links: [
    ['Лікування ясен', '/likuvannya-yasen/'],
    ['Професійна гігієна', '/profesijna-gigiyena/'],
    ['Професійна чистка зубів', '/profesijna-chistka-zubiv/'],
    ['Гігієнічна чистка зубів', '/hihienichna-chystka-zubiv-lviv/'],
  ] },
  { title: 'Ортодонтія', href: '/ortodontiya/', icon: 'align', links: [
    ['Брекети', '/breketi/'],
    ['Металеві брекети', '/metalevi-brekety/'],
    ['Елайнери', '/elaineri/'],
    ['Виправлення прикусу', '/vypravlennya-prykusu/'],
  ] },
  { title: 'Гнатологія', href: '/gnatologiya/', icon: 'joint', links: [
    ['Лікування суглобів (СНЩС)', '/gnatologiya/'],
    ['Захворювання скронево-нижньощелепного суглоба', '/zahvoruvannya-skronevo-nyzhnyo-shelepnogo-sugloba/'],
    ['Лікування апное з MADS', '/likuvannya-apnoe-z-mads/'],
  ] },
  { title: 'Дитяча стоматологія', href: '/dytyachiy-stomatolog-lviv/', icon: 'child', links: [
    ['Дитячий стоматолог', '/dytyachiy-stomatolog-lviv/'],
    ['Дитячий ортодонт', '/dytyachiy-ortodont-lviv/'],
  ] },
  { title: 'Діагностика та консультації', href: '/panoramnyy-znimok-zubiv-lviv/', icon: 'scan', links: [
    ['КТ, панорамний знімок, рентген', '/panoramnyy-znimok-zubiv-lviv/'],
    ['Онлайн-консультація стоматолога', '/konsultaciya-stomatologa-online/'],
    ['Консультація головного лікаря', '/zapysatysya-na-konsultacziyu-do-golovnogo-likarya-dentalknysh/'],
  ] },
];

export function directory(list = DIRECTORY, { limit = 0 } = {}) {
  return `<div class="directory${list.length % 3 === 0 ? ' directory--3' : ''}" data-reveal-stagger>${list.map((c) => {
    const links = limit ? c.links.slice(0, limit) : c.links;
    return `<div class="dir"><div class="dir__head"><span class="dir__icon">${icon(c.icon)}</span><h3><a href="${c.href}">${esc(c.title)}</a></h3></div><ul>${links.map(([l, h]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul></div>`;
  }).join('')}</div>`;
}

const sec = (p, id) => (p.sections || []).find((s) => s.id === id) || {};
const svgLines = `<svg class="hero__lines" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".12" aria-hidden="true"><path d="M7.5 3.5c-2.4 0-4 1.9-4 4.6 0 2 .8 3.4 1.4 5.2.7 2.1.9 7.2 2.9 7.2 1.8 0 1.7-4.6 4.2-4.6s2.4 4.6 4.2 4.6c2 0 2.2-5.1 2.9-7.2.6-1.8 1.4-3.2 1.4-5.2 0-2.7-1.6-4.6-4-4.6-1.9 0-2.6 1-4.5 1s-2.6-1-4.5-1z"/></svg>`;

/* ---------- Home ---------- */
export function homePage(p) {
  const chief = DOC['knysh-ii'];
  const vin = sec(p, 'viniry');
  const imp = sec(p, 'implantaciya');
  const results = sec(p, 'results').items || [];
  const videos = sec(p, 'video-reviews').items || [];
  const clinic = sec(p, 'klinika').items || [];
  const equipList = sec(p, 'obladnannya').items || [];
  const equipPhotos = sec(p, 'obladnannya-foto').items || [];
  const prices = sec(p, 'ciny');
  const priceLinks = sec(p, 'ciny-za-napryamkamy').items || [];
  const steps = sec(p, 'etapy').items || [];
  const guarantees = sec(p, 'garantii').items || [];
  const note = sec(p, 'pokaznyky').text;
  const uma = SITE.badges?.[0];
  const introStrip = (s) => (s.intro || '').replace(/\s*\[[^\]]+\]\([^)]+\)\s*$/, '');

  const stats = [
    { n: '10000', u: '+', l: 'естетичних реставрацій' },
    { n: '1000', u: '+', l: 'імплантацій' },
    { n: '10', u: '+', l: 'років практики' },
    { n: '4.8', u: '★', l: 'рейтинг у Google' },
  ];
  const fmtN = (n) => (n.includes('.') ? n.replace('.', ',') : Number(n).toLocaleString('uk-UA').replace(/\s/g, ' '));

  const implRes = results.filter((r) => /імплант/i.test(r.alt));
  const vinRes = results.filter((r) => /вінір/i.test(r.alt));

  const body = `
<section class="hero" aria-labelledby="hero-title">
  ${svgLines}
  <div class="container">
    <div class="hero__grid">
      <div data-reveal>
        <p class="eyebrow">${esc(p.eyebrow)}</p>
        <h1 id="hero-title">Стоматологія <em>DentalKnysh</em> у Львові</h1>
        <p class="lead">${esc(p.lead)}</p>
        <div class="btn-row">
          <a class="btn btn--primary" href="#booking">Записатися онлайн ${icon('arrow')}</a>
          <a class="btn btn--outline" href="#services">Переглянути послуги</a>
        </div>
        <div class="hero__trust">
          <span>${icon('star', 'star')}<strong>4,8</strong> Google · 400+ відгуків</span>
          <span><strong>з 1989</strong> сімейна клініка</span>
          ${uma ? `<span><strong>ТОП-5</strong> стоматологій Львова · UMA 2026</span>` : ''}
        </div>
      </div>
      <div class="hero__media">
        <div class="hero__photo">${img(chief.photo, { sizes: '(min-width: 960px) 40vw, 92vw', eager: true })}</div>
        <a class="hero__plate" href="${PROFILE['knysh-ii'] || '/igor-igorovych-knysh/'}">${icon('tooth')}<span><b>${esc(chief.name)}</b><span>Головний лікар, хірург-імплантолог, ортопед</span></span></a>
      </div>
    </div>
    <div class="stats" aria-label="Показники">
      ${stats.map((s) => `<div class="stat"><div class="stat__value"><span data-count="${s.n}">${fmtN(s.n)}</span><span class="u">${s.u}</span></div><p class="stat__label">${esc(s.l)}</p></div>`).join('')}
    </div>
    ${note ? `<p class="stats-note">${esc(note)}</p>` : ''}
  </div>
</section>

<section class="section" id="services" aria-labelledby="services-title">
  <div class="container">
    <div class="sh sh--split">
      <div><p class="eyebrow">Лікування та відновлення зубів у Львові</p><h2 id="services-title">Послуги клініки</h2></div>
      <p class="sh__note">${esc(sec(p, 'services').intro || '')} <a class="link-arrow" href="/vsi-poslugi/">Усі послуги ${icon('arrow')}</a></p>
    </div>
    ${directory(DIRECTORY, { limit: 4 })}
  </div>
</section>

<section class="section section--mist" aria-labelledby="vin-title">
  <div class="container feature">
    <div class="feature__media" data-reveal>${img(REGISTRY['/viniry/']?.image || vinRes[0], { sizes: '(min-width: 960px) 46vw, 92vw' })}<span class="feature__tag">Естетична стоматологія</span></div>
    <div data-reveal>
      <p class="eyebrow">${esc(vin.eyebrow || '')}</p>
      <h2 id="vin-title">${esc(vin.title)}</h2>
      <p class="lead">${esc(introStrip(vin))}</p>
      <ul class="checks checks--2 mt-m">${(vin.items || []).map((i) => `<li>${md(i.text)}</li>`).join('')}</ul>
      <div class="feature__price"><b>250 €</b><span>керамічний вінір з підготовкою зуба · <a href="/viniry-lviv-ciny/">ціни на вініри</a></span></div>
      <div class="btn-row"><a class="btn btn--primary" href="/viniry/">Детальніше про вініри ${icon('arrow')}</a><a class="btn btn--outline" href="/viniry-do-pislya/">Фото до / після</a></div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="imp-title">
  <div class="container feature feature--rev">
    <div class="feature__media" data-reveal>${img(REGISTRY['/implantaciya-zybiv/']?.image || implRes[0], { sizes: '(min-width: 960px) 46vw, 92vw' })}<span class="feature__tag">Хірургія та відновлення функції</span></div>
    <div data-reveal>
      <p class="eyebrow">${esc(imp.eyebrow || '')}</p>
      <h2 id="imp-title">${esc(imp.title)}</h2>
      <p class="lead">Відновлення втрачених зубів за допомогою імплантів: від одного зуба до повної реабілітації щелепи.</p>
      <ul class="checks checks--2 mt-m">${(imp.items || []).map((i) => `<li>${md(i.text)}</li>`).join('')}</ul>
      <div class="feature__price"><span>Імплантація одного зуба під ключ</span><b>від 560 €</b><span>· <a href="/calkulator-vartosti-implantacii-zubiv-pid-kluch/">порахувати в калькуляторі</a></span></div>
      <div class="btn-row"><a class="btn btn--primary" href="/implantaciya-zybiv/">Детальніше про імплантацію ${icon('arrow')}</a><a class="btn btn--outline" href="/implantaciya-zybiv/implantaciya-zubiv-do-pislya/">Фото до / після</a></div>
      <div class="feature__lead-by">${img(chief.photo, { sizes: '48px', max: 480 })}<span>Напрям веде <b style="color:var(--ink)">${esc(chief.name)}</b> — хірург-імплантолог, ортопед, головний лікар клініки DentalKnysh.</span></div>
    </div>
  </div>
</section>

<section class="section section--dark" aria-labelledby="chief-title">
  <div class="container">
    <div class="chief">
      <div class="chief__photo" data-reveal>${img({ src: 'https://dentalknysh.com.ua/wp-content/uploads/2025/11/golovnyj-likar-stomatologichnoyi-kliniky-dentalknysh-igor-igorovych-knysh.jpg', alt: 'Головний лікар стоматологічної клініки DentalKnysh Ігор Ігорович Книш' }, { sizes: '(min-width: 960px) 38vw, 92vw' })}</div>
      <div data-reveal>
        <p class="eyebrow">Головний лікар, хірург-імплантолог</p>
        <h2 id="chief-title">${esc(chief.name)}</h2>
        <p class="lead" style="color:#C8CBC3">Спеціалізується на імплантації та естетичній реабілітації посмішки. Особисто проводить складні хірургічні та естетичні кейси.</p>
        <div class="chief__facts"><div><b>1000+</b><span>імплантацій</span></div><div><b>10+</b><span>років практики</span></div><div><b>з ${esc(chief.since)}</b><span>у стоматології</span></div></div>
        <div class="btn-row"><a class="btn btn--primary" href="/zapysatysya-na-konsultacziyu-do-golovnogo-likarya-dentalknysh/">Записатися до головного лікаря ${icon('arrow')}</a><a class="btn btn--ghost-light" href="/likari-stomatologiyi-dentalknysh-lviv/">Усі лікарі</a></div>
      </div>
    </div>
    <div class="tools mt-l" style="margin-top:clamp(56px,7vw,96px)">
      <a class="tool" href="/yakyj-variant-implantacii-pidiyde/"><span class="tool__tag">Інтерактивний тест · 1 хв</span><b>Який варіант імплантації вам підійде?</b><p>Дайте відповіді на кілька запитань — і отримайте попередню рекомендацію з урахуванням вашої ситуації.</p><span class="link-arrow">Пройти тест ${icon('arrow')}</span></a>
      <a class="tool" href="/calkulator-vartosti-implantacii-zubiv-pid-kluch/"><span class="tool__tag">Калькулятор</span><b>Вартість імплантації «під ключ»</b><p>Оберіть кількість імплантів, систему та коронку — і порахуйте орієнтовну вартість самостійно.</p><span class="link-arrow">Порахувати ${icon('arrow')}</span></a>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="res-title">
  <div class="container">
    <div class="sh sh--split">
      <div><p class="eyebrow">Фото до / після</p><h2 id="res-title">Результати лікування</h2></div>
      <div class="tabs" role="tablist" aria-label="Напрям лікування">
        <button class="tab" role="tab" id="tab-imp" aria-controls="panel-imp" aria-selected="true" type="button">Імплантація</button>
        <button class="tab" role="tab" id="tab-vin" aria-controls="panel-vin" aria-selected="false" tabindex="-1" type="button">Вініри</button>
      </div>
    </div>
    <div id="panel-imp" role="tabpanel" aria-labelledby="tab-imp"><div class="gallery gallery--lg${shapeClass(implRes)}">${galleryItems(implRes, 'res-imp')}</div><p class="mt-m"><a class="link-arrow" href="/implantaciya-zybiv/implantaciya-zubiv-do-pislya/">Усі фотозвіти з імплантації ${icon('arrow')}</a></p></div>
    <div id="panel-vin" role="tabpanel" aria-labelledby="tab-vin" hidden><div class="gallery gallery--lg${shapeClass(vinRes)}">${galleryItems(vinRes, 'res-vin')}</div><p class="mt-m"><a class="link-arrow" href="/viniry-do-pislya/">Усі фотозвіти з вінірами ${icon('arrow')}</a></p></div>
  </div>
</section>

<section class="section section--mist" aria-labelledby="vid-title">
  <div class="container" data-hscroll>
    <div class="sh sh--split">
      <div><p class="eyebrow">Відгуки пацієнтів</p><h2 id="vid-title">Відеовідгуки про лікування</h2></div>
      <div class="hscroll-nav"><button class="icon-btn" type="button" data-prev aria-label="Попередні">${icon('chevL')}</button><button class="icon-btn" type="button" data-next aria-label="Наступні">${icon('chevR')}</button></div>
    </div>
    <div class="hscroll">${videos.map((v) => {
      const src = /youtu/.test(v.url) ? 'YouTube' : /instagram/.test(v.url) ? 'Instagram' : 'Відео';
      return `<a class="vcard vcard--portrait" href="${attr(v.url)}" target="_blank" rel="noopener"><span class="vcard__thumb">${img(v.thumb, { sizes: '(min-width: 1100px) 24vw, 70vw', max: 800 })}<span class="vcard__play">${icon('play')}</span></span><span class="vcard__title">${esc(v.title)}</span><span class="vcard__src">${src} ↗</span></a>`;
    }).join('')}</div>
    <p class="mt-m"><a class="link-arrow" href="/vidguki/">Усі відгуки пацієнтів ${icon('arrow')}</a></p>
  </div>
</section>

<section class="section" aria-labelledby="clinic-title">
  <div class="container">
    <div class="sh sh--split">
      <div><p class="eyebrow">Вул. Стуса, 24</p><h2 id="clinic-title">Наша клініка</h2></div>
      <p class="sh__note">${esc(sec(p, 'klinika').intro || '')}</p>
    </div>
    <div class="mosaic">${galleryItems(clinic, 'clinic', { sizes: '(min-width: 900px) 33vw, 50vw' })}</div>
    <div class="sh sh--split" style="margin-top:clamp(64px,8vw,112px)">
      <div><p class="eyebrow">Європейські стандарти якості</p><h2>Наше обладнання</h2></div>
      <p class="sh__note">Ми робимо все можливе, щоб мінімізувати втрати зубів при лікуванні, тому регулярно впроваджуємо найефективніші матеріали та обладнання. <a class="link-arrow" href="/nashe-obladnannya/">Детальніше ${icon('arrow')}</a></p>
    </div>
    <div class="equip" data-reveal-stagger>${equipList.map((e, i) => `<div class="equip__item">${equipPhotos[[0, 2, 1][i]] ? img(equipPhotos[[0, 2, 1][i]], { sizes: '(min-width: 900px) 30vw, 92vw' }) : ''}<h3>${esc(e.title)}</h3><p>${esc(e.text)}</p></div>`).join('')}</div>
  </div>
</section>

<section class="section section--mist" aria-labelledby="price-title">
  <div class="container">
    <div class="feature" style="align-items:start">
      <div>
        <p class="eyebrow">Прейскурант</p>
        <h2 id="price-title">Ціни на стоматологічні послуги</h2>
        <p class="lead">Усю фінансову інформацію, акції та детальний прайс зібрано на окремій сторінці. Для орієнтиру — ціни на деякі позиції:</p>
        <div class="pricelist mt-m">${(prices.rows || []).map((r) => `<div class="prow"><span class="prow__name">${esc(r.name)}</span><span class="prow__price">${esc(r.price.replace(/евро/g, '€').replace('від 560 €', 'від 560 €'))}</span></div>`).join('')}</div>
        <p class="price-note">${esc(prices.note || '')} Знижка 10% військовим і людям похилого віку — на всі послуги, крім акційних.</p>
        <div class="btn-row mt-m"><a class="btn btn--dark" href="/cini/">Повний прайс ${icon('arrow')}</a><a class="btn btn--outline" href="/znuzhka-na-stomatologichni-poslugy-lviv/">Знижка для нових пацієнтів</a></div>
      </div>
      <div>
        <h3 style="font-size:1rem;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin:10px 0 18px">Ціни за напрямками</h3>
        <ul class="plinks">${priceLinks.map((l) => `<li><a href="${attr(href(l.href))}">${esc(l.title)}${icon('arrow')}</a></li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>

<section class="section section--dark" aria-labelledby="steps-title">
  <div class="container">
    <div class="sh sh--split"><div><p class="eyebrow">Як ми працюємо</p><h2 id="steps-title">Етапи лікування</h2></div><p class="sh__note" style="color:#B9BCB4">Ви завжди знаєте обсяг робіт, строки та вартість ще до початку лікування.</p></div>
    <ol class="process" data-reveal-stagger>${steps.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="section" aria-labelledby="assure-title">
  <div class="container">
    <div class="sh sh--split"><div><p class="eyebrow">Безпека</p><h2 id="assure-title">Гарантії та безпека</h2></div><p class="sh__note">Надаємо гарантію на матеріали та роботи — терміни вказано в <a href="/cini/">прайсі</a>.</p></div>
    <div class="assure" data-reveal-stagger>${guarantees.map((g, i) => `<div class="assure__item">${icon(['shield', 'doc', 'users', 'micro'][i] || 'check')}<p>${esc(g.text.replace(/\.$/, ''))}</p></div>`).join('')}</div>
  </div>
</section>

<section class="section section--mist" aria-label="Часті запитання">
  <div class="container">${faqBlock(p.faq || [], { layout: true })}</div>
</section>

<section class="section" aria-labelledby="find-title">
  <div class="container contacts">
    <div>
      <p class="eyebrow">Як нас знайти</p>
      <h2 id="find-title">Контакти</h2>
      <div class="cinfo mt-m">
        <div class="cinfo__row"><span class="dir__icon">${icon('pin')}</span><div><small>Адреса</small><b>${esc(SITE.address.full)}</b><p>${esc(SITE.address.landmark.replace(/^./, (c) => c.toUpperCase()))}.</p></div></div>
        <div class="cinfo__row"><span class="dir__icon">${icon('clock')}</span><div><small>Графік роботи</small><b>Пн–Пт 9:00–20:00 · Сб 9:00–15:00</b><p><span class="open-now" data-open-now hidden></span></p></div></div>
        <div class="cinfo__row"><span class="dir__icon">${icon('phone')}</span><div><small>Телефон · Viber · Telegram · WhatsApp</small><a href="${phone.href}">${esc(phone.display)}</a></div></div>
      </div>
      <p class="mt-m"><a class="link-arrow" href="/kontakty/">Як дістатися, паркування, доступність ${icon('arrow')}</a></p>
    </div>
    <div class="map" data-map="${attr(SITE.map.embed)}">${img(SITE.map.image, { sizes: '(min-width: 960px) 45vw, 92vw' })}<button class="btn btn--white map__btn" type="button">${icon('pin')} Показати карту</button></div>
  </div>
</section>`;

  const ld = [orgLd(), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'DentalKnysh', url: SITE_URL + '/', inLanguage: 'uk' }];
  const f = faqLd(p.faq); if (f) ld.push(f);
  return page({ ...p, ogImage: chief.photo.src, jsonld: ld }, body, { booking: { title: 'Запишіться на консультацію', text: 'Лікар оцінить ситуацію та запропонує рішення.' } });
}

/* ---------- Services hub ---------- */
export function servicesPage(p) {
  const rest = (p.sections || []).filter((s) => s.type !== 'links');
  const quote = rest.find((s) => s.type === 'quote');
  const reviews = rest.find((s) => s.type === 'reviews');
  const body = `<section class="phero phero--plain"><div class="container">${crumbs([], 'Усі послуги')}
    <div class="sh sh--split" style="margin-bottom:0"><div><p class="eyebrow">Стоматологія DentalKnysh</p><h1 style="max-width:16ch">${esc(p.h1)}</h1></div><p class="sh__note">${md(p.lead)}</p></div>
  </div></section>
  <section class="section" style="padding-top:8px"><div class="container">
    <h2 class="sr-only">Напрями лікування</h2>
    ${directory(DIRECTORY)}
    <div class="callout mt-l">${icon('info')}<div><p class="callout__title">Ціни на стоматологічні послуги</p><p>Щоб уникнути помилок, усі ціни зібрано на одній сторінці: <a href="/cini/">прайс на стоматологічні послуги в DentalKnysh</a>. Орієнтовну вартість імплантації можна порахувати в <a href="/calkulator-vartosti-implantacii-zubiv-pid-kluch/">калькуляторі</a>.</p></div></div>
  </div></section>
  ${reviews ? `<section class="section section--mist"><div class="container">${quote ? `<blockquote class="quote" style="margin:0 0 clamp(40px,5vw,64px)"><p>${md(quote.text)}</p><cite>— ${esc(quote.author)}</cite></blockquote>` : ''}${renderSections([reviews])}<p class="mt-m"><a class="link-arrow" href="/vidguki/">Більше відгуків ${icon('arrow')}</a></p></div></section>` : ''}
  ${relatedBlock(p.related)}`;
  const ld = [orgLd(), crumbsLd([], 'Усі послуги', p.path), { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: DIRECTORY.flatMap((c) => c.links).map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, url: SITE_URL + u })) }];
  return page({ ...p, ogImage: p.heroImage?.src, jsonld: ld }, body, { booking: { title: 'Не знаєте, з чого почати?', text: 'Запишіться на консультацію: лікар проведе огляд і діагностику та запропонує 2–3 плани лікування на вибір.' } });
}

/* ---------- Implant cost calculator ---------- */
export function calculatorPage(d) {
  const C = d.calculator;
  const P = C.pricing;
  const extras = C.inputs.find((i) => i.id === 'extras');
  const crownIn = C.inputs.find((i) => i.id === 'crown');
  const p = { ...d, noActions: true };
  const sysOpt = (s, i) => `<label class="opt"><input type="radio" name="sys" value="${attr(s.id)}"${i === 0 ? ' checked' : ''}><span><b style="font-weight:600;color:var(--ink)">${esc(s.name)}</b><small>${s.stage1} € + ${s.stage2} € · разом ${s.stage1 + s.stage2} €</small></span></label>`;
  const tool = `<section class="section" style="padding-top:clamp(40px,5vw,72px)"><div class="container">
  <div class="toolbox" id="calc">
    <div class="panel">
      <div class="calc-row">
        <span class="calc-label" id="qty-label">Кількість імплантів</span>
        <div class="stepper" role="group" aria-labelledby="qty-label"><button type="button" id="calc-minus" aria-label="Менше">−</button><output id="calc-qty-out" aria-live="polite">1</output><button type="button" id="calc-plus" aria-label="Більше">+</button></div>
        <input type="hidden" id="calc-qty" value="1">
        <p class="small muted" id="calc-hint" style="margin:10px 0 0" aria-live="polite"></p>
        <p class="xsmall muted" style="margin:6px 0 0">Для 4 і більше імплантів розрахунок робиться індивідуально — див. <a href="/implantaciya-zybiv/all-on-6-vartist-povnogo-komplektu-implantacii-zubiv/">All-on-4 / All-on-6</a>.</p>
      </div>
      <fieldset class="calc-row" style="border:0;margin:0;padding-inline:0">
        <legend class="calc-label" style="font-family:var(--f-display);font-weight:620;color:var(--ink);margin-bottom:12px;padding:0">Система імпланта</legend>
        <p class="small muted" style="margin:-4px 0 14px">У розрахунок «під ключ» входить: 1-й етап (імплант) + 2-й етап (формувач + абатмент) + коронка.</p>
        <div class="opt-grid">${P.systems.map(sysOpt).join('')}</div>
      </fieldset>
      <fieldset class="calc-row" style="border:0;margin:0;padding-inline:0">
        <legend class="calc-label" style="font-family:var(--f-display);font-weight:620;color:var(--ink);margin-bottom:12px;padding:0">${esc(crownIn.label)}</legend>
        <div class="opt-grid">${crownIn.options.map((o, i) => `<label class="opt"><input type="radio" name="crown" value="${attr(o.value)}"${i === 0 ? ' checked' : ''}><span><b style="font-weight:600;color:var(--ink)">${esc(o.name)}</b><small>${o.price} € за коронку</small></span></label>`).join('')}</div>
      </fieldset>
      <fieldset class="calc-row" style="border:0;margin:0;padding-inline:0;border-bottom:0">
        <legend class="calc-label" style="font-family:var(--f-display);font-weight:620;color:var(--ink);margin-bottom:6px;padding:0">Додатково</legend>
        <p class="small muted" style="margin:0 0 6px">Після КТ може знадобитися синус-ліфтинг або кісткова пластика.</p>
        ${extras.items.map((e) => `<label class="toggle"><input type="checkbox" name="extra" value="${attr(e.id)}"><span>${esc(e.label.split(/\s+[(–]/)[0])}<small>${e.currency === 'UAH' ? `${e.min}–${e.max} грн за 1 імплант, рахується окремо` : e.min === e.max ? `+${e.min} € ${e.perImplant ? 'за 1 імплант' : ''}` : `${e.min}–${e.max} € · за потреби, 1 сегмент`}</small></span></label>`).join('')}
      </fieldset>
    </div>
    <aside class="panel--sticky" aria-live="polite">
      <div class="result">
        <p class="result__label">Орієнтовна вартість</p>
        <p class="result__sum" id="calc-sum">—</p>
        <p style="margin:0;color:#E6E8E3" id="calc-uah"></p>
        <p class="small" style="margin:6px 0 0;color:#9A9D96">Система: <span id="calc-sys-name" style="color:#fff"></span></p>
        <ul class="result__lines" id="calc-lines"></ul>
        <small>${esc(typeof C.disclaimer === 'string' ? C.disclaimer : 'Остаточна ціна визначається після консультації та КТ.')}</small>
        <a class="btn btn--primary" href="#booking" id="calc-send">Надіслати розрахунок лікарю ${icon('arrow')}</a>
        <button class="btn btn--ghost-light btn--block mt-s" type="button" id="calc-copy">Скопіювати розрахунок</button>
      </div>
      <p class="small muted mt-s">Ціни в євро; оплата — у гривнях за курсом на дату оплати. Повний прайс на імплантацію — у <a href="/cini/#implant-zuba-cina">розділі прайсу</a>.</p>
    </aside>
  </div>
  <script type="application/json" id="calc-data">${JSON.stringify({ pricing: P, inputs: C.inputs }).replace(/</g, '\\u003c')}</script>
  <div class="mt-l" style="margin-top:clamp(56px,7vw,96px)">${renderSections(d.sections)}${priceBlock(d.priceRefs || [])}</div>
  </div></section>${relatedBlock(d.related)}`;
  const body = pageHero(p) + tool;
  return page({ ...d, jsonld: [orgLd(), crumbsLd(d.breadcrumb, 'Калькулятор вартості', d.path)] }, body, { scripts: ['/js/tools.js'], booking: { title: d.cta?.title || 'Записатися на консультацію імплантолога', text: d.cta?.text || 'Лікар проведе огляд, КТ і складе точний план лікування та кошторис.', service: 'Імплантація' } });
}

/* ---------- Implant quiz ---------- */
export function quizPage(d) {
  const Q = d.quiz;
  const p = { ...d, noActions: true };
  const tool = `<section class="section" style="padding-top:clamp(40px,5vw,72px)"><div class="container">
  <div class="toolbox">
    <div class="panel quiz" id="quiz">
      <div style="display:flex;justify-content:space-between;font-size:.82rem;color:var(--muted);margin-bottom:8px"><span id="quiz-plabel">${esc(Q.progress.labels.start)}</span><span id="quiz-ppct">0%</span></div>
      <div class="quiz__progress" aria-hidden="true"><i></i></div>
      <div class="quiz__stage" aria-live="polite"><noscript><p>Для проходження тесту увімкніть JavaScript або <a href="#booking">запишіться на консультацію</a>.</p></noscript></div>
    </div>
    <aside class="grid" style="--g:16px">
      <div class="aside-card"><h2 style="font-size:1.1rem">Як працює тест</h2><ul class="checks small"><li>Кілька запитань про вашу ситуацію</li><li>Попередня рекомендація одразу після відповідей</li><li>Результат можна надіслати лікарю разом із заявкою</li></ul><p class="xsmall muted" style="margin:0">${esc(Q.disclaimer)}</p></div>
      <a class="tool" href="/calkulator-vartosti-implantacii-zubiv-pid-kluch/" style="background:var(--graphite-900)"><span class="tool__tag">Калькулятор</span><b>Порахуйте вартість імплантації</b><span class="link-arrow">Відкрити ${icon('arrow')}</span></a>
    </aside>
  </div>
  <script type="application/json" id="quiz-data">${JSON.stringify({ questions: Q.questions, results: Q.results, jawText: Q.jawText, ui: Q.ui, disclaimer: Q.disclaimer, progress: Q.progress, startQuestion: Q.startQuestion, fallbackResult: Q.fallbackResult }).replace(/</g, '\\u003c')}</script>
  <div class="mt-l" style="margin-top:clamp(56px,7vw,96px)">${priceBlock(d.priceRefs || [], { title: 'Ціни на імплантацію' })}</div>
  </div></section>${relatedBlock(d.related)}`;
  return page({ ...d, ogImage: d.original?.ogImage, jsonld: [orgLd(), crumbsLd(d.breadcrumb, d.h1, d.path)] }, pageHero(p) + tool, { scripts: ['/js/tools.js'], booking: { title: d.cta.title, text: d.cta.text, service: 'Імплантація' } });
}

/* ---------- Calendar reminder ---------- */
export function reminderPage(path) {
  const p = { path, h1: 'Додати нагадування в календар', metaTitle: 'Нагадування про чистку зубів у календар', metaDescription: 'Додайте в календар нагадування про наступну професійну гігієну в DentalKnysh, Львів, вул. Стуса, 24 — щоб не дати карієсу жодного шансу.', breadcrumb: [{ label: 'Гігієнічна чистка зубів', href: '/hihienichna-chystka-zubiv-lviv/' }] };
  const body = `<section class="phero"><div class="container container--narrow" style="max-width:820px">${crumbs(p.breadcrumb, 'Нагадування')}
    <p class="eyebrow">Професійна гігієна</p><h1>${esc(p.h1)}</h1>
    <p class="lead">Додайте нагадування про наступний візит на чистку зубів у свій календар, щоб не дати карієсу жодного шансу.</p>
    <div class="panel mt-m" id="reminder">
      <p class="result__label" style="color:var(--brand-700)">Нагадування через 6 місяців</p>
      <h2 style="font-size:var(--fs-h3);margin:.3em 0 .2em">Професійна гігієнічна чистка зубів</h2>
      <p class="muted">Дата нагадування: <b id="rem-date" style="color:var(--ink)">…</b></p>
      <div class="btn-row mt-m">
        <a class="btn btn--primary" id="rem-google" href="#" target="_blank" rel="noopener">${icon('calendar')} Google Календар</a>
        <a class="btn btn--outline" id="rem-ics" href="#" download="dentalknysh-gigiyena.ics">${icon('calendar')} Apple / iPhone (.ics)</a>
        <a class="btn btn--outline" id="rem-outlook" href="#" target="_blank" rel="noopener">${icon('calendar')} Outlook</a>
      </div>
      <p class="small muted mt-m" style="margin-bottom:0">Для iPhone та Apple Calendar подія додається через файл .ics — це стандартний спосіб.</p>
    </div>
    <div class="btn-row mt-m"><a class="btn btn--dark" href="${phone.href}">${icon('phone')} ${esc(phone.display)}</a><a class="btn btn--outline" href="/profesijna-chistka-zubiv/">Про професійну чистку</a></div>
  </div></section>`;
  return page({ ...p, jsonld: [orgLd(), crumbsLd(p.breadcrumb, 'Нагадування', path)] }, body, { scripts: ['/js/tools.js'], booking: { title: 'Записатися на професійну гігієну', text: 'Залиште номер — адміністратор підбере зручний час.', service: 'Гігієна' } });
}
