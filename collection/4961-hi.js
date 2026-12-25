window.pixelBatch("4961-hi",[
function(){
const liebig_condenser_hi = (() => {
  // リービッヒ冷却器　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const ORG = ["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffc56a"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const SKY = ["#4a7fa8","#6fa9cc","#96cce6","#bee6f6","#e8faff"];
  const GLASS = ["#7aaccc","#98cae4","#bee6f6","#d8f2fc","#f4fdff"];
  const WTR = ["#2c5c9c", "#3670cc", "#4f9eea", "#6cbcf0", "#bee6f6"];
  const glass = M(GLASS, null);
  const liquid = M(ORG, "soft");

  const rig = bake(() => {
    part(() => {
      rect(29, 29, 3, 31, M(GRY, "metal"));
      line(29, 29, 29, 59, "#d5d9e4");
      rect(21, 60, 20, 3, M(DRK, "metal"));
      line(22, 59.8, 39, 59.8, "#857a92");
    });
    part(() => {
      rect(6, 58, 16, 4, M(GRY, "metal"));
      rect(11, 52, 6, 6, M(GRY, "metal"));
      rect(9, 51, 10, 2, M(GRY, "metal"));
      ell(19.4, 60, 1.3, 1.3, M(ORG, "metal", true));
      line(12.6, 53, 12.6, 57, "#d5d9e4");
    });
  });
  const flask = bake(() => {
    part(() => {
      rect(11, 16, 6, 16, glass, 1);
      ell(14, 36, 10.5, 10.5, M(GLASS, null));
    });
    clip(() => {
      scan(5, 35, 23, 45, (x, y, i, j) => {
        const nx = (x - 14) / 9.2, ny = (y - 36) / 9.2, d = nx * nx + ny * ny;
        if (d > 1 || y < 35) return;
        set(i, j, shade(liquid, -0.45 * nx - 0.4 * ny + 0.7 * Math.sqrt(1 - d) + 0.06, i, j));
      });
      line(5.6, 35, 22.4, 35, "#ffc56a");
      line(5.8, 35.5, 22.2, 35.5, "#ffc56a");
      curve(8.4, 29, 4.6, 34, 6.4, 40, "#ffffff");
      curve(9.6, 29.6, 6.4, 33, 7, 37, "#ffffff");
      line(12, 17, 12, 27, "#ffffff");
      curve(10, 44.6, 15, 47, 20.6, 43, "#e8faff");
      for (let y = 18; y < 26; y += 2.5) line(14.6, y, 16.6, y, "#6fa9cc");
    });
    part(() => {
      rect(10, 12, 8, 5, M(WOOD, "pore"));
      line(10, 12, 17, 12, "#fbd994");
    });
  });
  const tubes = bake(() => {
    part(() => { seg(27, 25, 32, 15, 1.8, 1.8, M(SKY, null)); seg(43, 31, 39, 40, 1.8, 1.8, M(SKY, null)); ell(32, 15, 2.2, 1.4, M(GRY, "metal")); ell(39, 40, 2.2, 1.4, M(GRY, "metal")); });
    part(() => seg(14, 14, 22, 17, 2.6, 2.6, glass));
    part(() => {
      seg(22, 17, 49, 35, 6.4, 6.4, M(WTR, "soft"));
      seg(21, 17, 51, 36, 2.2, 2.2, "#e8faff");
      seg(23, 17.5, 50, 35.5, 0.85, 0.85, "#96cce6");
      line(25, 13.6, 46, 27.6, "#ffffff"); line(24, 13.8, 34, 20.4, "#ffffff");
      line(19, 22.6, 43, 38.4, "#2c5c9c");
      line(24, 13.6, 20, 23, "#e8faff"); line(25, 14.4, 21, 23.8, "#4a7fa8");
      line(50.6, 30.6, 46.6, 40, "#e8faff"); line(49.6, 30, 45.6, 39.2, "#4a7fa8");
      line(15, 13, 21, 15.2, "#ffffff");
    });
    part(() => { seg(49, 35, 54, 39, 2.4, 1.8, glass); line(49.4, 33.8, 54, 37.6, "#ffffff"); });
    part(() => {
      rect(51, 44, 8, 4, glass, 0.8);
      poly([[50.5, 46.5], [58.5, 46.5], [62.5, 53.5], [62.5, 61.5], [46.5, 61.5], [46.5, 53.5]], glass, 1.6);
      rect(50.4, 43.2, 9.2, 1.6, M(SKY, null));
    });
  });

  function scene(f, ph) {
    stamp(rig);
    const fl = [0, 1, 2, 1][Math.floor(f / 2) % 4];
    part(() => {
      poly([[10, 51], [10.6, 47.6], [12, 45 - fl], [14, 47.6], [16, 44 + fl], [17.4, 47.6], [18, 51]], M(["#27479c","#3670cc","#4f9eea","#6cbcf0","#9ad4ff"], null), 1);
      poly([[12, 51], [14, 46 - fl], [16, 51]], M(["#6cbcf0","#9ad4ff","#c8ecff","#e8faff","#ffffff"], null), 0.6);
    });
    stamp(flask);
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 16;
      const bx = 8 + (k * 7) % 13, by = 43.4 - t * 0.54;
      if (by > 36) { dot(bx, by, "#ffc56a"); px(bx - 0.45, by - 0.45, "#fff6a8"); }
    }
    for (let k = 0; k < 5; k++) {
      const y = 34 - ((f * 1 + k * 4.8) % 24);
      if (y > 17) {
        const x = 13.6 + Math.sin(y * 0.8 + k);
        dot(x, y, "#ffffff"); px(x + 0.45, y - 0.9, "#ffffff");
      }
    }
    stamp(tubes);
    // 冷却水の流れ
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 48 / 7) % 24) / 24;
      const x = 47 - 23 * t, y = 34 - 15.5 * t;
      line(x + 2, y - 3, x + 3.4, y - 2.1, "#ffffff");
      line(x - 3, y + 2, x - 1.4, y + 3, "#bee6f6");
    }
    for (const t0 of [0, 12]) {
      const t = ((f + t0) % 24) / 24;
      const x = 22.4 + 28 * t, y = 17.4 + 18.6 * t;
      ell(x, y, 1.2, 1, "#3670cc"); px(x - 0.5, y - 0.5, "#e8faff");
    }
    // 受け瓶
    const level = 55 - (f % 24 > 12 ? 0.6 : 0) - 0.3 * Math.sin(ph * 4);
    clip(() => {
      poly([[48, level], [61.6, level], [61.6, 60.6], [47.4, 60.6], [47.4, level]], M(["#3670cc","#4f9eea","#6cbcf0","#9ad4ff","#bee6f6"], "soft"), 1.4);
      line(48, level, 61.6, level, "#e8faff");
      line(48.6, 49.6, 48.6, 59, "#ffffff"); line(50, 49, 50, 51.6, "#ffffff");
      for (let y = 52; y < 61; y += 2.4) line(58, y, 60.6, y, "#e8faff");
    });
    const d = f % 12;
    const y = d < 5 ? 40 + d * 0.3 : 41.4 + (d - 5) * 2.1;
    ell(54, y + 0.3, 1.1, 1.4, "#4f9eea");
    px(54, y - 1.4, "#9ad4ff"); px(53.6, y, "#e8faff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return liebig_condenser_hi;
},
function(){
const eye_patch_medical_hi = (() => {
  // 医療用アイパッチ　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const FLESH = ["#a86448","#d08c68","#eeb28a","#fccca6","#ffe6cc"];
  const TAPE = ["#b8a684","#d8c8a8","#e8dcc0","#f4ecd8","#fffaec"];
  const flesh = M(FLESH, "paper"), tapeM = M(TAPE, "cloth"), gauze = M(WHT, "cloth");
  const sx = 53, sy = 49;

  function star(r, c, b) {
    const p = [];
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 - Math.PI / 2, rr = k % 2 ? r * 0.5 : r;
      p.push([sx + rr * Math.cos(a), sy + rr * Math.sin(a)]);
    }
    poly(p, c, b);
  }
  const seal = bake(() => {
    part(() => star(13.5, M(WHT, "paper"), 1.4));
    part(() => {
      star(10, M(YEL, "soft"), 1.6);
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2;
        line(sx, sy, sx + 8.4 * Math.cos(a), sy + 8.4 * Math.sin(a), k === 4 || k === 0 ? "#fff6a8" : "#ffe25a");
      }
      line(sx - 2.6, sy - 3.6, sx - 0.8, sy - 7, "#ffffff"); px(sx - 3, sy - 2.6, "#ffffff");
      for (const s of [-1, 1]) {
        rect(sx + s * 3 - 0.2, sy - 0.2, 1.2, 2.2, "#251728");
        px(sx + s * 3, sy - 0.2, "#ffffff");
        ell(sx + s * 4.6, sy + 2.8, 1.3, 0.8, "#ff9c32");
      }
      curve(sx - 1.8, sy + 2.6, sx, sy + 5.4, sx + 1.8, sy + 2.6, "#251728");
    });
  });

  function scene(f, ph) {
    const t = f % 48;
    const lift = t < 10 ? (10 - t) * 0.8 : t > 40 ? (t - 40) * 1.0 : 0;
    const sq = t >= 10 && t < 16 ? [3, 2, 1, -1, -1, 0][t - 10] : 0;
    const cx = 29, cy = 35;
    move(0, -lift, () => {
      function tape(x0, y0, x1, y1) {
        const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), nx = -dy / d * 3.4, ny = dx / d * 3.4;
        part(() => {
          poly([[cx + x0 + nx, cy + y0 + ny], [cx + x1 + nx, cy + y1 + ny], [cx + x1 - nx, cy + y1 - ny], [cx + x0 - nx, cy + y0 - ny]], tapeM, 1.2);
          line(cx + x0 - nx * 0.62, cy + y0 - ny * 0.62, cx + x1 - nx * 0.62, cy + y1 - ny * 0.62, "#d8c8a8");
          line(cx + x0 + nx * 0.62, cy + y0 + ny * 0.62, cx + x1 + nx * 0.62, cy + y1 + ny * 0.62, "#d8c8a8");
          for (let k = 0.08; k < 1; k += 0.11) {
            const x = cx + x0 + dx * k, y = cy + y0 + dy * k;
            px(x, y, "#b8a684"); px(x + 0.45, y + 0.45, "#ffffff");
          }
        });
      }
      tape(-22, -15, -8, -7); tape(22, -15, 8, -7); tape(-20, 17, -8, 9); tape(20, 17, 8, 9);
      part(() => {
        ell(cx, cy, 22 + sq, 17 - sq, flesh);
        clip(() => {
          curve(cx - 19, cy - 1, cx - 17, cy - 13, cx - 3, cy - 15, "#ffe6cc");
          curve(cx + 5, cy + 15, cx + 17, cy + 11, cx + 20, cy + 1, "#d08c68");
        });
        for (let a = 0; a < 40; a++) {
          const u = a * TAU / 40, v = (a + 0.55) * TAU / 40;
          line(cx + (18.5 + sq) * Math.cos(u), cy + (13.5 - sq) * Math.sin(u), cx + (18.5 + sq) * Math.cos(v), cy + (13.5 - sq) * Math.sin(v), "#a86448");
        }
      });
      part(() => {
        ell(cx, cy, 14 + sq, 10 - sq, gauze);
        clip(() => {
          for (let y = -8; y <= 8; y += 2.6) for (let x = -12; x <= 12; x += 2.6) {
            px(cx + x, cy + y, "#b9c0d4"); px(cx + x + 0.45, cy + y + 0.45, "#ffffff");
          }
          curve(cx - 11, cy - 2, cx - 9, cy - 7.4, cx - 1, cy - 8.2, "#ffffff");
          curve(cx - 10, cy - 1, cx - 8, cy - 6, cx - 2, cy - 7, "#ffffff");
        });
      });
    });
    stamp(seal);
    const tw = t >= 16 && t < 40 ? Math.sin((t - 16) / 24 * Math.PI * 3) : 0;
    if (tw > 0.2) sparkle(61, 37, 1 + tw * 3, "#f8c530", "#fff6a8");
    if (tw < -0.2) sparkle(43, 59, 1 - tw * 3, "#f8c530", "#fff6a8");
    if (t >= 10 && t < 16) {
      const d = t - 10;
      for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1], [-1, 0]]) {
        const x = cx + dx * (20 + d), y = cy + dy * (15 + d);
        line(x, y, x + dx * 3, y + dy * 3, "#d08c68");
        line(x + 0.45, y, x + dx * 3 + 0.45, y + dy * 3, "#eeb28a");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eye_patch_medical_hi;
},
function(){
const counting_fingers_hi = (() => {
  // 指折り数える手　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const HAND = ["#a45a48", "#cc7c60", "#eaa078", "#fac49a", "#ffe0c0"];
  const skin = M(HAND, "soft");
  const NAIL = M(["#e09088","#f0aca0","#ffc8bc","#ffd8cc","#fff0ea"], null);

  const cuff = bake(() => part(() => {
    rect(22, 57, 25, 8, M(BLU, "twill"), 1.4);
    rect(22, 57, 25, 2, M(WHT, "cloth"));
    for (let x = 24; x < 46; x += 2.2) line(x, 60, x, 63.6, "#27479c");
    line(22, 59.6, 46, 59.6, "#9ad4ff", 3);
    ell(42, 62, 1.6, 1.6, M(WHT, "metal", true));
    px(42, 62, "#8e93ad");
  }));

  function scene(f, ph) {
    const step = Math.floor(f / 4.8);
    function bend(i) {
      const s = f / 4.8;
      return clamp(s - i, 0, 1) - clamp(s - 5 - i, 0, 1);
    }
    part(() => seg(34, 49, 34, 58, 10, 9.5, skin));
    stamp(cuff);
    part(() => {
      poly([[19, 35], [50, 35], [50, 46], [44, 55], [25, 55], [19, 47]], skin, 2);
      ell(34, 44, 15, 12, skin);
    });
    curve(23, 42, 27, 43, 34, 47, HAND[1]);
    curve(26, 40, 34, 39, 43, 41, HAND[1]);
    curve(30, 53, 31, 49, 37, 45.6, HAND[1]);
    curve(23, 43, 27, 44, 33.6, 47.8, HAND[4]);
    const tips = [];
    const F = [[23.5, 37, 17, 11], [31.5, 36, 31, 6], [39.5, 36, 42, 8], [47, 38, 53, 16]];
    F.forEach(([bx, by, tx, ty], j) => {
      const b = bend(j + 1);
      const w = j === 3 ? 3.2 : 3.9;
      const ex = bx + (tx - bx) * (1 - b * 0.9), ey = by + (ty - by) * (1 - b) + 7 * b;
      part(() => {
        if (b < 0.5) {
          seg(bx, by, ex, ey, w + 0.2, w - 0.3, skin);
          const dx = ex - bx, dy = ey - by, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
          for (const k of [0.34, 0.66]) {
            const mx = bx + dx * k, my = by + dy * k;
            curve(mx - nx * 2.2, my - ny * 2.2, mx + dx / d * 0.9, my + dy / d * 0.9, mx + nx * 2.2, my + ny * 2.2, HAND[1]);
            line(mx - nx * 1.6, my - ny * 1.6 - 0.6, mx + nx * 1.6, my + ny * 1.6 - 0.6, HAND[4]);
          }
          ell(ex, ey + 0.6, 1.8, 2.4, NAIL);
          px(ex - 0.8, ey - 0.6, "#ffffff"); px(ex - 0.8, ey - 0.1, "#ffffff");
        } else {
          ell(bx, 37, w + 0.5, 4.5 + (1 - b) * 4, skin);
          ell(bx, 41, w - 0.2, 3.4, skin);
          curve(bx - 2.4, 38.6, bx, 40, bx + 2.4, 38.6, HAND[1]);
          curve(bx - 1.8, 35, bx - 0.4, 33.8, bx + 1.2, 34.4, HAND[4]);
        }
      });
      tips[j + 1] = [ex, ey - 4];
      if (b >= 0.5) tips[j + 1] = [bx, 33];
    });
    const b0 = bend(0);
    const ex = 9 + 23 * b0, ey = 31 + 13 * b0;
    part(() => {
      seg(22, 49, 18 + 6 * b0, 43 + 3 * b0, 5.6, 4.6, skin);
      seg(18 + 6 * b0, 43 + 3 * b0, ex, ey, 4.4, 3.5, skin);
      const kx = 18 + 6 * b0, ky = 43 + 3 * b0;
      curve(kx - 2.4, ky + 0.6, kx, ky - 1, kx + 2.4, ky - 1.6, HAND[1]);
      ell(ex, ey, 1.9, 2.1, NAIL);
      px(ex - 0.8, ey - 1, "#ffffff");
    });
    tips[0] = b0 < 0.5 ? [ex - 1, ey - 6] : [ex, ey - 1];
    for (let i = 0; i < 5; i++) {
      if (bend(i) < 0.6) continue;
      const fresh = step === i + 1;
      const [x, y] = tips[i];
      sparkle(x, y, fresh ? 3 : (f + i * 3) % 12 < 6 ? 2 : 1, "#f8c530", "#fff6a8");
    }
    if (f >= 26 && f < 34) { sparkle(8, 14, f < 29 ? 2 : 1, "#f8c530", "#ffffff"); sparkle(61, 27, f > 29 ? 2 : 1, "#f8c530", "#ffffff"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return counting_fingers_hi;
},
function(){
const rodeo_machine_hi = (() => {
  // ロデオマシン　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const RED = ["#6e0f1e","#a3162a","#d02432","#ec3d3c","#ff7a64"];
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];
  const hide = M(BRN, "fur"), patch = M(CRM, "fur"), horn = M(CRM, "soft", true);

  const matt = bake(() => part(() => {
    ell(34, 58, 30, 7, M(BLU, "cloth"));
    rect(4, 58, 61, 3, M(["#141a44","#1c2766","#27479c","#2d5cb0","#3670cc"], "cloth"), 0.8);
    ell(34, 56, 27, 5, M(["#3670cc","#4f9eea","#6cb4f4","#8cccff","#b4e0ff"], "cloth"));
    for (const x of [15, 24, 44, 53]) curve(x, 52.4, x + (x - 34) * 0.08, 56, x + (x - 34) * 0.15, 60, "#2d5cb0");
    curve(10, 55, 20, 51.4, 34, 51.2, "#b4e0ff");
    curve(6, 58, 34, 64, 62, 58, "#9ad4ff", 2);
  }));
  const cow = bake(() => {
    part(() => {
      seg(22, 32, 45, 32, 11.5, 10.5, hide);
      ell(23, 30, 9, 9, hide);
      curve(16, 26, 24, 19, 42, 22.4, "#d2964e");
      curve(14, 34, 17, 40, 26, 42, "#60301f");
    });
    ell(27, 37, 5, 3.6, patch);
    ell(31, 38.4, 2.4, 2, patch);
    ell(21, 29, 3, 2.6, patch);
    part(() => { seg(53, 27, 57, 21, 2.2, 1.6, M(["#8a6c50","#b08c68","#d6b890","#ecd9b4","#faf0d4"], "soft")); seg(57, 21, 55, 15, 1.6, 0.5, M(["#8a6c50","#b08c68","#d6b890","#ecd9b4","#faf0d4"], "soft")); });
    part(() => {
      poly([[44, 27], [52, 23], [60, 27], [63, 37], [61, 43], [54, 43], [47, 37]], hide, 2.6);
      ell(59, 40, 5.6, 4.6, M(TAN, "pore"));
      curve(50, 26, 53, 24.6, 58, 27, "#d2964e");
      for (let k = 0; k < 3; k++) line(51 + k * 1.6, 23.8 + k * 0.4, 50.4 + k * 2, 27 + k * 0.3, "#60301f");
    });
    part(() => {
      seg(47, 27, 43, 20, 2.4, 1.8, horn); seg(43, 20, 46, 13, 1.8, 0.5, horn);
      for (const [x, y] of [[45.4, 24.6], [44, 22.2], [43.2, 19.4]]) curve(x - 1.6, y + 0.6, x, y - 0.4, x + 1.6, y - 1.4, "#b08c68");
    });
    part(() => {
      poly([[46, 28], [40, 29], [37, 34], [43, 35], [48, 32]], hide, 1.4);
      ell(42, 32, 2.8, 1.5, M(PNK, "soft"));
    });
    for (const x of [53, 61]) {
      ell(x, 31.5, 1.7, 2.1, "#251728");
      dot(x - 0.3, 30.8, "#ffffff"); px(x + 0.6, 32.4, "#857a92");
    }
    for (const x of [57.4, 61.8]) ell(x + 0.4, 40.6, 1, 1.2, "#3e1f1c");
    tube([[49.6, 28.2], [52, 27.6], [55.4, 29]], 0.7, 0.5, "#3e1f1c");
    curve(56, 43, 59, 44.2, 62, 42.4, "#60301f");
    part(() => {
      poly([[24, 19], [29, 22], [38, 22], [42, 18], [44, 27], [40, 33], [27, 33], [23, 26]], M(RED, "pore"), 2);
      curve(26, 22.6, 27, 28, 29, 31, "#ff7a64", 2); curve(41, 21.6, 40.6, 27, 38.6, 31, "#ff7a64", 2);
      line(29, 31.4, 38.6, 31.4, "#ff7a64", 2);
      seg(26, 31, 40, 31, 0.8, 0.8, M(GLD, "metal"));
      seg(30, 33, 30, 42, 1, 1, M(DRK, "soft"));
      rect(28.6, 40.6, 3.6, 3, M(GLD, "metal"), 0.8);
      px(30, 42, "#7a4c10");
    });
    part(() => {
      seg(39, 20, 40, 14, 1.2, 1.2, M(WOOD, "woodv"));
      seg(37, 14, 43, 13, 1.6, 1.6, M(WOOD, "wood"));
    });
  });

  function scene(f, ph) {
    const a = 0.3 * Math.sin(ph * 2), lift = 2 * Math.cos(ph * 4);
    const c = Math.cos(a), s = Math.sin(a);
    const R = (x, y) => [34 + (x - 34) * c - (y - 33) * s, 33 + (x - 34) * s + (y - 33) * c + lift];
    stamp(matt);
    part(() => ell(34, 55, 9, 3, M(DRK, "metal")));
    part(() => {
      const p = R(34, 40);
      seg(34, 54, p[0], p[1], 4.5, 4, M(GRY, "metal"));
      for (let k = 0.2; k < 0.85; k += 0.16) {
        const x = 34 + (p[0] - 34) * k, y = 54 + (p[1] - 54) * k;
        curve(x - 4, y - 0.4, x, y + 1.4, x + 4, y - 0.4, "#3f4155");
        curve(x - 4, y - 1, x, y + 0.8, x + 4, y - 1, "#d5d9e4");
      }
    });
    const tw = 4 * Math.sin(ph * 4);
    part(() => {
      const p = R(15, 27), q = R(8, 29 + tw / 2), r = R(7, 38 + tw), t = R(7, 40 + tw);
      seg(p[0], p[1], q[0], q[1], 1.4, 1.2, hide); seg(q[0], q[1], r[0], r[1], 1.2, 1, hide);
      ell(t[0], t[1], 2.8, 3.6, M(DRK, "fur"));
    });
    spin(cow, a, 34, 33, lift);
    if (Math.abs(a) > 0.2) {
      const d = a > 0 ? 1 : -1;
      const x = a > 0 ? 8 : 61, y = a > 0 ? 14 : 45;
      curve(x - d * 2, y, x - d * 2.4, y - 3.4, x + d, y - 6, "#80859a");
      curve(x + d * 2, y - 3, x + d * 1.8, y - 6, x + d * 4.4, y - 8.4, "#80859a");
      curve(x - d * 1.4, y, x - d * 1.8, y - 3, x + d * 1.4, y - 5.6, "#a9aebf");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rodeo_machine_hi;
},
function(){
const bottle_warmer_hi = (() => {
  // 哺乳瓶ウォーマー　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const BODY = ["#b89444", "#d8b85c", "#f2d97c", "#fdeea4", "#fffbd8"];
  const TEAT = ["#a8690f","#cf8d1e","#eaa838","#f8c868","#ffe2a0"];
  const bodyM = M(BODY, "soft"), bodyS = M(BODY, "paper", true);

  function milk() {
    rect(24, 25, 19, 17, M(["#c4a880","#d6b890","#ecd9b4","#faf0d4","#fffdf0"], "soft"), 0);
    scan(24, 25, 42, 42, (x, y, i, j) => {
      if (x < 23.5 || x >= 42.5 || y < 24.5) return;
      set(i, j, col(x < 27 ? "#fffdf0" : x > 39 ? "#d6b890" : "#faf0d4"));
    });
    line(23.6, 25, 42.4, 25, "#ffffff");
    for (let y = 22.5; y < 36; y += 1.5) {
      const major = Math.round(y / 1.5) % 2 === 0;
      line(major ? 37 : 39, y, 42, y, "#3670cc");
    }
    line(25.6, 20, 25.6, 35, "#ffffff"); line(26.4, 20, 26.4, 33, "#ffffff"); line(28, 22, 28, 24, "#ffffff");
  }
  const bottle = bake(() => {
    part(() => {
      ell(33, 9, 4.6, 6, M(TEAT, "soft", true));
      curve(30, 8, 30.6, 4.4, 33, 3.8, "#ffe2a0");
    });
    part(() => {
      cyl(25, 13, 17, 6, M(PNK, null, true));
      for (let x = 27; x < 41; x += 1.9) { line(x, 14, x, 18, "#d86488"); line(x + 0.45, 14, x + 0.45, 18, "#ffb4c0"); }
      line(25, 13, 41, 13, "#ffe0e2");
    });
    part(() => {
      cyl(23, 18, 21, 24, M(["#8ab4d0","#a8d0e6","#c8e6f4","#e8f8ff","#ffffff"], null, true));
      clip(milk);
    });
  });
  const warmer = bake(() => {
    part(() => {
      cyl(14, 34, 39, 25, bodyS);
      ell(33, 58, 19.4, 4, bodyM);
      rect(15, 53, 37, 2, M(["#a08034","#b89444","#d8b85c","#e8cc70","#f8e490"], "metal"), 0.6);
      line(15, 52.4, 51, 52.4, "#fffbd8");
    });
    part(() => {
      ell(33, 34, 20, 5, bodyM);
      ell(33, 34, 15.4, 3.6, "#d8b85c");
      ell(33, 34.3, 15, 3.2, "#b89444");
    });
  });
  const frontGlass = bake(() => {
    part(() => {
      rect(23, 26, 21, 9, M(["#8ab4d0","#a8d0e6","#c8e6f4","#e8f8ff","#ffffff"], null), 0);
      clip(() => {
        rect(24, 26, 19, 9, "#faf0d4");
        rect(24, 26, 3, 9, "#fffdf0"); rect(40, 26, 3, 9, "#d6b890");
        for (let y = 27; y < 35; y += 1.5) line(Math.round(y / 1.5) % 2 === 0 ? 37 : 39, y, 42, y, "#3670cc");
        line(25.6, 26, 25.6, 33, "#ffffff"); line(26.4, 26, 26.4, 33, "#ffffff");
      });
    });
    for (let x = 14; x <= 52; x += 0.45) {
      const y = 34 + 5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 33) / 20, 2)));
      px(x, y, "#fffbd8"); px(x, y + 0.45, "#fffbd8"); px(x, y + 0.9, "#d8b85c"); px(x, y + 1.35, "#d8b85c");
    }
  });
  const lamps = [["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffd88a"], ["#1f6b38","#2f9444","#58bb4c","#a4e270","#e4ffc0"]].map(c => bake(() => {
    part(() => {
      ell(33, 48, 6, 6, M(GRY, "metal"));
      ell(33, 48, 4.2, 4.2, "#3f4155");
      ell(33, 48, 3.8, 3.8, M(c, null));
      curve(30.6, 47.6, 31, 45.6, 33, 45.4, "#ffffff");
      px(31.4, 46.8, "#ffffff");
    });
  }));
  const feet = bake(() => {
    part(() => { rect(10, 45, 5, 8, M(BODY, "soft"), 1.4); rect(52, 45, 5, 8, M(["#a08034","#b89444","#d8b85c","#f2d97c","#fdeea4"], "soft"), 1.4); });
    part(() => { rect(18, 61, 7, 3, M(DRK, "soft"), 1); rect(42, 61, 7, 3, M(DRK, "soft"), 1); });
  });

  function scene(f, ph) {
    const ready = f >= 24;
    const jig = Math.sin(ph * 2) * 0.6;
    stamp(bottle, jig, 0);
    stamp(warmer);
    stamp(frontGlass, jig, 0);
    stamp(lamps[ready ? 1 : 0]);
    const lamp = ready ? ["#58bb4c", "#a4e270"] : ["#ee7a22", "#ff9c32"];
    if ((f % 24) % 12 < 6) for (const [dx, dy] of [[-9, 0], [9, 0], [-7, -5], [7, -5], [-7, 5], [7, 5]]) line(33 + dx * 0.88, 48 + dy * 0.88, 33 + dx * 1.2, 48 + dy * 1.2, lamp[0]);
    stamp(feet);
    // 湯気
    for (const [sx, p] of [[15, 0], [20, 9], [47, 4], [53, 13]]) {
      const t = (f + p) % 16;
      const y = 29 - t;
      for (let k = 0; k < 16; k++) {
        const yy = y - k * 0.45;
        if (yy < 5) continue;
        const x = sx + 2 * Math.sin(yy * 0.5 + p);
        px(x, yy, "#96cce6"); px(x + 0.45, yy, "#96cce6");
        if (k > 2 && k < 12) { px(x + 0.9, yy, "#bee6f6"); px(x + 1.35, yy, "#bee6f6"); }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bottle_warmer_hi;
},
function(){
const ayran_hi = (() => {
  // 塩味ヨーグルト飲料アイラン　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const COP = ["#5e2418", "#92411f", "#c4662c", "#e89048", "#ffc488"];
  const FOAM = ["#b4bcd2", "#d4dbea", "#eef2f8", "#ffffff", "#ffffff"];
  const LEAF = ["#0f4a40", "#1a6e52", "#2a9664", "#4cbc78", "#98e4a4"];
  const cop = M(COP, "metal"), foam = M(FOAM, "soft");
  const dents = [];
  for (let j = 0; j < 3; j++) for (let x = 17 + (j % 2) * 3; x < 47; x += 6) dents.push([x, 37 + j * 4]);

  const mug = bake(() => {
    part(() => {
      bez(46, 30, 63, 29, 58, 43, 3, 3, cop); bez(58, 43, 54, 52, 44, 50, 3, 2.6, cop);
      curve(48, 28.6, 61, 29, 58.4, 40, "#ffc488");
    });
    part(() => {
      cyl(14, 25, 35, 27, M(COP, "metal", true));
      ell(31, 51, 17.3, 6, cop);
    });
    part(() => { cyl(22, 56, 19, 4, cop); ell(31, 60, 13, 3, cop); line(20, 60.6, 42, 60.6, "#ffc488", 3); });
    // 打ち出し模様
    for (const y of [32, 49]) { line(14, y, 48, y, "#ffc488"); line(14, y + 0.45, 48, y + 0.45, "#e89048"); line(14, y + 1, 48, y + 1, "#5e2418"); }
    for (let x = 16; x < 48; x += 3) { px(x, 34.4, "#ffc488"); px(x + 0.45, 34.9, "#5e2418"); px(x, 52.4, "#ffc488"); px(x + 0.45, 52.9, "#5e2418"); }
    for (const [x, y] of dents) {
      ell(x, y, 2, 2, M(COP, null));
      curve(x - 2, y + 0.4, x, y + 2.8, x + 2, y + 0.4, "#5e2418");
      px(x - 0.8, y - 0.8, "#ffc488");
    }
    part(() => { ell(31, 25, 19, 4.5, cop); line(15, 26.6, 24, 28.8, "#ffc488"); });
  });

  function scene(f, ph) {
    stamp(mug);
    for (const [x, y] of dents) {
      if (Math.abs(x - 14 - ((f * 1.2) % 48)) >= 4) continue;
      ell(x - 0.3, y - 0.3, 1.2, 1.2, "#fff4d8");
      px(x - 0.6, y - 0.8, "#ffffff");
    }
    const s = Math.sin(ph * 2);
    part(() => {
      ell(31, 23, 16.5, 4.5, foam);
      ell(22, 19 - s, 8, 7, foam);
      ell(33, 15 + s, 10, 8.5, foam);
      ell(42, 20 - s * 0.5, 7, 6, foam);
      ell(16, 23, 5, 3.5, foam);
      for (let k = 0; k < 34; k++) {
        const x = 17 + h2(k, 3) * 29, y = 11 + h2(5, k) * 14, r = 0.5 + h2(k, k) * 0.8;
        clip(() => {
          curve(x - r, y, x, y + r * 1.4, x + r, y, "#b4bcd2");
          px(x - r * 0.4, y - r * 0.5, "#ffffff");
        });
      }
    });
    part(() => {
      const d = 3 + 3 * Math.sin(ph);
      seg(17, 24, 16, 34 + d, 3.2, 2.6, foam);
      ell(16, 34 + d, 3.2, 3.6, foam);
      seg(40, 26, 40, 33 - d / 2, 2.4, 2, foam);
      line(14.6, 26, 14, 33 + d, "#ffffff");
    });
    for (const [x, y, p] of [[20, 20, 0], [28, 15, 9], [38, 13, 17], [44, 20, 25], [31, 22, 33], [24, 24, 41]]) {
      const t = (f + p) % 24;
      if (t < 9) {
        const r = 1 + t / 5;
        ell(x, y, r + 0.3, r + 0.3, "#b4bcd2");
        ell(x, y, r - 0.4, r - 0.4, "#eef2f8");
        ell(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, "#ffffff");
      } else if (t < 12) {
        dot(x - 3, y - 2, "#d4dbea"); dot(x + 3, y - 2, "#d4dbea"); dot(x, y - 4, "#d4dbea");
      }
    }
    // 青い葉
    const w = Math.sin(ph);
    for (const [x0, y0, x1, y1] of [[40, 13, 53 + w, 6], [41, 14, 55, 17 + w], [39, 12, 41 + w, 4]]) part(() => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = (x1 - x0) * 0.32, dy = (y1 - y0) * 0.32;
      poly([[x0, y0], [x0 + (x1 - x0) * 0.2 + dy * 0.8, y0 + (y1 - y0) * 0.2 - dx * 0.8], [mx + dy, my - dx], [x1, y1], [mx - dy, my + dx], [x0 + (x1 - x0) * 0.2 - dy * 0.8, y0 + (y1 - y0) * 0.2 + dx * 0.8]], M(LEAF, "leaf"), 1.4);
      line(x0, y0, mx + dx, my + dy, "#98e4a4");
      for (const k of [0.3, 0.52]) {
        const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
        line(bx, by, bx + (x1 - x0) * 0.16 + dy * 0.6, by + (y1 - y0) * 0.16 - dx * 0.6, "#4cbc78");
        line(bx, by, bx + (x1 - x0) * 0.16 - dy * 0.6, by + (y1 - y0) * 0.16 + dx * 0.6, "#4cbc78");
      }
    });
    const d = f % 24;
    ell(47, 36.6 + d * 0.8, 1, 1.4, "#96cce6"); px(46.8, 36 + d * 0.8, "#e8faff"); px(47, 34.8 + d * 0.8, "#e8faff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ayran_hi;
},
function(){
const shell_necklace_hi = (() => {
  // 貝殻の首飾り　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];
  const PINK = ["#b85a78", "#e2849c", "#f8acb8", "#ffced2", "#fff0ee"];
  const WHITE = ["#b09a90", "#d8c6b8", "#f0e4d6", "#fcf6ea", "#ffffff"];
  const beads = M(BLU, null, true);

  function fan(x, y, r, tilt, list) {
    part(() => {
      const p = [[x - 2.4, y - 3.4]];
      p.push([x + 2.4, y - 3.4]);
      for (let k = 0; k <= 12; k++) {
        const a = Math.PI * (0.1 + 0.8 * k / 12) + tilt, rr = r + (k % 2 ? 0.2 : 1.3);
        p.push([x + rr * Math.cos(a) * 1.15, y - 2 + rr * Math.sin(a)]);
      }
      poly(p, M(list, "soft"), 1.6);
      for (let k = -3; k <= 3; k++) {
        const a = Math.PI / 2 + tilt + k * 0.34;
        const ex = x + (r - 0.4) * Math.cos(a) * 1.1, ey = y - 2 + (r - 0.4) * Math.sin(a);
        line(x + k * 0.3, y - 2, ex, ey, list[1]);
        line(x + k * 0.3 - 0.6, y - 2, ex - 0.6, ey - 0.4, list[4]);
      }
      clip(() => {
        for (const q of [0.55, 0.8]) {
          let px0 = 0, py0 = 0;
          for (let k = 0; k <= 8; k++) {
            const a = Math.PI * (0.14 + 0.72 * k / 8) + tilt;
            const qx = x + r * q * Math.cos(a) * 1.15, qy = y - 2 + r * q * Math.sin(a);
            if (k) line(px0, py0, qx, qy, list[1], 2);
            px0 = qx; py0 = qy;
          }
        }
      });
      ell(x, y - 2.2, 3, 2, M(list, null));
      px(x - 1.2, y - 3, "#ffffff");
    });
  }

  function scene(f, ph) {
    const sway = Math.sin(ph * 2);
    const P = t => {
      const a = Math.PI * (1 - t);
      return [34 + 25 * Math.cos(a) + sway * 1.5 * Math.sin(t * Math.PI), 13 + 40 * Math.pow(Math.sin(a), 0.85)];
    };
    const pts = [];
    for (let k = 0; k <= 40; k++) pts.push(P(k / 40));
    part(() => {
      tube(pts, 0.7, 0.7, M(TAN, null));
      for (let k = 0; k < 40; k += 1) line(pts[k][0] - 0.3, pts[k][1] - 0.3, pts[k][0] + 0.4, pts[k][1] + 0.4, "#a87a50");
    });
    part(() => {
      ell(9, 11, 3.2, 3.2, M(GLD, "metal", true)); ell(59, 11, 3.2, 3.2, M(GLD, "metal", true));
    });
    for (const x of [9, 59]) { ell(x, 11, 1.2, 1.2, "#251728"); px(x - 1.6, 9.6, "#ffffff"); }
    for (const t of [0.07, 0.19, 0.31, 0.43, 0.57, 0.69, 0.81, 0.93]) {
      const [x, y] = P(t);
      part(() => {
        ell(x, y, 3.3, 3.3, beads);
        curve(x - 0.6, y + 2.2, x + 1.6, y + 2, x + 2.4, y - 0.2, "#4f9eea");
        dot(x - 0.8, y - 0.8, "#ffffff");
      });
    }
    const list = [[0.13, 6, WHITE], [0.25, 7.5, PINK], [0.37, 8, WHITE], [0.63, 8, WHITE], [0.75, 7.5, PINK], [0.87, 6, WHITE], [0.5, 10, PINK]];
    list.forEach(([t, r, c], i) => {
      const [x, y] = P(t);
      const clack = Math.sin(ph * 4 + (i % 2 ? Math.PI : 0)) * 0.16 + (0.5 - t) * 0.9;
      fan(x, y + 2, r, clack, c);
    });
    if (f % 12 < 3) {
      const [x, y] = P(f % 24 < 12 ? 0.31 : 0.69);
      for (const [dx, dy] of [[-1, 1], [0, 1], [1, 1]]) line(x + dx * 6, y + dy * 6, x + dx * 9, y + dy * 9, "#f8c530");
    }
    const i = Math.floor(f / 6) % 7;
    const [gx, gy] = P([0.13, 0.25, 0.37, 0.5, 0.63, 0.75, 0.87][i]);
    sparkle(gx - 2, gy + 3, [1, 2, 3, 3, 2, 1][f % 6], "#f8c530", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shell_necklace_hi;
},
function(){
const roll_paper_dispenser_hi = (() => {
  // ロール模造紙と紙切り台　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const PAPER = ["#a8aec4", "#cbd1e0", "#e6eaf4", "#f8f9fd", "#ffffff"];
  const paper = M(PAPER, "paper");

  const roll = bake(() => {
    part(() => { poly([[5, 16], [13, 14], [16, 52], [4, 52]], M(WOOD, "woodv"), 1.8); });
    part(() => { poly([[50, 14], [58, 16], [59, 52], [47, 52]], M(WOOD, "woodv"), 1.8); });
    part(() => {
      scan(11.5, 10.5, 51.5, 30.5, (x, y, i, j) => {
        if (x < 11.5 || x >= 51.5 || y < 10.5 || y >= 30.5) return;
        const u = (y - 10.5) / 20 * 2 - 1;
        set(i, j, shade(paper, 0.5 - 0.34 * u + 0.34 * Math.sqrt(1 - u * u * 0.94), i, j));
      });
      ell(52, 20.5, 5, 10, paper);
      line(12, 24.6, 47, 24.6, "#cbd1e0", 5);
      line(12, 27.6, 47, 27.6, "#a8aec4", 3);
      curve(18, 11.4, 16.4, 20, 18, 29.4, "#e6eaf4");
    });
    for (const [rx, c] of [[3.6, "#cbd1e0"], [3, "#f8f9fd"], [2.4, "#cbd1e0"], [1.9, "#f8f9fd"], [1.3, "#874a27"], [0.6, "#3e1f1c"]]) ell(52, 20.5, rx, rx * 2.15, c);
    part(() => { ell(10, 20, 3.4, 3.4, M(GRY, "metal", true)); ell(59, 20, 3.4, 3.4, M(GRY, "metal", true)); });
    for (const x of [10, 59]) { line(x - 1.6, 21.6, x + 1.6, 18.4, "#3f4155"); }
    for (const [x, y] of [[10, 46], [53, 46]]) { ell(x, y, 1.2, 1.2, M(GRY, "metal", true)); px(x, y, "#3f4155"); }
  });
  const base = bake(() => part(() => {
    rect(4, 52, 57, 5, M(WOOD, "wood"));
    rect(4, 57, 57, 6, M(["#5e3218","#7a4420","#a9672e","#cf8f44","#e8b466"], "wood"));
    line(4, 56.6, 60, 56.6, "#fbd994");
    line(6, 59, 58, 59, "#7a4420"); line(6, 61.4, 58, 61.4, "#cf8f44");
    for (let x = 9; x < 56; x += 13) { rect(x, 54, 7, 1, "#cf8f44"); line(x, 54.8, x + 6, 54.8, "#fbd994"); }
  }));
  const blade = bake(() => {
    part(() => {
      rect(9, 32, 47, 5, M(WOOD, "wood"));
      line(9, 31.8, 55, 31.8, "#fbd994");
    });
    part(() => {
      rect(12, 37, 41, 3, M(GRY, "metal"), 0.8);
      line(12, 36.8, 52, 36.8, "#d5d9e4");
      for (let x = 13; x < 52; x += 3) {
        poly([[x, 39], [x + 3, 39], [x + 1.5, 43]], M(GRY, "metal"), 0.7);
        line(x + 0.3, 39.3, x + 1.4, 42.2, "#d5d9e4");
      }
      for (const x of [16, 32, 48]) { ell(x, 38, 0.9, 0.9, "#d5d9e4"); px(x, 38, "#3f4155"); }
    });
  });

  function scene(f, ph) {
    stamp(roll);
    const a = f * TAU / 24;
    ell(52 + 3 * Math.cos(a), 20.5 + 6.4 * Math.sin(a), 0.8, 0.8, "#80859a");
    stamp(base);
    const len = f < 30 ? 2 + f / 30 * 22 : 2;
    part(() => {
      rect(15, 29, 34, 6 + len, M(["#a8aec4","#cbd1e0","#e6eaf4","#f8f9fd","#ffffff"], "paper"), 1);
      line(15.4, 29, 15.4, 33.6 + len, "#ffffff");
      line(47.4, 29, 47.4, 33.6 + len, "#cbd1e0"); line(48, 29, 48, 33.6 + len, "#a8aec4");
      for (let y = 37.6 - (len % 9) + 9; y < 34 + len; y += 9) line(17, y, 46, y, "#e6eaf4");
    });
    stamp(blade);
    if (f >= 30) {
      const t = f - 30, y = 42 + Math.min(t * 1.1, 7), dx = -Math.min(t, 6), tilt = Math.min(t * 0.5, 4);
      part(() => {
        const p = [[15 + dx, y + tilt], [18 + dx, y - 2 + tilt]];
        for (let k = 1; k <= 16; k++) p.push([18 + dx + k * 1.9, y + tilt - k * 0.5 + (k % 2 ? 1 : -0.6)]);
        p.push([49 + dx, y + 13 - tilt], [15 + dx, y + 15 + tilt]);
        poly(p, paper, 1.2);
        line(18 + dx, y + 6 + tilt, 45 + dx, y + 4 - tilt, "#cbd1e0");
        line(18 + dx, y + 6.5 + tilt, 45 + dx, y + 4.5 - tilt, "#ffffff");
        curve(16 + dx, y + 13 + tilt, 24 + dx, y + 11, 30 + dx, y + 13, "#cbd1e0");
      });
    }
    if (f >= 28 && f < 36) sparkle(16 + (f - 28) * 5, 41, f % 2 ? 3 : 2, "#f8c530", "#ffffff");
    if (f < 30 && f % 8 < 4) for (const x of [8, 60]) { line(x, 42, x, 43.6, "#80859a"); line(x, 45, x, 46.6, "#80859a"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roll_paper_dispenser_hi;
},
function(){
const squash_ball_racket_hi = (() => {
  // スカッシュ　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const RED = ["#6e0f1e","#a3162a","#d02432","#ec3d3c","#ff7a64"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const frameM = M(BLU, "metal", true);

  const court = bake(() => {
    part(() => {
      poly([[37, 5], [63, 10], [63, 58], [37, 50]], M(["#b9c0d4","#cfd5e4","#dce2ee","#f4f6fb","#ffffff"], "paper"), 1.4);
      poly([[37, 34], [63, 40], [63, 44], [37, 38]], M(RED, "soft"), 0.8);
      line(37.4, 34, 62.6, 40, "#ff7a64");
      seg(37, 13, 63, 18, 0.6, 0.6, "#d02432");
      line(39, 6, 39, 49.6, "#ffffff");
      for (const [x, y] of [[46, 22], [55, 28], [50, 16], [43, 47], [58, 50]]) { px(x, y, "#b9c0d4"); px(x + 0.45, y, "#b9c0d4"); px(x, y + 0.45, "#dce2ee"); }
    });
    part(() => {
      poly([[37, 50], [63, 58], [52, 64], [26, 55]], M(WOOD, "wood"), 1);
      for (let k = 1; k < 5; k++) line(37 - k * 2.2, 50 + k, 63 - k * 2.2, 58 + k * 1.2, "#a9672e");
      line(33, 54, 56, 61, "#d02432");
    });
  });

  function scene(f, ph) {
    stamp(court);
    const t = f % 24;
    const hit = [48, 24], racket = [26, 27];
    const ballAt = s => {
      if (s < 12) { const u = s / 12; return [racket[0] + (hit[0] - racket[0]) * u, racket[1] + (hit[1] - racket[1]) * u - 12 * Math.sin(u * Math.PI)]; }
      const u = (s - 12) / 12;
      return [hit[0] + (racket[0] - hit[0]) * u, hit[1] + (racket[1] - hit[1]) * u + 18 * Math.sin(u * Math.PI)];
    };
    const swing = t < 4 ? 0.3 - t * 0.075 : t > 18 ? (t - 18) * 0.05 : 0;
    const hx = 7, hy = 60, ang = -1.02 + swing;
    const R = (u, v) => [hx + u * Math.cos(ang) - v * Math.sin(ang), hy + u * Math.sin(ang) + v * Math.cos(ang)];
    // 網
    const half = u => { const c = clamp((u - 31) / 14, -1, 1); return (11 + 2.5 * c) * Math.sqrt(1 - c * c); };
    for (let v = -10; v <= 10; v += 2.5) {
      const s = Math.sqrt(Math.max(0, 1 - v * v / 130));
      const a = R(31 - 13.4 * s, v), b = R(31 + 13.4 * s, v);
      line(a[0], a[1], b[0], b[1], "#80859a");
    }
    for (let u = 20; u <= 43; u += 2.7) {
      const w = half(u) - 0.6, a = R(u, -w), b = R(u, w);
      line(a[0], a[1], b[0], b[1], "#a9aebf");
    }
    part(() => {
      const p0 = R(0, 0), p1 = R(14, 0);
      seg(p0[0], p0[1], p1[0], p1[1], 2.8, 2.4, M(DRK, "soft"));
      for (let k = 1; k < 13; k += 2) { const a = R(k, -2.2), b = R(k + 1.8, 2.2); line(a[0], a[1], b[0], b[1], "#857a92"); }
      const e = R(0, 0); ell(e[0], e[1], 2.4, 2.4, M(GRY, "metal", true));
    });
    part(() => {
      const a = R(12, 0), b = R(19, -5), c = R(19, 5);
      seg(a[0], a[1], b[0], b[1], 1.3, 1.3, frameM); seg(a[0], a[1], c[0], c[1], 1.3, 1.3, frameM);
      const p = [];
      for (let k = 0; k <= 36; k++) {
        const q = k * TAU / 36, u = Math.cos(q), w = Math.sin(q);
        p.push(R(31 + u * 14, w * (11 + 2.5 * u)));
      }
      tube(p, 1.7, 1.7, frameM);
      for (let k = 2; k < 36; k += 6) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], "#f4f6fb");
    });
    // 球と残像
    for (const [d, c, r] of [[3, "#a9aebf", 1.4], [2, "#80859a", 1.9], [1, "#5c6076", 2.5]]) {
      const p = ballAt((t - d + 24) % 24);
      ell(p[0], p[1], r, r, c);
    }
    const b = ballAt(t);
    part(() => ell(b[0], b[1], 3.6, 3.6, M(DRK, "soft", true)));
    ell(b[0] - 0.8, b[1] - 0.8, 0.8, 0.8, "#ffe25a");
    ell(b[0] + 0.8, b[1] - 1, 0.7, 0.7, "#ffe25a");
    if (t >= 11 && t <= 14) {
      const r = 5 + (t - 11);
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + 0.3, c = Math.cos(a), s = Math.sin(a);
        line(hit[0] + r * c, hit[1] + r * s, hit[0] + (r + 1.6) * c, hit[1] + (r + 1.6) * s, "#f8c530");
        dot(hit[0] + (r + 2.6) * c, hit[1] + (r + 2.6) * s, "#ee7a22");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return squash_ball_racket_hi;
},
function(){
const cement_bags_hi = (() => {
  // セメント袋　12fps・48コマ
  const S = 164, Z = S / 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(S * S);
  const best = new Float32Array(S * S), mark = new Int32Array(S * S);
  let T = out, gen = 0, inPart = false, clipOn = false, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const K = "#251728";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // 色
  const memo = new Map();
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function col(h) {
    let c = memo.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16, (n >> 8) & 255, n & 255); memo.set(h, c); }
    return c;
  }
  function tone(c, k) {
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return pack(f(c & 255), f((c >> 8) & 255), f((c >> 16) & 255));
  }
  function ramp(list) {
    let r = memo.get(list);
    if (r) return r;
    const src = typeof list === "string" ? [-0.34, -0.17, 0, 0.18, 0.4].map(k => tone(col(list), k)) : list.map(col);
    r = new Uint32Array(13);
    for (let i = 0; i < 13; i++) {
      const p = i / 3, k = Math.min(3, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(0), mix(8), mix(16));
    }
    memo.set(list, r);
    return r;
  }

  // 質感
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TEX = {
    wood: (i, j) => { const g = Math.sin(j * 0.95 + vn(i * 0.05, j * 0.14) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i >> 2, j) - 0.5) * 0.07; },
    woodv: (i, j) => { const g = Math.sin(i * 0.95 + vn(i * 0.14, j * 0.05) * 9); return (g > 0.72 ? -0.16 : g < -0.86 ? 0.09 : 0) + (h2(i, j >> 2) - 0.5) * 0.07; },
    cloth: (i, j) => ((i + j) & 1 ? 0.045 : -0.045) + (j % 3 === 0 ? -0.035 : 0) + (vn(i * 0.11, j * 0.11) - 0.5) * 0.13,
    twill: (i, j) => ((i + j) % 4 === 0 ? -0.11 : (i + j) % 4 === 2 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
    paper: (i, j) => (h2(i, j) - 0.5) * 0.08 + (vn(i * 0.09, j * 0.09) - 0.5) * 0.11,
    stone: (i, j) => { const n = h2(i, j); return (vn(i * 0.17, j * 0.17) - 0.5) * 0.28 + (n > 0.93 ? 0.17 : n < 0.07 ? -0.19 : 0); },
    fur: (i, j) => (vn(i * 0.62, j * 0.19) - 0.5) * 0.36 + (h2(i, j >> 1) - 0.5) * 0.1,
    metal: (i, j) => Math.sin((i + j * 0.55) * 0.31) * 0.11 + (h2(0, j) - 0.5) * 0.08,
    food: (i, j) => { const n = h2(i, j); return (vn(i * 0.23, j * 0.23) - 0.5) * 0.26 + (n > 0.94 ? 0.2 : n < 0.05 ? -0.2 : 0); },
    soft: (i, j) => (vn(i * 0.1, j * 0.1) - 0.5) * 0.1,
    scale: (i, j) => { const row = Math.floor(j / 4), x = ((i + (row & 1) * 3) % 6 + 6) % 6 - 2.5, y = ((j % 4) + 4) % 4 - 1; const d = Math.hypot(x, y * 1.3); return d > 2.6 ? -0.2 : y < 0 && d < 2 ? 0.1 : 0; },
    pore: (i, j) => { const n = vn(i * 0.42, j * 0.42); return n > 0.7 ? -0.2 : n < 0.24 ? 0.1 : (h2(i, j) - 0.5) * 0.06; }
  };
  const M = (c, t, spec) => ({ c: ramp(c), t: t ? TEX[t] : null, spec: !!spec, flat: 0 });
  function mat(m) {
    if (typeof m === "string") return { c: null, flat: col(m) };
    if (Array.isArray(m)) return { c: ramp(m), t: TEX.soft, flat: 0 };
    return m;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, i, j) {
    if (!m.c) return m.flat;
    const u = i - TX, w = j - TY;
    if (m.t) v += m.t(u, w);
    let k = Math.floor((v * 5 - 0.5) * 3 + 0.5 + (B4[(w & 3) * 4 + (u & 3)] / 16 - 0.47) * 0.8);
    k = k < 0 ? 0 : k > 12 ? 12 : k;
    return m.c[k];
  }

  // 描画の土台
  function set(i, j, c) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clipOn && !T[n]) return;
    T[n] = c;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  const PX = x => (x + O + 0.5) * Z;
  const LX = i => (i - TX + 0.5) / Z - O - 0.5;
  const LY = j => (j - TY + 0.5) / Z - O - 0.5;
  const IX = x => Math.floor(PX(x)) + TX;
  const IY = y => Math.floor(PX(y)) + TY;
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, IX(x0) - 1), xb = Math.min(S - 2, IX(x1) + 1);
    const ya = Math.max(1, IY(y0) - 1), yb = Math.min(S - 2, IY(y1) + 1);
    for (let j = ya; j <= yb; j++) {
      const ly = LY(j);
      for (let i = xa; i <= xb; i++) fn(LX(i), ly, i, j);
    }
  }
  function move(dx, dy, fn) {
    const a = TX, b = TY;
    TX += Math.round(dx * Z);
    TY += Math.round(dy * Z);
    fn();
    TX = a;
    TY = b;
  }
  function clip(fn) { const a = clipOn; clipOn = true; fn(); clipOn = a; }

  // 図形
  function ell(cx, cy, rx, ry, m) {
    const q = mat(m);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      if (q.spec && (nx + 0.42) * (nx + 0.42) + (ny + 0.5) * (ny + 0.5) < 0.035) set(i, j, col("#ffffff"));
      else set(i, j, shade(q, v, i, j));
    });
  }
  function poly(p, m, bevel) {
    const q = mat(m), n = p.length, bw = bevel === undefined ? 1.3 : bevel;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const s of p) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    scan(a, b, e, f, (x, y, i, j) => {
      let inside = false;
      const ly = y + 0.011;
      for (let u = 0, w = n - 1; u < n; w = u++) {
        const xi = p[u][0], yi = p[u][1], xj = p[w][0], yj = p[w][1];
        if ((yi > ly) !== (yj > ly) && x < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      if (!q.c) { set(i, j, q.flat); return; }
      let v = 0.9 - 0.38 * (x - a) / (e - a + 1) - 0.46 * (y - b) / (f - b + 1);
      if (bw > 0) {
        let d = bw, ox = 0, oy = 0;
        for (let u = 0, w = n - 1; u < n; w = u++) {
          const ax = p[w][0], ay = p[w][1], dx = p[u][0] - ax, dy = p[u][1] - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const px = ax + dx * t - x, py = ay + dy * t - y, dd = Math.sqrt(px * px + py * py);
          if (dd < d) { d = dd; ox = px / (dd || 1); oy = py / (dd || 1); }
        }
        if (d < bw) v += (ox * -0.55 + oy * -0.75) * 0.3 * (1 - d / bw * 0.6);
      }
      set(i, j, shade(q, v, i, j));
    });
  }
  function rect(x, y, w, h, m, bevel) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bevel);
  }
  // 太さが変わる折れ線（丸い棒の陰影）
  function tube(pts, r0, r1, m) {
    const q = mat(m), n = pts.length - 1;
    gen++;
    for (let k = 0; k < n; k++) {
      const ax = pts[k][0], ay = pts[k][1], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, R = Math.max(ra, rb);
      scan(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R, (x, y, i, j) => {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), r = ra + (rb - ra) * t;
        const ox = x - ax - t * dx, oy = y - ay - t * dy, d = Math.sqrt(ox * ox + oy * oy);
        if (d > r) return;
        const id = j * S + i, sd = d / r;
        if (mark[id] === gen && best[id] <= sd) return;
        mark[id] = gen;
        best[id] = sd;
        const v = 0.1 + 0.75 * (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - sd * sd));
        set(i, j, shade(q, v, i, j));
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m) => tube([[x0, y0], [x1, y1]], r0, r1, m);
  function qpts(x0, y0, x1, y1, x2, y2, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
    }
    return p;
  }
  const bez = (x0, y0, x1, y1, x2, y2, r0, r1, m) => tube(qpts(x0, y0, x1, y1, x2, y2, 12), r0, r1, m);
  // 円柱（左に光）
  function cyl(x, y, w, h, m) {
    const q = mat(m);
    scan(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, i, j) => {
      const u = (lx - x + 0.5) / w;
      if (u < 0 || u >= 1 || ly < y - 0.5 || ly >= y + h - 0.5) return;
      const nx = u * 2 - 1;
      let v = 0.32 - 0.34 * nx + 0.42 * Math.sqrt(1 - nx * nx * 0.92);
      if (q.spec && u > 0.2 && u < 0.26) v += 0.3;
      if (u > 0.93) v += 0.14;
      set(i, j, shade(q, v, i, j));
    });
  }

  // 細部（1画素単位）
  function line(x0, y0, x1, y1, c, dash) {
    const a = IX(x0), b = IY(y0), dx = IX(x1) - a, dy = IY(y1) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1), cc = col(c);
    for (let k = 0; k <= n; k++) {
      if (dash && k % (dash * 2) >= dash) continue;
      set(a + Math.round(dx * k / n), b + Math.round(dy * k / n), cc);
    }
  }
  function curve(x0, y0, x1, y1, x2, y2, c, dash) {
    const p = qpts(x0, y0, x1, y1, x2, y2, 10);
    for (let k = 0; k < 10; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, dash);
  }
  function dot(x, y, c) {
    const i = IX(x), j = IY(y), cc = col(c);
    set(i, j, cc); set(i - 1, j, cc); set(i, j - 1, cc); set(i - 1, j - 1, cc);
  }
  function px(x, y, c) { set(IX(x), IY(y), col(c)); }
  function glint(x, y, c) { dot(x, y, c); }
  function sparkle(x, y, r, c, c2) {
    const i = IX(x), j = IY(y), a = col(c), b = col(c2 || c), R = Math.max(2, Math.round(r * Z));
    for (let k = 0; k <= R; k++) {
      const cc = k <= R * 0.5 ? b : a;
      set(i - k, j, cc); set(i + k, j, cc); set(i, j - k, cc); set(i, j + k, cc);
    }
    set(i - 1, j - 1, b); set(i + 1, j - 1, a); set(i - 1, j + 1, a); set(i + 1, j + 1, b);
    if (R > 4) { set(i - 2, j - 2, a); set(i + 2, j - 2, a); set(i - 2, j + 2, a); set(i + 2, j + 2, a); }
  }

  // 部品ごとに輪郭を付けて重ねる
  function ink(c) {
    return pack(16 + Math.round((c & 255) * 0.24), 8 + Math.round(((c >> 8) & 255) * 0.18), 24 + Math.round(((c >> 16) & 255) * 0.24));
  }
  function part(fn) {
    if (inPart) { fn(); return; }
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    T = scratch; inPart = true; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base; inPart = false;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (x1 < 0) return;
    for (let j = Math.max(1, y0 - 1); j <= Math.min(S - 2, y1 + 1); j++) {
      for (let i = Math.max(1, x0 - 1); i <= Math.min(S - 2, x1 + 1); i++) {
        const n = j * S + i, c = scratch[n];
        if (c) { set(i, j, c); continue; }
        const e = scratch[n - S] || scratch[n - 1] || scratch[n + 1] || scratch[n + S];
        if (e) set(i, j, ink(e));
      }
    }
    for (let j = y0; j <= y1; j++) scratch.fill(0, j * S + x0, j * S + x1 + 1);
  }
  // 動かない（または形を保って動く）部品は一度だけ描いて使い回す
  function bake(fn) {
    const base = T, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1, tmp = new Uint32Array(S * S);
    T = tmp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    T = base;
    const x = bx0, y = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = tmp[(y + j) * S + x + i];
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return { x, y, w, h, d };
  }
  function stamp(L, dx, dy) {
    const ox = L.x + Math.round((dx || 0) * Z) + TX, oy = L.y + Math.round((dy || 0) * Z) + TY;
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = L.d[j * L.w + i];
      if (c) set(ox + i, oy + j, c);
    }
  }
  // cx,cyを支点に回して重ねる
  function spin(L, a, cx, cy, dy) {
    const px0 = PX(cx), py0 = PX(cy), ca = Math.cos(a), sa = Math.sin(a), oy = Math.round((dy || 0) * Z);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = L.x + (k & 1 ? L.w : 0) - px0, v = L.y + (k & 2 ? L.h : 0) - py0;
      const rx = px0 + u * ca - v * sa, ry = py0 + u * sa + v * ca + oy;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const u = i + 0.5 - px0, v = j + 0.5 - oy - py0;
      const sx = Math.floor(px0 + u * ca + v * sa) - L.x, sy = Math.floor(py0 - u * sa + v * ca) - L.y;
      if (sx < 0 || sy < 0 || sx >= L.w || sy >= L.h) continue;
      const c = L.d[sy * L.w + sx];
      if (c) set(i, j, c);
    }
  }

  const RED = ["#6e0f1e","#a3162a","#d02432","#ec3d3c","#ff7a64"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const BAG = ["#7a6450", "#9c8468", "#bca484", "#d6c2a0", "#ecdcbc"];
  const DUST = ["#565a6e", "#75798e", "#979cae", "#babfcc", "#dde0e8"];
  const kraft = M(BAG, "paper"), dust = M(DUST, "stone");

  function bag(x, y, w, h) {
    part(() => {
      poly([[x + 2, y], [x + w - 3, y + 1], [x + w, y + 3], [x + w - 2, y + h / 2], [x + w, y + h - 1], [x + w - 4, y + h], [x + 3, y + h - 1], [x, y + h - 2], [x + 1, y + h / 2], [x, y + 1]], kraft, 2.6);
      curve(x + 4, y + 2, x + w / 2, y + 0.8, x + w - 5, y + 3, "#ecdcbc");
      for (const [a, c] of [[5, "#9c8468"], [w - 6, "#9c8468"]]) { line(x + a, y + 1.5, x + a, y + h - 1.5, c, 2); line(x + a + 0.45, y + 1.5, x + a + 0.45, y + h - 1.5, "#ecdcbc", 2); }
      curve(x + 1, y + 4, x + 4, y + 6, x + 4.4, y + 10, "#9c8468");
      curve(x + w - 1, y + h - 4, x + w - 4, y + h - 3, x + w - 5, y + h - 8, "#9c8468");
      rect(x + 10, y + 5, w - 21, h - 9, M(GRY, "paper"), 0.8);
      rect(x + 11, y + 6, w - 23, 1, "#d5d9e4");
      for (let k = x + 11; k < x + w - 12; k += 2) px(k, y + h - 5.6, "#d5d9e4");
      for (let k = x + 6; k < x + w - 5; k += 1.6) { px(k, y + h - 2.4, "#7a6450"); px(k, y + 2.6, "#9c8468"); }
    });
  }
  const bags = bake(() => {
    bag(4, 46, 27, 14);
    bag(22, 48, 27, 14);
    bag(9, 32, 31, 15);
    part(() => {
      poly([[34, 32], [41, 34], [39, 41], [36, 37], [33, 38]], M(DUST, "stone"), 1);
      line(34, 32, 33, 38, "#ecdcbc"); line(36, 37, 39, 41, "#ecdcbc");
      seg(38, 37, 45, 50, 1.6, 2.4, dust);
    });
  });
  const pile = bake(() => part(() => {
    ell(53, 59, 11, 5, dust); ell(52, 55, 7, 4.5, dust); ell(51, 52, 3.6, 3, dust);
  }));

  function scene(f, ph) {
    stamp(bags);
    stamp(pile);
    for (let k = 0; k < 14; k++) {
      const t = (f + k * 12 / 7) % 24;
      const y = 37 + t * 0.55;
      const x = 38 + (y - 37) * 0.55 + (k % 3) - 1;
      dot(x, y, DUST[k % 2 ? 3 : 4]);
    }
    const s = Math.max(0, Math.sin(ph * 2)), lift = s * 13, tx = 50 + 2 * s, ty = 50 - lift;
    part(() => {
      seg(tx + 1, ty - 5, tx + 3, ty - 11, 1.3, 1.3, M(GRY, "metal"));
      seg(tx + 4, ty - 13, tx + 8, ty - 21, 2.8, 2.8, M(WOOD, "woodv"));
      ell(tx + 8, ty - 21, 2.4, 2.4, M(RED, "soft", true));
      line(tx + 3.4, ty - 14.6, tx + 6, ty - 11.6, "#d5d9e4");
    });
    part(() => {
      poly([[tx - 5, ty + 9], [tx - 6, ty - 2], [tx - 2, ty - 6], [tx + 5, ty - 4], [tx + 6, ty + 1]], M(["#4a5570", "#6c7894", "#96a4bc", "#c0ccde", "#eef4ff"], "metal"), 1.2);
      line(tx - 4.6, ty - 2, tx - 4.2, ty + 6, "#ffffff");
      line(tx + 1, ty - 4, tx - 3, ty + 5, "#6c7894");
      line(tx + 1.5, ty - 4, tx - 2.5, ty + 5, "#eef4ff");
    });
    if (s > 0.25) {
      part(() => { ell(tx, ty - 2, 4.6, 3.2, dust); ell(tx + 1, ty - 4, 2.8, 2.4, dust); });
      for (let k = 0; k < 8; k++) {
        const t = (f * 2 + k * 5) % 14;
        if (ty + 8 + t < 56) dot(tx - 6 + k * 0.7, ty + 8 + t, DUST[3]);
      }
    }
    for (const [cx, cy, p] of [[10, 27, 0], [55, 17, 16], [21, 20, 32]]) {
      const t = ((f + p) % 48) / 48, r = 2 + 6 * t;
      if (t >= 0.6) continue;
      for (let k = 0; k < 14; k++) {
        const a = k * TAU / 14 + p, q = k % 2 ? 1 : 0.6;
        const x = cx + r * q * Math.cos(a), y = cy + r * q * 0.6 * Math.sin(a) - 6 * t;
        if (t < 0.3) ell(x, y, 0.9, 0.9, k % 2 ? "#979cae" : "#babfcc");
        else px(x, y, "#979cae");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cement_bags_hi;
}
]);
