window.pixelBatch("4121-hi",[
function(){
const kabuki_actor_hi = (() => {
  // 歌舞伎役者　12fps・48コマ
  const Z = 2.3667, CX = 1.147, CY = 2.147;
  const SIZE = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);

  // 色と陰影段階（暗→明）
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...cs) {
    const src = cs.map(hex), a = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k;
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) {
        const p = (src[k] >>> s) & 255, q = (src[k + 1] >>> s) & 255;
        c |= Math.round(p + (q - p) * u) << s;
      }
      a[i] = c >>> 0;
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 * 0.8 + 0.1);
  function pick(c, v, X, Y) {
    if (typeof c === "number") return c;
    const k = Math.floor(v * (c.length - 1) + BAYER[(Y & 3) << 2 | (X & 3)]);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ink(n) {
    return (0xff000000 | (34 + ((n >>> 16) & 255) * 0.22) << 16 | (13 + ((n >>> 8) & 255) * 0.18) << 8 | (26 + (n & 255) * 0.24)) >>> 0;
  }

  // 質感用のノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx0 = x - i, fy0 = y - j;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const grain = (sc, amp) => (lx, ly, X, Y) => (vn(X * sc, Y * sc) - 0.5) * amp;
  const fur = (ang, amp) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (lx, ly, X, Y) => (vn((X * c + Y * s) * 0.17, (Y * c - X * s) * 0.72) - 0.5) * amp + (h2(X, Y) - 0.5) * amp * 0.3;
  };

  // レイヤー
  function mk() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a;
    if (b < L.y0) L.y0 = b;
    if (c > L.x1) L.x1 = c;
    if (d > L.y1) L.y1 = d;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE; L.x1 = L.y1 = -1;
  }
  const frameL = { d: out, x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  let G = frameL, clipOn = false, depth = 0;
  const pool = [];
  const LO = 2, HI = SIZE - 3;

  function set(X, Y, c) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * SIZE + X;
    if (clipOn && !G.d[i]) return;
    G.d[i] = c;
    grow(G, X, Y, X, Y);
  }
  // 別レイヤーに描いて輪郭を付けてから重ねる
  function part(fn, ol) {
    const prev = G, pc = clipOn, T = pool[depth] || (pool[depth] = mk());
    depth++;
    wipe(T);
    G = T; clipOn = false;
    fn();
    G = prev; clipOn = pc;
    depth--;
    if (T.x1 < 0) return;
    const s = T.d, d = prev.d;
    const xa = Math.max(1, T.x0 - 1), xb = Math.min(SIZE - 2, T.x1 + 1);
    const ya = Math.max(1, T.y0 - 1), yb = Math.min(SIZE - 2, T.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        const c = s[i];
        if (c) { d[i] = c; continue; }
        const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
        if (n) d[i] = ol === 0 ? d[i] : ol || ink(n);
      }
    }
    grow(prev, xa, ya, xb, yb);
  }
  function build(fn) {
    const L = mk(), prev = G;
    G = L;
    fn();
    G = prev;
    return L;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // 層を平行移動して重ねる（移動量は設計座標）。colDy は列ごとの縦ずれ（画素）
  function blit(L, dx = 0, dy = 0, colDy) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), s = L.d;
    if (L.x1 < 0) return;
    for (let x = L.x0; x <= L.x1; x++) {
      const tx = x + ox, ty = oy + (colDy ? colDy(x) : 0);
      if (tx < 1 || tx > SIZE - 2) continue;
      for (let y = L.y0; y <= L.y1; y++) {
        const c = s[y * SIZE + x], yy = y + ty;
        if (c && yy >= 1 && yy <= SIZE - 2) G.d[yy * SIZE + tx] = c;
      }
    }
    grow(G, Math.max(1, L.x0 + ox), 1, Math.min(SIZE - 2, L.x1 + ox), SIZE - 2);
  }
  // 支点(px,py)まわりに回転して重ねる
  function rot(L, a, px0, py0, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const cx = (px0 + CX) * Z, cy = (py0 + CY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let ax = SIZE, ay = SIZE, bx = 0, by = 0;
    for (let k = 0; k < 4; k++) {
      const x = (k & 1 ? L.x1 + 1 : L.x0) - cx, y = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const u = cx + tx + x * ca - y * sa, v = cy + ty + x * sa + y * ca;
      ax = Math.min(ax, u); bx = Math.max(bx, u); ay = Math.min(ay, v); by = Math.max(by, v);
    }
    ax = Math.max(1, Math.floor(ax)); ay = Math.max(1, Math.floor(ay));
    bx = Math.min(SIZE - 2, Math.ceil(bx)); by = Math.min(SIZE - 2, Math.ceil(by));
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * SIZE + sx];
        if (c) G.d[y * SIZE + x] = c;
      }
    }
    grow(G, ax, ay, bx, by);
  }

  // 図形（座標は16bit版と同じ設計座標）
  const px = x => (x + CX) * Z, py = y => (y + CY) * Z;
  function ell(cx, cy, rx, ry, c, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), r = Math.max(rx, ry);
    const xa = Math.max(LO, Math.floor(px(cx - r))), xb = Math.min(HI, Math.ceil(px(cx + r)));
    const ya = Math.max(LO, Math.floor(py(cy - r))), yb = Math.min(HI, Math.ceil(py(cy + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY, dy = ly - cy;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX, dx = lx - cx;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (typeof c === "number") { set(X, Y, c); continue; }
        const wx = nx * ca - ny * sa, wy = nx * sa + ny * ca;
        let v = (-0.45 * wx - 0.55 * wy + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (d > 0.55 && wx * 0.6 + wy * 0.8 > 0.68 * Math.sqrt(d)) v += 0.13;
        if (o.t) v += o.t(lx, ly, X, Y, nx, ny);
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  // 多角形。b は縁の丸み幅（設計単位、0で平ら）
  function poly(p, c, o = {}) {
    const n = p.length, q = p.map(v => [px(v[0]), py(v[1])]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const bw = (o.b === undefined ? 1.6 : o.b) * Z, flat = typeof c === "number";
    const xs = [];
    for (let Y = Math.max(LO, Math.floor(b)); Y <= Math.min(HI, Math.ceil(f)); Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const u = q[i], w = q[j];
        if ((u[1] > yc) !== (w[1] > yc)) xs.push(u[0] + (w[0] - u[0]) * (yc - u[1]) / (w[1] - u[1]));
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(HI, Math.floor(xs[k + 1] - 0.5));
        for (let X = Math.max(LO, Math.ceil(xs[k] - 0.5)); X <= end; X++) {
          if (flat) { set(X, Y, c); continue; }
          const xc = X + 0.5;
          let v = 0.55 - 0.24 * (xc - mx) / hw - 0.32 * (yc - my) / hh + (o.k || 0);
          if (bw > 0) {
            let best = bw * bw, ux = 0, uy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const s = q[j], dx = q[i][0] - s[0], dy = q[i][1] - s[1];
              let t = ((xc - s[0]) * dx + (yc - s[1]) * dy) / (dx * dx + dy * dy || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ex = s[0] + dx * t - xc, ey = s[1] + dy * t - yc, d2 = ex * ex + ey * ey;
              if (d2 < best) { best = d2; ux = ex; uy = ey; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best) || 1;
              v += (1 - d / bw) * 0.34 * (-0.6 * ux - 0.8 * uy) / d;
            }
          }
          if (o.t) v += o.t(xc / Z - CX, yc / Z - CY, X, Y);
          set(X, Y, pick(c, v, X, Y));
        }
      }
    }
  }
  const zGen = new Int32Array(SIZE * SIZE), zDist = new Float32Array(SIZE * SIZE);
  let gen = 0, inPath = false;
  // 太さが変わる棒。o.t は (lx,ly,X,Y,線上の位置,左右) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, c, o = {}, u0 = 0, u1 = 1) {
    const r = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1e-6, len = Math.sqrt(L);
    const xa = Math.max(LO, Math.floor(px(Math.min(x0, x1) - r))), xb = Math.min(HI, Math.ceil(px(Math.max(x0, x1) + r)));
    const ya = Math.max(LO, Math.floor(py(Math.min(y0, y1) - r))), yb = Math.min(HI, Math.ceil(py(Math.max(y0, y1) + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX;
        let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * t, nx = (lx - x0 - ux * t) / rr, ny = (ly - y0 - uy * t) / rr, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (inPath) {
          const i = Y * SIZE + X;
          if (zGen[i] === gen && zDist[i] <= d) continue;
          zGen[i] = gen; zDist[i] = d;
        }
        if (typeof c === "number") { set(X, Y, c); continue; }
        let v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (o.t) v += o.t(lx, ly, X, Y, u0 + (u1 - u0) * t, (ux * ny - uy * nx) / len * (rr > 0 ? 1 : 0));
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  function path(p, r0, r1, c, o) {
    const n = p.length - 1;
    gen++; inPath = true;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o, i / n, (i + 1) / n);
    }
    inPath = false;
  }
  function bez(a, b, c, n = 10) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  // 画素単位の細線と点（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
    }
  }
  function curve(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function dot(x, y, c, w = 2, h = w) {
    const X = Math.round(px(x) - w / 2), Y = Math.round(py(y) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
  }

  // きらめき・湯気
  const WHITE = hex("#ffffff"), CREAM = hex("#fff6c2"), K = hex("#251728");
  function sparkle(x, y, r, c = hex("#ffb52e"), core = CREAM) {
    if (r < 0) return;
    const X = Math.round(px(x)), Y = Math.round(py(y)), m = Math.round(r * Z);
    for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) set(X + i, Y + j, core);
    for (let k = 1; k <= m; k++) {
      const col = k > m * 0.55 ? c : core;
      set(X - 1 - k, Y, col); set(X + k, Y, col); set(X, Y - 1 - k, col); set(X, Y + k, col);
      if (k <= m * 0.4) { set(X - 1 - k, Y - 1, col); set(X + k, Y - 1, col); set(X - 1, Y - 1 - k, col); set(X - 1, Y + k, col); }
      if (k <= m * 0.3) { set(X - 1 - k, Y - 1 - k, c); set(X + k, Y - 1 - k, c); set(X - 1 - k, Y + k, c); set(X + k, Y + k, c); }
    }
  }
  const STEAM2 = hex("#c4d0e8"), STEAM3 = hex("#9fadd0");
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24, top = y - q * h, len = Math.round((q < 0.7 ? 8 : 5) * Z);
      for (let s = 0; s < len; s++) {
        const yy = top - s / Z, Y = Math.round(py(yy));
        if (Y < 4) break;
        const X = Math.round(px(x + 1.8 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24)));
        const e = Math.sin((s + 0.5) / len * Math.PI), w = e > 0.75 ? 3 : e > 0.35 ? 2 : 1;
        for (let i = 0; i < w; i++) {
          if ((q > 0.72 || e < 0.45) && ((X + i + Y) & 1)) continue;
          set(X + i, Y, i === 0 ? WHITE : i === 1 ? STEAM2 : STEAM3);
        }
      }
    }
  }

  // よく使う配色
  const WH = R("#6f7aa0", "#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff");
  const RD = R("#4a0818", "#7e1022", "#b41a30", "#de3238", "#ff6a58", "#ffb0a0");
  const YE = R("#7a4408", "#b87614", "#e8a822", "#ffd23c", "#ffe878", "#fffbd0");
  const GR = R("#0f3024", "#1c5a34", "#2f8a40", "#56b448", "#94d85c", "#d8ff9a");
  const BR = R("#2a120f", "#4a241a", "#73401f", "#a4622c", "#cf8c46", "#efc078");
  const SK = R("#8a4638", "#c4735a", "#eaa07a", "#fcc59b", "#ffdfbd", "#fff3df");
  const BL = R("#141c46", "#1e2e6a", "#2e54a4", "#4a84d4", "#7ab8f0", "#c8ecff");
  const DK = R("#0c0812", "#1c1424", "#30233c", "#493858", "#6a5678", "#9a88a8");
  const GD = R("#4a2606", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffe8");

  const HR = R("#3a040e", "#6a0818", "#9e1220", "#d02428", "#f04434", "#ff7a50", "#ffb080");
  const PU = R("#12081e", "#24103c", "#3e1c64", "#5e2c90", "#8446b8", "#b078e0");
  const TE = R("#061c1a", "#0c3a34", "#145c4c", "#1e8464", "#38ac7c", "#70d8a0");
  const SKW = R("#a898b4", "#d8ccd8", "#f4eef2", "#ffffff", "#ffffff");
  const HAND = R("#8a7890", "#c8b8c8", "#f4ece8", "#ffffff");
  const silk = (lx, ly, X, Y) => (vn(X * 0.2, Y * 0.05) - 0.5) * 0.16 + (((X + Y) & 3) === 0 ? -0.05 : 0);
  const strand = (lx, ly, X, Y, u, s) => (vn(s * 5.5 + 9, u * 3.5) - 0.5) * 0.55;
  function crest(x, y, r) {
    ell(x, y, r, r, GD);
    ell(x, y, r * 0.74, r * 0.74, hex("#8a5412"));
    for (let i = 0; i < 6; i++) {
      const q = i * TAU / 6 - Math.PI / 2;
      ell(x + Math.cos(q) * r * 0.4, y + Math.sin(q) * r * 0.4, r * 0.24, r * 0.24, GD, { k: 0.15 });
    }
    ell(x, y, r * 0.24, r * 0.24, RD, { k: 0.2 });
  }
  const robe = build(() => {
    for (const d of [-1, 1]) part(() => {
      poly([[34 + d * 6, 33], [34 + d * 11, 31.6], [34 + d * 17, 32], [34 + d * 29, 39], [34 + d * 28, 53], [34 + d * 18, 51], [34 + d * 10, 45]], PU, { b: 2.4, t: silk });
      clip(() => {
        curve(bez([34 + d * 9, 34], [34 + d * 18, 36], [34 + d * 27, 49], 10), hex("#24103c"), 2);
        curve(bez([34 + d * 12, 33], [34 + d * 22, 34], [34 + d * 28, 42], 10), hex("#8446b8"));
        crest(34 + d * 21.6, 42, 4.6);
        line(34 + d * 28, 50, 34 + d * 18, 48, hex("#ffcb3d"), 2); line(34 + d * 28, 51.6, 34 + d * 18, 49.6, hex("#cf8d1e"), 2);
        line(34 + d * 28.4, 39.4, 34 + d * 27.6, 52, hex("#ffcb3d"), 2);
      });
    }, hex("#0c0414"));
    part(() => {
      poly([[25, 31], [43, 31], [45, 38], [47, 45], [49.6, 54], [52, 62], [43, 61], [34, 62.4], [25, 61], [16, 62], [18.6, 53], [21, 45], [23, 38]], TE, { b: 2.4, t: silk });
      clip(() => {
        for (const x of [21, 47]) curve([[34 + (x - 34) * 0.6, 46], [x + (x - 34) * 0.12, 62]], hex("#0c3a34"), 2);
        for (const x of [25, 43]) curve([[34 + (x - 34) * 0.8, 46], [x + (x - 34) * 0.16, 62]], hex("#38ac7c"));
        for (const p of [[22.6, 52], [45.4, 53], [26.6, 58.4], [41.8, 59], [18.8, 59.4], [49.4, 59.4]]) crest(p[0], p[1], 2.5);
        poly([[29, 45], [39, 45], [42, 63], [26, 63]], RD, { b: 1.2, t: silk });
        for (let y = 49; y < 62; y += 4) for (const x of [32, 36]) { dot(x, y, hex("#ffcb3d"), 2); dot(x - 0.6, y + 0.6, hex("#ffcb3d"), 1); dot(x + 0.6, y + 0.6, hex("#ffcb3d"), 1); }
        line(29, 45, 26, 62, hex("#ffcb3d"), 2); line(39, 45, 42, 62, hex("#ffcb3d"), 2);
        line(34, 49, 34, 62, hex("#7e1022"));
      });
    }, hex("#041210"));
    part(() => {
      poly([[23, 42], [45, 42], [45.4, 47], [22.6, 47]], GD, { b: 1.4 });
      clip(() => {
        for (let x = 24; x < 46; x += 4) { curve([[x, 44.6], [x + 2, 42.8], [x + 4, 44.6], [x + 2, 46.4], [x, 44.6]], hex("#8a5412")); dot(x + 2, 44.6, hex("#d02432"), 2); }
        line(23, 42.6, 45, 42.6, hex("#fff09a"));
      });
    }, hex("#4a2606"));
    part(() => {
      poly([[27, 31], [34, 41], [31, 42], [24, 33]], WH, { b: 0.8, k: 0.2 });
      poly([[41, 31], [34, 41], [37, 42], [44, 33]], WH, { b: 0.8, k: 0.1 });
      curve([[26, 32.6], [32.4, 41.6]], hex("#d02432"), 2); curve([[42, 32.6], [35.6, 41.6]], hex("#d02432"), 2);
    });
    // 見得の手
    part(() => {
      seg(20, 40, 13, 38, 3, 2.8, HAND);
      ell(11, 35, 3.6, 4, HAND);
      for (let k = 0; k < 3; k++) seg(8.6 + k * 2.1, 33, 8 + k * 2.3, 28.6 + (k % 2), 0.95, 0.7, HAND);
      seg(13, 36, 15.6, 33, 1, 0.7, HAND);
      curve(bez([8.6, 33.6], [11, 32.4], [13.4, 33.4], 8), hex("#c8b8c8"));
    }, hex("#3a2438"));
  });
  const face = build(() => {
    part(() => {
      ell(34, 21, 9.5, 11, SKW);
      clip(() => curve(bez([27, 27], [34, 34], [41, 27], 12), hex("#c8b8c8")));
    }, hex("#5a3050"));
    part(() => {
      ell(34, 12.5, 11, 5, HR, { t: fur(0.2, 0.45) });
      ell(28, 15, 4, 4, HR, { t: fur(1.2, 0.45) });
      ell(40, 15, 4, 4, HR, { t: fur(1.9, 0.45) });
      for (const x of [26, 29, 39, 42]) curve(bez([34, 8.6], [x, 10], [x + (x - 34) * 0.22, 18], 10), hex(x % 2 ? "#ff7a50" : "#6a0818"));
    }, hex("#2a0208"));
    part(() => {
      poly([[27, 12], [42, 12], [42, 14.2], [27, 14.2]], GD, { b: 0.8 });
      crest(34, 11, 2.8);
      for (const x of [29, 31, 37.4, 39.6]) dot(x, 13, hex("#d02432"), 2);
    }, hex("#4a2606"));
    for (const d of [-1, 1]) {
      curve([[34 + d * 2, 19], [34 + d * 4, 16.8], [34 + d * 6.4, 15.8]], K, 2);
      line(34 + d * 2.4, 20.2, 34 + d * 6, 17.6, K);
      const P = a => a.map(p => [34 + d * p[0], p[1]]);
      curve(P([[1.6, 23.4], [4, 22.8], [6, 21.4], [7.2, 19.6], [8, 16.4]]), hex("#d02428"), 2);
      curve(P([[3, 24.4], [5.6, 24.2], [8.4, 22.6]]), hex("#d02428"), 2);
      curve(P([[2, 25.4], [3, 27.6], [4.6, 29.4]]), hex("#d02428"), 2);
      curve(P([[1, 17.6], [1.4, 15.2], [2.4, 13.8]]), hex("#f04434"));
    }
    line(34, 21.6, 34, 24.4, hex("#d8ccd8"), 2);
    dot(33.2, 24.8, hex("#a898b4"), 2); dot(34.8, 24.8, hex("#a898b4"), 2);
    curve([[31.6, 28.6], [33, 27.4], [34, 28], [35, 27.4], [36.4, 28.6]], hex("#a3162a"), 2);
    curve(bez([32.2, 28.8], [34, 30.2], [35.8, 28.8], 8), hex("#de3238"));
    dot(31, 29.4, hex("#a3162a"), 2); dot(37, 29.4, hex("#a3162a"), 2);
  });
  function scene(f, t) {
    const sw = Math.sin(t), cw = Math.cos(t);
    const tx = Math.round(2 * sw * Z) / Z, tyy = Math.round(cw * Z) / Z;
    const hx = 34 + tx, hy = 21 + tyy;
    const end = [34 + 24 * Math.sin(t + 1.9), 30 - 21 * Math.cos(t + 1.9)];
    const hair = bez([hx, hy - 4], [34 + 30 * Math.sin(t + 1), 26 - 24 * Math.cos(t + 1)], end, 14);
    part(() => {
      path(hair, 8, 3.2, HR, { t: strand });
      clip(() => {
        curve(hair.slice(2, 13).map(p => [p[0] - 2.6, p[1] - 1.4]), hex("#ff7a50"));
        curve(hair.slice(3).map(p => [p[0] + 0.6, p[1] - 0.4]), hex("#ffb080"));
        curve(hair.slice(4).map(p => [p[0] + 2, p[1] + 2]), hex("#6a0818"), 2);
      });
    }, hex("#2a0208"));
    blit(robe);
    for (const d of [-1, 1]) part(() => {
      const s = bez([hx + d * 7, hy - 6], [hx + d * 16, hy + 4], [hx + d * 13 + sw * 2, hy + 17], 8);
      path(s, 4.5, 1.6, HR, { t: strand });
      curve(s.map(p => [p[0] - 1, p[1]]), hex("#ff7a50"));
    }, hex("#2a0208"));
    blit(face, tx, tyy);
    const look = f % 24 > 16 ? 3 : 4;
    for (const d of [-1, 1]) {
      part(() => {
        ell(hx + d * 4, hy + 0.3, 2.1, 1.35, hex("#ffffff"));
        ell(hx + d * look, hy + 0.3, 1, 1.25, K);
        dot(hx + d * look - 0.4, hy - 0.2, WHITE, 1);
      }, K);
    }
    if (f % 24 > 16) { sparkle(55, 58, 3); sparkle(10, 18, 3); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    frameL.x0 = frameL.y0 = SIZE; frameL.x1 = frameL.y1 = -1;
    G = frameL;
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kabuki_actor_hi;
},
function(){
const flamenco_dancer_hi = (() => {
  // フラメンコダンサー　12fps・48コマ
  const Z = 2.3667, CX = 2.147, CY = 3.647;
  const SIZE = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);

  // 色と陰影段階（暗→明）
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...cs) {
    const src = cs.map(hex), a = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k;
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) {
        const p = (src[k] >>> s) & 255, q = (src[k + 1] >>> s) & 255;
        c |= Math.round(p + (q - p) * u) << s;
      }
      a[i] = c >>> 0;
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 * 0.8 + 0.1);
  function pick(c, v, X, Y) {
    if (typeof c === "number") return c;
    const k = Math.floor(v * (c.length - 1) + BAYER[(Y & 3) << 2 | (X & 3)]);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ink(n) {
    return (0xff000000 | (34 + ((n >>> 16) & 255) * 0.22) << 16 | (13 + ((n >>> 8) & 255) * 0.18) << 8 | (26 + (n & 255) * 0.24)) >>> 0;
  }

  // 質感用のノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx0 = x - i, fy0 = y - j;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const grain = (sc, amp) => (lx, ly, X, Y) => (vn(X * sc, Y * sc) - 0.5) * amp;
  const fur = (ang, amp) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (lx, ly, X, Y) => (vn((X * c + Y * s) * 0.17, (Y * c - X * s) * 0.72) - 0.5) * amp + (h2(X, Y) - 0.5) * amp * 0.3;
  };

  // レイヤー
  function mk() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a;
    if (b < L.y0) L.y0 = b;
    if (c > L.x1) L.x1 = c;
    if (d > L.y1) L.y1 = d;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE; L.x1 = L.y1 = -1;
  }
  const frameL = { d: out, x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  let G = frameL, clipOn = false, depth = 0;
  const pool = [];
  const LO = 2, HI = SIZE - 3;

  function set(X, Y, c) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * SIZE + X;
    if (clipOn && !G.d[i]) return;
    G.d[i] = c;
    grow(G, X, Y, X, Y);
  }
  // 別レイヤーに描いて輪郭を付けてから重ねる
  function part(fn, ol) {
    const prev = G, pc = clipOn, T = pool[depth] || (pool[depth] = mk());
    depth++;
    wipe(T);
    G = T; clipOn = false;
    fn();
    G = prev; clipOn = pc;
    depth--;
    if (T.x1 < 0) return;
    const s = T.d, d = prev.d;
    const xa = Math.max(1, T.x0 - 1), xb = Math.min(SIZE - 2, T.x1 + 1);
    const ya = Math.max(1, T.y0 - 1), yb = Math.min(SIZE - 2, T.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        const c = s[i];
        if (c) { d[i] = c; continue; }
        const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
        if (n) d[i] = ol === 0 ? d[i] : ol || ink(n);
      }
    }
    grow(prev, xa, ya, xb, yb);
  }
  function build(fn) {
    const L = mk(), prev = G;
    G = L;
    fn();
    G = prev;
    return L;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // 層を平行移動して重ねる（移動量は設計座標）。colDy は列ごとの縦ずれ（画素）
  function blit(L, dx = 0, dy = 0, colDy) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), s = L.d;
    if (L.x1 < 0) return;
    for (let x = L.x0; x <= L.x1; x++) {
      const tx = x + ox, ty = oy + (colDy ? colDy(x) : 0);
      if (tx < 1 || tx > SIZE - 2) continue;
      for (let y = L.y0; y <= L.y1; y++) {
        const c = s[y * SIZE + x], yy = y + ty;
        if (c && yy >= 1 && yy <= SIZE - 2) G.d[yy * SIZE + tx] = c;
      }
    }
    grow(G, Math.max(1, L.x0 + ox), 1, Math.min(SIZE - 2, L.x1 + ox), SIZE - 2);
  }
  // 支点(px,py)まわりに回転して重ねる
  function rot(L, a, px0, py0, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const cx = (px0 + CX) * Z, cy = (py0 + CY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let ax = SIZE, ay = SIZE, bx = 0, by = 0;
    for (let k = 0; k < 4; k++) {
      const x = (k & 1 ? L.x1 + 1 : L.x0) - cx, y = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const u = cx + tx + x * ca - y * sa, v = cy + ty + x * sa + y * ca;
      ax = Math.min(ax, u); bx = Math.max(bx, u); ay = Math.min(ay, v); by = Math.max(by, v);
    }
    ax = Math.max(1, Math.floor(ax)); ay = Math.max(1, Math.floor(ay));
    bx = Math.min(SIZE - 2, Math.ceil(bx)); by = Math.min(SIZE - 2, Math.ceil(by));
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * SIZE + sx];
        if (c) G.d[y * SIZE + x] = c;
      }
    }
    grow(G, ax, ay, bx, by);
  }

  // 図形（座標は16bit版と同じ設計座標）
  const px = x => (x + CX) * Z, py = y => (y + CY) * Z;
  function ell(cx, cy, rx, ry, c, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), r = Math.max(rx, ry);
    const xa = Math.max(LO, Math.floor(px(cx - r))), xb = Math.min(HI, Math.ceil(px(cx + r)));
    const ya = Math.max(LO, Math.floor(py(cy - r))), yb = Math.min(HI, Math.ceil(py(cy + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY, dy = ly - cy;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX, dx = lx - cx;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (typeof c === "number") { set(X, Y, c); continue; }
        const wx = nx * ca - ny * sa, wy = nx * sa + ny * ca;
        let v = (-0.45 * wx - 0.55 * wy + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (d > 0.55 && wx * 0.6 + wy * 0.8 > 0.68 * Math.sqrt(d)) v += 0.13;
        if (o.t) v += o.t(lx, ly, X, Y, nx, ny);
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  // 多角形。b は縁の丸み幅（設計単位、0で平ら）
  function poly(p, c, o = {}) {
    const n = p.length, q = p.map(v => [px(v[0]), py(v[1])]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const bw = (o.b === undefined ? 1.6 : o.b) * Z, flat = typeof c === "number";
    const xs = [];
    for (let Y = Math.max(LO, Math.floor(b)); Y <= Math.min(HI, Math.ceil(f)); Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const u = q[i], w = q[j];
        if ((u[1] > yc) !== (w[1] > yc)) xs.push(u[0] + (w[0] - u[0]) * (yc - u[1]) / (w[1] - u[1]));
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(HI, Math.floor(xs[k + 1] - 0.5));
        for (let X = Math.max(LO, Math.ceil(xs[k] - 0.5)); X <= end; X++) {
          if (flat) { set(X, Y, c); continue; }
          const xc = X + 0.5;
          let v = 0.55 - 0.24 * (xc - mx) / hw - 0.32 * (yc - my) / hh + (o.k || 0);
          if (bw > 0) {
            let best = bw * bw, ux = 0, uy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const s = q[j], dx = q[i][0] - s[0], dy = q[i][1] - s[1];
              let t = ((xc - s[0]) * dx + (yc - s[1]) * dy) / (dx * dx + dy * dy || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ex = s[0] + dx * t - xc, ey = s[1] + dy * t - yc, d2 = ex * ex + ey * ey;
              if (d2 < best) { best = d2; ux = ex; uy = ey; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best) || 1;
              v += (1 - d / bw) * 0.34 * (-0.6 * ux - 0.8 * uy) / d;
            }
          }
          if (o.t) v += o.t(xc / Z - CX, yc / Z - CY, X, Y);
          set(X, Y, pick(c, v, X, Y));
        }
      }
    }
  }
  const zGen = new Int32Array(SIZE * SIZE), zDist = new Float32Array(SIZE * SIZE);
  let gen = 0, inPath = false;
  // 太さが変わる棒。o.t は (lx,ly,X,Y,線上の位置,左右) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, c, o = {}, u0 = 0, u1 = 1) {
    const r = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1e-6, len = Math.sqrt(L);
    const xa = Math.max(LO, Math.floor(px(Math.min(x0, x1) - r))), xb = Math.min(HI, Math.ceil(px(Math.max(x0, x1) + r)));
    const ya = Math.max(LO, Math.floor(py(Math.min(y0, y1) - r))), yb = Math.min(HI, Math.ceil(py(Math.max(y0, y1) + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX;
        let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * t, nx = (lx - x0 - ux * t) / rr, ny = (ly - y0 - uy * t) / rr, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (inPath) {
          const i = Y * SIZE + X;
          if (zGen[i] === gen && zDist[i] <= d) continue;
          zGen[i] = gen; zDist[i] = d;
        }
        if (typeof c === "number") { set(X, Y, c); continue; }
        let v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (o.t) v += o.t(lx, ly, X, Y, u0 + (u1 - u0) * t, (ux * ny - uy * nx) / len * (rr > 0 ? 1 : 0));
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  function path(p, r0, r1, c, o) {
    const n = p.length - 1;
    gen++; inPath = true;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o, i / n, (i + 1) / n);
    }
    inPath = false;
  }
  function bez(a, b, c, n = 10) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  // 画素単位の細線と点（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
    }
  }
  function curve(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function dot(x, y, c, w = 2, h = w) {
    const X = Math.round(px(x) - w / 2), Y = Math.round(py(y) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
  }

  // きらめき・湯気
  const WHITE = hex("#ffffff"), CREAM = hex("#fff6c2"), K = hex("#251728");
  function sparkle(x, y, r, c = hex("#ffb52e"), core = CREAM) {
    if (r < 0) return;
    const X = Math.round(px(x)), Y = Math.round(py(y)), m = Math.round(r * Z);
    for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) set(X + i, Y + j, core);
    for (let k = 1; k <= m; k++) {
      const col = k > m * 0.55 ? c : core;
      set(X - 1 - k, Y, col); set(X + k, Y, col); set(X, Y - 1 - k, col); set(X, Y + k, col);
      if (k <= m * 0.4) { set(X - 1 - k, Y - 1, col); set(X + k, Y - 1, col); set(X - 1, Y - 1 - k, col); set(X - 1, Y + k, col); }
      if (k <= m * 0.3) { set(X - 1 - k, Y - 1 - k, c); set(X + k, Y - 1 - k, c); set(X - 1 - k, Y + k, c); set(X + k, Y + k, c); }
    }
  }
  const STEAM2 = hex("#c4d0e8"), STEAM3 = hex("#9fadd0");
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24, top = y - q * h, len = Math.round((q < 0.7 ? 8 : 5) * Z);
      for (let s = 0; s < len; s++) {
        const yy = top - s / Z, Y = Math.round(py(yy));
        if (Y < 4) break;
        const X = Math.round(px(x + 1.8 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24)));
        const e = Math.sin((s + 0.5) / len * Math.PI), w = e > 0.75 ? 3 : e > 0.35 ? 2 : 1;
        for (let i = 0; i < w; i++) {
          if ((q > 0.72 || e < 0.45) && ((X + i + Y) & 1)) continue;
          set(X + i, Y, i === 0 ? WHITE : i === 1 ? STEAM2 : STEAM3);
        }
      }
    }
  }

  // よく使う配色
  const WH = R("#6f7aa0", "#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff");
  const RD = R("#4a0818", "#7e1022", "#b41a30", "#de3238", "#ff6a58", "#ffb0a0");
  const YE = R("#7a4408", "#b87614", "#e8a822", "#ffd23c", "#ffe878", "#fffbd0");
  const GR = R("#0f3024", "#1c5a34", "#2f8a40", "#56b448", "#94d85c", "#d8ff9a");
  const BR = R("#2a120f", "#4a241a", "#73401f", "#a4622c", "#cf8c46", "#efc078");
  const SK = R("#8a4638", "#c4735a", "#eaa07a", "#fcc59b", "#ffdfbd", "#fff3df");
  const BL = R("#141c46", "#1e2e6a", "#2e54a4", "#4a84d4", "#7ab8f0", "#c8ecff");
  const DK = R("#0c0812", "#1c1424", "#30233c", "#493858", "#6a5678", "#9a88a8");
  const GD = R("#4a2606", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffe8");

  const DR = R("#2e040e", "#5c0a1c", "#8e1024", "#c41c2e", "#ea3238", "#ff6a5a", "#ffa894");
  const HK = R("#0a0610", "#140c1c", "#241830", "#3a2a4a", "#564068", "#8468a0");
  const gloss = fur(1.2, 0.4);
  function skirt(f, t, turn, lean, top, bottom, w, ph) {
    const cx = 34 + lean * 0.5;
    const pts = [[cx - 5, top], [cx + 5, top]], hem = [];
    for (let i = 0; i <= 32; i++) {
      const u = 1 - i / 16;
      const x = 34 + u * (w + 2 * Math.sin(t + ph)) - lean;
      const y = bottom + 3.2 * Math.sin(i * 0.625 - t * 3 + ph) - Math.abs(u * turn) * w * 0.13 * (u * turn > 0 ? 1 : 0.8);
      hem.push([x, y]);
    }
    const side = p => [cx + (p[0] - cx) * 0.64, top + (p[1] - top) * 0.4];
    const all = pts.concat([side(hem[0])], hem, [side(hem[32])]);
    part(() => {
      poly(all, DR, { b: 0, t: (lx, ly) => {
        const a = Math.atan2(lx - cx, ly - top + 6);
        return Math.sin(a * 13 - t * 3 + ph) * 0.2 * Math.min(1, (ly - top) / 9);
      } });
      clip(() => {
        curve(hem.map(p => [p[0], p[1] - 0.6]), hex("#ffa894"), 2);
        curve(hem.map((p, i) => [p[0], p[1] - 2.2 - (i & 1) * 0.6]), hex("#5c0a1c"));
        curve(hem.map((p, i) => [p[0], p[1] - 3.2 - (i & 1) * 0.9]), hex("#ff6a5a"));
        for (let i = 2; i < 32; i += 4) curve(bez([cx + (hem[i][0] - cx) * 0.18, top + 3], [cx + (hem[i][0] - cx) * 0.7, top + (hem[i][1] - top) * 0.5], [hem[i][0], hem[i][1] - 4], 8), hex("#8e1024"));
      });
    }, hex("#24020a"));
  }
  const torso = build(() => {
    part(() => {
      poly([[27, 26], [31, 25.4], [34, 29], [37, 25.4], [41, 26], [39.4, 31], [38, 38], [30, 38], [28.6, 31]], DR, { b: 1.6 });
      clip(() => {
        line(28, 27, 34, 31, hex("#ffa894")); line(34, 31, 40, 27, hex("#ff6a5a"));
        curve([[30, 29], [31.6, 37]], hex("#8e1024")); curve([[38, 29], [36.4, 37]], hex("#8e1024"));
        line(30, 36.6, 38, 36.6, hex("#140c1c"), 3);
        line(30, 36, 38, 36, hex("#ffcb3d"));
      });
    }, hex("#24020a"));
  });
  const head = build(() => {
    part(() => poly([[32, 22], [36, 22], [36, 27], [32, 27]], SK, { b: 1, k: -0.15 }), hex("#6a2c24"));
    part(() => ell(34, 17, 8, 8.5, SK), hex("#6a2c24"));
    part(() => {
      ell(34, 11, 9, 4.6, HK, { t: fur(0.15, 0.35) });
      ell(27, 15, 2.8, 6, HK, { t: gloss });
      ell(41.5, 13, 2, 4, HK, { t: gloss });
      ell(26, 9, 4.5, 4.5, HK, { t: grain(0.3, 0.3) });
      clip(() => {
        curve(bez([28, 11], [33, 6.6], [40, 10], 12), hex("#8468a0"));
        curve(bez([29, 13], [34, 9], [40, 12.4], 12), hex("#564068"));
        curve(bez([23.4, 9], [25, 6], [28.4, 6.8], 8), hex("#8468a0"));
      });
    }, hex("#06040a"));
    part(() => {
      for (let i = 0; i < 5; i++) { const q = i * TAU / 5; ell(40 + Math.cos(q) * 3, 10 + Math.sin(q) * 3, 2.6, 2.6, RD, { t: grain(0.5, 0.2) }); }
      for (let i = 0; i < 5; i++) { const q = i * TAU / 5 + 0.6; ell(40 + Math.cos(q) * 1.4, 10 + Math.sin(q) * 1.4, 1.4, 1.4, RD, { k: 0.14 }); }
      ell(40, 10, 1.2, 1.2, YE);
      dot(39.6, 9.6, hex("#fffbd0"), 2);
    }, hex("#4a0614"));
    for (const d of [-1, 1]) ell(34 + d * 5, 21.2, 1.6, 1, R("#e06860", "#ff8a80", "#ffb0a0"));
    line(34, 19, 33.6, 20.6, hex("#c4735a"));
    curve([[32.4, 22.2], [34, 21.8], [35.6, 22.2]], hex("#c41c2e"), 2);
    curve(bez([33, 22.8], [34, 23.6], [35, 22.8], 6), hex("#ea3238"), 2);
    part(() => { ell(42, 21, 1.1, 1.8, GD); }, hex("#6a3c06"));
  });
  const open = build(() => {
    for (const d of [-3, 3]) {
      part(() => ell(34 + d, 18.2, 1.1, 1.6, K), 0);
      dot(34 + d - 0.4, 17.4, WHITE, 2);
      curve([[34 + d - 2, 16.6], [34 + d, 15.8], [34 + d + 1.8, 16.2]], K, 2);
      line(34 + d * 1.5, 16.4, 34 + d * 1.85, 15.2, K);
      curve([[34 + d - 1.8, 14.4], [34 + d + 1.6, 14.2]], hex("#241830"));
    }
  });
  const shut = build(() => {
    curve(bez([29.4, 18], [31, 20], [32.6, 18.4], 8), K, 2);
    curve(bez([35.4, 18.4], [37, 20], [38.6, 18], 8), K, 2);
    for (const d of [-3, 3]) curve([[34 + d - 1.8, 14.8], [34 + d + 1.6, 14.6]], hex("#241830"));
  });
  function scene(f, t) {
    const turn = Math.sin(t), lean = Math.round(2 * turn * Z) / Z;
    const hx = 34 + lean, sx = 34 + lean * 0.5;
    part(() => {
      const s = bez([hx - 4, 16], [hx - 14, 20], [hx - 12 - turn * 3, 32], 10);
      path(s, 4, 2.2, HK, { t: gloss });
      curve(s.slice(1, 9).map(p => [p[0] - 1, p[1]]), hex("#8468a0"));
    }, hex("#06040a"));
    skirt(f, t, turn, lean, 36, 56, 27, 0);
    skirt(f, t, turn, lean, 36, 48, 21, 2.1);
    skirt(f, t, turn, lean, 36, 40, 14, 4.2);
    part(() => {
      path(bez([sx - 5, 28], [sx - 17, 32], [sx - 9 + turn * 2, 38], 8), 2.6, 1.8, SK);
      ell(sx - 8 + turn * 2, 38.5, 2.3, 2, SK);
      line(sx - 7.6 + turn * 2, 38, sx - 6 + turn * 2, 39.6, hex("#c4735a"));
    }, hex("#6a2c24"));
    blit(torso, lean * 0.5);
    blit(head, lean);
    blit(f % 24 > 18 ? shut : open, lean);
    // 高く上げた腕
    const ax = sx + 17 + turn * 2;
    part(() => {
      path(bez([sx + 5, 28], [sx + 19, 25], [ax, 9 - turn], 10), 2.8, 1.8, SK);
      ell(ax - 0.5, 7 - turn, 2.5, 2.8, SK);
      seg(ax - 1.4, 6 - turn, ax - 3.2, 3.8 - turn, 0.8, 0.5, SK);
      seg(ax, 5.4 - turn, ax - 0.6, 2.8 - turn, 0.8, 0.5, SK);
      seg(ax + 0.8, 5.8 - turn, ax + 1.6, 3.6 - turn, 0.8, 0.5, SK);
    }, hex("#6a2c24"));
    part(() => {
      ell(sx + 5.6, 27.6, 2.6, 2.4, DR, { k: 0.1 });
      ell(sx - 5.6, 27.6, 2.6, 2.4, DR, { k: 0.1 });
    }, hex("#24020a"));
    line(sx - 6, 26, sx + 6, 26, hex("#ff6a5a"));
    sparkle(11, 14, 3 * Math.sin(t * 2) - 0.6);
    sparkle(59, 31, 3 * Math.sin(t * 2 + 2.4) - 0.6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    frameL.x0 = frameL.y0 = SIZE; frameL.x1 = frameL.y1 = -1;
    G = frameL;
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamenco_dancer_hi;
},
function(){
const cheerleader_hi = (() => {
  // チアリーダー　12fps・48コマ
  const Z = 2.1194, CX = 4.69, CY = 7.19;
  const SIZE = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);

  // 色と陰影段階（暗→明）
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...cs) {
    const src = cs.map(hex), a = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k;
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) {
        const p = (src[k] >>> s) & 255, q = (src[k + 1] >>> s) & 255;
        c |= Math.round(p + (q - p) * u) << s;
      }
      a[i] = c >>> 0;
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 * 0.8 + 0.1);
  function pick(c, v, X, Y) {
    if (typeof c === "number") return c;
    const k = Math.floor(v * (c.length - 1) + BAYER[(Y & 3) << 2 | (X & 3)]);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ink(n) {
    return (0xff000000 | (34 + ((n >>> 16) & 255) * 0.22) << 16 | (13 + ((n >>> 8) & 255) * 0.18) << 8 | (26 + (n & 255) * 0.24)) >>> 0;
  }

  // 質感用のノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx0 = x - i, fy0 = y - j;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const grain = (sc, amp) => (lx, ly, X, Y) => (vn(X * sc, Y * sc) - 0.5) * amp;
  const fur = (ang, amp) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (lx, ly, X, Y) => (vn((X * c + Y * s) * 0.17, (Y * c - X * s) * 0.72) - 0.5) * amp + (h2(X, Y) - 0.5) * amp * 0.3;
  };

  // レイヤー
  function mk() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a;
    if (b < L.y0) L.y0 = b;
    if (c > L.x1) L.x1 = c;
    if (d > L.y1) L.y1 = d;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE; L.x1 = L.y1 = -1;
  }
  const frameL = { d: out, x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  let G = frameL, clipOn = false, depth = 0;
  const pool = [];
  const LO = 2, HI = SIZE - 3;

  function set(X, Y, c) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * SIZE + X;
    if (clipOn && !G.d[i]) return;
    G.d[i] = c;
    grow(G, X, Y, X, Y);
  }
  // 別レイヤーに描いて輪郭を付けてから重ねる
  function part(fn, ol) {
    const prev = G, pc = clipOn, T = pool[depth] || (pool[depth] = mk());
    depth++;
    wipe(T);
    G = T; clipOn = false;
    fn();
    G = prev; clipOn = pc;
    depth--;
    if (T.x1 < 0) return;
    const s = T.d, d = prev.d;
    const xa = Math.max(1, T.x0 - 1), xb = Math.min(SIZE - 2, T.x1 + 1);
    const ya = Math.max(1, T.y0 - 1), yb = Math.min(SIZE - 2, T.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        const c = s[i];
        if (c) { d[i] = c; continue; }
        const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
        if (n) d[i] = ol === 0 ? d[i] : ol || ink(n);
      }
    }
    grow(prev, xa, ya, xb, yb);
  }
  function build(fn) {
    const L = mk(), prev = G;
    G = L;
    fn();
    G = prev;
    return L;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // 層を平行移動して重ねる（移動量は設計座標）。colDy は列ごとの縦ずれ（画素）
  function blit(L, dx = 0, dy = 0, colDy) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), s = L.d;
    if (L.x1 < 0) return;
    for (let x = L.x0; x <= L.x1; x++) {
      const tx = x + ox, ty = oy + (colDy ? colDy(x) : 0);
      if (tx < 1 || tx > SIZE - 2) continue;
      for (let y = L.y0; y <= L.y1; y++) {
        const c = s[y * SIZE + x], yy = y + ty;
        if (c && yy >= 1 && yy <= SIZE - 2) G.d[yy * SIZE + tx] = c;
      }
    }
    grow(G, Math.max(1, L.x0 + ox), 1, Math.min(SIZE - 2, L.x1 + ox), SIZE - 2);
  }
  // 支点(px,py)まわりに回転して重ねる
  function rot(L, a, px0, py0, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const cx = (px0 + CX) * Z, cy = (py0 + CY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let ax = SIZE, ay = SIZE, bx = 0, by = 0;
    for (let k = 0; k < 4; k++) {
      const x = (k & 1 ? L.x1 + 1 : L.x0) - cx, y = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const u = cx + tx + x * ca - y * sa, v = cy + ty + x * sa + y * ca;
      ax = Math.min(ax, u); bx = Math.max(bx, u); ay = Math.min(ay, v); by = Math.max(by, v);
    }
    ax = Math.max(1, Math.floor(ax)); ay = Math.max(1, Math.floor(ay));
    bx = Math.min(SIZE - 2, Math.ceil(bx)); by = Math.min(SIZE - 2, Math.ceil(by));
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * SIZE + sx];
        if (c) G.d[y * SIZE + x] = c;
      }
    }
    grow(G, ax, ay, bx, by);
  }

  // 図形（座標は16bit版と同じ設計座標）
  const px = x => (x + CX) * Z, py = y => (y + CY) * Z;
  function ell(cx, cy, rx, ry, c, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), r = Math.max(rx, ry);
    const xa = Math.max(LO, Math.floor(px(cx - r))), xb = Math.min(HI, Math.ceil(px(cx + r)));
    const ya = Math.max(LO, Math.floor(py(cy - r))), yb = Math.min(HI, Math.ceil(py(cy + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY, dy = ly - cy;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX, dx = lx - cx;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (typeof c === "number") { set(X, Y, c); continue; }
        const wx = nx * ca - ny * sa, wy = nx * sa + ny * ca;
        let v = (-0.45 * wx - 0.55 * wy + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (d > 0.55 && wx * 0.6 + wy * 0.8 > 0.68 * Math.sqrt(d)) v += 0.13;
        if (o.t) v += o.t(lx, ly, X, Y, nx, ny);
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  // 多角形。b は縁の丸み幅（設計単位、0で平ら）
  function poly(p, c, o = {}) {
    const n = p.length, q = p.map(v => [px(v[0]), py(v[1])]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const bw = (o.b === undefined ? 1.6 : o.b) * Z, flat = typeof c === "number";
    const xs = [];
    for (let Y = Math.max(LO, Math.floor(b)); Y <= Math.min(HI, Math.ceil(f)); Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const u = q[i], w = q[j];
        if ((u[1] > yc) !== (w[1] > yc)) xs.push(u[0] + (w[0] - u[0]) * (yc - u[1]) / (w[1] - u[1]));
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(HI, Math.floor(xs[k + 1] - 0.5));
        for (let X = Math.max(LO, Math.ceil(xs[k] - 0.5)); X <= end; X++) {
          if (flat) { set(X, Y, c); continue; }
          const xc = X + 0.5;
          let v = 0.55 - 0.24 * (xc - mx) / hw - 0.32 * (yc - my) / hh + (o.k || 0);
          if (bw > 0) {
            let best = bw * bw, ux = 0, uy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const s = q[j], dx = q[i][0] - s[0], dy = q[i][1] - s[1];
              let t = ((xc - s[0]) * dx + (yc - s[1]) * dy) / (dx * dx + dy * dy || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ex = s[0] + dx * t - xc, ey = s[1] + dy * t - yc, d2 = ex * ex + ey * ey;
              if (d2 < best) { best = d2; ux = ex; uy = ey; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best) || 1;
              v += (1 - d / bw) * 0.34 * (-0.6 * ux - 0.8 * uy) / d;
            }
          }
          if (o.t) v += o.t(xc / Z - CX, yc / Z - CY, X, Y);
          set(X, Y, pick(c, v, X, Y));
        }
      }
    }
  }
  const zGen = new Int32Array(SIZE * SIZE), zDist = new Float32Array(SIZE * SIZE);
  let gen = 0, inPath = false;
  // 太さが変わる棒。o.t は (lx,ly,X,Y,線上の位置,左右) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, c, o = {}, u0 = 0, u1 = 1) {
    const r = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1e-6, len = Math.sqrt(L);
    const xa = Math.max(LO, Math.floor(px(Math.min(x0, x1) - r))), xb = Math.min(HI, Math.ceil(px(Math.max(x0, x1) + r)));
    const ya = Math.max(LO, Math.floor(py(Math.min(y0, y1) - r))), yb = Math.min(HI, Math.ceil(py(Math.max(y0, y1) + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX;
        let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * t, nx = (lx - x0 - ux * t) / rr, ny = (ly - y0 - uy * t) / rr, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (inPath) {
          const i = Y * SIZE + X;
          if (zGen[i] === gen && zDist[i] <= d) continue;
          zGen[i] = gen; zDist[i] = d;
        }
        if (typeof c === "number") { set(X, Y, c); continue; }
        let v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (o.t) v += o.t(lx, ly, X, Y, u0 + (u1 - u0) * t, (ux * ny - uy * nx) / len * (rr > 0 ? 1 : 0));
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  function path(p, r0, r1, c, o) {
    const n = p.length - 1;
    gen++; inPath = true;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o, i / n, (i + 1) / n);
    }
    inPath = false;
  }
  function bez(a, b, c, n = 10) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  // 画素単位の細線と点（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
    }
  }
  function curve(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function dot(x, y, c, w = 2, h = w) {
    const X = Math.round(px(x) - w / 2), Y = Math.round(py(y) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
  }

  // きらめき・湯気
  const WHITE = hex("#ffffff"), CREAM = hex("#fff6c2"), K = hex("#251728");
  function sparkle(x, y, r, c = hex("#ffb52e"), core = CREAM) {
    if (r < 0) return;
    const X = Math.round(px(x)), Y = Math.round(py(y)), m = Math.round(r * Z);
    for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) set(X + i, Y + j, core);
    for (let k = 1; k <= m; k++) {
      const col = k > m * 0.55 ? c : core;
      set(X - 1 - k, Y, col); set(X + k, Y, col); set(X, Y - 1 - k, col); set(X, Y + k, col);
      if (k <= m * 0.4) { set(X - 1 - k, Y - 1, col); set(X + k, Y - 1, col); set(X - 1, Y - 1 - k, col); set(X - 1, Y + k, col); }
      if (k <= m * 0.3) { set(X - 1 - k, Y - 1 - k, c); set(X + k, Y - 1 - k, c); set(X - 1 - k, Y + k, c); set(X + k, Y + k, c); }
    }
  }
  const STEAM2 = hex("#c4d0e8"), STEAM3 = hex("#9fadd0");
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24, top = y - q * h, len = Math.round((q < 0.7 ? 8 : 5) * Z);
      for (let s = 0; s < len; s++) {
        const yy = top - s / Z, Y = Math.round(py(yy));
        if (Y < 4) break;
        const X = Math.round(px(x + 1.8 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24)));
        const e = Math.sin((s + 0.5) / len * Math.PI), w = e > 0.75 ? 3 : e > 0.35 ? 2 : 1;
        for (let i = 0; i < w; i++) {
          if ((q > 0.72 || e < 0.45) && ((X + i + Y) & 1)) continue;
          set(X + i, Y, i === 0 ? WHITE : i === 1 ? STEAM2 : STEAM3);
        }
      }
    }
  }

  // よく使う配色
  const WH = R("#6f7aa0", "#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff");
  const RD = R("#4a0818", "#7e1022", "#b41a30", "#de3238", "#ff6a58", "#ffb0a0");
  const YE = R("#7a4408", "#b87614", "#e8a822", "#ffd23c", "#ffe878", "#fffbd0");
  const GR = R("#0f3024", "#1c5a34", "#2f8a40", "#56b448", "#94d85c", "#d8ff9a");
  const BR = R("#2a120f", "#4a241a", "#73401f", "#a4622c", "#cf8c46", "#efc078");
  const SK = R("#8a4638", "#c4735a", "#eaa07a", "#fcc59b", "#ffdfbd", "#fff3df");
  const BL = R("#141c46", "#1e2e6a", "#2e54a4", "#4a84d4", "#7ab8f0", "#c8ecff");
  const DK = R("#0c0812", "#1c1424", "#30233c", "#493858", "#6a5678", "#9a88a8");
  const GD = R("#4a2606", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffe8");

  const HA = R("#4a1c08", "#7a3814", "#a85a1c", "#d08428", "#f0b040", "#ffd870", "#fff2b8");
  const PG = R("#6a3c06", "#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0", "#ffffe8");
  const lock = fur(1.35, 0.4);
  const knit = (lx, ly, X, Y) => (X % 3 === 0 ? -0.09 : 0);
  const skirtL = build(() => {
    part(() => {
      poly([[27, 38], [41, 38], [45, 43], [49, 49], [34, 50.4], [19, 49], [23, 43]], BL, { b: 1.4, t: knit });
      clip(() => {
        for (const d of [-1, 0, 1]) poly([[34 + d * 4, 39], [34 + d * 10 - 2.4, 51], [34 + d * 10 + 2.4, 51]], WH, { b: 0.6, k: 0.25 });
        for (const x of [-2.4, -1, 1, 2.4]) line(34 + x * 2.2, 39, 34 + x * 5.6, 50, hex("#1e2e6a"));
        curve([[19, 47.4], [34, 48.8], [49, 47.4]], hex("#ffffff"), 2);
        curve([[19, 45.8], [34, 47.2], [49, 45.8]], hex("#ffcb3d"));
      });
    }, hex("#0c1030"));
  });
  const topL = build(() => {
    part(() => {
      poly([[26, 27], [31, 26.6], [34, 29], [37, 26.6], [42, 27], [40.4, 33], [40, 39], [28, 39], [27.6, 33]], BL, { b: 1.6, t: knit });
      clip(() => {
        curve([[27, 29], [34, 35], [41, 29]], hex("#ffffff"), 4);
        curve([[27, 31.6], [34, 37.6], [41, 31.6]], hex("#ffcb3d"), 2);
        poly([[27, 37.6], [41, 37.6], [41, 40], [27, 40]], WH, { b: 0.5, k: 0.2 });
        line(28, 38.8, 40, 38.8, hex("#2e54a4"));
      });
    }, hex("#0c1030"));
  });
  const headL = build(() => {
    part(() => ell(34, 20, 10.5, 10.5, SK), hex("#6a2c24"));
    part(() => {
      ell(34, 14, 11.5, 6.5, HA, { t: fur(0.3, 0.36) });
      ell(25, 19, 3, 7, HA, { t: lock });
      ell(43, 19, 3, 6, HA, { t: lock });
      poly([[25, 14], [31, 12], [33, 15], [28, 17], [25, 20]], HA, { b: 1 });
      clip(() => {
        curve(bez([26, 14], [31, 8], [40, 11], 12), hex("#fff2b8"));
        for (const x of [27, 31, 37, 41]) curve(bez([35, 9], [x, 11], [x - 1.4, 18], 8), hex("#a85a1c"));
      });
    }, hex("#3a1404"));
    part(() => {
      ell(38, 9, 3.5, 2.5, BL, { a: -0.3, k: 0.1 });
      ell(44, 9, 3, 2.5, BL, { a: 0.3 });
      ell(41, 9.5, 1.5, 1.8, WH, { k: 0.2 });
      line(35.6, 8.6, 38.6, 8.2, hex("#7ab8f0"));
    }, hex("#0c1030"));
    for (const d of [-4, 4]) {
      part(() => ell(34 + d, 22, 1.45, 2.3, K), 0);
      dot(34 + d - 0.5, 20.9, WHITE, 3, 3);
      dot(34 + d + 0.3, 23.4, hex("#4a84d4"), 3, 2);
      curve([[34 + d - 2, 19.6], [34 + d, 18.8], [34 + d + 2, 19.6]], K, 2);
      curve([[34 + d - 1.8, 17.4], [34 + d + 1.8, 17.2]], hex("#7a3814"));
      ell(34 + d * 1.7, 25.2, 1.7, 0.95, R("#e06860", "#ff8a80", "#ffb0a0"));
    }
    part(() => {
      poly([[31.4, 25.4], [36.6, 25.4], [35.6, 27.4], [34, 28.2], [32.4, 27.4]], R("#5a0c18", "#a3162a", "#de3238"), { b: 0.5 });
      ell(34, 27.2, 1.4, 0.8, hex("#ff6a58"));
      line(32.2, 25.8, 35.8, 25.8, hex("#ffffff"));
    }, hex("#6a0e1c"));
    dot(34, 23.6, hex("#c4735a"), 2, 1);
  });
  const poms = [0, 1, 2, 3].map(k => build(() => {
    const x = 34, y = 34, ph = k * TAU / 4;
    part(() => {
      for (let i = 0; i < 15; i++) {
        const q = i * TAU / 15 + 0.2 * Math.sin(ph);
        seg(x, y, x + Math.cos(q) * (9 + (i % 2)), y + Math.sin(q) * (9 + (i % 2)), 2.2, 0.5, PG, { k: (i % 3 - 1) * 0.08 });
      }
      ell(x, y, 6.5, 6.5, PG);
      clip(() => {
        for (let i = 0; i < 46; i++) {
          const q = i * 2.399 + ph * 0.3, r = 1 + (i % 7) * 0.9;
          const x2 = x + Math.cos(q) * r, y2 = y + Math.sin(q) * r;
          line(x2, y2, x2 + Math.cos(q) * 2.6, y2 + Math.sin(q) * 2.6, hex(["#fff6b0", "#d8971c", "#ffe466", "#a86a12"][i % 4]));
        }
        dot(x - 2.4, y - 2.8, WHITE, 2); dot(x + 0.6, y - 4.4, WHITE, 1);
      });
    }, hex("#6a3c06"));
  }));
  function scene(f, t) {
    const jump = Math.abs(Math.sin(t * 2)), y0 = Math.round(-4 * jump * Z) / Z;
    const up = (1 + Math.sin(t * 2)) / 2;
    const hx = 34, sh = Math.sin(t * 4) * 2;
    part(() => {
      const s = bez([hx + 3, 14 + y0], [hx + 18, 8 + y0], [hx + 15 + sh * 0.5, 30 + y0 - sh], 12);
      path(s, 4.5, 1.6, HA, { t: (lx, ly, X, Y, u, v) => (vn(v * 6 + 4, u * 3) - 0.5) * 0.42 });
      curve(s.slice(1, 10).map(p => [p[0], p[1] - 1.6]), hex("#fff2b8"));
    }, hex("#3a1404"));
    for (const d of [-1, 1]) {
      const kick = jump * 3, sx = 34 + d * (8 + kick);
      part(() => {
        path([[34 + d * 4, 45 + y0], [34 + d * (6 + kick * 0.5), 52 + y0], [34 + d * (7 + kick), 58 + y0]], 2.9, 2.2, SK);
      }, hex("#6a2c24"));
      part(() => {
        ell(sx, 60.5 + y0, 4.2, 2.8, WH, { k: 0.14 });
        poly([[sx - 4, 55.6 + y0], [sx + 2.4 - d, 55.6 + y0], [sx + 2.4, 60 + y0], [sx - 3, 60 + y0]], WH, { b: 0.8, k: 0.2 });
        line(sx - 3.4, 56.4 + y0, sx + 1.4, 56.4 + y0, hex("#3d72c8"), 2);
        line(sx - 3.4, 62.2 + y0, sx + 3.4, 62.2 + y0, hex("#2e54a4"), 2);
        line(sx - 1, 58 + y0, sx + 1, 59 + y0, hex("#9fa9c4"));
      }, hex("#2a2c4c"));
    }
    blit(skirtL, 0, y0);
    blit(topL, 0, y0);
    const arm = (d, u, k) => {
      const ax = 34 + d * (22 - 2 * u), ay = 43 - 29 * u + y0;
      part(() => path([[34 + d * 8, 29 + y0], [34 + d * (16 + 2 * (1 - u)), 34 - 10 * u + y0], [ax, ay]], 2.7, 2, SK), hex("#6a2c24"));
      blit(poms[k], ax - 34, ay - 34);
      part(() => {
        ell(34 + d * 8, 30 + y0, 3, 2.6, WH, { k: 0.2 });
        line(34 + d * 7, 31.6 + y0, 34 + d * 10, 30.6 + y0, hex("#3d72c8"));
      }, hex("#2a2c4c"));
    };
    arm(-1, up, Math.floor(f / 3) % 4);
    arm(1, 1 - up, (Math.floor(f / 3) + 2) % 4);
    blit(headL, 0, y0);
    sparkle(8, 57, 3 * Math.sin(t * 4) - 0.6);
    sparkle(60, 58, 3 * Math.sin(t * 4 + 3) - 0.6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    frameL.x0 = frameL.y0 = SIZE; frameL.x1 = frameL.y1 = -1;
    G = frameL;
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cheerleader_hi;
},
function(){
const hikyaku_runner_hi = (() => {
  // 飛脚　12fps・48コマ
  const Z = 2.3279, CX = 3.225, CY = 1.725;
  const SIZE = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);

  // 色と陰影段階（暗→明）
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...cs) {
    const src = cs.map(hex), a = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k;
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) {
        const p = (src[k] >>> s) & 255, q = (src[k + 1] >>> s) & 255;
        c |= Math.round(p + (q - p) * u) << s;
      }
      a[i] = c >>> 0;
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 * 0.8 + 0.1);
  function pick(c, v, X, Y) {
    if (typeof c === "number") return c;
    const k = Math.floor(v * (c.length - 1) + BAYER[(Y & 3) << 2 | (X & 3)]);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ink(n) {
    return (0xff000000 | (34 + ((n >>> 16) & 255) * 0.22) << 16 | (13 + ((n >>> 8) & 255) * 0.18) << 8 | (26 + (n & 255) * 0.24)) >>> 0;
  }

  // 質感用のノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx0 = x - i, fy0 = y - j;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const grain = (sc, amp) => (lx, ly, X, Y) => (vn(X * sc, Y * sc) - 0.5) * amp;
  const fur = (ang, amp) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (lx, ly, X, Y) => (vn((X * c + Y * s) * 0.17, (Y * c - X * s) * 0.72) - 0.5) * amp + (h2(X, Y) - 0.5) * amp * 0.3;
  };

  // レイヤー
  function mk() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a;
    if (b < L.y0) L.y0 = b;
    if (c > L.x1) L.x1 = c;
    if (d > L.y1) L.y1 = d;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE; L.x1 = L.y1 = -1;
  }
  const frameL = { d: out, x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  let G = frameL, clipOn = false, depth = 0;
  const pool = [];
  const LO = 2, HI = SIZE - 3;

  function set(X, Y, c) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * SIZE + X;
    if (clipOn && !G.d[i]) return;
    G.d[i] = c;
    grow(G, X, Y, X, Y);
  }
  // 別レイヤーに描いて輪郭を付けてから重ねる
  function part(fn, ol) {
    const prev = G, pc = clipOn, T = pool[depth] || (pool[depth] = mk());
    depth++;
    wipe(T);
    G = T; clipOn = false;
    fn();
    G = prev; clipOn = pc;
    depth--;
    if (T.x1 < 0) return;
    const s = T.d, d = prev.d;
    const xa = Math.max(1, T.x0 - 1), xb = Math.min(SIZE - 2, T.x1 + 1);
    const ya = Math.max(1, T.y0 - 1), yb = Math.min(SIZE - 2, T.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        const c = s[i];
        if (c) { d[i] = c; continue; }
        const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
        if (n) d[i] = ol === 0 ? d[i] : ol || ink(n);
      }
    }
    grow(prev, xa, ya, xb, yb);
  }
  function build(fn) {
    const L = mk(), prev = G;
    G = L;
    fn();
    G = prev;
    return L;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // 層を平行移動して重ねる（移動量は設計座標）。colDy は列ごとの縦ずれ（画素）
  function blit(L, dx = 0, dy = 0, colDy) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), s = L.d;
    if (L.x1 < 0) return;
    for (let x = L.x0; x <= L.x1; x++) {
      const tx = x + ox, ty = oy + (colDy ? colDy(x) : 0);
      if (tx < 1 || tx > SIZE - 2) continue;
      for (let y = L.y0; y <= L.y1; y++) {
        const c = s[y * SIZE + x], yy = y + ty;
        if (c && yy >= 1 && yy <= SIZE - 2) G.d[yy * SIZE + tx] = c;
      }
    }
    grow(G, Math.max(1, L.x0 + ox), 1, Math.min(SIZE - 2, L.x1 + ox), SIZE - 2);
  }
  // 支点(px,py)まわりに回転して重ねる
  function rot(L, a, px0, py0, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const cx = (px0 + CX) * Z, cy = (py0 + CY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let ax = SIZE, ay = SIZE, bx = 0, by = 0;
    for (let k = 0; k < 4; k++) {
      const x = (k & 1 ? L.x1 + 1 : L.x0) - cx, y = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const u = cx + tx + x * ca - y * sa, v = cy + ty + x * sa + y * ca;
      ax = Math.min(ax, u); bx = Math.max(bx, u); ay = Math.min(ay, v); by = Math.max(by, v);
    }
    ax = Math.max(1, Math.floor(ax)); ay = Math.max(1, Math.floor(ay));
    bx = Math.min(SIZE - 2, Math.ceil(bx)); by = Math.min(SIZE - 2, Math.ceil(by));
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * SIZE + sx];
        if (c) G.d[y * SIZE + x] = c;
      }
    }
    grow(G, ax, ay, bx, by);
  }

  // 図形（座標は16bit版と同じ設計座標）
  const px = x => (x + CX) * Z, py = y => (y + CY) * Z;
  function ell(cx, cy, rx, ry, c, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), r = Math.max(rx, ry);
    const xa = Math.max(LO, Math.floor(px(cx - r))), xb = Math.min(HI, Math.ceil(px(cx + r)));
    const ya = Math.max(LO, Math.floor(py(cy - r))), yb = Math.min(HI, Math.ceil(py(cy + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY, dy = ly - cy;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX, dx = lx - cx;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (typeof c === "number") { set(X, Y, c); continue; }
        const wx = nx * ca - ny * sa, wy = nx * sa + ny * ca;
        let v = (-0.45 * wx - 0.55 * wy + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (d > 0.55 && wx * 0.6 + wy * 0.8 > 0.68 * Math.sqrt(d)) v += 0.13;
        if (o.t) v += o.t(lx, ly, X, Y, nx, ny);
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  // 多角形。b は縁の丸み幅（設計単位、0で平ら）
  function poly(p, c, o = {}) {
    const n = p.length, q = p.map(v => [px(v[0]), py(v[1])]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const bw = (o.b === undefined ? 1.6 : o.b) * Z, flat = typeof c === "number";
    const xs = [];
    for (let Y = Math.max(LO, Math.floor(b)); Y <= Math.min(HI, Math.ceil(f)); Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const u = q[i], w = q[j];
        if ((u[1] > yc) !== (w[1] > yc)) xs.push(u[0] + (w[0] - u[0]) * (yc - u[1]) / (w[1] - u[1]));
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(HI, Math.floor(xs[k + 1] - 0.5));
        for (let X = Math.max(LO, Math.ceil(xs[k] - 0.5)); X <= end; X++) {
          if (flat) { set(X, Y, c); continue; }
          const xc = X + 0.5;
          let v = 0.55 - 0.24 * (xc - mx) / hw - 0.32 * (yc - my) / hh + (o.k || 0);
          if (bw > 0) {
            let best = bw * bw, ux = 0, uy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const s = q[j], dx = q[i][0] - s[0], dy = q[i][1] - s[1];
              let t = ((xc - s[0]) * dx + (yc - s[1]) * dy) / (dx * dx + dy * dy || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ex = s[0] + dx * t - xc, ey = s[1] + dy * t - yc, d2 = ex * ex + ey * ey;
              if (d2 < best) { best = d2; ux = ex; uy = ey; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best) || 1;
              v += (1 - d / bw) * 0.34 * (-0.6 * ux - 0.8 * uy) / d;
            }
          }
          if (o.t) v += o.t(xc / Z - CX, yc / Z - CY, X, Y);
          set(X, Y, pick(c, v, X, Y));
        }
      }
    }
  }
  const zGen = new Int32Array(SIZE * SIZE), zDist = new Float32Array(SIZE * SIZE);
  let gen = 0, inPath = false;
  // 太さが変わる棒。o.t は (lx,ly,X,Y,線上の位置,左右) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, c, o = {}, u0 = 0, u1 = 1) {
    const r = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1e-6, len = Math.sqrt(L);
    const xa = Math.max(LO, Math.floor(px(Math.min(x0, x1) - r))), xb = Math.min(HI, Math.ceil(px(Math.max(x0, x1) + r)));
    const ya = Math.max(LO, Math.floor(py(Math.min(y0, y1) - r))), yb = Math.min(HI, Math.ceil(py(Math.max(y0, y1) + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX;
        let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * t, nx = (lx - x0 - ux * t) / rr, ny = (ly - y0 - uy * t) / rr, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (inPath) {
          const i = Y * SIZE + X;
          if (zGen[i] === gen && zDist[i] <= d) continue;
          zGen[i] = gen; zDist[i] = d;
        }
        if (typeof c === "number") { set(X, Y, c); continue; }
        let v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (o.t) v += o.t(lx, ly, X, Y, u0 + (u1 - u0) * t, (ux * ny - uy * nx) / len * (rr > 0 ? 1 : 0));
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  function path(p, r0, r1, c, o) {
    const n = p.length - 1;
    gen++; inPath = true;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o, i / n, (i + 1) / n);
    }
    inPath = false;
  }
  function bez(a, b, c, n = 10) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  // 画素単位の細線と点（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
    }
  }
  function curve(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function dot(x, y, c, w = 2, h = w) {
    const X = Math.round(px(x) - w / 2), Y = Math.round(py(y) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
  }

  // きらめき・湯気
  const WHITE = hex("#ffffff"), CREAM = hex("#fff6c2"), K = hex("#251728");
  function sparkle(x, y, r, c = hex("#ffb52e"), core = CREAM) {
    if (r < 0) return;
    const X = Math.round(px(x)), Y = Math.round(py(y)), m = Math.round(r * Z);
    for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) set(X + i, Y + j, core);
    for (let k = 1; k <= m; k++) {
      const col = k > m * 0.55 ? c : core;
      set(X - 1 - k, Y, col); set(X + k, Y, col); set(X, Y - 1 - k, col); set(X, Y + k, col);
      if (k <= m * 0.4) { set(X - 1 - k, Y - 1, col); set(X + k, Y - 1, col); set(X - 1, Y - 1 - k, col); set(X - 1, Y + k, col); }
      if (k <= m * 0.3) { set(X - 1 - k, Y - 1 - k, c); set(X + k, Y - 1 - k, c); set(X - 1 - k, Y + k, c); set(X + k, Y + k, c); }
    }
  }
  const STEAM2 = hex("#c4d0e8"), STEAM3 = hex("#9fadd0");
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24, top = y - q * h, len = Math.round((q < 0.7 ? 8 : 5) * Z);
      for (let s = 0; s < len; s++) {
        const yy = top - s / Z, Y = Math.round(py(yy));
        if (Y < 4) break;
        const X = Math.round(px(x + 1.8 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24)));
        const e = Math.sin((s + 0.5) / len * Math.PI), w = e > 0.75 ? 3 : e > 0.35 ? 2 : 1;
        for (let i = 0; i < w; i++) {
          if ((q > 0.72 || e < 0.45) && ((X + i + Y) & 1)) continue;
          set(X + i, Y, i === 0 ? WHITE : i === 1 ? STEAM2 : STEAM3);
        }
      }
    }
  }

  // よく使う配色
  const WH = R("#6f7aa0", "#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff");
  const RD = R("#4a0818", "#7e1022", "#b41a30", "#de3238", "#ff6a58", "#ffb0a0");
  const YE = R("#7a4408", "#b87614", "#e8a822", "#ffd23c", "#ffe878", "#fffbd0");
  const GR = R("#0f3024", "#1c5a34", "#2f8a40", "#56b448", "#94d85c", "#d8ff9a");
  const BR = R("#2a120f", "#4a241a", "#73401f", "#a4622c", "#cf8c46", "#efc078");
  const SK = R("#8a4638", "#c4735a", "#eaa07a", "#fcc59b", "#ffdfbd", "#fff3df");
  const BL = R("#141c46", "#1e2e6a", "#2e54a4", "#4a84d4", "#7ab8f0", "#c8ecff");
  const DK = R("#0c0812", "#1c1424", "#30233c", "#493858", "#6a5678", "#9a88a8");
  const GD = R("#4a2606", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffe8");

  const NV = R("#080c22", "#121a3e", "#1e2c60", "#2e4488", "#4664b0", "#7c98d8");
  const FARSK = R("#4a1c18", "#8a4a34", "#b06a4a", "#d08a64", "#eaac84");
  const DUST = R("#8a6a48", "#b89870", "#d8bc94", "#f0dcb8", "#fff4dc");
  const BOXR = R("#0c0608", "#1c1014", "#3a1c24", "#5a2c34", "#7a3c40", "#b06860");
  const cloth = (lx, ly, X, Y) => (((X + Y) & 3) === 0 ? -0.09 : (X & 3) === 1 && (Y & 3) === 1 ? 0.08 : 0);
  function leg(PH, bob, ph, c, far) {
    const s = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
    const fx2 = 34 + s * 15, fy = 59 - lift * 9;
    const kx = 34 + s * 8 + 3 + lift * 2, ky = 49 - lift * 3 + bob * 0.5;
    part(() => {
      path([[33, 42 + bob], [kx, ky], [fx2, fy]], 3.8, 2.4, c);
      seg(fx2, fy, fx2 + 4, fy + 1, 2.2, 1.8, c);
      clip(() => {
        path([[kx, ky], [kx + (fx2 - kx) * 0.45, ky + (fy - ky) * 0.45], [kx + (fx2 - kx) * 0.82, ky + (fy - ky) * 0.82]], 3.3, 2.6, NV, { k: far ? -0.14 : 0, t: cloth });
        line(kx + (fx2 - kx) * 0.82 - 2.4, ky + (fy - ky) * 0.82 + 0.6, kx + (fx2 - kx) * 0.82 + 2.4, ky + (fy - ky) * 0.82 - 0.6, hex("#e8edf7"), 2);
      });
    }, hex("#3a1410"));
    part(() => {
      seg(fx2 - 2, fy + 3, fx2 + 6, fy + 3, 1, 1, BR);
      line(fx2 - 1.6, fy + 2.6, fx2 + 5.6, fy + 2.6, hex("#efc078"));
      line(fx2, fy - 2, fx2 + 2, fy + 1, hex("#ffffff"), 2);
      line(fx2 + 2, fy + 1, fx2 + 3.6, fy + 2.4, hex("#ffffff"));
    }, hex("#2a1008"));
  }
  const torso = build(() => {
    part(() => {
      const by = 22;
      poly([[30, by + 5], [35, by + 3.6], [43, by + 4], [42.6, by + 11], [42, by + 17], [40, by + 24], [34, by + 23.6], [27, by + 25], [22, by + 27], [25, by + 20], [27, by + 14]], NV, { b: 2.4, t: cloth });
      clip(() => {
        curve([[29, by + 18], [35, by + 18.4], [42, by + 17]], hex("#e8edf7"), 5);
        curve([[29, by + 19.6], [35, by + 20], [42, by + 18.6]], hex("#c8d0e2"));
        curve([[29, by + 17], [35, by + 17.2], [42, by + 16]], hex("#d02432"));
        curve([[40, by + 5], [38, by + 11], [36, by + 16]], hex("#e8edf7"), 4);
        curve([[41.4, by + 5.4], [39.4, by + 11], [37.4, by + 16]], hex("#9fa9c4"));
        for (let x = 24; x < 40; x += 4) { dot(x + 1, by + 23, hex("#e8edf7"), 4); dot(x + 1, by + 23, hex("#2e4488"), 2); }
        curve(bez([31, by + 7], [27, by + 13], [28, by + 20], 8), hex("#121a3e"), 2);
        curve(bez([33, by + 6], [30, by + 11], [32, by + 16], 8), hex("#7c98d8"));
      });
    }, hex("#04061a"));
  });
  const box = build(() => {
    const boxY = 22;
    part(() => {
      poly([[4, boxY - 13], [21, boxY - 11], [20, boxY + 1], [3, boxY - 1]], BOXR, { b: 2 });
      clip(() => {
        curve([[3, boxY - 10], [21, boxY - 8]], hex("#ffcb3d"), 3);
        curve([[3, boxY - 4], [20, boxY - 2]], hex("#ffcb3d"), 3);
        curve([[3, boxY - 9], [21, boxY - 7]], hex("#8a5412"));
        line(12, boxY - 13, 11, boxY, hex("#d02432"), 3); line(13.4, boxY - 13, 12.4, boxY, hex("#7e1022"), 2);
        line(5, boxY - 12, 19, boxY - 10.6, hex("#b06860"));
        for (const p of [[5, boxY - 12], [19.6, boxY - 10], [4.2, boxY - 2.4], [18.8, boxY - 0.4]]) dot(p[0], p[1], hex("#fff09a"), 2);
      });
    }, hex("#06020a"));
    part(() => {
      ell(12, boxY - 7, 2.5, 2.5, RD);
      curve(bez([11, boxY - 7], [8, boxY - 3], [9, boxY + 4], 8), hex("#d02432"), 2);
      curve(bez([13, boxY - 7], [15, boxY - 2], [13.4, boxY + 3], 8), hex("#de3238"), 2);
      dot(11.2, boxY - 7.8, hex("#ffb0a0"), 2);
    }, hex("#3a0410"));
  });
  const armL = build(() => part(() => {
    path([[38, 30], [46, 36], [50, 33]], 3, 2.4, NV, { t: cloth });
    ell(51, 33, 3, 2.8, SK);
    line(47.6, 33.4, 49, 36, hex("#e8edf7"), 2);
    for (const k of [0, 1.4]) curve([[50.4, 32.4 + k], [53.4, 32 + k]], hex("#c4735a"));
  }, hex("#1c0c14")));
  const head = build(() => {
    const hx = 41, hy = 19;
    part(() => ell(hx, hy, 8.5, 8.5, SK), hex("#5a2018"));
    part(() => {
      ell(hx - 2, hy - 5, 8.5, 5, DK, { t: fur(0.2, 0.4) });
      ell(hx - 6, hy - 1, 3.5, 6, DK, { t: fur(1.4, 0.4) });
    }, hex("#04020a"));
    part(() => {
      ell(hx - 1, hy - 10, 3, 2.8, DK, { t: fur(0.6, 0.4) });
      line(hx - 3, hy - 8.4, hx + 1, hy - 8.4, hex("#e8edf7"), 2);
    }, hex("#04020a"));
    part(() => {
      poly([[hx - 9, hy - 5], [hx, hy - 6], [hx + 9, hy - 6], [hx + 9, hy - 2], [hx, hy - 1.6], [hx - 9, hy - 1]], WH, { b: 1, k: 0.16 });
      for (let x = hx - 6; x < hx + 9; x += 3.6) { dot(x, hy - 3.6, hex("#3d72c8"), 3, 2); dot(x + 1, hy - 3.6, hex("#7ab8f0"), 1); }
    }, hex("#2a2c4c"));
    part(() => ell(hx + 3.8, hy + 1.2, 1.15, 1.7, K), 0);
    dot(hx + 3.4, hy + 0.3, WHITE, 2);
    curve([[hx + 1.6, hy - 0.8], [hx + 4, hy - 1.2], [hx + 6.6, hy + 0.2]], K, 2);
    curve([[hx + 8, hy + 0.6], [hx + 9.2, hy + 2.4], [hx + 7.8, hy + 2.8]], hex("#c4735a"));
    curve([[hx + 3.8, hy + 5], [hx + 5, hy + 5.6], [hx + 6.4, hy + 4.8]], hex("#a3162a"), 2);
    ell(hx + 1.2, hy + 3.8, 1.5, 0.9, R("#e06860", "#ff8a80", "#ffb0a0"));
    ell(hx - 3, hy + 2, 1.6, 2.3, SK, { k: 0.1 }); ell(hx - 3, hy + 2.2, 0.7, 1.3, hex("#c4735a"));
  });
  function scene(f, t) {
    const PH = t * 3 + 1.25;
    const bob = Math.round(-Math.abs(Math.cos(PH)) * 2 * Z) / Z;
    for (let i = 0; i < 3; i++) {
      const x = 12 - (f * 2 + i * 7) % 9, y = 33 + i * 6;
      line(x, y, x + 3, y, hex("#8fa8d4"), 2);
      line(x + 3, y, x + 5.4, y, hex("#b4c8ea"));
    }
    leg(PH, bob, PH + Math.PI, FARSK, true);
    const by = 22 + bob;
    part(() => {
      const a = Math.sin(PH) * 2;
      poly([[32, by + 9], [27 - a, by + 13], [19 - a * 2.6, by + 11.6 + a], [22 - a * 2, by + 15], [18 - a * 2.4, by + 18 - a], [26 - a, by + 19], [33, by + 19]], NV, { b: 1.6, k: -0.08, t: cloth });
      curve([[31, by + 12], [25 - a, by + 15], [20 - a * 2.3, by + 17 - a]], hex("#4664b0"));
      curve([[29, by + 17], [24 - a, by + 17.6]], hex("#121a3e"), 2);
    }, hex("#04061a"));
    leg(PH, bob, PH, SK, false);
    blit(torso, 0, bob);
    const boxY = by + Math.sin(PH * 2) * 1.2;
    part(() => {
      seg(7, boxY - 2, 60, by + 13, 1.5, 1.5, BR);
      line(8, boxY - 2.8, 59, by + 12.2, hex("#efc078"));
    }, hex("#1c0a04"));
    blit(box, 0, boxY - 22);
    blit(armL, 0, bob);
    const hx = 41, hy = by - 3;
    part(() => {
      const w = Math.sin(PH * 2) * 2;
      path([[hx - 9, hy - 3], [hx - 12, hy - 3.6 + w * 0.6], [hx - 15, hy - 3 + w], [hx - 18, hy - 1 - w]], 1.6, 1.1, WH, { k: 0.18 });
      path([[hx - 9, hy - 2], [hx - 14, hy + 2 - w]], 1.4, 0.8, WH, { k: 0.08 });
      dot(hx - 14, hy - 3 + w * 0.9, hex("#3d72c8"), 2);
    }, hex("#2a2c4c"));
    blit(head, 0, bob);
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 5) % 16) / 16;
      const x = 24 - q * 16, y = 59 - q * 6 - i;
      const r = 2 + q * 2.5;
      if (q < 0.8) part(() => {
        ell(x, y, r, r * 0.8, DUST, { t: grain(0.3, 0.3) });
        ell(x - r * 0.6, y + r * 0.2, r * 0.6, r * 0.55, DUST, { t: grain(0.3, 0.3) });
        ell(x + r * 0.6, y - r * 0.2, r * 0.55, r * 0.5, DUST, { t: grain(0.3, 0.3) });
      }, hex("#7a5a38"));
      dot(x - 3, y - 5, hex("#c4ac88"), 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    frameL.x0 = frameL.y0 = SIZE; frameL.x1 = frameL.y1 = -1;
    G = frameL;
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hikyaku_runner_hi;
},
function(){
const nekomata_hi = (() => {
  // 猫又　12fps・48コマ
  const Z = 2.2188, CX = 2.957, CY = 5.457;
  const SIZE = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);

  // 色と陰影段階（暗→明）
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...cs) {
    const src = cs.map(hex), a = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k;
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) {
        const p = (src[k] >>> s) & 255, q = (src[k + 1] >>> s) & 255;
        c |= Math.round(p + (q - p) * u) << s;
      }
      a[i] = c >>> 0;
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 * 0.8 + 0.1);
  function pick(c, v, X, Y) {
    if (typeof c === "number") return c;
    const k = Math.floor(v * (c.length - 1) + BAYER[(Y & 3) << 2 | (X & 3)]);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ink(n) {
    return (0xff000000 | (34 + ((n >>> 16) & 255) * 0.22) << 16 | (13 + ((n >>> 8) & 255) * 0.18) << 8 | (26 + (n & 255) * 0.24)) >>> 0;
  }

  // 質感用のノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx0 = x - i, fy0 = y - j;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const grain = (sc, amp) => (lx, ly, X, Y) => (vn(X * sc, Y * sc) - 0.5) * amp;
  const fur = (ang, amp) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (lx, ly, X, Y) => (vn((X * c + Y * s) * 0.17, (Y * c - X * s) * 0.72) - 0.5) * amp + (h2(X, Y) - 0.5) * amp * 0.3;
  };

  // レイヤー
  function mk() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a;
    if (b < L.y0) L.y0 = b;
    if (c > L.x1) L.x1 = c;
    if (d > L.y1) L.y1 = d;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE; L.x1 = L.y1 = -1;
  }
  const frameL = { d: out, x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  let G = frameL, clipOn = false, depth = 0;
  const pool = [];
  const LO = 2, HI = SIZE - 3;

  function set(X, Y, c) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * SIZE + X;
    if (clipOn && !G.d[i]) return;
    G.d[i] = c;
    grow(G, X, Y, X, Y);
  }
  // 別レイヤーに描いて輪郭を付けてから重ねる
  function part(fn, ol) {
    const prev = G, pc = clipOn, T = pool[depth] || (pool[depth] = mk());
    depth++;
    wipe(T);
    G = T; clipOn = false;
    fn();
    G = prev; clipOn = pc;
    depth--;
    if (T.x1 < 0) return;
    const s = T.d, d = prev.d;
    const xa = Math.max(1, T.x0 - 1), xb = Math.min(SIZE - 2, T.x1 + 1);
    const ya = Math.max(1, T.y0 - 1), yb = Math.min(SIZE - 2, T.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        const c = s[i];
        if (c) { d[i] = c; continue; }
        const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
        if (n) d[i] = ol === 0 ? d[i] : ol || ink(n);
      }
    }
    grow(prev, xa, ya, xb, yb);
  }
  function build(fn) {
    const L = mk(), prev = G;
    G = L;
    fn();
    G = prev;
    return L;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // 層を平行移動して重ねる（移動量は設計座標）。colDy は列ごとの縦ずれ（画素）
  function blit(L, dx = 0, dy = 0, colDy) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), s = L.d;
    if (L.x1 < 0) return;
    for (let x = L.x0; x <= L.x1; x++) {
      const tx = x + ox, ty = oy + (colDy ? colDy(x) : 0);
      if (tx < 1 || tx > SIZE - 2) continue;
      for (let y = L.y0; y <= L.y1; y++) {
        const c = s[y * SIZE + x], yy = y + ty;
        if (c && yy >= 1 && yy <= SIZE - 2) G.d[yy * SIZE + tx] = c;
      }
    }
    grow(G, Math.max(1, L.x0 + ox), 1, Math.min(SIZE - 2, L.x1 + ox), SIZE - 2);
  }
  // 支点(px,py)まわりに回転して重ねる
  function rot(L, a, px0, py0, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const cx = (px0 + CX) * Z, cy = (py0 + CY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let ax = SIZE, ay = SIZE, bx = 0, by = 0;
    for (let k = 0; k < 4; k++) {
      const x = (k & 1 ? L.x1 + 1 : L.x0) - cx, y = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const u = cx + tx + x * ca - y * sa, v = cy + ty + x * sa + y * ca;
      ax = Math.min(ax, u); bx = Math.max(bx, u); ay = Math.min(ay, v); by = Math.max(by, v);
    }
    ax = Math.max(1, Math.floor(ax)); ay = Math.max(1, Math.floor(ay));
    bx = Math.min(SIZE - 2, Math.ceil(bx)); by = Math.min(SIZE - 2, Math.ceil(by));
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * SIZE + sx];
        if (c) G.d[y * SIZE + x] = c;
      }
    }
    grow(G, ax, ay, bx, by);
  }

  // 図形（座標は16bit版と同じ設計座標）
  const px = x => (x + CX) * Z, py = y => (y + CY) * Z;
  function ell(cx, cy, rx, ry, c, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), r = Math.max(rx, ry);
    const xa = Math.max(LO, Math.floor(px(cx - r))), xb = Math.min(HI, Math.ceil(px(cx + r)));
    const ya = Math.max(LO, Math.floor(py(cy - r))), yb = Math.min(HI, Math.ceil(py(cy + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY, dy = ly - cy;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX, dx = lx - cx;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (typeof c === "number") { set(X, Y, c); continue; }
        const wx = nx * ca - ny * sa, wy = nx * sa + ny * ca;
        let v = (-0.45 * wx - 0.55 * wy + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (d > 0.55 && wx * 0.6 + wy * 0.8 > 0.68 * Math.sqrt(d)) v += 0.13;
        if (o.t) v += o.t(lx, ly, X, Y, nx, ny);
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  // 多角形。b は縁の丸み幅（設計単位、0で平ら）
  function poly(p, c, o = {}) {
    const n = p.length, q = p.map(v => [px(v[0]), py(v[1])]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const bw = (o.b === undefined ? 1.6 : o.b) * Z, flat = typeof c === "number";
    const xs = [];
    for (let Y = Math.max(LO, Math.floor(b)); Y <= Math.min(HI, Math.ceil(f)); Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const u = q[i], w = q[j];
        if ((u[1] > yc) !== (w[1] > yc)) xs.push(u[0] + (w[0] - u[0]) * (yc - u[1]) / (w[1] - u[1]));
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(HI, Math.floor(xs[k + 1] - 0.5));
        for (let X = Math.max(LO, Math.ceil(xs[k] - 0.5)); X <= end; X++) {
          if (flat) { set(X, Y, c); continue; }
          const xc = X + 0.5;
          let v = 0.55 - 0.24 * (xc - mx) / hw - 0.32 * (yc - my) / hh + (o.k || 0);
          if (bw > 0) {
            let best = bw * bw, ux = 0, uy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const s = q[j], dx = q[i][0] - s[0], dy = q[i][1] - s[1];
              let t = ((xc - s[0]) * dx + (yc - s[1]) * dy) / (dx * dx + dy * dy || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ex = s[0] + dx * t - xc, ey = s[1] + dy * t - yc, d2 = ex * ex + ey * ey;
              if (d2 < best) { best = d2; ux = ex; uy = ey; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best) || 1;
              v += (1 - d / bw) * 0.34 * (-0.6 * ux - 0.8 * uy) / d;
            }
          }
          if (o.t) v += o.t(xc / Z - CX, yc / Z - CY, X, Y);
          set(X, Y, pick(c, v, X, Y));
        }
      }
    }
  }
  const zGen = new Int32Array(SIZE * SIZE), zDist = new Float32Array(SIZE * SIZE);
  let gen = 0, inPath = false;
  // 太さが変わる棒。o.t は (lx,ly,X,Y,線上の位置,左右) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, c, o = {}, u0 = 0, u1 = 1) {
    const r = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1e-6, len = Math.sqrt(L);
    const xa = Math.max(LO, Math.floor(px(Math.min(x0, x1) - r))), xb = Math.min(HI, Math.ceil(px(Math.max(x0, x1) + r)));
    const ya = Math.max(LO, Math.floor(py(Math.min(y0, y1) - r))), yb = Math.min(HI, Math.ceil(py(Math.max(y0, y1) + r)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - CY;
      for (let X = xa; X <= xb; X++) {
        const lx = (X + 0.5) / Z - CX;
        let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * t, nx = (lx - x0 - ux * t) / rr, ny = (ly - y0 - uy * t) / rr, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (inPath) {
          const i = Y * SIZE + X;
          if (zGen[i] === gen && zDist[i] <= d) continue;
          zGen[i] = gen; zDist[i] = d;
        }
        if (typeof c === "number") { set(X, Y, c); continue; }
        let v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.9 + 0.08 + (o.k || 0);
        if (o.t) v += o.t(lx, ly, X, Y, u0 + (u1 - u0) * t, (ux * ny - uy * nx) / len * (rr > 0 ? 1 : 0));
        set(X, Y, pick(c, v, X, Y));
      }
    }
  }
  function path(p, r0, r1, c, o) {
    const n = p.length - 1;
    gen++; inPath = true;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o, i / n, (i + 1) / n);
    }
    inPath = false;
  }
  function bez(a, b, c, n = 10) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  // 画素単位の細線と点（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
    }
  }
  function curve(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function dot(x, y, c, w = 2, h = w) {
    const X = Math.round(px(x) - w / 2), Y = Math.round(py(y) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
  }

  // きらめき・湯気
  const WHITE = hex("#ffffff"), CREAM = hex("#fff6c2"), K = hex("#251728");
  function sparkle(x, y, r, c = hex("#ffb52e"), core = CREAM) {
    if (r < 0) return;
    const X = Math.round(px(x)), Y = Math.round(py(y)), m = Math.round(r * Z);
    for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) set(X + i, Y + j, core);
    for (let k = 1; k <= m; k++) {
      const col = k > m * 0.55 ? c : core;
      set(X - 1 - k, Y, col); set(X + k, Y, col); set(X, Y - 1 - k, col); set(X, Y + k, col);
      if (k <= m * 0.4) { set(X - 1 - k, Y - 1, col); set(X + k, Y - 1, col); set(X - 1, Y - 1 - k, col); set(X - 1, Y + k, col); }
      if (k <= m * 0.3) { set(X - 1 - k, Y - 1 - k, c); set(X + k, Y - 1 - k, c); set(X - 1 - k, Y + k, c); set(X + k, Y + k, c); }
    }
  }
  const STEAM2 = hex("#c4d0e8"), STEAM3 = hex("#9fadd0");
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24, top = y - q * h, len = Math.round((q < 0.7 ? 8 : 5) * Z);
      for (let s = 0; s < len; s++) {
        const yy = top - s / Z, Y = Math.round(py(yy));
        if (Y < 4) break;
        const X = Math.round(px(x + 1.8 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24)));
        const e = Math.sin((s + 0.5) / len * Math.PI), w = e > 0.75 ? 3 : e > 0.35 ? 2 : 1;
        for (let i = 0; i < w; i++) {
          if ((q > 0.72 || e < 0.45) && ((X + i + Y) & 1)) continue;
          set(X + i, Y, i === 0 ? WHITE : i === 1 ? STEAM2 : STEAM3);
        }
      }
    }
  }

  // よく使う配色
  const WH = R("#6f7aa0", "#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff");
  const RD = R("#4a0818", "#7e1022", "#b41a30", "#de3238", "#ff6a58", "#ffb0a0");
  const YE = R("#7a4408", "#b87614", "#e8a822", "#ffd23c", "#ffe878", "#fffbd0");
  const GR = R("#0f3024", "#1c5a34", "#2f8a40", "#56b448", "#94d85c", "#d8ff9a");
  const BR = R("#2a120f", "#4a241a", "#73401f", "#a4622c", "#cf8c46", "#efc078");
  const SK = R("#8a4638", "#c4735a", "#eaa07a", "#fcc59b", "#ffdfbd", "#fff3df");
  const BL = R("#141c46", "#1e2e6a", "#2e54a4", "#4a84d4", "#7ab8f0", "#c8ecff");
  const DK = R("#0c0812", "#1c1424", "#30233c", "#493858", "#6a5678", "#9a88a8");
  const GD = R("#4a2606", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffe8");

  const NK = R("#0a0614", "#160c24", "#2a1842", "#412660", "#5c3a82", "#7e58a8", "#a880d0");
  const BEL = R("#5c4480", "#8a6cb0", "#b498d4", "#d8c4ee", "#f4eaff");
  const PAW = R("#5c4480", "#8a6cb0", "#c4aadc", "#ece0fa", "#ffffff");
  const EAR = R("#5a1c40", "#a0406c", "#e06c94", "#ffa8c0");
  const FL = R("#0c2a90", "#1c48c8", "#2a86ff", "#5cc4ff", "#c8f4ff", "#ffffff");
  const EYE = R("#8a5408", "#c4860f", "#eeb020", "#ffd23c", "#ffe878", "#fffacc");
  const sheen = fur(1.4, 0.34);
  const tailT = (lx, ly, X, Y, u, s) => (vn(s * 4.5 + 3, u * 5) - 0.5) * 0.34;
  function tail(t, d, ph) {
    const a = Math.sin(t * 2 + ph) * 5, b = Math.cos(t * 2 + ph) * 4;
    const p = bez([34 + d * 5, 52], [34 + d * 28, 56 + b * 0.5], [34 + d * 21 + a * 0.6, 39], 10)
      .concat(bez([34 + d * 21 + a * 0.6, 39], [34 + d * 16 + a, 28 + b], [34 + d * 24 + a * 0.6, 23 + b], 8).slice(1));
    part(() => {
      path(p, 4.2, 2.6, NK, { t: tailT });
      curve(p.slice(3, 16).map(v => [v[0] - 1.4, v[1] - 1]), hex("#7e58a8"));
    }, hex("#06020e"));
    const e = p[p.length - 1];
    part(() => {
      ell(e[0], e[1], 2.6, 2.8, FL, { k: 0.1 });
      seg(e[0], e[1] - 1, e[0] + d * 0.6, e[1] - 4.6, 1.5, 0.2, FL, { k: 0.1 });
      dot(e[0] - 0.6, e[1] - 0.6, WHITE, 3);
    }, hex("#14328a"));
  }
  const legs = build(() => {
    for (const d of [-1, 1]) part(() => {
      seg(34 + d * 6, 48, 34 + d * 8, 58, 5.5, 3.8, NK, { t: sheen });
      ell(34 + d * 9, 60, 5.5, 3, NK, { t: sheen });
      for (const k of [-1, 2]) line(34 + d * 9 + k, 60.4, 34 + d * 9 + k, 62.4, hex("#06020e"), 2);
      curve(bez([34 + d * 4, 59], [34 + d * 9, 56], [34 + d * 13.6, 59], 8), hex("#7e58a8"));
    }, hex("#06020e"));
  });
  const body = build(() => {
    part(() => ell(34, 44, 11, 13, NK, { t: sheen }), hex("#06020e"));
    part(() => {
      ell(34, 46, 6, 8.5, BEL, { t: fur(1.57, 0.4) });
      for (let k = 0; k < 4; k++) curve([[31, 41 + k * 3.4], [32.4, 42.6 + k * 3.4], [34, 41.4 + k * 3.4], [35.6, 42.6 + k * 3.4], [37, 41 + k * 3.4]], hex("#b498d4"));
    }, hex("#412660"));
  });
  const head = build(() => {
    const hy = 26;
    for (const d of [-1, 1]) {
      part(() => poly([[34 + d * 5, hy - 9], [34 + d * 11, hy - 13.6], [34 + d * 16, hy - 17], [34 + d * 15.8, hy - 9], [34 + d * 15, hy - 1]], NK, { b: 1.8 }), hex("#06020e"));
      part(() => {
        poly([[34 + d * 8, hy - 9], [34 + d * 14, hy - 14], [34 + d * 13, hy - 5]], EAR, { b: 1.2 });
        for (let k = 0; k < 3; k++) line(34 + d * (9 + k), hy - 7.4 + k * 0.6, 34 + d * (11 + k), hy - 10.6 + k * 0.4, hex("#d8c4ee"));
      }, hex("#4a1430"));
    }
    part(() => {
      ell(34, hy, 14.5, 12, NK, { t: sheen });
      ell(23, hy + 5, 5, 4, NK, { t: sheen });
      ell(45, hy + 5, 5, 4, NK, { t: sheen });
      for (const d of [-1, 1]) for (let k = 0; k < 3; k++) seg(34 + d * 13, hy + 3 + k * 2.4, 34 + d * (17.6 - k), hy + 4 + k * 3, 1.3, 0.2, NK, { k: 0.1 });
    }, hex("#06020e"));
    // 手拭い
    part(() => {
      poly([[20, hy - 2], [22, hy - 9], [28, hy - 13], [34, hy - 14], [40, hy - 13], [46, hy - 9], [48, hy - 2], [42, hy - 6], [34, hy - 7], [26, hy - 6]], WH, { b: 1.6, k: 0.14, t: (lx, ly, X, Y) => (((X + Y) & 3) === 0 ? -0.07 : 0) });
      clip(() => {
        for (let x = 21; x < 48; x += 5) for (let k = 0; k < 2; k++) {
          ell(x + k * 2, hy - 11 + k * 4, 1.5, 1.5, hex("#2e54a4"));
          ell(x + k * 2, hy - 11 + k * 4, 0.7, 0.7, hex("#7ab8f0"));
        }
        curve(bez([22, hy - 5], [34, hy - 12], [46, hy - 5], 12), hex("#c8d0e2"));
      });
    }, hex("#3a3c66"));
    for (const d of [-1, 1]) part(() => {
      path(bez([34 + d * 12, hy - 6], [34 + d * 15, hy + 9], [34 + d * 2, hy + 11], 10), 2.4, 1.8, WH, { k: 0.14 });
      clip(() => { ell(34 + d * 12.6, hy + 1, 0.9, 0.9, hex("#2e54a4")); ell(34 + d * 9.6, hy + 7.4, 0.9, 0.9, hex("#2e54a4")); });
    }, hex("#3a3c66"));
    part(() => {
      path([[34, hy + 12], [32, hy + 14.6], [30, hy + 16]], 1.8, 1.2, WH, { k: 0.14 });
      path([[34, hy + 12], [36, hy + 14.6], [38, hy + 16]], 1.8, 1.2, WH, { k: 0.04 });
      ell(34, hy + 11, 3, 2.5, WH, { k: 0.18 });
      line(33, hy + 10, 34.6, hy + 12.6, hex("#9fa9c4"));
    }, hex("#3a3c66"));
    part(() => poly([[32.4, hy + 3.6], [35.6, hy + 3.6], [34, hy + 5.6]], EAR, { b: 0.5, k: 0.2 }), hex("#4a1430"));
    curve([[31, hy + 7], [32.6, hy + 6], [34, hy + 6.8], [35.4, hy + 6], [37, hy + 7]], hex("#d8c4ee"), 2);
    part(() => poly([[30.8, hy + 7], [32.2, hy + 7], [31.4, hy + 9]], WH, { b: 0, k: 0.3 }), hex("#160c24"));
    for (const d of [-1, 1]) {
      curve(bez([34 + d * 9, hy + 5], [34 + d * 13, hy + 3], [34 + d * 17.6, hy + 2.6], 8), hex("#f4eaff"));
      curve(bez([34 + d * 9, hy + 7], [34 + d * 13, hy + 6.6], [34 + d * 16.6, hy + 8.4], 8), hex("#d8c4ee"));
    }
  });
  const open = build(() => {
    for (const d of [-1, 1]) part(() => {
      const x = 34 + d * 6, y = 26;
      ell(x, y, 4, 3.8, EYE, { a: -d * 0.25 });
      ell(x + 0.2, y + 0.2, 1, 2.9, K);
      dot(x - 1.8, y - 1.2, WHITE, 4, 3);
      dot(x + 1.6, y + 1.4, hex("#fffacc"), 2);
      curve(bez([x - 4.2, y - 1.4 - d * 0.8], [x, y - 5], [x + 4.2, y - 1.4 + d * 0.8], 10), hex("#06020e"), 2);
    }, hex("#160c24"));
  });
  const shut = build(() => {
    for (const d of [-1, 1]) curve(bez([34 + d * 3, 26.4], [34 + d * 6, 28.8], [34 + d * 9.4, 25.6], 10), hex("#ffe466"), 2);
  });
  function flame(f, t, x, y, ph) {
    const fy = y + Math.sin(t * 2 + ph) * 2.5, w = Math.sin(t * 6 + ph) * 1.2;
    part(() => {
      ell(x, fy, 3.8, 4, FL, { k: -0.1 });
      poly([[x - 3.6, fy - 1], [x - 1.6 + w * 0.5, fy - 4.6], [x + w, fy - 9.4], [x + 1.6 + w * 0.3, fy - 4.4], [x + 3.6, fy - 1]], FL, { b: 1.2, k: -0.12 });
      ell(x, fy + 1, 2.2, 2.4, FL, { k: 0.25 });
      ell(x, fy + 1.4, 1.1, 1.3, hex("#ffffff"));
    }, hex("#14328a"));
    dot(x + 2.4 - w * 2, fy - 7 - (f % 8) * 0.4, hex("#5cc4ff"), 2);
  }
  function scene(f, t) {
    const bob = Math.round(Math.sin(t * 2));
    tail(t, -1, 0);
    tail(t, 1, 2.4);
    blit(legs);
    blit(body, 0, bob * 0.5);
    const paw = Math.sin(t * 2) * 2;
    for (const d of [-1, 1]) {
      part(() => path([[34 + d * 9, 39 + bob], [34 + d * 14, 43], [34 + d * 10, 46 + d * paw]], 3.2, 2.8, NK, { t: sheen }), hex("#06020e"));
      part(() => {
        const x = 34 + d * 10, y = 46.5 + d * paw;
        ell(x, y, 3.4, 3, PAW);
        line(x - 1.2, y + 1, x - 1.2, y + 2.8, hex("#8a6cb0")); line(x + 1, y + 1, x + 1, y + 2.8, hex("#8a6cb0"));
      }, hex("#160c24"));
    }
    blit(head, 0, bob);
    blit(f % 24 > 20 ? shut : open, 0, bob);
    flame(f, t, 9, 17, 0);
    flame(f, t, 58, 12, 2.1);
    flame(f, t, 8, 45, 4.2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    frameL.x0 = frameL.y0 = SIZE; frameL.x1 = frameL.y1 = -1;
    G = frameL;
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nekomata_hi;
},
function(){
const kirin_beast_hi = (() => {
  // 麒麟　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = mat("4a2208 8a5412 cf8d1e f4b62e ffd95a fff6b8", "soft");
  const GOLDD = mat("2e1406 5c3410 8a5412 b87a1c dca232", "fur");
  const JADE = mat("08261c 14402f 1f7a4a 3cb45a 8fdc6a d6f5a0", "soft");
  const BELLY = mat("7a4a2a b9806a f0c890 ffe6cc fffaf0", "soft");
  const HOOF = mat("1c0e0c 4a2a1e 7a4428 b8804a", "stone");
  const BONE = mat("6a4418 b8862a f0c95a fff09a fffdf0", "grainH");
  const EYE = mat("8a86a8 d3d9ec ffffff ffffff", null, 0.02);
  const COLORS = [
    mat("4a0614 a3162a ec3d3c ff8a68 ffd0b0", "fur"),
    mat("5a300a b87a18 ffb428 ffe05a fff8c0", "fur"),
    mat("0a2a1a 1f7a4a 3cb45a 8fdc6a e8ffc0", "fur"),
    mat("121a44 2f52a8 3f86d8 6fbcf0 d8f4ff", "fur"),
    mat("1e0c34 6a35a0 9a5cd0 cc96f0 f4e4ff", "fur")
  ];
  const K = hex("251728"), DK = hex("6a3a14"), HL = hex("ffe58a");
  // 鱗模様つきの胴
  const scales = (cx, cy, rx, ry) => area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return 0;
    let v = lit(nx, ny, Math.sqrt(1 - d));
    const row = Math.floor(ly / 2.3), fy = ly / 2.3 - row;
    const fx = ((lx + (row & 1) * 1.7) / 3.4 % 1) - 0.5;
    const r = Math.sqrt(fx * fx * 3.4 + fy * fy * 0.9);
    if (ly < cy + 6 && d < 0.9) v += r > 0.82 ? -0.2 : r > 0.55 ? 0.09 : 0;
    return col(GOLD, v, x, y, lx, ly);
  });
  const bodyL = bake(() => {
    scales(39, 38, 15, 10);
    tube([[32, 38], [27, 33], [23.5, 27], [22, 21]], 7, 4.5, GOLD);
    for (let i = 0; i < 6; i++) path(bez([20 + i * 1.7, 27 + i * 2.1], [21 + i * 1.7, 30 + i * 2.1], [23 + i * 1.7, 30 + i * 2], [25 + i * 1.6, 28 + i * 2], 6), 0.28, DK);
    ell(31, 44, 6.4, 3.2, BELLY);
    for (let i = 0; i < 5; i++) line(26.5 + i * 2, 42.4 + i * 0.4, 27.5 + i * 2, 46.6 + i * 0.1, 0.22, hex("b9806a"));
  });
  const farL = bake(() => {
    tube([[36, 42], [39, 49], [37, 55]], 3, 2, GOLDD);
    part(() => tube([[49, 41], [55, 47], [53, 55]], 3.4, 2, GOLDD));
    part(() => { rbox(34.6, 54, 5.4, 3.4, 1, HOOF, 0.5); rbox(50.6, 54, 5.4, 3.4, 1, HOOF, 0.5); });
  });
  const headL = bake(() => {
    ell(20, 20, 8.2, 7.2, JADE);
    ell(13, 23, 7.2, 4.6, JADE, 0.05);
    part(() => ell(16.2, 27.2, 6, 2.4, GOLD));
    path([[8, 25.4], [12, 25.8], [18.5, 25]], 0.55, K);
    for (const x of [9.5, 12, 14.5]) poly([[x, 25.5], [x + 1.3, 25.6], [x + 0.6, 27.2]], () => WHITE);
    ell(8.6, 21.4, 1.3, 0.9, JADE, -0.3);
    disc(8.4, 21.6, 0.8, 0.5, () => K);
    for (let i = 0; i < 4; i++) path(bez([20 + i * 2, 22 + i], [21 + i * 2, 23.5 + i], [23 + i * 2, 23.5 + i], [24 + i * 1.8, 22 + i], 5), 0.24, hex("1f7a4a"));
    part(() => ell(19, 18, 3.2, 3, EYE, 0.1));
    disc(18.9, 18.2, 1.7, 2.1, flat(mat("5a2410 c05a14 ffa02a"), (lx, ly) => (ly - 16) / 4));
    disc(18.8, 18.2, 0.65, 1.7, () => K);
    disc(18.1, 17, 0.75, 0.75, () => WHITE);
    part(() => tube(bez([15, 15.2], [18, 12.4], [22, 14], [24.5, 15.6], 8), 1.5, 0.6, COLORS[1], -0.05));
  });
  const hornL = bake(() => {
    part(() => tube(bez([22, 14], [23, 8], [28, 6], [34, 5], 12), 2.7, 0.55, BONE));
    for (let i = 0; i < 5; i++) line(23 + i * 2, 9.4 - i * 0.95, 24.4 + i * 2, 11.6 - i * 1.3, 0.28, hex("8a5412"));
    part(() => { tube([[26, 17], [31.5, 13.6]], 2.5, 0.6, JADE); line(27, 16.6, 30.5, 14.4, 0.6, hex("ff9cc0")); });
  });
  const CLOUD = mat("7a1420 c8301c f4641c ff9c32 ffd860 fffbd0", "soft", 0.1);
  const cloudL = bake(() => {
    part(() => {
      for (const [x, y, r] of [[12.4, 59.6, 3], [16.6, 58, 4.2], [22, 57.8, 4.4], [26.4, 60, 2.8], [19.4, 60.4, 3.6]]) disc(x, y, r, r * 0.82, flat(CLOUD, (lx, ly) => 0.92 - Math.hypot(lx - x, (ly - y) * 1.2) / r * 0.42));
      poly([[9, 60], [4.6, 57], [10, 58], [8.4, 53.6], [14, 57]], flat(CLOUD, 0.45));
    });
    for (const [x, y] of [[16, 58.4], [23, 58.6]]) {
      path(bez([x - 3.6, y], [x - 2, y - 4], [x + 3.4, y - 3], [x + 2, y + 0.6], 12), 0.38, CLOUD.r[20]);
      path(bez([x + 2, y + 0.6], [x + 0.6, y + 2], [x - 1.4, y + 0.4], [x, y - 0.8], 10), 0.34, CLOUD.r[19]);
    }
  });

  function scene(f, ph) {
    const bob = Math.sin(ph * 2);
    const wv = (k) => Math.sin(ph * 2 - k * 0.9);
    for (let i = 0; i < 5; i++) {
      const sw = wv(i) * 2;
      const pts = bez([48, 36 + bob], [58, 36], [50 + i, 22 + i * 3], [60 + sw * 0.5, 14 + i * 6 + sw], 12);
      part(() => { tube(pts, 3.2, 0.6, COLORS[i]); path(pts.slice(2, 11), 0.25, COLORS[i].r[18]); });
    }
    stamp(farL, 0, bob * 0.4);
    stamp(bodyL, 0, bob);
    part(() => {
      tube([[46, 42 + bob], [49, 50], [45.4, 56]], 4.1, 2.1, GOLD);
      part(() => rbox(42, 55, 6.4, 3.6, 1.2, HOOF, 0.6));
      for (let k = 0; k < 3; k++) cap(46 - k * 0.7, 53.6 - k * 1.3, 43.6 - k * 0.7, 54.4 - k * 1.3, 0.7, 0.2, COLORS[1]);
    });
    const lift = 2 * Math.sin(ph * 2 + 1);
    part(() => {
      tube([[31, 41 + bob], [20, 44 + lift], [21, 51 + lift]], 4.1, 2.1, GOLD);
      part(() => rbox(18, 51 + lift, 6.4, 3.6, 1.2, HOOF, 0.6));
      for (let k = 0; k < 3; k++) cap(21.4, 49.5 + lift - k * 1.4, 24.5, 47.6 + lift - k * 1.4 + wv(k) * 0.6, 0.8, 0.2, COLORS[0]);
    });
    for (let i = 4; i >= 0; i--) {
      const x = 23 + i * 2.6, y = 16 + i * 4.6 + bob, sw = wv(i) * 2;
      const pts = bez([x, y + 2], [x + 6, y - 2], [x + 8, y + 4], [x + 13 + sw, y - 3 + sw], 10);
      part(() => { tube(pts, 3.4, 0.55, COLORS[i]); path(pts.slice(1, 9), 0.24, COLORS[i].r[19]); });
    }
    stamp(headL, 0, bob);
    stamp(hornL, 0, bob);
    path(bez([9, 22 + bob], [5, 20], [5, 28 + wv(1)], [9 + wv(2), 32], 12), 0.75, K);
    path(bez([9, 22 + bob], [5, 20], [5, 28 + wv(1)], [9 + wv(2), 32], 12), 0.36, HL);
    const cloud = (cx, cy, k, dy) => {
      const s = Math.sin(ph * 2 + k);
      stamp(cloudL, cx - 19, cy - 58 + dy);
      part(() => tube(bez([cx + 4, cy + dy], [cx + 10, cy - 1], [cx + 8, cy - 5], [cx + 11 + s, cy - 7 - s], 8), 2.1, 0.3, CLOUD, 0.02));
      part(() => tube(bez([cx - 4, cy - 2 + dy], [cx - 7, cy - 5], [cx - 4, cy - 6], [cx - 6 - s, cy - 9], 8), 1.4, 0.25, CLOUD, 0.06));
    };
    cloud(19, 58, 0, Math.sin(ph * 2));
    cloud(47, 59, 2, 0);
    spark(8, 45 + 2 * Math.sin(ph), 1 + Math.floor(f / 6) % 2, HL);
    spark(59, 48, 1 + Math.floor(f / 6 + 1) % 2, HL);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kirin_beast_hi;
},
function(){
const karakasa_kozo_hi = (() => {
  // 唐傘小僧　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const PAPER = mat("1e0c34 3c1f5c 6a35a0 9a5cd0 cc96f0 ecd4ff", "stone", 0.07);
  const SKIN = mat("7a4a44 b9806a dea286 f8c8a4 ffe6cc", "soft");
  const WOOD = mat("2a140f 7a4428 a8653a d08f52 f0bf7e", "grainH");
  const BAMBOO = mat("5a3a14 a8753a d8ac5a f8da8a", "grainV");
  const EYEW = mat("7a76a0 b8bcd6 e8ecf8 ffffff ffffff", "soft", 0.04);
  const IRIS = mat("4a0614 a3162a d02432 ff6a58 ffb0a0", null, 0.08);
  const TONGUE = mat("5a0c1c a3162a ec3d3c ff7a68 ffc0b0", "leather");
  const CLOTH = mat("5a0c1c b3202c ec3d3c ff8a70", "cloth");
  const MOUTH = mat("1a040c 4a0a18 7a1422 a82030");
  const PATCH = mat("8a5a2a d08f52 f0bf7e ffe6b8", "cloth");
  const K = hex("251728"), RIB = hex("2a1244"), RIBL = hex("b890e0");
  const eyeL = bake(() => {
    part(() => { ell(34, 24, 9.2, 8.7, EYEW, 0.08); });
    for (const [a, b, c, d] of [[25.8, 22, 28.6, 23], [26, 27, 28.4, 26.6], [42.2, 22.6, 39.8, 23.6], [41.8, 27.6, 39.6, 26.6]]) line(a, b, c, d, 0.24, hex("e8849a"));
  });
  const irisL = bake(() => {
    ell(34, 25, 4.7, 5, IRIS, 0.06);
    for (let k = 0; k < 18; k++) {
      const a = k * TAU / 18;
      line(34 + Math.cos(a) * 2.6, 25 + Math.sin(a) * 2.9, 34 + Math.cos(a) * 4.2, 25 + Math.sin(a) * 4.5, 0.2, IRIS.r[k % 2 ? 16 : 5]);
    }
    disc(34, 25, 2.4, 2.8, () => K);
    disc(32.6, 22.8, 1.3, 1.3, () => WHITE);
    disc(35.6, 27.2, 0.6, 0.6, () => WHITE);
  });
  const lidL = bake(() => {
    part(() => ell(34, 24, 9.2, 8.7, PAPER, 0.08));
    path(bez([26.5, 24], [30, 28], [38, 28], [41.5, 24], 14), 0.6, K);
    for (const x of [29, 34, 39]) line(x, 26.8, x + (x - 34) * 0.18, 29.4, 0.3, K);
  });
  const getaL = bake(() => {
    part(() => { rbox(28, 58, 4.4, 4, 0.8, WOOD, 0.34); rbox(36.8, 58, 4.4, 4, 0.8, WOOD, 0.34); });
    part(() => rbox(24.6, 54.8, 19.6, 4.2, 1.4, WOOD, 0.62));
  });

  function scene(f, ph) {
    const t = f % 24;
    const air = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
    const hop = -air * 5;
    const squash = t >= 16 ? Math.sin((t - 16) / 8 * Math.PI) * 2 : 0;
    const open = 1 - air * 0.55 + squash * 0.08;
    const Y = hop + squash;
    const hw = 14 + 11 * open;
    part(() => tube([[34, 40 + Y], [34 + air * 2, 48 + hop], [34, 55.5 + hop]], 3.7, 2.9, SKIN));
    for (let k = 0; k < 3; k++) line(32.6 + air * 1.6, 47.5 + hop + k * 1.6, 35 + air * 1.6, 48 + hop + k * 1.6, 0.2, SKIN.r[6]);
    stamp(getaL, 0, hop);
    part(() => { cap(34, 52 + hop, 29.4, 55.2 + hop, 1.1, 1, CLOTH); cap(34, 52 + hop, 39.6, 55.2 + hop, 1.1, 1, CLOTH); });
    const top = 13 + Y, rim = 41 + Y;
    const shape = [[34, top], [34 + hw * 0.45, top + 6], [34 + hw * 0.8, top + 17], [34 + hw, rim], [34 + hw * 0.6, rim - 3], [34 + hw * 0.3, rim + 2],
      [34, rim - 1], [34 - hw * 0.3, rim + 2], [34 - hw * 0.6, rim - 3], [34 - hw, rim], [34 - hw * 0.8, top + 17], [34 - hw * 0.45, top + 6]];
    part(() => poly(shape, (lx, ly, x, y) => {
      const k = Math.max(0.12, (ly - top) / (rim - top));
      const u = (lx - 34) / (hw * Math.sqrt(k));
      const s = (u * 2.6 + 9) % 1;
      const d = Math.abs(s - 0.5);
      if (d > 0.465) return RIB;
      if (d > 0.43 && s < 0.5) return RIBL;
      const uu = clamp(u * 0.85, -1, 1);
      let v = lit(uu, -0.25, Math.sqrt(1 - uu * uu * 0.9)) - 0.04 + (0.5 - d) * 0.14 - (d > 0.36 ? 0.08 : 0);
      if (ly > rim - 4) v -= 0.1;
      return col(PAPER, v, x, y, lx, ly);
    }));
    poly([[34 - hw * 0.62, 34 + Y], [34 - hw * 0.45, 37 + Y], [34 - hw * 0.6, 39.5 + Y], [34 - hw * 0.73, 36.2 + Y]], () => RIB);
    line(34 - hw * 0.62, 34 + Y, 34 - hw * 0.73, 36.2 + Y, 0.3, RIBL);
    poly([[34 + hw * 0.3, 19.6 + Y], [34 + hw * 0.5, 23 + Y], [34 + hw * 0.25, 25.4 + Y]], () => RIB);
    line(34 + hw * 0.3, 19.6 + Y, 34 + hw * 0.25, 25.4 + Y, 0.3, RIBL);
    const qx = 34 + hw * 0.5;
    part(() => rbox(qx, 30.6 + Y, 4.6, 4.8, 0.6, PATCH, 0.66, 0.8));
    for (let i = 0; i < 3; i++) { dot(qx - 0.4, 31.4 + Y + i * 1.6, K, 2); dot(qx + 4.4, 31.4 + Y + i * 1.6, K, 2); }
    part(() => {
      rbox(32, top - 4.2, 5, 4.6, 1.6, BAMBOO, 0.62);
      box(31.6, top - 1.2, 5.8, 1.2, flat(CLOTH, 0.5));
    });
    const look = 2 * Math.sin(ph);
    if (f >= 40 && f < 43) stamp(lidL, 0, Y);
    else {
      stamp(eyeL, 0, Y);
      stamp(irisL, look, Y, 0, 0, 0, false);
    }
    part(() => {
      poly([[25, 34 + Y], [43, 34 + Y], [39, 38.6 + Y], [29, 38.6 + Y]], (lx, ly, x, y) => col(MOUTH, 0.2 + (ly - 34 - Y) * 0.14, x, y, lx, ly));
    });
    for (const x of [28.4, 37.4]) poly([[x, 34 + Y], [x + 2.4, 34 + Y], [x + 2, 36.4 + Y], [x + 0.5, 36.4 + Y]], (lx) => lx < x + 1.4 ? WHITE : EYEW.r[10]);
    const sw = Math.sin(ph * 2 - 0.8) * 3;
    const tp = bez([35, 36 + Y], [38, 44 + Y], [47, 42 + Y], [48 + sw, 52 + Y - air * 3], 14);
    part(() => tube(tp, 3.9, 3.1, TONGUE));
    path(bez([35, 37 + Y], [38, 44 + Y], [46, 43 + Y], [47 + sw, 50 + Y - air * 3], 12).slice(2), 0.3, TONGUE.r[4]);
    disc(46.4 + sw * 0.9, 49 + Y - air * 2.6, 0.8, 1.2, () => TONGUE.r[20]);
    if (t >= 16 && t < 21) {
      spark(17, 61, 2, hex("d3d9ec"));
      spark(51, 61, 2, hex("d3d9ec"));
      line(14, 62.6, 20, 62.6, 0.4, hex("a3aac6"));
      line(48, 62.6, 54, 62.6, 0.4, hex("a3aac6"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return karakasa_kozo_hi;
},
function(){
const jackalope_hi = (() => {
  // ジャッカロープ　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const FUR = mat("2e180f 5a3420 8a5630 b47e48 d8a870 f4d4a0", "fur", 0.08);
  const FURL = mat("5a3420 9a6a40 d0a06a f0cc96 fdebc8", "fur", 0.08);
  const BELLY = mat("9a8a92 d3c8cc ffeedc fffaf0 ffffff", "fur", 0.08);
  const PINK = mat("6a1c48 b03a68 e8649a ff9cc0 ffd0e0", "soft");
  const ANT = mat("5a3820 a8753a d8ac6a f4d8a0 fff6d8", "grainV");
  const EYE = mat("120806 2a140f 5a2e1a 9a5a2a");
  const K = hex("251728"), DK = hex("4a2a18"), WH = hex("f4ecf4"), TIP = hex("fbe0b4");
  // 毛先を一本ずつ植える
  const tufts = (cx, cy, rx, ry, n, seed, c1, c2) => {
    for (let i = 0; i < n; i++) {
      const a = hash(i, seed) * TAU, r = Math.sqrt(hash(seed, i)) * 0.85;
      const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      line(x, y, x + 1, y + 1.2, 0.2, i % 3 ? c1 : c2);
    }
  };
  const tailL = bake(() => { ell(55, 47, 6.2, 6.7, BELLY); tufts(55, 47, 6, 6.4, 18, 3, WH, BELLY.r[9]); });
  const bodyL = bake(() => {
    part(() => tube([[33, 46], [32, 59]], 4, 3, FUR, -0.16));
    part(() => { ell(40, 45, 17, 14, FUR); tufts(40, 44, 16, 13, 80, 7, FUR.r[16], FUR.r[6]); });
    part(() => { ell(45, 49, 12, 11, FUR, 0.04); tufts(45, 49, 11, 10, 40, 11, FUR.r[17], FUR.r[7]); });
    part(() => { ell(43, 58.2, 11.4, 3.8, FURL); for (const x of [34.5, 37.5]) line(x, 58.4, x - 0.6, 61, 0.3, DK); });
    part(() => {
      ell(27, 46, 8.2, 10.2, BELLY, -0.04);
      for (let i = 0; i < 26; i++) {
        const x = 22 + hash(i, 5) * 10, y = 39 + hash(5, i) * 15;
        line(x, y, x - 0.6, y + 1.8, 0.2, i % 2 ? WHITE : BELLY.r[10]);
      }
    });
    part(() => {
      tube([[25, 46], [23, 59]], 4.3, 3.2, FURL);
      part(() => ell(22, 59.2, 4.7, 2.9, FURL, 0.08));
    });
    line(20.2, 59.4, 20, 61.6, 0.28, DK);
    line(23, 59.6, 23, 61.8, 0.28, DK);
  });
  const earB = bake(() => {
    part(() => tube([[30, 24], [38, 17], [47.4, 9.8]], 4.7, 2.5, FUR, -0.04));
    tube([[33, 21.4], [39.6, 16], [45.2, 11]], 2, 0.6, PINK, -0.08);
    cap(45, 11.6, 48, 9.4, 2.2, 1, mat("1c0e0c 3a2018 6a3c24 9a6236", "fur"));
  });
  const earF = bake(() => {
    part(() => tube([[28, 24], [33, 15], [38.2, 7.8]], 5.1, 2.7, FUR, 0.08));
    tube([[29.4, 21], [33, 14.6], [36.2, 9.4]], 2.2, 0.6, PINK, 0.04);
    cap(36.6, 10.4, 38.6, 7.4, 2.4, 1.2, mat("2a140f 4a2a1e 7a4428 a86a3a", "fur"));
    for (let i = 0; i < 7; i++) line(28.5 + i * 0.9, 20.5 - i * 1.6, 30.2 + i * 0.9, 20 - i * 1.6, 0.18, TIP);
  });
  const headL = bake(() => {
    part(() => {
      ell(26, 32, 12.2, 11.2, FUR, 0.05);
      ell(19, 36, 8.2, 7.1, FURL);
      tufts(27, 29, 10, 8, 40, 19, FUR.r[18], FUR.r[8]);
    });
    ell(17, 39.2, 6.2, 4.1, BELLY);
    path(bez([18, 25.4], [21, 23.8], [25, 24.6], [27, 27], 10), 0.4, FURL.r[19]);
    disc(27, 37.2, 3.1, 1.9, flat(PINK, 0.6));
  });
  const antL = bake(() => {
    part(() => {
      tube([[22, 23], [17, 17], [16, 12], [18, 7.6]], 2.3, 0.8, ANT);
      tube([[17, 17], [11, 15], [8, 9.8]], 1.7, 0.65, ANT);
      tube([[16, 11], [11, 7.8]], 1.35, 0.55, ANT);
    });
    path([[21, 21.6], [17.2, 16.6], [16, 12.4]], 0.22, ANT.r[20]);
    for (const [x, y] of [[20, 20], [18.4, 18.2], [13.6, 15.6]]) disc(x, y, 0.55, 0.55, () => ANT.r[5]);
  });
  const eyeL = bake(() => {
    part(() => ell(22.5, 30, 3.8, 4.2, EYE));
    disc(22.4, 30.3, 2.3, 2.8, () => hex("140806"));
    disc(21.6, 28.3, 1.25, 1.3, () => WHITE);
    disc(23.8, 32, 0.65, 0.65, () => TIP);
    path(bez([18.6, 27.6], [20, 24.8], [25, 24.8], [26.6, 28], 10), 0.3, DK);
  });

  function scene(f, ph) {
    const tilt = Math.sin(ph) * 0.09;
    const breathe = Math.sin(ph * 2) * 0.5;
    const tw = f % 12 < 6 && f % 3 === 0 ? 1 : 0;
    stamp(tailL, 0, 0);
    stamp(bodyL, 0, -breathe);
    stamp(earB, 0, 0, tilt * 1.4, 30, 24);
    stamp(earF, 0, 0, tilt, 27, 22);
    stamp(headL, 0, 0);
    stamp(antL, 0, 0, tilt, 22, 22);
    if (f >= 30 && f < 33) {
      path(bez([19, 29.6], [20.6, 31.6], [24.4, 31.6], [26, 29.6], 10), 0.55, K);
    } else stamp(eyeL, 0, 0);
    part(() => ell(12.6, 34.2 - tw * 0.8, 2.7, 2.3, PINK, 0.06));
    disc(11.6, 33.8 - tw * 0.8, 0.5, 0.45, () => PINK.r[3]);
    path([[13, 36.2 - tw * 0.8], [13.8, 39.6], [17, 40.2 - tw * 0.6]], 0.3, DK);
    line(13.8, 39.6, 12, 40.6, 0.3, DK);
    for (let k = 0; k < 3; k++) {
      path([[14.4, 36.8 + k], [11, 35.6 + k * 2.4 - tw * 0.5], [7, 34.2 + k * 4.2 - tw]], 0.22, WH);
      dot(16 + k * 0.4, 36 + k * 1.3, DK);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jackalope_hi;
},
function(){
const triumphal_arch_hi = (() => {
  // 凱旋門　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const STONE = mat("4a4668 7c7a9c b4b4cc dcdcea f2f0f4 fffef8", "stone", 0.07);
  const LIT = mat("8a5a1a d09a3a ffd870 fff6b8 fffff4", "stone");
  const GOLD = mat("5a3208 8a5412 cf8d1e ffcb3d fff09a ffffff", "metal");
  const BLUE = mat("121a44 1f2a63 2f52a8 3f86d8 9cd4f8", "cloth");
  const WHITEC = mat("7a76a0 b4b8d0 e4e8f4 ffffff", "cloth");
  const REDC = mat("4a0614 a3162a d02432 ec3d3c ff9a80", "cloth");
  const MORTAR = hex("8886a6"), DEEP = hex("5a5678"), HI = hex("ffffff");
  const wall = (lx, ly, x, y) => {
    const dx = lx - 34;
    if (Math.abs(dx) <= 11 && (ly >= 39 || dx * dx + (ly - 39) * (ly - 39) <= 121)) return 0;
    const row = Math.floor((ly - 25) / 4.2), fy = (ly - 25) - row * 4.2;
    const bx = (lx + (row & 1) * 3.6 + 72) % 7.2, block = Math.floor((lx + (row & 1) * 3.6) / 7.2);
    if (fy < 0.42 || bx < 0.42) return MORTAR;
    let v = 0.68 + (hash(block, row) - 0.5) * 0.14 - (lx - 34) * 0.0042;
    if (fy < 0.95 || bx < 0.95) v += 0.13;
    if (fy > 3.6) v -= 0.1;
    if (Math.abs(dx) <= 13.6 && ly > 39) v -= 0.08;
    return col(STONE, v, x, y, lx, ly);
  };
  const archL = bake(() => {
    part(() => poly([[9, 25], [59, 25], [59, 58], [9, 58]], wall));
    // アーチの縁石（楔形の石を放射状に）
    part(() => area(20, 25, 48, 40, (lx, ly, x, y) => {
      const dx = lx - 34, dy = ly - 39, r = Math.sqrt(dx * dx + dy * dy);
      if (dy > 0 || r < 11 || r > 14.4) return 0;
      const a = Math.atan2(-dy, dx) / Math.PI * 11, k = Math.floor(a);
      if (a - k < 0.12) return MORTAR;
      return col(STONE, (r < 11.8 ? 0.52 : r > 13.6 ? 0.92 : 0.76) + (k & 1) * 0.06 - dx * 0.008, x, y, lx, ly);
    }));
    part(() => { rbox(20.6, 39, 3.4, 19, 0.4, STONE, 0.78, 0.8); rbox(44, 39, 3.4, 19, 0.4, STONE, 0.6, 0.8); });
    part(() => { rbox(19.8, 38, 5, 2.4, 0.4, STONE, 0.84, 0.6); rbox(43.2, 38, 5, 2.4, 0.4, STONE, 0.7, 0.6); });
    // 肩の浮き彫り（翼の人物）
    for (const d of [-1, 1]) {
      const X = (u) => 34 + d * u;
      for (let i = 0; i < 4; i++) path(bez([X(13), 31 + i], [X(15), 27.6 + i], [X(17), 29 + i], [X(18.4), 27.4 + i * 1.8], 8), 0.3, DEEP);
      ell(X(12.4), 29, 1.3, 1.3, STONE, 0.1);
      cap(X(12.6), 30.4, X(15.4), 34.6, 1.1, 0.7, STONE, 0.1);
      line(X(11.6), 30.8, X(9.6), 27.8, 0.3, DEEP);
    }
    part(() => { poly([[31.6, 23.6], [37.4, 23.6], [36.6, 29.8], [34.5, 31], [32.4, 29.8]], (lx, ly, x, y) => col(GOLD, 0.72 - (lx - 34) * 0.1 - (ly - 27) * 0.04, x, y, lx, ly)); });
    path([[34.5, 25], [34.5, 29.4]], 0.45, GOLD.r[4]);
    // 柱
    for (const x of [11, 52]) {
      part(() => {
        cyl(x, 30, 6, 25, STONE, 0.02);
        for (let i = 1; i < 6; i += 1.5) { box(x + i, 31.6, 0.45, 21, () => MORTAR); box(x + i + 0.45, 31.6, 0.4, 21, () => HI); }
      });
      part(() => { rbox(x - 1.2, 27.6, 8.4, 3, 0.5, STONE, 0.86, 0.7); ell(x + 0.4, 30.6, 1.4, 1.4, STONE, 0.1); ell(x + 5.6, 30.6, 1.4, 1.4, STONE); });
      part(() => { rbox(x - 0.6, 52.6, 7.2, 2, 0.6, STONE, 0.8, 0.6); rbox(x - 1.2, 54.4, 8.4, 3.8, 0.4, STONE, 0.72, 0.8); });
    }
    // 上部の帯と屋階
    part(() => rbox(10, 10.8, 48, 10.6, 0.4, STONE, 0.72, 1));
    part(() => {
      rbox(6, 21, 56, 4.2, 0.5, STONE, 0.82, 1);
      for (let x = 8; x < 60; x += 2) box(x, 23.6, 1, 1.4, () => DEEP);
    });
    part(() => { rbox(8, 7.6, 52, 3.4, 0.5, STONE, 0.88, 0.9); });
    // 基壇
    part(() => { rbox(7, 57.8, 17, 4.6, 0.5, STONE, 0.66, 1.1); rbox(44, 57.8, 17, 4.6, 0.5, STONE, 0.58, 1.1); });
  });
  const frieze = (m) => bake(() => {
    for (let i = 0; i < 6; i++) {
      const x = 14 + i * 8;
      box(x - 3.4, 11.8, 6.8, 8.6, flat(m, 0.46));
      part(() => {
        ell(x, 14, 1.6, 1.7, m, 0.16);
        poly([[x - 2.6, 20.4], [x - 1.2, 16], [x + 1.6, 16], [x + 3.2, 20.4]], (lx, ly, px2, py2) => col(m, 0.76 - (lx - x) * 0.11 + Math.sin(lx * 4.4) * 0.08, px2, py2, lx, ly));
        cap(x + 1.2, 17, x + 3, 13, 0.6, 0.35, m, 0.1);
        cap(x - 1.2, 17, x - 2.8, 18.4, 0.6, 0.35, m);
      });
    }
  });
  const friezeA = frieze(STONE), friezeB = frieze(LIT);

  function scene(f, ph) {
    stamp(archL, 0, 0);
    stamp(friezeA, 0, 0);
    const light = 10 + (f % 48);
    for (let i = 0; i < 6; i++) {
      const x = 14 + i * 8;
      if (Math.abs(x - light) >= 6) continue;
      const ox = Math.round((x - 3.6) * Z), x1 = Math.round((x + 3.6) * Z);
      for (let y = Math.round(11.6 * Z); y < Math.round(20.6 * Z); y++) {
        for (let xx = ox; xx < x1; xx++) { const c = friezeB.d[y * S + xx]; if (c) T.d[y * S + xx] = c; }
      }
    }
    for (let x = 12; x < 58; x += 4) box(x, 21.8, 2, 1.6, flat(Math.abs(x - light) < 4 ? LIT : STONE, Math.abs(x - light) < 4 ? 0.8 : 0.5));
    // 中央の三色の布
    part(() => rbox(26.6, 30.2, 15.8, 2.2, 0.8, GOLD, 0.66, 0.8));
    part(() => {
      const hemAt = (lx) => 49 + 2 * Math.sin(ph * 3 - (lx - 28) * 0.6);
      area(28, 32, 40, 53, (lx, ly, x, y) => {
        if (lx < 28 || lx >= 40 || ly > hemAt(lx)) return 0;
        const w = Math.sin(ph * 3 - (lx - 28) * 0.6 - (ly - 32) * 0.08);
        const m = lx < 32 ? BLUE : lx < 36 ? WHITEC : REDC;
        let v = (lx < 32 ? 0.6 : lx < 36 ? 0.74 : 0.6) + w * 0.24;
        if (ly > hemAt(lx) - 1) v -= 0.18;
        if (ly < 33) v -= 0.16;
        return col(m, v, x, y, lx, ly);
      });
    });
    for (const x of [28.5, 34, 39.5]) disc(x, 31.3, 0.55, 0.55, () => GOLD.r[21]);
    // 屋上の旗
    for (const x of [13, 47]) {
      part(() => { line(x, 8, x, 3.2, 0.5, GOLD.r[10]); disc(x, 3, 0.8, 0.8, flat(GOLD, 0.85)); });
      part(() => area(x + 0.4, 2, x + 9, 11, (lx, ly, px2, py2) => {
        const u = lx - x - 0.4;
        if (u < 0 || u > 8) return 0;
        const top = 3.6 + Math.sin(ph * 3 - u * 0.8) * Math.min(1, u / 2);
        if (ly < top || ly > top + 4.2) return 0;
        const m = u < 2.7 ? BLUE : u < 5.3 ? WHITEC : REDC;
        return col(m, 0.64 + Math.cos(ph * 3 - u * 0.8) * 0.22, px2, py2, lx, ly);
      }));
    }
    spark(light > 58 ? 14 : light, 9, 2.2, hex("fff09a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return triumphal_arch_hi;
},
function(){
const sake_brewery_hi = (() => {
  // 造り酒屋　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const PLASTER = mat("6f6f92 a3aac6 d3d9ec eef0f8 fffefa", "stone", 0.05);
  const DARK = mat("100a14 1c1628 2e2a3e 48445e 6c6886", "stone");
  const TILE = mat("0e0a16 221e30 383450 565274 8884a4 b8b4cc", "metal");
  const WOOD = mat("1c0c08 4a2a1e 7a4428 a8653a d08f52", "grainV");
  const BARREL = mat("3a2010 7a4428 b8804a e4b478 fbe0b0", "grainV");
  const HOOP = mat("1c0c08 4a2a1e 8a5a2a c08a48", "cloth");
  const BRICK = mat("2a100c 5a2a1e 8a4a30 b87048", "stone");
  const NOREN = mat("0c1030 1f2a63 2c3f86 4064b0 7898d8", "cloth");
  const LEAF = mat("08200f 14402f 2a7040 4a9a48 8fc860 d0f098", "stone", 0.12);
  const STRAW = mat("8a5412 cf8d1e ffcb3d fff09a", "grainH");
  const SMOKE = mat("8a86a8 c0c4dc eceef8 ffffff");
  const RED = mat("4a0614 a3162a d02432 ff6a58", "soft");
  const SEAM = hex("140e1e"), EDGE = hex("8c88a8");
  const houseL = bake(() => {
    part(() => {
      cyl(46, 9, 7, 9, BRICK);
      for (let y = 11; y < 18; y += 1.8) box(46, y, 7, 0.4, () => BRICK.r[2]);
      rbox(45, 7.6, 9, 3, 0.6, DARK, 0.6, 0.7);
    });
    part(() => {
      box(9, 28, 50, 32, flat(PLASTER, (lx, ly) => 0.78 - (lx - 34) * 0.006 - (ly < 34 ? (34 - ly) * 0.05 : 0)));
    });
    // 腰のなまこ壁
    part(() => {
      box(9, 50, 50, 10, flat(DARK, 0.42));
      area(9, 50, 59, 60, (lx, ly) => {
        if (lx < 9 || lx > 59 || ly < 50.6 || ly > 60) return 0;
        const a = (lx + ly) % 5, b = (lx - ly + 100) % 5;
        return a < 0.8 || b < 0.8 ? (a < 0.35 || b < 0.35 ? WHITE : PLASTER.r[10]) : 0;
      });
    });
    part(() => { rbox(9, 30, 3.2, 30, 0.4, WOOD, 0.55, 0.8); rbox(55.8, 30, 3.2, 30, 0.4, WOOD, 0.4, 0.8); });
    part(() => {
      rbox(13, 42.6, 11, 14.6, 0.4, WOOD, 0.28, 0.6);
      for (let x = 14.2; x < 23; x += 1.9) rbox(x, 43.8, 1, 12.2, 0.3, BARREL, 0.56, 0.35);
      box(14, 49, 9.2, 0.9, flat(WOOD, 0.75));
    });
    part(() => {
      rbox(26, 35, 21, 25, 0.4, WOOD, 0.28, 0.8);
      rbox(28, 37, 8.4, 23, 0.3, WOOD, 0.58, 0.8);
      rbox(36.6, 37, 8.4, 23, 0.3, WOOD, 0.48, 0.8);
      for (let y = 49; y < 58; y += 2.2) { box(29, y, 6.4, 0.6, () => WOOD.r[3]); box(37.6, y, 6.4, 0.6, () => WOOD.r[3]); }
      disc(35, 52, 0.8, 0.8, flat(STRAW, 0.7));
      disc(38, 52, 0.8, 0.8, flat(STRAW, 0.6));
    });
    // 瓦屋根
    part(() => {
      poly([[15, 13], [53, 13], [63, 27.4], [5, 27.4]], (lx, ly, x, y) => {
        const u = (lx - 34) / (19 + (ly - 13) * 0.71);
        const k = (u * 9 + 20) % 1;
        const row = (ly - 13) % 3.6;
        let v = 0.5 + Math.sin(k * Math.PI) * 0.34 - (k > 0.55 ? 0.18 : 0) - u * 0.1;
        if (row < 0.5) v -= 0.22;
        else if (row > 2.8) v += 0.12;
        return col(TILE, v, x, y, lx, ly);
      });
    });
    part(() => {
      rbox(14, 10.2, 41, 3.8, 1, TILE, 0.56, 1);
      for (let x = 17; x < 53; x += 4) disc(x, 12.1, 1, 1, flat(TILE, 0.82));
      ell(14.6, 11, 2.4, 2.8, TILE, 0.05);
      ell(54.4, 11, 2.4, 2.8, TILE);
    });
    for (let x = 7; x < 62; x += 4) {
      part(() => { ell(x, 27.3, 1.9, 1.9, TILE, 0.08); disc(x, 27.3, 0.55, 0.55, () => SEAM); });
    }
    part(() => rbox(6, 29.2, 56, 1.8, 0.4, WOOD, 0.62, 0.6));
    part(() => rbox(23.6, 32.6, 26, 2.4, 1, BARREL, 0.62, 0.8));
  });
  const ballL = bake(() => {
    line(18, 29.5, 18, 32.5, 0.6, WOOD.r[6]);
    part(() => {
      ell(18, 37.6, 6.7, 6.7, LEAF);
      for (let i = 0; i < 110; i++) {
        const a = hash(i, 41) * TAU, r = Math.sqrt(hash(41, i)) * 6.8;
        const x = 18 + Math.cos(a) * r, y = 37.6 + Math.sin(a) * r;
        const hiSide = (x - 18) + (y - 37.6) < -1;
        line(x, y, x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9, 0.22, LEAF.r[hiSide ? (i % 2 ? 19 : 14) : (i % 2 ? 11 : 3)]);
      }
    });
  });
  const barrelL = bake(() => {
    part(() => {
      poly([[45.6, 46], [60.4, 46], [62, 53], [60, 62], [46, 62], [44, 53]], (lx, ly, x, y) => {
        const u = clamp((lx - 53) / 9, -1, 1);
        const stave = (Math.asin(u) * 6 + 20) % 1 < 0.14;
        return col(BARREL, lit(u, -0.1, Math.sqrt(1 - u * u)) - (stave ? 0.2 : 0), x, y, lx, ly);
      });
    });
    part(() => { rbox(45, 48.4, 16, 2.2, 0.8, HOOP, 0.6, 0.6); rbox(44.8, 57.6, 16.4, 2.2, 0.8, HOOP, 0.5, 0.6); });
    part(() => { disc(53, 46, 7.6, 1.8, flat(BARREL, (lx) => 0.86 - (lx - 53) * 0.02)); });
    disc(53, 54.2, 3.2, 3.2, flat(PLASTER, 0.9));
    disc(53, 54.2, 2.4, 2.4, flat(RED, 0.55));
    disc(53, 54.2, 0.9, 0.9, flat(PLASTER, 0.9));
  });

  function scene(f, ph) {
    stamp(houseL, 0, 0);
    for (let i = 0; i < 4; i++) {
      const sw = 1.6 * Math.sin(ph * 2 - i * 0.9);
      const x = 25 + i * 6;
      part(() => poly([[x, 35], [x + 5.4, 35], [x + 5.4 + sw, 46.4], [x + sw, 46.4]], (lx, ly, px2, py2) => {
        const k = (ly - 35) / 11.4, u = (lx - x - sw * k) / 5.4;
        let v = 0.52 + Math.sin(u * 5 + sw * 1.6) * 0.16 * (0.3 + k) - (ly < 36.2 ? 0.16 : 0);
        if (ly > 44.4 && ly < 45.2) v += 0.3;
        return col(NOREN, v, px2, py2, lx, ly);
      }));
      line(x + 2.7, 33.4, x + 2.7, 35.6, 0.5, NOREN.r[14]);
    }
    const mx = 37 + 1.6 * Math.sin(ph * 2 - 1.9) * 0.45;
    disc(mx, 40.2, 3.2, 3.2, flat(PLASTER, 0.92));
    disc(mx, 40.2, 2.2, 2.2, flat(NOREN, 0.3));
    disc(mx, 40.2, 0.9, 0.9, flat(PLASTER, 0.92));
    stamp(ballL, 0, 0);
    stamp(barrelL, 0, 0);
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      puff(49.5 + p * 7 + Math.sin(p * 6) * 1.5, 7 - p * 2.4, 1.4 + Math.sin(p * Math.PI) * 1.8, SMOKE, EDGE);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sake_brewery_hi;
}
]);
