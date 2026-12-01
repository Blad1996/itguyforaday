/* ==========================================================================
   IT Guy For A Day — main.js (vanilla, no dependencies)
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.documentElement.classList.add('js');

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Header: solid on scroll, hide on scroll down ---------- */
  const header = $('.site-header');
  const menuToggle = $('.menu-toggle');
  const mobileMenu = $('.mobile-menu');
  let lastY = window.scrollY;

  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      const menuOpen = menuToggle && menuToggle.getAttribute('aria-expanded') === 'true';
      const megaOpen = $('.has-mega.is-open');
      if (!menuOpen && !megaOpen) header.classList.toggle('is-hidden', y > lastY && y > 500);
    }
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const setMenu = open => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) header.classList.remove('is-hidden');
  };
  if (menuToggle) menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', mobileMenu || document.createElement('div')).forEach(a => a.addEventListener('click', () => setMenu(false)));
  matchMedia('(min-width: 1101px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- Mega menu (hover + click + keyboard) ---------- */
  $$('.has-mega').forEach(item => {
    const btn = $('.nav-link', item);
    let closeTimer;
    const open = state => {
      item.classList.toggle('is-open', state);
      btn.setAttribute('aria-expanded', String(state));
    };
    btn.addEventListener('click', () => open(!item.classList.contains('is-open')));
    if (finePointer) {
      item.addEventListener('mouseenter', () => { clearTimeout(closeTimer); open(true); });
      item.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => open(false), 160); });
    }
    item.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) open(false); });
    document.addEventListener('click', e => { if (!item.contains(e.target)) open(false); });
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    setMenu(false);
    $$('.has-mega.is-open').forEach(i => { i.classList.remove('is-open'); $('.nav-link', i).setAttribute('aria-expanded', 'false'); $('.nav-link', i).focus(); });
  });

  /* ---------- Reveal on scroll ---------- */
  const revealTargets = $$('[data-reveal], .steps, [data-radar]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(el => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(el => io.observe(el));
  }
  // auto-stagger children of [data-stagger]
  $$('[data-stagger]').forEach(group => {
    $$('[data-reveal]', group).forEach((el, i) => el.style.setProperty('--delay', `${i * 0.08}s`));
  });

  /* ---------- Animated counters ---------- */
  const counters = $$('[data-count]');
  const runCounter = el => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = prefix + target + suffix; return; }
    const duration = 1600;
    const start = performance.now();
    const step = now => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
    }), { threshold: 0.6 });
    counters.forEach(c => cio.observe(c));
  } else counters.forEach(runCounter);

  /* ---------- Card spotlight (follows the mouse) ---------- */
  if (finePointer) {
    $$('.card, .card-light').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- 3D tilt for glass panels ---------- */
  if (finePointer && !reduceMotion) {
    $$('[data-tilt]').forEach(el => {
      const max = parseFloat(el.dataset.tilt) || 6;
      el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Network canvas (hero + CTA backgrounds) ---------- */
  $$('canvas.net').forEach(canvas => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const host = canvas.parentElement;
    const density = parseFloat(canvas.dataset.density) || 1;
    const accent = canvas.dataset.accent || '255,138,71';
    let w = 0, h = 0, dpr = 1, nodes = [], running = false, raf = null;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(95, (w * h) / 15000) * density);
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.8, hot: Math.random() < 0.18
      }));
      if (reduceMotion) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const maxDist = 140;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reduceMotion) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < -20) a.x = w + 20; if (a.x > w + 20) a.x = -20;
          if (a.y < -20) a.y = h + 20; if (a.y > h + 20) a.y = -20;
          const dxm = mouse.x - a.x, dym = mouse.y - a.y, dm = Math.hypot(dxm, dym);
          if (dm < 160) { a.x -= dxm * 0.004; a.y -= dym * 0.004; }
        }
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < maxDist * maxDist) {
            const alpha = (1 - Math.sqrt(d) / maxDist) * 0.32;
            ctx.strokeStyle = (a.hot || b.hot) ? `rgba(${accent},${alpha * 1.4})` : `rgba(248,244,238,${alpha * 0.6})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        // mouse links
        const dmx = a.x - mouse.x, dmy = a.y - mouse.y, dmm = Math.hypot(dmx, dmy);
        if (dmm < 180) {
          ctx.strokeStyle = `rgba(${accent},${(1 - dmm / 180) * 0.55})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      for (const n of nodes) {
        ctx.beginPath();
        ctx.fillStyle = n.hot ? `rgba(${accent},.95)` : 'rgba(248,244,238,.55)';
        if (n.hot) { ctx.shadowColor = `rgba(${accent},.9)`; ctx.shadowBlur = 12; } else ctx.shadowBlur = 0;
        ctx.arc(n.x, n.y, n.hot ? n.r + 0.8 : n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const start = () => { if (!running && !reduceMotion) { running = true; loop(); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    host.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    resize();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? start() : stop()))).observe(host);
    } else start();
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  });

  /* ---------- Tabs (services, locations) ---------- */
  $$('[data-tabs]').forEach(root => {
    const tabs = $$('[role="tab"]', root);
    const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    const select = (i, { focus = false, animate = true, updateHash = false } = {}) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
        if (on && animate && !reduceMotion) {
          panels[j].classList.remove('is-entering'); void panels[j].offsetWidth; panels[j].classList.add('is-entering');
        }
      });
      if (focus) tabs[i].focus();
      const list = tabs[i].parentElement;
      if (list.scrollWidth > list.clientWidth) tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
      if (updateHash && tabs[i].dataset.hash) history.replaceState(null, '', `#${tabs[i].dataset.hash}`);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, { updateHash: true }));
      t.addEventListener('keydown', e => {
        const n = tabs.length;
        let k = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') k = (i + 1) % n;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') k = (i - 1 + n) % n;
        if (e.key === 'Home') k = 0;
        if (e.key === 'End') k = n - 1;
        if (k !== null) { e.preventDefault(); select(k, { focus: true, updateHash: true }); }
      });
    });
    const fromHash = () => {
      const h = location.hash.slice(1);
      const idx = tabs.findIndex(t => t.dataset.hash === h);
      if (idx > -1) { select(idx, { animate: false }); root.scrollIntoView({ behavior: 'auto', block: 'start' }); return true; }
      return false;
    };
    if (!fromHash()) select(Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true')), { animate: false });
    window.addEventListener('hashchange', fromHash);
  });

  /* ---------- Coverage map (service areas) ---------- */
  const radar = $('[data-radar]');
  if (radar) {
    const NS = 'http://www.w3.org/2000/svg';
    const gSpokes = $('.spokes', radar);
    const gPts = $('.pts', radar);
    // [name, bearing° from north, radius, outside GTA] — schematic, not to scale
    const points = [
      ['Markham', 10, 52, 0], ['Richmond Hill', 338, 68, 0], ['Newmarket', 352, 118, 0], ['Brampton', 290, 96, 0],
      ['Mississauga', 248, 88, 0], ['Milton', 263, 124, 0], ['Oakville', 238, 114, 0], ['Oshawa', 80, 116, 0],
      ['Hamilton', 232, 172, 1], ['St. Catharines', 202, 192, 1], ['Niagara Falls', 188, 228, 1], ['Kitchener', 272, 215, 1],
      ['Guelph', 283, 178, 1], ['Barrie', 343, 200, 1], ['Collingwood', 322, 248, 1], ['Orillia', 356, 240, 1],
      ['Peterborough', 55, 208, 1], ['Cobourg', 84, 192, 1]
    ];
    points.forEach(([name, bearing, r, out], i) => {
      const a = bearing * Math.PI / 180;
      const x = +(300 + r * Math.sin(a)).toFixed(1);
      const y = +(300 - r * Math.cos(a)).toFixed(1);
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('class', 'spoke');
      Object.entries({ x1: 300, y1: 300, x2: x, y2: y, pathLength: 1 }).forEach(([k, v]) => line.setAttribute(k, v));
      line.style.setProperty('--i', i);
      gSpokes.appendChild(line);
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', `pt ${out ? 'pt--out' : 'pt--in'}`);
      g.style.setProperty('--i', i);
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', out ? 4.5 : 3.5);
      const t = document.createElementNS(NS, 'text');
      const right = x >= 300;
      t.setAttribute('x', right ? x + 10 : x - 10); t.setAttribute('y', y + 4);
      t.setAttribute('text-anchor', right ? 'start' : 'end');
      t.textContent = name;
      g.append(c, t);
      gPts.appendChild(g);
    });
  }

  /* ---------- Booking form ---------- */
  const form = $('#booking-form');
  if (form) {
    const status = $('.form-status', form);
    // "Other / not sure" in City or area -> ask which city (required only then)
    const areaSel = form.querySelector('#f-area');
    const otherWrap = form.querySelector('#area-other-wrap');
    const otherInput = form.querySelector('#f-area-other');
    if (areaSel && otherWrap && otherInput) {
      const syncOther = () => {
        const isOther = areaSel.value === 'Other';
        otherWrap.hidden = !isOther;
        otherInput.disabled = !isOther;
        otherInput.required = isOther;
        if (isOther) otherInput.focus();
      };
      areaSel.addEventListener('change', syncOther);
    }

    const offer = new URLSearchParams(location.search).get('offer');
    if (offer) { const f = form.querySelector('[name="form_fields[entry_offer]"]'); if (f) f.value = offer; }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      status.className = 'form-status';
      if (!form.checkValidity()) {
        form.reportValidity();
        status.textContent = 'Please complete the required fields.';
        status.classList.add('is-error');
        return;
      }
      const data = new FormData(form);
      const endpoint = form.dataset.endpoint;
      const btn = form.querySelector('[type="submit"]');
      if (endpoint) {
        btn.disabled = true;
        status.textContent = 'Sending…';
        // Send clean field names (name, company, email…) as a simple form post.
        const params = new URLSearchParams();
        for (const [k, v] of data.entries()) {
          const m = k.match(/^form_fields\[(.+)\]$/);
          params.append(m ? m[1] : k, v);
        }
        try {
          const res = await fetch(endpoint, { method: 'POST', body: params });
          const out = await res.json().catch(() => ({ ok: res.ok }));
          if (!res.ok || out.ok === false) throw new Error(out.error || String(res.status));
          form.reset();
          status.textContent = 'Thanks. We received your request and will email you to confirm a time.';
          status.classList.add('is-ok');
          if (form.dataset.redirect) window.location.href = form.dataset.redirect;
        } catch (err) {
          const msg = err && err.message === 'rate'
            ? 'We already received a request from this email a moment ago. Please wait a minute.'
            : 'Something went wrong. Please email <a href="mailto:info@itguyforaday.ca">info@itguyforaday.ca</a>.';
          status.innerHTML = msg;
          status.classList.add('is-error');
        } finally { btn.disabled = false; }
      } else {
        const g = k => data.get(`form_fields[${k}]`) || '';
        const body = [
          `Name: ${g('name')}`, `Company: ${g('company')}`, `Email: ${g('email')}`, `Phone: ${g('phone')}`,
          `City or area: ${g('area') === 'Other' ? (g('area_other') || 'Other') : g('area')}`, `Computers: ${g('device_band')}`, `How soon: ${g('timing')}`, '',
          'What is wrong:', g('message')
        ].join('\n');
        window.location.href = `mailto:info@itguyforaday.ca?subject=${encodeURIComponent(`Book a day: ${g('company') || g('name')}`)}&body=${encodeURIComponent(body)}`;
        status.textContent = 'Your email app should open with your request ready to send.';
        status.classList.add('is-ok');
      }
    });
  }
})();
