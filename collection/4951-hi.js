window.pixelBatch("4951-hi",[
function(){
const wooden_phone_toy_hi = (() => {
  // 木のおもちゃ電話　12fps・48コマ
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
  const ORG = ["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffc56a"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const TEA = ["#0d3140","#135760","#1d7f78","#32a890","#7fdcb4"];
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const PUR = ["#3a1650","#5e2474","#86389a","#b25cbc","#e098e0"];
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];
  const wood = M(WOOD, "wood");

  const body = bake(() => {
    part(() => {
      poly([[17, 28], [47, 28], [55, 51], [9, 51]], wood, 2);
      rect(10, 48, 45, 4, M(BRN, "wood"));
      clip(() => {
        curve(14, 45, 18, 36, 20, 30, "#a9672e");
        curve(50, 45, 46, 36, 44, 30, "#a9672e");
        line(19, 29, 43, 29, "#fbd994");
        line(12, 47, 52, 47, "#7a4420");
        line(12, 48, 52, 48, "#fbd994", 3);
        ell(20, 44, 2.2, 1.3, "#a9672e"); ell(20, 44, 1.1, 0.6, "#7a4420");
        ell(46, 34, 1.6, 2, "#a9672e"); ell(46, 34, 0.7, 1, "#7a4420");
      });
      for (const x of [13, 51]) { ell(x, 49.5, 1.2, 1.2, M(GLD, "metal")); line(x - 0.5, 49.5, x + 0.5, 49.5, "#7a4c10"); }
    });
    part(() => {
      ell(32, 39, 12, 10.5, M(RED, "soft", true));
      ell(32, 39, 9.5, 8.3, M(WHT, "paper"));
      clip(() => {
        curve(22.5, 37, 24, 31, 31, 29.6, "#ff7a64");
        curve(34, 48.6, 40, 47, 42.5, 42, "#ff7a64");
      });
    });
  });
  const eyes = bake(() => {
    for (const ex of [23, 41]) part(() => {
      ell(ex, 27, 5.6, 5.6, M(WHT, null));
      clip(() => curve(ex - 4.6, 29, ex, 33.4, ex + 4.6, 29, "#b9c0d4"));
    });
  });
  const handset = bake(() => {
    part(() => {
      bez(16, 19, 32, 9, 48, 19, 3, 3, M(BLU, "soft"));
      ell(15, 20, 5.5, 4.2, M(BLU, "soft", true));
      ell(49, 20, 5.5, 4.2, M(BLU, "soft", true));
      clip(() => {
        curve(18, 17, 32, 9.6, 46, 17, "#9ad4ff");
        curve(10.5, 21.5, 15, 25, 20, 21.5, "#27479c");
        curve(44, 21.5, 49, 25, 54, 21.5, "#27479c");
      });
    });
  });
  const wheel = bake(() => part(() => {
    ell(20, 20, 8, 8, M(RED, "wood", true));
    ell(20, 20, 6, 6, "#a3162a");
    ell(20, 20, 4.9, 4.9, M(YEL, "wood"));
    clip(() => { curve(12.8, 19, 14.4, 14.4, 19, 12.8, "#ff7a64"); });
  }));

  function scene(f, ph) {
    const bob = Math.max(0, Math.sin(ph * 2));
    const hop = 4 * Math.max(0, Math.sin(ph * 2 - 0.6));
    // 引きひも
    bez(52, 44, 60, 40 + 3 * Math.sin(ph * 2), 59, 54, 0.55, 0.55, M(WOOD, null));
    curve(52, 44, 60, 40 + 3 * Math.sin(ph * 2), 59, 54, "#a9672e", 2);
    part(() => {
      ell(59, 57, 3.6, 3.6, M(YEL, "wood", true));
      clip(() => line(56, 57.6, 62, 56.4, "#d99a1c"));
    });
    stamp(body, 0, -bob);
    // 回し盤
    move(0, -bob, () => {
      const spin = Math.sin(ph) * 0.9;
      const holes = [BLU, YEL, GRN, ORG, PUR, RED, TEA, PNK];
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + spin;
        const x = 32 + 6.4 * Math.cos(a), y = 39 + 5.6 * Math.sin(a);
        ell(x, y, 1.9, 1.8, "#251728");
        ell(x, y, 1.5, 1.4, holes[k][2]);
        px(x - 0.6, y - 0.6, holes[k][4]);
        px(x - 0.2, y - 0.8, holes[k][4]);
      }
      part(() => {
        ell(32, 39, 2.8, 2.6, M(GLD, "metal", true));
        px(32, 39, "#7a4c10");
      });
    });
    // 目玉
    stamp(eyes, 0, -bob);
    for (const [ex, off] of [[23, 0], [41, 2.2]]) {
      const a = ph * 2 + off, x = ex + 2.3 * Math.cos(a), y = 27 - bob + 2.3 * Math.sin(a);
      ell(x, y, 2.5, 2.5, "#251728");
      ell(x, y, 1.5, 1.5, "#120c1c");
      dot(x - 0.6, y - 0.6, "#ffffff");
      px(x + 1, y + 1, "#857a92");
    }
    // 受話器
    const ry = 15 - hop - bob;
    const cord = qpts(30, ry + 9, 26, ry + 13, 33, 27 - bob, 14);
    for (let k = 0; k < 14; k++) {
      const o = k % 2 ? 0.9 : -0.9;
      seg(cord[k][0] + o, cord[k][1], cord[k + 1][0] - o, cord[k + 1][1], 0.5, 0.5, DRK[2]);
    }
    stamp(handset, 0, -hop - bob);
    rect(19, 22 - bob, 3, 1.4, DRK[3]);
    // 車輪
    for (const wx of [17, 48]) {
      stamp(wheel, wx - 20, 33);
      for (let k = 0; k < 4; k++) {
        const a = k * TAU / 4 + ph * 2;
        seg(wx, 53, wx + 4 * Math.cos(a), 53 + 4 * Math.sin(a), 0.75, 0.55, M(BRN, null));
      }
      ell(wx, 53, 1.8, 1.8, M(WHT, "metal", true));
      px(wx, 53, "#8e93ad");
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
return wooden_phone_toy_hi;
},
function(){
const parade_open_car_hi = (() => {
  // パレードのオープンカー　12fps・48コマ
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
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const SKY = ["#4a7fa8","#6fa9cc","#96cce6","#bee6f6","#e8faff"];
  const PUR = ["#3a1650","#5e2474","#86389a","#b25cbc","#e098e0"];
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const SKIN = ["#9c5040","#c8765a","#eaa078","#fac49a","#ffe4c4"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const NVY = ["#141a3c","#1f2a58","#2d3e78","#415a9c","#6b86c4"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];
  const dress = M(PNK, "cloth"), skin = M(SKIN, "soft");

  const rider = bake(() => {
    part(() => {
      seg(25, 33, 25, 27, 5.5, 5, dress);
      rect(24, 26, 3, 3, skin);
      clip(() => { line(22, 27, 25, 30, "#ffe0e2"); line(25, 30, 28, 27, "#ffe0e2"); for (let x = 21; x < 30; x += 3) dot(x, 32, "#fff6a8"); });
    });
    part(() => {
      ell(26, 19, 6.5, 6.5, skin);
      ell(24, 16, 7, 4.6, M(BRN, "fur"));
      ell(20.5, 20, 2.8, 4.5, M(BRN, "fur"));
      curve(19, 17, 22, 12.4, 28, 13.6, "#d2964e");
      curve(18.6, 19, 18.8, 22, 21, 24, "#ad6c34");
      for (const x of [28, 31]) { rect(x, 19, 1, 2, "#251728"); px(x - 0.3, 18.8, "#ffffff"); line(x - 0.8, 17.6, x + 0.6, 17.4, "#60301f"); }
      ell(27.5, 22, 1.4, 0.9, "#f48ca4");
      curve(28.4, 22.8, 29.8, 24, 31.2, 22.8, "#a3162a");
    });
  });
  const front = bake(() => {
    part(() => {
      ell(38, 30, 4.5, 4.5, skin);
      ell(38, 27, 5, 2.6, M(NVY, "cloth"));
      line(33.6, 28, 43, 28, "#f8d24c");
      rect(40, 30, 1, 2, "#251728");
      curve(39, 33, 40.4, 33.8, 41.8, 32.8, "#9c5040");
    });
    part(() => {
      seg(44, 36, 48, 24, 1.2, 1.2, M(GLD, "metal"));
      poly([[43, 36], [47, 25], [49, 26], [48, 36]], M(SKY, null));
      line(45, 33.5, 47.6, 27, "#ffffff");
    });
  });
  const car = bake(() => {
    part(() => {
      poly([[6, 35], [14, 32], [20, 35], [45, 36], [48, 34], [58, 37], [63, 43], [63, 50], [5, 50]], M(WHT, "soft"), 2);
      clip(() => {
        curve(7, 36, 14, 33, 21, 36.4, "#ffffff");
        line(20, 36.6, 45, 37.4, "#ffffff");
        curve(48, 35, 58, 37, 62, 43, "#ffffff");
        line(7, 45, 62, 45, "#b9c0d4");
        line(31, 39, 31, 47, "#8e93ad"); line(31.6, 39, 31.6, 47, "#ffffff");
        curve(8, 50, 17, 40, 26, 50, "#8e93ad"); curve(41, 50, 50, 40, 59, 50, "#8e93ad");
      });
      rect(6, 47, 57, 2, M(GLD, "metal"));
      rect(5, 49, 59, 2, M(GRY, "metal"));
      line(7, 46.6, 62, 46.6, "#fff4a4", 4);
      ell(61, 42, 2.4, 3, M(GLD, "metal"));
      ell(61, 42, 1.7, 2.2, M(YEL, null, true));
      rect(6, 40, 2, 4, M(RED, null));
      rect(34, 40, 4, 1.2, M(GRY, "metal"));
    });
    for (let k = 0; k < 3; k++) {
      const x = 10 + k * 16, col3 = k % 2 ? RED : PNK;
      part(() => {
        bez(x, 37, x + 8, 47, x + 16, 37, 1.4, 1.4, M(col3, "twill"));
        clip(() => curve(x + 1, 36.8, x + 8, 45.6, x + 15, 36.8, col3[4], 2));
      });
    }
    for (const [x, y, r] of [[10, 36, RED], [26, 37, YEL], [42, 38, PUR], [56, 39, PNK]]) part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - 1.57;
        ell(x + 2.6 * Math.cos(a), y + 2.6 * Math.sin(a), 2.1, 2.1, M(r, "soft"));
      }
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - 1.57;
        line(x + 1.4 * Math.cos(a), y + 1.4 * Math.sin(a), x + 3.4 * Math.cos(a), y + 3.4 * Math.sin(a), r[1]);
      }
      ell(x, y, 1.5, 1.5, M(YEL, "food"));
      px(x - 0.5, y - 0.6, "#ffffff");
    });
    for (const x of [18, 34, 49]) part(() => {
      ell(x, 37, 2.4, 1.7, M(GRN, "leaf"));
      line(x - 1.8, 37.6, x + 1.8, 36.4, "#a4e270");
    });
  });
  const tyre = bake(() => part(() => {
    ell(20, 20, 8, 8, M(DRK, "soft"));
    ell(20, 20, 5.4, 5.4, "#1b1426");
    ell(20, 20, 4.6, 4.6, M(WHT, "metal"));
    ell(20, 20, 3.6, 3.6, M(GRY, "metal"));
    clip(() => curve(13, 18.6, 14.6, 14.6, 18.6, 13, "#857a92"));
  }));

  function scene(f, ph) {
    const b = Math.sin(ph * 2) * 0.8;
    const wave = Math.sin(ph * 3);
    stamp(rider, 0, b);
    part(() => {
      const hx = 39 + 3 * wave, hy = 14 + b;
      seg(28, 30 + b, 36, 25 + b, 2.2, 1.9, dress);
      seg(36, 25 + b, hx, hy + 3, 1.7, 1.5, skin);
      ell(hx, hy, 3, 3.3, skin);
      for (const k of [-1.7, -0.3, 1.1]) seg(hx + k, hy - 1.6, hx + k * 1.35, hy - 4.2, 0.7, 0.6, skin);
      line(36.8, 25 + b, 35, 24 + b, "#fff6a8");
    });
    stamp(front, 0, b);
    stamp(car, 0, b);
    for (const wx of [17, 50]) {
      stamp(tyre, wx - 20, 32);
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + ph;
        seg(wx, 52, wx + 3.6 * Math.cos(a), 52 + 3.6 * Math.sin(a), 0.5, 0.45, "#f4f6fb");
      }
      ell(wx, 52, 1.6, 1.6, M(GLD, "metal", true));
    }
    // 紙吹雪
    const cols = ["#ff7a64", "#ffe25a", "#4f9eea", "#58bb4c", "#e098e0", "#ff9c32"];
    for (let k = 0; k < 26; k++) {
      const y = 1 + ((k * 23 + f) % 48) * 0.72;
      const x = 3 + (k * 37) % 62 + 1.6 * Math.sin(ph * 2 + k);
      if (y > 7 && x > 17 && x < 35 && y < 26) continue;
      const flip = (f + k * 3) % 8;
      if (flip < 3) seg(x, y, x + 1.3, y + 0.5, 0.6, 0.6, cols[k % 6]);
      else if (flip < 6) seg(x, y, x + 0.3, y + 1.4, 0.6, 0.6, cols[k % 6]);
      else dot(x, y, cols[k % 6]);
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
return parade_open_car_hi;
},
function(){
const barber_shop_bldg_hi = (() => {
  // 町の理髪店　12fps・48コマ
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
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const SKY = ["#4a7fa8","#6fa9cc","#96cce6","#bee6f6","#e8faff"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const NVY = ["#141a3c","#1f2a58","#2d3e78","#415a9c","#6b86c4"];
  const CPR = ["#5e2418","#92411f","#c4662c","#e89048","#ffc488"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];

  const house = bake(() => {
    part(() => {
      rect(8, 14, 50, 47, M(SKY, "paper"), 2);
      for (let y = 20; y < 58; y += 4) { line(9, y, 56.5, y, "#6fa9cc"); line(9, y + 0.5, 56.5, y + 0.5, "#e8faff"); }
    });
    part(() => {
      poly([[9, 6], [56, 6], [61, 14], [5, 14]], M(NVY, "soft"), 1);
      for (let r = 0; r < 4; r++) {
        const y = 7.2 + r * 1.9;
        for (let x = 9 - r * 0.6 + (r % 2) * 1.8; x < 55 + r; x += 3.6) {
          curve(x, y - 0.4, x + 1.6, y + 1.8, x + 3.3, y - 0.4, "#141a3c");
          line(x + 0.6, y - 0.6, x + 2, y - 0.6, "#415a9c");
        }
      }
      line(9.5, 6, 55.5, 6, "#6b86c4");
      rect(5, 14, 57, 3, M(WHT, "soft"));
      line(5, 16.4, 61, 16.4, "#8e93ad");
    });
    // 鋏の看板の丸板
    part(() => {
      ell(31, 14, 8.4, 8.4, M(GLD, "metal"));
      ell(31, 14, 7.2, 7.2, M(WHT, "paper"));
    });
  });
  const front = bake(() => {
    part(() => {
      rect(11, 27, 27, 26, M(BRN, "wood"));
      rect(13, 29, 23, 22, M(SKY, null), 0);
      // 店内の床と壁
      for (let x = 0; x < 6; x++) for (let y = 0; y < 2; y++) rect(13 + x * 4, 46 + y * 2.5, Math.min(4, 23 - x * 4), 2.5, (x + y) % 2 ? CRM[1] : CRM[3], 0);
      rect(31, 31, 4, 8, "#e8faff", 0); line(30.6, 30.6, 35, 30.6, "#b07a18"); line(30.6, 39, 35, 39, "#b07a18");
      line(30.6, 30.6, 30.6, 39, "#b07a18"); line(35, 30.6, 35, 39, "#b07a18");
      rect(30, 41, 6, 1.4, M(WOOD, "wood"));
      rect(31, 39.6, 1, 1.6, "#2f9444"); rect(33, 39.2, 1, 2, "#ec3d3c");
      // 散髪椅子
      seg(29, 34, 30, 41, 2.6, 2.6, M(RED, "soft"));
      ell(28.5, 32, 2.4, 2, M(RED, "soft", true));
      seg(22, 43, 30, 43, 2, 2, M(RED, "soft"));
      line(28.6, 35, 29.4, 40, "#ff7a64");
      seg(23, 39, 28, 39, 1, 1, M(GRY, "metal"));
      seg(26, 45, 26, 48, 1.4, 1.4, M(GRY, "metal"));
      seg(21, 49, 31, 49, 1, 1, M(GRY, "metal"));
      seg(22, 44, 19, 47, 0.8, 0.8, M(GRY, "metal"));
      // 硝子の映り込み
      line(14, 40, 22, 30, "#ffffff"); line(14, 43, 17, 39.5, "#ffffff"); line(27, 50, 35.5, 40.5, "#e8faff", 3);
    });
    part(() => { rect(10, 53, 29, 3, M(WHT, "stone")); });
    part(() => {
      rect(42, 32, 13, 29, M(WOOD, "woodv"));
      rect(44, 36, 9, 12, M(SKY, null));
      line(45.5, 45.5, 50.5, 38.5, "#e8faff"); line(46.5, 46.5, 49, 43, "#ffffff");
      line(48.3, 35.6, 48.3, 47.4, "#7a4420");
      rect(44, 51, 9, 7, M(WOOD, "woodv"), 1.6);
      ell(44.6, 49, 1.2, 1.2, M(GLD, "metal", true));
    });
    part(() => {
      poly([[41, 24], [56, 24], [60, 31], [39, 31]], M(RED, "cloth"));
      for (let x = 44; x < 58; x += 6) poly([[x, 24], [x + 3, 24], [x + 4, 31], [x + 1, 31]], M(WHT, "cloth"), 0);
      for (let x = 41; x <= 58; x += 4) ell(x + 0.5, 31, 2, 1.8, M(((x - 41) >> 2) % 2 ? WHT : RED, "cloth"));
      line(41, 24, 56, 24, "#ff7a64");
    });
    part(() => {
      rect(6, 59, 55, 4, M(GRY, "stone"));
      for (let x = 14; x < 58; x += 11) line(x, 59, x, 62.4, "#5c6076");
      line(6, 59, 60, 59, "#d5d9e4");
    });
    part(() => {
      poly([[56, 52], [63, 52], [62, 59], [57, 59]], M(CPR, "stone"));
      rect(55.6, 51.6, 8, 1.6, M(CPR, null));
      for (const [x, y, r] of [[58, 49.5, 2.8], [61.4, 49, 2.6], [59.6, 46.6, 2.8]]) { ell(x, y, r, r, M(GRN, "leaf")); line(x - 1.4, y + 1, x + 1, y - 1.4, "#a4e270"); }
      dot(58, 46.5, "#ff7a64"); dot(62, 50, "#ff7a64"); dot(60, 49, "#ffe25a");
    });
  });

  function scene(f, ph) {
    stamp(house);
    const open = 1.4 + Math.sin(ph * 2) * 1.1;
    part(() => {
      seg(28 - open, 9, 33, 16, 0.55, 1, M(GRY, "metal"));
      seg(34 + open, 9, 29, 16, 0.55, 1, M(GRY, "metal"));
      for (const x of [28, 34]) { ell(x, 18, 2.3, 2.1, M(RED, "soft", true)); ell(x, 18, 0.9, 0.8, "#f4f6fb"); }
      dot(31, 13.6, "#fff4a4");
    });
    const k = f % 24;
    if (k < 8) sparkle(27 + k * 0.5, 10 + k * 0.25, k < 3 || k > 5 ? 1 : 3, "#ffe25a", "#ffffff");
    stamp(front);
    // 扉の鈴
    const sw = 2 * Math.sin(ph * 4);
    seg(53, 33, 53 + sw, 36, 0.4, 0.4, DRK[1]);
    part(() => {
      ell(53 + sw, 37, 2.7, 2.7, M(GLD, "metal", true));
      rect(50.4 + sw, 38.2, 6.2, 1.3, M(GLD, "metal"));
    });
    dot(53 + sw * 1.7, 40.6, DRK[0]);
    if (f % 12 < 6) {
      line(57.6, 35.6, 59.4, 34, "#f8c530"); line(57.8, 38.6, 59.8, 40, "#f8c530"); line(58.4, 37, 60.4, 37, "#ffe25a");
    }
    // 回転灯
    part(() => {
      const stripe = [ramp(RED), ramp(WHT), ramp(["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"]), ramp(WHT)];
      scan(3.5, 33, 8.5, 52, (x, y, i, j) => {
        if (x < 3.5 || x >= 8.5 || y < 32.5 || y >= 51.5) return;
        const u = (x - 3.5) / 5, s = stripe[Math.floor((((y + x - f / 3 + 160) % 16) + 16) % 16 / 4)];
        set(i, j, s[u < 0.14 ? 8 : u < 0.34 ? 12 : u < 0.66 ? 9 : u < 0.86 ? 6 : 4]);
      });
      ell(6, 32, 3.2, 2.4, M(GRY, "metal", true));
      ell(6, 53, 3.2, 2.4, M(GRY, "metal"));
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barber_shop_bldg_hi;
},
function(){
const skunk_cabbage_hi = (() => {
  // 水芭蕉　12fps・48コマ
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
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const AQ = ["#1c4a78", "#27689a", "#3a8cbc", "#62b4d8", "#96d6ee"];

  const water = bake(() => part(() => {
    ell(34, 53, 29, 9.5, M(AQ, "soft"));
    clip(() => {
      for (let k = 0; k < 26; k++) {
        const x = 8 + (k * 19) % 52, y = 46 + (k * 7) % 15;
        line(x, y, x + 2 + (k % 3), y, k % 2 ? "#3a8cbc" : "#62b4d8");
      }
    });
  }));
  function leaf(bx, by, mx, my, tx, ty, w) {
    part(() => {
      const L = [], R = [], mid = qpts(bx, by, mx, my, tx, ty, 14);
      for (let k = 0; k <= 14; k++) {
        const t = k / 14, u = 1 - t;
        const dx = 2 * u * (mx - bx) + 2 * t * (tx - mx), dy = 2 * u * (my - by) + 2 * t * (ty - my);
        const len = Math.hypot(dx, dy) || 1, hw = w * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08));
        L.push([mid[k][0] - dy / len * hw, mid[k][1] + dx / len * hw]);
        R.push([mid[k][0] + dy / len * hw, mid[k][1] - dx / len * hw]);
      }
      poly(L.concat(R.reverse()), M(GRN, "leaf"), 2);
      R.reverse();
      clip(() => {
        for (let k = 2; k <= 11; k += 2) {
          curve(mid[k][0], mid[k][1], (mid[k + 1][0] + L[k + 1][0]) / 2, (mid[k + 1][1] + L[k + 1][1]) / 2, L[k + 2][0], L[k + 2][1], "#58bb4c");
          curve(mid[k][0], mid[k][1], (mid[k + 1][0] + R[k + 1][0]) / 2, (mid[k + 1][1] + R[k + 1][1]) / 2, R[k + 2][0], R[k + 2][1], "#1f6b38");
        }
      });
      bez(bx, by, mx, my, tx, ty, 0.85, 0.35, M(GRN, null));
      curve(bx - 0.3, by, mx - 0.3, my, tx, ty, "#a4e270");
    });
  }
  function flower(x, y, k, lean) {
    part(() => {
      poly([[x - 2 * k, y + 14 * k], [x - 9 * k, y + 4 * k], [x - 10 * k, y - 8 * k], [x - 5 * k, y - 17 * k], [x + lean, y - 23 * k], [x + 6 * k, y - 16 * k], [x + 10 * k, y - 6 * k], [x + 9 * k, y + 5 * k], [x + 2 * k, y + 14 * k]], M(WHT, "soft"), 2.2);
      ell(x + 1, y - 2 * k, 6 * k, 11 * k, M(["#8e93ad","#a4accb","#b9c0d4","#cfd6e6","#e8ecf6"], "soft"));
      curve(x - 6 * k, y - 9 * k, x - 7 * k, y, x - 2.4 * k, y + 9 * k, "#ffffff");
      curve(x - 8 * k, y - 6 * k, x - 6 * k, y - 15 * k, x + lean, y - 21 * k, "#ffffff");
      curve(x + lean, y - 20 * k, x + 7 * k, y - 10 * k, x + 7.6 * k, y + 2 * k, "#b9c0d4");
      curve(x + lean * 0.6, y - 18 * k, x + 4 * k, y - 14 * k, x + 6.4 * k, y - 7 * k, "#dce2ee");
    });
    part(() => {
      seg(x + 1, y - 7 * k, x + 1, y + 7 * k, 2.6 * k, 3 * k, M(YEL, "food"));
      clip(() => {
        for (let j = -9; j <= 8; j++) for (let i = -2; i <= 2; i++) {
          const gx = x + 1 + (i * 1.3 + (j & 1) * 0.65) * k, gy = y + j * 1.05 * k;
          px(gx, gy, "#d99a1c"); px(gx - 0.45, gy - 0.45, "#fff6a8");
        }
      });
    });
    part(() => {
      poly([[x - 9 * k, y + 2 * k], [x - 3 * k, y + 7 * k], [x + 1, y + 8 * k], [x + 9 * k, y + 1], [x + 6 * k, y + 11 * k], [x + 1, y + 16 * k], [x - 6 * k, y + 11 * k]], M(WHT, "soft"), 1.6);
      curve(x - 8 * k, y + 3 * k, x - 3 * k, y + 8 * k, x + 1, y + 9 * k, "#ffffff");
      curve(x + 1, y + 9 * k, x + 5 * k, y + 8 * k, x + 8 * k, y + 2 * k, "#ffffff");
      seg(x + 1, y + 9 * k, x + 1, y + 15 * k, 0.6, 0.6, "#eafa90");
      curve(x - 4 * k, y + 8 * k, x - 3 * k, y + 12 * k, x, y + 15 * k, "#b9c0d4");
    });
  }
  const plants = [-1, 0, 1].map(s => bake(() => {
    leaf(27, 52, 9, 38, 10 + s, 12, 8);
    leaf(40, 52, 58, 36, 56 + s, 10, 8);
    leaf(34, 52, 36, 28, 27 - s, 8, 6);
    flower(25 + s, 37, 1, -2);
    flower(46 - s, 42, 0.72, 2);
  }));

  function scene(f, ph) {
    stamp(water);
    clip(() => {
      // 映り
      for (let y = 53; y < 62; y += 0.75) {
        const off = 1.6 * Math.sin(ph * 2 + y * 1.1), r = Math.round((y - 53) / 0.75);
        if (r % 3 === 0) line(22 + off, y, 31 + off - (y - 53), y, "#dce2ee");
        else if (r % 3 === 1) { line(44 - off, y, 50 - off - (y - 53) / 2, y, "#bee6f6"); line(14 + off, y, 20 + off, y, "#2f9444"); }
        else line(33 + off, y, 40 + off - (y - 53) / 3, y, "#2f9444");
      }
      // 波紋
      for (let k = 0; k < 2; k++) {
        const t = ((f + k * 24) % 48) / 48, rx = 8 + 19 * t, ry = 2 + 5.6 * t;
        for (let a = 0; a < 120; a++) {
          if ((a % 30) > 20) continue;
          px(34 + rx * Math.cos(a * TAU / 120), 54 + ry * Math.sin(a * TAU / 120), t < 0.6 ? "#e8faff" : "#96d6ee");
        }
      }
    });
    stamp(plants[Math.round(Math.sin(ph)) + 1]);
    if (f % 24 < 10) sparkle(53, 56, f % 24 < 3 || f % 24 > 6 ? 1 : 2, "#bee6f6", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skunk_cabbage_hi;
},
function(){
const ceviche_hi = (() => {
  // セビーチェ　12fps・48コマ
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
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const LIM = ["#4a6b14","#739a1c","#9cc428","#c4e444","#eafa90"];
  const SKY = ["#4a7fa8","#6fa9cc","#96cce6","#bee6f6","#e8faff"];
  const PUR = ["#3a1650","#5e2474","#86389a","#b25cbc","#e098e0"];

  const dish = bake(() => {
    part(() => {
      ell(33, 59, 15, 3.6, M(SKY, "soft", true));
      seg(33, 48, 33, 57, 2.6, 2.6, M(SKY, null));
      ell(33, 50, 4, 2.4, M(SKY, null, true));
      line(32, 49, 32, 57, "#ffffff");
      curve(20, 59, 33, 63.4, 46, 59, "#6fa9cc");
    });
    part(() => {
      poly([[9, 32], [57, 32], [54, 40], [47, 46], [39, 49], [27, 49], [19, 46], [12, 40]], M(SKY, "soft"), 2);
      ell(33, 45, 14, 3.4, M(["#9cb878","#bcd49c","#d9e8b0","#e8f2c8","#f8fce4"], "food"));
      curve(12, 36, 14, 41, 20, 45, "#ffffff"); curve(13.6, 36, 15.6, 40, 19, 43, "#e8faff");
      seg(21, 45, 23, 46, 0.7, 0.7, "#ffffff");
      for (const x of [25, 33, 41, 49]) curve(x, 36, x + (x - 33) * 0.05, 43, x - (x - 33) * 0.3, 48, "#96cce6");
      curve(54, 36, 52, 41, 46, 46, "#4a7fa8");
    });
    part(() => ell(33, 32, 24, 5, M(SKY, null)));
    function cube(x, y, s) {
      part(() => {
        poly([[x, y - s], [x + s + 1, y - s / 2], [x, y], [x - s - 1, y - s / 2]], M(["#d6b890","#ecd9b4","#faf0d4","#fffdf0","#ffffff"], "food"), 1);
        poly([[x - s - 1, y - s / 2], [x, y], [x, y + s], [x - s - 1, y + s / 2]], M(["#c8a47c","#d6b890","#ecd9b4","#f8ead0","#fffdf0"], "food"), 0.8);
        poly([[x, y], [x + s + 1, y - s / 2], [x + s + 1, y + s / 2], [x, y + s]], M(["#9c7858","#b89878","#d6b890","#e8d0ac","#f4e4c8"], "food"), 0.8);
        line(x - s - 0.6, y - s / 2, x, y, "#ffffff"); line(x, y, x + s + 0.6, y - s / 2, "#ffffff");
        curve(x - s, y, x - s / 2, y + 0.6, x - 1, y + s * 0.6, "#fffdf0");
        px(x - 1, y - s * 0.6, "#ffffff"); px(x - 0.5, y - s * 0.6, "#ffffff");
      });
    }
    function onion(x, y, dx, dy) {
      part(() => {
        bez(x, y, x + dx, y - dy, x + dx * 2, y + 1, 1.3, 1.3, M(PUR, "soft"));
        curve(x + 1, y, x + dx, y - dy + 2.4, x + dx * 2 - 1, y + 1, "#f4e4f8");
        curve(x, y - 0.6, x + dx, y - dy - 0.8, x + dx * 2, y + 0.4, "#e098e0", 2);
      });
    }
    part(() => ell(33, 31, 20, 6, M(["#739a1c","#9cc428","#c4e444","#d8ee98","#eef8c8"], "food")));
    cube(22, 27, 5); cube(34, 23, 5); cube(45, 27, 5);
    onion(13, 30, 6, 8);
    cube(29, 31, 5); cube(40, 32, 5); cube(17, 33, 4);
    onion(34, 27, 6, 7); onion(43, 34, 5, 6); onion(21, 35, 5, 4);
    for (const [x, y] of [[28, 25], [47, 30], [34, 35]]) part(() => {
      ell(x, y, 2.9, 2.4, M(RED, "soft"));
      ell(x, y, 1.5, 1.2, "#ff9c32");
      px(x - 0.5, y, "#ffe25a"); px(x + 0.6, y - 0.4, "#ffe25a"); px(x + 0.2, y + 0.6, "#ffe25a");
      px(x - 1.8, y - 1.2, "#ffffff");
    });
    for (const [x, y] of [[20, 29], [40, 25], [50, 33], [27, 36]]) part(() => {
      for (const [a, b] of [[-0.9, 0.3], [0.2, -0.9], [0.9, 0.2]]) ell(x + a, y + b, 1.1, 0.9, M(GRN, "leaf"));
      line(x - 0.6, y + 1, x + 0.6, y - 0.6, "#a4e270");
    });
    // 器の手前の縁
    const rim = [];
    for (let k = 0; k <= 40; k++) {
      const x = 9 + k * 1.2;
      rim.push([x, 32 + 5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 33) / 24, 2)))]);
    }
    tube(rim, 0.85, 0.85, M(SKY, null));
    for (let k = 0; k < 40; k++) line(rim[k][0], rim[k][1] - 0.4, rim[k + 1][0], rim[k + 1][1] - 0.4, k % 13 === 7 ? "#ffffff" : "#e8faff");
  });

  function scene(f, ph) {
    stamp(dish);
    // 柑橘をしぼる
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : f >= 24 && f < 40 ? Math.sin((f - 24) / 16 * Math.PI) : 0;
    const ly = 12 + sq * 2;
    part(() => {
      const h = 9 - sq * 2.5;
      poly([[34, ly - 1], [56, ly - 8], [57, ly - 4], [53, ly + 4], [46, ly + h - 1], [39, ly + 5]], M(GRN, "pore"), 2);
      poly([[35, ly], [55, ly - 6], [53, ly + 2], [46, ly + h - 2], [39, ly + 4]], M(["#c4e444","#d4ec60","#e4f67c","#eafa90","#fbffd0"], "food"), 0.8);
      line(35.6, ly + 0.2, 54.4, ly - 5.4, "#ffffff");
      for (const [x, y] of [[40, 3.6], [44, h - 2.6], [48, h - 3], [52, 1.6]]) line(45.6, ly - 2, x, ly + y - 0.4, "#ffffff");
      for (const [x, y] of [[42, 1], [47, 2], [50, -1]]) ell(x, ly + y, 1, 1.4, "#c4e444");
    });
    // 滴と跳ね
    for (const st of [6, 30]) {
      const d = (f - st + 48) % 48;
      if (d < 8) {
        const y = ly + 8 + d * 1.5;
        ell(42, y + 0.4, 1.1, 1.3, "#c4e444");
        line(42, y - 2, 42, y - 0.4, "#eafa90");
        px(41.6, y, "#ffffff");
      } else if (d < 16) {
        const k = d - 8;
        dot(42 - k, 24 - k + k * k / 5, "#eafa90"); dot(42 + k, 24 - k + k * k / 5, "#eafa90");
        px(42 - k / 2, 22 - k + k * k / 6, "#c4e444"); px(43 + k / 2, 22 - k + k * k / 6, "#c4e444");
        px(42 - k * 0.8, 25 - k + k * k / 5, "#ffffff"); px(42 + k * 0.8, 25 - k + k * k / 5, "#ffffff");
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
return ceviche_hi;
},
function(){
const sunekosuri_hi = (() => {
  // すねこすり　12fps・48コマ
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
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];
  const FUR = ["#8a5a38", "#b07c4a", "#d0a064", "#e8c488", "#f8e2b0"];
  const fur = M(FUR, "fur"), cream = M(CRM, "fur");

  function hairs(x, y, rx, ry, n, seed, dark, light) {
    for (let k = 0; k < n; k++) {
      const a = h2(k, seed) * TAU, r = Math.sqrt(h2(seed, k + 7)) * 0.9;
      const hx = x + rx * r * Math.cos(a), hy = y + ry * r * Math.sin(a);
      line(hx, hy, hx + (hx - x) * 0.06, hy + 1.6, hy < y ? light : dark);
    }
  }

  function scene(f, ph) {
    const rub = Math.sin(ph * 2);
    const x = 30 + 5 * rub, lean = 3 * rub;
    const sq = Math.abs(rub) * 1.5;
    const tw = Math.sin(ph * 4);
    // 尾
    part(() => {
      bez(x + 14, 46, x + 29, 46 - 4 * tw, x + 22 - lean, 25 - 3 * tw, 4, 6.5, fur);
      ell(x + 22 - lean, 24 - 3 * tw, 5.5, 5.5, cream);
      clip(() => {
        curve(x + 17, 46, x + 27, 45 - 4 * tw, x + 23 - lean, 30 - 3 * tw, "#f8e2b0", 2);
        for (let k = 0; k < 6; k++) line(x + 18 - lean + k * 1.6, 26 - 3 * tw + (k % 3), x + 17 - lean + k * 1.6, 30 - 3 * tw + (k % 2), "#ecd9b4");
      });
    });
    // 耳
    part(() => {
      poly([[x - 18 + lean, 31 + sq], [x - 17 + lean * 2, 10 + sq], [x - 4 + lean, 22 + sq]], fur, 2);
      poly([[x - 15 + lean, 27 + sq], [x - 15 + lean * 2, 15 + sq], [x - 7 + lean, 23 + sq]], M(PNK, "soft"), 1);
      poly([[x + 4 + lean, 21 + sq], [x + 16 + lean * 2, 11 + sq], [x + 17 + lean, 31 + sq]], fur, 2);
      poly([[x + 7 + lean, 22 + sq], [x + 14 + lean * 2, 15 + sq], [x + 14 + lean, 27 + sq]], M(PNK, "soft"), 1);
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) line(x + s * (13 - k * 2) + lean, 27 + sq - k, x + s * (11 - k * 1.6) + lean, 23 + sq - k, "#faeac2");
    });
    // 丸い体
    part(() => {
      ell(x, 40 + sq, 21 + sq, 20 - sq, fur);
      for (let k = 0; k < 30; k++) {
        const a = k * TAU / 30;
        const cx = x + (19.5 + sq) * Math.cos(a), cy = 40 + sq + (18.5 - sq) * Math.sin(a);
        seg(cx, cy, cx + 2.7 * Math.cos(a) - rub * 1.6, cy + 2.7 * Math.sin(a) + 0.6, 1.5, 0.3, fur);
      }
      clip(() => {
        ell(x + lean, 50, 13, 9, cream);
        move(x - 30, sq, () => hairs(30, 40, 20, 19, 70, 3, "#b07c4a", "#f8e2b0"));
        for (const [dx, dy] of [[-10, -12], [-4, -14], [3, -13]]) seg(x + dx + lean, 40 + sq + dy, x + dx + lean + 2, 40 + sq + dy + 3, 0.6, 0.3, "#b07c4a");
        curve(x - 17, 33 + sq, x - 13, 23 + sq, x - 3, 21 + sq, "#f8e2b0");
        for (let k = -3; k <= 3; k++) line(x + lean + k * 3, 56 - Math.abs(k), x + lean + k * 3.4, 58.6 - Math.abs(k), "#ecd9b4");
      });
    });
    // 顔
    const fx = x + lean * 2, fy = 37 + sq;
    const blink = f % 24 > 8 && f % 24 < 16;
    for (const s of [-1, 1]) {
      const ex = fx + s * 8;
      if (blink) {
        tube([[ex - 3, fy + 1], [ex, fy - 2], [ex + 3, fy + 1]], 0.65, 0.65, K);
      } else {
        ell(ex, fy, 3.2, 4, K);
        ell(ex, fy + 1.4, 2.2, 2.2, "#4a2c30");
        ell(ex, fy + 0.6, 1.4, 1.8, "#120c1c");
        ell(ex - 1.1, fy - 1.6, 1.1, 1.2, "#ffffff");
        dot(ex + 1.4, fy + 2.2, "#a9aebf");
      }
      ell(fx + s * 12.4, fy + 6, 3, 1.8, M(PNK, "soft"));
      for (let k = 0; k < 3; k++) line(fx + s * (11.4 + k), fy + 6.6, fx + s * (10.9 + k), fy + 5.2, "#d86488");
    }
    part(() => ell(fx, fy + 7, 6, 4.2, cream));
    ell(fx, fy + 4.7, 1.8, 1.2, K);
    px(fx - 0.6, fy + 4.2, "#a9aebf");
    tube([[fx - 2.6, fy + 7.6], [fx - 1.2, fy + 8.4], [fx, fy + 6.4], [fx + 1.2, fy + 8.4], [fx + 2.6, fy + 7.6]], 0.3, 0.3, K);
    ell(fx, fy + 9.2, 1.1, 0.9, "#d86488");
    for (const s of [-1, 1]) {
      line(fx + s * 5, fy + 6.4, fx + s * 13, fy + 3.8 + rub * 0.6, "#fffdf0");
      line(fx + s * 5, fy + 8, fx + s * 13, fy + 9 + rub * 0.6, "#fffdf0");
    }
    // 前足
    for (const s of [-1, 1]) part(() => {
      const bx = x + s * 9 - lean;
      ell(bx, 58, 6, 4, cream);
      line(bx - 2, 59, bx - 2, 61.6, TAN[1]);
      line(bx + 2, 59, bx + 2, 61.6, TAN[1]);
      curve(bx - 4, 56.6, bx, 54.6, bx + 3, 55.8, "#ffffff");
    });
    // すりすりの線
    if (Math.abs(rub) > 0.6) {
      const s = rub > 0 ? -1 : 1, bx = x + s * 25;
      for (const [dy, l] of [[-4, 4], [2, 6], [8, 3]]) {
        curve(bx, 40 + dy, bx + s * l * 0.5, 39 + dy, bx + s * l, 40 + dy, "#cca06c");
        line(bx, 40.5 + dy, bx + s * l * 0.6, 40.5 + dy, "#e6c592");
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
return sunekosuri_hi;
},
function(){
const jikatabi_hi = (() => {
  // 地下足袋　12fps・48コマ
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

  const CLOTH = ["#1a2350", "#253470", "#344a90", "#4a66ae", "#7894d0"];
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const SLV = ["#5c6076","#80859a","#b9c0d4","#e4e9f4","#ffffff"];
  const cloth = M(CLOTH, "twill");

  function boot(cx, m) {
    const P = pts => pts.map(([x, y]) => [cx + x * m, y]);
    part(() => {
      poly(P([[-8, 10], [8, 10], [9, 32], [13, 44], [14, 52], [-13, 52], [-12, 42], [-8, 32]]), cloth, 2.6);
      poly(P([[-8, 10], [8, 10], [8, 14], [-8, 14]]), M(["#344a90","#4a66ae","#5c7cc0","#7894d0","#a4bce8"], "twill"), 0.9);
      line(cx - 7.4 * m, 11, cx + 7.4 * m, 11, "#a4bce8", 2);
      line(cx - 7.4 * m, 13, cx + 7.4 * m, 13, "#253470", 2);
      // 縫い目としわ
      curve(cx - 5 * m, 16, cx - 4.4 * m, 26, cx - 7 * m, 35, "#7894d0", 2);
      curve(cx + 3 * m, 15, cx + 3.6 * m, 26, cx + 2.4 * m, 36, "#141a3c");
      curve(cx + 4 * m, 15, cx + 4.6 * m, 26, cx + 3.4 * m, 36, "#7894d0", 2);
      curve(cx - 8 * m, 36, cx - 1 * m, 39.6, cx + 5 * m, 37, "#253470");
      curve(cx - 9 * m, 39, cx - 3 * m, 42, cx + 1 * m, 41, "#141a3c");
      curve(cx - 8.6 * m, 40, cx - 3 * m, 43, cx + 1 * m, 42, "#4a66ae");
      curve(cx + 9 * m, 40, cx + 11 * m, 45, cx + 12.6 * m, 51, "#253470");
    });
    // 銀の留め具
    for (let k = 0; k < 4; k++) part(() => {
      const y = 17 + k * 5;
      rect(cx + (m > 0 ? -9 : 6), y, 4, 2.2, M(SLV, "metal"), 0.8);
      px(cx + (m > 0 ? -8.6 : 8.4), y + 0.1, "#ffffff");
      dot(cx + (m > 0 ? -5.6 : 6.4), y + 1.2, "#5c6076");
    });
    // 黒いゴム底と二股のつま先
    for (const toe of [
      [[-13, 49], [-8, 46], [-2, 47], [0, 52], [0, 56], [-13, 56]],
      [[3, 51], [6, 46], [11, 47], [14, 52], [14, 56], [3, 56]]
    ]) {
      const xs = toe.map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs);
      part(() => {
        poly(P(toe), cloth, 2);
        curve(cx + (lo + 2) * m, 50, cx + (lo + 4) * m, 47.6, cx + (lo + 8) * m, 48, "#7894d0");
        line(cx + (lo + 1) * m, 53, cx + (hi - 1) * m, 53, "#7894d0", 2);
      });
      part(() => {
        poly(P([[lo - 1, 54], [hi + 1, 54], [hi + 1, 58], [hi - 1, 61], [lo + 1, 61], [lo - 1, 58]]), M(DRK, "stone"), 1.6);
        line(cx + (lo - 0.4) * m, 55, cx + (hi + 0.4) * m, 55, "#857a92");
        line(cx + (lo - 0.4) * m, 57, cx + (hi + 0.4) * m, 57, "#1b1426");
        for (let x = lo + 1; x < hi; x += 2.4) line(cx + x * m, 58.4, cx + (x + 0.6) * m, 60.4, "#0e0a16");
      });
    }
    seg(cx + 1.5 * m, 45, cx + 1.5 * m, 62, 0.6, 1.2, K);
  }
  const boots = [bake(() => boot(19, 1)), bake(() => boot(48, -1))];

  function scene(f, ph) {
    const up = [Math.max(0, Math.sin(ph * 2)), Math.max(0, -Math.sin(ph * 2))];
    for (let n = 0; n < 2; n++) stamp(boots[n], 0, -up[n] * 5);
    // 土煙
    for (const [st, x] of [[24, 19], [0, 48]]) {
      const d = (f - st + 48) % 48;
      if (d >= 11) continue;
      for (const s of [-1, 1]) {
        const cx = x + s * (12 + d * 0.3), cy = 59 - d * 0.6, r = 1.3 + d * 0.16;
        if (d < 7) part(() => {
          ell(cx, cy, r + 0.6, r, M(TAN, "stone"));
          ell(cx - s * 1.6, cy + 0.8, r * 0.7, r * 0.65, M(TAN, "stone"));
          px(cx - 0.8, cy - 0.8, "#faeac2");
        });
        else {
          dot(cx, cy, "#cca06c"); dot(cx + s, cy - 2, "#e6c592"); dot(cx - 1, cy - 3, "#cca06c");
          px(cx + s * 2, cy - 1, "#a87a50"); px(cx - s, cy + 1, "#e6c592");
        }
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
return jikatabi_hi;
},
function(){
const tenrec_hi = (() => {
  // しましまテンレック　12fps・48コマ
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
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const COAT = ["#140f1c", "#221a2c", "#332840", "#4a3c58", "#6e5e80"];
  const coat = M(COAT, "fur"), leg = M(TAN, "fur");

  function scene(f, ph) {
    const nose = 2.2 * Math.max(0, Math.sin(ph * 2));
    const vib = f % 24 < 14 ? (f % 2 ? 0.9 : -0.9) : 0;
    for (const x of [19, 41]) part(() => seg(x + 4, 47, x + 5, 56, 2.6, 2.2, M(["#5a3a24","#7e5638","#a87a50","#bc8c5c","#cca06c"], "fur")));
    // 背の針毛
    for (let k = 0; k < 19; k++) {
      const a = Math.PI * (1.05 + k * 0.042);
      const x = 27 + 18 * Math.cos(a), y = 41 + 14 * Math.sin(a), L = 7 + (k % 3);
      part(() => {
        seg(x, y, x + L * Math.cos(a) - 3, y + L * Math.sin(a), 1.4, 0.3, k % 2 ? M(YEL, null) : M(COAT, null));
        px(x + L * Math.cos(a) - 3, y + L * Math.sin(a), "#fffdf0");
      });
    }
    // 首の針（震える）
    for (let k = 0; k < 7; k++) {
      const a = -2.25 + k * 0.23;
      const x = 38 + 5 * Math.cos(a), y = 34 + 5 * Math.sin(a), L = 13 + (k % 2) * 3, j = k % 2 ? vib : -vib;
      part(() => {
        const ex = x + L * Math.cos(a) + j, ey = y + L * Math.sin(a);
        seg(x, y, ex, ey, 1.6, 0.35, M(YEL, "soft"));
        seg(x, y, x + 5 * Math.cos(a), y + 5 * Math.sin(a), 1.2, 1, M(COAT, null));
        line(x + 5 * Math.cos(a) - 0.3, y + 5 * Math.sin(a), ex - 0.3, ey, "#fff6a8");
        px(ex, ey, "#fffdf0");
      });
    }
    // 胴と頭
    part(() => {
      ell(27, 42, 20, 14, coat);
      poly([[36, 32], [48, 33], [55, 40], [61, 47 + nose], [58, 51 + nose], [48, 51], [37, 50]], coat, 2);
      clip(() => {
        bez(9, 38, 24, 27, 42, 33, 1.8, 1.8, M(YEL, "fur"));
        bez(9, 46, 25, 39, 43, 43, 1.5, 1.5, M(YEL, "fur"));
        bez(14, 53, 28, 49, 40, 51, 1.1, 1.1, M(["#7a4c10","#a8690f","#d99a1c","#f8c530","#ffe25a"], "fur"));
        bez(40, 34, 49, 38, 60, 48 + nose, 1.4, 0.7, M(YEL, "fur"));
        for (let k = 0; k < 120; k++) {
          const x = 8 + (k * 17 + (k >> 3)) % 40, y = 28 + (k * 11) % 26;
          line(x, y, x - 2, y + 0.9, k % 3 === 0 ? "#6e5e80" : k % 3 === 1 ? "#140f1c" : "#4a3c58");
        }
        for (let k = 0; k < 18; k++) {
          const x = 12 + (k * 13) % 30, y = 31 + (k * 7) % 18;
          line(x, y, x - 2.4, y + 1, "#ffe25a");
        }
      });
    });
    // 顔
    poly([[46, 45], [54, 45], [59, 50 + nose], [50, 51], [44, 49]], M(CRM, "fur"), 1);
    part(() => {
      ell(41, 36, 3.6, 4.2, M(TAN, "fur"));
      ell(41, 37, 1.7, 2.3, M(PNK, "soft"));
    });
    part(() => ell(49, 42, 2.6, 2.8, K));
    if (f % 48 >= 40 && f % 48 < 43) {
      ell(49, 42, 2.8, 3, M(COAT, null));
      curve(46.8, 42, 49, 43.8, 51.2, 42, K);
    } else {
      ell(48.2, 41, 0.9, 1, "#ffffff");
      px(50, 43.2, "#a9aebf");
    }
    part(() => {
      ell(60, 49 + nose, 2.4, 2.4, M(PNK, "pore", true));
      px(60.6, 49.6 + nose, "#a8426a");
    });
    for (const [x0, y0, x1, y1] of [[54, 46, 61, 41], [55, 47, 62, 46], [55, 49, 59, 56], [53, 49, 54, 56]]) curve(x0, y0, (x0 + x1) / 2 + 1, (y0 + y1) / 2 - 1, x1, y1 + nose * 0.4, "#d5d9e4");
    // 手前の足
    for (const x of [16, 36]) part(() => {
      seg(x, 50, x + 1, 57, 3.2, 2.6, leg);
      seg(x + 1, 58, x + 4, 58, 1.8, 1.6, leg);
      for (let k = 0; k < 3; k++) line(x + 2 + k * 1.3, 58.6, x + 2.8 + k * 1.3, 60, "#3e1f1c");
    });
    // 音の線
    if (f % 24 < 14) {
      const r = 4 + (f % 8);
      for (let a = -1.9; a <= -0.7; a += 0.045) {
        if (Math.abs(a + 1.3) < 0.12) continue;
        px(43 + (14 + r) * Math.cos(a), 33 + (14 + r) * Math.sin(a), "#d99a1c");
        px(43 + (13.4 + r) * Math.cos(a), 33 + (13.4 + r) * Math.sin(a), "#f8c530");
      }
    }
    // 鼻先で探る
    if (nose >= 1.5) { dot(61, 56, "#a87a50"); dot(58, 58, "#cca06c"); dot(62, 53, "#cca06c"); px(64, 55, "#e6c592"); px(60, 59, "#a87a50"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tenrec_hi;
},
function(){
const injera_platter_hi = (() => {
  // インジェラの大皿料理　12fps・48コマ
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
  const RED = ["#6e0f1e","#a3162a","#d02432","#ec3d3c","#ff7a64"];
  const ORG = ["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffc56a"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const LIM = ["#4a6b14","#739a1c","#9cc428","#c4e444","#eafa90"];
  const PUR = ["#3a1650","#5e2474","#86389a","#b25cbc","#e098e0"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];
  const INJ = ["#6a5446", "#8a705c", "#a89078", "#c2ac92", "#dccab0"];

  // 薄焼き特有の気泡
  function eyes(x, y, rx, ry, n, seed) {
    for (let k = 0; k < n; k++) {
      const a = h2(k, seed) * TAU, r = Math.sqrt(h2(seed, k + 3));
      const hx = x + rx * r * Math.cos(a), hy = y + ry * r * Math.sin(a);
      px(hx, hy, "#8a705c");
      if (k % 2) px(hx + 0.45, hy, "#6a5446");
      px(hx, hy + 0.45, "#dccab0");
    }
  }
  const platter = bake(() => {
    part(() => {
      ell(33, 44, 31, 17, M(BRN, "wood"));
      ell(33, 42, 30, 15.5, M(WOOD, "wood"));
      clip(() => { curve(5, 42, 8, 29, 30, 27, "#fbd994"); curve(12, 55, 33, 61, 56, 54, "#a9672e"); });
    });
    part(() => {
      ell(33, 41, 28, 14, M(INJ, "pore"));
      clip(() => eyes(33, 41, 27, 13, 300, 5));
    });
    function stew(x, y, rx, ry, list, bits) {
      part(() => {
        ell(x, y, rx, ry, M(list, "food"));
        ell(x - 2, y - 2, rx * 0.55, ry * 0.6, M(list, "food"));
        for (let k = 0; k < bits.length; k++) {
          const bx = x + (k % 3 - 1) * rx * 0.45, by = y + ((k * 3) % 5) - 2;
          ell(bx, by, 1.9, 1.5, list[0]);
          ell(bx - 0.2, by - 0.3, 1.6, 1.2, M(bits[k], null));
          px(bx - 0.9, by - 0.9, "#fff6a8");
        }
        for (let k = 0; k < 10; k++) px(x + (h2(k, x | 0) - 0.5) * rx * 1.5, y + (h2(x | 0, k + 9) - 0.5) * ry * 1.3, list[4]);
      });
    }
    stew(33, 32, 9, 5, RED, [RED, ORG, RED, ORG]);
    stew(17, 38, 8, 5, YEL, [YEL, ORG, YEL]);
    stew(49, 38, 8, 5, GRN, [GRN, LIM, GRN]);
    stew(21, 49, 8, 5, ORG, [ORG, BRN, YEL]);
    stew(33, 41, 7, 4.5, CRM, [CRM, GRN, RED]);
    stew(45, 49, 8, 5, BRN, [BRN, RED, WOOD]);
    stew(33, 50, 6, 3.6, PUR, [PUR, RED]);
  });
  const inj = M(INJ, "pore");

  function scene(f, ph) {
    stamp(platter);
    // ちぎった薄焼きで具を包んで持ち上げる
    const up = 9 * Math.max(0, Math.sin(ph - 0.3));
    const x = 49, y = 22 - up;
    move(0, -up, () => {
      part(() => {
        poly([[x - 9, 21], [x - 3, 17], [x + 3, 19], [x + 10, 17], [x + 11, 25], [x + 5, 32], [x - 4, 31], [x - 10, 27]], inj, 2);
        clip(() => eyes(x, 24, 9, 6, 40, 11));
      });
      part(() => {
        ell(x, 21, 6, 3.6, M(RED, "food"));
        ell(x - 2, 20, 2, 1.6, M(ORG, "food"));
        ell(x + 3, 22, 2, 1.6, M(GRN, "food"));
        px(x - 2.6, 19.2, "#fff6a8"); px(x + 2.4, 21.2, "#eafa90");
      });
      part(() => {
        poly([[x - 10, 24], [x - 4, 22], [x + 4, 25], [x + 8, 30], [x + 3, 33], [x - 5, 32]], inj, 2);
        clip(() => eyes(x - 1, 28, 8, 4.6, 36, 17));
        curve(x - 9, 24, x - 2, 22.6, x + 7, 29, "#dccab0");
      });
    });
    px(x + 6, y + 12 + up * 0.5, "#d02432");
    // 湯気
    for (const [sx, p] of [[11, 0], [27, 2.2], [39, 4]]) {
      for (let k = 0; k < 14; k++) {
        const yy = 25 - k * 0.7 - ((f + Math.round(p * 7)) % 12);
        if (yy > 6 && k % 6 < 4) {
          const xx = sx + 2 * Math.sin(yy * 0.45 + ph + p);
          px(xx, yy, "#a9aebf"); px(xx + 0.45, yy, "#d5d9e4");
        }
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
return injera_platter_hi;
},
function(){
const welder_hi = (() => {
  // 火花を散らす溶接工　12fps・48コマ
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
  const SKIN = ["#9c5040","#c8765a","#eaa078","#fac49a","#ffe4c4"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const NVY = ["#141a3c","#1f2a58","#2d3e78","#415a9c","#6b86c4"];
  const SHIRT = ["#2b4668","#385d84","#4a78a0","#6696bc","#8cb8d8"];
  const shirt = M(SHIRT, "twill"), pants = M(NVY, "twill");

  const worker = bake(() => {
    part(() => {
      rect(34, 52, 30, 5, M(GRY, "metal"));
      rect(34, 57, 30, 4, M(["#2c2e40","#3f4155","#5c6076","#70758c","#80859a"], "metal"));
      line(34, 52, 63, 52, "#d5d9e4");
      rect(47, 52, 2, 9, GRY[0]);
      for (const x of [36, 40, 56, 61]) { dot(x, 59, "#a9aebf"); px(x, 59.4, "#2c2e40"); }
      for (let k = 0; k < 16; k++) px(35 + (k * 11) % 28, 53.5 + (k * 5) % 7, k % 3 ? "#874a27" : "#d5d9e4");
    });
    part(() => { rect(37, 61, 4, 4, M(DRK, "metal")); rect(58, 61, 4, 4, M(DRK, "metal")); });
    part(() => {
      seg(18, 46, 9, 53, 4.5, 3.6, pants);
      seg(9, 53, 10, 60, 3.4, 3, pants);
      seg(20, 46, 29, 50, 5, 4, pants);
      seg(29, 50, 28, 60, 3.8, 3.2, pants);
      curve(19, 45, 26, 46, 30, 51, "#6b86c4", 2);
      curve(6, 53, 9, 55, 13, 54, "#141a3c");
    });
    part(() => {
      for (const x of [12, 31]) {
        ell(x, 62, 6, 3, M(BRN, "pore"));
        line(x - 5, 63.4, x + 5, 63.4, "#1b1426");
        curve(x - 3, 60.4, x, 59.6, x + 3, 60.4, "#d2964e");
      }
    });
    part(() => {
      seg(16, 43, 26, 29, 8.5, 9, shirt);
      curve(12, 41, 15, 32, 22, 25, "#8cb8d8");
      curve(12, 45, 17, 44, 19, 40, "#2b4668");
    });
    // 革の前掛け
    part(() => {
      poly([[22, 27], [33, 31], [31, 44], [33, 54], [20, 55], [17, 44]], M(BRN, "pore"), 1.8);
      seg(23, 31, 29, 33, 0.6, 0.6, BRN[4]);
      rect(21, 45, 9, 1.2, BRN[1]);
      line(23, 29, 31.6, 32.4, "#d2964e", 2); line(31.4, 34, 30, 44, "#d2964e", 2);
      line(30.4, 45, 31.8, 53, "#d2964e", 2); line(21, 53.4, 31, 52.4, "#d2964e", 2);
      line(18.6, 44, 21, 53.6, "#d2964e", 2);
      curve(21, 47, 24, 52, 28, 47.6, "#3e1f1c"); line(21, 47, 28, 47.6, "#d2964e");
      dot(23, 30, "#d5d9e4"); dot(31, 33, "#d5d9e4");
    });
    part(() => {
      ell(29, 19, 8.5, 8.5, M(SKIN, "soft"));
      ell(25, 16, 8, 6, M(BRN, "fur"));
      for (let k = 0; k < 6; k++) curve(19 + k * 2, 17 + (k % 2), 20 + k * 2, 11.6, 25 + k * 2, 11.4, k % 2 ? "#d2964e" : "#60301f");
      ell(23, 21, 1.8, 2.2, M(SKIN, null)); px(23, 21, "#9c5040");
    });
  });
  const arm = bake(() => {
    part(() => {
      seg(26, 32, 30, 42, 3.8, 3.2, shirt);
      seg(30, 42, 38, 42, 3.2, 2.8, shirt);
      curve(24, 33, 26, 40, 29, 44.4, "#8cb8d8");
      line(36, 39.6, 36, 44.6, "#2b4668");
      ell(40, 43, 3.6, 3.4, M(WOOD, "pore"));
      curve(38, 42, 40, 41, 43, 43, "#7a4420");
      curve(38, 44, 40, 43.4, 42.4, 45, "#7a4420");
    });
    part(() => { seg(40, 43, 44, 47, 1.6, 1.4, M(GRY, "metal")); seg(44, 47, 47, 50, 0.6, 0.6, M(GRY, null)); });
  });

  function mask(flash) {
    part(() => {
      poly([[28, 10], [38, 12], [43, 21], [40, 31], [30, 29], [27, 19]], M(DRK, "soft"), 2.4);
      poly([[31.4, 16.4], [41.6, 18.6], [41.6, 23.6], [31.4, 22.6]], "#1b1426");
      poly([[32, 17], [41, 19], [41, 23], [32, 22]], flash ? "#7fdcb4" : "#1d7f78");
      line(33, 18, 36.4, 18.8, "#e8faff"); line(33, 19, 34.6, 19.4, "#e8faff");
      line(37.6, 21.6, 40, 22, flash ? "#e8faff" : "#32a890");
      ell(30, 19, 1.7, 1.7, M(GRY, "metal", true));
      px(30, 19, "#3f4155");
      curve(29, 11, 34, 9.8, 37.6, 12.4, "#857a92");
      curve(37.8, 13, 42, 19, 42.2, 21, "#857a92");
      line(32, 27, 39, 28.4, "#1b1426"); line(32, 25.4, 39.6, 26.8, "#1b1426");
    });
  }
  const masks = [bake(() => mask(false)), bake(() => mask(true))];

  function scene(f, ph) {
    const flash = f % 6 < 3;
    const hx = 47, hy = 50;
    stamp(worker);
    // 溶けた継ぎ目
    ell(45.5, 52.6, 4, 1.1, "#ff9c32");
    line(43, 52.4, 48, 52.4, "#fff6a8");
    stamp(masks[flash ? 1 : 0]);
    stamp(arm);
    // 閃光
    const r = [7, 5, 8, 4, 6, 3][f % 6];
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + (f % 2) * 0.4, len = k % 2 ? r * 0.6 : r;
      line(hx + 2 * Math.cos(a), hy + 2 * Math.sin(a), hx + len * 0.6 * Math.cos(a), hy + len * 0.6 * Math.sin(a), "#e8faff");
      line(hx + len * 0.6 * Math.cos(a), hy + len * 0.6 * Math.sin(a), hx + len * Math.cos(a), hy + len * Math.sin(a), "#4f9eea");
    }
    const R = flash ? 3 : 2.2;
    ell(hx, hy, R, R, "#4f9eea");
    ell(hx, hy, R * 0.75, R * 0.75, "#9ad4ff");
    ell(hx, hy, R * 0.45, R * 0.45, "#ffffff");
    // 火花
    for (let k = 0; k < 18; k++) {
      const t = (f + k * 7) % 16;
      const a = -2.5 + ((k * 5) % 18) * 0.12, v = 1.2 + (k % 4) * 0.35;
      const x = hx + Math.cos(a) * v * t, y = hy + Math.sin(a) * v * t + 0.11 * t * t;
      if (y > 64 || x > 65 || t < 2) continue;
      line(x, y, x - Math.cos(a) * 1.8, y - Math.sin(a) * 1.8 - 0.18 * t, t < 8 ? "#ee7a22" : "#8a3210");
      if (t < 11) dot(x, y, t < 6 ? "#fff6a8" : "#ff9c32");
      else px(x, y, "#c2521a");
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
return welder_hi;
}
]);
