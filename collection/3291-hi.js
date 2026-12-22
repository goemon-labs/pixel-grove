window.pixelBatch("3291-hi",[
function(){
const bishop_hi = (() => {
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

  const skin = mat("#f0c8a8", { tex: tx.noise(0.6, 0.035) });
  const red = mat("#b0192f", { tex: tx.sum(tx.noise(0.7, 0.05), tx.fold(1, 0.1, 0.55, 0.05)) });
  const redD = mat("#8a1226", { tex: tx.fold(1, 0.1, 0.55, 0.05) });
  const wht = mat("#f8f4ea", { tex: tx.sum(tx.weave(0.025), tx.fold(1, 0.1, 0.5, 0.04)) });
  const whtD = mat("#ddd5c2", { tex: tx.weave(0.025) });
  const gold = mat("#e8b93a", { spec: 1, dith: 0.05 });
  const beard = mat("#e9e6ee", { tex: tx.sum(tx.vgrain(1.2, 0.06), tx.noise(0.6, 0.06)) });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const open = f => f >= 14 && f <= 34;
  const gl = f => Math.round(1.5 + 1.5 * Math.sin(PH(f)));

  // 牧杖（黄金の曲がった杖）
  dyn(f => {
    const g = gl(f);
    tube(114, 146, 114, 28, 2.2, 2, gold);
    for (let i = 0; i < 3; i++) rectM(111.5, 50 + i * 24, 5, 3, gold, { rim: 0.12 });
    for (let i = 0; i < 12; i++) { const a = i * 0.34; ell(106 + 8 * Math.cos(a), 24 - 8 * Math.sin(a), 2.4, 2.4, gold, { rim: 0.12 }); }
    ell(98, 28, 4, 4, g > 2 ? mat("#fff2b8", { n: 5, dith: 0 }) : gold, { rim: 0.2 });
    rectM(110, 30, 8, 3, gold, { rim: 0.15 });
    if (g > 2) { glow(98, 20, 2, pack(255, 244, 190)); glow(92, 28, 1, pack(255, 244, 190)); }
  });
  // 赤の礼服の裾
  dyn(f => {
    const oy = bob(f)[1], h = Math.round(1.6 * sn(f, 1, 0));
    poly([[64, 86 + oy], [98, 86 + oy], [108, 142], [52 + h, 142]], red, { dir: [0.3, 0.95], g: [0.95, 0.42] });
    for (let i = 0; i < 6; i++) line(68 + i * 5, 96 + oy, 60 + i * 8.4 + h * 0.5, 134, redD.r[1]);
    poly([[52 + h, 134], [108, 134], [109, 143], [51 + h, 143]], wht, { dir: [0, 1], g: [0.95, 0.5] });
    for (let i = 0; i < 29; i++) { px(52 + h + i * 2, 134, gold.r[4]); px(53 + h + i * 2, 141, whtD.r[3]); }
  });
  stat(() => { ell(70, 144, 6, 2.4, mat("#7a5a3a")); ell(90, 144, 6, 2.4, mat("#7a5a3a")); });
  // 胴と腕
  stat(() => {
    torso(80, 60, 92, 40, 38, red, { g: [0.95, 0.4] });
    poly([[62, 62], [72, 60], [68, 88], [60, 88]], redD, { rim: 0.12 });
    // ストール
    poly([[74, 58], [86, 58], [88, 142], [72, 142]], wht, { dir: [0.9, 0.3], g: [0.95, 0.55], rim: 0.15 });
    rectM(73, 58, 2, 84, gold, { rim: 0.1 }); rectM(85, 58, 2, 84, gold, { rim: 0.1 });
    for (const y of [72, 104, 128]) { rect(79, y - 4, 2, 9, gold.r[4]); rect(76, y - 1, 8, 2, gold.r[4]); }
    rect(62, 90, 38, 3, gold.r[4]); rect(62, 93, 38, 1, gold.r[2]);
  }, bob);
  stat(() => {
    // 左腕（合掌）
    tube(64, 66, 62, 86, 6, 5.4, red);
    tube(62, 86, 76, 98, 5.4, 4.4, red);
    ell(80, 100, 3.8, 3.8, skin);
    // 右腕（杖）
    tube(96, 66, 102, 84, 6, 5.4, red);
    tube(102, 84, 112, 92, 5.4, 4.4, red);
    ell(114, 92, 4, 4, skin);
    rect(58, 80, 8, 2, wht.r[5]); rect(104, 88, 10, 2, wht.r[5]);
  }, bob);
  // 頭（正面寄り）
  stat(() => {
    ell(80, 42, 10, 11, skin);
    ell(80, 56, 8, 7, beard, { rim: 0.2 });
    poly([[72, 49], [88, 49], [84, 62], [76, 62]], beard, { rim: 0.12 });
    ell(80, 51, 5, 1.8, beard, { rim: 0.1 });
    px(80, 47, skin.r[2]); px(80, 46, skin.r[2]); px(81, 47, skin.r[2]);
    px(72, 47, pack(240, 160, 150)); px(73, 47, pack(240, 160, 150)); px(87, 47, pack(240, 160, 150)); px(88, 47, pack(240, 160, 150));
    rectM(68, 40, 3, 10, beard, { rim: 0.1 }); rectM(90, 40, 3, 10, beard, { rim: 0.1 });
    // ミトラ
    poly([[68, 34], [72, 16], [80, 4], [88, 16], [92, 34]], wht, { dir: [1, 0.2], g: [0.95, 0.5] });
    poly([[80, 4], [88, 16], [92, 34], [84, 34]], whtD, { dir: [1, 0.2], rim: 0.1 });
    rectM(67, 31, 26, 4, gold, { rim: 0.18 });
    rectM(77, 8, 6, 24, gold, { rim: 0.15 });
    rect(79, 12, 2, 10, red.r[4]); rect(76, 15, 8, 2, red.r[4]);
    ell(80, 33, 2, 2, mat("#d02a44", { n: 5 }), { rim: 0.15 });
    poly([[66, 35], [71, 35], [70, 52], [65, 52]], wht, { rim: 0.2 }); poly([[89, 35], [94, 35], [95, 52], [90, 52]], whtD, { rim: 0.2 });
  }, bob);
  dyn(f => {
    const oy = bob(f)[1];
    if (open(f)) {
      for (const x of [74, 84]) { rect(x, 40 + oy, 3, 3, pack(40, 28, 44)); px(x, 40 + oy, pack(255, 255, 255)); }
      line(72, 37 + oy, 77, 37 + oy, beard.r[3]); line(83, 37 + oy, 88, 37 + oy, beard.r[3]);
    } else {
      for (const x of [74, 84]) { rect(x, 40 + oy, 3, 3, skin.r[4]); line(x, 42 + oy, x + 3, 42 + oy, pack(70, 38, 44)); }
      line(72, 38 + oy, 77, 38 + oy, beard.r[3]); line(83, 38 + oy, 88, 38 + oy, beard.r[3]);
    }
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
return bishop_hi;
},
function(){
const vampirehunter_hi = (() => {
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

  const skin = mat("#e8bf9e", { tex: tx.noise(0.6, 0.04) });
  const blk = mat("#2c2834", { tex: tx.sum(tx.noise(0.5, 0.05), tx.fold(1, 0.15, 0.55, 0.04)) });
  const blkD = mat("#211e29", { tex: tx.noise(0.5, 0.05) });
  const crim = mat("#c42842", { tex: tx.sum(tx.fold(1, 0.2, 0.55, 0.06), tx.weave(0.02)) });
  const silver = mat("#d3dcec", { spec: 1, dith: 0.04 });
  const wood = mat("#6a4026", { tex: tx.grain(1.2, 0.07) });
  const leather = mat("#4a3226", { tex: tx.noise(0.5, 0.07) });
  const glassM = mat("#7ad0f0", { n: 5, dith: 0.05 });
  const hairM = mat("#2b2230", { tex: tx.noise(0.6, 0.08) });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];

  // 裏地が真紅のコートの裾（翻る）
  dyn(f => {
    const oy = bob(f)[1], fl = Math.round(5 * sn(f, 1, 0)), fl2 = Math.round(4 * sn(f, 1, 1.2));
    poly([[66, 86 + oy], [96, 86 + oy], [102, 124], [84, 128], [66 + fl2, 130], [42 + fl, 120]], crim, { dir: [0.6, 0.75], g: [0.95, 0.4] });
    poly([[66, 86 + oy], [80, 86 + oy], [72 + fl2, 128], [46 + fl, 118]], blk, { dir: [0.7, 0.6], g: [0.85, 0.4] });
    poly([[70, 90 + oy], [76, 90 + oy], [58 + fl, 116], [52 + fl, 112]], crim, { rim: 0.1 });
    line(88, 96 + oy, 92, 124, blkD.r[1]);
  });
  stat(() => legs({ x: 80, hip: 100, g: 146, pant: blk, boot: leather, shaft: 22, len: 17, pantB: blkD, bootB: blkD }));
  // 胴
  stat(() => {
    torso(80, 60, 96, 32, 28, blk, { g: [0.9, 0.38] });
    poly([[84, 60], [94, 62], [92, 90], [86, 92]], blk, { g: [0.95, 0.5], rim: 0.2 });
    rectM(66, 88, 31, 6, leather, { dir: [0, 1], rim: 0.15 });
    rectM(80, 87, 9, 8, silver, { rim: 0.2 });
    for (let i = 0; i < 3; i++) ell(93, 68 + i * 8, 1.4, 1.4, silver, { rim: 0.1 });
    // 銀の杭
    poly([[68, 94], [73, 94], [70, 112]], silver, { rim: 0.2 });
    rectM(67, 92, 7, 3, leather, { rim: 0.12 });
    // 聖水瓶
    rectM(88, 94, 8, 10, glassM, { dir: [0.8, 0.5], g: [0.95, 0.5], rim: 0.2 });
    rectM(90, 91, 4, 4, wood, { rim: 0.12 });
    px(89, 96, pack(255, 255, 255));
    // 高い襟
    poly([[68, 58], [78, 56], [80, 68], [70, 68]], blkD, { rim: 0.2 });
    poly([[88, 57], [98, 62], [92, 72], [86, 66]], blkD, { rim: 0.2 });
  }, bob);
  // 頭（広つば帽の影の下）
  stat(() => {
    head(86, 47, skin, { neck: true, skinBase: "#e8bf9e", eyeC: pack(180, 40, 50), brow: pack(40, 30, 40) });
    ell(76, 48, 4.4, 8, hairM);
    // 帽子
    ell(82, 32, 10.5, 9, blk, { rim: 0.22 });
    poly([[48, 40], [66, 36], [96, 36], [118, 40], [108, 44], [86, 42], [58, 44]], blk, { dir: [0, 1], g: [0.9, 0.35], rim: 0.25 });
    poly([[48, 40], [42, 35], [54, 38]], blk, { rim: 0.2 }); poly([[118, 40], [124, 36], [112, 39]], blk, { rim: 0.2 });
    rectM(72, 32, 22, 5, crim, { rim: 0.15, dir: [0, 1] });
    rectM(80, 32, 6, 5, silver, { rim: 0.2 });
    line(52, 40, 114, 40, blk.r[5]);
    // 帽子の影
    for (let x = 74; x < 98; x++) for (let y = 41; y < 44; y++) if (T[y * S + x]) T[y * S + x] = mixc(T[y * S + x], pack(20, 14, 30), 0.45);
  }, bob);
  dyn(f => { const oy = bob(f)[1]; if (blinkAt(f, 31)) eyeBlink(86, 47 + oy, skin); else { px(90, 47 + oy, (f % 24) < 4 ? pack(255, 255, 255) : pack(255, 90, 80)); px(94, 47 + oy, (f % 24) < 4 ? pack(255, 220, 220) : pack(255, 90, 80)); } });
  // 十字弩と腕
  stat(() => {
    tube(92, 66, 100, 82, 5.2, 4.6, blk);
    tube(100, 82, 112, 80, 4.6, 3.8, blk);
    // 弩本体
    rectM(100, 74, 30, 8, wood, { rim: 0.2, dir: [0, 1] });
    rectM(103, 76, 22, 2, silver, { rim: 0, g: [0.9, 0.9] });
    rectM(96, 76, 8, 10, wood, { rim: 0.2 });
    poly([[128, 76], [136, 62], [140, 58], [138, 66], [132, 78]], silver, { dir: [1, 0.3], rim: 0.2 });
    poly([[128, 80], [136, 94], [140, 98], [138, 90], [132, 78]], silver, { dir: [1, 0.3], rim: 0.2 });
    line(139, 60, 127, 78, pack(150, 150, 170)); line(139, 96, 127, 78, pack(150, 150, 170));
    poly([[116, 76], [138, 77], [130, 79]], mat("#eef4ff", { n: 3, dith: 0 }), { rim: 0 });
    ell(114, 80, 3.8, 3.8, mat("#d9d9e6"), { rim: 0.2 });
  }, bob);
  post(f => { if (f % 24 < 4) glow(137, 60, 2, pack(255, 255, 255)); });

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
return vampirehunter_hi;
},
function(){
const geomancer_hi = (() => {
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

  const skin = mat("#e8b794", { tex: tx.noise(0.6, 0.04) });
  const green = mat("#3e955a", { tex: tx.sum(tx.fold(1, 0.2, 0.5, 0.05), tx.weave(0.02)) });
  const greenD = mat("#2b7443", { tex: tx.fold(1, 0.2, 0.5, 0.05) });
  const yel = mat("#e6c13e", { tex: tx.weave(0.03) });
  const gold = mat("#e0ae33", { spec: 1, dith: 0.05 });
  const wood = mat("#7b5530", { tex: tx.grain(1.3, 0.07) });
  const cry = mat("#48d27a", { n: 6, dith: 0.05, lo: 0.7, hi: 0.6 });
  const crySh = mat("#2fa05c", { n: 6, dith: 0.05, lo: 0.7, hi: 0.6 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const hem = f => Math.round(2 * sn(f, 1, 0));
  const bell = f => Math.round(sn(f, 1, 1));

  // 外套の裾と鈴
  dyn(f => {
    const oy = bob(f)[1], h = hem(f), bl = bell(f);
    const pts = [[66, 84 + oy], [98, 84 + oy], [106, 142]];
    for (let i = 0; i <= 7; i++) pts.push([106 - i * 7.2 - h * (i / 7), 141 + 1.5 * Math.sin(PH(f) * 2 + i)]);
    pts.push([54 - h, 138]);
    poly(pts, green, { dir: [0.6, 0.8], g: [0.95, 0.4] });
    for (let i = 0; i < 6; i++) line(70 + i * 5, 96 + oy, 62 + i * 8 - h * 0.6, 136, greenD.r[1]);
    for (let i = 0; i < 52; i++) { const x = 54 + i - h * (1 - i / 52), y = 133 + Math.round(1.5 * Math.sin(PH(f) * 2 + (i / 7.2) * 1.0)); px(x, y, yel.r[4]); px(x, y + 1, yel.r[5]); px(x, y + 2, yel.r[3]); }
    for (let i = 0; i < 7; i++) ell(58 + i * 8 - h * (1 - i / 7) + bl, 143 + Math.round(1.5 * Math.sin(PH(f) * 2 + i)), 2.4, 2.4, gold, { rim: 0.12 });
  });
  stat(() => { ell(80, 146, 5, 2, mat("#5a3a22")); ell(96, 146, 5, 2, mat("#6a4628")); });
  // 鈴杖と回る結晶（背面側）
  dyn(f => {
    const oy = bob(f)[1];
    tube(114, 146, 114, 36, 2.2, 2, wood);
    for (let i = 0; i < 3; i++) rectM(111.5, 46 + i * 14, 5, 2, gold, { rim: 0.1 });
    rectM(110, 36, 8, 4, gold, { rim: 0.18 });
    ell(110 + bell(f), 42, 2.4, 2.4, gold, { rim: 0.14 }); ell(118 - bell(f), 42, 2.4, 2.4, gold, { rim: 0.14 });
    const cw = Math.abs(Math.cos(PH(f))) * 7 + 2, cy = 22;
    poly([[114, cy - 14], [114 + cw, cy], [114, cy + 12], [114 - cw, cy]], cry, { dir: [1, 0.3], rim: 0.25 });
    poly([[114, cy - 14], [114 + cw, cy], [114, cy]], mat("#7af0a4", { n: 5, dith: 0.04 }), { rim: 0.1 });
    poly([[114, cy], [114 + cw, cy], [114, cy + 12]], crySh, { rim: 0.1 });
    line(114, cy - 13, 114, cy + 10, pack(220, 255, 235));
    glow(104, cy - 10, 1, pack(210, 255, 225)); if (f % 12 < 6) glow(126, cy + 8, 2, pack(210, 255, 225));
  });
  stat(() => {
    tube(72, 63, 66, 80, 4.8, 4.4, greenD);
    tube(66, 80, 66, 94, 4.4, 3.6, greenD);
    ell(66, 97, 3, 3.2, skin);
  }, bob);
  stat(() => {
    torso(80, 60, 90, 32, 28, green, { g: [0.95, 0.42] });
    poly([[66, 84], [96, 84], [97, 92], [66, 92]], yel, { dir: [0, 1], rim: 0.15 });
    for (let i = 0; i < 8; i++) px(68 + i * 4, 88, green.r[3]);
    rectM(78, 60, 5, 26, gold, { rim: 0.12 });
    for (let i = 0; i < 4; i++) rect(79, 64 + i * 6, 3, 1, green.r[1]);
    poly([[64, 62], [76, 58], [74, 70], [64, 70]], yel, { rim: 0.2 });
    line(66, 64, 72, 62, green.r[2]);
  }, bob);
  // 頭（フード）
  stat(() => {
    head(86, 46, skin, { neck: true, skinBase: "#e8b794", eyeC: pack(40, 100, 70), brow: pack(100, 70, 40) });
    ell(82, 38, 16, 15, green, { rim: 0.24 });
    ell(86, 46, 10.5, 11, skin, { rim: 0, over: 0 });
    ell(86, 46, 9.5, 10.5, skin, { rim: 0.12 });
    ell(91, 49, 5, 5, skin, { rim: 0 });
    ell(96, 48, 2, 2, skin, { rim: 0.1 });
    // フードの縁
    poly([[70, 52], [72, 30], [82, 24], [98, 30], [102, 44], [96, 38], [86, 34], [78, 40], [76, 54]], green, { dir: [0.7, 0.5], g: [0.95, 0.4], rim: 0.24 });
    poly([[72, 30], [82, 24], [98, 30], [102, 44], [100, 44], [96, 32], [82, 27], [74, 32]], yel, { rim: 0.12 });
    poly([[66, 40], [72, 28], [76, 56], [68, 62], [64, 54]], greenD, { rim: 0.22 });
    ell(86, 30, 2.4, 2.4, gold, { rim: 0.15 });
    ell(72, 33, 2, 2, gold, { rim: 0.15 }); ell(99, 38, 2, 2, gold, { rim: 0.15 });
  }, bob);
  // 目（フードの下）
  dyn(f => {
    const oy = bob(f)[1];
    if (blinkAt(f, 32)) eyeBlink(86, 46 + oy, skin);
    else { rect(89, 45 + oy, 2, 3, pack(36, 24, 44)); rect(93, 45 + oy, 2, 3, pack(36, 24, 44)); px(89, 45 + oy, pack(255, 255, 255)); px(93, 45 + oy, pack(255, 255, 255)); line(88, 42 + oy, 91, 42 + oy, pack(100, 70, 40)); line(92, 42 + oy, 95, 42 + oy, pack(100, 70, 40)); line(92, 53 + oy, 95, 53 + oy, pack(180, 80, 80)); px(97, 49 + oy, skin.r[2]); }
  });
  // 手前の腕
  stat(() => {
    tube(90, 64, 100, 80, 5.2, 4.8, green);
    tube(100, 80, 112, 86, 4.8, 4, green);
    poly([[98, 80], [112, 86], [110, 98], [96, 94]], green, { dir: [0, 1], g: [0.85, 0.4] });
    rect(108, 84, 6, 2, yel.r[4]);
    ell(115, 88, 3.6, 3.6, skin);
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
return geomancer_hi;
},
function(){
const phantomthief_hi = (() => {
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
  const blk = mat("#2a2632", { tex: tx.sum(tx.noise(0.5, 0.05), tx.fold(1, 0.15, 0.55, 0.04)) });
  const blkD = mat("#1f1c27", { tex: tx.noise(0.5, 0.05) });
  const crim = mat("#c92a44", { tex: tx.sum(tx.fold(1, 0.2, 0.55, 0.06), tx.weave(0.02)) });
  const wht = mat("#fbf8f2", { tex: tx.weave(0.02) });
  const rose = mat("#d9264a", { n: 6, dith: 0.06 });
  const stem = mat("#3f9a4c", { n: 5 });
  const hairM = mat("#3a2c3c", { tex: tx.noise(0.6, 0.08) });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];

  // 黒いマント（真紅の裏地）
  dyn(f => {
    const oy = bob(f)[1], ph = PH(f), w = 6 * Math.sin(ph), w2 = 5 * Math.sin(ph + 0.8);
    poly([[70, 62 + oy], [82, 60 + oy], [84, 100], [82, 132], [60 + w, 142], [34 + w2, 124], [40 + w, 94], [58, 76]], crim, { dir: [0.5, 0.85], g: [0.95, 0.4] });
    poly([[70, 62 + oy], [82, 60 + oy], [80, 100], [72 + w, 128], [48 + w2, 112], [56, 78]], blk, { dir: [0.5, 0.85], g: [0.9, 0.35] });
    for (let i = 0; i < 4; i++) line(66 - i * 5, 74 + oy + i * 3, 56 - i * 6 + w, 100 + i * 6, blkD.r[1]);
  });
  stat(() => {
    legs({ x: 80, hip: 94, g: 146, pant: blk, boot: blkD, shaft: 18, len: 17, pantB: blkD, bootB: blkD });
    rectM(72, 130, 12, 3, wht, { rim: 0.1 }); rectM(88, 130, 12, 3, wht, { rim: 0.1 });
  });
  stat(() => {
    tube(72, 66, 68, 82, 4.8, 4.4, blkD);
    tube(68, 82, 68, 96, 4.4, 3.6, blkD);
    ell(68, 99, 3.4, 3.6, wht);
  }, bob);
  // 燕尾服
  stat(() => {
    torso(80, 60, 96, 32, 26, blk, { g: [0.9, 0.38] });
    poly([[66, 94], [96, 94], [92, 122], [86, 108], [80, 124], [72, 108]], blk, { dir: [0, 1], g: [0.85, 0.4] });
    poly([[76, 62], [90, 62], [84, 88]], wht, { dir: [0.7, 0.8], g: [0.95, 0.6], rim: 0.15 });
    rectM(82, 62, 5, 7, crim, { rim: 0.2 }); rect(83, 69, 3, 4, crim.r[3]);
    for (let i = 0; i < 2; i++) ell(84, 80 + i * 7, 1.3, 1.3, mat("#d8b13a", { spec: 1 }), { rim: 0.1 });
    poly([[66, 62], [78, 60], [72, 74], [66, 72]], blkD, { rim: 0.2 });
    poly([[88, 62], [96, 64], [92, 74], [86, 70]], blkD, { rim: 0.2 });
  }, bob);
  // 頭・白い仮面・シルクハット
  stat(() => {
    head(86, 47, skin, { neck: true, skinBase: "#efc7a6", eyeC: pack(30, 22, 36), noeye: true });
    ell(76, 48, 4.4, 8, hairM);
    ell(80, 41, 10, 7, hairM, { rim: 0.1 });
    // 白い仮面
    poly([[76, 40], [96, 38], [98, 42], [97, 49], [90, 50], [84, 47], [78, 49]], wht, { dir: [0.8, 0.5], g: [0.98, 0.55], rim: 0.22 });
    ell(94, 46, 2, 2.4, wht, { rim: 0.15 });
    rect(83, 43, 3, 2, pack(30, 22, 36)); rect(91, 42, 3, 2, pack(30, 22, 36));
    px(83, 42, pack(255, 255, 255)); px(91, 41, pack(255, 255, 255));
    line(80, 41, 85, 40, wht.r[2]); line(89, 40, 96, 39, wht.r[2]);
    line(88, 55, 92, 55, mixc(skin.r[3], pack(200, 60, 80), 0.6));
    // シルクハット
    poly([[66, 36], [104, 33], [105, 38], [67, 41]], blk, { dir: [0, 1], g: [0.9, 0.4], rim: 0.25 });
    rectM(72, 14, 26, 22, blk, { g: [0.95, 0.4], rim: 0.22 });
    ell(85, 14, 13, 3.2, blk, { rim: 0.2 });
    rectM(72, 28, 26, 6, crim, { dir: [0, 1], g: [0.9, 0.5], rim: 0.15 });
    line(75, 16, 75, 33, blk.r[5]);
  }, bob);
  // 薔薇と手
  stat(() => {
    tube(92, 66, 100, 80, 5, 4.4, blk);
    tube(100, 80, 110, 78, 4.4, 3.6, blk);
    ell(113, 78, 3.8, 3.8, wht, { rim: 0.2 });
    tube(114, 78, 118, 56, 1.4, 1.2, stem);
    poly([[116, 66], [122, 64], [118, 70]], stem, { rim: 0.1 }); poly([[116, 62], [110, 62], [115, 66]], stem, { rim: 0.1 });
  }, bob);
  dyn(f => {
    const oy = bob(f)[1], t = Math.round(sn(f, 1, 0));
    ell(118 + t * 0, 52 + oy, 7, 7, rose, { rim: 0.22 });
    ell(119, 51 + oy, 4.4, 4.4, mat("#a8183a", { n: 5 }), { rim: 0.1 });
    ell(118, 51 + oy, 2.2, 2.2, rose, { rim: 0.2 });
    px(115, 49 + oy, pack(255, 190, 200)); px(116, 48 + oy, pack(255, 190, 200));
  });
  post(f => {
    const g = f % 48;
    if (g < 32) { const k = g; px(124 + Math.round(3 * sn(f, 2, 0)), 58 + Math.floor(k * 1.2), rose.r[4]); px(125 + Math.round(3 * sn(f, 2, 0)), 59 + Math.floor(k * 1.2), rose.r[3]); }
    if (g > 12 && g < 44) { const k = g - 12; px(110 + Math.round(2 * sn(f, 2, 2)), 62 + Math.floor(k * 1.2), rose.r[4]); }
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
return phantomthief_hi;
},
function(){
const astrologer_hi = (() => {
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

  const skin = mat("#f0c8a8", { tex: tx.noise(0.6, 0.035) });
  const robe = mat("#27408f", { tex: tx.sum(tx.fold(1, 0.2, 0.5, 0.05), tx.weave(0.02)) });
  const robeD = mat("#1c2f70", { tex: tx.fold(1, 0.2, 0.5, 0.05) });
  const gold = mat("#e8b93a", { spec: 1, dith: 0.05 });
  const beard = mat("#eeeaf2", { tex: tx.sum(tx.vgrain(1.2, 0.06), tx.noise(0.6, 0.06)) });
  const gem = mat("#4aa8ec", { n: 6, dith: 0.05 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const hem = f => Math.round(2 * sn(f, 1, 0));
  const fy = f => Math.round(1.6 * sn(f, 1, 0.8));
  const starsA = [[70, 100], [90, 108], [66, 118], [100, 94], [82, 128], [100, 130], [78, 86], [90, 78], [72, 72], [94, 122]];

  // 星図柄のマント（背面）
  dyn(f => {
    const oy = bob(f)[1], h = hem(f);
    poly([[66, 60 + oy], [96, 60 + oy], [110, 140], [48 + h, 142]], robeD, { dir: [0.5, 0.85], g: [0.85, 0.35] });
    starsA.forEach((s, i) => px(s[0] - 14 - h * 0.3, s[1] + 4, (f + i * 5) % 12 < 8 ? gold.r[4] : pack(255, 252, 220)));
  });
  // 衣
  dyn(f => {
    const oy = bob(f)[1], h = hem(f);
    const pts = [[68, 88 + oy], [96, 88 + oy], [104, 142]];
    for (let i = 0; i <= 7; i++) pts.push([104 - i * 6.5 - h * (i / 7), 141 + 1.5 * Math.sin(PH(f) * 2 + i)]);
    pts.push([58 - h, 138]);
    poly(pts, robe, { g: [0.95, 0.4], dir: [0.6, 0.8] });
    for (let i = 0; i < 6; i++) line(74 + i * 4.5, 100 + oy, 66 + i * 7 - h * 0.7, 136, robeD.r[1]);
    for (let i = 0; i < 46; i++) { const x = 58 + i - h * (1 - i / 46), y = Math.round(135 + 1.5 * Math.sin(PH(f) * 2 + i / 6.5)); px(x, y, gold.r[(i & 3) ? 4 : 2]); px(x, y + 1, gold.r[2]); }
    starsA.forEach((s, i) => { px(s[0] - h * 0.4, s[1], (f + i * 5) % 12 < 8 ? gold.r[5] : pack(255, 252, 220)); });
  });
  stat(() => { ell(80, 144, 5, 2.4, mat("#6a4a2a")); ell(94, 144, 5.5, 2.4, mat("#7a5632")); });
  stat(() => {
    tube(72, 63, 66, 80, 4.8, 4.4, robeD);
    tube(66, 80, 66, 94, 4.4, 3.6, robeD);
    ell(66, 97, 3, 3.2, skin);
  }, bob);
  stat(() => {
    torso(80, 60, 92, 32, 28, robe, { g: [0.95, 0.42] });
    rectM(77, 58, 6, 34, gold, { rim: 0.12 });
    for (let i = 0; i < 5; i++) { px(79, 64 + i * 6, robeD.r[1]); px(80, 65 + i * 6, robeD.r[1]); }
    poly([[66, 88], [96, 88], [97, 95], [66, 95]], gold, { dir: [0, 1], rim: 0.18 });
    for (let i = 0; i < 6; i++) px(70 + i * 5, 92, robeD.r[2]);
    ell(82, 91, 3, 3, gem, { rim: 0.2 });
    poly([[64, 62], [76, 58], [74, 70], [64, 70]], gold, { rim: 0.2 });
  }, bob);
  dyn(f => { const oy = bob(f)[1]; [[70, 70], [90, 76], [72, 80], [86, 68]].forEach((s, i) => px(s[0], s[1] + oy, (f + i * 7) % 12 < 8 ? gold.r[5] : pack(255, 252, 220))); });
  // 頭
  stat(() => {
    head(84, 44, skin, { neck: true, skinBase: "#f0c8a8", eyeC: pack(50, 60, 100), brow: pack(220, 220, 230) });
    // ひげ
    ell(88, 58, 9, 8, beard, { rim: 0.2 });
    poly([[78, 52], [95, 52], [92, 70], [84, 74], [80, 66]], beard, { rim: 0.12 });
    ell(90, 52, 6, 2, beard, { rim: 0.1 });
    for (let i = 0; i < 4; i++) line(82 + i * 3, 56, 83 + i * 3, 68, beard.r[3 + (i & 1)]);
    ell(74, 46, 4, 8, beard);
    // 金の飾り冠
    poly([[70, 34], [98, 32], [99, 38], [71, 40]], gold, { dir: [0, 1], rim: 0.2 });
    for (let i = 0; i < 4; i++) poly([[72 + i * 8, 34 - i % 2 * 0], [76 + i * 8, 24], [80 + i * 8, 33]], gold, { rim: 0.2 });
    ell(84, 36, 2.4, 2.4, gem, { rim: 0.2 });
    ell(80, 29, 11, 4, beard, { rim: 0, over: 0 });
  }, bob);
  dyn(f => { if (blinkAt(f, 31)) eyeBlink(84, 44 + bob(f)[1], skin); });
  // 手前の腕
  stat(() => {
    tube(90, 64, 98, 78, 5, 4.6, robe);
    tube(98, 78, 108, 78, 4.6, 3.8, robe);
    poly([[96, 74], [108, 76], [106, 92], [92, 88]], robe, { dir: [0, 1], g: [0.85, 0.4] });
    rect(106, 76, 6, 2, gold.r[4]);
    ell(112, 76, 3.4, 3.4, skin);
  }, bob);
  // 黄金の天球儀
  dyn(f => {
    const oy = bob(f)[1] + fy(f), cx = 112, cy = 52 + oy;
    ell(cx, cy, 4, 4, gold, { rim: 0.2 });
    for (let k = 0; k < 3; k++) {
      const rot = PH(f) + k * 1.05, rw = Math.abs(Math.cos(rot)) * 13 + 1;
      for (let a = 0; a < 90; a++) {
        const th = a / 90 * Math.PI * 2, c = gold.r[k === 0 ? 5 : k === 1 ? 3 : 6];
        px(cx + rw * Math.cos(th), cy + 14 * Math.sin(th), c);
        if (k === 0) px(cx + (rw + 1) * Math.cos(th), cy + 14.8 * Math.sin(th), gold.r[2]);
      }
    }
    for (let a = 0; a < 70; a++) { const th = a / 70 * Math.PI * 2; px(cx + 15 * Math.cos(th), cy + 3.6 * Math.sin(th), gold.r[4]); px(cx + 15 * Math.cos(th), cy + 4.4 * Math.sin(th), gold.r[2]); }
    px(cx - 3, cy - 3, pack(255, 255, 255));
  });
  post(f => { const oy = bob(f)[1] + fy(f); if (f % 12 < 6) glow(98, 38 + oy, 2, pack(255, 252, 230)); else glow(126, 66 + oy, 2, pack(255, 252, 230)); });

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
return astrologer_hi;
},
function(){
const cardgambler_hi = (() => {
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

  const skin = mat("#ecbd9a", { tex: tx.noise(0.6, 0.04) });
  const shirt = mat("#f4f0e8", { tex: tx.sum(tx.weave(0.02), tx.fold(1, 0.15, 0.5, 0.04)) });
  const vest = mat("#2f8a52", { tex: tx.sum(tx.twill(0.03), tx.noise(0.5, 0.04)) });
  const vestD = mat("#216e3e", { tex: tx.twill(0.03) });
  const red = mat("#c8283c", { tex: tx.weave(0.03) });
  const hat = mat("#27232e", { tex: tx.noise(0.4, 0.05) });
  const pant = mat("#2d2a37", { tex: tx.twill(0.025) });
  const boot = mat("#1f1a22", { tex: tx.noise(0.4, 0.05) });
  const gold = mat("#e3b236", { spec: 1, dith: 0.05 });
  const hairM = mat("#4a2e1c", { tex: tx.noise(0.6, 0.1) });
  const card = mat("#fdfaf2", { n: 5, dith: 0.04 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const flip = f => { const t = f % 24; return t >= 10 && t < 14; };
  const tilt = f => ((f % 48) >= 26 && (f % 48) < 40 ? 1 : 0);

  stat(() => legs({ x: 80, hip: 96, g: 146, pant: pant, boot: boot, shaft: 16, len: 17 }));
  stat(() => {
    tube(72, 66, 68, 82, 4.6, 4.2, shirt);
    tube(68, 82, 68, 96, 4.2, 3.4, shirt);
    rectM(64, 80, 8, 3, vestD, { rim: 0.1 });
    ell(68, 99, 3.2, 3.4, skin);
  }, bob);
  // 胴（白シャツ、緑のベスト）
  stat(() => {
    torso(80, 60, 98, 32, 28, shirt, { g: [0.92, 0.42] });
    poly([[67, 62], [77, 60], [80, 96], [67, 96]], vest, { g: [0.9, 0.4], rim: 0.2 });
    poly([[85, 60], [95, 63], [95, 96], [83, 96]], vest, { g: [0.95, 0.45], rim: 0.2 });
    for (let i = 0; i < 4; i++) ell(77.5, 70 + i * 7, 1.5, 1.5, gold, { rim: 0.1 });
    poly([[79, 60], [86, 60], [84, 69], [82, 69]], red, { rim: 0.22 });
    poly([[82, 69], [85, 69], [86, 90], [81, 90]], red, { rim: 0.22, dir: [0.7, 0.4] });
    poly([[66, 94], [96, 94], [97, 100], [66, 100]], mat("#1d1a22"), { dir: [0, 1] });
    rectM(80, 93, 8, 8, gold, { rim: 0.2 });
    poly([[65, 62], [78, 58], [74, 66]], shirt, { rim: 0.2 });
    poly([[86, 58], [96, 64], [90, 68]], shirt, { rim: 0.2 });
  }, bob);
  // 頭
  stat(() => {
    head(84, 44, skin, { neck: true, skinBase: "#ecbd9a", eyeC: pack(60, 50, 40), brow: pack(70, 44, 28) });
    ell(74, 48, 4.4, 7, hairM);
    line(87, 53, 94, 52, hairM.r[3]); line(88, 54, 93, 53, hairM.r[4]);
  }, bob);
  dyn(f => {
    const oy = bob(f)[1];
    if (blinkAt(f, 31)) eyeBlink(84, 44 + oy, skin);
    const hy = oy - tilt(f);
    ell(83, 31 + hy, 11, 8.5, hat, { rim: 0.24 });
    poly([[66, 36 + hy], [100, 35 + hy], [102, 40 + hy], [66, 41 + hy]], hat, { dir: [0, 1], g: [0.9, 0.4], rim: 0.24 });
    rectM(71, 31 + hy, 24, 4, red, { dir: [0, 1], g: [0.9, 0.5], rim: 0.12 });
    px(78, 25 + hy, pack(160, 156, 178)); px(79, 25 + hy, pack(160, 156, 178)); px(77, 26 + hy, pack(110, 106, 130));
  });
  // 前腕とカード
  stat(() => {
    tube(92, 66, 100, 80, 5, 4.6, shirt);
    tube(100, 80, 108, 82, 4.6, 3.8, shirt);
    rectM(104, 78, 6, 8, vestD, { rim: 0.1, dir: [0, 1] });
    px(107, 80, gold.r[5]);
  }, bob);
  dyn(f => {
    const oy = bob(f)[1], cx = 114, cy = 84 + oy, fl = flip(f);
    const specs = [[-0.7, 0], [0.7, 2], [0, 1]];
    for (const [a, id] of specs) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const pts = [[-5, -20], [5, -20], [5, 1], [-5, 1]].map(p => [cx + p[0] * ca - p[1] * sa, cy + p[0] * sa + p[1] * ca]);
      poly(pts, fl ? mat(id === 1 ? "#2c6fd0" : "#d9a82e", { n: 5, dith: 0.1 }) : card, { dir: [0.3, 0.9], g: [0.95, 0.7], rim: 0.3 });
      const mx = cx - 11 * sa, my = cy - 11 * ca;
      const pc = fl ? pack(255, 244, 160) : (id === 1 ? pack(30, 28, 40) : pack(214, 40, 60));
      px(mx, my - 1, pc); px(mx - 1, my, pc); px(mx + 1, my, pc); px(mx, my + 1, pc); px(mx, my, pc);
      const mx2 = cx - 17 * sa + 3 * ca, my2 = cy - 17 * ca - 3 * sa;
      px(mx2, my2, pc); px(mx2 + 1, my2, pc);
    }
    ell(cx, cy + 2, 3.8, 3.6, skin, { rim: 0.2 });
    if (fl) { glow(cx + 10, cy - 24, 3, pack(255, 255, 255)); }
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
return cardgambler_hi;
},
function(){
const exorcist_hi = (() => {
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

  const skin = mat("#e9c0a0", { tex: tx.noise(0.6, 0.04) });
  const blk = mat("#2a2630", { tex: tx.sum(tx.noise(0.5, 0.05), tx.fold(1, 0.15, 0.55, 0.04)) });
  const blkD = mat("#1f1c27", { tex: tx.noise(0.5, 0.05) });
  const silver = mat("#d6dff0", { spec: 1, dith: 0.04 });
  const silverD = mat("#97a5c4", { spec: 1, dith: 0.05 });
  const wht = mat("#fbf8f0", { tex: tx.weave(0.02) });
  const book = mat("#f1ebd8", { tex: tx.noise(0.6, 0.04) });
  const brown = mat("#6a3f24", { tex: tx.noise(0.5, 0.07) });
  const hairM = mat("#2e2432", { tex: tx.noise(0.6, 0.08) });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const hem = f => Math.round(2 * sn(f, 1, 0));

  // 黒いロングコートの裾
  dyn(f => {
    const oy = bob(f)[1], h = hem(f);
    poly([[66, 88 + oy], [96, 88 + oy], [102, 128], [92, 130], [82, 128], [72 + h, 130], [60 + h, 128]], blk, { g: [0.95, 0.42] });
    line(81, 96 + oy, 82 + h, 128, blkD.r[1]); line(71, 98 + oy, 68 + h, 128, blk.r[1]); line(91, 98 + oy, 94 + h, 128, blk.r[1]);
    rect(60 + h, 126, 42, 2, silverD.r[3]); rect(60 + h, 128, 42, 1, silver.r[5]);
    for (let i = 0; i < 8; i++) px(62 + h + i * 5, 127, silver.r[6]);
  });
  stat(() => legs({ x: 80, hip: 98, g: 146, pant: blk, boot: blkD, shaft: 14, len: 16, pantB: blkD }));
  stat(() => {
    tube(72, 64, 68, 80, 4.8, 4.4, blkD);
    tube(68, 80, 70, 94, 4.4, 3.6, blkD);
    ell(71, 97, 3.2, 3.4, skin);
  }, bob);
  // 胴
  stat(() => {
    torso(80, 60, 94, 32, 28, blk, { g: [0.92, 0.4] });
    poly([[66, 94], [96, 94], [97, 100], [66, 100]], silverD, { dir: [0, 1], rim: 0.18 });
    rectM(80, 93, 9, 9, silver, { rim: 0.2 });
    for (let i = 0; i < 4; i++) { rect(84, 68 + i * 6, 2, 2, silver.r[5]); px(83, 69 + i * 6, silver.r[3]); }
    poly([[68, 62], [78, 60], [74, 72]], silverD, { rim: 0.2 }); poly([[88, 61], [96, 64], [90, 74]], silverD, { rim: 0.2 });
    line(68, 62, 96, 62, silver.r[5]);
    // 白いカラー
    poly([[74, 58], [90, 58], [88, 64], [76, 64]], wht, { dir: [0, 1], g: [0.95, 0.5], rim: 0.2 });
  }, bob);
  // 頭
  stat(() => {
    head(84, 44, skin, { neck: true, skinBase: "#e9c0a0", eyeC: pack(50, 40, 70), brow: pack(40, 30, 44) });
    ell(79, 37, 11, 9, hairM, { rim: 0.2 });
    poly([[70, 38], [92, 30], [98, 36], [92, 40], [86, 37], [78, 45], [72, 54]], hairM, { g: [0.95, 0.5] });
    ell(73, 49, 4.4, 8, hairM);
    poly([[92, 32], [100, 38], [93, 40]], hairM, { rim: 0.1 });
  }, bob);
  dyn(f => { if (blinkAt(f, 30)) eyeBlink(84, 44 + bob(f)[1], skin); });
  // 聖書（前、低い位置）
  stat(() => {
    tube(76, 68, 82, 92, 5, 4.4, blkD);
    poly([[88, 80], [104, 76], [106, 98], [90, 102]], book, { dir: [0.9, 0.3], g: [0.95, 0.6], rim: 0.25 });
    poly([[88, 80], [96, 79], [97, 101], [90, 102]], mat("#fffaf0", { n: 5, dith: 0.04 }), { rim: 0.15 });
    line(96, 79, 97, 101, pack(190, 180, 160));
    for (let i = 0; i < 5; i++) { rect(90, 83 + i * 3.5, 5, 1, pack(120, 90, 60)); rect(99, 81 + i * 3.5, 5, 1, pack(120, 90, 60)); }
    rectM(88, 100, 18, 2, brown, { rim: 0.1 });
    ell(86, 92, 4, 4, skin);
  }, bob);
  // 右腕（十字架を掲げる）
  stat(() => {
    tube(92, 64, 104, 60, 5.2, 4.6, blk);
    tube(104, 60, 112, 50, 4.6, 3.8, blk);
    rect(104, 58, 4, 3, silver.r[5]);
    ell(114, 48, 3.8, 3.8, skin);
  }, bob);
  dyn(f => {
    const oy = bob(f)[1], cx = 116, cy = 38 + oy;
    rectM(cx - 2, cy - 14, 5, 34, silver, { rim: 0.2, g: [0.95, 0.45] });
    rectM(cx - 9, cy - 6, 19, 5, silver, { rim: 0.2, g: [0.95, 0.45] });
    rect(cx - 1, cy - 13, 1, 32, pack(255, 255, 255)); rect(cx - 8, cy - 5, 17, 1, pack(255, 255, 255));
    ell(cx, cy - 3, 2, 2, mat("#d9264a", { n: 5 }), { rim: 0.15 });
    ell(114, 48 + oy, 3.8, 3.8, skin, { rim: 0.2 });
    rect(112, 44 + oy, 5, 2, blkD.r[3]);
  });
  // 光輪（一度広がる）
  post(f => {
    if (f < 24) {
      const r = 6 + f * 0.7, n = Math.round(r * 6), oy = bob(f)[1];
      const c = f < 12 ? pack(255, 255, 255) : pack(205, 225, 255);
      for (let i = 0; i < n; i++) { const th = i / n * Math.PI * 2; px(116 + r * Math.cos(th), 38 + oy + r * Math.sin(th), c); }
      if (f < 18) for (let i = 0; i < n; i++) { const th = i / n * Math.PI * 2; px(116 + (r - 1.5) * Math.cos(th), 38 + oy + (r - 1.5) * Math.sin(th), pack(235, 244, 255)); }
    }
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
return exorcist_hi;
},
function(){
const royalguard_hi = (() => {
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

  const skin = mat("#eec6a4", { tex: tx.noise(0.6, 0.04) });
  const silver = mat("#c4d0e6", { spec: 1, dith: 0.05, tex: tx.noise(0.5, 0.03) });
  const silverD = mat("#93a3c4", { spec: 1, dith: 0.05 });
  const gold = mat("#e8b93a", { spec: 1, dith: 0.05 });
  const red = mat("#c0213a", { tex: tx.sum(tx.fold(1, 0.15, 0.55, 0.05), tx.weave(0.02)) });
  const redD = mat("#9a1830", { tex: tx.weave(0.02) });
  const plume = mat("#d12444", { n: 7, dith: 0.06 });
  const wood = mat("#5a3a26", { tex: tx.grain(1.2, 0.06) });
  const hairM = mat("#4a3022", { tex: tx.noise(0.6, 0.1) });
  const pl = f => PH(f);

  // 長い赤い羽根飾り（風になびく）
  dyn(f => {
    const ph = pl(f);
    ribbon(78, 22, -1, 52, 11, 5, 8, ph, plume, { sp: 0.18, seg: 6 });
    ribbon(80, 28, -1, 40, 8, 3, 7, ph + 0.5, plume, { sp: 0.2, seg: 5 });
  });
  stat(() => {
    legs({ x: 80, hip: 98, g: 146, pant: silver, boot: silverD, shaft: 24, len: 17, sole: "#3a2a30", pantB: silverD, bootB: silverD });
    ell(86, 120, 5.4, 5.4, gold, { rim: 0.2 }); ell(72, 120, 5, 5, gold, { rim: 0.2 });
  });
  // ハルバード
  stat(() => {
    tube(116, 146, 116, 26, 2, 1.8, wood);
    rectM(113, 28, 6, 5, gold, { rim: 0.2 });
    poly([[116, 6], [121, 16], [119, 28], [113, 28], [111, 16]], silver, { dir: [0.9, 0.2], g: [0.95, 0.35] });
    line(116, 8, 116, 26, pack(255, 255, 255));
    poly([[118, 30], [134, 24], [138, 34], [134, 46], [118, 42]], silver, { dir: [0.9, 0.3], g: [0.95, 0.3] });
    poly([[130, 26], [138, 34], [134, 46], [130, 42]], mat("#e6eefc", { spec: 1, dith: 0.04 }), { dir: [0.9, 0.3], rim: 0.1 });
    line(120, 36, 132, 32, silverD.r[2]);
    for (let i = 0; i < 3; i++) rectM(113.5, 56 + i * 20, 5, 2, gold, { rim: 0.1 });
    rectM(112, 90, 8, 5, red, { rim: 0.15 });
  });
  stat(() => {
    tube(72, 64, 68, 82, 5.4, 4.8, silverD);
    tube(68, 82, 70, 96, 4.8, 4, silverD);
    ell(71, 99, 3.8, 4, silverD);
  });
  // 赤いタバードと礼装鎧
  stat(() => {
    poly([[68, 94], [96, 94], [100, 124], [64, 124]], red, { dir: [0, 1], g: [0.92, 0.4] });
    for (let i = 0; i < 4; i++) line(70 + i * 8, 98, 68 + i * 9, 122, redD.r[1]);
    rectM(64, 120, 36, 4, gold, { rim: 0.15 });
    torso(80, 60, 96, 34, 30, silver, { g: [0.92, 0.38] });
    poly([[70, 64], [92, 64], [90, 90], [72, 90]], red, { g: [0.95, 0.45], rim: 0.22 });
    rectM(70, 64, 22, 3, gold, { rim: 0.12 });
    ell(81, 76, 4.2, 4.2, gold, { rim: 0.22 }); ell(81, 76, 1.8, 1.8, mat("#d9264a", { n: 4 }), { rim: 0 });
    rectM(64, 91, 34, 6, gold, { rim: 0.2, dir: [0, 1] });
    ell(68, 63, 8.5, 7, silver, { rim: 0.25 }); ell(94, 63, 7, 6.4, silver, { rim: 0.25 });
    line(62, 66, 76, 60, gold.r[5]);
  });
  // 頭と白銀の兜
  stat(() => {
    head(84, 46, skin, { neck: true, skinBase: "#eec6a4", eyeC: pack(60, 90, 130), brow: pack(90, 60, 40) });
    ell(74, 50, 4, 7, hairM);
    ell(82, 36, 12.8, 10, silver, { rim: 0.25 });
    poly([[69, 40], [98, 38], [98, 43], [70, 46]], silverD, { rim: 0.25 });
    poly([[69, 42], [74, 42], [75, 58], [70, 60]], silver, { rim: 0.25 });
    rectM(80, 22, 4, 16, gold, { rim: 0.2 });
    ell(82, 22, 3, 3, plume, { rim: 0.2 });
    line(72, 36, 94, 33, pack(255, 255, 255));
    rectM(88, 42, 3, 5, silverD, { rim: 0.1 });
  });
  dyn(f => { if (blinkAt(f, 30)) eyeBlink(84, 46, skin); });
  // 手前の腕
  stat(() => {
    tube(92, 66, 100, 82, 5.8, 5.2, silver);
    tube(100, 82, 112, 88, 5.2, 4.4, silver);
    ell(115, 88, 4.4, 4.4, mat("#f3f0e6"), { rim: 0.2 });
  });
  post(f => { if (f % 24 < 4) glow(116, 8 + (f % 24), 3 - (f % 24 > 1 ? 1 : 0), pack(255, 255, 255)); });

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
return royalguard_hi;
},
function(){
const herbalist_hi = (() => {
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

  const skin = mat("#ebc09c", { tex: tx.noise(0.6, 0.04) });
  const green = mat("#2f7a4a", { tex: tx.sum(tx.fold(1, 0.2, 0.5, 0.05), tx.noise(0.5, 0.05)) });
  const greenD = mat("#225c38", { tex: tx.fold(1, 0.2, 0.5, 0.05) });
  const leaf = mat("#5cc46a", { n: 6, dith: 0.08 });
  const leaf2 = mat("#3fa356", { n: 6, dith: 0.08 });
  const wicker = mat("#b08040", { tex: tx.sum(tx.weave(0.09), tx.noise(0.6, 0.05)) });
  const leather = mat("#7a4c2a", { tex: tx.noise(0.5, 0.1) });
  const leatherD = mat("#52321c", { tex: tx.noise(0.5, 0.08) });
  const glass = mat("#78e096", { n: 5, dith: 0.05 });
  const hairM = mat("#7a4a28", { tex: tx.noise(0.6, 0.1) });
  const gold = mat("#d9a636", { spec: 1, dith: 0.05 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const hem = f => Math.round(2 * sn(f, 1, 0));

  // 背の編みかご
  stat(() => {
    ell(62, 78, 11, 15, wicker, { rim: 0.24 });
    rectM(50, 62, 24, 4, leatherD, { rim: 0.15 });
    poly([[54, 64], [48, 40], [58, 58]], leaf2, { rim: 0.2 });
    poly([[60, 64], [62, 36], [68, 60]], leaf, { rim: 0.2 });
    poly([[66, 64], [76, 46], [72, 64]], leaf2, { rim: 0.2 });
    poly([[56, 62], [44, 50], [52, 64]], leaf, { rim: 0.2 });
    ell(62, 42, 2, 2, mat("#f0e46a", { n: 4 }), { rim: 0.1 });
    line(66, 70, 74, 62, leatherD.r[3]);
  }, bob);
  // 外套の裾
  dyn(f => {
    const oy = bob(f)[1], h = hem(f);
    poly([[66, 86 + oy], [98, 86 + oy], [104, 140], [92, 142], [80, 140], [68 + h, 142], [56 + h, 140]], green, { g: [0.95, 0.4] });
    for (let i = 0; i < 6; i++) line(70 + i * 5, 96 + oy, 64 + i * 7.2 + h * 0.6, 138, greenD.r[1]);
    rect(56 + h, 136, 48, 3, greenD.r[2]); rect(56 + h, 136, 48, 1, green.r[5]);
  });
  stat(() => { ell(76, 144, 5, 2.4, leather); ell(92, 144, 5.5, 2.4, leather); });
  stat(() => {
    tube(72, 64, 68, 80, 4.8, 4.4, greenD);
    tube(68, 80, 68, 94, 4.4, 3.6, greenD);
    ell(68, 97, 3, 3.2, skin);
  }, bob);
  // 胴
  stat(() => {
    torso(80, 60, 92, 32, 28, green, { g: [0.95, 0.42] });
    poly([[68, 90], [96, 90], [97, 96], [67, 96]], leather, { dir: [0, 1], rim: 0.15 });
    rectM(81, 89, 9, 9, gold, { rim: 0.2 });
    line(66, 64, 90, 90, leather.r[3]); line(67, 65, 91, 91, leatherD.r[2]);
    // 緑の小瓶
    rectM(92, 94, 8, 11, glass, { dir: [0.8, 0.5], g: [0.95, 0.5], rim: 0.22 });
    rectM(94, 90, 4, 5, leather, { rim: 0.12 });
    px(93, 97, pack(255, 255, 255));
  }, bob);
  // 頭（フード）
  stat(() => {
    head(86, 46, skin, { neck: true, skinBase: "#ebc09c", eyeC: pack(60, 120, 80), brow: pack(100, 62, 34) });
    ell(77, 48, 4.4, 8, hairM);
    ell(82, 38, 15, 14, green, { rim: 0.24 });
    ell(87, 46, 10.5, 11, skin, { rim: 0, over: 0 });
    ell(87, 46, 9.4, 10.4, skin, { rim: 0.12 });
    ell(92, 49, 5, 5, skin, { rim: 0 });
    ell(97, 48, 2, 2, skin, { rim: 0.1 });
    poly([[70, 54], [72, 32], [84, 26], [100, 32], [103, 44], [96, 39], [86, 36], [79, 42], [76, 56]], green, { dir: [0.7, 0.5], g: [0.95, 0.4], rim: 0.24 });
    poly([[66, 42], [72, 30], [76, 58], [68, 64], [64, 54]], greenD, { rim: 0.22 });
    line(72, 32, 84, 27, green.r[5]); line(84, 27, 100, 33, green.r[5]);
    poly([[78, 36], [90, 34], [95, 38], [90, 38], [84, 38]], hairM, { rim: 0, over: 0 });
  }, bob);
  dyn(f => {
    const oy = bob(f)[1];
    if (blinkAt(f, 28)) eyeBlink(86, 46 + oy, skin);
    else { rect(89, 45 + oy, 2, 3, pack(36, 28, 44)); rect(93, 45 + oy, 2, 3, pack(36, 28, 44)); px(89, 45 + oy, pack(255, 255, 255)); px(93, 45 + oy, pack(255, 255, 255)); }
  });
  // 手前の腕と薬草
  stat(() => {
    tube(90, 64, 98, 80, 5.2, 4.8, green);
    tube(98, 80, 108, 86, 4.8, 3.8, green);
    poly([[96, 80], [108, 86], [106, 98], [94, 94]], green, { dir: [0, 1], g: [0.85, 0.4] });
    ell(111, 88, 3.6, 3.6, skin);
  }, bob);
  dyn(f => {
    const oy = bob(f)[1], sw = Math.round(sn(f, 1, 0));
    for (let k = 0; k < 4; k++) {
      const a = -0.9 + k * 0.5, ex = 111 + 14 * Math.sin(a) + sw * (k & 1), ey = 86 + oy - 16 * Math.cos(a);
      line(111, 86 + oy, ex, ey, leaf2.r[2]);
      ell(ex, ey, 4.6, 3.4, k & 1 ? leaf2 : leaf, { rim: 0.2 });
      line(ex - 3, ey, ex + 3, ey, leaf.r[5]);
    }
    ell(111, 70 + oy, 3.4, 3.4, mat("#f6f2a6", { n: 5, dith: 0.05 }), { rim: 0.15 });
    rectM(108, 84 + oy, 6, 3, leather, { rim: 0.12 });
  });
  // 光の粉
  post(f => {
    const oy = bob(f)[1];
    for (let k = 0; k < 5; k++) {
      const tt = (f + k * 9.6) % 48, yy = Math.round(74 + oy - tt * 0.9), xx = 112 + Math.round(5 * Math.sin(tt * 0.3 + k * 1.3)) + (k - 2) * 2;
      if (yy > 18) { const c = tt < 36 ? (k & 1 ? pack(190, 255, 205) : pack(120, 235, 150)) : pack(80, 190, 110); px(xx, yy, c); if (k % 2 === 0 && tt < 30) { px(xx + 1, yy, c); px(xx, yy - 1, c); } }
    }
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
return herbalist_hi;
},
function(){
const skycaptain_hi = (() => {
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

  const skin = mat("#eab591", { tex: tx.noise(0.6, 0.04) });
  const coatM = mat("#80502a", { tex: tx.sum(tx.noise(0.5, 0.05), tx.fold(1, 0.15, 0.55, 0.04)) });
  const coatD = mat("#6a3f20", { tex: tx.noise(0.5, 0.09), bias: -0.06 });
  const capM = mat("#6b4328", { tex: tx.noise(0.45, 0.1) });
  const redM = mat("#cf2c3c", { tex: tx.weave(0.03) });
  const brass = mat("#d5a232", { spec: 1, dith: 0.05 });
  const strapM = mat("#3d2415", { tex: tx.noise(0.5, 0.06) });
  const pantM = mat("#3b2c3e");
  const bootM = mat("#40292a", { tex: tx.noise(0.4, 0.08), spec: 0, bias: 0.02 });
  const hairM = mat("#5a3320");
  const glass = mat("#82cdea", { n: 6, dith: 0.08 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const sway = f => Math.round(2.2 * sn(f, 1, 0.5));

  // 風になびく赤いマフラー（体の後ろ）
  dyn(f => {
    const oy = bob(f)[1], ph = PH(f) * 2;
    ribbon(74, 56 + oy, -1, 40, 8, 9, 5, ph, redM, { sp: 0.28 });
    ribbon(74, 63 + oy, -1, 30, 6, 7, 5, ph + 1.1, redM, { sp: 0.3 });
  });
  // 脚とブーツ
  stat(() => legs({ x: 80, hip: 92, g: 146, pant: pantM, boot: bootM, shaft: 26, len: 16 }));
  // 奥の腕
  stat(() => {
    tube(72, 62, 69, 80, 4.8, 4.2, coatD);
    tube(69, 80, 70, 96, 4.2, 3.4, coatD);
    ell(70, 98, 3.4, 3.6, mat("#3b2518"));
  }, bob);
  // コートの裾（揺れる）
  dyn(f => {
    const oy = bob(f)[1], sw = sway(f);
    poly([[65, 90 + oy], [97, 90 + oy], [103 + sw, 126], [95 + sw, 128], [84 + sw, 126], [72 + sw, 128], [60 + sw, 126]], coatM, { g: [0.95, 0.45] });
    line(81, 98 + oy, 82 + sw, 126, strapM.r[1]);
    line(70, 100 + oy, 67 + sw, 126, coatM.r[1]);
    line(92, 98 + oy, 96 + sw, 126, coatM.r[1]);
    rect(60 + sw, 124, 44, 2, coatD.r[1]);
    for (let i = 0; i < 44; i += 3) px(60 + sw + i, 124, coatD.r[2]);
  });
  // 胴体
  stat(() => {
    torso(80, 59, 94, 32, 30, coatM, { g: [0.92, 0.4] });
    // 襟とシャツ
    poly([[84, 60], [93, 62], [91, 82], [86, 84]], mat("#e9dcc0"), { dir: [0, 1], g: [0.9, 0.55] });
    poly([[88, 60], [95, 63], [93, 70], [86, 66]], coatD);
    poly([[66, 60], [78, 59], [75, 72], [66, 70]], coatD);
    // ボタン
    for (let i = 0; i < 4; i++) ell(95 - i * 0.4, 66 + i * 6, 1.4, 1.4, brass, { rim: 0.1 });
    // ベルト
    poly([[65, 86], [96, 86], [96, 92], [65, 92]], strapM, { dir: [0, 1], g: [0.9, 0.45] });
    rectM(84, 85, 8, 8, brass, { rim: 0.2 });
    rect(86, 87, 4, 4, strapM.r[1]);
    // 肩のステッチ
    for (let i = 0; i < 5; i++) px(68 + i * 3, 66 + i * 4, coatM.r[5]);
    line(70, 63, 90, 90, coatM.r[2]);
  }, bob);
  // マフラー（首）
  stat(() => {
    ell(79, 59, 10.5, 5.2, redM);
    ell(86, 61, 5, 4.5, redM);
    poly([[83, 62], [92, 63], [90, 72], [86, 75], [84, 70]], redM);
    for (let i = 0; i < 5; i++) line(72 + i * 4, 56, 74 + i * 4, 62, redM.r[2]);
  }, bob);
  // 頭
  stat(() => {
    head(84, 42, skin, { neck: false, eyeC: pack(38, 54, 78) });
    // うなじの髪
    ell(74, 47, 4.5, 6, hairM);
    // 革帽
    ell(83, 30, 12.5, 9.5, capM);
    poly([[70, 33], [96, 33.5], [97, 37.5], [71, 39]], mat("#563520", { tex: tx.noise(0.4, 0.08) }), { g: [0.85, 0.5] });
    line(72, 33, 96, 33, capM.r[5]);
    // 耳当て
    poly([[69, 34], [77, 36], [76, 52], [70, 53], [67, 44]], capM);
    // ゴーグルのバンド
    rectM(71, 27, 26, 3, strapM, { rim: 0.1 });
    // ゴーグル
    ell(80, 28, 5.2, 5, brass, { rim: 0.25 }); ell(80, 28, 3.4, 3.4, glass, { rim: 0.2 });
    ell(91, 28.5, 4.6, 4.6, brass, { rim: 0.25 }); ell(91, 28.5, 3, 3, glass, { rim: 0.2 });
    rect(84, 27, 3, 2, brass.r[3]);
    px(79, 26, pack(255, 255, 255)); px(90, 27, pack(255, 255, 255));
    // 縫い目
    for (let i = 0; i < 7; i++) px(75 + i * 3, 21 + Math.round(Math.abs(i - 3) * 0.7), capM.r[5]);
  }, bob);
  // 瞬き
  dyn(f => { if (blinkAt(f, 31)) eyeBlink(84, 42 + bob(f)[1], skin); });
  // 手前の腕と羅針盤
  stat(() => {
    tube(90, 64, 94, 80, 5.4, 4.8, coatM);
    tube(94, 80, 106, 84, 4.8, 3.9, coatM);
    tube(103, 83, 108, 85, 4.8, 4.6, strapM);
    ell(110, 82, 3.6, 3.6, skin);
    // 羅針盤
    ell(110, 72, 10, 10, brass, { rim: 0.3 });
    ell(110, 72, 7.6, 7.6, mat("#bfe3ef", { n: 6, dith: 0.06 }), { rim: 0.3 });
    ell(110, 72, 6, 6, mat("#e9f6fb", { n: 5, dith: 0.04 }), { rim: 0 });
    px(110, 66, brass.r[2]); px(110, 78, brass.r[2]); px(104, 72, brass.r[2]); px(116, 72, brass.r[2]);
    ell(110, 63.5, 1.6, 1.6, brass);
    ell(112, 81, 3, 3, skin);
  }, bob);
  dyn(f => {
    const oy = bob(f)[1], a = PH(f) * 2 + 0.6;
    const cx = 110, cy = 72 + oy;
    const x1 = cx + 5 * Math.cos(a), y1 = cy + 5 * Math.sin(a);
    line(cx, cy, x1, y1, hex("#d6283a"));
    line(cx, cy, cx - 4 * Math.cos(a), cy - 4 * Math.sin(a), hex("#3a4666"));
    px(cx, cy, hex("#f5d36a"));
    px(103, 66 + oy, pack(255, 255, 255)); px(104, 65 + oy, pack(255, 255, 255));
  });
  post(f => {
    if (f % 24 < 3) { const oy = bob(f)[1]; glow(77, 24 + oy, 2, pack(255, 252, 230)); }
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
return skycaptain_hi;
}
]);
