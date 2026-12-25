window.pixelBatch("4101-hi",[
function(){
const chicken_nuggets_hi = (() => {
  // チキンナゲット　12fps・48コマ
  const Z = 2.4068, CX = 0.07, CY = -5.93;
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

  const BOX = R("#3a0610", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58", "#ffa08a");
  const NG = R("#5a2406", "#8a3f10", "#b9631a", "#e08c28", "#f9b443", "#ffd978", "#fff2b8");
  const INSIDE = R("#2a040c", "#5a0c18", "#7c1220", "#9a1828", "#b4222e");
  const SW = R("#4a0810", "#8a1020", "#c02030", "#e83a38", "#ff6a58", "#ffc0b0");
  const MU = R("#8a5408", "#c4860f", "#eeb020", "#ffd23c", "#ffe878", "#fffacc");
  const crumb = (lx, ly, X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.42 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.2 + (h2(X, Y) > 0.95 ? 0.18 : 0) - (h2(X + 7, Y) > 0.95 ? 0.2 : 0);
  function nugget(x, y, rx, ry, a) {
    part(() => {
      ell(x, y, rx, ry, NG, { a, t: crumb });
      ell(x - rx * 0.5, y + ry * 0.2, rx * 0.6, ry * 0.7, NG, { a, t: crumb });
      ell(x + rx * 0.45, y - ry * 0.15, rx * 0.6, ry * 0.75, NG, { a, t: crumb });
      for (let i = 0; i < 9; i++) {
        const q = i * TAU / 9 + a;
        ell(x + Math.cos(q) * rx * 0.74, y + Math.sin(q) * ry * 0.74, rx * 0.28, ry * 0.3, NG, { t: crumb, k: -0.13 * Math.cos(q) - 0.17 * Math.sin(q) });
      }
      clip(() => {
        for (let i = 0; i < 6; i++) {
          const dx = (h2(i, x | 0) - 0.7) * rx, dy = (h2(x | 0, i + 9) - 0.75) * ry;
          dot(x + dx, y + dy, hex("#fff0a8"), 2, 1);
          dot(x + dx + 0.5, y + dy + 0.6, hex("#b9631a"), 1);
        }
      });
    }, hex("#4e1e06"));
  }
  const back = build(() => {
    part(() => {
      poly([[6, 30], [38, 30], [36, 42], [8, 42]], INSIDE);
      line(7, 30.6, 37, 30.6, hex("#ff8a70"), 2);
    });
    nugget(15, 29, 7, 7, -0.4);
    nugget(30, 30, 7, 7, 0.5);
    nugget(22, 23, 8, 7, 0.2);
    nugget(14, 37, 7, 6, 0.3);
    nugget(29, 38, 8, 6, -0.3);
    part(() => {
      poly([[5, 36], [13, 41], [22, 43], [31, 41], [39, 36], [35, 59], [9, 59]], BOX, { b: 2.2, t: grain(0.6, 0.09) });
      clip(() => {
        poly([[5, 47.5], [22, 52.5], [39, 47.5], [39, 52.5], [22, 57.5], [5, 52.5]], MU, { b: 0.8, t: grain(0.6, 0.08) });
        curve([[5, 47], [22, 52], [39, 47]], hex("#6e0f1e"));
        curve([[5, 53], [22, 58], [39, 53]], hex("#6e0f1e"));
        line(7.5, 40, 11.5, 58, hex("#ff9a80"), 2);
        line(9.5, 41, 13, 58, hex("#ff6a58"));
        line(13, 41.5, 15.5, 58.5, hex("#8e1224"));
        line(31, 41.5, 29, 58.5, hex("#8e1224"));
        line(32, 42, 30, 58, hex("#f04844"));
        curve([[5.5, 37], [13, 42], [22, 44], [31, 42], [38.5, 37]], hex("#ffb4a0"), 2);
        line(9, 57.6, 35, 57.6, hex("#ffc531"), 2);
        // 箱の丸い飾り（文字なし）
        ell(22, 47.5, 3.6, 3.4, MU);
        ell(22, 47.5, 1.8, 1.7, BOX, { k: 0.15 });
      });
    });
    const dish = (x, y, rx, sauce) => part(() => {
      ell(x, y + 2, rx, 6, WH, { k: -0.08 });
      ell(x, y, rx, 5.5, WH, { k: 0.3 });
      ell(x, y, rx - 1.6, 4.1, WH, { k: -0.2 });
      ell(x, y + 0.3, rx - 2.2, 3.5, sauce, { t: (lx, ly, X, Y) => (vn(X * 0.14, Y * 0.3) - 0.5) * 0.28 });
      curve(bez([x - rx + 4, y - 0.6], [x - rx + 5, y - 2.4], [x - 2, y - 2.6], 6), hex("#ffffff"));
      dot(x - rx + 4, y + 0.6, hex("#ffffff"), 2);
      curve(bez([x + 2, y + 6.6], [x + rx - 3, y + 6.2], [x + rx - 1.2, y + 2.6], 6), hex("#e8edf7"));
    });
    dish(34, 57, 10, MU);
    dish(51, 54, 12, SW);
  });
  const dip = build(() => nugget(51, 26, 8, 7, -0.5));
  const coat = build(() => part(() => {
    ell(51, 30, 6.2, 3.6, SW, { t: grain(0.25, 0.12) });
    ell(48.8, 31.5, 1.8, 2.6, SW);
    ell(53.4, 31.8, 1.5, 2.2, SW);
    curve(bez([46.5, 29.5], [48.5, 27.6], [52, 27.8], 6), hex("#ffffff"));
    dot(53.5, 29, hex("#ffc0b0"), 2);
  }, hex("#4a0810")));
  function scene(f, t) {
    blit(back);
    const L = (1 - Math.cos(t + 2.2)) / 2, ny = 50 - 24 * L;
    blit(dip, 0, ny - 26);
    blit(coat, 0, ny - 26);
    if (L > 0.3) {
      const d = (f % 12) / 12, dy = ny + 8.5 + d * d * 12;
      if (dy < 52) part(() => {
        ell(51, dy, 1.5, 2.3, SW);
        seg(51, dy - 3.4, 51, dy - 1, 0.25, 1, SW);
        dot(50.4, dy - 0.4, WHITE, 1, 2);
      });
    } else {
      for (const p of [[39, 52], [63, 51], [62, 49], [40, 50]]) {
        const s = (0.3 - L) * 6;
        const x = p[0] + (p[0] < 51 ? -s : s), y = p[1] - s * (p[1] < 50 ? 1.6 : 0.8);
        dot(x, y, hex("#e83a38"), 3); dot(x, y - 0.4, hex("#ffc0b0"), 1);
      }
    }
    sparkle(56, 17, 2 * Math.sin(t * 2));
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
return chicken_nuggets_hi;
},
function(){
const subuta_plate_hi = (() => {
  // 酢豚　12fps・48コマ
  const Z = 2.3279, CX = 1.225, CY = 0.225;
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

  const MT = R("#24080a", "#4e1c0c", "#7a3010", "#a84a14", "#d0701e", "#f0a040", "#ffd48a");
  const AMB = R("#3a1204", "#6e2a0a", "#a04a12", "#cc7018", "#ea9828", "#ffc860");
  const CA = R("#7a2008", "#b03a10", "#e05a18", "#ff7e22", "#ffa23c", "#ffd08a");
  const rough = (lx, ly, X, Y) => (vn(X * 0.22, Y * 0.22) - 0.5) * 0.4 + (vn(X * 0.55, Y * 0.55) - 0.5) * 0.16;
  function meat(x, y, r) {
    part(() => {
      ell(x, y, r, r * 0.9, MT, { t: rough });
      for (let i = 0; i < 6; i++) {
        const q = i * TAU / 6 + x;
        ell(x + Math.cos(q) * r * 0.66, y + Math.sin(q) * r * 0.58, r * 0.36, r * 0.33, MT, { t: rough, k: -0.12 * Math.cos(q) - 0.18 * Math.sin(q) - 0.04 });
      }
      clip(() => {
        curve(bez([x - r * 0.7, y - r * 0.2], [x - r * 0.55, y - r * 0.7], [x, y - r * 0.68], 8), hex("#ffd48a"), 2);
        dot(x - r * 0.42, y - r * 0.48, WHITE, 3, 2);
        dot(x + r * 0.2, y - r * 0.3, hex("#ffb850"), 2);
        dot(x - r * 0.6, y + 0.1, hex("#ffd48a"), 1);
        curve(bez([x - r * 0.4, y + r * 0.66], [x + r * 0.4, y + r * 0.8], [x + r * 0.78, y + r * 0.2], 8), hex("#d0701e"));
      });
    }, hex("#2a0a08"));
  }
  function carrot(p) {
    part(() => {
      poly(p, CA, { b: 2, t: grain(0.35, 0.14) });
      clip(() => {
        const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4;
        for (let i = 0; i < 9; i++) {
          const q = i * TAU / 9;
          line(cx + Math.cos(q) * 1.4, cy + Math.sin(q), cx + Math.cos(q) * 3.2, cy + Math.sin(q) * 2.4, hex("#ffa23c"));
        }
        ell(cx, cy, 1.4, 1.1, hex("#ffc060"));
        line(p[0][0] + 1.4, p[0][1] + 1.2, p[1][0] - 2, p[1][1] + 0.6, hex("#ffd08a"), 2);
      });
    }, hex("#5a1a06"));
  }
  function pepper(x, y, d) {
    part(() => {
      poly([[x - 6, y + 2 * d], [x - 4.5, y - 2.5], [x - 1, y - 5], [x + 3, y - 4.4], [x + 6, y - 2 * d], [x + 2, y - 1], [x - 2, y + 4]], GR, { b: 1.8 });
      clip(() => {
        curve(bez([x - 4.2, y + 0.5 * d], [x - 2, y - 3.8], [x + 3.6, y - 2.8], 8), hex("#d8ff9a"), 2);
        dot(x + 1, y - 2.6, WHITE, 2);
        curve(bez([x - 3, y + 2], [x - 0.5, y - 1.2], [x + 4, y - 1.8], 8), hex("#1c5a34"));
      });
    }, hex("#0f2c1c"));
  }
  function pine(x, y, d) {
    part(() => {
      poly([[x - 6 * d, y + 3], [x, y - 7], [x + 6 * d, y + 3], [x, y + 5]], YE, { b: 2, t: grain(0.5, 0.14) });
      clip(() => {
        for (const e of [-4.6, -2.2, 0.2, 2.6, 4.8]) line(x, y - 6, x + e, y + 4, hex("#d89a1c"));
        line(x - 0.9, y - 5, x - 3.6, y + 0.5, hex("#fffbd0"), 2);
        curve([[x - 5.6, y + 2.8], [x, y + 4.4], [x + 5.6, y + 2.8]], hex("#b87614"), 2);
        dot(x + 1.5, y, WHITE, 2);
      });
    }, hex("#6a3c06"));
  }
  const back = build(() => {
    part(() => {
      ell(34, 48, 30, 15, WH, { k: -0.06 });
      ell(34, 46, 29, 13.5, WH, { k: 0.28 });
      ell(34, 46.5, 24.6, 10.9, WH, { k: -0.22 });
      ell(34, 46.8, 23.4, 10.1, WH, { k: 0.06 });
      // 縁の朱と藍の文様
      for (let i = 0; i < 64; i++) {
        const q = i * TAU / 64;
        dot(34 + Math.cos(q) * 26.8, 46.2 + Math.sin(q) * 12.2, hex(i % 4 < 2 ? "#c41c2e" : "#c8d0e2"), 2);
        if (i % 4 === 0) dot(34 + Math.cos(q) * 25.7, 46.3 + Math.sin(q) * 11.5, hex("#2e54a4"), 2, 1);
      }
      curve(bez([7, 44], [11, 35], [28, 33.6], 12), WHITE, 2);
      curve(bez([42, 60.4], [58, 58], [62.4, 50], 12), WHITE);
    });
    part(() => {
      ell(34, 47, 21, 8.5, AMB, { t: (lx, ly, X, Y) => (vn(X * 0.09, Y * 0.18) - 0.5) * 0.5 });
      curve(bez([17, 50], [22, 54], [32, 54.4], 10), hex("#ffc860"), 2);
      curve(bez([48, 52.6], [52, 50.5], [53, 47], 8), hex("#ffe0a0"));
      dot(20, 50.6, WHITE, 3, 2); dot(44, 53.4, WHITE, 2);
    }, hex("#6e2a0a"));
    carrot([[22, 29], [31, 31], [29, 39], [19, 37]]);
    pepper(41, 34, 1);
    pine(51, 39, 1);
    meat(33, 36, 7.5);
    pepper(14, 43, -1);
    meat(22, 44, 7.5);
    carrot([[42, 39], [50, 44], [44, 50], [37, 45]]);
    pine(33, 47, -1);
    meat(46, 50, 6.5);
    pepper(26, 53, 1);
    meat(15, 49, 5);
  });
  const GL = [[31, 32], [20, 41], [45, 48], [45, 42], [24, 33], [50, 37]];
  function scene(f, t) {
    blit(back);
    for (let i = 0; i < GL.length; i++) sparkle(GL[i][0], GL[i][1], 3 * Math.sin(t * 2 + i * 1.7) - 1, hex("#ffd48a"), WHITE);
    steam(20, 26, 15, f, 0);
    steam(34, 23, 15, f, 7);
    steam(49, 28, 15, f, 15);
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
return subuta_plate_hi;
},
function(){
const ebi_chili_hi = (() => {
  // エビチリ　12fps・48コマ
  const Z = 2.3279, CX = 1.225, CY = 1.725;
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

  const SAUCE = R("#4a060a", "#7a0e14", "#a81a18", "#d0301c", "#ea4a22", "#ff7a3c", "#ffb080");
  const SH = R("#6a0c08", "#a81c10", "#dc3a18", "#ff6226", "#ff8a42", "#ffc08a", "#ffe8cc");
  const back = build(() => {
    part(() => {
      poly([[5, 38], [63, 38], [61, 45], [58, 51], [53, 56], [48, 59], [20, 59], [15, 56], [10, 51], [7, 45]], WH, { b: 4, k: 0.14 });
      clip(() => {
        curve([[6, 44], [16, 48.6], [34, 49.6], [52, 48.6], [62, 44]], hex("#2e54a4"), 2);
        curve([[6, 45.8], [16, 50.4], [34, 51.4], [52, 50.4], [62, 45.8]], hex("#7ab8f0"));
        for (let x = 17; x < 56; x += 8.4) {
          for (let i = 0; i < 6; i++) {
            const q = i * TAU / 6;
            ell(x + Math.cos(q) * 1.6, 54.4 + Math.sin(q) * 1.4, 0.9, 0.9, hex("#2e54a4"));
          }
          ell(x, 54.4, 0.8, 0.7, hex("#7ab8f0"));
          curve(bez([x + 2.6, 53], [x + 4.2, 52], [x + 5.6, 53.4], 6), hex("#4a84d4"));
        }
        line(9, 47, 15, 54, WHITE, 2);
      });
    });
    part(() => {
      poly([[24, 59], [44, 59], [43, 62], [25, 62]], WH, { b: 1 });
      line(25, 61.4, 43, 61.4, hex("#9fa9c4"));
    });
    part(() => {
      ell(34, 38, 29.5, 11, WH, { k: 0.24 });
      ell(34, 38.3, 27.2, 9.4, WH, { k: -0.24 });
      curve(bez([6, 36], [10, 28], [30, 27.6], 14), WHITE, 2);
      for (let i = 0; i < 48; i++) {
        const q = i * TAU / 48;
        dot(34 + Math.cos(q) * 28.3, 38 + Math.sin(q) * 10.2, hex("#2e54a4"), i % 2 ? 1 : 2, 1);
      }
    });
    part(() => {
      ell(34, 38, 26, 8.5, SAUCE, { t: (lx, ly, X, Y) => (vn(X * 0.08 + vn(Y * 0.1, 3) * 2, Y * 0.2) - 0.5) * 0.6 });
      curve(bez([12, 41], [20, 45.6], [32, 45.8], 10), hex("#ff9a58"), 2);
      curve(bez([48, 44], [56, 42], [58, 38], 8), hex("#ffb080"));
      dot(16, 43, hex("#ffe0c0"), 3, 2); dot(50, 43.6, hex("#ffe0c0"), 2);
    });
    const shrimp = (x, y, d, a) => part(() => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const q = a + d * i * 0.358;
        pts.push([x + Math.cos(q) * 7.2, y + Math.sin(q) * 6]);
      }
      const e = pts[12], q = a + d * 4.7;
      poly([[e[0], e[1]], [e[0] + Math.cos(q - 0.9) * 6, e[1] + Math.sin(q - 0.9) * 5], [e[0] + Math.cos(q) * 3, e[1] + Math.sin(q) * 2], [e[0] + Math.cos(q + 0.9) * 6, e[1] + Math.sin(q + 0.9) * 5]], SH, { b: 1.2 });
      line(e[0], e[1], e[0] + Math.cos(q - 0.9) * 4.6, e[1] + Math.sin(q - 0.9) * 3.8, hex("#ffc08a"));
      line(e[0], e[1], e[0] + Math.cos(q + 0.9) * 4.6, e[1] + Math.sin(q + 0.9) * 3.8, hex("#ffc08a"));
      path(pts, 3.9, 1.6, SH, { t: (lx, ly, X, Y, u) => {
        const b = (u * 6.5) % 1;
        return (b < 0.16 ? -0.3 : b < 0.34 ? 0.16 : 0) + (h2(X, Y) - 0.5) * 0.08;
      } });
      clip(() => {
        for (let i = 2; i < 11; i += 2) {
          const p = pts[i];
          curve([[x + (p[0] - x) * 0.66, y + (p[1] - y) * 0.66], [x + (p[0] - x) * 1.05 - d * 0.3, y + (p[1] - y) * 1.05], [x + (p[0] - x) * 1.5, y + (p[1] - y) * 1.5]], hex("#ffd8b0"));
        }
        curve(pts.slice(1, 9).map(p => [x + (p[0] - x) * 1.18, y + (p[1] - y) * 1.18 - 0.6]), hex("#fff0dc"));
      });
    }, hex("#5a0808"));
    shrimp(46, 31, -1, 1.0);
    shrimp(20, 34, 1, 2.0);
    shrimp(35, 39, 1, 3.4);
    shrimp(52, 39, 1, 2.6);
    for (const p of [[13, 39], [31, 28], [44, 44], [23, 44]]) part(() => {
      ell(p[0], p[1], 3, 2, YE, { t: grain(0.4, 0.2) });
      ell(p[0] - 1.8, p[1] + 0.6, 1.6, 1.3, YE, { k: 0.1 });
      ell(p[0] + 1.9, p[1] - 0.3, 1.5, 1.2, YE);
    }, hex("#8a5008"));
    for (const p of [[18, 41], [33, 30], [39, 33], [27, 37], [47, 43], [55, 40], [12, 34], [36, 45], [52, 32]]) {
      part(() => {
        ell(p[0] + 0.8, p[1] + 0.8, 1.7, 1.3, GR, { k: 0.12 });
        dot(p[0] + 0.9, p[1] + 0.8, hex("#d8ff9a"), 2);
        dot(p[0] + 1, p[1] + 1, hex("#1c5a34"), 1);
      }, hex("#0f3024"));
    }
  });
  const BUB = [[30, 44, 0], [56, 37, 9], [14, 39, 17], [42, 36, 5], [39, 43, 14]];
  function scene(f, t) {
    blit(back);
    for (const b of BUB) {
      const q = (f + b[2]) % 24;
      if (q < 14) {
        const r = 1 + q / 6, y = b[1] - q / 7;
        part(() => {
          ell(b[0], y, r, r, SAUCE, { k: 0.14 });
          dot(b[0] - r * 0.35, y - r * 0.4, hex("#ffe8d0"), 2);
          dot(b[0] + r * 0.45, y + r * 0.35, hex("#ffb080"), 1);
        }, hex("#7a0a0c"));
      } else if (q < 17) {
        const s = 1 + (q - 14) * 0.5;
        for (const d of [[-3, -3], [3, -3], [0, -4.4]]) dot(b[0] + d[0] * s * 0.8, b[1] + d[1] * s * 0.8, hex("#ff9a58"), 2);
      }
    }
    steam(19, 24, 14, f, 3);
    steam(34, 20, 14, f, 11);
    steam(49, 23, 14, f, 19);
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
return ebi_chili_hi;
},
function(){
const nikujaga_bowl_hi = (() => {
  // 肉じゃが　12fps・48コマ
  const Z = 2.4068, CX = 0.07, CY = 0.57;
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

  const BW = R("#232a32", "#3f4a52", "#5b6a6e", "#7b8c8a", "#9dafa6", "#c4d2c4", "#e8f0e2");
  const BROTH = R("#2e1408", "#4a2410", "#6e3812", "#96541c", "#c07c2c", "#eab060");
  const IM = R("#7a4a10", "#b0761c", "#dca02c", "#f7c848", "#ffe27a", "#fff6c8");
  const CA = R("#7a2008", "#b03a10", "#e05a18", "#ff7e22", "#ffa23c", "#ffd08a");
  const MEAT = R("#351410", "#5a2418", "#86402a", "#ad6040", "#d0906a", "#f0c8a0");
  const glaze = (lx, ly, X, Y) => (h2(X, Y) > 0.93 ? -0.26 : h2(X + 3, Y) > 0.965 ? 0.22 : 0) + (vn(X * 0.07, Y * 0.12) - 0.5) * 0.22;
  const mash = (lx, ly, X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.2 + (h2(X, Y) > 0.92 ? 0.1 : 0);
  const back = build(() => {
    part(() => {
      poly([[23, 58], [45, 58], [43, 62], [25, 62]], R("#4a3428", "#6a4e3c", "#8a6a52", "#a8886c"), { b: 1, t: grain(0.5, 0.16) });
    });
    part(() => {
      poly([[6, 38], [62, 38], [60.5, 45], [57, 51], [52.5, 56], [47, 60], [21, 60], [15.5, 56], [11, 51], [7.5, 45]], BW, { b: 4, t: glaze });
      clip(() => {
        // 釉薬の流れ
        const drip = [[6, 38], [62, 38], [61, 46], [56, 44], [52, 52], [48, 45], [40, 47], [36, 54], [32, 46], [22, 49], [18, 45], [12, 48], [7, 44]];
        poly(drip, BW, { b: 1, k: 0.1, t: glaze });
        curve(drip.slice(2), hex("#c4d2c4"));
        line(10.5, 45, 14, 52.5, hex("#e8f0e2"), 2);
        line(12.8, 45.5, 15.6, 51, hex("#c4d2c4"));
        curve([[24, 58], [34, 59], [44, 58]], hex("#3f4a52"));
      });
    });
    part(() => {
      ell(34, 38, 29, 10.5, BW, { k: 0.12, t: glaze });
      ell(34, 38.3, 26.8, 9, BW, { k: -0.24 });
      curve(bez([7, 36], [11, 28.4], [30, 28], 14), hex("#e8f0e2"), 2);
    });
    part(() => {
      ell(34, 38, 25.5, 8, BROTH, { t: (lx, ly, X, Y) => (vn(X * 0.09, Y * 0.2) - 0.5) * 0.45 });
      curve(bez([13, 40], [19, 45], [31, 45.6], 10), hex("#eab060"), 2);
      for (const p of [[14, 36], [55, 41], [30, 45], [58, 37], [45, 46], [19, 43]]) { dot(p[0], p[1], hex("#ffd48a"), 3, 2); dot(p[0] + 0.3, p[1] + 0.1, hex("#96541c"), 1); }
    });
    const potato = (x, y, rx, ry, a) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      ell(x, y, rx, ry, IM, { a, t: mash });
      ell(x - c * rx * 0.34, y - s * rx * 0.34, rx * 0.66, ry * 0.82, IM, { a: a + 0.5, t: mash, k: 0.06 });
      ell(x + c * rx * 0.36, y + s * rx * 0.36 + 0.4, rx * 0.64, ry * 0.8, IM, { a: a - 0.3, t: mash, k: -0.07 });
      clip(() => {
        curve(bez([x - rx * 0.6, y - ry * 0.2], [x - rx * 0.35, y - ry * 0.75], [x + rx * 0.2, y - ry * 0.68], 8), hex("#fffbe0"), 2);
        curve(bez([x + rx * 0.1, y + ry * 0.7], [x + rx * 0.3, y + ry * 0.2], [x + rx * 0.8, y + ry * 0.05], 8), hex("#dca02c"));
        dot(x + rx * 0.45, y - ry * 0.15, hex("#b0761c"), 2); dot(x - rx * 0.1, y + ry * 0.45, hex("#b0761c"), 2, 1);
        dot(x - rx * 0.5, y + ry * 0.25, hex("#fff6c8"), 2);
      });
    }, hex("#6a3c0c"));
    const carrot = (x, y) => part(() => {
      poly([[x - 5, y - 3], [x + 3, y - 5], [x + 6, y + 2], [x - 2, y + 5]], CA, { b: 2.2, t: grain(0.35, 0.14) });
      clip(() => {
        for (let i = 0; i < 9; i++) {
          const q = i * TAU / 9;
          line(x + 0.4 + Math.cos(q) * 1.4, y - 0.3 + Math.sin(q) * 1.2, x + 0.4 + Math.cos(q) * 3, y - 0.3 + Math.sin(q) * 2.8, hex("#ffa23c"));
        }
        ell(x + 0.4, y - 0.3, 1.4, 1.2, hex("#ffc060"));
        line(x - 3.4, y - 2.6, x + 1.8, y - 3.9, hex("#ffd08a"), 2);
      });
    }, hex("#5a1a06"));
    const meat = (x, y, d) => part(() => {
      const pts = bez([x - 8, y + 2], [x - 1, y - 5 * d], [x + 3, y + 1]).concat(bez([x + 3, y + 1], [x + 6, y + 3], [x + 8, y - 2], 4));
      path(pts, 2.6, 2.2, MEAT, { t: (lx, ly, X, Y, u) => (vn(u * 26, ly * 1.4) - 0.5) * 0.34 });
      clip(() => {
        curve(pts.slice(1, 12).map(p => [p[0], p[1] - 0.8]), hex("#f0c8a0"));
        curve(pts.slice(4, 14).map(p => [p[0], p[1] + 0.9]), hex("#d0906a"));
        dot(x - 3, y - 1.6 * d, hex("#fff0dc"), 2, 1);
      });
    }, hex("#2e100c"));
    const pea = (x, y, a) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      const pts = bez([x - 4.8 * c, y - 4.8 * s], [x + 2 * s, y - 2 * c], [x + 4.8 * c, y + 4.8 * s], 8);
      path(pts, 1.7, 1.1, GR);
      clip(() => {
        curve(pts.slice(1, 8), hex("#2f8a40"));
        for (let i = 2; i <= 6; i += 2) { ell(pts[i][0], pts[i][1], 1, 0.9, GR, { k: 0.2 }); dot(pts[i][0] - 0.3, pts[i][1] - 0.4, hex("#d8ff9a"), 1); }
      });
    }, hex("#0f3024"));
    potato(23, 30, 8, 7, -0.3);
    potato(43, 29, 8, 7, 0.4);
    carrot(33, 27);
    meat(33, 34, 1);
    potato(15, 39, 7, 6, 0.5);
    carrot(52, 37);
    potato(36, 41, 8, 6.5, 0.1);
    meat(22, 41, -1);
    meat(47, 41, 1);
    carrot(26, 45);
    pea(32, 32, -0.4);
    pea(48, 33, 0.6);
    pea(18, 34, 0.3);
    pea(44, 45, -0.3);
  });
  const GL = [[20, 27], [40, 26], [33, 39], [13, 37], [50, 35]];
  function scene(f, t) {
    blit(back);
    for (let i = 0; i < GL.length; i++) sparkle(GL[i][0], GL[i][1], 3 * Math.sin(t * 2 + i * 1.9) - 1, hex("#ffd48a"), WHITE);
    steam(21, 21, 13, f, 0);
    steam(35, 19, 13, f, 9);
    steam(48, 22, 13, f, 17);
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
return nikujaga_bowl_hi;
},
function(){
const tsukemen_set_hi = (() => {
  // つけ麺　12fps・48コマ
  const Z = 2.1846, CX = 4.035, CY = 6.535;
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

  const BM = R("#2a1a0a", "#3e2a14", "#5e421c", "#806028", "#a48038", "#ccaa5c");
  const NO = R("#7a4e08", "#b07a10", "#e0a81e", "#ffd23c", "#ffe878", "#fffacc");
  const LQ = R("#10080c", "#24161a", "#3e2626", "#5e3a30", "#84523c", "#b4805a", "#e8c49a");
  const SOUP = R("#220c04", "#3a160a", "#5c2a0c", "#7e4012", "#a86020", "#e4a040");
  const weave = (lx, ly, X, Y) => (((X >> 2) + (Y >> 2)) & 1 ? (Y % 4 < 2 ? 0.2 : -0.06) : (X % 4 < 2 ? 0.02 : -0.2));
  const back = build(() => {
    part(() => {
      ell(21, 52, 18, 10.5, BM, { t: grain(0.4, 0.14) });
      ell(21, 50.4, 17.2, 8.8, BM, { k: 0.22 });
      ell(21, 50, 15.6, 7.8, BM, { k: -0.04, t: weave });
      for (let x = 7; x < 37; x += 4) curve([[x, 43.5], [x, 57]], hex("#3e2a14"));
      clip(() => {});
      for (let i = 0; i < 60; i++) {
        const q = i * TAU / 60;
        line(21 + Math.cos(q) * 16.2, 50.4 + Math.sin(q) * 8.3, 21 + Math.cos(q + 0.05) * 17.2, 50.6 + Math.sin(q + 0.05) * 8.9, hex("#4a3418"));
      }
    });
    const coil = (x, y, rx, ry, a) => part(() => {
      const p = [];
      for (let i = 0; i <= 16; i++) { const q = a + i * 0.315; p.push([x + Math.cos(q) * rx, y + Math.sin(q) * ry]); }
      path(p, 1.8, 1.8, NO);
      curve(p.slice(2, 12).map(v => [v[0] - 0.4, v[1] - 0.8]), hex("#fff8c0"));
    }, hex("#8a5a0a"));
    coil(17, 50, 10, 5, 2.6);
    coil(26, 49, 9, 5, 0.5);
    coil(14, 48.5, 6, 3.6, 4.4);
    coil(20, 46, 9, 5, 4.0);
    coil(28, 52, 6, 3.4, 5.6);
    coil(22, 49, 6, 3, 1.5);
    coil(19, 53, 8, 3, 0.1);
    part(() => {
      poly([[34, 40], [63, 40], [62, 47], [60, 53], [55, 60], [42, 60], [37, 53], [35, 47]], LQ, { b: 4 });
      clip(() => {
        curve([[34, 44.4], [48.5, 46.4], [63, 44.4]], hex("#e8b450"), 2);
        curve([[34, 46], [48.5, 48], [63, 46]], hex("#8a5a20"));
        for (let x = 41; x <= 57; x += 8) {
          curve(bez([x - 3, 52], [x - 3, 49], [x, 50.4], 6).concat(bez([x, 50.4], [x + 3, 48.6], [x + 3.4, 52], 6)), hex("#c49440"));
          curve(bez([x - 2, 52.8], [x, 51.4], [x + 2.4, 52.8], 6), hex("#8a5a20"));
        }
        line(38.6, 47, 40.6, 55, hex("#b88a6a"), 2);
        line(41.4, 48, 42.4, 52, hex("#e8c49a"));
        line(44, 58.6, 53, 58.6, hex("#5e3a30"), 2);
      });
    });
    part(() => {
      ell(48.5, 40, 15, 5.5, LQ, { k: 0.1 });
      ell(48.5, 40.3, 13.4, 4.5, LQ, { k: -0.3 });
      curve(bez([34.6, 39], [37, 35], [48, 34.8], 10), hex("#e8c49a"), 2);
    });
    part(() => {
      ell(48.5, 40.5, 12.5, 3.8, SOUP, { t: (lx, ly, X, Y) => (vn(X * 0.14, Y * 0.3) - 0.5) * 0.4 });
      for (const p of [[44, 42], [54, 41.4], [46, 39], [58, 40.4], [50, 43]]) { dot(p[0], p[1], hex("#e4a040"), 3, 2); dot(p[0] + 0.3, p[1] + 0.1, hex("#7e4012"), 1); }
    }, hex("#1c0a04"));
    part(() => {
      ell(43, 40.4, 3.4, 2, WH, { k: 0.2 });
      const sp = [];
      for (let i = 0; i <= 16; i++) { const q = i * 0.62, r = 0.2 + i * 0.12; sp.push([43 + Math.cos(q) * r, 40.4 + Math.sin(q) * r * 0.6]); }
      curve(sp, hex("#e8447a"));
    }, hex("#7a3050"));
    for (const p of [[55, 39.4], [57, 40.8], [52.4, 38.6], [50, 41.8]]) part(() => {
      ell(p[0], p[1], 1.2, 0.9, GR, { k: 0.2 });
      dot(p[0], p[1], hex("#d8ff9a"), 1);
    }, hex("#0f3024"));
  });
  function scene(f, t) {
    blit(back);
    const p = (1 - Math.cos(t)) / 2;
    const hx = 23 + 24 * p, hy = 14 + 7 * p - 5 * Math.sin(Math.PI * p);
    for (let i = -2; i <= 2; i++) {
      const end = Math.min(hy + 22 + (i & 1) * 3, p > 0.6 ? 40 : 46);
      const sw = Math.sin(t * 3 + i) * 1.1;
      part(() => {
        const s = bez([hx + i, hy], [hx + i * 3.6 + sw, hy + 9], [hx + i * 3 - sw, end], 10);
        path(s, 1.05, 1.05, NO);
        curve(s.slice(1, 8).map(v => [v[0] - 0.4, v[1]]), hex("#fffacc"));
      }, hex("#8a5a0a"));
    }
    part(() => {
      ell(hx, hy + 1, 4.2, 2.8, NO);
      curve(bez([hx - 3.6, hy + 1.4], [hx, hy - 1], [hx + 3.6, hy + 1.4], 8), hex("#b07a10"));
      curve(bez([hx - 3, hy + 2.6], [hx, hy + 0.6], [hx + 3, hy + 2.8], 8), hex("#fff8c0"));
    }, hex("#8a5a0a"));
    for (const c of [[2, -9], [-1, -11]]) {
      const dy = c === 0 ? 0 : c[1] === -9 ? 2 : -1, ex = c[1] === -9 ? 14 : 10;
      part(() => {
        seg(hx - 4, hy + dy, hx + ex, hy + c[1], 0.75, 1.4, BR, { t: (lx, ly, X, Y, u, s) => (vn(u * 4, s * 6) - 0.5) * 0.3 });
        line(hx + ex - 3.6, hy + c[1] + 1.4, hx + ex - 2.6, hy + c[1] + 3.2, hex("#d02432"), 2);
      });
    }
    if (p > 0.6) {
      for (const d of [[-6, 39], [6, 39], [-7, 37], [7, 37]]) dot(hx + d[0], d[1] - Math.sin(t * 6) * 0.6, hex(d[1] > 38 ? "#e4bc62" : "#c49440"), 3, 2);
      curve(bez([hx - 5.4, 40], [hx, 41.8], [hx + 5.4, 40], 10), hex("#e4a040"));
    } else {
      const d = (f % 12) / 12, dy = hy + 25 + d * d * 14;
      if (dy < 44) part(() => {
        ell(hx + 1, dy, 1.4, 2.2, SOUP, { k: 0.3 });
        seg(hx + 1, dy - 3.2, hx + 1, dy - 1, 0.25, 0.9, SOUP, { k: 0.3 });
        dot(hx + 0.6, dy - 0.3, hex("#ffe0a0"), 1, 2);
      }, hex("#3a1804"));
    }
    sparkle(55, 39, 3 * Math.sin(t * 3) - 1, hex("#c49440"), WHITE);
    steam(58, 33, 10, f, 4);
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
return tsukemen_set_hi;
},
function(){
const pirozhki_bun_hi = (() => {
  // ピロシキ　12fps・48コマ
  const Z = 2.4483, CX = -1.007, CY = -3.507;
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

  const CR = R("#5a2206", "#8a3c0c", "#b9601a", "#de8a26", "#f6b23c", "#ffd66e", "#fff2bc");
  const CRUMB = R("#b07830", "#e8b866", "#f8d894", "#ffeab8", "#fff8e0");
  const FILL = R("#24100a", "#3c170c", "#5e2812", "#86401a", "#a85a24", "#d08a40");
  const EW = R("#9aa0c0", "#d8dcec", "#f4f6fc", "#ffffff");
  const YK = R("#a85408", "#e88a10", "#ffb520", "#ffdc50", "#fff6a0");
  const fried = (lx, ly, X, Y) => (vn(X * 0.09, Y * 0.09) - 0.5) * 0.4 + (vn(X * 0.3, Y * 0.3) - 0.5) * 0.16 + (h2(X, Y) > 0.955 ? 0.2 : h2(X + 5, Y) > 0.97 ? -0.2 : 0);
  function blister(x, y, r) {
    ell(x, y, r, r * 0.7, CR, { k: 0.16 });
    curve(bez([x - r, y + r * 0.6], [x, y + r], [x + r, y + r * 0.2], 6), hex("#b9601a"));
  }
  const back = build(() => {
    part(() => {
      ell(27, 28, 21, 13, CR, { a: -0.28, t: fried });
      clip(() => {
        const s = bez([10, 30], [21, 15], [43, 18], 16);
        path(s, 0.8, 0.8, CR, { k: 0.25 });
        curve(s.map(v => [v[0] + 0.5, v[1] + 1.6]), hex("#b9601a"));
        for (let i = 1; i < 16; i += 2) line(s[i][0], s[i][1] - 1, s[i][0] - 1.4, s[i][1] + 1.4, hex("#8a3c0c"));
        line(17, 24, 21, 21.4, hex("#fff0b0"), 2); line(23, 20.6, 26, 19.8, hex("#fff0b0"), 2);
        blister(34, 25, 2); blister(20, 30, 1.6); blister(38, 30, 1.3);
      });
    }, hex("#4e1c04"));
    part(() => {
      ell(39, 46, 24, 15, CR, { a: 0.05, t: fried });
      clip(() => {
        const s = bez([44, 34], [60, 35.5], [61.4, 48], 12);
        path(s, 1, 0.6, CR, { k: 0.3 });
        line(50, 35.4, 54, 37, hex("#fff6c8"), 2);
        blister(57, 45, 1.8); blister(52, 54, 1.5); blister(48, 33, 1.2);
      });
    }, hex("#4e1c04"));
    part(() => {
      ell(33, 46.5, 16, 12.5, CRUMB, { t: grain(0.5, 0.3) });
      for (let i = 0; i < 50; i++) {
        const q = i * 2.4, r = 0.82 + h2(i, 4) * 0.14;
        dot(33 + Math.cos(q) * 16 * r, 46.5 + Math.sin(q) * 12.5 * r, hex(i % 3 ? "#d8a054" : "#fff8e0"), 2, 1 + (i & 1));
      }
    }, hex("#8a3c0c"));
    part(() => {
      ell(33, 47, 12.5, 9.5, FILL, { t: grain(0.3, 0.2) });
      for (let i = 0; i < 52; i++) {
        const q = i * 2.399, r = Math.sqrt((i + 0.5) / 52) * 0.92;
        const x = 33 + Math.cos(q) * 12.5 * r, y = 47 + Math.sin(q) * 9.5 * r;
        ell(x, y, 1.5, 1.2, FILL, { k: (h2(i, 1) - 0.4) * 0.3 });
        if (i % 4 === 0) dot(x - 0.5, y - 0.5, hex("#e8a058"), 1);
        if (i % 9 === 0) dot(x + 0.8, y, hex("#24100a"), 2, 1);
      }
      for (const p of [[24, 45], [37, 41], [42, 46], [31, 53], [22, 50]]) { dot(p[0], p[1], hex("#ffa23c"), 3, 2); dot(p[0] + 1, p[1] + 1.4, hex("#f8d894"), 2); }
    }, hex("#c98a3a"));
    const egg = (x, y, r) => part(() => {
      ell(x, y, r, r * 0.85, EW);
      ell(x + 0.5, y + 0.5, r * 0.55, r * 0.5, YK, { t: grain(0.6, 0.18) });
      dot(x - r * 0.05, y, hex("#fffbd0"), 2);
    }, hex("#8a5418"));
    egg(29, 45, 5.5);
    egg(39, 50, 3.8);
    for (const p of [[40.5, 43.5], [42, 44.6], [25.6, 52.4], [27, 53], [35, 39.6]]) part(() => {
      ell(p[0], p[1], 1.2, 0.8, GR, { a: p[0] * 1.7, k: 0.2 });
    }, hex("#0f3024"));
  });
  function scene(f, t) {
    blit(back);
    steam(29, 37, 24, f, 0);
    steam(40, 36, 21, f, 8);
    sparkle(55, 22, 2.5 * Math.sin(t * 2) - 0.3);
    sparkle(22, 23, 2.2 * Math.sin(t * 2 + 3) - 0.6, hex("#ffd66e"), WHITE);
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
return pirozhki_bun_hi;
},
function(){
const stollen_cake_hi = (() => {
  // シュトレン　12fps・48コマ
  const Z = 2.3279, CX = 1.225, CY = 0.725;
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

  const SU = R("#7882a4", "#aab4d0", "#c9d2e8", "#e6ecf8", "#ffffff", "#ffffff");
  const DOUGH = R("#8a4a14", "#c4822c", "#e0a444", "#f2c264", "#ffd98a", "#ffecbc");
  const sugar = (lx, ly, X, Y) => (vn(X * 0.16, Y * 0.16) - 0.5) * 0.3 + (vn(X * 0.55, Y * 0.55) - 0.5) * 0.22 + (h2(X, Y) > 0.9 ? 0.18 : h2(X + 2, Y) > 0.94 ? -0.2 : 0);
  function fruit(x, y, rx, ry, c, hi) {
    part(() => {
      ell(x, y, rx, ry, c, { a: x * 0.7, t: grain(0.45, 0.2) });
      ell(x + rx * 0.45, y + ry * 0.3, rx * 0.55, ry * 0.55, c, { k: -0.08 });
      dot(x - rx * 0.4, y - ry * 0.45, hex(hi), 3, 2);
      dot(x - rx * 0.45, y - ry * 0.5, WHITE, 1);
    }, hex("#8a4a1c"));
  }
  const back = build(() => {
    part(() => {
      ell(34, 56, 30, 7, BR, { k: -0.05 });
      ell(34, 54.8, 29.4, 6, BR, { k: 0.12, t: (lx, ly, X, Y) => (vn(X * 0.05, Y * 0.55 + vn(X * 0.03, 2) * 3) - 0.5) * 0.45 });
      curve(bez([6, 54], [14, 49.6], [28, 49.2], 10), hex("#efc078"));
    });
    part(() => {
      poly([[5, 46], [6, 40], [7, 34], [10, 29], [14, 25], [19, 22], [24, 20], [34, 20.6], [43, 23], [38, 28], [33, 35], [31, 45], [30, 56], [22, 55], [13, 53], [7, 51]], SU, { b: 4, t: sugar });
      clip(() => {
        curve(bez([9, 39], [20, 24], [40, 25], 14), hex("#aab4d0"), 2);
        curve(bez([9, 37.6], [20, 22.6], [40, 23.6], 14), WHITE, 2);
        curve(bez([7, 45], [16, 34], [32, 33], 14), hex("#c9d2e8"));
        for (let i = 0; i < 24; i++) {
          const x = 8 + (i * 11) % 27, y = 30 + (i * 17) % 23;
          dot(x, y, hex(i % 4 ? "#c9d2e8" : "#d99a52"), 2, i % 4 ? 1 : 2);
        }
        curve(bez([6, 49], [14, 54.6], [30, 55.4], 12), hex("#d99a52"), 3);
        curve(bez([6, 48], [14, 52.8], [30, 53.8], 12), hex("#e8c890"), 2);
      });
    });
    const face = [[29, 56], [29.4, 48], [30, 41], [31.6, 36], [34, 31], [37, 27], [41, 24], [48, 23], [52, 25], [55, 28], [58, 32], [60, 37], [61.4, 46], [62, 56]];
    part(() => {
      poly(face, SU, { b: 3, t: sugar });
    });
    part(() => {
      poly([[32, 53], [32.4, 47], [33, 42], [35, 37], [37, 33], [42, 28], [48, 27], [53, 31], [55.4, 35], [57, 39], [58.4, 46], [59, 53]], DOUGH, { b: 1.6, t: grain(0.35, 0.3) });
      clip(() => {
        for (let i = 0; i < 70; i++) {
          const x = 33 + h2(i, 11) * 26, y = 28 + h2(i, 23) * 25;
          dot(x, y, hex(i % 3 ? "#c4822c" : "#fff0c0"), 2, 1 + (i % 4 === 0 ? 1 : 0));
        }
        curve([[32.6, 52], [45, 53], [58.6, 52]], hex("#c4822c"), 2);
      });
    }, hex("#8a4a24"));
    part(() => {
      ell(46, 42, 5.5, 5, YE, { t: grain(0.5, 0.14) });
      curve(bez([42.6, 40.6], [43.4, 38], [46.6, 37.8], 8), hex("#fffbd0"), 2);
    }, hex("#a86a12"));
    for (const c of [[37, 45], [43, 32], [54, 45], [40, 51], [52, 36]]) fruit(c[0], c[1], 2.7, 2.3, RD, "#ffc0b0");
    for (const c of [[36, 37], [50, 31], [48, 51], [56, 51]]) fruit(c[0], c[1], 2.5, 2, GR, "#d8ff9a");
    for (const c of [[34, 41.4], [47.6, 34.6], [55, 40.4], [45, 48]]) part(() => {
      ell(c[0], c[1], 1.4, 1.1, R("#3a1408", "#6a2a10", "#9a4a1c", "#c47830"), { a: c[1] });
    }, hex("#8a4a1c"));
    part(() => {
      for (const c of [[11, 53.6], [15, 57.4], [57, 57], [24, 58.6]]) ell(c[0], c[1], 1.6, 0.8, SU, { k: 0.2 });
    }, hex("#8a4a24"));
  });
  const GL = [[17, 27], [31, 23], [48, 25], [12, 41], [58, 34]];
  const FL1 = hex("#aab4d0");
  function scene(f, t) {
    blit(back);
    for (let i = 0; i < 16; i++) {
      const y = 6 + ((i * 13 + f) % 48), x = 7 + (i * 23) % 55 + 1.5 * Math.sin(t * 2 + i);
      const lim = x > 32 ? 22 : 18;
      if (y < lim) {
        dot(x, y, WHITE, i % 3 ? 2 : 3);
        dot(x + 1, y, FL1, 1, 2);
        dot(x, y + 1, FL1, 2, 1);
      }
    }
    for (let i = 0; i < GL.length; i++) sparkle(GL[i][0], GL[i][1], 3.5 * Math.sin(t * 2 + i * 2.1) - 1.2, hex("#8fb8ff"), WHITE);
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
return stollen_cake_hi;
},
function(){
const buche_de_noel_hi = (() => {
  // ブッシュドノエル　12fps・48コマ
  const Z = 2.2903, CX = 2.303, CY = 2.303;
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

  const CH = R("#1e0a08", "#2e130e", "#4e2416", "#6e361c", "#925028", "#b87038", "#e0a060");
  const CREAM_R = R("#b07830", "#e8b060", "#ffd890", "#ffe8b4", "#fff8e0");
  const WAX = R("#8a90b4", "#c8d0e2", "#e8edf7", "#ffffff");
  const FL = R("#e04808", "#ff6a18", "#ff9c32", "#ffc531", "#ffe878", "#fffce0");
  const bark = (lx, ly, X, Y) => (vn(X * 0.07, Y * 0.5 + vn(X * 0.08, 5) * 2.2) - 0.5) * 0.55 + (h2(X, Y) - 0.5) * 0.08;
  const back = build(() => {
    part(() => {
      ell(34, 55, 30, 8, WH, { k: 0.02 });
      ell(34, 54, 28.6, 6.6, WH, { k: 0.3 });
      ell(34, 54.2, 25, 5.2, WH, { k: 0.08 });
      curve(bez([6, 53], [10, 48], [24, 47.4], 10), WHITE, 2);
    });
    part(() => {
      seg(16, 43, 44, 44, 12.5, 12.5, CH, { t: bark });
      clip(() => {
        for (let k = 0; k < 6; k++) {
          const y = 33 + k * 4;
          const s = [[6 + (k % 2) * 4, y], [13, y + 0.8], [18, y + 1], [24, y], [30 + k, y - 1], [39, y + 0.4], [48, y + 1]];
          curve(s, hex("#2e130e"), 2);
          curve(s.map(v => [v[0] + 0.3, v[1] + 0.8]), hex(k < 3 ? "#b87038" : "#6e361c"));
          line(12 + (k * 7) % 20, y - 1.4, 18 + (k * 7) % 20, y - 1.2, hex(k < 3 ? "#e0a060" : "#925028"));
        }
        ell(24, 47, 2.4, 1.7, CH, { k: -0.2 }); ell(24, 47, 1, 0.7, hex("#b87038"));
      });
    });
    part(() => {
      seg(20, 36, 13, 27, 5, 5, CH, { t: (lx, ly, X, Y) => (vn((X + Y) * 0.06, (X - Y) * 0.4) - 0.5) * 0.45 });
      clip(() => { line(15, 34, 10, 28, hex("#2e130e"), 2); line(20, 33, 15.6, 27, hex("#b87038")); });
    });
    part(() => {
      ell(12.5, 26, 5.5, 3.8, CREAM_R, { a: -0.85 });
      ell(12.5, 26, 3.8, 2.5, hex("#c98a50"), { a: -0.85 });
      ell(12.5, 26, 2.8, 1.8, CREAM_R, { a: -0.85 });
      ell(12.5, 26, 1.4, 0.9, hex("#8a4a24"), { a: -0.85 });
    }, hex("#3a1810"));
    part(() => {
      ell(47, 44, 10.5, 13, CH, { t: grain(0.35, 0.24) });
    });
    part(() => {
      ell(47.5, 44, 8.8, 11.3, CREAM_R, { t: grain(0.45, 0.2) });
      const p = [];
      for (let i = 0; i <= 48; i++) { const q = i * 0.3, r = 0.4 + i * 0.158; p.push([47.5 + Math.cos(q) * r, 44 + Math.sin(q) * r * 1.28]); }
      clip(() => {
        path(p, 0.95, 0.95, CH, { k: 0.08 });
        curve(p.slice(8).map(v => [v[0] + 0.5, v[1] + 1.2]), hex("#e8b060"));
      });
    }, hex("#4e2416"));
    part(() => {
      path([[13.5, 33], [22, 31], [34, 32], [44, 31]], 2.3, 2.3, WAX);
      ell(20, 35, 2, 3.2, WAX); ell(36, 35, 1.8, 2.6, WAX); ell(28, 33.6, 1.5, 2, WAX); ell(43, 33, 1.4, 1.8, WAX);
      for (let i = 0; i < 36; i++) dot(13 + h2(i, 8) * 30, 29.6 + h2(i, 9) * 4, hex(i % 3 ? "#ffffff" : "#c8d0e2"), 2, 1);
      dot(19.3, 35.4, WHITE, 2, 4); dot(35.4, 35, WHITE, 2, 3);
    }, hex("#8a90b4"));
    const leaf = (x, y, a) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      poly([P(0, 0), P(3, 2), P(5, 4.2), P(6, 1.8), P(8.5, 2.8), P(9, 0.8), P(11.6, 0), P(9, -0.8), P(8.5, -2.8), P(6, -1.8), P(5, -4.2), P(3, -2)], GR, { b: 1.2 });
      clip(() => {
        curve([P(0, 0), P(10, 0)], hex("#b0e56c"));
        for (const u of [2.6, 5, 7.4]) { curve([P(u, 0), P(u + 1.6, 2.2)], hex("#94d85c")); curve([P(u, 0), P(u + 1.6, -2.2)], hex("#1c5a34")); }
      });
    }, hex("#0f2c1c"));
    leaf(38, 29, -2.7);
    leaf(39, 29, -0.35);
    for (const b of [[36, 29], [42, 28], [39, 32]]) part(() => {
      ell(b[0], b[1], 3, 3, RD);
      dot(b[0] - 1, b[1] - 1.1, hex("#ffd0c0"), 3, 2); dot(b[0] - 1.2, b[1] - 1.3, WHITE, 1);
      dot(b[0] + 0.8, b[1] + 1.4, hex("#4a0818"), 2);
    }, hex("#3a0610"));
    part(() => {
      poly([[25, 19], [30, 19], [30, 32], [25, 32]], WAX, { b: 2 });
      clip(() => {
        line(25, 21.6, 30, 25, hex("#d02432"), 3); line(25, 26.6, 30, 30, hex("#d02432"), 3);
        line(26, 19.6, 26, 31.4, WHITE);
      });
      ell(27.5, 19.2, 2.5, 0.9, WAX, { k: 0.2 });
      ell(25.6, 21, 0.8, 1.8, WAX, { k: 0.15 });
    });
    line(27.5, 19, 27.5, 16.4, K, 2);
    for (const d of [[10, 54], [18, 58], [30, 57], [56, 55], [45, 59]]) part(() => {
      ell(d[0] + 0.5, d[1], 1.4, 1.1, RD, { k: 0.1 });
      dot(d[0], d[1] - 0.4, hex("#ffd0c0"), 1);
    }, hex("#6e0f1e"));
    for (let i = 0; i < 34; i++) dot(9 + h2(i, 31) * 48, 52 + h2(i, 47) * 9, hex("#ffffff"), 1);
  });
  function scene(f, t) {
    blit(back);
    const w = [0, 0.8, 0, -0.8][Math.floor(f / 3) % 4], hh = [0, 1, 0.3, 0, 1.2, 0.6][Math.floor(f / 2) % 6];
    part(() => {
      poly([[23.8, 13], [25.4, 9.6], [27 + w, 5 - hh], [28.8 + w * 0.3, 9.4], [31, 13], [29.6, 16], [27.5, 17], [25, 16]], FL, { b: 2, k: -0.1 });
      ell(27.4, 13.8, 1.9, 2.8, FL, { k: 0.45 });
      dot(27.5, 15.4, hex("#7ab8f0"), 3, 2);
    }, hex("#c04010"));
    sparkle(52, 19, 3 * Math.sin(t * 2) - 0.5);
    sparkle(8, 43, 3 * Math.sin(t * 2 + 2.5) - 0.8);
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
return buche_de_noel_hi;
},
function(){
const mooncake_geppei_hi = (() => {
  // 月餅　12fps・48コマ
  const Z = 2.3667, CX = 1.147, CY = 1.147;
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

  const MC = R("#3a1604", "#6a2c0a", "#94460f", "#bc6416", "#dd8a24", "#f8b848", "#ffe09a");
  const TOP = R("#6a2c08", "#a8540f", "#cc7a1c", "#e8982c", "#fbba4a", "#ffd880");
  const PASTE = R("#5a2408", "#8a4a1c", "#b06a28", "#cc8a3c", "#e0a858", "#f4cc84");
  const YOLK = R("#a84c04", "#e07c08", "#f79e14", "#ffc02c", "#ffda58", "#fff09a");
  const baked = (lx, ly, X, Y) => (vn(X * 0.1, Y * 0.1) - 0.5) * 0.26 + (h2(X, Y) - 0.5) * 0.08;
  function scallop(cx, cy, rx, ry, c, o) {
    ell(cx, cy, rx, ry, c, o);
    for (let i = 0; i < 14; i++) {
      const q = i * TAU / 14;
      ell(cx + Math.cos(q) * (rx - 1), cy + Math.sin(q) * (ry - 0.8), 4.4, 3.4, c, o);
    }
  }
  const back = build(() => {
    part(() => {
      for (let k = 8; k >= 1; k -= 1) scallop(28, 24 + k, 20, 13.5, MC, { k: -0.14 - k * 0.012, t: baked });
      for (let i = 1; i < 7; i++) {
        const q = (i - 0.5 + 0) * Math.PI / 6;
        const x = 28 + Math.cos(q) * 21.4, y = 24 + Math.sin(q) * 15;
        line(x, y + 0.6, x, y + 7.4, hex("#4e1e08"), 2);
        line(x - 0.9, y + 0.8, x - 0.9, y + 7, hex("#cc7a1c"));
      }
    }, hex("#2e1004"));
    part(() => {
      scallop(28, 23, 20, 13.5, TOP, { t: baked });
      clip(() => {
        curve(bez([9, 22], [10, 12.6], [28, 11.6], 14), hex("#ffe09a"), 2);
        curve(bez([47, 24], [46, 34], [30, 36.4], 14), hex("#cc7a1c"));
      });
    }, hex("#7a360c"));
    part(() => {
      ell(28, 23, 16.4, 10.8, hex("#ffcb68"));
      ell(28, 23.4, 16, 10.4, hex("#7a360c"));
      ell(28, 23.2, 15.2, 9.6, MC, { k: 0.02, t: baked });
      for (let i = 0; i < 30; i++) {
        const q = i * TAU / 30;
        dot(28 + Math.cos(q) * 13.6, 23.2 + Math.sin(q) * 8.6, hex("#7a360c"), 2);
        dot(28 + Math.cos(q) * 13.6, 23.2 + Math.sin(q) * 8.6 + 0.8, hex("#ffcb68"), 2, 1);
      }
    }, hex("#ffcb68"));
    for (let i = 0; i < 6; i++) {
      const q = i * TAU / 6 + 0.25;
      const x = 28 + Math.cos(q) * 8.5, y = 23 + Math.sin(q) * 5.6, a = Math.atan2(Math.sin(q) * 0.65, Math.cos(q));
      part(() => {
        ell(x, y, 4.3, 3.1, TOP, { a, t: baked, k: 0.04 });
        line(x - Math.cos(a) * 2.4, y - Math.sin(a) * 2.2, x + Math.cos(a) * 2, y + Math.sin(a) * 1.8, hex("#a8540f"));
        dot(x - 1.4, y - 1.2, hex("#fff0b8"), 2, 1);
      }, hex("#7a360c"));
    }
    part(() => {
      ell(28, 23, 3.7, 2.8, TOP, { k: 0.14 });
      for (let i = 0; i < 7; i++) { const q = i * TAU / 7; dot(28 + Math.cos(q) * 1.8, 23 + Math.sin(q) * 1.3, hex("#a8540f"), 2); }
      dot(27, 22, hex("#fff6c8"), 3, 2);
    }, hex("#7a360c"));
    // 手前の切った半分
    part(() => {
      poly([[26, 45], [28, 41.6], [30, 39], [34, 37], [38, 36], [50, 36], [55, 37.2], [58, 39], [61.4, 42], [63, 45], [62.6, 52], [62, 56], [59.4, 58.6], [56, 60], [34, 60], [30, 58.4], [27, 56], [26.2, 50]], MC, { b: 3, t: baked });
      clip(() => {
        for (let x = 31; x < 62; x += 5) { line(x, 36.6, x - 0.6, 41.4, hex("#94460f"), 2); line(x + 1, 36.8, x + 0.4, 40.8, hex("#f8b848")); }
      });
    }, hex("#3a1604"));
    part(() => {
      poly([[29, 46], [30.4, 43.6], [33, 42], [56, 42], [58.6, 43.6], [60, 46], [59.6, 51], [59, 55], [55, 57], [34, 57], [30, 55], [29.2, 50]], PASTE, { b: 1.4, t: grain(0.45, 0.18) });
      clip(() => {
        for (let i = 0; i < 40; i++) dot(30 + h2(i, 3) * 29, 43 + h2(i, 6) * 13, hex(i % 2 ? "#8a4a1c" : "#e0a858"), 2, 1);
        curve([[31, 44.4], [34, 43], [55, 43], [58, 44.6]], hex("#f4cc84"));
      });
    }, hex("#5a2408"));
    part(() => {
      ell(44.5, 49.5, 8.5, 7, YOLK, { t: (lx, ly, X, Y) => (vn(X * 0.4, Y * 0.4) - 0.5) * 0.18 });
      ell(42.3, 46.8, 2.2, 1.6, hex("#fff09a"));
      dot(41.6, 46.4, WHITE, 3, 2);
      curve(bez([39, 52.4], [44, 56.4], [50.6, 52.6], 10), hex("#ffda58"));
      for (const p of [[46, 49], [48.6, 46.6], [43, 52], [47, 53]]) dot(p[0], p[1], hex("#e07c08"), 2);
    }, hex("#8a4a1c"));
    for (const p of [[22, 55], [24.6, 58.6], [19, 58]]) part(() => ell(p[0], p[1], 1.2, 0.8, MC, { k: 0.1 }), hex("#3a1604"));
  });
  function scene(f, t) {
    blit(back);
    for (let i = 0; i < 2; i++) {
      const q = t + i * Math.PI;
      for (let k = 2; k < 22; k++) {
        const a = q - k * 0.028;
        dot(28 + Math.cos(a) * 18, 23 + Math.sin(a) * 11.5, hex(k < 11 ? "#fff6c2" : "#ffd878"), k < 7 ? 3 : k < 14 ? 2 : 1);
      }
      sparkle(28 + Math.cos(q) * 18, 23 + Math.sin(q) * 11.5, 3, hex("#fff09a"), WHITE);
    }
    sparkle(57, 17, 3 * Math.sin(t * 2) - 0.5);
    sparkle(10, 52, 3 * Math.sin(t * 2 + 3) - 0.5);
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
return mooncake_geppei_hi;
},
function(){
const annin_tofu_hi = (() => {
  // 杏仁豆腐　12fps・48コマ
  const Z = 2.254, CX = 2.38, CY = -1.62;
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

  const PB = R("#63709c", "#8a9abf", "#b8c6e0", "#dce6f6", "#ffffff", "#ffffff");
  const SY = R("#2c7894", "#4aa4bc", "#6cc4d4", "#8edbe4", "#b4eef0", "#d8fbf8", "#ffffff");
  const TS = R("#8a9ac4", "#b8c6e0", "#d0dcf0", "#e4ecfa", "#f4f8ff");
  const TT = R("#c4d6f0", "#e8f0fc", "#f8fbff", "#ffffff", "#ffffff");
  const GJ = R("#4a0810", "#8a1020", "#c42024", "#e84428", "#ff7a48", "#ffc0a0");
  const back = build(() => {
    part(() => {
      poly([[23, 57], [45, 57], [44, 62], [24, 62]], PB, { b: 1.2 });
      line(24.4, 60.6, 43.6, 60.6, hex("#2e54a4"), 2);
    });
    part(() => {
      poly([[4, 30], [64, 30], [63, 36], [61, 43], [57.5, 48.4], [53, 53], [44, 59], [24, 59], [15, 53], [10.5, 48.4], [7, 43], [5, 36]], PB, { b: 5 });
      clip(() => {
        curve([[6, 43.4], [20, 45.6], [34, 46], [48, 45.6], [62, 43.4]], hex("#2c4a94"), 3);
        curve([[8, 46.6], [20, 48.4], [34, 48.8], [48, 48.4], [60, 46.6]], hex("#5ea4ea"));
        for (let x = 14; x <= 54; x += 10) {
          for (let i = 0; i < 5; i++) {
            const q = i * TAU / 5 - Math.PI / 2;
            ell(x + Math.cos(q) * 2, 52.4 + Math.sin(q) * 1.9, 1.35, 1.3, BL, { k: -0.05 });
          }
          ell(x, 52.4, 1, 1, hex("#ffffff"));
          dot(x, 52.4, hex("#2e54a4"), 2);
          curve(bez([x + 3, 50.6], [x + 6.4, 50.4], [x + 5.2, 53.6], 8), hex("#3d72c8"));
          dot(x + 4.4, 55, hex("#5ea4ea"), 2);
        }
        line(8, 37, 11, 45, WHITE, 3);
        line(12.4, 39, 13.6, 43, WHITE);
      });
    });
    part(() => {
      ell(34, 31, 30.5, 13, PB, { k: 0.14 });
      ell(34, 31, 28.6, 11.5, hex("#2c4a94"));
      ell(34, 31.2, 28, 11, PB, { k: -0.14 });
      curve(bez([5, 29], [9, 20], [30, 19], 14), WHITE, 2);
    });
    part(() => {
      ell(34, 31.4, 27, 10.3, SY, { t: (lx, ly, X, Y) => Math.sin(X * 0.13 + vn(X * 0.07, Y * 0.12) * 5 + Y * 0.3) * 0.09 - 0.02 });
      curve(bez([9, 33], [13, 39.6], [27, 40.8], 12), hex("#ffffff"));
      curve(bez([52, 24], [59, 27], [59.6, 31], 8), hex("#d8fbf8"), 2);
    }, hex("#2c4a94"));
  });
  function tofu(x, y, ph, t) {
    const j = Math.sin(t * 3 + ph), w = 9 + j * 0.9, h = 5 - j * 0.6, sk = j * 1.2;
    part(() => {
      poly([[x - w, y], [x, y + h], [x, y + h + 4], [x - w, y + 4]], TS, { b: 0.9, k: 0.1 });
      poly([[x, y + h], [x + w, y], [x + w, y + 4], [x, y + h + 4]], TS, { b: 0.9, k: -0.14 });
    }, hex("#5c8aa8"));
    part(() => {
      poly([[x - w, y], [x + sk, y - h], [x + w, y], [x, y + h]], TT, { b: 1.4, k: 0.06 });
      line(x + sk - w * 0.55, y - h * 0.2, x + sk - 1, y - h * 0.66, hex("#c8e8f4"), 2);
      line(x - w + 1.6, y + 0.6, x - 1, y + h - 0.6, WHITE);
      dot(x + sk, y - h + 1.2, WHITE, 2);
    }, hex("#7aa8c4"));
  }
  const GL = [[11, 29], [47, 18], [44, 37], [15, 39], [58, 33]];
  function scene(f, t) {
    blit(back);
    tofu(34, 20, 0, t);
    tofu(19, 27, 1.6, t);
    tofu(49, 27, 3.1, t);
    tofu(34, 32, 4.5, t);
    for (const b of [[34, 26], [15, 34], [50, 36], [56, 29], [23, 19], [25, 37]]) {
      const by = b[1] + Math.sin(t * 2 + b[0]);
      part(() => {
        ell(b[0], by, 3, 2.1, GJ, { a: -0.4, t: (lx, ly, X, Y) => (vn(X * 0.45, Y * 0.45) - 0.5) * 0.2 });
        dot(b[0] - 1.1, by - 0.8, hex("#ffc0a0"), 3, 2); dot(b[0] - 1.3, by - 1, WHITE, 1);
        curve([[b[0] - 0.4, by + 0.6], [b[0] + 1.8, by - 0.4]], hex("#8a1020"));
        dot(b[0] + 2.9, by - 1.2, hex("#4a3418"), 2);
      }, hex("#5a1018"));
    }
    for (let i = 0; i < GL.length; i++) sparkle(GL[i][0], GL[i][1], 3 * Math.sin(t * 2 + i * 1.8) - 0.8, hex("#3ab0d0"), WHITE);
    const rip = (f % 24) / 24;
    line(11 + rip * 5, 35 + rip * 3, 13 + rip * 5, 35.6 + rip * 3, WHITE);
    line(52 - rip * 4, 22 + rip * 2, 54.4 - rip * 4, 22.6 + rip * 2, WHITE);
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
return annin_tofu_hi;
}
]);
