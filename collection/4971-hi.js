window.pixelBatch("4971-hi",[
function(){
const rice_bin_hi = (() => {
  // 米びつと計量カップ　12fps・48コマ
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

  const KIRI = ["#96683c", "#c09058", "#dcb478", "#efd29a", "#fceac0"];
  const RICE = ["#c8bca8", "#e2d8c4", "#f4eee0", "#fffdf4", "#ffffff"];
  const kiri = M(KIRI, "wood"), kiriV = M(KIRI, "woodv"), rice = M(RICE, "soft");

  function grains(x, y, rx, ry, n, seed) {
    for (let k = 0; k < n; k++) {
      const a = h2(k, seed) * TAU, r = Math.sqrt(h2(seed, k + 1)) * 0.94;
      const gx = x + rx * r * Math.cos(a), gy = y + ry * r * Math.sin(a), d = k % 2 ? 0.7 : -0.7;
      line(gx, gy, gx + 0.8, gy + d * 0.5, "#ffffff");
      line(gx, gy + 0.5, gx + 0.8, gy + 0.5 + d * 0.5, "#c8bca8");
    }
  }
  const bin = bake(() => {
    part(() => {
      poly([[7, 14], [42, 7], [44, 29], [9, 34]], kiri, 1.4);
      poly([[10, 16], [40, 10], [41, 26], [12, 31]], M(["#7e5430","#96683c","#c09058","#dcb478","#efd29a"], "wood"), 1.2);
      for (const k of [0, 6, 12]) { line(13, 19 + k * 0.8, 38, 14 + k * 0.8, "#96683c"); line(13, 19.5 + k * 0.8, 38, 14.5 + k * 0.8, "#efd29a"); }
      poly([[21, 11], [29, 9], [30, 12], [22, 14]], M(KIRI, "woodv"), 0.8);
    });
    part(() => {
      poly([[5, 38], [13, 29], [45, 29], [45, 38]], M(["#5e3c20","#7a5030","#96683c","#b0804c","#c09058"], "wood"), 1.2);
      poly([[9, 38], [14, 32], [42, 32], [43, 38]], "#ecd9b4");
      ell(24, 37, 16, 6, rice);
      clip(() => grains(24, 36, 15, 4.4, 90, 2));
    });
    part(() => {
      rect(5, 39, 41, 21, kiri);
      rect(5, 39, 41, 2, M(KIRI, "soft"));
      line(5, 38.8, 45, 38.8, "#fceac0"); line(5, 41, 45, 41, "#96683c");
      rect(42, 41, 4, 19, M(["#6e4828","#96683c","#c09058","#dcb478","#efd29a"], "woodv"), 0.8);
      for (const [x, y, w] of [[10, 45, 22], [16, 49, 24], [8, 54, 18], [30, 56, 10]]) { curve(x, y, x + w / 2, y + 1.4, x + w, y, "#c09058"); curve(x, y + 0.5, x + w / 2, y + 1.9, x + w, y + 0.5, "#fceac0"); }
      ell(33, 45, 2.2, 1.2, "#c09058"); ell(33, 45, 1.1, 0.6, "#96683c");
      for (const x of [8, 40]) for (const y of [43, 55]) { rect(x, y, 2, 2, "#96683c", 0); ell(x + 0.5, y + 0.5, 0.8, 0.8, "#5e3c20"); px(x, y, "#dcb478"); }
    });
    part(() => { rect(7, 60, 7, 3, M(KIRI, "woodv")); rect(37, 60, 7, 3, M(KIRI, "woodv")); });
  });
  const spill = bake(() => {
    part(() => {
      ell(56, 61, 8, 3, rice);
      clip(() => grains(56, 61, 7.4, 2.4, 28, 7));
    });
    for (let k = 0; k < 8; k++) ell(47 + k * 2.3, 62.6 - (k % 3) * 0.5, 0.6, 0.4, "#c8bca8");
  });

  function scene(f, ph) {
    stamp(bin);
    const s = Math.sin(ph), mx = 48 + 4 * s, my = 29 - 3 * Math.cos(ph);
    const pour = f >= 8 && f < 36;
    const tilt = pour ? 3 * Math.sin((f - 8) / 28 * Math.PI) : 0;
    part(() => {
      poly([[mx - 9, my - 3 + tilt], [mx - 2, my - 7], [mx + 11, my - 5 - tilt], [mx + 4, my - 1]], M(["#5e3c20","#7a5030","#96683c","#b0804c","#c09058"], "wood"), 1);
      ell(mx + 1, my - 5, 7, 3.6, rice);
      clip(() => move(mx - 48, my - 29, () => grains(49, 23.6, 6, 2.6, 26, 13)));
    });
    part(() => {
      poly([[mx - 9, my - 3 + tilt], [mx + 4, my - 1], [mx + 4, my + 10], [mx - 9, my + 8 + tilt]], kiri, 1.2);
      poly([[mx + 4, my - 1], [mx + 11, my - 5 - tilt], [mx + 11, my + 5 - tilt], [mx + 4, my + 10]], M(["#6e4828","#96683c","#c09058","#dcb478","#efd29a"], "wood"), 1);
      line(mx - 9, my - 3 + tilt, mx + 3.6, my - 1, "#fceac0");
      line(mx + 4, my - 1, mx + 11, my - 5 - tilt, "#efd29a");
      for (const y of [1, 4, 7]) {
        line(mx - 9, my - 3 + tilt + y * 1.4, mx - 6.6, my - 2.6 + tilt * 0.8 + y * 1.4, "#96683c");
        line(mx + 1.4, my - 1.4 + y * 1.4, mx + 3.8, my - 1 + y * 1.4, "#96683c");
      }
    });
    if (pour) for (let k = 0; k < 34; k++) {
      const t = ((f * 2 + k * 22 / 34 * 3) % 22) / 22;
      const x = mx - 9 - 5 * t + (k % 3) - 1, y = my - 1 + tilt + t * t * (37 - my);
      line(x, y, x + 0.4, y + 0.9, "#ffffff"); px(x + 0.45, y, "#e2d8c4"); px(x + 0.45, y + 0.45, "#c8bca8");
    }
    stamp(spill);
    if (f % 24 < 6) sparkle(18, 35, f % 24 < 2 || f % 24 > 3 ? 1 : 2, "#fff6a8", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    out.fill(0);
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rice_bin_hi;
},
function(){
const durability_break_hi = (() => {
  // 耐久度ひび割れ印　12fps・48コマ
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

  const ORG = ["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffc56a"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];
  const stone = M(GRY, "stone");

  function panel(on) {
    part(() => {
      rect(6, 9, 57, 50, stone, 2.4);
      line(6, 9, 62, 9, "#d5d9e4"); line(6, 58, 62, 58, "#3f4155");
    });
    part(() => {
      const c = on ? ["#4a1810","#6a2414","#8a3a1c","#a04a22","#b8602c"] : ["#181c30","#222842","#2c3452","#384264","#465278"];
      rect(11, 14, 47, 40, M(c, "stone"), 2);
      for (let x = 14; x < 56; x += 5) for (let y = 17; y < 52; y += 5) px(x, y, c[4]);
    });
    for (const [x, y] of [[8, 11], [59, 11], [8, 55], [59, 55]]) {
      ell(x + 0.5, y + 0.5, 1.5, 1.5, M(GRY, "metal", true));
      line(x - 0.2, y + 1.2, x + 1.2, y - 0.2, "#3f4155");
    }
    part(() => {
      seg(18, 47, 25, 40, 1.8, 1.8, M(WOOD, "wood"));
      for (let k = 0; k < 4; k++) line(18.4 + k * 1.6, 44.6 - k * 1.6, 20.4 + k * 1.6, 46.6 - k * 1.6, "#7a4420");
      ell(17, 48, 2.6, 2.6, M(GLD, "metal", true));
    });
    part(() => {
      poly([[23, 39], [48, 14], [55, 16], [53, 21], [28, 45]], M(WHT, "metal"), 1.2);
      poly([[26, 42], [53, 16], [53, 21], [28, 45]], M(["#5c6076","#70758c","#8e93ad","#a4aac0","#b9c0d4"], "metal"), 0);
      line(26, 41, 51, 17, "#ffffff");
      line(27, 43.6, 52, 20, "#d5d9e4");
    });
    part(() => { seg(20, 35, 31, 47, 2, 2, M(GLD, "metal")); ell(25.5, 41, 1.4, 1.4, M(ORG, null, true)); });
    part(() => {
      poly([[29, 28], [54, 28], [54, 39], [49, 47], [41.5, 53], [34, 47], [29, 39]], M(GLD, "metal"), 1.6);
      poly([[32, 31], [51, 31], [51, 39], [47, 45], [41.5, 49], [36, 45], [32, 39]], M(BLU, "metal"), 1.4);
      rect(40, 33, 4, 13, M(WHT, "metal"), 0.8); rect(35, 37, 14, 4, M(WHT, "metal"), 0.8);
      rect(40.6, 37.6, 2.8, 2.8, "#f4f6fb", 0);
      for (const [x, y] of [[30.6, 29.6], [52.4, 29.6], [30.6, 38], [52.4, 38], [41.5, 51]]) { ell(x, y, 0.8, 0.8, "#fff4a4"); }
      line(33, 32, 33, 38.6, "#9ad4ff");
    });
  }
  const panels = [bake(() => panel(false)), bake(() => panel(true))];
  const SHARDS = [[-20, 50, -0.2, 0, 3], [-6, 55, -0.1, 5, 2], [14, 55, 0.2, 2, 3], [24, 45, 0.25, 8, 1]];

  function scene(f, ph) {
    const on = f % 12 < 6 && f >= 16;
    const grow = clamp(f / 24, 0, 1);
    const shake = f >= 16 && f < 24 ? (f % 2 ? 1 : -1) : 0;
    const ox = 34 + shake;
    stamp(panels[on ? 1 : 0], shake, 0);
    function crack(pts, amt, w) {
      let total = (pts.length - 1) * amt;
      const path = [[ox + pts[0][0], pts[0][1]]];
      for (let k = 0; k < pts.length - 1 && total > 0; k++, total--) {
        const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], u = Math.min(1, total);
        const ex = x0 + (x1 - x0) * u, ey = y0 + (y1 - y0) * u;
        const mx = x0 + (ex - x0) * 0.5 + (k % 2 ? 1 : -1) * u, my = (y0 + ey) / 2;
        path.push([ox + mx, my], [ox + ex, ey]);
      }
      if (path.length < 2) return;
      for (let k = 0; k < path.length - 1; k++) line(path[k][0] + 1.3, path[k][1], path[k + 1][0] + 1.3, path[k + 1][1], on ? "#ffc56a" : "#e8faff");
      tube(path, w, w * 0.55, K);
    }
    crack([[2, 10], [-2, 19], [4, 25], [-1, 34], [5, 40], [1, 49], [4, 58]], 0.35 + grow * 0.65, 1.1);
    crack([[-1, 34], [-10, 29], [-14, 32], [-23, 27]], clamp(grow * 1.6 - 0.4, 0, 1), 0.75);
    crack([[4, 25], [12, 22], [15, 26], [25, 23]], clamp(grow * 1.6 - 0.6, 0, 1), 0.75);
    if (on) {
      for (const [y, c] of [[8.8, ORG[3]], [9.6, ORG[4]], [57.4, ORG[1]], [58.2, ORG[2]]]) rect(ox - 28, y, 57, 0.9, c, 0);
      for (const [x, c] of [[-28, ORG[3]], [-27.2, ORG[4]], [27.2, ORG[1]], [28, ORG[2]]]) rect(ox + x, 9, 0.9, 50, c, 0);
    }
    part(() => {
      poly([[ox - 16, 10.6], [ox - 7.6, 25.4], [ox - 24.4, 25.4]], M(on ? YEL : ORG, "soft"), 1.6);
    });
    rect(ox - 17, 15.6, 2, 5.6, K, 0); ell(ox - 16, 23, 1.2, 1.2, K);
    if (f >= 18) {
      const t = f - 18;
      for (const [x, y, vx, d, c] of SHARDS) {
        const u = t - d;
        if (u < 0) continue;
        const py = y + 0.08 * u * u, qx = ox + x + vx * u;
        if (py > 61) continue;
        part(() => {
          poly([[qx - 2.5, py - 1], [qx + 1, py - 3], [qx + 3, py + 1], [qx - 1, py + 3]], c > 1 ? stone : M(["#2c2e40","#3f4155","#5c6076","#80859a","#a9aebf"], "stone"), 1);
          line(qx - 2, py - 1, qx + 0.8, py - 2.6, "#d5d9e4");
        });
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
return durability_break_hi;
},
function(){
const feather_star_hi = (() => {
  // ウミシダ　12fps・48コマ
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
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const cx = 34, cy = 38;

  const rock = bake(() => {
    part(() => {
      ell(34, 58, 15, 6, M(DRK, "stone"));
    });
    part(() => { ell(27, 58, 6, 4, M(GRY, "stone")); ell(42, 59, 5, 3.5, M(GRY, "stone")); curve(22, 57, 25, 54.6, 30, 55.4, "#d5d9e4"); });
    part(() => { for (const [x, y] of [[21, 61], [36, 62], [47, 60]]) ell(x, y, 2.4, 1.6, M(DRK, "stone")); });
  });
  const barbRed = M(RED, null), barbYel = M(YEL, null), stemRed = M(RED, "scale"), stemYel = M(YEL, "scale");

  function arm(f, ph, a, len, i, stem, barb, tip) {
    const wave = Math.sin(ph * 2 + (i % 2 ? Math.PI : 0) + i * 0.25) * 0.28;
    const mx = cx + Math.cos(a - wave) * len * 0.6, my = cy + Math.sin(a - wave) * len * 0.6;
    const tx = cx + Math.cos(a + wave) * len, ty = cy + Math.sin(a + wave) * len;
    part(() => {
      for (let k = 3; k <= 19; k++) {
        const t = k / 20, u = 1 - t;
        const x = u * u * cx + 2 * u * t * mx + t * t * tx, y = u * u * cy + 2 * u * t * my + t * t * ty;
        const dx = u * (mx - cx) + t * (tx - mx), dy = u * (my - cy) + t * (ty - my), d = Math.hypot(dx, dy) || 1;
        const nx = -dy / d, ny = dx / d, fx = dx / d, fy = dy / d, L = (k % 2 ? 6.4 : 5.4) * (1 - t * 0.55);
        for (const s of [-1, 1]) {
          const ex = x + (nx * s + fx * 0.75) * L, ey = y + (ny * s + fy * 0.75) * L;
          seg(x, y, ex, ey, 0.55, 0.28, barb);
          if (k % 3 === 0) px(ex, ey, tip);
        }
      }
      bez(cx, cy, mx, my, tx, ty, 1.8, 0.7, stem);
      curve(cx - 0.4, cy - 0.4, mx - 0.4, my - 0.4, tx, ty, tip, 2);
    });
  }

  function scene(f, ph) {
    stamp(rock);
    for (const s of [-1, 1]) for (const k of [0, 1]) part(() => {
      const ex = cx + s * (5 + k * 7), ey = 56 - k, qx = cx + s * (10 + k * 6), qy = cy + 8 + k * 3;
      bez(cx, cy + 5, qx, qy, ex, ey, 1.6, 0.7, M(ORG, "scale"));
    });
    const A = [-3.34, -2.8, -2.25, -1.8, -1.34, -0.89, -0.34, 0.2];
    for (const i of [1, 3, 4, 6]) arm(f, ph, A[i], i === 3 || i === 4 ? 27 : 26, i, stemRed, barbRed, "#ffc56a");
    for (const i of [0, 2, 5, 7]) arm(f, ph, A[i], i === 0 || i === 7 ? 25 : 28, i, stemYel, barbYel, "#fff6a8");
    part(() => {
      ell(cx, cy + 2, 7, 6, M(ORG, "pore"));
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10;
        line(cx + 1.8 * Math.cos(a), cy + 2 + 1.5 * Math.sin(a), cx + 5.4 * Math.cos(a), cy + 2 + 4.5 * Math.sin(a), "#c2521a");
      }
    });
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6;
      ell(cx + 3.6 * Math.cos(a), cy + 2 + 3 * Math.sin(a), 0.9, 0.9, "#fff6a8");
    }
    ell(cx + 0.3, cy + 2, 1.5, 1.2, RED[0]);
    px(cx - 0.3, cy + 1.6, "#ff7a64");
    for (const [x, p] of [[8, 0], [60, 20], [53, 36]]) {
      const y = 58 - ((f + p) % 48) * 1.1;
      const bx = x + Math.sin(ph * 3 + p);
      for (let k = 0; k < 20; k++) px(bx + 2.1 * Math.cos(k * TAU / 20), y + 2.1 * Math.sin(k * TAU / 20), k > 9 && k < 16 ? "#e8faff" : "#6fa9cc");
      dot(bx - 0.6, y - 0.6, "#e8faff");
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
return feather_star_hi;
},
function(){
const jormungandr_hi = (() => {
  // 世界蛇ヨルムンガンド　12fps・48コマ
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
  const TEA = ["#0d3140","#135760","#1d7f78","#32a890","#7fdcb4"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];
  const SEA = ["#0e2430", "#123f46", "#18605c", "#258670", "#54b48c"];
  const WAVE = ["#1c2766", "#27479c", "#3670cc", "#4f9eea", "#9ad4ff"];
  const skin = M(SEA, "scale"), horn = M(CRM, "soft", true);

  function swell(y, amp, shift, list, foam) {
    part(() => {
      const p = [];
      for (let x = 6; x <= 62; x += 2) p.push([x, y + amp * Math.sin(x * 0.28 + shift)]);
      p.push([62, 57], [58, 61], [10, 61], [6, 57]);
      poly(p, M(list, "soft"), 0);
      for (let x = 6.4; x <= 61.6; x += 0.45) {
        const w = Math.sin(x * 0.28 + shift), yy = y + amp * w;
        px(x, yy + 0.5, foam); px(x, yy + 1, foam);
        if (w < -0.6) { px(x, yy + 1.6, foam); px(x, yy + 2.1, foam); px(x, yy, "#ffffff"); px(x, yy + 0.5, "#ffffff"); }
        const v = yy + 4.4 + Math.sin(x * 0.6 - shift);
        if (v < 60 && Math.sin(x * 0.52 + shift * 2) > 0.2) px(x, v, list[3]);
      }
    });
  }
  function coil(x0, y0, x1, y1, x2, y2, r0, r1, scales) {
    part(() => {
      bez(x0, y0, x1, y1, x2, y2, r0, r1, skin);
      curve(x0 - 0.6, y0 - r0 * 0.55, x1 - 0.6, y1 - (r0 + r1) * 0.3, x2 - 0.6, y2 - r1 * 0.55, "#54b48c", 3);
    });
    for (let k = 1; k < 8; k++) {
      const t = k / 8, u = 1 - t;
      scales.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2, r0 + (r1 - r0) * t]);
    }
  }
  const midScales = [];
  const mid = bake(() => {
    coil(38, 56, 50, 21, 60, 54, 6, 4.5, midScales);
    coil(14, 55, 24, 34, 40, 55, 7.5, 6.5, midScales);
  });
  // 揺れ幅は5段階なので、動く胴は先に描いて使い回す
  const sways = [-2, -1, 0, 1, 2].map(sway => {
    const front = [], back = [];
    const tail = bake(() => coil(55, 52, 63, 30, 55 - sway, 24, 4, 1, front));
    const neck = bake(() => {
      coil(15, 55, 5, 44, 14 + sway, 32, 7.5, 7, back);
      coil(14 + sway, 32, 26 + sway, 24, 27 + sway, 16, 7, 6, back);
    });
    return { tail, neck, scales: front.concat(midScales, back) };
  });

  function scene(f, ph) {
    const sway = Math.round(2 * Math.sin(ph));
    const pose = sways[sway + 2];
    swell(46, 3, -ph * 2, WAVE, WAVE[3]);
    stamp(pose.tail);
    stamp(mid);
    stamp(pose.neck);
    pose.scales.forEach(([x, y, r], i) => {
      if (r < 2.5) return;
      const lit = (i - Math.floor(f * 35 / 48) + 70) % 12 < 2;
      const sy = y - r * 0.35, c = lit ? "#d4fff0" : SEA[4];
      line(x - 1.2, sy, x, sy + 1, c); line(x, sy + 1, x + 1.2, sy, c);
      if (lit) { dot(x, sy, "#ffffff"); px(x - 2, sy - 1, "#7fdcb4"); px(x + 2, sy - 1, "#7fdcb4"); }
      line(x + 0.4, y + r * 0.4, x + 2, y + r * 0.4 - 1, SEA[1]);
    });
    part(() => {
      bez(19 + sway, 34, 30 + sway, 28, 31 + sway, 20, 1.7, 1.4, M(["#6c6c38","#9c9c50","#d8d488","#e8e4a0","#f8f4c0"], "soft"));
      for (const [x, y] of qpts(19 + sway, 34, 30 + sway, 28, 31 + sway, 20, 8)) line(x - 1.4, y - 0.6, x + 1.4, y + 0.6, "#9c9c50");
    });
    const hx = 30 + sway * 1.5, hy = 15 + Math.sin(ph * 2);
    const open = f >= 12 && f < 36 ? 3 : 1;
    part(() => {
      poly([[hx - 4, hy - 4], [hx - 19, hy - 9], [hx - 12, hy - 2], [hx - 20, hy + 3], [hx - 5, hy + 5]], M(TEA, "soft"), 1.2);
      line(hx - 18, hy - 8.4, hx - 5, hy - 1, "#7fdcb4"); line(hx - 17, hy - 3, hx - 5, hy, "#135760"); line(hx - 19, hy + 2.6, hx - 5, hy + 1.4, "#7fdcb4");
    });
    part(() => {
      poly([[hx, hy + 4], [hx + 17, hy + 5 + open], [hx + 15, hy + 8 + open], [hx + 1, hy + 10]], skin, 1.4);
      line(hx + 2, hy + 9, hx + 14, hy + 7.6 + open, "#d8d488");
    });
    if (open > 1) {
      rect(hx + 4, hy + 4.4, 11, open - 0.4, RED[1], 0);
      line(hx + 4, hy + 6.6, hx + 13, hy + 6.6, RED[0]);
    }
    part(() => {
      poly([[hx - 8, hy - 2], [hx - 3, hy - 8], [hx + 7, hy - 7], [hx + 19, hy - 1], [hx + 19, hy + 3], [hx + 7, hy + 5], [hx - 4, hy + 6]], skin, 2.4);
      curve(hx - 3, hy - 6.6, hx + 3, hy - 7.4, hx + 8, hy - 5.8, "#54b48c");
      curve(hx - 5, hy + 1, hx + 6, hy + 4, hx + 18.4, hy + 2.4, "#0e2430");
      curve(hx - 1, hy + 5, hx - 4, hy + 1, hx - 3, hy - 3, "#0e2430");
    });
    part(() => {
      seg(hx - 1, hy - 7, hx - 8, hy - 11, 2, 0.4, horn);
      for (const k of [0.3, 0.55]) line(hx - 1 - 7 * k - 1, hy - 7 - 4 * k + 1.4, hx - 1 - 7 * k + 1, hy - 7 - 4 * k - 1.4, "#b08c68");
    });
    part(() => ell(hx + 4, hy - 2, 3.2, 2.6, M(YEL, null)));
    ell(hx + 4.6, hy - 2, 0.7, 2, K);
    px(hx + 3, hy - 3.2, "#ffffff"); px(hx + 3.4, hy - 3.2, "#ffffff");
    seg(hx + 1, hy - 5.5, hx + 8, hy - 3.5, 0.7, 0.7, K);
    dot(hx + 16, hy - 1, K); dot(hx + 17.4, hy - 0.6, K);
    for (const x of [8, 11, 14]) poly([[hx + x - 0.9, hy + 3.8], [hx + x + 0.9, hy + 4], [hx + x, hy + 6.6]], "#ffffff");
    if (open > 1) {
      const t = f % 8 < 4 ? 1 : 0;
      seg(hx + 15, hy + 5.4, hx + 21, hy + 6.4 + t, 0.6, 0.5, RED[3]);
      line(hx + 21, hy + 6.4 + t, hx + 23.4, hy + 5 + t, RED[3]);
      line(hx + 21, hy + 6.4 + t, hx + 23.4, hy + 8 + t, RED[3]);
    }
    swell(54, 2.6, ph * 2, ["#27479c","#3670cc","#4f9eea","#6cbcf0","#9ad4ff"], "#c8ecff");
    for (const [x, p] of [[16, 0], [33, 16], [52, 32]]) {
      const t = (f + p) % 24;
      if (t >= 14) continue;
      for (let k = -4; k <= 4; k++) {
        const qx = x + k * (0.6 + t * 0.15), qy = 53 - t * (1.6 - Math.abs(k) * 0.15) + t * t * 0.09;
        if (qy >= 62) continue;
        if (t < 8) { dot(qx, qy, "#ffffff"); px(qx, qy + 1, "#9ad4ff"); }
        else px(qx, qy, "#ffffff");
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
return jormungandr_hi;
},
function(){
const baby_rompers_hi = (() => {
  // ベビーロンパース　12fps・48コマ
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
  const ORG = ["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffc56a"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const CLOTH = ["#c49a3c", "#e4be58", "#f8dc7c", "#fef0a8", "#fffcd8"];
  const cloth = M(CLOTH, "cloth"), rib = M(WHT, "cloth");

  const body = bake(() => {
    part(() => {
      poly([[22, 14], [46, 14], [50, 25], [48, 40], [51, 46], [42, 51], [34, 47], [26, 51], [17, 46], [20, 40], [18, 25]], cloth, 2.8);
      line(22, 39, 46, 39, "#e4be58"); line(22, 39.6, 46, 39.6, "#fffcd8", 2);
      curve(21, 27, 24, 32, 23, 37, "#fffcd8");
      curve(46, 26, 43, 31, 45, 37, "#e4be58");
      curve(24, 40, 27, 43, 26, 49, "#e4be58"); curve(44, 40, 41, 43, 42, 49, "#e4be58");
      line(29, 48, 34, 44, "#c49a3c", 2); line(34, 44, 39, 48, "#c49a3c", 2);
      for (const s of [-1, 1]) line(34 + s * 12, 17, 34 + s * 11, 37, "#e4be58", 3);
    });
    for (const x of [29, 34, 39]) { ell(x, 45, 1.3, 1.3, M(WHT, null, true)); px(x, 45, "#8e93ad"); }
    ell(34, 13, 7, 4, DRK[2]);
    ell(34, 14.4, 5.6, 2.4, "#c49a3c");
    part(() => { ell(28, 17, 7, 5, rib); });
    part(() => { ell(40, 17, 7, 5, rib); });
    for (let k = 0; k < 4; k++) {
      const y = 19 + (k === 1 || k === 2 ? 2 : 0);
      for (const x of [23 + k * 3, 36 + k * 3]) { ell(x, y, 0.8, 0.8, PNK[2]); px(x - 0.3, y - 0.4, "#ffe0e2"); }
    }
    for (const x of [28, 40]) curve(x - 5.4, 16, x, 23.4, x + 5.4, 16, "#b9c0d4", 2);
  });

  function scene(f, ph) {
    const k1 = Math.sin(ph * 4), k2 = -k1;
    function leg(s, k) {
      const x = 34 + s * 11, ex = x + s * (6 + 3 * k), ey = 54 - 4 * Math.max(0, k);
      part(() => {
        seg(x - s * 1, 43, ex, ey, 8, 6, cloth);
        curve(x + s * 2, 46, x + s * 4, 49, ex - s * 2, ey - 3, "#e4be58");
      });
      part(() => {
        seg(ex - s * 0.5, ey + 1, ex + s * 1.5, ey + 4, 5.8, 5.4, rib);
        for (let i = -4; i <= 4; i += 1.8) line(ex + i, ey - 1.4 + Math.abs(i) * 0.12, ex + i + s * 0.8, ey + 1.4 + Math.abs(i) * 0.12, "#b9c0d4");
      });
      part(() => ell(ex + s * 2, ey + 6, 5, 3.6, M(PNK, "cloth")));
      dot(ex + s * 2 - 1, ey + 5, "#ffffff");
      curve(ex + s * 2 - 3.4, ey + 6.6, ex + s * 2, ey + 8.6, ex + s * 2 + 3.4, ey + 6.6, "#d86488", 2);
    }
    leg(-1, k1); leg(1, k2);
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 11, 22, 34 + s * 23, 31 + k1 * s, 6.5, 5, cloth);
        curve(34 + s * 13, 23.6, 34 + s * 18, 25.6, 34 + s * 22, 30 + k1 * s, "#fffcd8", 2);
      });
      part(() => {
        seg(34 + s * 21, 30 + k1 * s, 34 + s * 24, 33 + k1 * s, 5.2, 5, rib);
        for (let i = -3; i <= 3; i += 1.8) line(34 + s * 22 + i * 0.7, 31 + k1 * s - i * 0.7 * s, 34 + s * 24 + i * 0.7, 33 + k1 * s - i * 0.7 * s, "#b9c0d4");
      });
    }
    stamp(body);
    const p = [], q = [], sc = 7.6 + 0.6 * Math.sin(ph * 4);
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 - Math.PI / 2, r = k % 2 ? sc * 0.5 : sc;
      p.push([34 + r * Math.cos(a), 31 + r * Math.sin(a)]);
      q.push([34 + r * 0.72 * Math.cos(a), 31 + r * 0.72 * Math.sin(a)]);
    }
    part(() => {
      poly(p, M(ORG, "soft"), 1.6);
      for (let k = 0; k < 10; k++) line(q[k][0], q[k][1], q[(k + 1) % 10][0], q[(k + 1) % 10][1], "#ffc56a", 2);
    });
    ell(34, 31, 2.4, 2.4, M(YEL, null));
    dot(33.2, 30.2, "#ffffff");
    if (f % 24 < 12) sparkle(40, 26, [1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 1][f % 24], "#f8c530", "#ffffff");
    if (f % 24 >= 12) { sparkle(9, 13, f % 24 < 16 || f % 24 > 20 ? 1 : 2, "#f8c530", "#fff6a8"); sparkle(59, 11, f % 24 < 18 ? 2 : 1, "#f8c530", "#fff6a8"); }
    if (Math.abs(k1) > 0.7) {
      const s = k1 > 0 ? -1 : 1, x = 34 + s * 27;
      curve(x, 52, x + s * 1.6, 53.6, x + s, 56, "#80859a");
      curve(x + s * 3, 54.6, x + s * 4.2, 57, x + s * 3.4, 59, "#80859a");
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
return baby_rompers_hi;
},
function(){
const meat_pie_hi = (() => {
  // 手のひらミートパイ　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const mott = (a, s) => (u, v, x, y) => (smooth(x * s, y * s) - 0.5) * a;
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function tube(pts, r0, r1, m) {
    const f = asMat(m), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R = Math.max(r0, r1) + 0.2;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (u, v, x, y) => {
        let k = ((u - a[0]) * dx + (v - a[1]) * dy) / l2;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = u - a[0] - dx * k, oy = v - a[1] - dy * k;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * k) / total;
        const r = r0 + (r1 - r0) * t + 0.12, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) return 0;
        return f(u, v, x, y, ox / r, oy / r, Math.sqrt(1 - d), t, (ox * -dy + oy * dx) / Math.sqrt(l2) / r);
      });
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function path(pts, col, th) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, th); }

  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function puff(u, v, r, dark, light, mid) {
    const d = C(dark || "#bfc9e0"), l = C(light || "#ffffff"), m = C(mid || "#e2e8f6");
    const R = r + 0.4;
    area(u - R, v - R, u + R, v + R, (a, b, x, y) => {
      const nx = (a - u) / R, ny = (b - v) / R, q = nx * nx + ny * ny + (smooth(x * 0.45, y * 0.45) - 0.5) * 0.5;
      if (q > 1) return 0;
      if (q > 0.72 && ((x + y) & 1) && nx + ny > 0) return 0;
      const s = nx + ny + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.4;
      return s < -0.35 ? l : s < 0.55 ? m : d;
    });
  }
  function steam(x, y, f, rise, n) {
    for (let i = 0; i < n; i++) {
      const p = ((f / 24) + i / n) % 1;
      const sx = x + Math.sin(p * 6.3 + i * 2) * 2.4, sy = y - p * rise, r = p < 0.65 ? 0.6 + p * 1.9 : (1 - p) * 5.2;
      if (r < 0.3) continue;
      puff(sx, sy, r);
      puff(sx - Math.sin(p * 9 + i) * 1.3, sy + r + 0.5, r * 0.45);
    }
  }

  const DOUGH = ["#6a2e10", "#8e4416", "#b9641d", "#da8c2c", "#f0b145", "#fbd06c", "#ffe9a6"];
  const crust = (u, v, x, y) => (smooth(x * 0.16, y * 0.2) - 0.55) * 0.42 + (noise(x, y) - 0.5) * 0.1 + (noise(x * 3, y * 7) > 0.94 ? 0.16 : 0);
  const base = mk(() => {
    const side = ramp(DOUGH.slice(0, 6));
    poly([[7, 41], [65, 41], [59, 59], [52, 63], [20, 63], [13, 59]], (u, v, x, y) => {
      const q = (u - 36) / 29;
      const rib = Math.sin(Math.asin(Math.max(-1, Math.min(1, q))) * 17);
      return pick(side, 0.66 - Math.abs(q + 0.34) * 0.45 + rib * 0.13 - Math.max(0, v - 55) * 0.035 + crust(u, v, x, y) * 0.5, x, y);
    });
  });
  const rim = mk(() => { ell(36, 40, 30, 8, sh(DOUGH.slice(1, 6), crust, 0.12)); });
  const top = mk(() => { ell(36, 34, 25, 14, sh(DOUGH.slice(1), crust, 0.1)); });
  const deco = mk(() => {
    const bump = sh(DOUGH.slice(2), crust, 0.16);
    const order = [];
    for (let i = 0; i < 18; i++) order.push(i / 18 * TAU);
    order.sort((a, b) => Math.sin(a) - Math.sin(b));
    for (const a of order) {
      const u = 36 + Math.cos(a) * 27, v = 40 + Math.sin(a) * 7;
      grp(() => {
        ell(u, v, 3.3, 2.5, bump);
        ln(u - 0.6, v - 1, u + 0.6, v + 1.4, "#a9581c", 1);
        dot(u - 1.3, v - 1, "#ffe9a6", 2, 1);
      });
    }
  }, false);
  const sauce = mk(() => {
    const pts = [[18, 31], [21, 28], [24, 26], [27, 28], [30, 31], [34, 28], [37, 25], [40, 27], [43, 30], [47, 27], [50, 26], [54, 31]];
    tube(pts, 1.8, 1.8, sh(["#6a0810", "#9c1218", "#cc2620", "#f04a34", "#ff8a62"], mott(0.2, 0.3), 0.08));
    for (const p of [[19, 29.5], [24, 25], [36.6, 24], [49.4, 25]]) { dot(p[0], p[1], "#ffd0b8", 3, 1); dot(p[0] + 1.2, p[1], "#ff9c7c", 1, 1); }
    dot(21, 33, "#cc2620", 3, 2); dot(46, 31.5, "#cc2620", 2, 2);
  });
  const crack = mk(() => {
    poly([[29, 35.5], [33, 37], [35, 38], [39, 35], [42, 37.5], [44, 39], [48, 37], [47, 39.5], [46, 41], [42, 42.5], [38, 39.5], [34, 41.5], [32, 38]], sh(["#2c0c0c", "#4a1a12", "#72301a"], speck(0.7), 0.1));
    for (const c of [[34, 39], [37, 37.5], [43, 40.5], [45, 39]]) ell(c[0], c[1], 1.3, 1, sh(["#5a2012", "#8a3a1a", "#c4622a"], speck(0.4)));
    ln(33, 39, 36, 40, "#e07024", 2); ln(42, 40, 45, 39, "#e07024", 2); dot(34, 39, "#ffc04a", 2, 1); dot(43.4, 39.6, "#ffc04a", 2, 1);
    path([[29, 35], [33, 36.2], [35, 37], [39, 34.2], [44, 38], [48, 36.4]], "#ffe08a", 1);
    path([[24, 36], [27, 38], [26, 40]], "#8e4416", 1); path([[50, 33], [53, 35], [52, 37]], "#8e4416", 1);
  }, false);
  const flakes = mk(() => {
    for (const f of [[30, 23], [19, 34], [44, 23], [23, 30], [52, 36], [31, 33]]) { dot(f[0], f[1], "#fff3bc", 3, 2); dot(f[0] + 1, f[1] + 0.8, "#b9641d", 3, 1); }
    for (const f of [[47, 33], [25, 36], [39, 45], [15, 37], [56, 42]]) { dot(f[0], f[1], "#8e4416", 2, 2); dot(f[0], f[1] + 1, "#fbd06c", 2, 1); }
    ell(25, 28, 3.2, 1.4, sh(["#fbd06c", "#ffe9a6", "#fff8d4"], mott(0.6, 0.4), 0.2));
  }, false);
  const juice = sh(["#8a3410", "#b8501a", "#e87a1e", "#ffa42c", "#ffd66a"], null, 0.1);
  function scene(f, ph) {
    put(base); put(rim); put(top); put(deco); put(sauce); put(crack); put(flakes);
    const len = 3 + Math.min(14, (f % 24) * 0.8);
    grp(() => {
      tube([[41, 40.5], [41.6, 41 + len * 0.6], [42, 41 + len]], 0.9, 1.3, juice);
      ell(42, 41 + len, 1.6, 1.9, juice);
      dot(41.4, 40.4 + len, "#fff0b0", 2, 3);
      dot(40.8, 42, "#ffd66a", 1, D(len * 0.5));
    });
    const s = 2 * Math.sin(ph * 2);
    grp(() => {
      tube([[33, 40], [32.8, 44 + s]], 0.7, 1.1, juice);
      ell(32.8, 44.4 + s, 1.2, 1.4, juice);
      dot(32.4, 43.8 + s, "#fff0b0", 2, 2);
    });
    steam(24, 18, f, 13, 3);
    steam(38, 17, f + 11, 13, 3);
    steam(50, 19, f + 5, 12, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meat_pie_hi;
},
function(){
const piano_bench_hi = (() => {
  // ピアノ椅子　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const woodH = a => (u, v, x, y) => (Math.sin(y * 1.5 + smooth(x * 0.07, y * 0.12) * 9) > 0.72 ? -a : (smooth(x * 0.12, y * 0.8) - 0.5) * a);
  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function rect(x, y, w, h, m) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m); }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function spark(u, v, r, c1, c2) {
    const x = Math.round(px(u)), y = Math.round(px(v)), R = D(r);
    const a = C(c1 || "#ffcf3f"), b = C(c2 || "#fff6c8"), w = C("#ffffff");
    for (let k = 1; k <= R; k++) {
      const c = k > R * 0.6 ? a : b, t = k < R * 0.45 ? 2 : 1;
      stamp(x - k, y, 1, t, c); stamp(x + k, y, 1, t, c); stamp(x, y - k, t, 1, c); stamp(x, y + k, t, 1, c);
    }
    for (let k = 1; k <= R * 0.35; k++) {
      stamp(x - k, y - k, 1, 1, a); stamp(x + k, y - k, 1, 1, a); stamp(x - k, y + k, 1, 1, a); stamp(x + k, y + k, 1, 1, a);
    }
    stamp(x - 1, y - 1, 3, 3, w);
  }

  const LAC = ["#0a0812", "#171423", "#282339", "#3c3654", "#5c5678", "#908cb0"];
  const GOLD = ramp(["#5a3408", "#8a5610", "#c08018", "#eab02e", "#ffdf68", "#fff5b8"]);
  const CHROME = ["#4a4f6a", "#6c7390", "#9aa3be", "#cdd5e8", "#f6f9ff"];
  const FRONT = ramp(LAC.slice(0, 5));
  const chrome = (u0, w) => { const r = ramp(CHROME); return (u, v, x, y) => { const q = (u - u0) / w; return pick(r, 1.02 - Math.abs(q - 0.32) * 1.45 + (q > 0.82 ? 0.3 : 0) + (noise(x * 9, 3) - 0.5) * 0.12, x, y); }; };
  const legs = mk(() => {
    const lac = ramp(LAC.slice(0, 5));
    const leg = u0 => (u, v, x, y) => pick(lac, 0.82 - Math.abs((u - u0 - (65 - v) * 0.3) / 8 - 0.2) * 1.5 + (noise(x * 7, 5) - 0.5) * 0.1, x, y);
    grp(() => { poly([[14, 48], [20, 48], [18, 65], [12, 65]], leg(12)); ln(14.6, 49, 13, 64, "#908cb0", 1); });
    grp(() => { poly([[52, 48], [58, 48], [60, 65], [54, 65]], leg(52)); ln(53.6, 49, 55.6, 64, "#908cb0", 1); });
    grp(() => { box(18.5, 57.5, 52.5, 61, sh(LAC.slice(1, 5), woodH(0.14), 0.1)); ln(19, 58, 52, 58, "#908cb0", 1); });
    for (const u of [15, 57]) grp(() => { box(u - 3.6, 63.6, u + 3.6, 66.4, sh(["#5a3a0c", "#a06c18", "#e0a830", "#ffe278"], speck(0.2), 0.15), 1); });
    grp(() => {
      box(10.5, 45.5, 60.5, 52.5, sh(LAC.slice(0, 5), woodH(0.1), 0.02), 1);
      ln(11, 46, 60, 46, "#908cb0", 2); ln(13, 49.4, 58, 49.4, "#3c3654", 2); ln(13, 50.6, 58, 50.6, "#0a0812", 1);
    });
  }, false);
  const knobs = mk(() => {
    for (const cx of [8, 64]) grp(() => {
      ell(cx, 50, 5, 5, (u, v, x, y, nx, ny, nz) => {
        const a = Math.atan2(ny, nx), r = nx * nx + ny * ny;
        return pick(GOLD, -0.42 * nx - 0.52 * ny + 0.72 * nz + (r > 0.68 ? Math.sin(a * 18) * 0.22 : 0) - (r > 0.5 && r < 0.68 ? 0.3 : 0), x, y);
      });
    });
  }, false);
  const seat = mk(() => {
    grp(() => {
      poly([[14, 19], [58, 19], [65.5, 29], [6.5, 29]], sh(["#14111f", "#221e32", "#282339", "#3c3654", "#544e72"], (u, v, x, y) => (smooth(x * 0.5, y * 0.5) - 0.5) * 0.3 + (noise(x * 3, y * 5) > 0.9 ? 0.2 : 0), 0.2));
      for (let k = 0; k < 4; k++) {
        ln(18 + k * 10, 20, 12 + k * 12, 28, "#0c0a14", 2); ln(19 + k * 10, 20, 13 + k * 12, 28, "#4a4466", 1);
        ln(24 + k * 10, 20, 24 + k * 12, 28, "#0c0a14", 2); ln(25 + k * 10, 20, 25 + k * 12, 28, "#4a4466", 1);
      }
      for (const b of [[22, 22.6], [36, 22.6], [50, 22.6], [17, 26.4], [29, 26.4], [43, 26.4], [55, 26.4]]) {
        ell(b[0], b[1], 1.5, 1.1, sh(["#0a0812", "#3c3654", "#8a86a8", "#e9e4ff"], null, 0.2));
        dot(b[0] - 0.6, b[1] - 0.4, "#ffffff", 1, 1);
      }
      box(6.5, 28.5, 65.5, 36.8, (u, v, x, y) => v < 30 ? C("#8a86a8") : v > 35.2 ? C("#0a0812") : pick(FRONT, 0.55 - (u - 24) * (u - 24) / 2400 + woodH(0.16)(u, v, x, y) + (Math.abs(u - 18 - (v - 32) * 1.4) < 1.6 ? 0.4 : 0), x, y), 1);
      ln(8, 30.4, 64, 30.4, "#56507a", 1);
    });
    for (let k = 10; k <= 62; k += 4) {
      ell(k + 0.5, 32.6, 1.15, 1.15, sh(["#8a5610", "#c98a1c", "#ffdc50", "#fff6b4"], null, 0.25));
      dot(k + 0.1, 32.2, "#ffffff", 1, 1);
    }
    ln(16, 19.8, 30, 19.8, "#c9c4e6", 1); ln(8, 33, 8, 35, "#c9c4e6", 1);
  }, false);
  const post = [mk(() => { rect(18, 34, 5, 24, chrome(17.5, 5)); }, false), mk(() => { rect(50, 34, 5, 24, chrome(49.5, 5)); }, false)];
  function scene(f, ph) {
    const h = D(4 * Math.sin(ph)), hd = h / Z;
    for (const u of [18, 50]) grp(() => {
      box(u - 0.5, 33 + hd, u + 4.5, 50, chrome(u - 0.5, 5));
      for (let v = 36 + hd; v < 46; v += 2.2) { ln(u, v, u + 4, v + 0.5, "#4a4f6a", 1); ln(u, v + 0.6, u + 4, v + 1.1, "#e8eefc", 1); }
      box(u - 1.5, 43.5, u + 5.5, 46, chrome(u - 1.5, 7));
    });
    put(legs); put(knobs);
    for (const cx of [8, 64]) {
      const a = 4 * Math.sin(ph) * 0.55 + (cx > 36 ? 0.5 : 0);
      for (let k = 0; k < 3; k++) {
        const q = a + k * TAU / 3;
        ln(cx, 50, cx + Math.cos(q) * 3.4, 50 + Math.sin(q) * 3.4, "#5a3408", 2);
        dot(cx + Math.cos(q) * 3.4, 50 + Math.sin(q) * 3.4, "#fff5b8", 2, 2);
      }
      ell(cx, 50, 1.3, 1.3, "#8a5610"); dot(cx - 0.3, 49.7, "#fff5b8", 2, 2);
    }
    put(seat, 0, h);
    const s = f % 48;
    if (s < 20) { ln(14 + s * 2, 30.4 + hd, 12 + s * 2, 34 + hd, "#f4f1ff", 2); ln(16.4 + s * 2, 30.4 + hd, 14.4 + s * 2, 34 + hd, "#a8a4cc", 1); }
    if (f % 24 < 6) spark(55, 17 + hd, 2.6, "#b9b0ff", "#e4e0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return piano_bench_hi;
},
function(){
const tire_hopping_hi = (() => {
  // 半分埋めタイヤ遊具　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function tube(pts, r0, r1, m) {
    const f = asMat(m), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R = Math.max(r0, r1) + 0.2;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (u, v, x, y) => {
        let k = ((u - a[0]) * dx + (v - a[1]) * dy) / l2;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = u - a[0] - dx * k, oy = v - a[1] - dy * k;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * k) / total;
        const r = r0 + (r1 - r0) * t + 0.12, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) return 0;
        return f(u, v, x, y, ox / r, oy / r, Math.sqrt(1 - d), t, (ox * -dy + oy * dx) / Math.sqrt(l2) / r);
      });
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function path(pts, col, th) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, th); }

  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function puff(u, v, r, dark, light, mid) {
    const d = C(dark || "#bfc9e0"), l = C(light || "#ffffff"), m = C(mid || "#e2e8f6");
    const R = r + 0.4;
    area(u - R, v - R, u + R, v + R, (a, b, x, y) => {
      const nx = (a - u) / R, ny = (b - v) / R, q = nx * nx + ny * ny + (smooth(x * 0.45, y * 0.45) - 0.5) * 0.5;
      if (q > 1) return 0;
      if (q > 0.72 && ((x + y) & 1) && nx + ny > 0) return 0;
      const s = nx + ny + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.4;
      return s < -0.35 ? l : s < 0.55 ? m : d;
    });
  }

  const SETS = [
    [15, ["#4a0812", "#6e0f1a", "#a81c28", "#dc3438", "#ff6a5a", "#ffb0a0"]],
    [36, ["#5c3604", "#8a5608", "#c58a10", "#f2bb1e", "#ffe04c", "#fff6b0"]],
    [57, ["#0a1e4c", "#0f2f6e", "#1c4ca8", "#2f74dc", "#5aa6ff", "#b6dcff"]]
  ];
  const tires = SETS.map(([cx, col]) => mk(() => {
    const cy = 47, pal = col.map(C), body = ramp(col.slice(1));
    area(cx - 12, cy - 12, cx + 12, 55, (u, v, x, y) => {
      const dx = u - cx, dy = v - cy, r = Math.hypot(dx, dy);
      if (r > 11.6 || r < 4.6) return 0;
      const light = (-dx * 0.55 - dy * 0.83) / r, a = Math.atan2(dy, dx);
      const chip = smooth(x * 0.33 + cx, y * 0.33) > 0.8 && noise(x, y) > 0.35;
      if (r > 9.2) {
        const t = (a + Math.PI) * 4.4 + (r - 9.2) * 0.5;
        if (t - Math.floor(t) < 0.3) return pal[0];
        return pick(body, 0.22 + light * 0.34 + (t - Math.floor(t) < 0.45 ? 0.2 : 0) + speck(0.12)(u, v, x, y), x, y);
      }
      if (r > 8.3) return pal[0];
      if (r > 7.9) return pal[light > 0 ? 4 : 1];
      if (r < 5.3) return pal[light > 0 ? 0 : 4];
      if (r < 5.9) return pal[1];
      if (chip) return C("#3a3444");
      const bulge = Math.sin((r - 5.9) / 2 * Math.PI) * 0.16;
      return pick(body, 0.4 + light * 0.42 + bulge + (smooth(x * 0.2, y * 0.2) - 0.5) * 0.16, x, y);
    });
    ell(cx, cy, 4.5, 4.5, (u, v, x, y, nx, ny) => ny + nx > 0.5 ? C("#4a3444") : C("#1c1220"));
    path([[cx - 6.4, cy - 2.4], [cx - 5.2, cy - 4.6], [cx - 3, cy - 6.4]], col[5], 2);
    dot(cx - 7, cy - 0.4, col[5], 2, 2); dot(cx - 1, cy - 7.2, col[5], 3, 1);
  }));
  const SOIL = ["#3e2014", "#5a3320", "#7d4b2a", "#a66b39", "#c98f52", "#e4b470"];
  const ground = mk(() => {
    const soil = ramp(SOIL);
    grp(() => {
      poly([[3, 54], [6, 50], [12, 52], [20, 49], [27, 53], [33, 50], [40, 52], [48, 49], [56, 53], [63, 50], [68, 54], [67, 62.5], [4, 62.5]], (u, v, x, y) => pick(soil, 0.95 - (v - 50) * 0.062 + (smooth(x * 0.22, y * 0.3) - 0.5) * 0.45 + speck(0.3)(u, v, x, y), x, y));
    });
    for (const [u, v] of [[10, 56], [19, 59], [28, 55], [37, 58], [46, 56], [53, 60], [61, 55], [31, 60], [15, 54], [42, 61], [8, 60], [58, 59]]) {
      ell(u, v, 1.5, 1, sh(["#5a3320", "#8a6a52", "#c4a484", "#ecd4b4"], speck(0.3), 0.15));
      dot(u + 0.8, v + 1.2, "#3e2014", 3, 1);
    }
    for (const [u, v] of [[5, 49.5], [26, 50.5], [47, 49.5], [66, 50.5]]) grp(() => {
      tube([[u, v + 0.5], [u - 0.4, v - 3.6]], 0.55, 0.15, "#4f9a3a");
      tube([[u + 0.6, v + 0.5], [u + 2.4, v - 2.6]], 0.55, 0.15, "#7ac84e");
      tube([[u, v + 0.5], [u - 2, v - 1.8]], 0.5, 0.15, "#64b044");
    });
  }, false);
  function scene(f, ph) {
    const hop = i => {
      const t = (f - i * 16 + 48) % 48;
      if (t < 10) return -D(7 * Math.sin(t / 10 * Math.PI));
      if (t < 13) return D(1.6);
      return 0;
    };
    tires.forEach((L, i) => put(L, 0, hop(i)));
    put(ground);
    SETS.forEach(([cx], i) => {
      const t = (f - i * 16 + 48) % 48;
      if (t >= 10 && t < 17) {
        const d = t - 10;
        for (const s of [-1, 1]) {
          puff(cx + s * (7.5 + d * 0.6), 50 - d * 0.7, Math.max(0.5, 2.2 - d * 0.28), "#a87c4c", "#f4dcb0", "#d0a870");
          puff(cx + s * (9 + d * 0.3), 51.5 - d * 0.3, Math.max(0.3, 1.2 - d * 0.16), "#a87c4c", "#f4dcb0", "#c9a170");
          dot(cx + s * (8 + d * 0.6), 47 - d * 1.2 + d * d * 0.18, "#7d4b2a", 2, 2);
        }
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tire_hopping_hi;
},
function(){
const powerline_sunset_hi = (() => {
  // 夕焼けの電線と鉄塔　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function path(pts, col, th) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, th); }

  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }

  const SKY = ramp(["#43275f", "#62316f", "#8c3b74", "#b9486c", "#e35f55", "#f7843f", "#ffac3a", "#ffd25a"]);
  const sky = mk(() => {
    box(4.5, 6.5, 66.5, 64.5, (u, v, x, y) => {
      const k = (v - 7) / 44 + (smooth(x * 0.03, y * 0.14) - 0.5) * 0.1;
      const d = Math.hypot(u - 45, v - 47);
      return pick(SKY, k + (d < 15 ? (15 - d) * 0.016 : 0), x, y);
    });
    const sun = ramp(["#ffc858", "#ffd86a", "#ffe98c", "#fff6bc", "#fffbe4"]);
    ell(45, 47, 9, 9, (u, v, x, y) => pick(sun, 1.1 - (v - 38) / 14 - (Math.floor(v * 0.9) % 3 === 0 && v > 46 ? 0.25 : 0), x, y));
    for (const [u, v] of [[11, 10], [27, 9], [56, 11], [62, 14], [8, 15]]) dot(u, v, "#ffd8e0", 1, 1);
  });
  const clouds = [[34, 15, 20, "#7a356f", "#5a2a62", "#c4566e"], [46, 24, 16, "#a8436a", "#80356a", "#ee7a58"], [7, 33, 14, "#c95560", "#a04468", "#ffa04a"]].map(([u, v, w, c, dk, hi]) => mk(() => {
    const puffs = [[u + 3, v + 0.8, 3.2, 1.5], [u + w * 0.42, v - 0.2, w * 0.26, 2.2], [u + w * 0.68, v + 0.4, w * 0.2, 1.7], [u + w - 2.6, v + 1, 3, 1.1]];
    for (const p of puffs) ell(p[0], p[1], p[2], p[3], (a, b) => b > p[1] + 0.5 ? C(hi) : b < p[1] - 0.6 ? C(dk) : C(c));
    ln(u + 1, v + 1.6, u + w - 1, v + 1.6, hi, 2); ln(u + 4, v + 2.8, u + w - 7, v + 2.8, c, 1);
  }, false));
  const INK = "#24123a", RIM = "#8a3c6c";
  const tower = mk(() => {
    for (const s of [-1, 1]) { ln(19 + s * 3, 14, 19 + s * 10, 58, INK, 3); ln(19 + s * 3 + 0.6, 14, 19 + s * 10 + 0.6, 58, s > 0 ? RIM : INK, 1); }
    ln(19, 9, 16, 14, INK, 2); ln(19, 9, 22, 14, INK, 2); ln(19, 9, 19, 14, INK, 2);
    for (let v = 16; v < 54; v += 8) {
      const a = 3 + (v - 14) * 0.16, b = 3 + (v + 8 - 14) * 0.16;
      ln(19 - a, v, 19 + b, v + 8, INK, 2); ln(19 + a, v, 19 - b, v + 8, INK, 2); ln(19 - a, v, 19 + a, v, INK, 2);
      ln(19 - a, v + 4, 19 + a, v + 4, INK, 1);
    }
    ln(9, 17, 29.5, 17, INK, 3); ln(7, 25, 31.5, 25, INK, 3);
    ln(9, 17, 19, 13.5, INK, 1); ln(29.5, 17, 19, 13.5, INK, 1); ln(7, 25, 19, 20.5, INK, 1); ln(31.5, 25, 19, 20.5, INK, 1);
    for (const [u, v] of [[9, 17], [29, 17], [7, 25], [31, 25]]) { ln(u, v, u, v + 2, INK, 2); dot(u, v + 0.9, "#c4668c", 4, 1); dot(u, v + 1.9, "#8a3c6c", 4, 1); }
    const sag = (x0, y0, x1, y1, d, th) => {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const q = i / 14; pts.push([x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + 4 * d * q * (1 - q)]); }
      path(pts, INK, th);
    };
    sag(29, 19, 66, 25, 6, 1); sag(31, 27, 66, 36, 6, 1); sag(9, 19, 66, 20, 4, 1); sag(5, 22, 9, 19, 1, 1); sag(5, 31, 7, 27, 1, 1);
    box(57.6, 20, 60, 56, INK); ln(59.6, 21, 59.6, 55, RIM, 1);
    ln(54, 24, 63.5, 24, INK, 3); ln(55, 28, 62.5, 28, INK, 2);
    for (const u of [54.4, 56.4, 61.4, 63.2]) dot(u, 22.8, INK, 2, 3);
    box(60, 30, 63, 34.5, INK, 1); ln(62.4, 30.4, 62.4, 34, RIM, 1);
  }, false);
  const HOUSES = [[5, 56, 11], [16, 53, 12], [28, 57, 10], [38, 54, 13], [51, 56, 9], [60, 52, 6.5]];
  const town = mk(() => {
    HOUSES.forEach(([u, v, w], i) => {
      const roof = i % 2 ? "#3a1c48" : "#2c1540", wall = i % 2 ? "#2a1440" : "#1f0f33";
      box(u - 0.5, v - 0.5, u + w - 0.5, 64.5, (a, b, x, y) => y % 4 === 0 && noise(x >> 3, y) > 0.4 ? C("#3c2056") : C(wall));
      poly([[u - 1, v + 0.2], [u + w / 2, v - 5.2], [u + w, v + 0.2]], (a, b, x, y) => (y % 3 === 0 || (x + (y / 3 | 0) * 2) % 5 === 0) ? C("#1c0c2c") : C(roof));
    });
  }, false);
  function scene(f, ph) {
    put(sky);
    const drift = 2 * Math.sin(ph);
    clouds.forEach((L, i) => put(L, D(drift * (i === 2 ? 0.7 : 1)), 0));
    put(tower); put(town);
    HOUSES.forEach(([u, v, w], i) => {
      ln(u - 0.6, v, u + w / 2, v - 5.2, "#a8506c", 1); ln(u + w / 2, v - 5.2, u + w, v, "#5a2c5c", 1);
      const on = (f + i * 7) % 48 < 36;
      box(u + 1.4, v + 1.4, u + 4.2, v + 5, on ? "#ffd866" : "#6a4a6a");
      ln(u + 2.8, v + 1.5, u + 2.8, v + 4.8, on ? "#b8702c" : "#3c2850", 1); ln(u + 1.5, v + 3.2, u + 4, v + 3.2, on ? "#b8702c" : "#3c2850", 1);
      if (on) { dot(u + 2, v + 2.1, "#fff6c0", 2, 2); ln(u + 1.4, v + 5.6, u + 4.2, v + 5.6, "#8a4a54", 1); }
      if (w > 10) box(u + w - 4.6, v + 2.4, u + w - 2.2, v + 4.6, "#ff9f48");
    });
    const bird = (u, v, fly, flap) => {
      ell(u + 0.6, v - 1.6, 2.4, 1.6, INK);
      ell(u + 2.6, v - 3.4, 1.35, 1.3, INK);
      poly([[u + 3.6, v - 4], [u + 5.4, v - 3.4], [u + 3.6, v - 2.7]], "#ffb03a");
      poly([[u - 1, v - 2.4], [u - 4, v - 0.4], [u - 0.6, v - 0.6]], INK);
      dot(u + 2.9, v - 3.7, "#ffd25a", 1, 1); ln(u - 0.4, v - 2.6, u + 1.8, v - 3, RIM, 1);
      if (fly) {
        const d = flap ? -3.4 : 1.6;
        poly([[u - 0.4, v - 2], [u + 2, v - 2.2], [u - 3, v - 2 + d]], INK);
        ln(u + 0.4, v - 2.6, u - 2.8, v - 2.2 + d, RIM, 1);
      } else { ln(u, v - 0.4, u, v + 0.4, INK, 1); ln(u + 1.6, v - 0.4, u + 1.6, v + 0.4, INK, 1); }
    };
    bird(38, 24.4, false);
    if (f < 18 || f >= 42) bird(48, 26.4 + (f % 12 < 2 ? -0.8 : 0), false);
    else {
      const u = (f - 18) / 24;
      bird(48 - 6 * Math.sin(u * TAU), 26.4 - 14 * Math.sin(u * Math.PI), true, f % 4 < 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return powerline_sunset_hi;
},
function(){
const badland_pillars_hi = (() => {
  // 土の柱の谷　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const px = u => (u + M + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function path(pts, col, th) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, th); }

  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  const layerCache = {};
  function memo(key, fn, ol) { return layerCache[key] || (layerCache[key] = mk(fn, ol)); }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }

  const CLAY = ramp(["#6e3418", "#8a4a22", "#b56a2c", "#d98f3a", "#f0b552", "#fbd47e", "#ffe8ac"]);
  const ROCK = ["#34202e", "#4a3040", "#6e4a50", "#96695c", "#bd9074", "#dcb896", "#f0d8bc"];
  const LIST = [[20, 24, 3.4, 55], [50, 17, 3.8, 57], [35, 9, 4.2, 59], [11, 40, 3, 61], [61, 37, 3, 61], [43, 43, 2.8, 63], [26, 46, 2.6, 64]];
  const floor = mk(() => {
    ell(36, 61, 31, 6, sh(["#7a4418", "#9a5c28", "#bd7c34", "#d99a48", "#ecb862", "#f8d488"], (u, v, x, y) => (smooth(x * 0.1, y * 0.4) - 0.5) * 0.35 + speck(0.2)(u, v, x, y), 0.14));
  }, true);
  const rockTex = (u, v, x, y) => (smooth(x * 0.3, y * 0.3) - 0.5) * 0.45 + speck(0.22)(u, v, x, y);
  const stones = mk(() => {
    for (const [u, v] of [[16, 61], [55, 62], [33, 63], [46, 59.5], [7, 62.5]]) grp(() => {
      ell(u, v, u === 46 || u === 7 ? 1.5 : 2.5, u === 46 || u === 7 ? 1.1 : 1.8, sh(ROCK.slice(1, 6), rockTex, 0.1));
    });
  }, false);
  function pillars(state) {
    return memo("p" + state, () => {
      for (const [cu, top, w, b] of LIST) {
        grp(() => {
          const vTop = top + 3;
          area(cu - w * 1.4 - 2, vTop, cu + w * 1.4 + 2, b + 0.5, (u, v, x, y) => {
            const q = (v - top) / (b - top);
            const half = w * (0.6 + 0.65 * q * q) + (Math.sin(v * 0.9 + cu) > 0.4 ? 0.8 : 0) + (smooth(y * 0.4, cu) - 0.5) * 1.1;
            const s = (u - cu) / half;
            if (s < -1 || s > 1) return 0;
            let l = 0.72 - s * (0.42 + 0.017 * state) - Math.max(0, s - 0.3 - state * 0.06) * 0.7;
            const band = (v + s * 0.9 + cu + (smooth(x * 0.14, y * 0.14) - 0.5) * 2.4) % 5.2;
            if (band < 0.7) l -= 0.24; else if (band < 1.3) l += 0.14;
            l += (smooth(x * 0.9, y * 0.12) - 0.5) * 0.26 + speck(0.12)(u, v, x, y);
            return pick(CLAY, l, x, y);
          });
          path([[cu - 1, top + 9], [cu - 0.4, top + 11], [cu - 1.2, top + 14]], "#8a4a22", 1);
          path([[cu + 1.2, b - 9], [cu + 0.4, b - 6], [cu + 1.4, b - 3]], "#8a4a22", 1);
        });
        grp(() => {
          ell(cu + 0.5, top + 1, w + 2.6, w * 0.8 + 0.6, sh(ROCK.slice(1), rockTex, 0.08 + state * 0.004));
          box(cu - w - 0.2, top + 2.6, cu + w + 1, top + 4, ROCK[1]);
          path([[cu - w - 1.4, top + 0.4], [cu - w * 0.4, top - w * 0.6], [cu + 1.4, top - w * 0.5]], ROCK[6], 1);
          path([[cu + 0.4, top - 1.4], [cu + 1.4, top + 0.6], [cu + 0.8, top + 2.4]], ROCK[2], 1);
        });
      }
    }, false);
  }
  function scene(f, ph) {
    put(floor);
    const sh6 = 6 * Math.sin(ph);
    for (const [u, top, w, b] of LIST) poly([[u - w, b], [u + w, b - 1], [Math.min(66, u + w + sh6 / 2 + 2), b + 2], [u + sh6 / 2, b + 3]], (a, c, x, y) => (x + y) % 4 === 0 ? C("#a8682c") : C("#8d5326"));
    put(pillars(Math.round(sh6 / 2) * 2));
    put(stones);
    for (let i = 0; i < 9; i++) {
      const u = (i * 23 + f * 62 / 48 * (i % 2 ? 2 : 1)) % 58 + 6;
      const v = 16 + (i * 13) % 45 + Math.sin(ph + i);
      ln(u + 0.6, v, u + 2.6, v - 0.2, "#fff0c0", 1); ln(u - 1.6, v + 0.3, u + 0.4, v + 0.1, "#f4cf86", 1); ln(u - 3, v + 0.6, u - 1.6, v + 0.4, "#e0ad62", 1);
      dot(u + 2.8, v - 0.3, "#fffbe4", 2, 2);
      if (i % 3 === 0) { dot(u - 4.4, v + 1.2, "#f4cf86", 2, 1); dot(u + 1, v + 2, "#e0ad62", 1, 1); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return badland_pillars_hi;
}
]);
