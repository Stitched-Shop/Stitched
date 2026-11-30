/* Placeholder garment artwork, generated as SVG so the site works before real photos exist.
   As soon as a product has paths in its `images` array, those photos are used instead. */
(function () {
  function rng(seed) {
    let s = 7;
    for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  const BODY = 'M160 92 Q200 118 240 92 L302 112 L374 300 L334 318 L292 218 L292 424 L108 424 L108 218 L66 318 L26 300 L98 112 Z';
  const cache = {};

  function svg(p, opt) {
    opt = opt || {};
    const r = rng(p.id), PAL = ['#2B2B2B', '#D8CDB4', '#C9A13B', '#9C5B3C', '#8A9A7B', '#5B728F'];
    const c = p.colours && p.colours.length > 1 ? p.colours : PAL.slice(Math.floor(r() * 3)).concat(PAL.slice(0, 2)), base = c[0];
    let patches = '';
    if (!opt.plain) {
      const n = 6 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        const w = 60 + r() * 110 | 0, h = 60 + r() * 120 | 0, x = 20 + r() * 300 | 0, y = 90 + r() * 300 | 0;
        const rot = ((r() - .5) * 24).toFixed(1), col = c[1 + Math.floor(r() * (c.length - 1))];
        const th = i % 2 ? '#F2EBDD' : '#C9A13B';
        patches += `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>` +
          `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" fill="none" stroke="${th}" stroke-width="2.2" stroke-dasharray="7 5" stroke-linecap="round"/></g>`;
      }
    }
    const hood = p.type === 'hoodie'
      ? `<path d="M146 102 Q200 8 254 102 Q200 134 146 102Z" fill="${base}"/><path d="M146 102 Q200 8 254 102 Q200 134 146 102Z" fill="#000" opacity=".18"/>` : '';
    const hoodFront = p.type === 'hoodie'
      ? `<path d="M148 330 H252 L264 394 H136 Z" fill="#000" opacity=".08"/><path d="M148 330 H252 L264 394 H136 Z" fill="none" stroke="#F2EBDD" stroke-width="2" stroke-dasharray="7 5"/>` +
        `<path d="M186 112 V190 M214 112 V176" stroke="#F2EBDD" stroke-width="3" stroke-linecap="round"/>` : '';
    const vb = opt.detail ? '110 170 190 237' : '0 0 400 500';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="800" height="1000">` +
      `<defs><clipPath id="b"><path d="${BODY}"/></clipPath>` +
      `<pattern id="w" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 .5H4M.5 0V4" stroke="#000" stroke-width=".7" opacity=".16"/></pattern></defs>` +
      `<rect width="400" height="500" fill="${opt.plain ? '#DDD3BF' : '#E6DCC8'}"/><rect width="400" height="500" fill="url(#w)" opacity=".5"/>` +
      `<ellipse cx="200" cy="452" rx="130" ry="14" fill="#2B2B2B" opacity=".12"/>` + hood +
      `<path d="${BODY}" fill="${base}"/><g clip-path="url(#b)">${patches}` +
      `<rect x="108" y="404" width="184" height="20" fill="#000" opacity=".14"/>` +
      `<path d="M30 292 L70 308 M330 308 L370 292" stroke="#000" stroke-width="16" opacity=".14"/>` +
      `<rect width="400" height="500" fill="url(#w)"/>${hoodFront}</g>` +
      `<path d="M160 92 Q200 118 240 92" fill="none" stroke="#000" stroke-width="7" opacity=".2"/>` +
      `<path d="${BODY}" fill="none" stroke="#2B2B2B" stroke-width="1.5" opacity=".35"/></svg>`;
  }

  /* i: 0 = main shot, 1 = stitching close-up, 2 = original piece (before) */
  window.imgFor = function (p, i) {
    i = i || 0;
    if (p.images && p.images[i]) return p.images[i];
    if (p.images && p.images[0] && i !== 2) return p.images[0];
    const k = p.id + i;
    if (!cache[k]) cache[k] = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg(p, { detail: i === 1, plain: i === 2 }));
    return cache[k];
  };
})();
