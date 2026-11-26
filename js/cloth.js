/* Living cloth hero: a real-time verlet cloth simulation rendered with three.js.
   Hangs from its top edge, moves in a breeze, dents under the pointer, and can be grabbed and pulled. */
window.Cloth = function (wrap, src) {
  const T = window.THREE;
  const small = innerWidth < 760 || (navigator.hardwareConcurrency || 4) <= 4;
  const SX = small ? 12 : 18, SY = small ? 16 : 24, W = 3.2, H = 4;

  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputEncoding = T.sRGBEncoding;
  const cv = renderer.domElement;
  wrap.appendChild(cv);
  wrap.classList.add('live');

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(35, 1, .1, 50);
  cam.position.set(0, 0, 8.4);
  scene.add(new T.AmbientLight(0xffffff, .82));
  const sun = new T.DirectionalLight(0xfff1d6, .5);
  sun.position.set(-2, 3, 5);
  scene.add(sun);

  const geo = new T.PlaneGeometry(W, H, SX, SY);
  const mat = new T.MeshStandardMaterial({ color: 0xe6dcc8, side: T.DoubleSide, roughness: 1, metalness: 0 });
  const mesh = new T.Mesh(geo, mat);
  scene.add(mesh);

  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = 800; c.height = 1000;
    c.getContext('2d').drawImage(img, 0, 0, 800, 1000);
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    mat.map = tex; mat.color.set(0xffffff); mat.needsUpdate = true;
  };
  img.src = src;

  const P = geo.attributes.position, n = P.count;
  const pos = P.array, prev = new Float32Array(pos), orig = new Float32Array(pos);
  const idx = (x, y) => y * (SX + 1) + x;
  const cons = [];
  const dx0 = W / SX, dy0 = H / SY, dg = Math.hypot(dx0, dy0);
  for (let y = 0; y <= SY; y++) for (let x = 0; x <= SX; x++) {
    const i = idx(x, y);
    if (x < SX) cons.push(i, idx(x + 1, y), dx0);
    if (y < SY) cons.push(i, idx(x, y + 1), dy0);
    if (x < SX && y < SY) cons.push(i, idx(x + 1, y + 1), dg);
  }
  const pinned = i => i <= SX;

  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(), m = new T.Vector2();
  let has = false, down = false;
  function point(e) {
    const r = cv.getBoundingClientRect();
    m.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(m, cam);
    has = !!ray.ray.intersectPlane(plane, hit);
    sun.position.x = m.x * 3; sun.position.y = 3 + m.y;
  }
  const onMove = e => point(e);
  const onDown = e => { point(e); down = true; };
  const onUp = () => { down = false; };
  const onLeave = () => { has = false; down = false; };
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerdown', onDown);
  addEventListener('pointerup', onUp);
  cv.addEventListener('pointerleave', onLeave);

  function step(t) {
    for (let i = 0; i < n; i++) {
      if (pinned(i)) continue;
      const a = i * 3;
      const vx = (pos[a] - prev[a]) * .972, vy = (pos[a + 1] - prev[a + 1]) * .972, vz = (pos[a + 2] - prev[a + 2]) * .972;
      prev[a] = pos[a]; prev[a + 1] = pos[a + 1]; prev[a + 2] = pos[a + 2];
      pos[a] += vx; pos[a + 1] += vy - .0018;
      pos[a + 2] += vz + Math.sin(t * 1.3 + orig[a] * 1.7 + orig[a + 1] * .9) * .0024 + Math.sin(t * .37) * .0012;
      if (has) {
        const dx = pos[a] - hit.x, dy = pos[a + 1] - hit.y, d2 = dx * dx + dy * dy;
        if (d2 < .55) {
          const f = 1 - d2 / .55;
          if (down) { pos[a + 2] += (1.1 - pos[a + 2]) * .14 * f; pos[a] -= dx * .05 * f; pos[a + 1] -= dy * .05 * f; }
          else pos[a + 2] -= .03 * f;
        }
      }
    }
    for (let k = 0; k < 3; k++) for (let c = 0; c < cons.length; c += 3) {
      const i = cons[c], j = cons[c + 1], rest = cons[c + 2], a = i * 3, b = j * 3;
      const dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, diff = (d - rest) / d;
      const pi = pinned(i), pj = pinned(j);
      if (pi && pj) continue;
      const wi = pi ? 0 : pj ? 1 : .5, wj = pj ? 0 : pi ? 1 : .5;
      pos[a] += dx * diff * wi; pos[a + 1] += dy * diff * wi; pos[a + 2] += dz * diff * wi;
      pos[b] -= dx * diff * wj; pos[b + 1] -= dy * diff * wj; pos[b + 2] -= dz * diff * wj;
    }
    P.needsUpdate = true;
    geo.computeVertexNormals();
  }

  function size() {
    const w = cv.clientWidth || wrap.clientWidth, h = cv.clientHeight || wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(size); ro.observe(wrap); size();

  let visible = true, raf = 0, alive = true, lastMs = 0;
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; });
  io.observe(wrap);
  function loop(ms) {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    if (ms - lastMs < 15) return; lastMs = ms; // cap at ~60 steps a second, even on 120Hz screens
    step(ms / 1000);
    renderer.render(scene, cam);
  }
  raf = requestAnimationFrame(loop);

  return {
    destroy() {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      removeEventListener('pointerup', onUp);
      geo.dispose(); mat.map && mat.map.dispose(); mat.dispose(); renderer.dispose();
      cv.remove(); wrap.classList.remove('live');
    }
  };
};
