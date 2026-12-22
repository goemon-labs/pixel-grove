window.pixelBatch("3281-hi",[
function(){
const elfspiritist_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#f2d3bb", { tex: tx.noise(0.6, 0.03) });
  const hairM = mat("#d8e0f0", { tex: tx.sum(tx.vgrain(0.9, 0.05), tx.noise(0.5, 0.05)) });
  const robe = mat("#3f9a68", { tex: tx.sum(tx.fold(1, 0.2, 0.5, 0.05), tx.weave(0.02)) });
  const robeD = mat("#2e7a52", { tex: tx.fold(1, 0.2, 0.5, 0.05) });
  const gold = mat("#e7bb42", { spec: 1, dith: 0.05 });
  const gem = mat("#52d68c", { n: 6, dith: 0.05 });
  const lite = mat("#b8f5c8", { n: 6, dith: 0, lo: 0.4, hi: 0.5 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const hs = f => Math.round(2.4 * sn(f, 1, 0));
  const pulse = f => ((f % 24) < 12 ? 0 : 1);

  // 長い銀髪（背面）
  dyn(f => {
    const oy = bob(f)[1], h = hs(f);
    poly([[72, 30 + oy], [92, 30 + oy], [88, 62], [78 + h, 98], [58 + h, 96], [62, 62], [66, 44]], hairM, { dir: [0.5, 0.85], g: [0.95, 0.5] });
    for (let i = 0; i < 5; i++) line(66 + i * 4, 50 + oy, 62 + i * 4 + h, 94, hairM.r[2 + (i & 1)]);
  });
  // 衣の裾
  dyn(f => {
    const oy = bob(f)[1], h = hs(f);
    const pts = [[68, 88 + oy], [96, 88 + oy], [106, 142]];
    for (let i = 0; i <= 7; i++) pts.push([106 - i * 7.2 - h * (i / 7), 141 + 1.6 * Math.sin(PH(f) * 2 + i)]);
    pts.push([56 - h, 138]);
    poly(pts, robe, { g: [0.95, 0.4], dir: [0.6, 0.8] });
    for (let i = 0; i < 6; i++) line(74 + i * 4.5, 100 + oy, 66 + i * 7 - h * 0.7, 136, robeD.r[1]);
    for (let i = 0; i < 50; i++) { const x = 56 + i - h * (1 - i / 50), y = Math.round(135 + 1.6 * Math.sin(PH(f) * 2 + (i / 7.2 * 1.48))); px(x, y, gold.r[(i & 3) ? 4 : 2]); px(x, y + 1, gold.r[2]); }
  });
  stat(() => { ell(82, 144, 5, 2.4, mat("#a06b3e")); ell(96, 144, 5.5, 2.4, mat("#b07a46")); });
  // 奥の腕
  stat(() => {
    tube(72, 63, 66, 80, 4.2, 3.8, robeD);
    tube(66, 80, 66, 94, 3.8, 3, robeD);
    ell(66, 97, 2.8, 3, skin);
  }, bob);
  // 胴
  stat(() => {
    torso(80, 60, 92, 28, 24, robe, { g: [0.95, 0.45] });
    poly([[72, 61], [88, 60], [82, 80]], gold, { rim: 0.15 });
    poly([[75, 62], [86, 62], [82, 76]], robe, { rim: 0 });
    ell(81, 66, 2.6, 2.6, gem, { rim: 0.2 });
    rectM(68, 82, 26, 3, gold, { rim: 0.15 });
    rectM(68, 86, 26, 3, mat("#2a6a48"), { dir: [0, 1] });
    for (let i = 0; i < 5; i++) { px(72 + i * 5, 87, gold.r[4]); }
    line(70, 64, 88, 80, robeD.r[2]);
  }, bob);
  // 頭
  stat(() => {
    head(84, 42, skin, { neck: true, skinBase: "#f2d3bb", eyeC: pack(40, 140, 96), brow: pack(150, 160, 180) });
    ell(79, 36, 11, 9, hairM, { rim: 0.2 });
    poly([[70, 30], [90, 26], [96, 30], [92, 36], [86, 33], [78, 40], [72, 52]], hairM, { g: [0.95, 0.5] });
    ell(72, 46, 4.5, 9, hairM);
    // 尖った耳
    poly([[75, 38], [58, 30], [76, 47]], skin, { dir: [0.9, 0.3], g: [0.85, 0.5] });
    line(60, 31, 74, 40, skin.r[1]);
    // 額飾り
    poly([[72, 32], [96, 30], [96, 33], [72, 35]], gold, { rim: 0.12 });
    ell(86, 32, 2.4, 2.4, gem, { rim: 0.2 });
  }, bob);
  dyn(f => { if (blinkAt(f, 33)) eyeBlink(84, 42 + bob(f)[1], skin); });
  // 手前の腕と精霊光
  stat(() => {
    tube(90, 64, 99, 78, 4.8, 4.4, robe);
    tube(99, 78, 108, 82, 4.4, 3.4, robe);
    poly([[96, 76], [108, 80], [106, 96], [92, 92]], robe, { dir: [0, 1], g: [0.85, 0.4] });
    ell(111, 82, 3, 3, skin);
  }, bob);
  dyn(f => {
    const oy = bob(f)[1] + Math.round(1.6 * sn(f, 1, 0.8)), p = pulse(f);
    const ox = 113, cy = 68 + oy;
    ell(ox, cy, 7 + p, 7 + p, mat("#5fe08c", { n: 4, dith: 0.3, lo: 0.2, hi: 0.2 }), { rim: 0 });
    ell(ox, cy, 5 + p, 5 + p, mat("#8cf0ae", { n: 4, dith: 0, lo: 0.2, hi: 0.4 }), { rim: 0 });
    ell(ox, cy, 3, 3, lite, { rim: 0 });
    ell(ox - 1, cy - 1, 1.4, 1.4, mat("#ffffff", { n: 2, dith: 0 }), { rim: 0 });
  });
  post(f => {
    const oy = bob(f)[1], p = pulse(f);
    glow(122 + p, 58 + oy, 1, pack(200, 255, 216)); px(104, 62 + oy, pack(160, 250, 190)); px(118, 80 - p + oy, pack(200, 255, 216));
    px(108, 56 + oy + p * 2, pack(220, 255, 230));
  });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elfspiritist_hi;
},
function(){
const dwarfwarrior_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#e2a47c", { tex: tx.noise(0.6, 0.05) });
  const iron = mat("#8792ab", { spec: 1, dith: 0.05, tex: tx.noise(0.5, 0.03) });
  const ironD = mat("#6d7690", { spec: 1, dith: 0.05 });
  const mail = mat("#7a859f", { tex: tx.sum(tx.noise(0.6, 0.05), tx.grain(1.6, 0.04)) });
  const leather = mat("#8a5530", { tex: tx.noise(0.5, 0.1) });
  const leatherD = mat("#4f2f1b", { tex: tx.noise(0.5, 0.08) });
  const beard = mat("#cd4a20", { tex: tx.sum(tx.vgrain(1.1, 0.07), tx.noise(0.6, 0.07)) });
  const gold = mat("#e0ae33", { spec: 1, dith: 0.05 });
  const wood = mat("#8c5a2e", { tex: tx.grain(1.3, 0.07) });
  const boot = mat("#3a2a24", { tex: tx.noise(0.4, 0.07) });
  const bob = f => [0, Math.round(1.1 * sn(f, 1))];

  stat(() => legs({ x: 80, hip: 122, g: 146, pant: leatherD, boot: boot, shaft: 14, len: 18, pantB: leatherD }));
  stat(() => { for (const x of [74, 91]) { rectM(x - 6, 130, 12, 4, gold, { rim: 0.15 }); } });
  // 奥の腕
  stat(() => {
    tube(63, 88, 58, 104, 6, 5.4, mail);
    tube(58, 104, 60, 116, 5.4, 4.6, leatherD);
    ell(60, 119, 4.2, 4.2, skin);
  }, bob);
  // 胴
  stat(() => {
    poly([[62, 92], [100, 92], [104, 124], [58, 124]], leather, { g: [0.9, 0.4] });
    torso(81, 84, 112, 42, 40, mail, { g: [0.92, 0.4] });
    for (let i = 0; i < 6; i++) { px(66 + i * 6, 90, iron.r[6]); px(66 + i * 6, 91, iron.r[3]); }
    poly([[60, 84], [72, 82], [70, 94], [60, 93]], iron, { dir: [0.7, 0.7] });
    poly([[88, 82], [104, 85], [105, 94], [90, 93]], iron, { dir: [0.7, 0.7] });
    // ベルト
    poly([[59, 112], [103, 112], [104, 122], [58, 122]], leatherD, { dir: [0, 1], g: [0.9, 0.45] });
    rectM(76, 111, 12, 12, gold, { rim: 0.22 });
    rectM(79, 114, 6, 6, leatherD, { rim: 0.1 });
    for (let i = 0; i < 6; i++) px(58 + i * 9, 117, gold.r[4]);
  }, bob);
  // 頭と赤ひげ・鉄兜
  stat(() => {
    ell(86, 72, 12.5, 12, skin);
    ell(92, 78, 5, 4, skin, { rim: 0.1 });
    ell(94, 77, 3.4, 3.2, skin, { rim: 0.12 });
    // 目
    rect(88, 69, 2, 3, pack(36, 24, 28)); rect(95, 69, 2, 3, pack(36, 24, 28)); px(88, 69, pack(255, 255, 255)); px(95, 69, pack(255, 255, 255));
    line(86, 66, 91, 67, beard.r[2]); line(94, 67, 98, 66, beard.r[2]);
    // ひげ
    ell(84, 92, 14, 14, beard, { rim: 0.22 });
    ell(86, 80, 11, 5, beard, { rim: 0.1, over: 0 });
    poly([[76, 80], [97, 79], [99, 84], [86, 87]], beard, { rim: 0.12 });
    for (let k = 0; k < 4; k++) line(70 + k * 6, 88, 68 + k * 6, 104 + (k & 1) * 3, beard.r[2 + (k & 1)]);
    // 兜
    ell(84, 62, 14, 9, iron, { rim: 0.22 });
    poly([[69, 65], [101, 62], [101, 66], [69, 69]], ironD, { rim: 0.22 });
    rectM(83, 52, 4, 14, iron, { rim: 0.2 });
    rectM(90, 64, 3, 9, ironD, { rim: 0.2 });
    ell(70, 63, 2.4, 2.4, gold, { rim: 0.15 }); ell(98, 62, 2.4, 2.4, gold, { rim: 0.15 });
    px(82, 53, pack(255, 255, 255));
  }, bob);
  // 編み込み先端（揺れる）
  dyn(f => {
    const oy = bob(f)[1], s = Math.round(1.2 * sn(f, 1, 0.5));
    for (let k = 0; k < 3; k++) { ell(70 + k * 6 + s * (k & 1), 106 + (k & 1) * 3 + oy, 2.6, 3, beard); rect(69 + k * 6 + s * (k & 1), 109 + (k & 1) * 3 + oy, 3, 1, gold.r[4]); }
  });
  dyn(f => { if (blinkAt(f, 27)) { const oy = bob(f)[1]; rect(88, 69 + oy, 2, 3, skin.r[4]); rect(95, 69 + oy, 2, 3, skin.r[4]); line(88, 71 + oy, 90, 71 + oy, pack(60, 30, 30)); line(95, 71 + oy, 97, 71 + oy, pack(60, 30, 30)); } });
  // 両手斧
  stat(() => {
    tube(84, 126, 116, 34, 2.8, 2.3, wood);
    for (let i = 0; i < 6; i++) { const t = 0.08 + i * 0.07; ell(84 + 32 * t, 126 - 92 * t, 3.3, 3, leatherD, { rim: 0.1 }); }
    ell(116, 33, 4.4, 4.4, gold, { rim: 0.2 });
    // 刃
    poly([[112, 38], [110, 22], [118, 14], [132, 10], [141, 18], [143, 32], [137, 46], [126, 56], [122, 49], [128, 40], [118, 38]], iron, { dir: [0.9, 0.5], g: [0.95, 0.3] });
    poly([[130, 14], [139, 19], [141, 32], [136, 44], [130, 50], [131, 36]], mat("#d3dcf0", { spec: 1, dith: 0.05 }), { dir: [0.9, 0.3], g: [0.9, 0.5], rim: 0.1 });
    line(111, 24, 120, 17, iron.r[6]); line(112, 31, 122, 22, iron.r[5]);
    for (let i = 0; i < 4; i++) { px(115 + i * 3, 23 + (i & 1) * 3, ironD.r[1]); }
  }, bob);
  // 手前の腕
  stat(() => {
    tube(96, 88, 102, 102, 6.2, 5.6, mail);
    tube(102, 102, 93, 106, 5.4, 4.6, leather);
    rectM(87, 100, 10, 12, leatherD, { rim: 0.15 });
    ell(92, 106, 4.8, 4.8, skin);
  }, bob);
  dyn(f => {
    const g = f % 24;
    if (g > 14 && g < 20) {
      const k = g - 14, a = Math.round(k * 2.2);
      line(110 + a, 34 - k * 1, 120 + a, 22 - k * 1, pack(255, 255, 255));
      line(111 + a, 35 - k * 1, 121 + a, 23 - k * 1, pack(210, 230, 255));
    }
    if (g === 17) glow(132, 16, 4, pack(255, 255, 255));
  });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dwarfwarrior_hi;
},
function(){
const beastkin_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#e0a57e", { tex: tx.noise(0.6, 0.05) });
  const fur = mat("#8d96a8", { tex: tx.sum(tx.noise(0.9, 0.12), tx.vgrain(1.4, 0.05)) });
  const furD = mat("#6a7388", { tex: tx.noise(0.9, 0.12) });
  const leather = mat("#8b5a34", { tex: tx.sum(tx.noise(0.5, 0.09), tx.grain(0.9, 0.03)) });
  const leatherD = mat("#5c391f", { tex: tx.noise(0.5, 0.08) });
  const wrap = mat("#f3efe6", { tex: tx.sum(tx.weave(0.03), tx.fold(0.2, 1, 1.4, 0.07)) });
  const gold = mat("#d9a636", { spec: 1, dith: 0.05 });
  const pink = mat("#e79ab0", { n: 5 });
  const bn = f => [0, 1, 2, 1][Math.floor(f / 3) % 4];
  const bob = f => [0, bn(f)];
  const fist = f => Math.round(1.6 * sn(f, 2, 0));

  // ふさふさの尾
  dyn(f => {
    const oy = bn(f);
    for (let i = 0; i < 24; i++) {
      const t = i / 23, x = 67 - i * 1.6, y = 98 + oy - i * 1.7 + 5 * Math.sin(PH(f) - i * 0.25) * t;
      const r = 6.6 - Math.abs(t - 0.35) * 5;
      ell(x, y, r, r, i > 19 ? wrap : fur, { rim: 0.04 });
    }
  });
  // 脚（膝を曲げた構え）
  stat(() => {
    tube(72, 98, 64, 120, 7, 5.6, leatherD);
    tube(64, 120, 60, 136, 5.6, 4.2, leatherD);
    bootP(60, 146, mat("#6a4529"), { len: 15, shaft: 12 });
    rectM(54, 128, 12, 4, wrap, { rim: 0.12 });
    tube(84, 98, 98, 116, 7.2, 5.8, leather);
    tube(98, 116, 96, 134, 5.8, 4.4, leather);
    bootP(96, 146, mat("#7a4f2e"), { len: 16, shaft: 12 });
    rectM(90, 126, 12, 4, wrap, { rim: 0.12 });
    for (let i = 0; i < 3; i++) px(108 + i, 143, wrap.r[5]);
  });
  // 奥の腕と拳
  stat(() => {
    tube(74, 66, 86, 82, 5, 4.4, furD);
    tube(86, 82, 106, 72, 4.4, 3.8, skin);
    rectM(94, 68, 12, 9, wrap, { rim: 0.15, dir: [0, 1] });
    ell(108, 71, 5, 5, wrap, { rim: 0.2 });
  }, bob);
  // 胴
  stat(() => {
    poly([[70, 62], [94, 58], [98, 68], [93, 100], [70, 100], [66, 72]], leather, { g: [0.92, 0.4] });
    poly([[72, 66], [92, 62], [94, 74], [90, 96], [74, 96]], leatherD, { g: [0.7, 0.4], rim: 0.15 });
    poly([[74, 68], [90, 64], [91, 74], [88, 92], [76, 92]], leather, { g: [0.9, 0.4], rim: 0.2 });
    line(76, 76, 90, 72, leatherD.r[2]); line(77, 84, 89, 80, leatherD.r[2]);
    for (let i = 0; i < 3; i++) ell(80 + i * 4.5, 70 + i * 0.5 - (i === 1 ? 0 : 0), 1.2, 1.2, gold, { rim: 0.1 });
    poly([[67, 94], [97, 94], [98, 101], [67, 102]], leatherD, { dir: [0, 1] });
    rectM(80, 93, 9, 9, gold, { rim: 0.2 });
    // 肩の毛皮
    ell(77, 62, 11, 6, fur, { rim: 0.2 });
    ell(90, 62, 6, 5, fur, { rim: 0.2 });
  }, bob);
  // 頭
  stat(() => {
    head(87, 47, skin, { neck: true, skinBase: "#e0a57e", eyeC: pack(210, 150, 30), brow: pack(100, 110, 130) });
    px(95, 54, pack(255, 255, 255)); px(94, 54, pack(255, 255, 255));
    ell(80, 40, 11.5, 8.5, fur, { rim: 0.18 });
    poly([[69, 40], [92, 32], [96, 38], [90, 41], [84, 38], [76, 46], [72, 54]], fur, { g: [0.95, 0.5] });
    ell(74, 48, 4.5, 8, furD);
    // 狼の耳
    poly([[70, 36], [70, 14], [86, 30]], fur, { dir: [0.7, 0.6], rim: 0.22 });
    poly([[73, 33], [73, 20], [82, 30]], pink, { rim: 0.1, dir: [0.7, 0.6] });
    poly([[86, 30], [98, 14], [100, 34]], fur, { dir: [0.7, 0.6], rim: 0.22 });
    poly([[89, 31], [96, 21], [96, 32]], pink, { rim: 0.1, dir: [0.7, 0.6] });
    line(71, 20, 72, 32, furD.r[3]);
  }, bob);
  dyn(f => { if (blinkAt(f, 29)) eyeBlink(87, 47 + bn(f), skin); });
  // 手前の腕と拳
  dyn(f => {
    const oy = bn(f), fx = fist(f);
    tube(93, 66 + oy, 106, 84 + oy, 5.4, 4.8, fur);
    tube(106, 84 + oy, 118 + fx, 72 + oy, 4.8, 4.2, skin);
    for (let i = 0; i < 4; i++) rectM(108 + i * 2.6 + fx * (i / 4), 74 - i * 1.7 + oy - 1, 4, 11, wrap, { rim: 0.1, dir: [0.8, 0.4] });
    ell(122 + fx, 70 + oy, 6, 5.6, wrap, { rim: 0.22 });
    for (let i = 0; i < 3; i++) line(119 + fx + i * 2, 66 + oy, 120 + fx + i * 2, 74 + oy, wrap.r[2]);
  });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beastkin_hi;
},
function(){
const dragonknight_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#eeba95", { tex: tx.noise(0.6, 0.04) });
  const crim = mat("#b3223c", { spec: 1, dith: 0.05, tex: tx.noise(0.5, 0.03) });
  const crimD = mat("#8d1830", { spec: 1, dith: 0.05 });
  const gold = mat("#e6b53a", { spec: 1, dith: 0.05 });
  const steel = mat("#c4cee0", { spec: 1, dith: 0.04 });
  const cape = mat("#26212e", { tex: tx.sum(tx.noise(0.6, 0.05), tx.fold(0.4, 1, 0.5, 0.05)) });
  const wood = mat("#4a3028", { tex: tx.grain(1.2, 0.05) });
  const scaleT = tx.sum(tx.scale(0.12), tx.noise(0.5, 0.03));
  const crimS = mat("#a82039", { spec: 1, dith: 0.05, tex: scaleT });
  const dark = mat("#3a2a36", { spec: 0 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];

  // 黒いマント（背面）
  dyn(f => {
    const oy = bob(f)[1], ph = PH(f), w = 5 * Math.sin(ph), w2 = 4 * Math.sin(ph + 1.4);
    poly([[70, 64 + oy], [82, 62 + oy], [84, 100], [88, 132], [66 + w, 138], [48 + w2, 126], [52 + w, 96], [62, 76]], cape, { dir: [0.3, 0.95], g: [0.85, 0.35] });
    for (let i = 0; i < 4; i++) line(64 + i * 4, 76 + oy, 52 + i * 8 + w, 128, cape.r[1]);
    rect(50 + w2, 128, 24, 2, cape.r[1]);
  });
  // 脚甲
  stat(() => {
    legs({ x: 80, hip: 94, g: 146, pant: crimD, boot: crim, shaft: 24, len: 17, sole: "#2a1a22" });
    ell(85, 118, 5.6, 5.6, gold, { rim: 0.2 }); ell(70, 118, 5.2, 5.2, gold, { rim: 0.2 });
  });
  // 竜槍（背後の柄）
  stat(() => {
    tube(114, 144, 114, 30, 1.9, 1.7, wood);
    for (let i = 0; i < 4; i++) rectM(111.5, 40 + i * 5, 5, 2, gold, { rim: 0.1 });
    rectM(110, 62, 8, 3, gold, { rim: 0.15 });
  });
  // 奥の腕
  stat(() => {
    tube(70, 66, 66, 82, 5.4, 4.8, crimD);
    tube(66, 82, 66, 96, 4.8, 4, dark);
    ell(66, 99, 3.6, 3.8, dark);
  }, bob);
  // 重鎧の胴
  stat(() => {
    torso(80, 60, 96, 32, 28, crimS, { g: [0.92, 0.38] });
    poly([[84, 62], [94, 64], [92, 90], [86, 92]], crim, { rim: 0.2 });
    poly([[68, 90], [96, 90], [100, 104], [64, 104]], crimD, { dir: [0, 1], g: [0.9, 0.4] });
    for (let i = 0; i < 4; i++) line(70 + i * 7, 92, 68 + i * 8, 104, crimD.r[1]);
    rectM(64, 88, 32, 6, gold, { rim: 0.2, dir: [0, 1] });
    ell(80, 91, 5, 5, mat("#e8374a", { n: 6, dith: 0.05 }), { rim: 0.25 }); px(78, 89, pack(255, 255, 255));
    // 肩当て
    ell(70, 63, 8, 7, crim, { rim: 0.25 });
    ell(94, 63, 7, 6.4, crim, { rim: 0.25 });
    line(64, 66, 76, 60, gold.r[4]);
    for (let i = 0; i < 4; i++) { px(66 + i * 3, 64 + (i & 1), gold.r[5]); }
    // 胸の竜紋
    poly([[78, 70], [84, 66], [90, 70], [86, 78], [82, 80], [78, 76]], gold, { rim: 0.15 });
  }, bob);
  // 頭と兜
  stat(() => {
    head(84, 46, skin, { neck: true, skinBase: "#eeba95", eyeC: pack(40, 60, 90), brow: pack(60, 50, 60) });
    // 兜
    ell(82, 36, 12.8, 11, crim, { rim: 0.25 });
    poly([[69, 38], [98, 36], [98, 41], [70, 44]], crimD, { rim: 0.25 });
    poly([[69, 40], [74, 40], [75, 56], [70, 58]], crim, { rim: 0.25 });
    rectM(81, 22, 4, 16, gold, { rim: 0.2 });
    ell(83, 22, 2.4, 2.4, mat("#fff0c8", { n: 4, dith: 0 }), { rim: 0 });
    // 竜翼飾り
    poly([[70, 34], [56, 22], [60, 32], [52, 31], [64, 40], [71, 42]], gold, { dir: [0.8, 0.4], rim: 0.2 });
    poly([[96, 34], [108, 22], [105, 31], [112, 30], [100, 40], [95, 42]], gold, { dir: [0.8, 0.4], rim: 0.2 });
    line(58, 25, 68, 36, crimD.r[2]); line(108, 25, 98, 36, crimD.r[2]);
    px(75, 33, pack(255, 255, 255));
  }, bob);
  dyn(f => { if (blinkAt(f, 30)) eyeBlink(84, 46 + bob(f)[1], skin); });
  // 手前の腕と槍の穂
  stat(() => {
    tube(92, 66, 100, 84, 5.8, 5.2, crim);
    tube(100, 84, 111, 94, 5.2, 4.2, crimD);
    ell(113, 96, 4.8, 4.8, mat("#3a2a36"), { rim: 0.2 });
  }, bob);
  stat(() => {
    poly([[114, 8], [121, 22], [118, 34], [114, 38], [110, 34], [107, 22]], steel, { dir: [0.9, 0.2], g: [0.9, 0.3] });
    line(114, 10, 114, 36, pack(255, 255, 255)); line(112, 18, 112, 33, steel.r[5]);
    poly([[106, 36], [122, 36], [123, 40], [105, 40]], gold, { rim: 0.2 });
  });
  post(f => { const g = f % 24; if (g < 5) { glow(114, 12 + g, 3 - (g > 2 ? 1 : 0), pack(255, 255, 255)); } });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonknight_hi;
},
function(){
const darkknight_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const blk = mat("#2f2a3c", { spec: 1, dith: 0.05, tex: tx.noise(0.5, 0.03) });
  const blkD = mat("#241f30", { spec: 1, dith: 0.05 });
  const blkL = mat("#4a4560", { spec: 1, dith: 0.05 });
  const cape = mat("#251d33", { tex: tx.sum(tx.noise(0.6, 0.05), tx.fold(0.4, 1, 0.5, 0.05)) });
  const blade = mat("#4d4366", { spec: 1, dith: 0.04 });
  const pur = mat("#a45cf0", { n: 6, dith: 0.05 });
  const gold = mat("#7a5aa8", { spec: 1, dith: 0.05 });
  const wrapM = mat("#3a2a3c", { tex: tx.noise(0.5, 0.08) });
  const bob = f => [0, Math.round(1.1 * sn(f, 1))];
  const pl = f => ((f % 12) < 6 ? 1 : 0);

  // 短いマント
  dyn(f => {
    const oy = bob(f)[1], w = Math.round(4 * Math.sin(PH(f)));
    poly([[70, 64 + oy], [82, 62 + oy], [82, 96], [68 + w, 116], [50 + w, 108], [58 + w, 88], [62, 74]], cape, { g: [0.85, 0.35] });
    for (let i = 0; i < 3; i++) line(64 + i * 4, 78 + oy, 56 + i * 6 + w, 108, cape.r[1]);
  });
  // 脚甲
  stat(() => {
    legs({ x: 80, hip: 94, g: 146, pant: blk, boot: blkL, shaft: 26, len: 18, sole: "#18121e", pantB: blkD, bootB: blkD });
    ell(86, 118, 5.8, 5.8, blk, { rim: 0.25 }); poly([[86, 110], [92, 118], [86, 116]], blkL, { rim: 0.2 });
    ell(71, 118, 5, 5, blkD, { rim: 0.25 });
    poly([[100, 140], [112, 142], [104, 146]], blkL, { rim: 0.2 });
  });
  // 奥の腕
  stat(() => {
    tube(70, 66, 66, 82, 5.6, 5, blkD);
    tube(66, 82, 66, 96, 5, 4.2, blkD);
    ell(66, 99, 4, 4.2, blkD);
  }, bob);
  // 胴
  stat(() => {
    torso(80, 60, 96, 34, 28, blk, { g: [0.92, 0.38] });
    poly([[70, 64], [92, 64], [88, 88], [74, 88]], blkL, { g: [0.95, 0.4], rim: 0.2 });
    line(81, 66, 81, 86, blkD.r[1]);
    poly([[66, 90], [96, 90], [98, 96], [66, 97]], blkD, { dir: [0, 1] });
    ell(81, 70, 2.8, 2.8, pur, { rim: 0.2 });
    poly([[68, 100], [96, 100], [100, 118], [62, 116]], blkD, { dir: [0, 1], g: [0.85, 0.4] });
    for (let i = 0; i < 4; i++) line(72 + i * 7, 102, 68 + i * 8, 116, blk.r[1]);
    // 肩当てと棘
    ell(69, 63, 9, 7.5, blk, { rim: 0.25 });
    ell(94, 63, 7, 6.4, blk, { rim: 0.25 });
    poly([[62, 60], [54, 44], [70, 58]], blkL, { rim: 0.25 });
    poly([[68, 56], [64, 38], [76, 54]], blkL, { rim: 0.25 });
    poly([[92, 58], [100, 42], [98, 60]], blkL, { rim: 0.25 });
  }, bob);
  // フルヘルム
  stat(() => {
    ell(84, 44, 11.5, 13, blk, { rim: 0.28 });
    poly([[72, 42], [97, 40], [99, 58], [92, 62], [74, 60]], blk, { g: [0.8, 0.35], rim: 0.28 });
    poly([[82, 48], [98, 47], [99, 51], [84, 52]], blkD, { rim: 0.15 });
    rectM(86, 56, 10, 1, blkD, { rim: 0 }); rectM(86, 58, 10, 1, blkD, { rim: 0 });
    rectM(80, 28, 4, 24, blkL, { rim: 0.2 });
    poly([[74, 32], [66, 14], [82, 28]], blkL, { rim: 0.25 });
    poly([[92, 30], [102, 16], [101, 34]], blkL, { rim: 0.25 });
    poly([[78, 24], [76, 12], [86, 22]], blkL, { rim: 0.25 });
    px(78, 36, pack(150, 144, 180)); px(79, 35, pack(150, 144, 180));
  }, bob);
  dyn(f => { const oy = bob(f)[1]; rectM(86, 48 + oy, 12, 3, pur, { rim: 0, flat: 1, g: [0.95, 0.95] }); rect(88, 49 + oy, 8, 1, pl(f) ? pack(240, 210, 255) : pack(200, 150, 250)); });
  // 大剣
  dyn(f => {
    const oy = bob(f)[1];
    tube(100, 78 + oy, 108, 62 + oy, 2.4, 2.2, wrapM);
    poly([[100, 63 + oy], [114, 56 + oy], [116, 60 + oy], [102, 68 + oy]], gold, { rim: 0.2 });
    ell(97, 80 + oy, 3.4, 3.4, gold, { rim: 0.2 });
    poly([[105, 56 + oy], [122, 16], [132, 4], [131, 21], [114, 60 + oy]], blade, { dir: [0.92, 0.4], g: [0.85, 0.3] });
    poly([[106, 55 + oy], [122, 16], [132, 4], [128, 18], [112, 56 + oy]], mat("#9a8cc4", { spec: 1, dith: 0.04 }), { rim: 0, g: [0.9, 0.5], dir: [0.92, 0.4] });
    line(111, 56 + oy, 130, 8, pack(120, 70, 190));
    line(105, 55 + oy, 122, 16, pack(214, 200, 250));
  });
  // 手前の腕
  stat(() => {
    tube(92, 66, 98, 82, 6, 5.4, blk);
    tube(98, 82, 103, 78, 5.2, 4.6, blkL);
    ell(104, 78, 4.4, 4.4, blkD, { rim: 0.25 });
  }, bob);
  // 紫の魔気
  post(f => {
    const ph = PH(f), p = pl(f);
    const a = [118 + Math.round(8 * Math.sin(ph)), 36 + Math.round(8 * Math.cos(ph))];
    const b = [128 - Math.round(7 * Math.sin(ph + 2.4)), 26 + Math.round(6 * Math.cos(ph + 2.4))];
    glow(a[0], a[1], p ? 2 : 1, p ? pack(220, 170, 255) : pack(160, 90, 230)); rect(a[0] + 1, a[1] + 1, 2, 2, pack(120, 60, 200));
    glow(b[0], b[1], p ? 1 : 2, p ? pack(160, 90, 230) : pack(220, 170, 255)); rect(b[0] - 2, b[1] + 1, 2, 2, pack(120, 60, 200));
  });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darkknight_hi;
},
function(){
const valkyrie_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#f3cdb0", { tex: tx.noise(0.6, 0.035) });
  const steel = mat("#a9bddf", { spec: 1, dith: 0.05, tex: tx.noise(0.5, 0.03) });
  const steelD = mat("#7f98c4", { spec: 1, dith: 0.05 });
  const wht = mat("#f8fafc", { tex: tx.sum(tx.fold(1, 0.2, 0.5, 0.04), tx.weave(0.02)) });
  const whtD = mat("#dfe6f2", { tex: tx.fold(1, 0.2, 0.5, 0.04) });
  const gold = mat("#e8b93e", { spec: 1, dith: 0.05 });
  const blondeM = mat("#eebf4d", { tex: tx.sum(tx.noise(0.6, 0.06), tx.vgrain(1, 0.05)) });
  const boot = mat("#5a6a92", { spec: 1, dith: 0.05 });
  const wood = mat("#f2e8c8", { spec: 1, dith: 0.05 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const wf = f => Math.round(2.4 * sn(f, 1, 0));

  // 純白のマント
  dyn(f => {
    const oy = bob(f)[1], ph = PH(f), w = 5 * Math.sin(ph), w2 = 4 * Math.sin(ph + 1.4);
    poly([[70, 62 + oy], [82, 60 + oy], [84, 100], [86, 136], [64 + w, 142], [46 + w2, 128], [50 + w, 98], [60, 76]], wht, { dir: [0.3, 0.95], g: [0.95, 0.4] });
    for (let i = 0; i < 4; i++) line(62 + i * 4, 76 + oy, 50 + i * 8 + w, 130, whtD.r[2]);
    rect(48 + w2, 132, 24, 2, whtD.r[3]);
  });
  // 長槍（後ろ）
  dyn(f => {
    tube(118, 146, 118, 16, 1.9, 1.7, wood);
    rectM(114, 36, 8, 3, gold, { rim: 0.15 });
    poly([[118, 2], [124, 16], [121, 28], [118, 32], [115, 28], [112, 16]], mat("#ffffff", { n: 4, dith: 0.04, lo: 0.3, hi: 0.5 }), { dir: [0.9, 0.2], g: [0.95, 0.4] });
    line(118, 5, 118, 28, pack(255, 255, 255));
    if (f % 16 < 5) glow(118, 8, 3, pack(255, 255, 240));
  });
  // 脚
  stat(() => {
    legs({ x: 80, hip: 96, g: 146, pant: steel, boot: boot, shaft: 22, len: 17, sole: "#2a2a44", pantB: steelD, bootB: steelD });
    ell(86, 122, 5.2, 5.2, steel, { rim: 0.22 }); ell(72, 122, 4.8, 4.8, steelD, { rim: 0.22 });
  });
  // スカート
  stat(() => {
    poly([[64, 92], [98, 92], [104, 114], [58, 114]], steelD, { dir: [0, 1], g: [0.9, 0.4] });
    for (let i = 0; i < 6; i++) { poly([[60 + i * 7.4, 106], [67 + i * 7.4, 106], [66 + i * 7.4, 116], [61 + i * 7.4, 116]], steel, { rim: 0.22 }); }
    rect(58, 112, 46, 2, gold.r[3]);
  }, bob);
  // 胴の鎧
  stat(() => {
    torso(80, 60, 96, 32, 28, steel, { g: [0.92, 0.4] });
    poly([[72, 64], [90, 64], [88, 84], [74, 84]], steelD, { g: [0.9, 0.4], rim: 0.2 });
    poly([[76, 66], [86, 66], [84, 80], [78, 80]], steel, { rim: 0.2 });
    ell(81, 72, 3, 3, mat("#6fd0ff", { n: 6, dith: 0.05 }), { rim: 0.22 });
    rectM(66, 90, 31, 5, gold, { rim: 0.2, dir: [0, 1] });
    ell(70, 63, 8.5, 7, steel, { rim: 0.25 }); ell(94, 63, 7, 6.4, steel, { rim: 0.25 });
    line(62, 64, 76, 60, gold.r[4]);
  }, bob);
  // 奥の手（槍を握る）
  stat(() => {
    tube(98, 78, 114, 82, 4.4, 3.8, steelD);
    ell(116, 82, 4.4, 4.4, mat("#7f98c4", { spec: 1 }), { rim: 0.2 });
  }, bob);
  // 金の三つ編み
  dyn(f => {
    const oy = bob(f)[1], wv = sn(f, 1, 0.3);
    for (let i = 0; i < 9; i++) ell(73 - i * 1.2 + wv * i * 0.45, 40 + oy + i * 5, 3.4, 3, blondeM, { rim: 0.2 });
    rect(66 + wv * 3.5, 85 + oy, 4, 3, gold.r[4]);
  });
  // 頭
  stat(() => {
    head(84, 46, skin, { neck: true, skinBase: "#f3cdb0", eyeC: pack(60, 110, 170), brow: pack(180, 130, 40) });
    ell(79, 40, 11, 8, blondeM, { rim: 0.2 });
    poly([[70, 40], [92, 34], [96, 40], [90, 44], [84, 42], [76, 50], [72, 58]], blondeM, { g: [0.95, 0.5] });
    ell(73, 50, 4.4, 8, blondeM);
    // 銀の兜
    ell(82, 35, 12.5, 9, steel, { rim: 0.25 });
    poly([[69, 38], [97, 36], [98, 41], [70, 44]], steelD, { rim: 0.25 });
    line(70, 38, 97, 36, pack(255, 255, 255));
    ell(83, 41, 2, 2, mat("#ff7a9a", { n: 5 }), { rim: 0.2 });
  }, bob);
  dyn(f => { if (blinkAt(f, 31)) eyeBlink(84, 46 + bob(f)[1], skin); });
  // 翼飾り
  dyn(f => {
    const oy = bob(f)[1], w = wf(f);
    poly([[70, 34 + oy], [52 - w, 18 + oy], [58, 28 + oy], [48 - w, 29 + oy], [60, 38 + oy], [72, 40 + oy]], wht, { dir: [0.8, 0.4], rim: 0.22 });
    poly([[96, 32 + oy], [110 + w, 18 + oy], [106, 28 + oy], [114 + w, 29 + oy], [102, 38 + oy], [96, 40 + oy]], whtD, { dir: [0.8, 0.4], rim: 0.22 });
    line(54 - w, 20 + oy, 68, 36 + oy, steelD.r[3]); line(109 + w, 20 + oy, 98, 36 + oy, steelD.r[3]);
  });
  // 丸盾と手前の腕
  stat(() => {
    tube(90, 66, 98, 80, 5.6, 5, steel);
    ell(100, 88, 15, 15, steel, { rim: 0.28 });
    ell(100, 88, 11, 11, mat("#5f7cb0", { spec: 1, dith: 0.05 }), { rim: 0.25 });
    ell(100, 88, 5, 5, gold, { rim: 0.22 });
    for (let i = 0; i < 12; i++) ell(100 + 13 * Math.cos(i * 0.5236), 88 + 13 * Math.sin(i * 0.5236), 1.2, 1.2, gold, { rim: 0 });
    poly([[100, 80], [103, 88], [100, 96], [97, 88]], mat("#e9f2ff", { spec: 1 }), { rim: 0.12, dir: [1, 0], g: [0.9, 0.4] });
  }, bob);

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return valkyrie_hi;
},
function(){
const spellblade_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#eab794", { tex: tx.noise(0.6, 0.04) });
  const navy = mat("#2f4290", { tex: tx.sum(tx.fold(1, 0.15, 0.5, 0.05), tx.weave(0.02)) });
  const navyD = mat("#24336f", { tex: tx.fold(1, 0.15, 0.5, 0.05) });
  const steel = mat("#c5d0e4", { spec: 1, dith: 0.05, tex: tx.noise(0.5, 0.03) });
  const steelD = mat("#8e9cbc", { spec: 1, dith: 0.05 });
  const gold = mat("#e1b035", { spec: 1, dith: 0.05 });
  const hairM = mat("#2f4aa0", { tex: tx.sum(tx.noise(0.6, 0.07), tx.vgrain(1, 0.04)) });
  const leather = mat("#4a3a52", { tex: tx.noise(0.4, 0.06) });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];

  // 片マント（背面で翻る）
  dyn(f => {
    const oy = bob(f)[1], ph = PH(f), w = 6 * Math.sin(ph), w2 = 5 * Math.sin(ph + 1.2);
    poly([[68, 62 + oy], [80, 60 + oy], [74, 92], [54 + w, 110], [26 + w2, 96], [34 + w, 80], [52, 70]], navy, { dir: [0.7, 0.6], g: [0.9, 0.35] });
    for (let i = 0; i < 4; i++) line(66 - i * 6, 70 + oy + i * 2, 46 - i * 4 + w, 94 + i * 4, navyD.r[1]);
  });
  // 後ろ脚と前脚（踏み込み）
  stat(() => {
    tube(66, 96, 56, 118, 6.2, 5.4, leather);
    tube(56, 118, 44, 135, 5.4, 4.2, leather);
    bootP(44, 146, steelD, { len: 15, shaft: 12 });
    tube(80, 96, 98, 114, 6.6, 5.8, leather);
    tube(98, 114, 96, 135, 5.8, 4.4, leather);
    bootP(96, 146, steel, { len: 16, shaft: 13 });
    ell(100, 114, 5.6, 5.6, steel, { rim: 0.22 });
  });
  // 奥の腕（バランス）
  stat(() => {
    tube(72, 68, 62, 78, 4.6, 4, navyD);
    tube(62, 78, 56, 68, 4, 3.4, navyD);
    ell(55, 66, 3.4, 3.4, steelD);
  }, bob);
  // 胴
  stat(() => {
    poly([[70, 62], [94, 60], [99, 70], [93, 98], [68, 98], [65, 72]], navy, { g: [0.9, 0.4] });
    poly([[72, 64], [92, 63], [92, 86], [74, 88]], steel, { g: [0.95, 0.4], rim: 0.2 });
    line(72, 76, 92, 75, steelD.r[2]);
    ell(83, 72, 3.2, 3.2, mat("#59b4ff", { n: 6, dith: 0.05 }), { rim: 0.22 });
    poly([[68, 92], [96, 92], [97, 99], [68, 99]], leather, { dir: [0, 1] });
    rectM(80, 91, 9, 9, gold, { rim: 0.2 });
    ell(70, 65, 8, 6.4, steel, { rim: 0.25 });
    poly([[70, 100], [98, 100], [94, 116], [66, 112]], navy, { dir: [0, 1], g: [0.9, 0.4] });
  }, bob);
  // 頭
  stat(() => {
    head(90, 47, skin, { neck: true, skinBase: "#eab794", eyeC: pack(40, 70, 150), brow: pack(40, 60, 130) });
    ell(85, 41, 11, 8.5, hairM, { rim: 0.2 });
    poly([[75, 42], [98, 34], [103, 41], [96, 44], [90, 41], [82, 50], [78, 58]], hairM, { g: [0.95, 0.5] });
    ell(79, 51, 4.4, 8, hairM);
    poly([[98, 38], [106, 42], [100, 46]], hairM, { rim: 0.1 });
    rectM(76, 36, 22, 3, steel, { rim: 0.15 });
  }, bob);
  dyn(f => { const oy = bob(f)[1]; ribbon(78, 40 + oy, -1, 14, 5, 3, 3, PH(f), hairM, { sp: 0.4 }); if (blinkAt(f, 30)) eyeBlink(90, 47 + oy, skin); });
  // 手前の腕と細剣
  dyn(f => {
    const oy = bob(f)[1], ty = 69 + oy;
    tube(94, 68 + oy, 108, 70 + oy, 5.2, 4.6, navy);
    tube(108, 70 + oy, 122, ty, 4.6, 3.8, steel);
    // 細剣
    tube(124, ty, 154, ty - 3, 1.7, 0.7, mat("#dfe8f6", { spec: 1, dith: 0.04 }), { rim: 0.12 });
    rectM(122, ty - 6, 3, 12, gold, { rim: 0.18 });
    ell(122, ty + 2, 3.6, 3.6, gold, { rim: 0.2 });
    ell(124, ty, 3.6, 3.6, steel, { rim: 0.2 });
    // 魔力の光粒
    for (let k = 0; k < 5; k++) {
      const x = 128 + ((f * 3 + k * 6) % 28), y = ty - Math.round((x - 124) * 0.1);
      rect(x, y - 1, 2, 2, k & 1 ? pack(120, 210, 255) : pack(210, 240, 255));
    }
    glow(152 + (f % 6 < 3 ? 1 : 0), ty - 6, 2, pack(200, 240, 255));
  });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spellblade_hi;
},
function(){
const chronomancer_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#efc7a6", { tex: tx.noise(0.6, 0.04) });
  const robe = mat("#233a82", { tex: tx.sum(tx.fold(1, 0.2, 0.5, 0.05), tx.weave(0.02)) });
  const robeD = mat("#1a2c68", { tex: tx.fold(1, 0.2, 0.5, 0.05) });
  const gold = mat("#e6b73a", { spec: 1, dith: 0.05 });
  const hairM = mat("#d5dcec", { tex: tx.sum(tx.noise(0.6, 0.06), tx.vgrain(1, 0.04)) });
  const glass = mat("#9fd8f0", { n: 5, dith: 0.04, lo: 0.4, hi: 0.5 });
  const sandM = mat("#f2c542", { n: 5, dith: 0.1 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const hem = f => Math.round(2 * sn(f, 1, 0.5));
  const hv = f => Math.round(3 * sn(f, 1, 0));
  const starsA = [[72, 96], [90, 104], [66, 116], [98, 90], [82, 124], [100, 126], [78, 84], [88, 76], [72, 70], [94, 120]];

  dyn(f => {
    const oy = bob(f)[1], h = hem(f);
    const pts = [[68, 88 + oy], [96, 88 + oy], [104, 142]];
    for (let i = 0; i <= 7; i++) pts.push([104 - i * 6.2 - h * (i / 7), 141 + 1.6 * Math.sin(PH(f) * 2 + i)]);
    pts.push([58 - h, 138]);
    poly(pts, robe, { g: [0.95, 0.4], dir: [0.6, 0.8] });
    for (let i = 0; i < 6; i++) line(74 + i * 4.5, 100 + oy, 66 + i * 7 - h * 0.7, 136, robeD.r[1]);
    for (let i = 0; i < 46; i++) { const x = 58 + i - h * (1 - i / 46), y = Math.round(135 + 1.6 * Math.sin(PH(f) * 2 + i / 6.2 * 1.0)); px(x, y, gold.r[(i & 3) ? 4 : 2]); px(x, y + 1, gold.r[2]); }
    starsA.forEach((s, i) => { if (s[1] > 100) px(s[0] - h * 0.4, s[1], (f + i * 5) % 12 < 8 ? gold.r[5] : pack(255, 252, 220)); });
  });
  stat(() => { ell(82, 144, 5, 2.4, mat("#3a2a36")); ell(96, 144, 5.5, 2.4, mat("#4a3646")); });
  stat(() => {
    tube(72, 63, 66, 80, 4.6, 4.2, robeD);
    tube(66, 80, 66, 94, 4.2, 3.4, robeD);
    ell(66, 97, 2.9, 3.2, skin);
  }, bob);
  stat(() => {
    torso(80, 60, 92, 30, 26, robe, { g: [0.95, 0.42] });
    poly([[66, 88], [96, 88], [97, 95], [66, 95]], gold, { dir: [0, 1], rim: 0.18 });
    for (let i = 0; i < 5; i++) px(70 + i * 6, 92, robeD.r[2]);
    line(81, 62, 81, 88, gold.r[3]);
    ell(81, 70, 3.2, 3.2, gold, { rim: 0.22 }); ell(81, 70, 1.4, 1.4, mat("#6fd0ff", { n: 4 }), { rim: 0 });
    poly([[66, 62], [78, 60], [72, 72], [66, 70]], robeD);
  }, bob);
  dyn(f => {
    const oy = bob(f)[1];
    [[72, 74], [90, 80], [76, 84], [86, 68]].forEach((s, i) => px(s[0], s[1] + oy, (f + i * 7) % 12 < 8 ? gold.r[5] : pack(255, 252, 220)));
  });
  stat(() => {
    head(84, 42, skin, { neck: true, skinBase: "#efc7a6", eyeC: pack(50, 70, 140), brow: pack(180, 190, 210) });
    ell(79, 36, 11, 9, hairM, { rim: 0.2 });
    poly([[71, 34], [92, 29], [97, 34], [91, 38], [86, 36], [78, 43], [72, 54]], hairM, { g: [0.95, 0.5] });
    ell(73, 47, 4.6, 9, hairM);
    ell(70, 56, 3, 4, hairM);
    // 金の片眼鏡
    ell(88, 42, 4.6, 4.6, gold, { rim: 0.2 });
    ell(88, 42, 3, 3, glass, { rim: 0.1 });
    px(86, 40, pack(255, 255, 255));
    line(92, 46, 95, 60, gold.r[5]);
  }, bob);
  dyn(f => { if (blinkAt(f, 31)) eyeBlink(84, 42 + bob(f)[1], skin); });
  // 前手と砂時計
  stat(() => {
    tube(90, 64, 98, 78, 4.8, 4.4, robe);
    tube(98, 78, 108, 84, 4.4, 3.6, robe);
    poly([[96, 76], [108, 82], [106, 96], [92, 92]], robe, { dir: [0, 1], g: [0.85, 0.4] });
    ell(111, 85, 3.2, 3.2, skin);
  }, bob);
  dyn(f => {
    const oy = bob(f)[1] + hv(f) - 1, hx = 112, hy = 62 + oy, sand = f % 24;
    rectM(hx - 9, hy - 18, 18, 4, gold, { rim: 0.22 }); rectM(hx - 9, hy + 14, 18, 4, gold, { rim: 0.22 });
    poly([[hx - 7, hy - 14], [hx + 7, hy - 14], [hx + 2, hy], [hx - 2, hy]], glass, { rim: 0.2, dir: [0.8, 0.5] });
    poly([[hx - 2, hy], [hx + 2, hy], [hx + 7, hy + 14], [hx - 7, hy + 14]], glass, { rim: 0.2, dir: [0.8, 0.5] });
    const t = Math.floor(sand / 3);
    poly([[hx - 5, hy - 10 + t], [hx + 5, hy - 10 + t], [hx + 1.5, hy - 1], [hx - 1.5, hy - 1]], sandM, { rim: 0 });
    poly([[hx - 5, hy + 13], [hx + 5, hy + 13], [hx + 1.5, hy + 9 - Math.floor(sand / 6)], [hx - 1.5, hy + 9 - Math.floor(sand / 6)]], sandM, { rim: 0 });
    rect(hx, hy - 1, 1, 8, sandM.r[5]);
    line(hx - 5, hy - 13, hx - 3, hy - 6, pack(255, 255, 255));
    rectM(hx - 10, hy - 14, 2, 28, gold, { rim: 0.15 }); rectM(hx + 8, hy - 14, 2, 28, gold, { rim: 0.15 });
  });
  post(f => {
    const oy = bob(f)[1] + hv(f) - 1;
    glow(124, 48 + oy, 2, pack(255, 247, 200)); if (f % 16 < 8) glow(100, 82 + oy, 1, pack(255, 255, 230)); else glow(122, 86 + oy, 2, pack(255, 240, 170));
  });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chronomancer_hi;
},
function(){
const beasttamer_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#e8b08a", { tex: tx.noise(0.6, 0.04) });
  const green = mat("#3f8f55", { tex: tx.sum(tx.noise(0.6, 0.06), tx.twill(0.025)) });
  const greenD = mat("#2d6d40", { tex: tx.noise(0.6, 0.06) });
  const leather = mat("#8a5832", { tex: tx.noise(0.5, 0.1) });
  const leatherD = mat("#5a371c", { tex: tx.noise(0.5, 0.08) });
  const red = mat("#d03040", { tex: tx.weave(0.03) });
  const hairM = mat("#6c3f22", { tex: tx.sum(tx.noise(0.6, 0.12), tx.vgrain(1, 0.04)) });
  const drag = mat("#4d94e6", { tex: tx.scale(0.1) });
  const dragD = mat("#3a74c4", { tex: tx.scale(0.1) });
  const belly = mat("#f3cf5e", { n: 5, dith: 0.08 });
  const wingM = mat("#6fb0f2", { n: 5, dith: 0.06 });
  const gold = mat("#e0ae35", { spec: 1, dith: 0.05 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const fw = f => Math.round(5 * Math.sin(PH(f) * 4));

  stat(() => legs({ x: 80, hip: 92, g: 146, pant: leatherD, boot: leather, shaft: 18, len: 16 }));
    // 奥の腕
  stat(() => {
    tube(72, 64, 68, 80, 4.8, 4.4, greenD);
    tube(68, 80, 68, 94, 4.4, 3.6, greenD);
    ell(68, 97, 3.4, 3.6, leatherD);
  }, bob);
  // 胴
  stat(() => {
    torso(80, 60, 94, 32, 28, green, { g: [0.92, 0.4] });
    poly([[70, 64], [90, 62], [92, 82], [72, 84]], greenD, { g: [0.9, 0.4], rim: 0.18 });
    poly([[72, 66], [88, 64], [90, 80], [74, 82]], green, { g: [0.95, 0.42], rim: 0.2 });
    poly([[65, 88], [96, 88], [97, 95], [65, 95]], leather, { dir: [0, 1], g: [0.9, 0.45] });
    rectM(82, 87, 9, 9, gold, { rim: 0.2 }); rect(85, 90, 3, 3, leatherD.r[1]);
    // 腰の革鞭の輪
    ell(91, 104, 6.5, 6.5, leather, { rim: 0.22 }); ell(91, 104, 3.4, 3.4, green, { rim: 0, over: 0 });
    ell(91, 104, 3, 3, mat("#3f8f55", { n: 2 }), { rim: 0 });
    px(91, 104, 0);
    poly([[70, 100], [92, 100], [96, 116], [66, 114]], green, { dir: [0, 1], g: [0.85, 0.4] });
  }, bob);
  // 頭
  stat(() => {
    head(88, 44, skin, { neck: true, skinBase: "#e8b08a", eyeC: pack(40, 90, 60), brow: pack(100, 60, 34) });
    ell(83, 38, 11.5, 8.5, hairM, { rim: 0.2 });
    poly([[73, 38], [96, 32], [100, 38], [94, 42], [88, 39], [80, 47], [77, 55]], hairM, { g: [0.95, 0.5] });
    ell(77, 49, 4.4, 8, hairM);
    poly([[98, 36], [106, 40], [99, 44]], hairM, { rim: 0.1 });
    // バンダナ
    poly([[74, 34], [100, 31], [101, 36], [75, 39]], red, { dir: [0, 1], g: [0.9, 0.5], rim: 0.15 });
    poly([[74, 34], [66, 40], [72, 42]], red, { rim: 0.15 });
  }, bob);
  dyn(f => { const oy = bob(f)[1]; ribbon(72, 38 + oy, -1, 12, 4, 3, 3, PH(f), red, { sp: 0.4 }); if (blinkAt(f, 33)) eyeBlink(88, 44 + oy, skin); });
  // 赤いスカーフ
  stat(() => { ell(80, 61, 11, 4.4, red, { rim: 0.22 }); ell(88, 64, 4.6, 4, red, { rim: 0.22 }); }, bob);
  dyn(f => ribbon(70, 62 + bob(f)[1], -1, 16, 6, 3, 3, PH(f) + 0.4, red, { sp: 0.36 }));
  // 肩の幼竜（奥側の肩、翼ぱたぱた）
  dyn(f => {
    const oy = bob(f)[1], w = fw(f);
    poly([[68, 56 + oy], [54, 34 + oy + w], [62, 40 + oy + w], [56, 48 + oy + w], [72, 58 + oy]], wingM, { dir: [0.8, 0.4], rim: 0.2 });
    line(66, 54 + oy, 56, 36 + oy + w, dragD.r[1]);
    ell(66, 62 + oy, 8, 6.5, drag, { rim: 0.22 });
    ell(68, 66 + oy, 4.8, 4, belly, { rim: 0.1 });
    poly([[60, 66 + oy], [48, 76 + oy], [56, 68 + oy]], dragD, { rim: 0.2 });
    ell(75, 54 + oy, 5.6, 5, drag, { rim: 0.22 });
    ell(79, 57 + oy, 3.4, 2.6, drag, { rim: 0.12 });
    rect(78, 52 + oy, 2, 3, pack(36, 24, 44)); px(78, 52 + oy, pack(255, 255, 255));
    poly([[72, 50 + oy], [69, 44 + oy], [75, 49 + oy]], belly, { rim: 0.12 });
    poly([[76, 49 + oy], [76, 43 + oy], [80, 49 + oy]], belly, { rim: 0.12 });
    px(81, 56 + oy, dragD.r[1]);
    rect(76, 70 + oy, 3, 2, leatherD.r[3]);
  });
  // 手前の腕と革鞭
  stat(() => {
    tube(90, 66, 98, 82, 5.4, 4.8, green);
    tube(98, 82, 108, 90, 4.8, 3.8, green);
    tube(105, 88, 109, 92, 4.6, 4.4, leather);
    ell(111, 93, 3.8, 3.8, skin);
    tube(110, 96, 112, 108, 1.5, 1.3, leather);
    ell(112, 110, 3, 3, leather);
  }, bob);

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beasttamer_hi;
},
function(){
const artificer_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#e8b490", { tex: tx.noise(0.6, 0.04) });
  const shirt = mat("#8e98ae", { tex: tx.sum(tx.weave(0.025), tx.noise(0.5, 0.05)) });
  const shirtD = mat("#727c94", { tex: tx.weave(0.025) });
  const apron = mat("#7c4f2c", { tex: tx.sum(tx.noise(0.5, 0.09), tx.grain(0.9, 0.03)) });
  const apronD = mat("#5a371c", { tex: tx.noise(0.5, 0.08) });
  const capM = mat("#6a4328", { tex: tx.noise(0.45, 0.1) });
  const brass = mat("#d7a336", { spec: 1, dith: 0.05 });
  const steel = mat("#b4bfd4", { spec: 1, dith: 0.05 });
  const steelD = mat("#8591ab", { spec: 1, dith: 0.05 });
  const boot = mat("#2b2229", { tex: tx.noise(0.4, 0.06) });
  const pant = mat("#4b3a2c", { tex: tx.twill(0.02) });
  const glass = mat("#78d0ee", { n: 6, dith: 0.06 });
  const hairM = mat("#5a3320", { tex: tx.noise(0.6, 0.1) });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const pu = f => [0, 1, 2, 3, 2, 1][Math.floor(f / 4) % 6];

  stat(() => legs({ x: 80, hip: 94, g: 146, pant: pant, boot: boot, shaft: 18, len: 16 }));
  stat(() => { rectM(72, 128, 12, 3, brass, { rim: 0.15 }); rectM(88, 128, 12, 3, brass, { rim: 0.15 }); });
  stat(() => {
    tube(72, 64, 68, 80, 4.6, 4.2, shirtD);
    tube(68, 80, 68, 94, 4.2, 3.4, shirtD);
    ell(68, 97, 3.2, 3.4, mat("#3b2518"));
  }, bob);
  // 胴とエプロン
  stat(() => {
    torso(80, 60, 96, 32, 28, shirt, { g: [0.92, 0.4] });
    poly([[70, 64], [92, 64], [97, 122], [64, 122]], apron, { g: [0.9, 0.4] });
    poly([[72, 68], [86, 68], [86, 82], [72, 82]], apronD, { rim: 0.2, g: [0.9, 0.5] });
    for (let i = 0; i < 4; i++) { px(74 + i * 3, 70, steel.r[5]); }
    rectM(75, 72, 2, 9, steel, { rim: 0.12 }); rectM(79, 72, 2, 8, brass, { rim: 0.12 }); rectM(83, 72, 2, 9, steelD, { rim: 0.12 });
    poly([[68, 90], [96, 90], [97, 96], [67, 96]], apronD, { dir: [0, 1] });
    rectM(80, 89, 9, 9, brass, { rim: 0.2 });
    line(70, 62, 84, 90, apronD.r[2]); line(90, 62, 86, 90, apronD.r[2]);
    poly([[72, 104], [90, 104], [91, 118], [72, 118]], apronD, { rim: 0.2, g: [0.85, 0.5] });
    line(74, 108, 88, 108, apron.r[5]);
  }, bob);
  // 頭
  stat(() => {
    head(84, 44, skin, { neck: true, skinBase: "#e8b490", eyeC: pack(40, 60, 90), brow: pack(80, 50, 30) });
    ell(74, 48, 4.4, 8, hairM);
    px(90, 51, pack(150, 95, 60)); px(91, 51, pack(150, 95, 60));
    // 革帽
    ell(83, 33, 12.5, 9.5, capM, { rim: 0.22 });
    poly([[70, 36], [96, 36], [97, 40], [71, 42]], mat("#563520", { tex: tx.noise(0.4, 0.08) }), { g: [0.85, 0.5] });
    line(72, 36, 96, 36, capM.r[5]);
    poly([[69, 38], [76, 40], [75, 54], [70, 55], [67, 46]], capM, { rim: 0.22 });
    // ゴーグル
    rectM(70, 30, 28, 3, mat("#3d2415"), { rim: 0.1 });
    ell(80, 30, 5.2, 5, brass, { rim: 0.25 }); ell(80, 30, 3.4, 3.4, glass, { rim: 0.2 });
    ell(91, 30, 5, 5, brass, { rim: 0.25 }); ell(91, 30, 3.2, 3.2, glass, { rim: 0.2 });
    rect(84, 29, 2, 2, brass.r[3]);
    for (let i = 0; i < 6; i++) px(75 + i * 4, 23 + Math.round(Math.abs(i - 2.5) * 0.7), capM.r[5]);
  }, bob);
  dyn(f => { const oy = bob(f)[1]; if (blinkAt(f, 31)) eyeBlink(84, 44 + oy, skin); if (f % 24 < 3) { px(78, 28 + oy, pack(255, 255, 255)); px(79, 29 + oy, pack(255, 255, 255)); px(89, 28 + oy, pack(255, 255, 255)); px(90, 29 + oy, pack(255, 255, 255)); } });
  // 大きなスパナ
  dyn(f => {
    const oy = bob(f)[1], p = pu(f), cx = 112, cy = 40 + oy;
    tube(106, 110, 112, 52 + oy, 3.6, 3.2, steel);
    rectM(103, 84 + oy, 8, 12, apronD, { rim: 0.15 });
    poly([[104, 50 + oy], [112, 42 + oy], [120, 50 + oy], [116, 58 + oy], [108, 58 + oy]], steel, { rim: 0.25 });
    ell(cx, cy - 2, 9, 9, steel, { rim: 0.28 });
    ell(cx, cy - 2, 5.5, 5.5, mat(p > 1 ? "#2f8fe0" : "#285a9a", { n: 6, dith: 0.05 }), { rim: 0.25 });
    ell(cx, cy - 2, 2.4 + p * 0.7, 2.4 + p * 0.7, glass, { rim: 0 });
    px(cx - 2, cy - 5, pack(255, 255, 255)); px(cx - 3, cy - 4, pack(255, 255, 255));
    for (let yy = cy - 14; yy < cy - 8; yy++) for (let xx = cx - 2; xx <= cx + 2; xx++) px(xx, yy, 0);
  });
  // 手前の腕
  stat(() => {
    tube(90, 66, 98, 82, 5.4, 4.8, shirt);
    tube(98, 82, 108, 90, 4.8, 3.8, shirt);
    rectM(102, 86, 7, 6, apronD, { rim: 0.15 });
    ell(110, 90, 3.8, 3.8, skin);
  }, bob);
  post(f => { const p = pu(f); if (p > 1) { glow(126, 26 + bob(f)[1], p - 1, pack(170, 230, 255)); px(100, 30 + bob(f)[1], pack(200, 240, 255)); } });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return artificer_hi;
}
]);
