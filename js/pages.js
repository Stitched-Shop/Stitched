/* Page templates. Each function returns the HTML for one page.
   All wording comes from the content/ folder (edit it at /admin). */
(function () {
  const D = window.STITCHED;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rot = (i, k) => (((i * 37 + (k || 0) * 11) % 9) - 4) * .55;
  const price = p => '£' + esc(p.price);
  const t = v => esc(v).replace(/\n/g, '<br>');
  const S = k => window.SITE[k] || {};
  const link = (url, label) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>` : `<span>${esc(label)}</span>`;
  const stitches = () => Array.from({ length: 15 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  const divider = t => `<div class="divider" data-stitch="${t}" aria-hidden="true"></div>`;

  function tile(p, i, a, open) {
    return `<a class="patch tile" href="#/product/${p.id}" style="--r:${rot(i)}deg" data-type="${p.type}" data-size="${p.size}" data-sold="${p.sold ? 1 : 0}">
      <div class="unpick">
        <img loading="lazy" src="${imgFor(p, 0)}" alt="${esc(p.name)}, a reworked ${p.type}, size ${p.size}">
        ${open === true ? '' : `<div class="flap flap-l"><span class="mono">1 of 1</span></div><div class="flap flap-r"><span class="mono">${p.type}</span></div>
        <div class="useam" aria-hidden="true">${stitches()}</div>`}
        ${p.sold ? '<div class="stamp">rehomed</div>' : ''}
      </div>
      <div class="tile-meta"><h3>${esc(p.name)}</h3><span class="mono">1 of 1 · ${p.type}</span></div>
      <div class="swing" data-swing><span class="str"></span><div class="tag"><b>${p.sold ? 'gone' : price(p)}</b>size ${p.size}</div></div>
    </a>`;
  }

  const ICON = {
    found: '<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M100 46 a12 12 0 1 1 12 -12 c0 10 -12 10 -12 22 L30 100 h140 L100 56"/><path d="M52 100 v70 h96 v-70" stroke-dasharray="10 8"/></svg>',
    unpicked: '<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M100 20 v160" stroke-dasharray="2 14"/><path d="M84 40 h32 M84 70 h32 M84 100 h32" /><path d="M70 130 q20 10 6 30 M124 126 q-18 16 4 36 M100 140 q14 12 -4 30" stroke-width="3"/></svg>',
    stitched: '<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 150 l20 -30 l20 30 l20 -30 l20 30 l20 -30 l20 30 l20 -30 l20 30"/><path d="M150 20 l10 70 l-10 20 l-10 -20 z" fill="currentColor"/><path d="M150 30 q-60 -10 -110 50" stroke-width="2.5"/></svg>',
    yours: '<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M100 10 v40" stroke-width="2.5"/><path d="M70 50 h60 l20 22 v108 h-100 v-108 z"/><circle cx="100" cy="70" r="6"/><path d="M78 140 v-36 l-10 8 M104 150 l22 -50 M132 140 v-36 l-10 8" stroke-dasharray="8 6"/></svg>'
  };
  const ICONS = [ICON.found, ICON.unpicked, ICON.stitched, ICON.yours];
  const reelPanel = (st, i, all) => `<div class="reel-panel"><div><span class="num">${String(i + 1).padStart(2, '0')} / ${String(all.length).padStart(2, '0')}</span><h2>${t(st.title)}</h2><p>${t(st.text)}</p></div>${ICONS[i % 4]}</div>`;

  function heroStack(p) {
    const shots = (p.views.length ? p.views.map(v => v.src) : [imgFor(p, 0), imgFor(p, 1)]).slice(0, 6);
    return `<a class="hero-stack" href="#/product/${p.id}" aria-label="${esc(p.name)}, a reworked ${p.type}. see the piece">
        <div class="hs-card hs-back" aria-hidden="true"><div class="hs-win"><img src="${esc(shots[1] || shots[0])}" alt=""></div></div>
        <div class="hs-card hs-front"><div class="hs-win">${shots.map((s, i) => `<img src="${esc(s)}" alt=""${i ? ' loading="lazy"' : ' class="on"'}>`).join('')}</div>
          <span class="hs-label mono">${esc(p.name)} · 1 of 1 · size ${esc(p.size)}</span></div>
      </a>`;
  }

  const Pages = {};

  Pages.home = () => {
    const avail = D.products.filter(p => !p.sold), latest = avail.slice(0, 8).concat(avail.length < 8 ? D.products.filter(p => p.sold).slice(0, 1) : []);
    const h = S('home'), g = S('general');
    const hero = D.products.find(p => p.id === String(h.hero_piece || '').toLowerCase()) || D.products[0];
    if (!hero) return `<section class="sec"><h1 class="emb huge">${t(h.heading)}</h1><p class="lede">${t(h.intro)}</p></section>`;
    return `
    <section class="hero">
      <div class="hero-copy">
        <p class="mono kicker">${t(h.kicker)}</p>
        <h1 class="emb huge">${t(h.heading)}</h1>
        <p class="lede">${t(h.intro)}</p>
        <a class="btn" href="#/shop">${t(h.button)}</a>
      </div>
      ${heroStack(hero)}
    </section>
    ${divider('running')}
    <section class="sec">
      <div class="sec-head"><h2 class="emb big" data-seam>${t(h.latest_heading)}</h2><a class="btn ghost" href="#/shop">${t(h.latest_button)}</a></div>
      <div class="grid">${latest.map(tile).join('')}</div>
    </section>
    <section class="reel" aria-label="how a piece is made">
      <div class="reel-track">
        ${(h.steps || []).map(reelPanel).join('')}
      </div>
    </section>
    ${hero.images[0] && !hero.images[2] ? '' : `<section class="sec">
      <div class="two">
        <div>
          <h2 class="emb big" data-seam>${t(h.before_after_heading)}</h2>
          <p class="lede">${t(h.before_after_text)}</p>
          <p class="hand">← found / finished →</p>
        </div>
        <div class="patch pad" style="--r:1.2deg">
          <div class="ba">
            <img loading="lazy" src="${imgFor(hero, 0)}" alt="the finished piece, with patchwork panels">
            <div class="ba-before"><img loading="lazy" src="${imgFor(hero, 2)}" alt="the original secondhand piece, before it was reworked"></div>
            <div class="ba-line" aria-hidden="true"><svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="21" fill="#F2EBDD" stroke="#2B2B2B" stroke-width="2" stroke-dasharray="5 4"/><path d="M8 22 L28 19 L38 22 L28 25 Z" fill="#2B2B2B"/></svg></div>
            <span class="ba-lab l mono">found</span><span class="ba-lab r mono">finished</span>
            <input type="range" min="0" max="100" value="50" aria-label="compare the original piece with the finished piece">
          </div>
        </div>
      </div>
    </section>`}
    ${divider('zigzag')}
    <section class="sec navy">
      <div class="two">
        <h2 class="emb big" data-seam>${t(h.about_heading)}</h2>
        <div>
          <p class="lede">${t(h.about_text)}</p>
          <a class="btn" href="#/story">${t(h.about_button)}</a>
        </div>
      </div>
    </section>
    ${divider('cross')}
    <section class="sec">
      <div class="sec-head"><h2 class="emb big" data-seam>${t(h.social_heading)}</h2><p class="mono socials">${link(g.instagram_url, 'instagram ' + (g.instagram_handle || ''))}${link(g.tiktok_url, 'tiktok ' + (g.tiktok_handle || ''))}</p></div>
      <div class="pols">${D.products.slice(0, 6).map((p, i) => `<a class="patch pol" href="#/product/${p.id}" style="--r:${rot(i, 3) * 2}deg"><img loading="lazy" src="${p.views[i % 2] ? p.views[i % 2].src : imgFor(p, i % 2)}" alt="${esc(p.name)} ${p.type} on our feed"><span>${esc(p.name)}</span></a>`).join('')}</div>
    </section>`;
  };

  const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  Pages.shop = () => { const sh = S('shop'), sizes = SIZES.filter(z => D.products.some(p => p.size === z)); return `
    <section class="sec">
      <p class="mono kicker">${t(sh.kicker)}</p>
      <h1 class="emb huge" data-seam>${t(sh.heading)}</h1>
      <div class="filters mono" role="group" aria-label="filter pieces">
        <button data-f="type" data-v="all" aria-pressed="true">all</button>
        <button data-f="type" data-v="jumper" aria-pressed="false">jumpers</button>
        <button data-f="type" data-v="hoodie" aria-pressed="false">hoodies</button>
        <span class="gap"></span>
        ${sizes.map(s => `<button data-f="size" data-v="${s}" aria-pressed="false">${s}</button>`).join('')}
        <span class="gap"></span>
        <button data-f="avail" data-v="1" aria-pressed="false">available only</button>
      </div>
      <div class="grid" id="shopgrid">${D.products.map((p, i) => tile(p, i, null, true)).join('')}</div>
      <p class="empty hand${D.products.length ? '' : ' show'}" id="empty">${t(sh.empty_text)}</p>
    </section>`; };

  Pages.product = id => {
    const p = D.products.find(x => x.id === id);
    if (!p) return `<section class="sec"><h1 class="emb huge">gone.</h1><p class="lede">we can't find that piece.</p><a class="btn" href="#/shop">back to the shop</a></section>`;
    const m = p.measurements, pr = S('product');
    return `
    <section class="sec">
      <p class="mono"><a href="#/shop">← back to the shop</a></p>
      <div class="prod">
        <div>
          <div class="gal-main" id="gal">
            <div class="tilt"><img id="mainimg" src="${imgFor(p, 0)}" alt="${esc(p.name)}, a reworked ${p.type}">${p.sold ? '<div class="stamp">rehomed</div>' : ''}</div>
            <div class="loupe" aria-hidden="true"></div>
          </div>
          <div class="thumbs">
            ${(p.views.length ? p.views : ['the piece', 'stitching close-up', 'the original'].map((label, i) => ({ src: imgFor(p, i), label }))).map((v, i, a) => a.length < 2 ? '' : `<button aria-pressed="${i === 0}" data-src="${esc(v.src)}"><img loading="lazy" src="${esc(v.src)}" alt="${esc(v.label)}"></button>`).join('')}
          </div>
        </div>
        <div>
          <span class="only mono">${t(pr.only_one)}</span>
          <h1 class="emb">${esc(p.name)}</h1>
          <p class="lede">${t(p.description || ('reworked ' + p.type + '. ' + (pr.default_description || '')))} ${t(p.sold ? pr.sold_note : pr.available_note)}</p>
          <div class="buy">
            <div class="swing lg" data-swing><span class="str"></span><div class="tag"><b>${price(p)}</b>size ${p.size}<br>1 of 1</div></div>
            <div>
              ${p.sold ? '<button class="btn" disabled>rehomed</button>' : `<div class="buy-btns">${p.pay ? `<a class="btn" href="${esc(p.pay)}" data-pay="${p.id}">buy now · ${price(p)}</a>` : ''}<button class="btn${p.pay ? ' ghost' : ''}" id="add" data-id="${p.id}">add to basket</button></div><p class="mono pay-note">${p.pay ? t(pr.delivery_note || 'UK tracked post, or collect in person. you choose at checkout.') : 'not on sale online yet. message us to buy it.'}</p>`}
              <p class="done" id="added" aria-live="polite"></p>
            </div>
          </div>
          <h2 class="sub">${m.chest || m.length || m.sleeve ? 'measurements (laid flat)' : 'size'}</h2>
          <table class="meas mono"><tbody>
            ${[['size', p.size], ['chest', m.chest], ['length', m.length], ['sleeve', m.sleeve]].filter(r => r[1]).map(r => `<tr><th scope="row">${r[0]}</th><td>${esc(r[1])}</td></tr>`).join('')}
          </tbody></table>
          ${p.origin ? `<div class="note"><h2 class="sub" style="margin-top:0">where it came from</h2><p class="hand" style="margin:0">${t(p.origin)}</p></div>` : ''}
          ${p.materials ? `<h2 class="sub">materials</h2><p>${t(p.materials)}</p>` : ''}
          <h2 class="sub">care</h2><p>${t(p.care || pr.default_care)}</p>
        </div>
      </div>
    </section>`;
  };

  const countdownOn = dr => dr.show_countdown === true && !isNaN(new Date(dr.next_drop).getTime());
  Pages.drops = () => { const dr = S('drops'), on = countdownOn(dr); return `
    <section class="sec navy" style="margin-top:2rem">
      <p class="mono kicker">${t(dr.kicker)}</p>
      <h1 class="emb huge" data-seam>${t(dr.heading)}</h1>
      <p class="lede">${t(dr.intro)}</p>
      ${on ? `<div class="count" id="count" aria-live="off">
        ${[['d', 'days'], ['h', 'hours'], ['m', 'mins'], ['s', 'secs']].map(u => `<div class="cu"><svg viewBox="0 0 220 170" aria-hidden="true"><text class="dig" data-u="${u[0]}" x="110" y="150" text-anchor="middle">00</text></svg><span class="mono">${u[1]}</span></div>`).join('')}
      </div>
      <p class="mono" id="countsr" style="position:absolute;left:-9999px"></p>
      <div class="pbar" id="pbar" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
      <p class="mono" id="plabel">sewing the next drop</p>` : `
      <p class="hand drop-soon">${t(dr.countdown_off_text || 'the next drop is being stitched. sign up below and you\'ll hear first.')}</p>`}
    </section>
    ${divider('blanket')}
    <section class="sec">
      <div class="two">
        <h2 class="emb big" data-seam>${t(dr.signup_heading)}</h2>
        <div>
          <p class="lede">${t(dr.signup_text)}</p>
          <form class="line" data-form="${esc(dr.signup_thanks)}">
            <label style="margin:0"><span class="mono">email</span><br><input type="email" required placeholder="you@example.com" autocomplete="email"></label>
            <button class="btn" type="submit">early access</button>
          </form>
          <p class="done" aria-live="polite"></p>
        </div>
      </div>
    </section>`; };

  Pages.story = () => {
    const st = S('story'), secs = st.sections || [], divs = ['zigzag', 'cross', 'blanket', 'running'];
    return `
    <section class="sec">
      <p class="mono kicker">${t(st.kicker)}</p>
      <h1 class="emb huge" data-seam>${t(st.heading)}</h1>
      <div class="two">
        <div>
          <p class="lede">${t(st.intro)}</p>
          <p>${t(st.intro_more)}</p>
        </div>
        <div class="patch pad" style="--r:-1.5deg">${st.team_photo ? `<img class="team" style="object-fit:cover;width:100%" loading="lazy" src="${esc(st.team_photo)}" alt="${esc(st.team_caption)}">` : '<div class="team mono">team photo goes here</div>'}<p class="hand" style="margin:.8rem 0 0">${t(st.team_caption)}</p></div>
      </div>
    </section>
    ${secs.map((x, i) => `${divider(divs[i % 4])}
    <section class="sec${i % 2 ? '' : ' navy'}">
      <div class="two">
        <h2 class="emb big" data-seam>${t(x.heading)}</h2>
        <div>
          <p class="lede">${t(x.lead)}</p>
          <p>${t(x.text)}</p>
          ${i === secs.length - 1 ? '<a class="btn" href="#/shop">see the pieces</a>' : ''}
        </div>
      </div>
    </section>`).join('')}`;
  };

  const qa = x => `<details><summary>${t(x.question)}</summary><div class="ans"><p>${t(x.answer)}</p></div></details>`;
  Pages.faq = () => {
    const f = S('faq'), g = S('general');
    return `
    <section class="sec">
      <h1 class="emb huge" data-seam>${t(f.heading)}</h1>
      ${(f.questions || []).map(qa).join('')}
    </section>
    ${divider('running')}
    <section class="sec">
      <div class="two" style="align-items:start">
        <div>
          <h2 class="emb big" data-seam>${t(f.contact_heading)}</h2>
          <p class="lede">${t(f.contact_text)}</p>
          <div class="socials mono">${link(g.instagram_url, 'instagram — ' + (g.instagram_handle || ''))}${link(g.tiktok_url, 'tiktok — ' + (g.tiktok_handle || ''))}</div>
        </div>
        <div class="patch pad" style="--r:.8deg">
          <form class="fields" data-form="${esc(f.contact_thanks)}">
            <label>name<input type="text" required autocomplete="name"></label>
            <label>email<input type="email" required autocomplete="email"></label>
            <label>message<textarea required></textarea></label>
            <div><button class="btn" type="submit" style="margin-top:1rem">send</button></div>
          </form>
          <p class="done" aria-live="polite"></p>
        </div>
      </div>
    </section>`;
  };

  Pages.basket = () => `<section class="sec"><div class="calm"><h1 class="mid" style="color:var(--navy);margin-bottom:1.5rem">your basket</h1><div id="basketbody"></div></div></section>`;

  Pages.checkout = () => `
    <section class="sec"><div class="calm">
      <p class="mono"><a href="#/basket">← back to basket</a></p>
      <h1 class="mid" style="color:var(--navy);margin:1rem 0 1.5rem">checkout</h1>
      <p class="lede">every piece is a 1 of 1, so each one is paid for on its own. on stripe's secure checkout you choose tracked post or collecting it in person, then come back here.</p>
      <div id="checkoutsum"></div>
    </div></section>`;

  Pages.thanks = () => `
    <section class="sec"><div class="calm">
      <p class="mono kicker">order placed</p>
      <h1 class="emb huge" data-seam>it's yours.</h1>
      <p class="lede">thank you. stripe will email your receipt, and we'll be in touch about getting it to you.</p>
      <div id="thanksmore"></div>
      <a class="btn" href="#/shop">back to the shop</a>
    </div></section>`;

  window.Pages = Pages;
})();
