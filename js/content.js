/* Loads everything editable from the content/ folder (written by the admin editor at /admin).
   Products: content/products.json. Site text: the other files in content/. */
(function () {
  window.STITCHED = { products: [], nextDrop: '', lastDrop: '' };
  window.SITE = {};
  const FILES = ['products', 'home', 'shop', 'product', 'drops', 'story', 'faq', 'general'];
  const get = f => fetch('content/' + f + '.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const slug = s => String(s || 'piece').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'piece';

  window.contentReady = Promise.all(FILES.map(get)).then(res => {
    FILES.forEach((f, i) => { if (f !== 'products') window.SITE[f] = res[i] || {}; });
    const raw = Array.isArray(res[0]) ? res[0] : [], seen = {};
    window.STITCHED.products = raw.filter(p => p && p.name).map(p => {
      let id = slug(p.name); if (seen[id]) id += '-' + (++seen[id]); else seen[id] = 1;
      return Object.assign({}, p, {
        id, type: p.type || 'jumper', size: p.size || '', price: p.price == null || p.price === '' ? 'XX' : String(p.price).replace(/^£/, ''),
        sold: !!p.sold, pay: /^https:\/\/(buy|checkout)\.stripe\.com\/[^\s"'<>]+$/.test(String(p.payment_link || '').trim()) ? String(p.payment_link).trim() : '', images: [p.photo || '', p.closeup || '', p.before || ''],
             views: [[p.photo, 'the piece'], [p.closeup, 'close-up']].concat((Array.isArray(p.gallery) ? p.gallery : []).map(g => [g && typeof g === 'object' ? g.image : g, 'another look']), [[p.before, 'the original']]).filter(v => v[0]).map(v => ({ src: v[0], label: v[1] })),
        measurements: { chest: p.chest || '', length: p.length || '', sleeve: p.sleeve || '' }
      });
    });
    const d = window.SITE.drops;
    window.STITCHED.nextDrop = d.next_drop || ''; window.STITCHED.lastDrop = d.last_drop || '';
    const g = window.SITE.general, set = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
    set('foot-line', g.footer_line); set('foot-tag', g.footer_tagline);
  });
})();
