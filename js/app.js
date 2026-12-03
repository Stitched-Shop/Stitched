/* stitched. — router, basket and every stitch effect. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const D = window.STITCHED, app = $('#app'), root = document.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (RM) root.classList.add('rm');
  gsap.registerPlugin(ScrollTrigger, Flip);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!RM && window.Lenis) {
    lenis = new Lenis({ lerp: .085 });
    lenis.on('scroll', ScrollTrigger.update);
    ScrollTrigger.addEventListener('refresh', () => lenis.resize());
    new ResizeObserver(() => lenis.resize()).observe(document.body);
    window.__lenis = lenis;
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- pointer state ---------- */
  const M = { x: innerWidth / 2, y: innerHeight / 2, dx: 0, dy: 0, moved: true }, lightEl = $('.light');
  let flips = [], lastSign = 0;
  addEventListener('pointermove', e => {
    M.dx += e.clientX - M.x; M.dy += e.clientY - M.y; M.x = e.clientX; M.y = e.clientY;
    M.moved = true;
    const dx = e.movementX || 0;
    if (Math.abs(dx) > 28) {
      const s = Math.sign(dx);
      if (s !== lastSign) { lastSign = s; const now = performance.now(); flips = flips.filter(t => now - t < 800); flips.push(now); if (flips.length >= 6) { flips = []; gust(); } }
    }
  }, { passive: true });

  /* ---------- basket ---------- */
  const Basket = {
    items: (() => { try { return JSON.parse(localStorage.getItem('stitched-basket') || '[]'); } catch (e) { return []; } })(),
    save() { try { localStorage.setItem('stitched-basket', JSON.stringify(this.items)); } catch (e) {} this.paint(); },
    add(id) { if (!this.items.includes(id)) { this.items.push(id); track('add to basket', { piece: id }); } this.save(); },
    remove(id) { this.items = this.items.filter(x => x !== id); this.save(); },
    list() { return this.items.map(id => D.products.find(p => p.id === id)).filter(p => p && !p.sold); },
    total() { const l = this.list(), n = l.map(p => parseFloat(p.price)); return l.length && n.every(x => !isNaN(x)) ? '£' + n.reduce((a, b) => a + b, 0).toFixed(2).replace(/\.00$/, '') : '£XX'; },
    paint() { const n = this.list().length; $('#bagcount').textContent = n; $('.bag').classList.toggle('full', n > 0); }
  };
  Basket.paint();
  addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-pay]'); if (a) { track('pay clicked', { piece: a.dataset.pay }); try { localStorage.setItem('stitched-paying', a.dataset.pay); } catch (err) {} } }, true);
  /* back from Stripe: https://stitchedshop.co.uk/?paid=1 */
  if (/[?&]paid=/.test(location.search)) {
    try { const id = localStorage.getItem('stitched-paying'); localStorage.removeItem('stitched-paying'); track('order placed', { piece: id || 'unknown' }); if (id) Basket.remove(id); } catch (err) {}
    history.replaceState(null, '', location.pathname + '#/thanks');
  }

  /* ---------- curtain: loader + rip transitions ---------- */
  const cur = $('#curtain'), cl = $('.c-l'), cr = $('.c-r'), zip = $('.c-zip'), mid = $('.c-mid');
  (function frayEdges() {
    let l = '0 0,100% 0', r = '100% 0,0 0'; const n = 46;
    for (let i = 0; i <= n; i++) {
      const y = (i / n * 100).toFixed(2);
      l += `,calc(100% - ${i % 2 ? 4 : 24}px) ${y}%`;
      r += `,${i % 2 ? 23 : 3}px ${y}%`;
    }
    cl.style.clipPath = `polygon(${l},0 100%)`;
    cr.style.clipPath = `polygon(${r},100% 100%)`;
  })();

  function loader() {
    return new Promise(res => {
      if (RM) { cur.classList.add('open'); return res(); }
      const rect = $('#lrect'), needle = $('#lneedle'), count = $('#lcount'), o = { p: 0 }; let last = -1;
      gsap.timeline({ onComplete() { cur.classList.add('open'); mid.style.display = 'none'; gsap.set(zip, { opacity: 1, clipPath: 'inset(0 0 100% 0)' }); res(); } })
        .to(o, {
          p: 1, duration: 2.3, ease: 'steps(46)', onUpdate() {
            const s = Math.round(o.p * 46); if (s === last) return; last = s;
            rect.setAttribute('width', 110 + 600 * o.p);
            needle.setAttribute('transform', `translate(${110 + 600 * o.p},${s % 2 ? 108 : 64})`);
            count.textContent = 'thread ' + String(Math.round(o.p * 100)).padStart(3, '0') + '%';
            gsap.set(mid, { x: (Math.random() - .5) * 4, y: (Math.random() - .5) * 4 });
          }
        })
        .set(mid, { x: 0, y: 0 })
        .to(needle, { opacity: 0, duration: .2 })
        .to(zip, { clipPath: 'inset(0 0 0% 0)', duration: .45, ease: 'power2.in' })
        .to(mid, { opacity: 0, duration: .25 })
        .to(cl, { xPercent: -103, duration: 1, ease: 'power4.inOut' }, 'rip')
        .to(cr, { xPercent: 103, duration: 1, ease: 'power4.inOut' }, 'rip')
        .to(zip, { opacity: 0, duration: .3 }, 'rip');
    });
  }
  function curtainClose() {
    return new Promise(res => {
      cur.classList.remove('open');
      gsap.timeline({ onComplete: res })
        .to([cl, cr], { xPercent: 0, duration: .55, ease: 'expo.inOut' })
        .fromTo(zip, { opacity: 1, clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .22, ease: 'power2.out' }, '-=.08');
    });
  }
  function curtainOpen() {
    return new Promise(res => {
      gsap.timeline({ onComplete() { cur.classList.add('open'); res(); } })
        .to(zip, { opacity: 0, duration: .25 })
        .to(cl, { xPercent: -103, duration: .75, ease: 'expo.inOut' }, '<')
        .to(cr, { xPercent: 103, duration: .75, ease: 'expo.inOut' }, '<')
        .fromTo(app, { opacity: .4, scale: 1.015 }, { opacity: 1, scale: 1, duration: .75, ease: 'power2.out', clearProps: 'transform,opacity' }, '<');
    });
  }

  /* ---------- the running seam ---------- */
  let seam = null;
  /* The dashed thread is drawn once, in short pieces, and never redrawn. Scrolling only moves a clip
     edge and the needle, so the cost is the same at the top of the page as at the bottom. */
  const SEAM_SVG = `<div id="seam-clip" aria-hidden="true"><svg id="seam"><g id="seam-g" fill="none" stroke="#C9A13B" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="11 8"></g></svg></div>
    <svg id="seam-n" aria-hidden="true" width="2" height="2"><path d="M5 6 L8 34 L5 50 L2 34 Z" fill="#2B2B2B" opacity=".2"/><path d="M0 -4 L3.4 30 L0 46 L-3.4 30 Z" fill="#2B2B2B"/><ellipse cx="0" cy="3" rx="1.1" ry="4" fill="#F2EBDD"/></svg>`;
  function buildSeam() {
    const svg = $('#seam'); if (!svg) return;
    const W = app.clientWidth, H = app.offsetHeight, top = app.getBoundingClientRect().top + scrollY;
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const m = Math.max(14, Math.min(W * .035, 56));
    const ys = $$('[data-seam]', app).map(e => { const r = e.getBoundingClientRect(); return r.top + scrollY - top + r.height / 2; }).filter(y => y > 140 && y < H - 160).sort((a, b) => a - b);
    let px = W / 2, py = 70, side = 1; const segs = [];
    ys.concat([H - 6]).forEach((y, i, arr) => {
      const end = i === arr.length - 1, x = end ? W * .12 : (side > 0 ? W - m : m), my = (py + y) / 2;
      let d = `M${px} ${py} C${px} ${my} ${x} ${my} ${x} ${y}`;
      if (!end) { const r = Math.min(m * .45, 16), sw = side > 0 ? 0 : 1, dx = -side * 2 * r; d += ` a${r} ${r} 0 1 ${sw} ${dx} 0 a${r} ${r} 0 1 ${sw} ${-dx} 0`; }
      segs.push(d); px = x; py = y; side *= -1;
    });
    const g = $('#seam-g'); g.innerHTML = segs.map(d => `<path d="${d}"/>`).join('');
    const xs = [], yy = [], lut = []; let mx = 0;
    [...g.children].forEach(p => { const L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / 16)); for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); xs.push(q.x); yy.push(q.y); mx = Math.max(mx, q.y); lut.push(mx); } });
    const same = seam && seam.svg === svg;
    seam = { svg, clip: $('#seam-clip'), n: $('#seam-n'), H, lut, px: xs, py: yy, top, drawn: -1, cur: same ? Math.min(seam.cur, lut.length - 1) : 0 };
    if (RM) seam.n.style.display = 'none'; else seamFrame(0);
  }
  function seamFrame() {
    if (!seam || RM) return;
    const y = scrollY + innerHeight * .62 - seam.top, lut = seam.lut, N = lut.length - 1; let lo = 0, hi = N;
    while (lo < hi) { const md = (lo + hi) >> 1; if (lut[md] < y) lo = md + 1; else hi = md; }
    seam.cur += (lo - seam.cur) * .18;
    if (Math.abs(seam.cur - seam.drawn) < .03) return;
    seam.drawn = seam.cur;
    const f = Math.min(N - .001, Math.max(0, seam.cur)), i = f | 0, k = f - i;
    const ax = seam.px[i] + (seam.px[i + 1] - seam.px[i]) * k, ay = seam.py[i] + (seam.py[i + 1] - seam.py[i]) * k;
    const edge = lut[i] + (lut[i + 1] - lut[i]) * k + 2;
    const ddx = seam.px[i + 1] - seam.px[i], ddy = seam.py[i + 1] - seam.py[i];
    if (ddx || ddy) seam.ang = Math.atan2(ddy, ddx) * 180 / Math.PI - 90;
    seam.clip.style.clipPath = `inset(0 0 ${Math.max(0, seam.H - edge).toFixed(1)}px 0)`;
    seam.n.style.transform = `translate3d(${ax.toFixed(1)}px,${ay.toFixed(1)}px,0) rotate(${(seam.ang || 0).toFixed(1)}deg) scale(${(1 + Math.sin(f / .8) * .18).toFixed(2)})`;
  }

  /* ---------- swing tags (pendulum physics) ---------- */
  let tags = [];
  function tagsFrame() {
    if (!tags.length) return;
    const sv = lenis ? lenis.velocity : 0, mob = FINE ? 1 : .5, lim = innerWidth < 760 ? .18 : .5;
    for (const t of tags) {
      t.v += sv * .0007 * mob + M.dx * .00012;
      t.v = (t.v - .022 * Math.sin(t.a)) * .972; t.a += t.v; if (Math.abs(t.a) > lim) { t.a = Math.sign(t.a) * lim; t.v *= -.4; }
      if (Math.abs(t.v) < .0002 && Math.abs(Math.sin(t.a)) < .0005) { if (t.rest) continue; t.rest = true; } else t.rest = false;
      t.el.style.transform = `rotate(${t.a.toFixed(4)}rad)`;
    }
  }

  /* ---------- thread cursor (desktop only) ---------- */
  const cv = $('#cursor'), cx = cv.getContext('2d'), rope = [], marks = []; let nang = 0, cursorOn = false;
  if (FINE && !RM) {
    cursorOn = true; root.classList.add('has-cursor');
    for (let i = 0; i < 26; i++) rope.push({ x: M.x, y: M.y, px: M.x, py: M.y });
    const fit = () => { const r = 1; cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); };
    fit(); addEventListener('resize', fit);
    addEventListener('pointerdown', () => marks.push({ x: M.x, y: M.y, a: nang, t: performance.now() }));
  }
  function cursorFrame() {
    if (!cursorOn) return;
    const seg = 7;
    rope[0].x = M.x - Math.cos(nang) * 26; rope[0].y = M.y - Math.sin(nang) * 26;
    for (let i = 1; i < rope.length; i++) { const p = rope[i], vx = (p.x - p.px) * .9, vy = (p.y - p.py) * .9; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + .45; }
    for (let k = 0; k < 3; k++) for (let i = 1; i < rope.length; i++) {
      const a = rope[i - 1], b = rope[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, f = (d - seg) / d;
      if (i === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * .5; a.y += dy * f * .5; b.x -= dx * f * .5; b.y -= dy * f * .5; }
    }
    cx.clearRect(0, 0, innerWidth, innerHeight);
    const now = performance.now();
    for (let i = marks.length - 1; i >= 0; i--) {
      const mk = marks[i], age = (now - mk.t) / 4500; if (age > 1) { marks.splice(i, 1); continue; }
      cx.save(); cx.translate(mk.x, mk.y); cx.rotate(mk.a); cx.globalAlpha = 1 - age; cx.strokeStyle = '#C9A13B'; cx.lineWidth = 3; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(-9, 0); cx.lineTo(9, 0); cx.stroke(); cx.restore();
    }
    cx.lineCap = 'round'; cx.lineWidth = 1.8; cx.strokeStyle = '#C9A13B';
    for (let i = 1; i < rope.length; i++) { cx.globalAlpha = 1 - i / rope.length; cx.beginPath(); cx.moveTo(rope[i - 1].x, rope[i - 1].y); cx.lineTo(rope[i].x, rope[i].y); cx.stroke(); }
    cx.globalAlpha = 1;
    const tx = rope[0].x - rope[3].x, ty = rope[0].y - rope[3].y;
    if (Math.hypot(tx, ty) > 2) { let da = Math.atan2(ty, tx) - nang; da = Math.atan2(Math.sin(da), Math.cos(da)); nang += da * .25; }
    cx.save(); cx.translate(M.x, M.y); cx.rotate(nang);
    cx.fillStyle = 'rgba(43,43,43,.2)'; cx.beginPath(); cx.moveTo(3, 5); cx.lineTo(-12, 3); cx.lineTo(-27, 5); cx.lineTo(-12, 7); cx.fill();
    cx.fillStyle = '#2B2B2B'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-13, -2.6); cx.lineTo(-31, 0); cx.lineTo(-13, 2.6); cx.fill();
    cx.fillStyle = '#F2EBDD'; cx.beginPath(); cx.ellipse(-26, 0, 3, .9, 0, 0, 7); cx.fill();
    cx.restore();
  }

  /* ---------- easter egg: loose scraps blown across the screen ---------- */
  let lastGust = 0;
  function gust() {
    const now = performance.now(); if (RM || !FINE || now - lastGust < 2600) return; lastGust = now;
    const cols = ['#2E3A4F', '#C9A13B', '#2B2B2B', '#D8CDB4', '#9C5B3C'];
    for (let i = 0; i < 18; i++) {
      const el = document.createElement('div'), th = i % 3 === 0; el.className = 'scrap';
      el.style.cssText = `top:${Math.random() * 90}vh;width:${th ? 70 : 12 + Math.random() * 34}px;height:${th ? 2 : 8 + Math.random() * 26}px;background-color:${th ? '#C9A13B' : cols[i % 5]}`;
      document.body.appendChild(el);
      gsap.fromTo(el, { x: -90, y: 0, rotation: Math.random() * 90 }, { x: innerWidth + 180, y: (Math.random() - .5) * 320, rotation: 360 + Math.random() * 720, duration: .9 + Math.random() * 1.1, delay: Math.random() * .3, ease: 'power1.in', onComplete: () => el.remove() });
    }
  }

  /* ---------- one frame loop for everything ---------- */
  gsap.ticker.add(t => {
    if (lenis) { lenis.raf(t * 1000); if (Math.abs(lenis.velocity) > 95) gust(); }
    if (document.hidden) return;
    seamFrame(t); tagsFrame(); cursorFrame();
    if (M.moved) { M.moved = false; lightEl.style.transform = `translate3d(${M.x}px,${M.y}px,0)`; }
    M.dx = 0; M.dy = 0;
  });

  /* ---------- per-page setup ---------- */
  let cleanup = [];
  function teardown() {
    ScrollTrigger.getAll().forEach(t => t.kill());
    cleanup.forEach(f => { try { f(); } catch (e) {} }); cleanup = []; tags = []; seam = null;
  }
  const DIV = {
    running: w => { let d = ''; for (let x = 2; x < w; x += 22) d += `M${x} 12h13`; return d; },
    zigzag: w => { let d = 'M0 20'; for (let x = 0, i = 0; x <= w; x += 13, i++) d += `L${x} ${i % 2 ? 4 : 20}`; return d; },
    cross: w => { let d = ''; for (let x = 6; x < w; x += 24) d += `M${x} 5l13 14M${x + 13} 5l-13 14`; return d; },
    blanket: w => { let d = `M0 20H${w}`; for (let x = 8; x < w; x += 16) d += `M${x} 20V5`; return d; }
  };

  function initCommon() {
    // embroidered headings stitch themselves in
    $$('.emb', app).forEach(el => {
      if (RM) return;
      gsap.fromTo(el, { clipPath: 'inset(-20% 100% -20% -5%)' }, { clipPath: 'inset(-20% -5% -20% -5%)', duration: 1, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    // patches fly in, land, and get sewn down
    if (RM) $$('.patch', app).forEach(e => e.classList.add('sewn'));
    else ScrollTrigger.batch($$('.patch', app), {
      start: 'top 94%', once: true,
      onEnter: els => gsap.fromTo(els,
        { x: i => (i % 2 ? 1 : -1) * (40 + Math.random() * 60), y: 90, rotation: () => (Math.random() - .5) * 16, opacity: 0 },
        { x: 0, y: 0, rotation: 0, opacity: 1, duration: .9, ease: 'expo.out', stagger: .07, onComplete() { els.forEach(e => e.classList.add('sewn')); } })
    });
    // stitched dividers, a different stitch each time
    $$('.divider', app).forEach(el => {
      const w = el.clientWidth;
      el.innerHTML = `<svg width="${w}" height="24"><path d="${DIV[el.dataset.stitch](w)}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      if (!RM) gsap.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 55%', scrub: true } });
    });
    // swing tags
    if (!RM) $$('[data-swing]', app).forEach((el, i) => {
      const t = { el, a: (i % 2 ? .3 : -.3), v: 0 }; tags.push(t);
      el.addEventListener('pointermove', e => { t.v += (e.movementX || 0) * .006; });
    });
    // unpick reveals
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('open', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
    $$('.tile', app).forEach(tile => {
      const u = $('.unpick', tile); if (!$('.flap', u)) return;
      if (FINE && !RM) {
        const on = () => u.classList.add('open'), off = () => u.classList.remove('open');
        tile.addEventListener('mouseenter', on); tile.addEventListener('mouseleave', off);
        tile.addEventListener('focus', on); tile.addEventListener('blur', off);
      } else if (RM) u.classList.add('open'); else io.observe(u);
    });
    // "rehomed" stamps slam down
    const sio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; sio.unobserve(e.target);
      setTimeout(() => { e.target.classList.add('in'); (e.target.closest('.tile') || e.target.parentNode).classList.add('thud'); }, 700);
    }), { threshold: .6 });
    $$('.stamp', app).forEach(s => sio.observe(s));
    cleanup.push(() => { io.disconnect(); sio.disconnect(); });
    // placeholder forms (nothing is sent anywhere yet)
    $$('form[data-form]', app).forEach(f => f.addEventListener('submit', e => { e.preventDefault(); f.nextElementSibling.textContent = f.dataset.form; f.reset(); }));
    // footer spool
    if (!RM) {
      gsap.fromTo('#spool', { rotation: 0 }, { rotation: 900, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: .5 } });
      gsap.fromTo('.spool-thread', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 95%', end: 'bottom bottom', scrub: .5 } });
      gsap.fromTo('.f-links a', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .7, stagger: .14, ease: 'power1.inOut', scrollTrigger: { trigger: '.f-links', start: 'top 92%' } });
    }
  }

  const Init = {
    home() {
      const stack = $('.hero-stack');
      if (stack && !RM) {
        gsap.from($$('.hs-card', stack), { y: 60, opacity: 0, rotation: 0, duration: 1.1, ease: 'expo.out', stagger: .12, delay: .15 });
        const shots = $$('.hs-front img', stack); let i = 0;
        if (shots.length > 1) { const id = setInterval(() => { shots[i].classList.remove('on'); i = (i + 1) % shots.length; shots[i].classList.add('on'); }, 3800); cleanup.push(() => clearInterval(id)); }
      }
      const reel = $('.reel'), track = $('.reel-track');
      if (!RM) gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: reel, pin: true, anticipatePin: 1, scrub: FINE ? .6 : .3, end: () => '+=' + (track.scrollWidth - innerWidth), invalidateOnRefresh: true } });
      const ba = $('.ba'), range = ba && $('input', ba);
      if (range) range.addEventListener('input', () => { ba.style.setProperty('--x', range.value + '%'); });
    },
    shop() {
      const st = { type: 'all', sizes: new Set(), avail: false }, tiles = $$('#shopgrid .tile'), btns = $$('.filters button');
      const match = t => (st.type === 'all' || t.dataset.type === st.type) && (!st.sizes.size || st.sizes.has(t.dataset.size)) && (!st.avail || t.dataset.sold === '0');
      btns.forEach(b => b.addEventListener('click', () => {
        const f = b.dataset.f, v = b.dataset.v;
        if (f === 'type') st.type = v; else if (f === 'size') st.sizes.has(v) ? st.sizes.delete(v) : st.sizes.add(v); else st.avail = !st.avail;
        btns.forEach(x => x.setAttribute('aria-pressed', x.dataset.f === 'type' ? x.dataset.v === st.type : x.dataset.f === 'size' ? st.sizes.has(x.dataset.v) : st.avail));
        const state = RM ? null : Flip.getState(tiles);
        tiles.forEach(t => { t.classList.toggle('hide', !match(t)); if (!RM) t.classList.remove('sewn'); });
        $('#empty').classList.toggle('show', !tiles.some(match));
        if (state) Flip.from(state, {
          duration: .7, ease: 'expo.inOut', stagger: .02, absolute: true,
          onEnter: els => gsap.fromTo(els, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .5 }),
          onLeave: els => gsap.to(els, { opacity: 0, scale: .5, duration: .3 }),
          onComplete() { tiles.forEach(t => { gsap.set(t, { opacity: 1 }); t.classList.add('sewn'); }); ScrollTrigger.refresh(); buildSeam(); }
        });
      }));
    },
    product(id) {
      const p = D.products.find(x => x.id === id); if (!p) return;
      const gal = $('#gal'), tilt = $('.tilt', gal), main = $('#mainimg'), loupe = $('.loupe', gal);
      const setLoupe = () => { loupe.style.backgroundImage = `url("${main.src}")`; };
      setLoupe();
      $$('.thumbs button').forEach(b => b.addEventListener('click', () => {
        main.src = b.dataset.src; setLoupe();
        $$('.thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b));
      }));
      if (FINE && !RM) {
        gal.addEventListener('pointermove', e => {
          const r = gal.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height, Z = 3;
          gsap.to(tilt, { rotationY: (px - .5) * 12, rotationX: -(py - .5) * 12, duration: .5, ease: 'power2.out' });
          loupe.style.left = px * 100 + '%'; loupe.style.top = py * 100 + '%';
          loupe.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
          loupe.style.backgroundPosition = `${-(px * r.width * Z - 95)}px ${-(py * r.height * Z - 95)}px`;
        });
        gal.addEventListener('pointerleave', () => gsap.to(tilt, { rotationY: 0, rotationX: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
      } else loupe.remove();
      const add = $('#add');
      if (add) {
        const mark = () => { if (Basket.items.includes(p.id)) { add.textContent = 'in your basket'; add.disabled = true; $('#added').innerHTML = '<a href="#/basket">go to basket →</a>'; } };
        mark();
        add.addEventListener('click', () => {
          Basket.add(p.id);
          const bag = $('.bag');
          if (!RM) {
            const r = main.getBoundingClientRect(), b = bag.getBoundingClientRect(), fly = main.cloneNode();
            fly.className = 'fly'; fly.removeAttribute('id'); fly.alt = '';
            fly.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
            document.body.appendChild(fly);
            gsap.timeline({ onComplete() { fly.remove(); } })
              .to(fly, { scaleX: .5, duration: .22, ease: 'power2.in', transformOrigin: '0 50%' })
              .to(fly, { scaleY: .5, duration: .22, ease: 'power2.in' })
              .to(fly, { x: b.left - r.left, y: b.top - r.top - r.height * .25, scaleX: .06, scaleY: .06, rotation: 20, duration: .65, ease: 'power3.in' })
              .to(bag, { scaleX: 1.35, scaleY: .8, duration: .12 }).to(bag, { scaleX: 1, scaleY: 1, duration: .6, ease: 'elastic.out(1.2,.4)' });
          }
          mark();
        });
      }
    },
    drops() {
      if (!$('#count')) return;
      const next = new Date(D.nextDrop).getTime(), last = new Date(D.lastDrop).getTime(), digs = {}, bars = $$('#pbar i');
      $$('.dig').forEach(d => digs[d.dataset.u] = d);
      function tick() {
        const now = Date.now(), left = Math.max(0, next - now), s = Math.floor(left / 1000);
        const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
        for (const k in v) { const t = String(v[k]).padStart(2, '0'), el = digs[k]; if (el.textContent !== t) { el.textContent = t; if (!RM) gsap.fromTo(el, { strokeDashoffset: 48 }, { strokeDashoffset: 0, duration: .6, ease: 'power2.out' }); } }
        const pr = Math.min(1, Math.max(0, (now - last) / (next - last))), on = Math.round(pr * bars.length);
        bars.forEach((b, i) => b.classList.toggle('on', i < on));
        $('#plabel').textContent = left ? `sewing the next drop — ${Math.round(pr * 100)}% stitched` : 'the drop is live.';
        if (v.s === 0 || !$('#countsr').textContent) $('#countsr').textContent = `${v.d} days, ${v.h} hours and ${v.m} minutes until the next drop`;
      }
      tick(); const iv = setInterval(tick, 1000); cleanup.push(() => clearInterval(iv));
    },
    basket() {
      const body = $('#basketbody');
      (function paint() {
        const l = Basket.list();
        body.innerHTML = l.length ? l.map(p => `<div class="b-item"><img src="${imgFor(p, 0)}" alt=""><div><h3>${p.name}</h3><span class="mono">1 of 1 · ${p.type} · size ${p.size}</span></div><div style="text-align:right"><div class="mono">£${p.price}</div><button class="mono" data-rm="${p.id}">remove</button></div></div>`).join('') +
          `<div class="b-total"><span>total</span><span>${Basket.total()}</span></div><p class="mono pay-note" style="margin:-.4rem 0 1.2rem">plus delivery if you choose post. collecting is free.</p><a class="btn" href="#/checkout">checkout</a>`
          : `<p class="lede">your basket is empty.</p><a class="btn" href="#/shop">go to the shop</a>`;
        $$('[data-rm]', body).forEach(b => b.addEventListener('click', () => { track('remove from basket', { piece: b.dataset.rm }); Basket.remove(b.dataset.rm); paint(); }));
      })();
    },
    thanks() {
      const n = Basket.list().length;
      $('#thanksmore').innerHTML = n ? `<p class="mono" style="margin-bottom:1.4rem">there ${n === 1 ? 'is 1 more piece' : 'are ' + n + ' more pieces'} in your basket. <a href="#/checkout">pay for ${n === 1 ? 'it' : 'them'} →</a></p>` : '';
    },
    checkout() {
      const l = Basket.list();
      $('#checkoutsum').innerHTML = l.length ? l.map(p => `<div class="b-item"><img src="${imgFor(p, 0)}" alt=""><div><h3>${p.name}</h3><span class="mono">size ${p.size} · £${p.price}</span></div><div style="text-align:right">${p.pay ? `<a class="btn" href="${p.pay.replace(/"/g, '&quot;')}" data-pay="${p.id}">pay £${p.price}</a>` : '<span class="mono pay-note">message us to buy this one</span>'}</div></div>`).join('') + `<div class="b-total"><span>total</span><span>${Basket.total()}</span></div><p class="mono pay-note">plus delivery if you choose post. collecting is free.</p>`
        : `<p class="lede">nothing to check out yet.</p><a class="btn" href="#/shop">go to the shop</a>`;
    }
  };

  /* ---------- router ---------- */
  const TITLES = { home: 'one of one. every time.', shop: 'the shop', product: 'a 1 of 1', drops: 'the drop', story: 'our story', faq: 'faq + contact', basket: 'your basket', checkout: 'checkout', thanks: 'thank you' };
  let first = true, busy = false, again = false;
  function parse() { const h = location.hash.replace(/^#\/?/, '').split('/'); return { name: Pages[h[0]] ? h[0] : 'home', arg: h[1] }; }
  async function go() {
    if (busy) { again = true; return; } busy = true;
    const { name, arg } = parse();
    $('.nav').classList.remove('menu-open'); $('.menu-btn').setAttribute('aria-expanded', 'false');
    if (!first && !RM) await curtainClose();
    teardown();
    app.innerHTML = SEAM_SVG + Pages[name](arg);
    document.title = 'stitched. — ' + TITLES[name];
    track(null, { url: '/' + (name === 'home' ? '' : name + (arg ? '/' + arg : '')), title: document.title });
    $$('.nav-links a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/' + name));
    const toTop = () => { scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); };
    ScrollTrigger.clearScrollMemory(); toTop();
    initCommon(); Init[name] && Init[name](arg);
    ScrollTrigger.refresh(); toTop(); buildSeam();
    if (first) {
      first = false;
      try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
      ScrollTrigger.refresh(); buildSeam();
      await loader();
    } else { app.focus({ preventScroll: true }); if (!RM) await curtainOpen(); }
    busy = false; if (again) { again = false; go(); }
  }
  addEventListener('hashchange', go);
  $('.menu-btn').addEventListener('click', e => { const o = $('.nav').classList.toggle('menu-open'); e.currentTarget.setAttribute('aria-expanded', o); });
  let rz; new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { if (!busy) buildSeam(); }, 250); }).observe(app);
  window.contentReady.then(() => { Basket.paint(); go(); });
})();
