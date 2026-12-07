/* DentalKnysh — interactive tools: implant cost calculator, implant quiz, calendar reminder.
   Pricing / branching logic mirrors the original site 1:1 (see content/calculator.json, content/quiz.json). */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const data = (id) => { const el = document.getElementById(id); return el ? JSON.parse(el.textContent) : null; };
  const nf = (n) => Math.round(n).toLocaleString('uk-UA').replace(/ /g, ' ');

  /* send a prepared text into the booking form and scroll to it */
  function toBooking(text) {
    const msg = $('#booking textarea[name="message"]');
    if (msg) msg.value = text;
    const b = document.getElementById('booking');
    if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => $('#booking input[name="name"]')?.focus({ preventScroll: true }), 600);
  }

  /* ================= Calculator ================= */
  const C = data('calc-data');
  const calc = $('#calc');
  if (C && calc) {
    const P = C.pricing;
    const state = { qty: 1, sys: P.systems[0].id, crown: 'metal', extras: new Set() };
    const sysOf = () => P.systems.find((s) => s.id === state.sys) || P.systems[0];
    const crownName = { metal: 'Металокерамічна', zirconia: 'Цирконієва' };
    const extras = C.inputs.find((i) => i.id === 'extras').items;

    function compute() {
      const s = sysOf();
      const one = s.stage1 + s.stage2 + P.crowns[state.crown];
      let min = one * state.qty, max = min;
      for (const e of extras) {
        if (!state.extras.has(e.id) || e.currency !== 'EUR') continue;
        const k = e.perImplant ? state.qty : 1;
        min += e.min * k; max += e.max * k;
      }
      let uah = null;
      const ph = extras.find((e) => e.currency === 'UAH');
      if (ph && state.extras.has(ph.id)) uah = [ph.min * state.qty, ph.max * state.qty];
      return { s, one, min, max, uah };
    }
    const range = (a, b, cur = '€') => (a === b ? `${nf(a)} ${cur}` : `${nf(a)}–${nf(b)} ${cur}`);

    function text() {
      const r = compute();
      const ex = extras.filter((e) => state.extras.has(e.id)).map((e) => e.copyName).join(', ') || 'без додаткових опцій';
      return `Розрахунок імплантації (орієнтовно)\nКількість: ${state.qty}\nСистема: ${r.s.name}\nКоронка: ${crownName[state.crown]}\nОпції: ${ex}\nСума: ${range(r.min, r.max)}${r.uah ? ` + ${r.uah[0]}–${r.uah[1]} грн (фотополімер)` : ''}\n\nОстаточна ціна — після консультації та КТ.`;
    }

    function render() {
      const r = compute();
      $('#calc-sum').textContent = range(r.min, r.max);
      $('#calc-uah').innerHTML = r.uah ? `Додатково: <b>${r.uah[0]}–${r.uah[1]} грн</b> (фотополімер)` : '';
      $('#calc-qty').value = state.qty;
      $('#calc-qty-out').textContent = state.qty;
      $('#calc-minus').disabled = state.qty <= 1;
      $('#calc-plus').disabled = state.qty >= 3;
      $('#calc-hint').textContent = state.qty === 1 ? '' : 'Це орієнтир (ціна може відрізнятися після КТ та планування).';
      const lines = [
        [`1-й етап (імплант) × ${state.qty}`, `${nf(r.s.stage1 * state.qty)} €`],
        [`2-й етап (формувач + абатмент) × ${state.qty}`, `${nf(r.s.stage2 * state.qty)} €`],
        [`Коронка ${crownName[state.crown].toLowerCase()} × ${state.qty}`, `${nf(P.crowns[state.crown] * state.qty)} €`],
        ...extras.filter((e) => state.extras.has(e.id) && e.currency === 'EUR').map((e) => {
          const k = e.perImplant ? state.qty : 1;
          return [e.copyName + (e.perImplant && state.qty > 1 ? ` × ${state.qty}` : ''), range(e.min * k, e.max * k)];
        }),
      ];
      $('#calc-lines').innerHTML = lines.map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('');
      $('#calc-sys-name').textContent = r.s.name;
    }

    $('#calc-minus').addEventListener('click', () => { state.qty = Math.max(1, state.qty - 1); render(); });
    $('#calc-plus').addEventListener('click', () => { state.qty = Math.min(3, state.qty + 1); render(); });
    $$('input[name="sys"]', calc).forEach((i) => i.addEventListener('change', () => { state.sys = i.value; render(); }));
    $$('input[name="crown"]', calc).forEach((i) => i.addEventListener('change', () => { state.crown = i.value; render(); }));
    $$('input[name="extra"]', calc).forEach((i) => i.addEventListener('change', () => { i.checked ? state.extras.add(i.value) : state.extras.delete(i.value); render(); }));
    $('#calc-copy').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      try { await navigator.clipboard.writeText(text()); btn.textContent = 'Скопійовано ✓'; } catch { btn.textContent = 'Не вдалося скопіювати'; }
      setTimeout(() => { btn.textContent = 'Скопіювати розрахунок'; }, 1800);
    });
    $('#calc-send').addEventListener('click', (e) => { e.preventDefault(); toBooking(text()); });
    render();
  }

  /* ================= Quiz ================= */
  const Q = data('quiz-data');
  const quiz = $('#quiz');
  if (Q && quiz) {
    const qs = Object.fromEntries(Q.questions.map((q) => [q.id, q]));
    const rs = Object.fromEntries(Q.results.map((r) => [r.id, r]));
    let history = [], answers = {};
    const stage = $('.quiz__stage', quiz);
    const bar = $('.quiz__progress i', quiz);
    const plab = $('#quiz-plabel', quiz), ppct = $('#quiz-ppct', quiz);
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const arrow = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

    function progress(p) {
      bar.style.width = p + '%';
      plab.textContent = p === 100 ? Q.progress.labels.done : p === 15 ? Q.progress.labels.start : Q.progress.labels.inProgress;
      ppct.textContent = p + '%';
    }
    function showQ(id, push = true) {
      const q = qs[id];
      if (push) history.push(id);
      progress(q.progress);
      stage.innerHTML = `<div class="fade-in"><p class="quiz__step">Питання ${history.length}</p><h2 id="quiz-q" tabindex="-1">${esc(q.question)}</h2>
        <div class="quiz__answers" role="group" aria-labelledby="quiz-q">${q.answers.map((a, i) => `<button type="button" class="quiz__answer" data-i="${i}"><span>${esc(a.text)}</span>${arrow}</button>`).join('')}</div>
        <div class="quiz__nav">${history.length > 1 ? '<button type="button" class="quiz__back">← Назад</button>' : '<span></span>'}<span class="xsmall muted">${esc(Q.disclaimer)}</span></div></div>`;
      $$('.quiz__answer', stage).forEach((b) => b.addEventListener('click', () => {
        const a = q.answers[+b.dataset.i];
        answers[id] = a.value;
        if (a.result) showR(a.result); else if (a.next) showQ(a.next);
      }));
      $('.quiz__back', stage)?.addEventListener('click', () => {
        const cur = history.pop(); delete answers[cur];
        showQ(history[history.length - 1], false);
      });
      if (history.length > 1 || !push) $('#quiz-q', stage).focus({ preventScroll: true });
    }
    function showR(id) {
      let r = rs[id] || rs[Q.fallbackResult];
      let title = r.title, paras = r.paragraphs || [];
      if (r.dynamic) {
        const jaw = Q.jawText[answers.allJaw] ?? Q.jawText.default;
        title = r.titleTemplate.replace('{jawText}', jaw).replace(/\s+/g, ' ');
        paras = r.paragraphTemplates.map((t) => t.replace('{jawText}', jaw).replace(/\s+/g, ' '));
      }
      progress(100);
      const path = history.map((h) => { const q = qs[h]; const a = q.answers.find((x) => x.value === answers[h]); return a ? a.text : ''; }).filter(Boolean).join(' → ');
      const trust = Q.ui.trustBarOnResult;
      stage.innerHTML = `<div class="quiz__result fade-in"><p class="quiz__step">${esc(Q.ui.resultLabel)}</p><h2 id="quiz-q" tabindex="-1">${esc(title)}</h2>
        <div class="prose">${paras.map((p) => `<p>${esc(p)}</p>`).join('')}<p><strong>${esc(Q.ui.consultationNote)}</strong></p></div>
        <div class="btn-row mt-m"><a class="btn btn--primary" href="#booking" id="quiz-cta">${esc(Q.ui.cta)} ${arrow}</a><button type="button" class="btn btn--outline" id="quiz-restart">${esc(Q.ui.restart)}</button></div>
        <p class="small muted mt-m">${esc(trust.intro)}: ${trust.items.map(esc).join(' · ')}</p>
        <p class="xsmall muted">${esc(Q.disclaimer)}</p></div>`;
      $('#quiz-cta').addEventListener('click', (e) => { e.preventDefault(); toBooking(`Результат тесту «Який варіант імплантації підійде»: ${title}\nМої відповіді: ${path}`); });
      $('#quiz-restart').addEventListener('click', () => { history = []; answers = {}; showQ(Q.startQuestion); });
      $('#quiz-q', stage).focus({ preventScroll: true });
      quiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    showQ(Q.startQuestion);
  }

  /* ================= Calendar reminder (hygiene in 6 months) ================= */
  const rem = $('#reminder');
  if (rem) {
    const d = new Date(); d.setMonth(d.getMonth() + 6); d.setHours(10, 0, 0, 0);
    const end = new Date(d.getTime() + 60 * 60 * 1000);
    const z = (n) => String(n).padStart(2, '0');
    const stamp = (x) => `${x.getUTCFullYear()}${z(x.getUTCMonth() + 1)}${z(x.getUTCDate())}T${z(x.getUTCHours())}${z(x.getUTCMinutes())}00Z`;
    const title = 'Професійна гігієнічна чистка зубів — DentalKnysh';
    const details = 'Час записатися на професійну гігієну. Телефон: +38 (063) 67-98-196. https://dentalknysh.com.ua/profesijna-chistka-zubiv/';
    const loc = 'DentalKnysh, вул. Василя Стуса, 24, Львів';
    $('#rem-date').textContent = d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
    $('#rem-google').href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${stamp(d)}/${stamp(end)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(loc)}`;
    $('#rem-outlook').href = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&startdt=${d.toISOString()}&enddt=${end.toISOString()}&body=${encodeURIComponent(details)}&location=${encodeURIComponent(loc)}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DentalKnysh//UA', 'BEGIN:VEVENT', `UID:${Date.now()}@dentalknysh.com.ua`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(d)}`, `DTEND:${stamp(end)}`, `SUMMARY:${title}`, `DESCRIPTION:${details}`, `LOCATION:${loc.replace(/,/g, '\\,')}`, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Нагадування', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    $('#rem-ics').href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  }
})();
