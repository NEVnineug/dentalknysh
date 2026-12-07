/* DentalKnysh — site interactions (vanilla, no dependencies) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: scrolled state ---------- */
  const header = $('.header');
  const onScroll = () => {
    const y = scrollY;
    header && header.classList.toggle('is-scrolled', y > 8);
    actionbar && actionbar.classList.toggle('is-visible', y > 420);
  };
  const actionbar = $('.actionbar');
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Desktop dropdowns (click + keyboard; hover handled by CSS) ---------- */
  const items = $$('.nav__item.has-dd');
  const closeAll = (except) => items.forEach((it) => { if (it !== except) { it.classList.remove('is-open'); $('.nav__link', it)?.setAttribute('aria-expanded', 'false'); } });
  items.forEach((it) => {
    const btn = $('.nav__link', it);
    btn.addEventListener('click', (e) => {
      if (btn.tagName === 'A' && !it.classList.contains('is-open') && matchMedia('(hover: none)').matches) e.preventDefault();
      if (btn.tagName !== 'BUTTON' && !matchMedia('(hover: none)').matches) return;
      const open = !it.classList.contains('is-open');
      closeAll(it);
      it.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    it.addEventListener('mouseleave', () => { it.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); });
    it.addEventListener('focusout', (e) => { if (!it.contains(e.relatedTarget)) { it.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav__item')) closeAll(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeAll(); closeDrawer(); closeLightbox(); } });

  /* ---------- Mobile drawer ---------- */
  const burger = $('.burger');
  const drawer = $('#drawer');
  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Відкрити меню');
    document.body.classList.remove('menu-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.inert = true;
  }
  if (burger && drawer) {
    drawer.inert = true;
    burger.addEventListener('click', () => {
      const open = !drawer.classList.contains('is-open');
      if (!open) return closeDrawer();
      drawer.classList.add('is-open');
      drawer.inert = false;
      drawer.setAttribute('aria-hidden', 'false');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Закрити меню');
      document.body.classList.add('menu-open');
    });
    $$('.drawer__group>button', drawer).forEach((b) => b.addEventListener('click', () => {
      const sub = b.nextElementSibling;
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      sub.classList.toggle('is-open', open);
    }));
    $$('a', drawer).forEach((a) => a.addEventListener('click', closeDrawer));
    addEventListener('resize', () => { if (innerWidth > 1180) closeDrawer(); });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('[data-reveal],[data-reveal-stagger]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else revealEls.forEach((el) => el.classList.add('is-in'));

  /* ---------- Counters ---------- */
  const fmt = (n, dec) => n.toLocaleString('uk-UA', { minimumFractionDigits: dec, maximumFractionDigits: dec }).replace(/ /g, ' ');
  const counters = $$('[data-count]');
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split('.')[1] || '').length;
    if (reduce) { el.textContent = fmt(target, dec); return; }
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e, dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { runCounter(x.target); cio.unobserve(x.target); } }), { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Tabs ---------- */
  $$('[role="tablist"]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
          select(n, true);
        }
      });
    });
  });

  /* ---------- Horizontal scrollers ---------- */
  $$('[data-hscroll]').forEach((wrap) => {
    const track = $('.hscroll', wrap);
    const prev = $('[data-prev]', wrap), next = $('[data-next]', wrap);
    if (!track || !prev) return;
    const step = () => track.clientWidth * 0.8;
    const upd = () => {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
  });

  /* ---------- Lightbox ---------- */
  let lb, lbImg, lbCap, group = [], idx = 0, lastFocus;
  function buildLb() {
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Перегляд фото');
    const ico = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    lb.innerHTML = `<img alt=""><p class="lightbox__cap"></p>
      <button class="icon-btn lb-close" type="button" aria-label="Закрити">${ico('M6 6l12 12M18 6L6 18')}</button>
      <button class="icon-btn lb-prev" type="button" aria-label="Попереднє фото">${ico('M15 6l-6 6 6 6')}</button>
      <button class="icon-btn lb-next" type="button" aria-label="Наступне фото">${ico('M9 6l6 6-6 6')}</button>`;
    document.body.appendChild(lb);
    lbImg = $('img', lb); lbCap = $('.lightbox__cap', lb);
    $('.lb-close', lb).addEventListener('click', closeLightbox);
    $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'Tab') { // focus trap
        const f = $$('button', lb); const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    let sx = null;
    lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); sx = null; });
  }
  function show(i) {
    idx = (i + group.length) % group.length;
    const b = group[idx];
    lbImg.src = b.dataset.full;
    lbImg.alt = b.querySelector('img')?.alt || '';
    lbCap.textContent = b.dataset.caption || lbImg.alt;
    const multi = group.length > 1;
    $('.lb-prev', lb).hidden = !multi; $('.lb-next', lb).hidden = !multi;
  }
  function closeLightbox() {
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-full]');
    if (!b) return;
    e.preventDefault();
    if (!lb) buildLb();
    const g = b.dataset.group || 'default';
    group = $$(`[data-full][data-group="${g}"]`);
    if (!group.length) group = [b];
    lastFocus = b;
    show(group.indexOf(b));
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    $('.lb-close', lb).focus();
  });

  /* ---------- Scrollspy (TOC + price nav) ---------- */
  $$('[data-spy]').forEach((nav) => {
    const links = $$('a[href^="#"]', nav);
    const map = new Map();
    links.forEach((a) => { const t = document.getElementById(decodeURIComponent(a.hash.slice(1))); if (t) map.set(t, a); });
    if (!map.size || !('IntersectionObserver' in window)) return;
    const visible = new Set();
    const set = () => {
      let best = null;
      for (const t of map.keys()) if (visible.has(t) && (!best || t.getBoundingClientRect().top < best.getBoundingClientRect().top)) best = t;
      if (!best) {
        const first = [...map.keys()][0];
        if (first.getBoundingClientRect().top > innerHeight * 0.4) links.forEach((l) => l.classList.remove('is-active'));
        return;
      }
      links.forEach((l) => l.classList.toggle('is-active', l === map.get(best)));
      const a = map.get(best);
      const ol = a.closest('ol');
      if (ol && ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: a.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' });
      else if (ol && ol.scrollHeight > ol.clientHeight + 4) {
        const d = a.getBoundingClientRect().top - ol.getBoundingClientRect().top;
        ol.scrollTo({ top: ol.scrollTop + d - ol.clientHeight / 2, behavior: reduce ? 'auto' : 'smooth' });
      }
    };
    const io = new IntersectionObserver((en) => { en.forEach((x) => x.isIntersecting ? visible.add(x.target) : visible.delete(x.target)); set(); }, { rootMargin: '-15% 0px -60% 0px' });
    map.forEach((_, t) => io.observe(t));
  });

  /* ---------- Price search ---------- */
  const ps = $('#price-search');
  if (ps) {
    const rows = $$('.prow:not(.prow--sub), .promo__row');
    const sections = $$('.psection');
    const empty = $('.psearch__empty');
    const norm = (s) => s.toLowerCase().replace(/[’'ʼ`]/g, '').replace(/ё/g, 'е');
    rows.forEach((r) => { r.dataset.text = norm(r.textContent); r.dataset.html = r.querySelector('.prow__name')?.innerHTML || ''; });
    let t;
    ps.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const q = norm(ps.value.trim());
        let any = false;
        rows.forEach((r) => {
          const hit = !q || r.dataset.text.includes(q);
          r.classList.toggle('is-hidden', !hit);
          const name = r.querySelector('.prow__name');
          if (name && r.dataset.html) name.innerHTML = r.dataset.html;
          if (hit && q && name) {
            const txt = name.textContent; const i = norm(txt).indexOf(q);
            if (i > -1 && !name.querySelector('small')) name.innerHTML = `${esc(txt.slice(0, i))}<mark>${esc(txt.slice(i, i + q.length))}</mark>${esc(txt.slice(i + q.length))}`;
          }
          any = any || hit;
        });
        sections.forEach((s) => {
          const has = !q || $$('.prow:not(.prow--sub):not(.is-hidden), .promo__row:not(.is-hidden)', s).length > 0;
          s.classList.toggle('is-hidden', !has);
          $$('.prow--sub, .pricegroup__title, .price-note, .promo__tag', s).forEach((x) => { x.style.display = q ? 'none' : ''; });
          $$('.promo', s).forEach((p) => { p.style.display = q && !$$('.promo__row:not(.is-hidden)', p).length ? 'none' : ''; });
        });
        if (empty) empty.style.display = any ? 'none' : 'block';
      }, 120);
    });
  }
  function esc(s) { return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* ---------- Doctors filter ---------- */
  const df = $('[data-doc-filter]');
  if (df) {
    const chips = $$('.chip', df);
    const docs = $$('.doc[data-tags]');
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      const f = c.dataset.filter;
      docs.forEach((d) => d.classList.toggle('is-hidden', f !== 'all' && !d.dataset.tags.split(' ').includes(f)));
    }));
  }

  /* ---------- Open-now indicator (Europe/Kyiv) ---------- */
  $$('[data-open-now]').forEach((el) => {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      const get = (t) => parts.find((p) => p.type === t)?.value;
      const day = get('weekday'); const mins = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
      const sched = { Mon: [540, 1200], Tue: [540, 1200], Wed: [540, 1200], Thu: [540, 1200], Fri: [540, 1200], Sat: [540, 900] };
      const s = sched[day];
      const open = s && mins >= s[0] && mins < s[1];
      el.classList.toggle('is-open', !!open);
      el.textContent = open ? 'Зараз відчинено' : 'Зараз зачинено';
      el.hidden = false;
    } catch { /* noop */ }
  });

  /* ---------- Map facade ---------- */
  $$('[data-map]').forEach((m) => {
    const b = $('button', m);
    b && b.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = m.dataset.map; f.title = 'DentalKnysh на карті'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.appendChild(f); b.remove();
    });
  });

  /* ---------- Booking forms ---------- */
  const phoneOk = (v) => v.replace(/\D/g, '').replace(/^380/, '0').replace(/^80/, '0').length >= 10;
  $$('form[data-booking]').forEach((form) => {
    const wrap = form.closest('.form');
    const phone = $('input[name="phone"]', form);
    if (phone) {
      phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+380 '; });
      phone.addEventListener('blur', () => { if (phone.value.trim() === '+380') phone.value = ''; });
      phone.addEventListener('input', () => {
        let d = phone.value.replace(/\D/g, '');
        if (d.startsWith('0')) d = '38' + d;
        if (!d.startsWith('380')) d = '380' + d.replace(/^3?8?0?/, '');
        if (d.startsWith('3800')) d = '380' + d.slice(4); // typed local 0XX after the +380 prefix
        d = d.slice(0, 12);
        const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean);
        phone.value = '+' + p[0] + (p[1] ? ` (${p[1]}` + (p[1].length === 2 ? ')' : '') : '') + (p[2] ? ' ' + p[2] : '') + (p[3] ? '-' + p[3] : '') + (p[4] ? '-' + p[4] : '');
      });
    }
    // prefill service / doctor from URL (?service=Імплантація&doctor=...)
    const qs = new URLSearchParams(location.search);
    const svc = form.dataset.service || qs.get('service');
    if (svc) $$('input[name="service[]"]', form).forEach((i) => { if (i.value === svc) i.checked = true; });
    const doc = qs.get('doctor');
    const msg = $('textarea[name="message"]', form);
    if (doc && msg && !msg.value) msg.value = `Хочу записатися до лікаря: ${doc}`;

    const setErr = (input, bad) => input.closest('.field')?.classList.toggle('is-invalid', bad);
    $$('input[required]', form).forEach((i) => i.addEventListener('input', () => setErr(i, false)));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('input[name="name"]', form);
      const consent = $('input[name="consent"]', form);
      let bad = false;
      if (name && name.value.trim().length < 2) { setErr(name, true); bad = true; }
      if (phone && !phoneOk(phone.value)) { setErr(phone, true); bad = true; }
      const status = $('.form__status', wrap);
      status.className = 'form__status';
      if (consent && !consent.checked) { status.textContent = 'Будь ласка, підтвердіть згоду на обробку персональних даних.'; status.className = 'form__status is-error'; bad = true; }
      if (bad) { $('.is-invalid input', form)?.focus(); return; }
      const btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading');
      if (document.documentElement.hasAttribute('data-preview')) {
        btn.classList.remove('is-loading');
        status.innerHTML = 'Це демо-версія сайту: перевірку полів можна протестувати, але заявки надсилаються лише з основного хостингу. Записатися: <a href="tel:+380636798196">+38 (063) 67-98-196</a>.';
        status.className = 'form__status is-error';
        return;
      }
      const data = new FormData(form);
      data.append('page', location.pathname);
      try {
        const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.ok === false) throw new Error(json.error || 'send');
        wrap.classList.add('is-done');
        wrap.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        if (window.dataLayer) window.dataLayer.push({ event: 'booking_submit', page: location.pathname });
      } catch (err) {
        status.innerHTML = 'Не вдалося надіслати заявку. Зателефонуйте нам: <a href="tel:+380636798196">+38 (063) 67-98-196</a> або напишіть у Viber/Telegram.';
        status.className = 'form__status is-error';
      } finally { btn.classList.remove('is-loading'); }
    });
  });

  /* ---------- "Show more" for long galleries ---------- */
  $$('[data-more]').forEach((btn) => btn.addEventListener('click', () => {
    const wrap = btn.parentElement.previousElementSibling;
    if (!wrap) return;
    $$('[data-more-item]', wrap).forEach((x) => { x.hidden = false; });
    btn.parentElement.remove();
  }));

  /* ---------- Year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
