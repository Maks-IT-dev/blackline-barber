/* ==========================================================
   BLACKLINE BARBER CLUB — script.js
   Модулі: ui helpers · header/menu · scrollspy · reveal · counters ·
           image fallback · tabs · slider · lightbox · booking form
   ========================================================== */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header: scrolled state + back-to-top ---------- */
  const header = $('.site-header');
  const toTop = $('#to-top');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    toTop.classList.toggle('is-visible', y > 900);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ---------- Hero parallax (легкий, вимикається при reduced-motion) ---------- */
  const heroMedia = $('.hero-media');
  if (heroMedia && !reduceMotion) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        heroMedia.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  const toggle = $('.nav-toggle');
  const nav = $('#site-nav');
  const mqMobile = window.matchMedia('(max-width: 1080px)');

  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  }
  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); toggle.focus(); }
  });
  mqMobile.addEventListener('change', () => setMenu(false));

  /* ---------- Smooth scroll for in-page links (offsets handled by CSS scroll-margin) ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', id);
  });

  /* ---------- Scroll-spy ---------- */
  const spyLinks = $$('.site-nav ul a');
  const spyMap = new Map(spyLinks.map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      spyLinks.forEach(l => l.classList.remove('is-active'));
      spyMap.get(en.target.id)?.classList.add('is-active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  spyMap.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Counters ---------- */
  const fmt = (n, dec, sep) => {
    const s = n.toFixed(dec);
    return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0') : s;
  };
  const counters = $$('[data-count]');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        obs.unobserve(en.target);
        const el = en.target;
        const end = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || '0', 10);
        const sep = !!el.dataset.sep;
        const t0 = performance.now(), dur = 1800;
        const tick = now => {
          const p = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(end * eased, dec, sep);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach(c => co.observe(c));
  }

  /* ---------- Photo slots ----------
     Поки реального фото немає, слот показує нейтральну плитку з локальним шляхом
     (images/…), куди його треба покласти. Після завантаження фото плитка зникає.
     lazy-зображення не генерують "error" до підвантаження, тому логіка йде від зворотного. */
  function applyFallback(ph, img) {
    if (ph.classList.contains('is-empty')) return;
    ph.classList.add('is-empty');
    const hint = document.createElement('span');
    hint.className = 'ph-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = img ? img.getAttribute('src') : '';
    ph.appendChild(hint);
  }
  function removeFallback(ph) {
    ph.classList.remove('is-empty');
    $('.ph-hint', ph)?.remove();
  }
  $$('.ph').forEach(ph => {
    const img = $('img', ph);
    applyFallback(ph, img);
    if (!img) return;
    const ok = () => { if (img.naturalWidth > 0) removeFallback(ph); };
    img.addEventListener('load', ok);
    img.addEventListener('error', () => applyFallback(ph, img));
    if (img.complete) ok();
  });

  /* ---------- Real map (embed підключається через data-map-src) ---------- */
  const mapFrame = $('#map-frame');
  const mapSrc = (mapFrame?.dataset.mapSrc || '').trim();
  if (mapFrame && /^https:\/\/(www\.google\.com\/maps\/embed|www\.openstreetmap\.org\/export\/embed)/.test(mapSrc)) {
    const ifr = document.createElement('iframe');
    ifr.src = mapSrc;
    ifr.title = 'Карта: розташування BLACKLINE Barber Club';
    ifr.loading = 'lazy';
    ifr.referrerPolicy = 'no-referrer-when-downgrade';
    ifr.allowFullscreen = true;
    mapFrame.replaceChildren(ifr);
    mapFrame.classList.add('is-live');
  }

  /* ---------- Tabs (with arrow-key support) ---------- */
  const tabs = $$('.tab');
  function selectTab(tab, focus = false) {
    tabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('is-active', on);
    });
    tab.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- Reviews slider ---------- */
  const slider = $('.slider');
  $$('[data-slide]').forEach(btn => btn.addEventListener('click', () => {
    const card = $('.review', slider);
    const step = card.getBoundingClientRect().width + 20;
    slider.scrollBy({ left: step * Number(btn.dataset.slide), behavior: reduceMotion ? 'auto' : 'smooth' });
  }));
  slider.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const step = $('.review', slider).getBoundingClientRect().width + 20;
      slider.scrollBy({ left: e.key === 'ArrowRight' ? step : -step, behavior: 'smooth' });
    }
  });

  /* ---------- Gallery lightbox ---------- */
  const lb = $('#lightbox');
  const lbMedia = $('.lb-media', lb);
  const items = $$('.g-item');
  let lbIndex = 0, lbOpener = null;

  function renderLb(i) {
    lbIndex = (i + items.length) % items.length;
    const src = $('.ph', items[lbIndex]);
    lbMedia.innerHTML = '';
    const clone = src.cloneNode(true);
    const img = $('img', clone);
    if (img) img.loading = 'eager';
    lbMedia.appendChild(clone);
  }
  function openLb(i, opener) {
    lbOpener = opener;
    renderLb(i);
    if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
    document.body.classList.add('lb-open');
  }
  function closeLb() {
    if (lb.open) lb.close();
    lb.removeAttribute('open');
  }
  items.forEach((it, i) => it.addEventListener('click', () => openLb(i, it)));
  lb.addEventListener('close', () => { document.body.classList.remove('lb-open'); lbOpener?.focus(); });
  lb.addEventListener('click', e => {
    const act = e.target.closest('[data-lb]')?.dataset.lb;
    if (act === 'close' || e.target === lb) return closeLb();
    if (act === 'prev') renderLb(lbIndex - 1);
    if (act === 'next') renderLb(lbIndex + 1);
  });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') renderLb(lbIndex - 1);
    if (e.key === 'ArrowRight') renderLb(lbIndex + 1);
  });

  /* ==========================================================
     BOOKING FORM
     ========================================================== */
  const form = $('#booking-form');
  const successBox = $('#booking-success');
  const status = $('#form-status');
  const f = {
    name: $('#f-name'), phone: $('#f-phone'), service: $('#f-service'), master: $('#f-master'),
    date: $('#f-date'), time: $('#f-time'), comment: $('#f-comment'), consent: $('#f-consent'), hp: $('#f-website')
  };

  // Графік: 0 = неділя
  const HOURS = { 0: [11, 19], 1: [10, 21], 2: [10, 21], 3: [10, 21], 4: [10, 21], 5: [10, 21], 6: [10, 21] };
  const MAX_DAYS_AHEAD = 60;

  const pad = n => String(n).padStart(2, '0');
  const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const maxDate = new Date(today); maxDate.setDate(maxDate.getDate() + MAX_DAYS_AHEAD);
  f.date.min = toISO(today);
  f.date.max = toISO(maxDate);

  /* --- helpers: errors --- */
  function setError(input, msg) {
    const wrap = input.closest('.field');
    const err = $('.error', wrap);
    err.textContent = msg || '';
    if (msg) { input.setAttribute('aria-invalid', 'true'); wrap.classList.remove('is-valid'); }
    else { input.removeAttribute('aria-invalid'); wrap.classList.add('is-valid'); }
    return !msg;
  }

  /* --- phone mask: +38 (0XX) XXX-XX-XX --- */
  function normalizePhoneDigits(raw) {
    let d = raw.replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(2);     // +380… → 0…
    d = d.replace(/^0+/, d ? '0' : '');   // «00…» → «0…» (маска вже підставляє 0)
    if (d && d[0] !== '0') d = '0' + d;
    return d.slice(0, 10);
  }
  function formatPhone(raw) {
    const r = raw.replace(/\D/g, '');
    if (r === '3' || r === '38') return '+' + r;   // користувач ще вводить код країни
    const d = normalizePhoneDigits(raw);
    if (!d) return '';
    let out = '+38 (' + d.slice(0, 3);
    if (d.length >= 3) out += ')';
    if (d.length > 3) out += ' ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  }
  // Маска працює лише з цифрами: підтримує ввід «067…», «+38 067…», «380 67…» та вставку з буфера.
  f.phone.addEventListener('input', () => { f.phone.value = formatPhone(f.phone.value); });

  /* --- time slots for selected date --- */
  function buildSlots() {
    const sel = f.time;
    sel.innerHTML = '';
    if (!f.date.value) {
      sel.disabled = true;
      sel.add(new Option('Спершу оберіть дату', ''));
      return;
    }
    const d = parseISO(f.date.value);
    const [open, close] = HOURS[d.getDay()];
    const now = new Date();
    const isToday = toISO(d) === toISO(now);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const slots = [];
    for (let m = open * 60; m <= close * 60 - 60; m += 30) {
      if (isToday && m < nowMin + 30) continue;
      slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
    }
    if (!slots.length) {
      sel.disabled = true;
      sel.add(new Option('На цю дату вільного часу немає', ''));
      return;
    }
    sel.disabled = false;
    sel.add(new Option('Оберіть час', ''));
    slots.forEach(s => sel.add(new Option(s, s)));
  }

  /* --- validators --- */
  const validators = {
    name() {
      const v = f.name.value.trim();
      if (!v) return setError(f.name, 'Вкажіть ваше ім\'я');
      if (!/^[\p{L}'’\- ]{2,40}$/u.test(v)) return setError(f.name, 'Лише літери, від 2 до 40 символів');
      return setError(f.name);
    },
    phone() {
      const d = normalizePhoneDigits(f.phone.value);
      if (d.length <= 1) return setError(f.phone, 'Вкажіть номер телефону');
      if (d.length !== 10) return setError(f.phone, 'Номер має містити 10 цифр, напр. +38 (067) 123-45-67');
      return setError(f.phone);
    },
    service() {
      return setError(f.service, f.service.value ? '' : 'Оберіть послугу');
    },
    date() {
      if (!f.date.value) return setError(f.date, 'Оберіть дату візиту');
      const d = parseISO(f.date.value);
      if (isNaN(d)) return setError(f.date, 'Некоректна дата');
      if (d < today) return setError(f.date, 'Дата не може бути в минулому');
      if (d > maxDate) return setError(f.date, `Запис доступний на ${MAX_DAYS_AHEAD} днів уперед`);
      return setError(f.date);
    },
    time() {
      if (f.time.disabled && f.date.value) return setError(f.time, 'Оберіть іншу дату');
      return setError(f.time, f.time.value ? '' : 'Оберіть час');
    },
    consent() {
      return setError(f.consent, f.consent.checked ? '' : 'Потрібна ваша згода');
    }
  };

  // live validation: on blur first, then on every change once touched
  Object.entries(validators).forEach(([key, fn]) => {
    const el = f[key];
    el.addEventListener('blur', () => { el.dataset.touched = '1'; if (key !== 'consent') fn(); });
    const live = () => { if (el.dataset.touched || el.getAttribute('aria-invalid')) fn(); };
    el.addEventListener('input', live);
    el.addEventListener('change', () => { el.dataset.touched = '1'; fn(); });
  });
  f.date.addEventListener('change', () => { buildSlots(); if (f.time.dataset.touched) validators.time(); });

  /* --- preselect service / master from buttons --- */
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-book-service]');
    const m = e.target.closest('[data-book-master]');
    if (s) { f.service.value = s.dataset.bookService; setError(f.service); }
    if (m) f.master.value = m.dataset.bookMaster;
    if ((s || m) && !successBox.hidden) resetForm();
  });

  /* --- submit --- */
  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.textContent = '';

    // honeypot: боти заповнюють приховане поле
    if (f.hp.value) { showSuccess(); return; }

    const results = Object.values(validators).map(fn => fn());
    if (results.includes(false)) {
      const firstBad = form.querySelector('[aria-invalid="true"]');
      firstBad?.focus();
      status.textContent = 'Перевірте виділені поля';
      return;
    }

    const btn = $('button[type="submit"]', form);
    const label = $('.btn-label', btn);
    btn.disabled = true; label.textContent = 'Надсилаємо…';

    const payload = {
      name: f.name.value.trim(),
      phone: '+38' + normalizePhoneDigits(f.phone.value),
      service: f.service.value,
      master: f.master.value,
      date: f.date.value,
      time: f.time.value,
      comment: f.comment.value.trim()
    };

    try {
      /* ---- ПІДКЛЮЧІТЬ БЕКЕНД ТУТ ----
         await fetch('/api/booking', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify(payload)
         }).then(r => { if (!r.ok) throw new Error(); });
         Або: Telegram Bot API, Formspree, Google Apps Script, CRM (Altegio / YCLIENTS). */
      await new Promise(r => setTimeout(r, 700)); // ДЕМО: імітація запиту, дані нікуди не передаються
      showSuccess(payload);
    } catch (err) {
      status.textContent = 'Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте нам.';
    } finally {
      btn.disabled = false; label.textContent = 'Перевірити форму (демо)';
    }
  });

  const DAYS = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота'];
  function showSuccess(p) {
    if (!p) return;
    const d = parseISO(p.date);
    const set = (k, v) => { $(`[data-s="${k}"]`, successBox).textContent = v; };
    set('name', p.name);
    set('phone', f.phone.value);
    set('service', p.service);
    set('master', p.master);
    set('when', `${DAYS[d.getDay()]}, ${d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })}, ${p.time}`);
    form.hidden = true;
    $('.booking-title').hidden = true;
    $('.booking-sub').hidden = true;
    successBox.hidden = false;
    successBox.focus();
  }

  function resetForm() {
    form.reset();
    $$('.field', form).forEach(w => w.classList.remove('is-valid'));
    $$('[aria-invalid]', form).forEach(i => i.removeAttribute('aria-invalid'));
    $$('[data-touched]', form).forEach(i => delete i.dataset.touched);
    $$('.error', form).forEach(er => { er.textContent = ''; });
    buildSlots();
    status.textContent = '';
    successBox.hidden = true;
    form.hidden = false;
    $('.booking-title').hidden = false;
    $('.booking-sub').hidden = false;
  }
  $('#btn-reset').addEventListener('click', () => { resetForm(); f.name.focus(); });

  buildSlots();
})();
