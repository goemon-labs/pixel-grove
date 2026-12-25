window.pixelBatch("4111-hi",[
function(){
const echidna_animal_hi = (() => {
  // ハリモグラ　12fps・48コマ
  const Z = 2.1846, CX = 5.535, CY = -0.965;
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

  const FUR = R("#24100c", "#3a1e16", "#56301e", "#764628", "#996234", "#c89458");
  const SP = R("#3a2010", "#6a4020", "#a87838", "#dcb460", "#f8e094", "#fffbe0");
  const SNT = R("#2e180e", "#4a2a1c", "#6e422a", "#94603a", "#b98456", "#dcae7c");
  const FACE = R("#3a1e14", "#56301e", "#855030", "#b07442", "#d29a5e", "#f2cc90");
  const TG = R("#8a2048", "#c03a60", "#ec5c80", "#ff96b0", "#ffc4d4");
  const quill = (lx, ly, X, Y, u) => (u < 0.22 ? -0.3 : u > 0.76 ? -0.5 : 0.14) + (h2(X, Y) - 0.5) * 0.08;
  function spike(a, rx, ry, len) {
    const x = 27 + Math.cos(a) * rx, y = 40 + Math.sin(a) * ry, d = a - 0.28;
    const ex = x + Math.cos(d) * len, ey = y + Math.sin(d) * len;
    part(() => {
      seg(x, y, ex, ey, 1.75, 0.22, SP, { t: quill });
      line(x + Math.cos(d) * len * 0.22, y + Math.sin(d) * len * 0.22 - 0.4, x + Math.cos(d) * len * 0.66, y + Math.sin(d) * len * 0.66 - 0.4, hex("#fffbe0"));
    }, hex("#3a2012"));
  }
  const bodies = [-1, 0, 1].map(br => build(() => {
    for (const x of [18, 38]) part(() => {
      seg(x, 50, x - 1, 58, 4, 3.5, FUR, { t: fur(1.5, 0.35) });
      ell(x - 0.6, 59.6, 4.4, 1.9, R("#1a0a08", "#2e1812", "#4e2e20", "#70452c"));
      for (const c of [-4, -1, 2]) seg(x + c + 0.6, 59.8, x + c - 0.2, 61.8, 0.8, 0.25, SP);
    });
    for (let i = 0; i < 13; i++) spike(2.55 + i * 0.235, 17, 15 + br, 9);
    for (let i = 0; i < 12; i++) spike(2.67 + i * 0.235, 16.6, 14.6 + br, 7.6);
    part(() => {
      ell(28, 41, 20, 15 + br * 0.5, FUR, { a: 0.04, t: fur(0.5, 0.55) });
      for (let i = 0; i < 70; i++) {
        const x = 12 + h2(i, 5) * 33, y = 32 + h2(i, 12) * 21;
        clip(() => line(x, y, x - 1.6, y + 0.9, hex(i % 3 ? "#764628" : "#b88048")));
      }
    });
    for (let i = 0; i < 10; i++) spike(2.85 + i * 0.27, 13, 11 + br, 8);
    for (let i = 0; i < 9; i++) spike(2.98 + i * 0.29, 10.4, 8.4 + br, 7.4);
    for (let i = 0; i < 7; i++) spike(3.0 + i * 0.36, 7, 5, 7);
    for (let i = 0; i < 4; i++) spike(2.4 + i * 0.5, 2, 3, 6);
  }));
  const face = build(() => {
    part(() => {
      ell(45, 41, 10, 10, FACE, { t: fur(2.6, 0.3) });
      clip(() => {
        curve(bez([37.4, 37], [40, 32.6], [46, 32], 8), hex("#f2cc90"));
        ell(47, 38.2, 4, 4.2, FACE, { k: -0.24 });
      });
    });
    part(() => {
      ell(47, 38, 2.8, 3.2, K);
      dot(46.3, 36.7, WHITE, 4, 4);
      dot(48, 39.4, hex("#8a6a70"), 2);
      dot(47.8, 37, WHITE, 1);
    }, hex("#1a0c14"));
    curve(bez([44, 34.8], [46.6, 33.4], [50, 34.8], 8), hex("#3a1e14"), 2);
    ell(43, 45, 2.4, 1.2, R("#d86850", "#ff8d69", "#ffb090"), { t: (lx, ly, X, Y) => ((X + Y) & 1 ? 0.12 : -0.12) });
    part(() => {
      ell(38, 34, 2.5, 3.5, FUR, { a: -0.6 });
      ell(38.2, 34.4, 1.2, 2.2, R("#5a2a24", "#8a4a3c", "#b87058"), { a: -0.6 });
    });
  });
  function scene(f, t) {
    const br = Math.round(Math.sin(t * 2));
    blit(bodies[br + 1]);
    const tw = [0, -1, 0, 1][Math.floor(f / 3) % 4] * ((f % 24) < 12 ? 1 : 0);
    part(() => {
      const s = bez([47, 44], [56, 44], [60, 50 + tw], 8);
      path(s, 5.5, 2.4, SNT, { t: fur(0.5, 0.22) });
      curve(s.slice(3).map(v => [v[0], v[1] - 1.8]), hex("#dcae7c"));
      for (const i of [4, 6]) line(s[i][0] + 1, s[i][1] - 2.4, s[i][0] - 0.8, s[i][1] + 2, hex("#4a2a1c"));
    });
    blit(face);
    part(() => {
      ell(60.5, 50 + tw, 2.6, 2.4, R("#0c0608", "#1c1014", "#3a2428", "#6a4a50", "#9a7a80"));
      dot(59.8, 49 + tw, WHITE, 2);
    }, hex("#14080c"));
    const q = f % 24;
    if (q > 8 && q < 22) {
      const L = Math.sin((q - 8) / 14 * Math.PI);
      part(() => {
        const s = bez([59, 52 + tw], [61, 52 + 8 * L], [61 - 8 * L, 53 + 8 * L], 8);
        path(s, 1.3, 1.1, TG);
        curve(s.slice(1, 7), hex("#8a2048"));
      }, hex("#5a1230"));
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
return echidna_animal_hi;
},
function(){
const kinkajou_hi = (() => {
  // キンカジュー　12fps・48コマ
  const Z = 2.0882, CX = 5.768, CY = 4.268;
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

  const HN = R("#4a2008", "#7a3e14", "#a95e1c", "#d4842a", "#eda63e", "#ffc866", "#ffe6a8");
  const CRM = R("#b0702c", "#d89a50", "#f4c078", "#ffdca0", "#fff0c8", "#fffbe8");
  const PINK = R("#6a2828", "#a04a40", "#d87868", "#ffa894", "#ffd0c0");
  const TG = R("#8a2048", "#c03a60", "#ec5c80", "#ff96b0", "#ffc4d4");
  const hair = fur(1.45, 0.42);
  function leaf(x, y, a) {
    part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      poly([P(-6, 0), P(-3.6, 2.4), P(0, 3.1), P(3.4, 2), P(6.4, 0), P(3.4, -2), P(0, -3.1), P(-3.6, -2.4)], GR, { b: 2 });
      curve([P(-5.6, 0), P(5.6, 0)], hex("#b0e56c"));
      for (const u of [-3, -0.4, 2.2]) { curve([P(u, 0), P(u + 1.6, 2)], hex("#56b448")); curve([P(u, 0), P(u + 1.6, -2)], hex("#56b448")); }
    }, hex("#0f2c1c"));
  }
  const top = build(() => {
    part(() => {
      seg(4, 13, 63, 9, 3.6, 3, BR, { t: (lx, ly, X, Y) => (vn(X * 0.07, Y * 0.55) - 0.5) * 0.5 });
      clip(() => {
        line(8, 13, 20, 12, hex("#3a1c18"), 2); line(40, 11, 55, 10, hex("#3a1c18"), 2);
        line(10, 11.4, 24, 10.6, hex("#cf8c46")); line(44, 8.4, 58, 7.8, hex("#cf8c46"));
        ell(49, 11, 1.8, 1.2, BR, { k: -0.25 });
      });
    });
    leaf(10, 7, -0.5);
    leaf(57, 15, 0.6);
  });
  const body = build(() => {
    part(() => {
      ell(34, 34, 11, 12, HN, { t: hair });
      ell(34, 37, 7, 8, CRM, { t: hair });
    }, hex("#4e2408"));
  });
  const head = build(() => {
    for (const d of [-1, 1]) {
      part(() => ell(34 + d * 12, 43, 4.8, 5, HN, { t: hair }), hex("#4e2408"));
      part(() => {
        ell(34 + d * 12, 43, 2.5, 2.9, PINK);
        line(34 + d * 11.4, 41.6, 34 + d * 12.4, 44.4, hex("#a04a40"));
      }, hex("#7a3418"));
    }
    part(() => {
      ell(34, 51, 13.5, 11.5, HN, { t: fur(1.57, 0.35) });
      clip(() => {
        curve(bez([23, 46], [27, 40.4], [34, 40.2], 8), hex("#ffe6a8"));
        poly([[31.4, 40], [36.6, 40], [35, 43], [34, 47], [33, 43]], HN, { b: 0, k: -0.22, t: hair });
        for (const d of [-1, 1]) ell(34 + d * 6.6, 48.8, 5.4, 5.6, HN, { k: -0.2, a: d * 0.3 });
      });
    }, hex("#4e2408"));
    part(() => {
      ell(30, 54, 6.5, 5.5, CRM, { t: hair });
      ell(38, 54, 6.5, 5.5, CRM, { t: hair });
      ell(34, 56, 7, 5, CRM, { t: hair });
    }, hex("#b0702c"));
    part(() => {
      ell(34, 54.5, 2.8, 2, R("#3a1018", "#5a2028", "#8a3440", "#c06068", "#f0a0a0"));
      dot(33, 53.6, hex("#ffd0c8"), 3, 2);
    }, hex("#3a1018"));
    line(34, 56, 34, 58, K, 2);
    curve(bez([31.6, 58.8], [33, 59.6], [34, 58], 6), K, 2);
    curve(bez([34, 58], [35, 59.6], [36.4, 58.8], 6), K, 2);
    for (const d of [-1, 1]) {
      for (let k = 0; k < 3; k++) dot(34 + d * (5 + k * 1.3), 55.4 + (k & 1), hex("#b0702c"), 2);
      curve(bez([34 + d * 8, 55], [34 + d * 13, 54], [34 + d * 17, 55.6], 8), hex("#fffbe8"));
      curve(bez([34 + d * 8, 57], [34 + d * 12, 57.4], [34 + d * 15.6, 59.8], 8), hex("#fffbe8"));
    }
  });
  const eyes = build(() => {
    for (const d of [-1, 1]) part(() => {
      const ex = 34 + d * 6.5;
      ell(ex, 49, 4, 4.3, R("#0c0408", "#1c0c10", "#2a1418", "#5a2a14", "#8a4a1c"));
      ell(ex, 49.2, 2.9, 3.2, hex("#1c0c10"));
      curve(bez([ex - 2.6, 50.6], [ex, 53], [ex + 2.6, 50.6], 8), hex("#8a4a1c"), 2);
      dot(ex - 1.3, 47.6, WHITE, 4, 4);
      dot(ex + 1.4, 50.8, hex("#ffcf6a"), 2);
    }, hex("#1a0808"));
  });
  const shut = build(() => {
    for (const d of [-1, 1]) {
      const ex = 34 + d * 6.5;
      curve(bez([ex - 3.2, 48.6], [ex, 51], [ex + 3.2, 48.6], 10), K, 2);
      line(ex - 2.2, 50.2, ex - 2.8, 51.4, K); line(ex + 2.2, 50.2, ex + 2.8, 51.4, K);
    }
  });
  function scene(f, t) {
    const sw = Math.sin(t) * 4;
    blit(top);
    const bx = 34 + sw * 0.7, hx = sw * 1.1;
    part(() => {
      const s = bez([bx, 32], [44, 24], [38, 13], 10).concat(bez([38, 13], [34, 4], [28, 9], 6).slice(1), bez([28, 9], [26, 15], [33, 16], 6).slice(1));
      path(s, 4, 2.4, HN, { t: (lx, ly, X, Y, u) => ((u * 11) % 1 < 0.2 ? -0.14 : 0) + hair(lx, ly, X, Y) * 0.6 });
    }, hex("#4e2408"));
    blit(body, sw * 0.7);
    for (const d of [-1, 1]) part(() => {
      const ax = bx + d * 14, ay = 39 + d * sw * 0.3;
      seg(bx + d * 8, 30, ax, ay, 4, 3, HN, { t: hair });
      ell(ax, ay + 2, 3, 2.6, CRM);
      for (let k = -1; k <= 1; k++) seg(ax + k * 1.6, ay + 3, ax + k * 2.1, ay + 5.6, 0.8, 0.4, CRM);
    }, hex("#4e2408"));
    blit(head, hx);
    blit(f % 24 > 20 ? shut : eyes, hx);
    const q = (f % 24) / 24, L = Math.max(0, Math.sin(q * TAU));
    if (L > 0.1) part(() => {
      const s = bez([34 + hx, 60], [34 + hx, 60 + 3 * L], [34 + hx + 6 * L, 60 + 5 * L], 8);
      path(s, 2, 1.4, TG);
      curve(s.slice(1, 7), hex("#8a2048"));
    }, hex("#5a1230"));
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
return kinkajou_hi;
},
function(){
const slow_loris_hi = (() => {
  // スローロリス　12fps・48コマ
  const Z = 2.2903, CX = 2.303, CY = -1.197;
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

  const LF = R("#4a2c1c", "#6a4630", "#93684a", "#bb9068", "#dab48a", "#f2d6ae", "#fff0d4");
  const DKB = R("#24100a", "#3a1c14", "#5a2e1c", "#7e4626", "#a0643a");
  const BELLY = R("#a87c58", "#c8a078", "#e8c8a0", "#fbe4c4", "#fff6e4");
  const FC = R("#b8906c", "#d8b890", "#f0d8b4", "#fff0d8", "#fffbf0");
  const HANDP = R("#8a4030", "#c87860", "#eaa084", "#ffc8a8", "#ffe4d0");
  const wool = (lx, ly, X, Y) => (vn(X * 0.4, Y * 0.4) - 0.5) * 0.3 + (vn(X * 0.9, Y * 0.3) - 0.5) * 0.16;
  function leaf(x, y, a) {
    part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      poly([P(-6.4, 0), P(-4, 2.4), P(0, 3.3), P(3.6, 2.2), P(6.8, 0), P(3.6, -2.2), P(0, -3.3), P(-4, -2.4)], GR, { b: 2 });
      curve([P(-6, 0), P(6, 0)], hex("#b0e56c"));
      for (const u of [-3.2, -0.6, 2]) { curve([P(u, 0), P(u + 1.7, 2.1)], hex("#56b448")); curve([P(u, 0), P(u + 1.7, -2.1)], hex("#56b448")); }
    }, hex("#0f2c1c"));
  }
  const branch = build(() => {
    part(() => {
      seg(8, 53, 60, 49, 4.5, 3.6, BR, { t: (lx, ly, X, Y) => (vn(X * 0.07, Y * 0.55) - 0.5) * 0.5 });
      clip(() => {
        line(6, 54, 24, 53, hex("#3a1c18"), 2); line(42, 50, 60, 49, hex("#3a1c18"), 2);
        line(12, 50, 30, 49, hex("#d99a52")); line(36, 52.4, 48, 51.6, hex("#cf8c46"));
        ell(50, 51, 1.8, 1.2, BR, { k: -0.25 });
      });
    });
    leaf(9, 59, 0.5);
    leaf(58, 41, -0.8);
  });
  const bodies = [-1, 0, 1].map(br => build(() => {
    part(() => {
      ell(34, 43 - br * 0.5, 17, 15 + br * 0.5, LF, { t: wool });
      clip(() => {
        path([[34, 28], [34, 34], [34, 41]], 2.6, 1, DKB, { k: 0.15, t: wool });
      });
    }, hex("#3a1c10"));
    part(() => ell(34, 46, 10, 9, BELLY, { t: wool }), hex("#93684a"));
    for (const d of [-1, 1]) {
      part(() => {
        seg(34 + d * 13, 38, 34 + d * 16, 50, 5.5, 4, LF, { t: wool });
        ell(34 + d * 15, 52, 5, 3.5, HANDP);
      }, hex("#4a2416"));
      for (let k = -1; k <= 1; k++) part(() => {
        seg(34 + d * 15 + k * 3, 53, 34 + d * 15 + k * 3.2, 56.6, 1.25, 0.9, HANDP);
        dot(34 + d * 15 + k * 3.2, 56.4, hex("#fff0e0"), 1, 2);
      }, hex("#7a3428"));
    }
  }));
  const ears = build(() => {
    for (const d of [-1, 1]) part(() => {
      ell(34 + d * 14, 17, 5, 5, LF, { t: wool });
      ell(34 + d * 14, 17.5, 2.7, 2.7, HANDP, { k: -0.12 });
    }, hex("#3a1c10"));
  });
  const head = build(() => part(() => ell(34, 26, 17.5, 15, LF, { t: wool }), hex("#3a1c10")));
  const face = build(() => part(() => ell(34, 30, 14, 10, FC, { t: wool }), hex("#bb9068")));
  function eyeSet(mode) {
    return build(() => {
      for (const d of [-1, 1]) {
        const ex = 34 + d * 7;
        part(() => ell(ex, 26.5, 6.3, 7, DKB, { a: -d * 0.35, t: wool }), hex("#3a1c14"));
        if (mode === 0) part(() => {
          ell(ex, 27, 4.6, 4.8, hex("#40200c"));
          ell(ex, 26.6, 4, 4.1, hex("#1c0c10"));
          curve(bez([ex - 3, 29.4], [ex, 32], [ex + 3.2, 29.2], 10), hex("#c87820"), 2);
          curve(bez([ex - 1.6, 30], [ex + 1, 31], [ex + 2.8, 28.6], 8), hex("#ffb52e"), 2);
          dot(ex - 1.5, 25, WHITE, 5, 5);
          dot(ex + 1.8, 28, WHITE, 2);
        }, hex("#c87820"));
        else if (mode === 1) {
          part(() => { ell(ex, 28, 4.6, 2.2, hex("#1c0c10")); dot(ex - 1.5, 27.4, WHITE, 2); }, hex("#c87820"));
          curve(bez([ex - 4.4, 26], [ex, 23.4], [ex + 4.4, 26], 10), hex("#bb9068"), 2);
        } else {
          curve(bez([ex - 4.2, 27], [ex, 31], [ex + 4.2, 27], 12), hex("#f2d6ae"), 2);
          for (const k of [-2.4, 0, 2.4]) line(ex + k, 29.2 - Math.abs(k) * 0.3, ex + k * 1.2, 30.6 - Math.abs(k) * 0.3, hex("#f2d6ae"));
        }
      }
    });
  }
  const eyes = [eyeSet(0), eyeSet(1), eyeSet(2)];
  const nose = build(() => {
    part(() => {
      ell(34, 33.5, 2.8, 2, R("#2a0c12", "#4a1c20", "#8a3a44", "#c06870", "#f0a0a8"));
      dot(33.1, 32.6, hex("#ffd0d4"), 3, 2);
    }, hex("#2a0c12"));
    line(34, 35.2, 34, 36, K, 2);
    curve(bez([31.8, 37.4], [33.2, 37.4], [34, 36], 6), K, 2);
    curve(bez([34, 36], [34.8, 37.4], [36.2, 37.4], 6), K, 2);
    for (const d of [-1, 1]) for (let k = 0; k < 3; k++) dot(34 + d * (4 + k * 1.4), 34.6 + (k & 1), hex("#bb9068"), 2);
  });
  function scene(f, t) {
    blit(branch);
    const br = Math.round(Math.sin(t * 2) * 0.8);
    blit(bodies[br + 1]);
    const turn = 3.4 * Math.sin(t);
    const hx = 34 + turn * 0.5;
    blit(ears, -turn * 0.1);
    blit(head, turn * 0.5);
    blit(face, turn * 0.9);
    const blink = f >= 20 && f < 30;
    blit(eyes[!blink ? 0 : (f === 20 || f === 21 || f >= 28) ? 1 : 2], turn * 1.5);
    part(() => {
      const s = [[hx + turn * 0.3, 13], [hx + turn * 0.65, 18.5], [hx + turn, 24], [hx + turn, 31]];
      path(s, 1.3, 1.9, FC, { k: 0.1, t: wool });
    }, 0);
    blit(nose, turn * 1.7);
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
return slow_loris_hi;
},
function(){
const african_wild_dog_hi = (() => {
  // リカオン　12fps・48コマ
  const Z = 2.1194, CX = 4.69, CY = 4.19;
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

  const TAN = R("#4a2808", "#8a5014", "#b4741e", "#d89830", "#f0bc50", "#ffdc88");
  const BK = R("#0c080c", "#1c1218", "#2e2028", "#46323a", "#624a50", "#8a7078");
  const WT = R("#8884a0", "#b8b4c4", "#dcdae6", "#f6f4fc", "#ffffff");
  const FARL = R("#2e1c08", "#5a3810", "#7a5016", "#9a6a20", "#bc8830");
  const EARIN = R("#4a2420", "#7a4a40", "#b07868", "#dca890", "#f4d0b8");
  const coat = fur(0.25, 0.4);
  function patch(x, y, rx, ry, c, a = 0) {
    const p = [], ca = Math.cos(a), sa = Math.sin(a);
    for (let i = 0; i < 22; i++) {
      const q = i * TAU / 22, j = 0.78 + h2(i, Math.round(x * 7 + y)) * 0.48;
      const u = Math.cos(q) * rx * j, v = Math.sin(q) * ry * j;
      p.push([x + u * ca - v * sa, y + u * sa + v * ca]);
    }
    poly(p, c, { b: 0, k: -0.04, t: coat });
  }
  function leg(x, y, fx2, c, spot) {
    part(() => {
      path([[x, y], [fx2 - 1, 51], [fx2, 59]], 3.6, 2.3, c, { t: coat });
      ell(fx2 + 1.5, 60, 3.6, 2.2, c, { t: coat });
      clip(() => {
        patch(fx2, 50, 4, 3, spot);
        patch(x + 1, 43, 3, 2.5, WT);
        patch(fx2 - 0.4, 55.4, 2, 1.4, BK);
        for (const k of [0.6, 2.6]) line(fx2 + k, 60.4, fx2 + k, 62, hex("#1c1218"));
      });
    }, hex("#1c0c0c"));
  }
  const far = build(() => {
    leg(19, 40, 23, FARL, BK);
    leg(40, 40, 37, FARL, BK);
  });
  const body = build(() => {
    part(() => {
      ell(29, 38, 18, 11.5, TAN, { t: coat });
      ell(40, 37, 10, 12, TAN, { t: coat });
      clip(() => {
        patch(20, 33, 8, 6, BK, 0.4); patch(35, 41, 7, 5, BK, -0.5); patch(42, 30, 5, 6, BK);
        patch(29, 33, 4, 3, WT); patch(15, 42, 4, 3, WT); patch(44, 43, 4, 4, WT); patch(27, 47, 6, 2.5, BK);
        patch(24, 42, 2.4, 1.8, BK); patch(37, 33, 2, 1.6, WT); patch(13, 35, 2.6, 2.4, BK);
        curve(bez([13, 34], [22, 26], [34, 27], 12), hex("#ffdc88"));
      });
    }, hex("#24100c"));
  });
  const front = build(() => {
    leg(14, 41, 13, TAN, BK);
    leg(44, 41, 47, TAN, BK);
  });
  const ear = build(() => {
    part(() => ell(34, 34, 6.5, 9, BK, { t: coat }), hex("#08040a"));
    part(() => {
      ell(34, 35, 3.6, 6, EARIN);
      for (let k = -2; k <= 2; k++) line(34 + k * 0.8, 40.6, 34 + k * 1.5, 36.4 - (2 - Math.abs(k)), hex("#f4e0d0"));
    }, hex("#4a2420"));
  });
  const head = build(() => {
    part(() => {
      ell(49, 27, 10.5, 9.5, TAN, { t: coat });
      clip(() => {
        line(49, 17, 49, 27, hex("#2e2028"), 3); line(47.6, 17.4, 47.6, 24, hex("#46323a"));
        patch(43, 32, 4, 3, WT);
        patch(43.4, 23, 2.2, 2.6, BK);
      });
    }, hex("#24100c"));
    part(() => {
      ell(56, 32, 7.5, 5.5, BK, { a: 0.25, t: coat });
      for (let k = 0; k < 6; k++) dot(56 + (k % 3) * 1.8, 32.4 + ((k / 3) | 0) * 1.4, hex("#8a7078"), 2, 1);
    }, hex("#0c0408"));
    part(() => {
      ell(62, 31, 2.2, 2, R("#000000", "#0c080c", "#1c1218", "#5a4a5c", "#8a7a88"));
      dot(61.2, 30.2, WHITE, 2);
    }, hex("#000000"));
    curve(bez([55, 35], [58, 36.4], [61, 34.6], 8), hex("#000000"), 2);
    part(() => {
      ell(52, 26, 2.8, 2.6, R("#8a4a08", "#c87c14", "#e8a020", "#ffc840", "#ffe070"));
      ell(52.5, 26.2, 1.1, 1.8, hex("#1c1014"));
      dot(51.2, 25.2, WHITE, 3, 2);
    }, hex("#1c0c10"));
    curve(bez([48.6, 23.6], [51, 21.8], [55.4, 24], 8), hex("#1c1218"), 2);
  });
  function scene(f, t) {
    const wag = Math.sin(t * 3);
    part(() => {
      const p = bez([14, 33], [4, 36], [8 + wag * 3, 49], 10);
      path(p.slice(0, 7), 3.5, 4.2, TAN, { t: coat });
      path(p.slice(6), 4.2, 1.6, WT, { t: coat });
      path(p.slice(3, 6), 4, 4.2, BK, { t: coat });
    }, hex("#24100c"));
    blit(far);
    const bob = Math.round(Math.sin(t * 2) * 0.8);
    blit(body, 0, bob * 0.5);
    blit(front);
    part(() => {
      seg(41, 36, 48, 27 + bob, 8, 7.5, TAN, { t: coat });
      clip(() => {
        patch(41, 31, 5, 6, BK, 0.6); patch(48, 36, 4, 4, WT);
      });
    }, hex("#24100c"));
    const q = f % 24;
    const a1 = -0.5 - (q < 8 ? Math.sin(q / 8 * Math.PI) * 0.35 : 0);
    const a2 = 0.45 + (q >= 12 && q < 20 ? Math.sin((q - 12) / 8 * Math.PI) * 0.35 : 0);
    rot(ear, a1, 34, 34, 10 + Math.sin(a1) * 6, -13 + bob - Math.cos(a1) * 6);
    rot(ear, a2, 34, 34, 20 + Math.sin(a2) * 6, -13 + bob - Math.cos(a2) * 6);
    blit(head, 0, bob);
    if (q > 14) part(() => {
      ell(57, 37.5 + bob, 1.8, 2.3, R("#a02850", "#d04868", "#ff80a0", "#ffb8c8"));
      line(57, 36 + bob, 57, 38.4 + bob, hex("#a02850"));
    }, hex("#5a1030"));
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
return african_wild_dog_hi;
},
function(){
const flying_fox_bat_hi = (() => {
  // オオコウモリ　12fps・48コマ
  const Z = 2.0882, CX = 5.768, CY = 4.768;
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

  const BF = R("#180c10", "#2a1618", "#452624", "#633a30", "#82503c", "#ac7454");
  const OF = R("#6a2804", "#a84808", "#d86c10", "#fa9422", "#ffb844", "#ffd878", "#fff0b8");
  const WG = R("#140e1a", "#241a2c", "#3a2c46", "#53405e", "#6c567a", "#8e76a0");
  const FR = R("#4a0828", "#7a1038", "#b01c48", "#e03458", "#ff6a7a", "#ffa0a0", "#ffd0c8");
  const hair = fur(1.5, 0.5), tuft = fur(1.57, 0.4);
  const skin = (lx, ly, X, Y) => (vn(X * 0.2, Y * 0.2) - 0.5) * 0.18 + (h2(X, Y) - 0.5) * 0.07;
  const top = build(() => {
    part(() => {
      seg(4, 8, 63, 11, 3.5, 3.5, BR, { t: (lx, ly, X, Y) => (vn(X * 0.07, Y * 0.55) - 0.5) * 0.5 });
      clip(() => {
        line(7, 8, 22, 9, hex("#3a1c18"), 2); line(44, 11, 60, 12, hex("#3a1c18"), 2);
        line(8, 5.6, 26, 6.2, hex("#cf8c46")); line(46, 8.6, 58, 9, hex("#cf8c46"));
      });
    });
    for (const x of [8, 58]) part(() => {
      const y = x < 30 ? 14 : 17, a = x < 30 ? 0.6 : -0.6;
      ell(x, y, 3, 6, GR, { a });
      line(x + Math.sin(a) * 5, y - Math.cos(a) * 5, x - Math.sin(a) * 5, y + Math.cos(a) * 5, hex("#b0e56c"));
      for (const k of [-2, 1]) { line(x, y + k, x + 2, y + k - 1.4, hex("#56b448")); line(x, y + k, x - 2, y + k - 1.4, hex("#56b448")); }
    }, hex("#0f2c1c"));
  });
  const legs = build(() => {
    for (const d of [-1, 1]) part(() => {
      seg(34 + d * 6, 23, 34 + d * 7, 12, 3, 2.2, BF, { t: hair });
      for (let k = -1; k <= 1; k++) {
        seg(34 + d * 7, 12, 34 + d * 7 + k * 2.2, 8, 1, 0.8, BF);
        seg(34 + d * 7 + k * 2.2, 8, 34 + d * 7 + k * 2.2 - 1.2, 6.4, 0.6, 0.25, hex("#1c1014"));
      }
    }, hex("#10080a"));
  });
  const torso = build(() => {
    part(() => ell(34, 27, 11, 13, BF, { t: hair }), hex("#10080a"));
    part(() => {
      ell(34, 34, 13, 9, OF, { t: tuft });
      for (let i = 0; i < 7; i++) ell(22 + i * 4, 39 - Math.abs(i - 3) * 1.2, 3, 4, OF, { t: tuft });
      for (let i = 0; i < 40; i++) {
        const x = 23 + h2(i, 2) * 22, y = 29 + h2(i, 7) * 11;
        clip(() => line(x, y, x + (x - 34) * 0.06, y + 2, hex(i % 3 ? "#d86c10" : "#ffd878")));
      }
    }, hex("#5a2004"));
  });
  const folded = build(() => {
    for (const d of [-1, 1]) part(() => {
      poly([[34 + d * 6, 17], [34 + d * 12, 20], [34 + d * 17, 27], [34 + d * 17.4, 37], [34 + d * 16, 46], [34 + d * 11, 55], [34 + d * 6, 46], [34 + d * 9, 30]], WG, { b: 3, t: skin });
      clip(() => {
        curve(bez([34 + d * 8, 20], [34 + d * 14, 30], [34 + d * 12, 52], 10), hex("#8e76a0"), 2);
        curve(bez([34 + d * 9, 22], [34 + d * 17, 34], [34 + d * 15, 46], 10), hex("#6c567a"));
        line(34 + d * 7, 19, 34 + d * 14, 23, hex("#ac7454"), 2);
      });
    }, hex("#0c0610"));
  });
  const head = build(() => {
    for (const d of [-1, 1]) {
      part(() => poly([[34 + d * 4, 40], [34 + d * 8, 36], [34 + d * 13, 34], [34 + d * 12.6, 40], [34 + d * 11, 46]], BF, { b: 1.2 }), hex("#10080a"));
      part(() => poly([[34 + d * 6, 41], [34 + d * 11, 37], [34 + d * 10, 43]], R("#6a2c30", "#a05050", "#d88070", "#f0a890"), { b: 0.8 }), hex("#4a1c20"));
    }
    part(() => ell(34, 46, 10.5, 9, OF, { t: fur(1.57, 0.3) }), hex("#5a2004"));
    part(() => {
      ell(34, 50, 5.6, 5.2, R("#1c0e10", "#2a1618", "#452624", "#633a30", "#82503c", "#a87058"), { t: grain(0.6, 0.14) });
    }, hex("#2a1010"));
    for (const d of [-1, 1]) part(() => {
      const x = 34 + d * 5.5;
      ell(x, 45, 3.2, 3.4, hex("#7a3808"));
      ell(x, 45, 2.6, 2.8, K);
      dot(x - 1, 43.8, WHITE, 3, 3);
      dot(x + 1, 46.2, hex("#c87820"), 2);
    }, hex("#2a1010"));
    part(() => {
      ell(34, 50, 2.6, 1.8, R("#000000", "#0c080a", "#1c1014", "#6a4a50", "#a08088"));
      dot(33, 49.2, hex("#c8a8b0"), 3, 2);
    }, hex("#000000"));
    line(34, 51.6, 34, 53.4, hex("#1c0e10"), 2);
  });
  const fruit = bitten => build(() => {
    part(() => {
      ell(34, 59, 7.5, 5.5, FR, { t: grain(0.3, 0.14) });
      if (bitten) {
        ell(31, 53.5, 3, 2.2, R("#e8b860", "#ffe8a0", "#fffbe0"));
        dot(30.4, 54, hex("#8a4a24"), 2); dot(32, 53.4, hex("#8a4a24"), 2);
      }
      curve(bez([28.4, 58.4], [29.4, 55.6], [33, 55.2], 8), hex("#ffd0c8"), 2);
      dot(30.6, 58, WHITE, 3, 2);
    }, hex("#3a0620"));
    for (const d of [-1, 1]) part(() => {
      ell(34 + d * 8, 57, 2.6, 2.2, BF);
      for (let k = -1; k <= 1; k++) seg(34 + d * 7.4, 57 + k * 1.3, 34 + d * 5, 57.4 + k * 1.4, 0.7, 0.3, BF, { k: 0.2 });
    }, hex("#10080a"));
  });
  const fruits = [fruit(false), fruit(true)];
  function scene(f, t) {
    const o = (1 - Math.cos(t)) / 2;
    blit(top);
    if (o >= 0.25) for (const d of [-1, 1]) {
      const X = v => 34 + d * v, wx = 14 + 15 * o, tx = 10 + 19 * o, jx = X(wx), jy = 25 - 6 * o;
      const pts = [[X(5), 20], [jx, jy], [X(tx + 2), 37 - 3 * o], [X(tx), 51 - 5 * o], [X(tx * 0.86), 46 - 3 * o], [X(tx * 0.74), 45 - 2 * o], [X(tx * 0.64), 49 - 3 * o], [X(tx * 0.55), 54 - 4 * o], [X(tx * 0.45), 48 - 2 * o], [X(tx * 0.33), 46], [X(tx * 0.22), 48.6], [X(4), 52]];
      part(() => {
        poly(pts, WG, { b: 1.6, t: skin });
        for (const k of [2, 3, 7, 9]) {
          curve(bez([jx, jy], [(jx + pts[k][0]) / 2 + d * 1.4, (jy + pts[k][1]) / 2 - 1.4], pts[k], 8), hex("#8e76a0"), 2);
        }
      }, hex("#0c0610"));
      part(() => {
        path([[X(6), 22], [X(wx * 0.6), jy - 0.6], [jx, jy]], 2.4, 1.7, BF, { t: hair });
        seg(jx, jy, jx + d * 1.2, jy - 3, 0.9, 0.3, hex("#ffd878"));
      }, hex("#10080a"));
    }
    blit(legs);
    blit(torso);
    if (o < 0.25) blit(folded);
    const bite = f % 12 < 6 ? 0 : 1;
    blit(head, 0, bite);
    blit(fruits[f >= 6 ? 1 : 0]);
    if (bite) {
      for (const p of [[24, 56, "#ffb844"], [44, 55, "#ffb844"], [22, 60, "#e03458"], [46, 60, "#e03458"]]) {
        const k = ((f % 12) - 6) * 0.35, x = p[0] + (p[0] < 34 ? -k : k), y = p[1] + k * 0.6;
        dot(x, y, hex(p[2]), 3); dot(x - 0.4, y - 0.4, hex("#fff0b8"), 1);
      }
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
return flying_fox_bat_hi;
},
function(){
const cassowary_hi = (() => {
  // ヒクイドリ　12fps・48コマ
  const Z = 2.254, CX = 1.38, CY = 2.38;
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

  const BK = R("#08050e", "#100c18", "#1e1a2c", "#302c44", "#48445e", "#66627e", "#8c88a8");
  const NB = R("#0c1c5a", "#14328a", "#1c58c0", "#2a86e8", "#54b4ff", "#a0dcff");
  const LG = R("#2a241e", "#4a4038", "#6a5e50", "#8e8070", "#b4a490", "#d8ccb4");
  const LGF = R("#1c1814", "#383028", "#4e4438", "#6a5e50", "#8a7c68");
  const CQ = R("#2a1408", "#4a2a14", "#7a4a20", "#a87034", "#d09c54", "#f0cc88");
  const BKK = R("#1c181c", "#3a3238", "#5e545a", "#8a8088", "#b8b0b4", "#e0d8dc");
  function leg(hx, fx2, fy, c) {
    part(() => {
      path([[hx, 45], [hx - 3, 52], [fx2, fy]], 3.8, 2.8, c, { t: (lx, ly, X, Y) => (((Y + ((X >> 2) & 1) * 2) % 4 === 0) ? -0.22 : 0) + (vn(X * 0.3, Y * 0.3) - 0.5) * 0.2 });
      for (const e of [[8, 2], [5, 3], [-4, 2]]) {
        seg(fx2, fy, fx2 + e[0], fy + e[1], 2.2, 1, c);
        line(fx2 + e[0] * 0.5, fy + e[1] * 0.5 - 1, fx2 + e[0] * 0.5 + 0.4, fy + e[1] * 0.5 + 1.2, hex("#2a241e"));
      }
      for (const e of [[8, 2], [5, 3], [-5, 2]]) seg(fx2 + e[0], fy + e[1], fx2 + e[0] * 1.2, fy + e[1] + 0.8, 0.9, 0.3, hex("#241a14"));
    }, hex("#14100c"));
  }
  const nearLeg = build(() => leg(24, 22, 59, LG));
  const body = build(() => {
    part(() => {
      ell(25, 37, 20, 14, BK, { a: -0.12, t: fur(2.3, 0.35) });
      for (let i = 0; i < 9; i++) ell(8 + i * 4.4, 45 + Math.sin(i * 1.4) * 2 + (i < 2 ? -5 : 0), 3.2, 5.5, BK, { a: 0.5, t: fur(2.3, 0.35) });
      clip(() => {
        for (let i = 0; i < 190; i++) {
          const x = 6 + h2(i, 41) * 39, y = 23 + h2(i, 67) * 27, L = 2.2 + h2(i, 5) * 2.4;
          curve([[x, y], [x - L * 0.55, y + L * 0.45], [x - L * 0.85, y + L]], hex(i % 7 === 0 ? "#8c88a8" : i % 3 ? "#48445e" : "#100c18"));
        }
        curve(bez([8, 31], [20, 20], [38, 27], 14), hex("#66627e"), 2);
        for (const p of [[34, 32, 40, 41], [38, 31, 43, 39]]) line(p[0], p[1], p[2], p[3], hex("#66627e"));
      });
    }, hex("#06040a"));
    for (let i = 0; i < 16; i++) {
      const x = 7 + i * 2.5, y = 46 + Math.sin(i * 1.3) * 3;
      part(() => curve([[x + 1.6, y - 2], [x, y + 1], [x - 1.8, y + 3 + (i % 3)]], hex("#1e1a2c"), 2), 0);
    }
  });
  const head = build(() => {
    part(() => {
      poly([[44, 15], [45, 10], [46, 7], [49, 5], [51, 4], [52.6, 5.6], [54, 8], [54, 14]], CQ, { b: 2, t: grain(0.3, 0.18) });
      clip(() => {
        curve(bez([46, 12], [47, 7], [51, 5], 8), hex("#f0cc88"));
        for (const k of [0, 2.4, 4.8]) curve(bez([47.4 + k, 13], [48 + k, 9], [50.4 + k * 0.6, 6.4], 8), hex("#4a2a14"));
      });
    }, hex("#241004"));
    part(() => {
      ell(50, 17, 7, 6, NB, { t: grain(0.4, 0.16) });
      clip(() => curve(bez([45, 19], [48, 22.6], [53, 21], 8), hex("#14328a")));
    }, hex("#081040"));
    part(() => {
      poly([[54, 15], [58, 16], [63, 19], [61, 21], [57, 20.6], [54, 20]], BKK, { b: 1.4 });
      curve([[55, 18], [58, 19.2], [61.4, 20.2]], hex("#241a20"), 2);
      line(55.4, 16, 60, 17.8, hex("#e0d8dc"));
      dot(57, 16.8, hex("#241a20"), 2, 1);
    }, hex("#14101c"));
    part(() => {
      ell(51, 16, 2.7, 2.7, R("#8a4a08", "#e08c14", "#ffb52e", "#ffdc70"), { k: 0.15 });
      ell(51.6, 15.8, 1.3, 1.4, K);
      dot(50.4, 15, WHITE, 2);
    }, hex("#1c0c10"));
    curve(bez([47.6, 13.6], [50.4, 11.8], [54.4, 14], 8), hex("#0c1c5a"), 2);
  });
  function scene(f, t) {
    const dx = Math.round(3 * Math.sin(t));
    const step = Math.max(0, Math.sin(t * 2));
    leg(34, 36 + step * 6, 59 - step * 5, LGF);
    blit(nearLeg);
    blit(body);
    const hx = 50 + dx, hy = 17 + Math.round(Math.abs(dx) * 0.3);
    part(() => {
      const s = bez([44, 30], [51, 28], [hx - 1, hy + 2], 10);
      path(s, 4.6, 3.6, NB, { t: (lx, ly, X, Y, u) => ((u * 9) % 1 < 0.18 ? -0.18 : 0) + (vn(X * 0.4, Y * 0.4) - 0.5) * 0.16 });
      curve(s.map(v => [v[0] - 2, v[1] - 1]), hex("#a0dcff"));
    }, hex("#081040"));
    const wsw = Math.sin(t * 2) * 1.5;
    part(() => {
      path([[hx + 1, hy + 9], [hx + 1.4 + wsw * 0.4, hy + 13], [hx + 2 + wsw, hy + 17]], 2, 2.8, RD, { t: grain(0.4, 0.2) });
      dot(hx + 1.2 + wsw, hy + 16, hex("#ffb0a0"), 2, 3);
    }, hex("#4a0818"));
    part(() => {
      path([[hx - 3, hy + 10], [hx - 2.6 + wsw * 0.3, hy + 12.6], [hx - 2 + wsw * 0.7, hy + 15]], 1.6, 2.3, RD, { t: grain(0.4, 0.2) });
      dot(hx - 2.8 + wsw * 0.7, hy + 14.4, hex("#ffb0a0"), 2);
    }, hex("#4a0818"));
    blit(head, dx, hy - 17);
    if (step > 0.1 && step < 0.5) for (const p of [[46, 62], [49, 60], [30, 63], [48, 63.4]]) {
      dot(p[0] + step * 2, p[1] - step * 3, hex("#c4ac88"), 3, 2); dot(p[0] + step * 2 - 0.4, p[1] - step * 3 - 0.4, hex("#e8d8b8"), 1);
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
return cassowary_hi;
},
function(){
const albatross_hi = (() => {
  // アホウドリ　12fps・48コマ
  const Z = 2.1515, CX = 2.613, CY = 2.113;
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

  const WT = R("#707c9c", "#9aa6c6", "#c4cee6", "#e6ecfa", "#ffffff", "#ffffff");
  const BT = R("#0a0812", "#14101c", "#262032", "#3c344a", "#564c66", "#7a6e8c");
  const BEAK = R("#8a3450", "#b84a68", "#e87890", "#ffa8b4", "#ffd0d4", "#fff0ee");
  const down = (lx, ly, X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.14;
  const tail = build(() => {
    part(() => {
      poly([[28, 42], [40, 42], [42, 53], [38, 51], [34, 50], [30, 51], [26, 53]], WT, { b: 1.6, t: down });
      for (const k of [-4, -1, 2, 5]) line(34 + k * 0.6, 44, 34 + k * 1.3 - 0.6, 51, hex("#9aa6c6"));
    });
    part(() => {
      poly([[27, 50], [30, 48.6], [34, 48], [41, 50], [42, 54], [38, 52], [34, 51], [30, 52], [26, 54]], BT, { b: 1.2 });
      for (const k of [-5, -2, 2, 5]) line(34 + k * 0.8, 49, 34 + k * 1.3, 52.4, hex("#7a6e8c"));
    });
  });
  const wings = [-1, 1].map(d => build(() => {
    const X = v => 34 + d * v;
    part(() => {
      poly([[X(5), 32], [X(9), 28], [X(14), 25], [X(19), 24.6], [X(24), 26], [X(28), 30], [X(31), 36], [X(28), 35], [X(25), 35], [X(22), 37], [X(19), 39], [X(14), 38], [X(10), 41], [X(6), 44]], WT, { b: 2.4, t: down });
      clip(() => {
        poly([[X(21), 20], [X(28), 26], [X(35), 32], [X(35), 40], [X(27), 36], [X(23), 34], [X(21.6), 31], [X(22), 27]], BT, { b: 1 });
        for (let i = 0; i < 5; i++) curve(bez([X(19 + i * 0.6), 27 + i * 1.4], [X(25 + i), 28 + i * 2], [X(31 + i * 0.2), 34 + i], 8), hex("#7a6e8c"));
        // 雨覆と風切の段
        curve(bez([X(6), 34], [X(13), 28.6], [X(21), 29.6], 10), hex("#9aa6c6"));
        curve(bez([X(6), 38.4], [X(13), 33], [X(21), 33], 10), hex("#9aa6c6"), 2);
        for (let k = 0; k < 7; k++) {
          line(X(7 + k * 2.2), 36.6 - k * 0.7, X(8 + k * 2.5), 42.6 - k * 1.1, hex("#9aa6c6"));
          line(X(8 + k * 2.2), 36.6 - k * 0.7, X(9 + k * 2.5), 42.2 - k * 1.1, WHITE);
        }
        curve(bez([X(8), 28.6], [X(15), 24.6], [X(21), 26], 10), WHITE, 2);
      });
    }, hex("#2a2440"));
  }));
  const bird = build(() => {
    part(() => {
      ell(34, 38, 9, 12, WT, { t: down });
      clip(() => {
        for (let i = 0; i < 16; i++) {
          const x = 28 + h2(i, 3) * 12, y = 36 + h2(i, 9) * 11;
          curve(bez([x - 1, y], [x, y + 1.2], [x + 1, y], 6), hex("#c4cee6"));
        }
      });
    }, hex("#4a5478"));
    part(() => ell(35, 27, 8.5, 8, WT, { t: down }), hex("#4a5478"));
    part(() => {
      path([[37, 29], [39.6, 29.8], [42, 31], [44, 32.4], [46, 34]], 2.3, 1.4, BEAK);
      path([[46, 34], [46.2, 35], [46, 36]], 1.5, 0.8, R("#8a6840", "#c8a070", "#f0d0a0", "#fff0d0"));
      line(39, 30, 45, 33, hex("#8a2c4a"), 2);
      line(38, 28, 41.6, 29.2, hex("#fff0ee"));
      dot(40, 29, hex("#8a3450"), 2, 1);
    }, hex("#6a2038"));
    for (const x of [31, 39]) {
      part(() => {
        ell(x, 25.5, 1.8, 2, K);
        dot(x - 0.6, 24.6, WHITE, 2);
      }, hex("#8a94b4"));
      curve(bez([x - 2.4, 22.4], [x, 21], [x + 2.4, 22.8], 8), hex("#707c9c"), 2);
    }
  });
  const flight = mk();
  function scene(f, t) {
    const bob = 3 * Math.sin(t), a = 0.11 * Math.sin(t + 1);
    const tip = 2.5 * Math.sin(t * 2);
    wipe(flight);
    const prev = G;
    G = flight;
    blit(tail);
    for (const w of wings) blit(w, 0, 0, x => {
      const u = Math.max(0, (Math.abs((x + 0.5) / Z - CX - 34) - 6) / 25);
      return Math.round(tip * Z * Math.min(1, u * u * 1.3));
    });
    blit(bird);
    G = prev;
    rot(flight, a, 34, 36, 0, bob);
    for (let i = 0; i < 4; i++) {
      const x = 62 - ((f * 2 + i * 27) % 58), y = [9, 58, 14, 62][i];
      line(x, y, x + 3, y, hex("#7fb4e8"), 2);
      line(x + 3, y, x + 5, y + 0.6, hex("#7fb4e8"));
      line(x + 5, y + 0.8, x + 7, y + 1, hex("#b8d8f8"));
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
return albatross_hi;
},
function(){
const rock_ptarmigan_hi = (() => {
  // ライチョウ　12fps・48コマ
  const Z = 2.0882, CX = 5.768, CY = 4.768;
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

  const SN = R("#6c84b8", "#8fa8d4", "#b4c8ea", "#d8e6fa", "#f4f9ff", "#ffffff");
  const PW = R("#8488ac", "#a4a8c4", "#cacee2", "#ecedf8", "#ffffff", "#ffffff");
  const fluff = (lx, ly, X, Y) => (vn(X * 0.2, Y * 0.2) - 0.5) * 0.14 + (vn(X * 0.55, Y * 0.55) - 0.5) * 0.1;
  const snowy = (lx, ly, X, Y) => (h2(X, Y) > 0.94 ? 0.3 : 0) + (vn(X * 0.12, Y * 0.2) - 0.5) * 0.24;
  const feather = (x, y, c) => curve(bez([x - 1.5, y], [x, y + 2], [x + 1.5, y], 6), c);
  const back = build(() => {
    part(() => {
      ell(34, 57, 30, 8, SN, { t: snowy });
      ell(18, 54, 12, 6, SN, { t: snowy });
      ell(50, 55, 12, 6, SN, { t: snowy });
    }, hex("#5c74a8"));
    part(() => {
      for (const a of [3.45, 3.75, 4.05]) {
        seg(17, 40, 17 + Math.cos(a) * 11, 40 + Math.sin(a) * 11, 3, 2.2, DK);
        line(17, 40 - 0.6, 17 + Math.cos(a) * 10, 39.4 + Math.sin(a) * 10, hex("#6a5678"));
      }
    }, hex("#06040a"));
  });
  const LEVELS = [0, 0.45, 0.9, 1.35, 1.8];
  const bodies = LEVELS.map(puff => build(() => {
    part(() => {
      ell(29, 39 - puff * 0.5, 20 + puff, 16 + puff, PW, { t: fluff });
      ell(39, 38 - puff * 0.5, 13 + puff, 15 + puff, PW, { t: fluff });
      clip(() => {
        for (let i = 0; i < 34; i++) feather(13 + (i * 11) % 36 + h2(i, 1) * 2, 30 + (i * 7) % 21 - puff * 0.5, hex(i % 3 ? "#cacee2" : "#a4a8c4"));
      });
    }, hex("#565a80"));
    part(() => {
      ell(24, 40, 12 + puff * 0.5, 8, PW, { a: 0.25, t: fluff });
      clip(() => {
        curve(bez([14, 40], [21, 42], [31, 45], 8), hex("#a4a8c4"), 2);
        curve(bez([15, 43.4], [21, 46], [29, 48], 8), hex("#a4a8c4"));
        curve(bez([16, 37], [23, 37.6], [34, 43], 8), hex("#cacee2"));
        for (let i = 0; i < 7; i++) feather(17 + i * 2.4, 36.4 + i * 0.9, hex("#cacee2"));
      });
    }, hex("#8a8eac"));
    for (const x of [28, 40]) part(() => {
      ell(x, 54, 5, 3.2, PW, { t: fluff });
      for (const k of [-2.4, 0, 2.4]) line(x + k, 55, x + k * 1.2, 57, hex("#a4a8c4"), 2);
    }, hex("#565a80"));
  }));
  const heads = LEVELS.map(puff => build(() => {
    part(() => {
      ell(43, 23 - puff, 11 + puff * 0.4, 10.5 + puff * 0.4, PW, { t: fluff });
      clip(() => {
        for (let i = 0; i < 9; i++) feather(36 + (i * 5) % 13, 27 + (i * 3) % 8 - puff, hex("#cacee2"));
      });
    }, hex("#565a80"));
    const ey = 23 - puff, ex = 46;
    part(() => {
      poly([[ex + 6, ey], [ex + 10, ey + 0.6], [ex + 14, ey + 3], [ex + 11, ey + 4.6], [ex + 6, ey + 5]], DK, { b: 1.2 });
      curve([[ex + 6.4, ey + 2.6], [ex + 10, ey + 3], [ex + 12.6, ey + 3.2]], hex("#06040a"));
      line(ex + 7, ey + 1, ex + 10.4, ey + 1.6, hex("#9a88a8"));
    }, hex("#0c0812"));
    curve(bez([ex - 4.4, ey + 0.8], [ex, ey + 2.6], [ex + 6, ey + 2], 8), hex("#30233c"), 3);
    part(() => {
      ell(ex, ey, 2.4, 2.5, K);
      dot(ex - 0.9, ey - 0.9, WHITE, 3, 3);
      dot(ex + 0.9, ey + 1, hex("#6a5678"), 2);
    }, hex("#14101c"));
    part(() => {
      for (let i = 0; i < 4; i++) ell(ex - 3 + i * 2.2, ey - 4.5 - (i === 1 || i === 2 ? 1 : 0), 1.7, 1.8, RD);
      for (let i = 0; i < 4; i++) dot(ex - 3.4 + i * 2.2, ey - 5.2 - (i === 1 || i === 2 ? 1 : 0), hex("#ffb0a0"), 2, 1);
    }, hex("#6a0a18"));
  }));
  const front = build(() => {
    part(() => {
      ell(22, 58, 9, 3, SN, { t: snowy });
      ell(46, 58.5, 11, 3, SN, { t: snowy });
    }, hex("#8fa8d4"));
    for (let i = 0; i < 40; i++) dot(8 + h2(i, 51) * 52, 55 + h2(i, 77) * 7, hex(i % 3 ? "#ffffff" : "#8fa8d4"), 1);
  });
  function scene(f, t) {
    const q = f % 24, shk = q < 12 ? (q % 2 ? 1 : -1) : 0, puff = q < 16 ? Math.sin(q / 16 * Math.PI) * 1.8 : 0;
    const lv = Math.round(puff / 0.45);
    blit(back);
    blit(bodies[lv], shk);
    blit(heads[lv], shk);
    blit(front);
    for (let i = 0; i < 12; i++) {
      const p = (f + i * 5) % 24 / 24, d = i % 2 ? 1 : -1;
      const x = 33 + d * (18 + p * 11 + (i % 3) * 2), y = 46 - Math.sin(p * Math.PI) * (10 + i) + p * 8;
      const w = i % 3 ? 2 : 3;
      dot(x, y, WHITE, w); dot(x + 0.9, y, hex("#7f9cd0"), 1, w); dot(x, y + 0.9, hex("#7f9cd0"), w, 1);
    }
    for (let i = 0; i < 5; i++) {
      const y = 4 + (f + i * 19) % 48 * 0.5, x = 9 + i * 12 + Math.sin(t * 2 + i) * 2;
      if (x < 30 || x > 56) { dot(x, y, hex("#8fa8d4"), 2); dot(x + 0.8, y, hex("#b4c8ea"), 1, 2); }
    }
    sparkle(10, 55, 3 * Math.sin(t * 2) - 1, hex("#5ea4ea"), WHITE);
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
return rock_ptarmigan_hi;
},
function(){
const comb_jelly_hi = (() => {
  // クシクラゲ　12fps・48コマ
  const Z = 2.254, CX = 2.88, CY = 2.38;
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

  const JL = R("#3c70a8", "#5f9ccc", "#7cbcdc", "#98d6e8", "#b8ecf2", "#dcfafa", "#ffffff");
  const IN = R("#6ea8d0", "#8cc0e4", "#b0def0", "#d4f4f8", "#f0ffff");
  const PK = R("#8a3c74", "#d06a9c", "#f298b8", "#ffc4d4", "#ffe8ee");
  const HUE = ["#ff4a6a", "#ff9a28", "#ffe438", "#58e060", "#28d8e8", "#4a80ff", "#b060ff", "#ff60c8"].map(hex);
  const ROWS = [-0.92, -0.6, -0.22, 0.6, 0.92];
  const PULSE = [-1, -0.5, 0, 0.5, 1];
  const bodies = PULSE.map(pulse => build(() => {
    const cy = 30, rx = 19 + pulse, ry = 24 - pulse;
    part(() => {
      ell(34, cy, rx, ry, JL, { t: (lx, ly, X, Y) => {
        const nx = (lx - 34) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
        return (d > 0.8 ? 0.2 : d < 0.4 ? -0.05 : 0) + (vn(X * 0.08, Y * 0.06) - 0.5) * 0.16;
      } });
    }, hex("#2c4f8c"));
    part(() => ell(34, cy + 3, rx * 0.52, ry * 0.58, IN, { t: grain(0.14, 0.2) }), hex("#6ea8d0"));
    for (const d of [-1, 1]) {
      curve(bez([34 + d * 3, cy - ry + 4], [34 + d * 12, cy - 4], [34 + d * 6, cy + ry - 4], 14), hex("#7cbcdc"));
      curve(bez([34 + d * 1.6, cy - ry + 4], [34 + d * 5, cy - 8], [34 + d * 2, cy - 2], 10), hex("#dcfafa"));
    }
    part(() => {
      ell(34, cy + 5, 4, 9, PK);
      ell(34, cy + 16, 3, 4, PK, { k: 0.12 });
      line(34, cy - 2, 34, cy + 12, hex("#8a3c74"));
      curve(bez([31.6, cy + 2], [30.8, cy + 6], [32, cy + 10], 8), hex("#ffe8ee"), 2);
    }, hex("#8a5c94"));
  }));
  const GL = [[9, 16], [59, 22], [12, 48], [57, 50]];
  function scene(f, t) {
    const by = 2.2 * Math.sin(t);
    const k = Math.round(Math.sin(t * 2) * 2), pulse = k / 2;
    const cy = 30 + Math.round(by * Z) / Z, rx = 19 + pulse, ry = 24 - pulse;
    for (const d of [-1, 1]) {
      const s = Math.sin(t + d) * 4;
      part(() => {
        const p = bez([34 + d * 7, cy + 18], [34 + d * 20 + s, cy + 28], [34 + d * 17 - s, cy + 32], 14);
        path(p, 1.1, 0.4, JL, { k: 0.05 });
        for (let i = 2; i < 13; i += 2) line(p[i][0], p[i][1], p[i][0] + d * 1.8, p[i][1] + 2, hex(i % 4 ? "#9cc8f0" : "#f298b8"));
      }, hex("#4a80b8"));
    }
    blit(bodies[k + 2], 0, by);
    for (let r = 0; r < ROWS.length; r++) {
      for (let i = 0; i < 29; i++) {
        const v = -0.9 + i * 0.064;
        const w = Math.sqrt(1 - v * v);
        const x = 34 + ROWS[r] * w * (rx - 1.8), y = cy + v * (ry - 1);
        const hi = (i + 48 - f) % 12;
        const ci = ((Math.floor((i * 2 + 96 - f) / 4) + r * 2) % 8 + 8) % 8;
        const lit = hi < 5;
        const len = Math.max(2, Math.round((lit ? 7 : 4) * (0.45 + w * 0.55)));
        dot(x, y, HUE[ci], len, 2);
        if (lit) { dot(x, y - 0.7, WHITE, Math.max(1, len - 3), 1); }
        else dot(x, y + 0.7, hex("#5f9ccc"), len - 1, 1);
      }
    }
    curve(bez([22, cy - 4], [22, cy - 17], [31, cy - 20], 12), WHITE, 2);
    curve(bez([23.6, cy - 4], [24, cy - 14], [30, cy - 18], 10), hex("#dcfafa"));
    dot(22, cy + 1.4, WHITE, 2, 4);
    curve(bez([47, cy + 9], [45, cy + 17], [39, cy + 20], 8), hex("#dcfafa"), 2);
    part(() => {
      ell(34, cy - ry + 2, 3, 2, IN, { k: 0.1 });
      dot(33, cy - ry + 1.2, WHITE, 2);
    }, hex("#2c4f8c"));
    for (let i = 0; i < GL.length; i++) sparkle(GL[i][0], GL[i][1], 3 * Math.sin(t * 2 + i * 1.6) - 0.5, HUE[(i * 2 + Math.floor(f / 6)) % 8], hex("#dcfafa"));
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
return comb_jelly_hi;
},
function(){
const orchid_mantis_hi = (() => {
  // ハナカマキリ　12fps・48コマ
  const Z = 2.0882, CX = 5.268, CY = 1.768;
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

  const PT = R("#8a2c58", "#c8507c", "#ec80a4", "#ffaec6", "#ffd8e4", "#fff4f7", "#ffffff");
  const WP = R("#a86890", "#d49ab4", "#f0c4d4", "#fde4ec", "#ffffff", "#ffffff");
  const EYE = R("#5a0c34", "#8a1c50", "#c23c74", "#f06c9c", "#ffa4c0", "#ffe0ea");
  const vein = (lx, ly, X, Y) => (vn(X * 0.12, Y * 0.12) - 0.5) * 0.16;
  const flower = build(() => {
    part(() => {
      path(bez([34, 62], [30, 58], [34, 52], 6), 2.2, 2.2, GR);
      curve(bez([33.4, 61], [30.4, 58], [33.2, 53], 8), hex("#94d85c"));
    }, hex("#0f2c1c"));
    part(() => {
      ell(46, 60, 9, 3, GR, { a: -0.25 });
      line(38, 62, 54, 58, hex("#b0e56c"));
      for (const k of [42, 46, 50]) { line(k, 61 - (k - 42) * 0.25, k + 2.4, 58.6 - (k - 42) * 0.25, hex("#56b448")); }
    }, hex("#0f2c1c"));
    const petal = (a, len, w) => part(() => {
      const cx = 34 + Math.cos(a) * len * 0.62, cy = 52 + Math.sin(a) * len * 0.34;
      const rr = Math.atan2(Math.sin(a) * 0.55, Math.cos(a));
      ell(cx, cy, len * 0.58, w, PT, { a: rr, t: vein });
      clip(() => {
        const ex = cx + Math.cos(a) * len * 0.3, ey = cy + Math.sin(a) * len * 0.16;
        curve([[34, 52], [ex, ey]], hex("#ec80a4"));
        for (const s of [-1, 1]) curve(bez([34, 52], [cx - Math.sin(rr) * s * 2, cy + Math.cos(rr) * s * 2], [ex - Math.sin(rr) * s * 3.4, ey + Math.cos(rr) * s * 3.4], 10), hex("#ec80a4"));
        for (let i = 0; i < 5; i++) dot(34 + (cx - 34) * 0.55 + (h2(i, len) - 0.5) * 5, 52 + (cy - 52) * 0.55 + (h2(i, w) - 0.5) * 3, hex("#c8507c"), 2, 1);
      });
    }, hex("#8a2c58"));
    for (const a of [3.55, 5.87, 3.14, 0, 2.3, 0.84]) petal(a, 27, 6.5);
    petal(1.57, 20, 5);
    part(() => {
      ell(34, 52, 6, 3.5, YE, { t: grain(0.6, 0.3) });
      for (let i = 0; i < 12; i++) { const q = i * TAU / 12; dot(34 + Math.cos(q) * 4, 52 + Math.sin(q) * 2.2, hex("#fffbd0"), 2); }
    }, hex("#a86a12"));
  });
  function scene(f, t) {
    const sw = Math.round(3 * Math.sin(t) * Z) / Z;
    blit(flower);
    const bx = 34 + sw * 0.5, hx = 34 + sw;
    part(() => {
      const s = bez([bx, 42], [bx - 14, 40], [15 + sw * 0.3, 27], 10);
      path(s, 5.5, 2, PT, { t: (lx, ly, X, Y, u) => ((u * 7) % 1 < 0.16 ? -0.18 : 0) });
      curve(s.slice(0, 10).map(v => [v[0], v[1] - 1.4]), hex("#fff4f7"));
    }, hex("#8a2c58"));
    for (const d of [-1, 1]) part(() => {
      path([[bx + d * 3, 41], [bx + d * 13, 37]], 1.6, 1.6, WP);
      ell(bx + d * 14, 40, 6.5, 3.4, WP, { a: d * 0.75 });
      curve([[bx + d * 12, 37], [bx + d * 16.6, 43.4]], hex("#ec80a4"));
      path([[bx + d * 16, 41], [bx + d * 17.6 - sw * 0.2, 46], [34 + d * 19, 51]], 1.6, 0.8, WP);
    }, hex("#96406a"));
    part(() => {
      seg(bx - 3, 46, hx, 29, 6, 3.6, WP, { t: vein });
      clip(() => {
        curve([[bx - 4, 45], [hx - 2, 32]], hex("#ffaec6"), 2);
        for (let i = 1; i < 5; i++) {
          const x = bx - 3 + (hx - bx + 3) * i / 5.4, y = 46 - 17 * i / 5.4;
          curve(bez([x - 4, y - 1.4], [x, y + 1.4], [x + 4, y - 0.4], 8), hex("#f0c4d4"));
        }
      });
    }, hex("#96406a"));
    for (const d of [-1, 1]) part(() => {
      path([[hx + d * 3, 32], [hx + d * 13, 34]], 2.2, 2.6, WP);
      ell(hx + d * 12, 33, 4.5, 5.5, WP, { a: -d * 0.5 });
      curve([[hx + d * 10, 29], [hx + d * 13.6, 37]], hex("#ffaec6"));
      path([[hx + d * 13, 30], [hx + d * 5, 41], [hx + d * 3, 37]], 2.4, 0.9, PT);
      for (let k = 0; k < 5; k++) line(hx + d * (10.6 - k * 1.4), 35.4 + k * 1.6, hx + d * (9.6 - k * 1.4), 36.6 + k * 1.6, hex("#8a2c58"), 2);
    }, hex("#96406a"));
    for (const d of [-1, 1]) {
      part(() => curve(bez([hx + d * 3, 15], [hx + d * 4.4, 8], [hx + d * 9 + Math.sin(t * 2 + d) * 2, 5], 12), hex("#c8507c"), 2), 0);
    }
    part(() => {
      poly([[hx - 12, 17], [hx - 7, 15], [hx - 3, 14], [hx + 3, 14], [hx + 7, 15], [hx + 12, 17], [hx + 6, 23], [hx + 3, 29], [hx - 3, 29], [hx - 6, 23]], WP, { b: 2.4, t: vein });
      line(hx, 14.6, hx, 23, hex("#ffaec6"), 2);
    }, hex("#96406a"));
    part(() => {
      poly([[hx - 2.4, 15], [hx - 1, 11], [hx, 8], [hx + 1, 11], [hx + 2.4, 15]], PT, { b: 1 });
    }, hex("#96406a"));
    for (const d of [-1, 1]) part(() => {
      ell(hx + d * 8.5, 19, 4.6, 4.4, EYE);
      clip(() => { for (let i = 0; i < 12; i++) dot(hx + d * 8.5 + (h2(i, 8) - 0.5) * 7, 19 + (h2(i, 4) - 0.5) * 6.6, hex("#c23c74"), 1); });
      dot(hx + d * 8 - 0.9, 17.4, WHITE, 4, 4);
      dot(hx + d * 8 + 1.4, 20.4, hex("#4a0c2c"), 3, 3);
    }, hex("#6a1c48"));
    dot(hx - 1, 25, hex("#96406a"), 2); dot(hx + 1, 25, hex("#96406a"), 2);
    curve(bez([hx - 1.8, 26.6], [hx, 28.4], [hx + 1.8, 26.6], 8), hex("#6a1c48"), 2);
    sparkle(9, 12, 3 * Math.sin(t * 2) - 0.6, hex("#ec80a4"), hex("#ffd8e4"));
    sparkle(58, 24, 3 * Math.sin(t * 2 + 2.6) - 0.6, hex("#ec80a4"), hex("#ffd8e4"));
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
return orchid_mantis_hi;
}
]);
