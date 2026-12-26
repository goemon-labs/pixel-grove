window.pixelBatch("5831-hi",[
function(){
const thunder_tube_hi = (() => {
  // 雷鳴の筒太鼓　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const shellB = P(NAVY, (x, y) => T.grain(x, y) + (nz(x * 1.2, y * 6) - 0.5) * 0.18, 0, 1);
  const gold = P(BRASS, T.metal, 0.05, 1.05);
  const steel = P(STEEL, T.metal, 0.05, 1.1);
  const tube = bake(() => {
    cyl(17, 17, 27, 23, 0);
    rect(17, 17, 27, 23, (lv, lx, ly, x, y) => {
      const v = (ly - 28.5) / 11.5;
      let s = 0.6 - v * 0.3 - Math.max(0, v - 0.55) * 0.5 - Math.max(0, -v - 0.7) * 0.6;
      if (Math.abs(v + 0.42) < 0.09) s += 0.24;
      s += (nz(x * 1.1, y * 7) - 0.5) * 0.16 + DI[((y & 3) << 2) | (x & 3)];
      return NAVY[clamp((s * 16) | 0, 0, 15)];
    }, 0);
    // 稲妻の帯
    for (let x = 22; x <= 38; x += 0.4) {
      const y = 28 + Math.abs(mod(x, 8) - 4) * 2 - 4;
      line(x, y - 1.2, x, y + 1.6, GOLD[11], 1);
      line(x, y - 1.2, x, y - 0.6, GOLD[14], 1);
      line(x, y + 1.6, x, y + 2.2, GOLD[6], 1);
    }
    for (const x of [19, 39]) {
      rect(x, 17, 3, 23, (lv, lx, ly, px, py) => {
        const v = (ly - 28.5) / 11.5;
        const s = 0.72 - v * 0.34 + (Math.abs(v + 0.4) < 0.1 ? 0.24 : 0) + T.metal(px, py) + (mod(lx - x, 3) < 0.6 ? 0.1 : 0);
        return BRASS[clamp((s * 16) | 0, 0, 15)];
      }, 0);
      for (let y = 19; y < 39; y += 4) ell(x + 1.5, y, 0.6, 0.6, BRASS[15]);
    }
    for (const x of [25, 36]) {
      for (const y of [19.5, 37]) ell(x, y, 0.8, 0.8, gold);
    }
  });
  const head = (jit) => bake(() => {
    ell(17, 28, 5, 11.5, P(WOOD, T.woodv, 0, 1));
    ell(17 - jit, 28, 4, 10.4, P(CREAM, (x, y) => (nz(x * 4, y * 3) - 0.5) * 0.16 + (hs(x, y) > 0.95 ? -0.1 : 0), 0.08, 0.8));
    ell(17 - jit, 28, 1.6, 2.6, P(CREAM, T.grain, -0.18, 0.8));
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10;
      ell(17 - jit + Math.cos(a) * 4.3, 28 + Math.sin(a) * 10.7, 0.55, 0.75, BRASS[13]);
    }
    ell(44, 28, 5.5, 11.5, gold);
    ell(44, 28, 3.8, 9.4, BROWN[2]);
    ell(44.6, 28.6, 2.8, 7.6, BROWN[0]);
    ell(45, 29.2, 1.9, 5.8, INK);
    line(41.6, 22, 42.4, 34, BRASS[9], 1);
  });
  const heads = [head(-1), head(0), head(1)];
  function scene(f) {
    const beat = f % 16;
    const shake = beat < 10 ? (1 - beat / 10) : 0;
    const jit = Math.round(shake * (f % 2 ? 1 : -1));
    // 皮から垂れる長いばね
    layer(() => {
      let lx = 0, ly = 0;
      for (let k = 0; k <= 150; k++) {
        const u = k / 150;
        const wave = Math.sin(u * Math.PI * 3 - f * 1.3) * shake * 4 * u;
        const x = 17 + u * 8 + wave + Math.sin(u * TAU * 8.5) * 3.2;
        const y = 37 + u * 21 + Math.cos(u * TAU * 8.5) * 1.3;
        if (k) {
          const front = Math.cos(u * TAU * 8.5) > 0;
          line(lx, ly, x, y, STEEL[front ? 12 : 7], 3);
          if (front) line(lx - 0.3, ly - 0.4, x - 0.3, y - 0.4, STEEL[15], 1);
        }
        lx = x; ly = y;
      }
      ell(25 + Math.sin(-f * 1.3) * shake * 3, 58, 2.6, 2.6, steel);
    });
    layer(() => {
      put(tube);
      put(heads[jit + 1]);
    }, { a: -0.45, ox: 30, oy: 28, tx: jit });
    const bolt = (p, ang, len) => {
      if (p <= 0 || p >= 1) return;
      const d = 6 + p * len * 0.7;
      const cx = 43 + Math.cos(ang) * d, cy = 24 + Math.sin(ang) * d;
      const s = p < 0.25 ? 0.7 : 1;
      layer(() => {
        const pts = [[-1, -7], [5, -7], [1, -2], [5, -2], [-4, 8], [-1, 1], [-5, 1]].map((q) => [cx + q[0] * s, cy + q[1] * s]);
        poly(pts, (lv, lx, ly) => GOLD[clamp(Math.round(11 + (lv - 0.55) * 10 - (lx - cx + ly - cy) * 0.35), 6, 15)]);
        path([[cx + 3.2 * s, cy - 6 * s], [cx - 0.2 * s, cy - 1.4 * s], [cx + 2.4 * s, cy - 1.4 * s], [cx - 1.6 * s, cy + 3.4 * s]], C("fffbe0"), 2);
      }, { a: ang + 0.9, ox: cx, oy: cy });
    };
    bolt(beat / 12, -1.0, 9);
    bolt((beat - 2) / 12, 0.02, 9);
    if (beat >= 1 && beat < 9) {
      const r = 6 + beat;
      for (let a = -1.35; a <= 0.45; a += 0.05) {
        dot(43 + Math.cos(a) * r, 22 + Math.sin(a) * r, beat < 5 ? C("7ff0ff") : NAVY[10], 2);
        if (beat > 3) dot(43 + Math.cos(a) * (r - 3), 22 + Math.sin(a) * (r - 3), NAVY[12], 1);
      }
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return thunder_tube_hi;
},
function(){
const tesseract_hi = (() => {
  // 回転する四次元立方体　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const verts = [];
  for (let i = 0; i < 16; i++) verts.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
  function project(v, th) {
    const x = v[0] * Math.cos(th) - v[3] * Math.sin(th);
    const w = v[0] * Math.sin(th) + v[3] * Math.cos(th);
    const k4 = 2.3 / (3.3 - w);
    const X = x * k4, Y = v[1] * k4, Zz = v[2] * k4;
    const ya = 0.42, xa = 0.34;
    const X2 = X * Math.cos(ya) + Zz * Math.sin(ya);
    let Z2 = -X * Math.sin(ya) + Zz * Math.cos(ya);
    const Y2 = Y * Math.cos(xa) - Z2 * Math.sin(xa);
    Z2 = Y * Math.sin(xa) + Z2 * Math.cos(xa);
    const k3 = 5 / (5 - Z2);
    return [X2 * k3, Y2 * k3, w, Z2];
  }
  let reachX = 0, reachY = 0;
  for (let k = 0; k < N; k++) {
    for (const v of verts) {
      const p = project(v, k / N * Math.PI / 2);
      reachX = Math.max(reachX, Math.abs(p[0]));
      reachY = Math.max(reachY, Math.abs(p[1]));
    }
  }
  const scale = 26.5 / Math.max(reachX, reachY);
  const OUTER = R("0c2a50 14508a 2088c0 40c0e0 90ecf8 f0ffff");
  const INNER = R("1c0c38 3a1864 5c2c96 8448cc b484f0 ecd4ff");
  const MID = R("101c4c 1c3478 2c54ac 4880d8 80b8f4 dcf0ff");
  function scene(f) {
    const th = f / N * Math.PI / 2;
    const Q = verts.map((v) => {
      const p = project(v, th);
      return [34 + p[0] * scale, 34 + p[1] * scale, p[2], p[3]];
    });
    const edges = [];
    for (let i = 0; i < 16; i++) {
      for (let b = 1; b < 16; b <<= 1) {
        if (!(i & b)) edges.push([i, i | b, (Q[i][3] + Q[i | b][3]) / 2]);
      }
    }
    edges.sort((a, b) => a[2] - b[2]);
    edges.forEach((e) => {
      const a = Q[e[0]], b = Q[e[1]];
      const w = (a[2] + b[2]) / 2;
      const ramp = w > 0.5 ? OUTER : w < -0.5 ? INNER : MID;
      const r = w > 0.5 ? 1.05 : w < -0.5 ? 0.85 : 0.75;
      layer(() => {
        seg(a[0], a[1], b[0], b[1], r, r, P(ramp, null, 0.04 + e[2] * 0.06, 1.1));
      });
      line(a[0], a[1] - r * 0.35, b[0], b[1] - r * 0.35, ramp[13], 1);
      const flow = mod(f + e[0] * 3, 24) / 24;
      for (let j = 0; j < 4; j++) {
        const u = flow - j * 0.035;
        if (u < 0) continue;
        const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u);
        line(x, y, x, y, j ? ramp[15 - j] : WHITE, j < 2 ? 3 : 2);
      }
    });
    Q.slice().sort((a, b) => a[3] - b[3]).forEach((p) => {
      const ramp = p[2] > 0 ? OUTER : INNER;
      const r = 2.1 + p[3] * 0.18;
      layer(() => {
        ell(p[0], p[1], r, r, P(ramp, null, 0.14, 1.1));
        ell(p[0] - r * 0.3, p[1] - r * 0.3, r * 0.32, r * 0.32, WHITE);
      });
    });
    const s = f % 24;
    if (s < 12) {
      const q = Q[(f < 24 ? 3 : 12)];
      spark(q[0], q[1], s > 3 && s < 9 ? 5 : 2.6, C("7ff0ff"));
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return tesseract_hi;
},
function(){
const turnout_gear_hi = (() => {
  // 消防の防火衣　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const NV = R("0a0c22 141c44 1e2c6a 2a459c 4470c8 7aaaec");
  const HEAT = R("2a0c22 5c1430 8e2434 bc4038 e87050 ffb088");
  const glv = R("1c0e0c 3e2014 6a3a1c 965a28 c0823a e8b466");
  const BAND = R("8a4a10 d08a18 ffc830 ffe870 fff8b0 ffffe8");
  function scene(f) {
    const heat = 66 - mod(f * 2, 96);
    const glint = 8 + mod(f * 3, 144);
    // 布地。熱の赤い照り返しが下から上へ走る
    const fab = (cx, hw, k) => (lv, lx, ly, x, y) => {
      const u = (lx - cx) / hw;
      let v = 0.56 - u * 0.24 - Math.max(0, Math.abs(u) - 0.7) * 0.5 + (lv - 0.6) * 0.75 + (k || 0);
      v += T.cloth(x, y) + (nz(x * 1.3 + ly, y * 0.9 + lx * 3) - 0.5) * 0.2 + DI[((y & 3) << 2) | (x & 3)];
      const d = ly + Math.abs(lx - 34) * 0.4 - heat;
      const i = clamp((v * 16) | 0, 0, 15);
      if (d >= 0 && d < 9 && (d > 2 && d < 6 || DI[((y & 3) << 2) | (x & 3)] > 0)) return HEAT[i];
      return NV[i];
    };
    const tape = (x0, y0, w, h) => rect(x0, y0, w, h, (lv, lx, ly, x, y) => {
      const g2 = lx + ly - glint, q = (ly - y0) / h;
      if (g2 >= 0 && g2 < 5) return g2 > 1 && g2 < 3.5 ? WHITE : BAND[14];
      if (q < 0.26 || q > 0.74) return BAND[clamp(9 - (q > 0.5 ? 3 : 0) + (lv > 0.7 ? 2 : 0), 0, 15)];
      return STEEL[((x + y) & 1) ? 13 : 11];
    }, 0.6);
    layer(() => {
      poly([[23, 35], [45, 35], [47, 58], [37, 58], [34, 43], [31, 58], [21, 58]], fab(34, 15, -0.03));
      line(34, 36, 34, 43, NV[2], 2);
      line(27, 43, 26, 50, NV[4], 1); line(42, 43, 43, 50, NV[3], 1);
      tape(21.6, 51, 10, 4);
      tape(36.4, 51, 10, 4);
    });
    layer(() => {
      for (const x0 of [20, 36]) {
        rect(x0, 57, 13, 4, P(DARK, T.grain, 0.02, 0.8));
        line(x0 + 1, 57.6, x0 + 12, 57.6, DARK[10], 1);
        line(x0 + 1, 60.4, x0 + 12, 60.4, DARK[1], 2);
      }
    });
    layer(() => {
      poly([[24, 11], [17, 15], [9, 36], [18, 39], [24, 25]], fab(17, 9, 0.04));
      poly([[44, 11], [51, 15], [59, 36], [50, 39], [44, 25]], fab(51, 9, -0.04));
      path([[14, 24], [19, 26]], NV[3], 1); path([[54, 24], [49, 26]], NV[2], 1);
      poly([[12, 29], [21, 32], [19.6, 36], [10.4, 33]], BAND[10], 0.8);
      poly([[13, 30.4], [20.4, 33], [19.8, 34.6], [12.4, 32]], (lv, lx, ly, x, y) => STEEL[((x + y) & 1) ? 14 : 12], 0);
      poly([[56, 29], [47, 32], [48.4, 36], [57.6, 33]], BAND[8], 0.8);
      poly([[55, 30.4], [47.6, 33], [48.2, 34.6], [55.6, 32]], (lv, lx, ly, x, y) => STEEL[((x + y) & 1) ? 13 : 11], 0);
    });
    layer(() => {
      for (const [x, tx, k] of [[13, 17, 0.02], [55, 51, -0.06]]) {
        ell(x, 43, 5, 6, P(glv, T.stone, k, 1));
        ell(tx, 41, 2, 3, P(glv, T.stone, k + 0.04, 1));
        line(x - 2, 45, x - 2, 48.4, glv[3], 1); line(x + 0.6, 45.6, x + 0.6, 49, glv[3], 1);
        rect(x - 4, 38, 9, 3, P(BROWN, T.cloth, 0.06, 1));
        line(x - 3.4, 39.5, x + 4.4, 39.5, BROWN[13], 1);
      }
    });
    layer(() => {
      poly([[23, 10], [29, 8], [39, 8], [45, 10], [47, 39], [21, 39]], fab(34, 15, 0.02));
      line(24, 12, 23, 22, NV[12], 1);
      path([[26, 37], [28, 33]], NV[3], 1); path([[42, 22], [39, 20]], NV[3], 1);
      tape(22, 24, 24.4, 4);
      tape(21.2, 34, 25.8, 4);
      rect(32.8, 12, 2.4, 27, P(NV, T.cloth, -0.2, 0.7));
      for (let y = 14; y < 34; y += 5) {
        rect(32, y, 4, 2.2, P(STEEL, T.metal, 0.08, 1.1));
        line(33, y + 1.1, 35, y + 1.1, STEEL[4], 1);
      }
      for (const [x, k] of [[24, 0.1], [37, -0.04]]) {
        rect(x, 29.4, 7, 3.8, fab(34, 15, k));
        line(x + 0.5, 30.2, x + 6.5, 30.2, NV[12], 1);
      }
      rect(25, 15, 5, 7, P(DARK, T.grain, -0.05, 0.9));
      rect(26, 12.6, 1.2, 3, STEEL[5]);
      for (let y = 18.6; y < 21.5; y += 1) line(26, y, 29, y, DARK[8], 1);
      ell(27.5, 17, 0.9, 0.9, f % 12 < 6 ? RED[13] : RED[5]);
    });
    layer(() => {
      poly([[26, 7], [34, 12], [42, 7], [40, 5], [34, 8], [28, 5]], fab(34, 9, 0.12));
      rect(29, 5, 10, 2, P(DARK, T.cloth, 0, 0.9));
      path([[27, 7], [34, 11.2], [41, 7]], NV[13], 1);
    });
    for (let k = 0; k < 10; k++) {
      const p = mod(f + k * 6, 24) / 24;
      const x = (k % 2 ? 59 : 8) + Math.sin(p * TAU + k) * 2 + (k % 4 < 2 ? 0 : (k % 2 ? -4 : 4));
      const y = 61 - p * 44 - (k % 3) * 2;
      if (Math.abs(x - 34) > 17 && (y > 50 || y < 18)) {
        dot(x, y, p < 0.5 ? GOLD[10] : RED[11], p < 0.6 ? 3 : 2);
        dot(x, y + 1.1, RED[9]);
      }
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return turnout_gear_hi;
},
function(){
const rehab_bars_hi = (() => {
  // 歩行訓練の平行棒　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const floorTop = P(NAVY, (x, y, lx, ly) => T.stone(x, y) * 0.5 + (mod((lx * 0.5 - ly) / 7, 2) >= 1 ? -0.08 : 0.04), 0.02, 0.85);
  const rail = P(WOOD, (x, y, lx, ly) => {
    const w = mod((ly + lx * 0.45) * 0.9 + nz(x, y * 2) * 1.6, 1);
    return (w < 0.22 ? -0.14 : 0) + T.grain(x, y);
  }, 0.1, 1);
  const metal = P(STEEL, T.metal, 0.04, 1.15);
  const post3 = (x, top, bottom) => layer(() => {
    cyl(x - 1.3, top, 3.4, bottom - top, metal);
    line(x - 0.3, top + 1, x - 0.3, bottom - 1, STEEL[14], 1);
    ell(x + 0.4, bottom, 2.6, 1.3, metal);
  });
  const boardL = bake(() => {
    layer(() => {
      poly([[5, 49], [46, 33], [63, 42], [22, 61]], floorTop);
      line(5.5, 49, 46, 33.4, NAVY[13], 2);
      line(9, 49.6, 45, 35.4, NAVY[11], 1); line(22, 59.4, 60, 41.6, NAVY[11], 1);
      poly([[5, 49], [22, 58], [22, 62], [5, 53]], P(NAVY, T.grain, -0.12, 0.8));
      poly([[22, 58], [63, 39], [63, 43], [22, 62]], P(NAVY, T.grain, -0.3, 0.8));
      line(22, 58.4, 62.5, 39.6, NAVY[10], 1);
    });
    post3(10, 30, 50); post3(44, 17, 37);
    layer(() => { seg(7, 31, 49, 15, 2.4, 2.4, rail); line(8, 29.6, 48, 14.4, WOOD[14], 1); });
  });
  const frontL = bake(() => {
    post3(22, 40, 60); post3(58, 25, 43);
    layer(() => { seg(19, 41, 61, 23, 2.6, 2.6, rail); line(20, 39.4, 60, 22.2, WOOD[14], 1); });
    layer(() => {
      for (const [x, y, r] of [[19, 41, 2.8], [61, 23, 2.8], [7, 31, 2.6], [49, 15, 2.6]]) {
        ell(x, y, r, r, P(CREAM, T.grain, -0.12, 1));
        ell(x, y, r * 0.55, r * 0.55, WOOD[10]);
        ell(x, y, r * 0.25, r * 0.25, WOOD[6]);
      }
    });
  });
  function scene(f) {
    put(boardL);
    const step = Math.floor(f / 7);
    for (let k = 0; k < 5; k++) {
      const x = 16 + k * 8.6 + (k % 2 ? -1 : 1), y = 52 - k * 3.7 + (k % 2 ? -2 : 2);
      const on = k === step;
      const done = k < step && step < 6;
      const foot = on ? P(GOLD, null, 0.24, 0.8) : done ? P(SKYB, null, 0.14, 0.7) : P(NAVY, null, -0.28, 0.5);
      layer(() => {
        ell(x, y, 3.6, 2.4, foot);
        ell(x - 0.6, y - 0.5, 1.8, 1.1, on ? C("fffbe0") : done ? SKYB[14] : NAVY[5]);
        ell(x + 4.3, y - 1.8, 1.2, 1.1, foot);
        ell(x + 3.8, y - 3.3, 0.55, 0.5, foot); ell(x + 5.4, y - 3, 0.5, 0.45, foot);
      });
      if (on && f % 7 < 5) {
        const r = 3 + f % 7;
        for (let a = 0; a < TAU; a += 0.3) dot(x + Math.cos(a) * (r + 2), y + Math.sin(a) * r * 0.55, GOLD[13], 2);
      }
    }
    put(frontL);
    if (f >= 33) {
      const s = f - 33;
      const cx = 54, cy = 13;
      const r = s < 4 ? 3 + s : s < 11 ? 8 - (s % 2) : Math.max(2, 8 - (s - 10) * 1.5);
      layer(() => {
        const pts = [];
        for (let k = 0; k < 10; k++) {
          const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r;
          pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
        }
        poly(pts, (lv, lx, ly) => GOLD[clamp(Math.round(11.5 + (lv - 0.6) * 10 - (lx - cx + ly - cy) * 0.3), 6, 15)]);
        ell(cx - r * 0.12, cy - r * 0.15, r * 0.22, r * 0.22, C("fffdf0"));
      });
      spark(cx - 10, cy - 5, s % 4 < 2 ? 2.6 : 1.4, GOLD[11]);
      spark(cx + 7, cy + 7, s % 4 < 2 ? 1.4 : 2.6, GOLD[11]);
    } else {
      const q = f % 16;
      if (q < 8) spark(54, 13, q > 2 && q < 6 ? 2.8 : 1.4, GOLD[11]);
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return rehab_bars_hi;
},
function(){
const laundry_folder_hi = (() => {
  // 衣類たたみロボット　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const white = P(PAPER, T.soft, 0.04, 0.95);
  const shirt = (cx, hw, k) => (lv, lx, ly, x, y) => {
    let v = 0.62 - (lx - cx) / hw * 0.16 + (lv - 0.6) * 0.6 + (k || 0);
    v += (((x & 1) === 0) ? -0.035 : 0.02) + (nz(x * 2 + ly, y) - 0.5) * 0.12 + DI[((y & 3) << 2) | (x & 3)];
    return RED[clamp((v * 16) | 0, 0, 15)];
  };
  const body = bake(() => {
    layer(() => {
      poly([[8, 45], [60, 45], [60, 61], [8, 61]], P(PAPER, T.soft, -0.04, 0.95));
      line(9, 45.8, 59, 45.8, PAPER[8], 2);
      line(9, 58.6, 59, 58.6, PAPER[6], 1);
      rect(14, 51.6, 27, 3.8, P(DARK, T.grain, 0, 0.9));
      line(15, 52.4, 39, 52.4, DARK[0], 2);
      line(15, 54.8, 40, 54.8, STEEL[9], 1);
      for (let x = 44; x < 57; x += 2.2) line(x, 57.6, x, 59.6, PAPER[5], 1);
    });
    layer(() => {
      poly([[13, 12], [55, 12], [61, 45], [7, 45]], P(STEEL, T.metal, 0.12, 0.85));
      poly([[15, 14], [53, 14], [58, 43], [10, 43]], white);
      line(27, 14, 25, 43, STEEL[8], 1); line(27.5, 14, 25.5, 43, WHITE, 1);
      line(41, 14, 43, 43, STEEL[8], 1); line(41.5, 14, 43.5, 43, WHITE, 1);
      line(25, 33, 43, 33, STEEL[9], 1);
      for (const [x, y] of [[12, 41], [55, 41], [17, 16], [51, 16]]) ell(x, y, 0.8, 0.7, STEEL[7]);
    });
  });
  const arms = bake(() => {
    layer(() => {
      for (const x of [5, 58]) {
        rect(x, 40, 5, 9, P(STEEL, T.metal, x < 30 ? 0.06 : -0.1, 1));
        rect(x, 40, 5, 2, STEEL[x < 30 ? 14 : 12]);
        ell(x + 2.5, 45, 1.3, 1.3, STEEL[5]);
      }
    });
  });
  function scene(f) {
    put(body);
    layer(() => { ell(48, 53, 2.6, 2.6, P(GREEN, null, f % 8 < 4 ? 0.3 : -0.05, 1)); ell(47.2, 52.2, 0.8, 0.8, f % 8 < 4 ? C("e8ffd0") : GREEN[11]); });
    layer(() => { ell(54, 53, 2.6, 2.6, P(NAVY, null, 0.1, 1)); ell(53.2, 52.2, 0.8, 0.8, SKYB[13]); });
    const left = ease(span(f, 7, 13)), right = ease(span(f, 15, 21)), bottom = ease(span(f, 23, 29));
    const slide = ease(span(f, 33, 40));
    const fresh = ease(span(f, 42, 47));
    const flap = (hx, dir, p, back) => {
      if (p <= 0 || (p >= 1 && back >= 1)) return;
      const q = p < 1 ? p : 1 - back;
      const c = Math.cos(q * Math.PI), lift = Math.sin(q * Math.PI) * 7;
      const w = 15 * c * dir;
      layer(() => {
        const pts = [[hx, 15], [hx + w, 15 - lift], [hx + w * 1.15, 33 - lift], [hx, 33]];
        poly(pts, P(c > 0 ? PAPER : STEEL, T.soft, c > 0 ? 0.02 : 0.1, 0.9));
        line(hx + w, 15.6 - lift, hx + w * 1.15, 32.4 - lift, STEEL[7], 1);
      });
    };
    const collar = () => {
      poly([[27.6, 17], [31, 15.6], [34, 19.4], [32, 20.6]], white);
      poly([[40.4, 17], [37, 15.6], [34, 19.4], [36, 20.6]], white);
    };
    const shirtCore = () => {
      poly([[27, 17], [31, 16], [34, 19], [37, 16], [41, 17], [42, 34], [26, 34]], shirt(34, 8));
      collar();
      line(34, 20, 34, 33, RED[5], 1);
      for (const y of [23, 27, 31]) ell(35.2, y, 0.6, 0.6, PAPER[14]);
      rect(36.8, 23, 3.6, 3.6, shirt(34, 8, 0.1));
    };
    const lowerPart = () => {
      poly([[26, 33], [42, 33], [42, 42], [26, 42]], shirt(34, 8, -0.03));
      line(34, 33.4, 34, 41, RED[5], 1); line(27, 40.6, 41, 40.6, RED[5], 1);
      ell(35.2, 36, 0.6, 0.6, PAPER[14]);
    };
    flap(27, -1, left, span(f, 13, 16));
    flap(41, 1, right, span(f, 21, 24));
    if (f < 30) {
      layer(() => {
        shirtCore();
        if (bottom <= 0) lowerPart();
        const sleeve = (hx, dir, p) => {
          const c = Math.cos(p * Math.PI);
          const lift = Math.sin(p * Math.PI) * 7;
          poly([[hx, 17], [hx + 13 * c * dir, 21 - lift], [hx + 11 * c * dir, 28 - lift], [hx, 26]], shirt(hx + 6 * c * dir, 8, p > 0.5 ? -0.12 : dir < 0 ? 0.06 : -0.06));
          line(hx + 11.4 * c * dir, 21.4 - lift, hx + 9.8 * c * dir, 27 - lift, RED[p > 0.5 ? 4 : 5], 1);
        };
        sleeve(27, -1, left);
        sleeve(41, 1, right);
      });
      if (bottom > 0) {
        const c = Math.cos(bottom * Math.PI), lift = Math.sin(bottom * Math.PI) * 6;
        layer(() => poly([[26, 33], [42, 33], [42, 33 + 10 * c - lift], [26, 33 + 10 * c - lift]], shirt(34, 8, c > 0 ? -0.02 : -0.14)));
      }
    } else if (f < 42) {
      const y = slide * 18;
      layer(() => {
        poly([[26, 18], [42, 18], [43, 34], [25, 34]], shirt(34, 9, 0.03));
        line(26, 32, 41, 32, RED[4], 2);
        line(29, 22, 29, 31, RED[5], 1); line(39, 22, 39, 31, RED[5], 1);
        poly([[30, 18], [34, 23], [38, 18], [36, 17], [34, 20], [32, 17]], white);
        ell(34, 25, 0.7, 0.7, PAPER[14]); ell(34, 29, 0.7, 0.7, PAPER[14]);
      }, { ty: y });
      if (f >= 33 && f < 40) { spark(21, 30 + y, 3, GOLD[11]); spark(48, 24 + y, 4, GOLD[11]); }
    } else {
      layer(() => {
        poly([[27, 17], [14, 21], [16, 28], [27, 26]], shirt(20, 8, 0.05));
        poly([[41, 17], [54, 21], [52, 28], [41, 26]], shirt(48, 8, -0.1));
        line(15, 21.6, 16.8, 27.2, RED[5], 1); line(53, 21.6, 51.2, 27.2, RED[4], 1);
        shirtCore();
        lowerPart();
      }, { ty: (fresh - 1) * 9 });
    }
    put(arms);
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return laundry_folder_hi;
},
function(){
const embosser_hi = (() => {
  // 浮き出し印のエンボッサー　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const iron = P(DARK, T.metal, 0.14, 1.05);
  const iron2 = P(DARK, T.metal, 0.06, 1.05);
  const paper = P(PAPER, (x, y) => (nz(x * 5, y * 5) - 0.5) * 0.09 + (hs(x, y) > 0.95 ? -0.07 : 0), 0.14, 0.65);
  const fx = 25, fy = 47;
  const sheet = bake(() => {
    layer(() => {
      poly([[5, 36], [43, 31], [49, 57], [11, 61]], paper);
      line(11.4, 60, 48.6, 56.4, PAPER[5], 2);
      line(43, 32, 48.4, 55.6, PAPER[6], 1);
    });
  });
  function flower(raise) {
    const r = raise;
    const petals = (dx, dy, p, s) => {
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6;
        ell(fx + dx + Math.cos(a) * 5.6, fy + dy + Math.sin(a) * 3.9, 3.2 * s, 2.4 * s, p);
      }
    };
    for (let a = 0; a < TAU; a += 0.03) {
      const x = fx + Math.cos(a) * 11.6, y = fy + Math.sin(a) * 8.2;
      line(x, y, x, y, PAPER[r > 0.4 ? (Math.sin(a + 0.8) > 0 ? 4 : 15) : 6], 1);
    }
    if (r > 0.2) petals(r * 0.6, r * 0.55, PAPER[2], 1);
    petals(0, 0, P(PAPER, T.grain, r > 0.2 ? 0.05 : -0.1, r > 0.2 ? 0.8 : 0.5), 1);
    if (r > 0.6) petals(-0.45, -0.4, P(PAPER, T.grain, 0.3, 0.6), 0.72);
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6;
      line(fx + Math.cos(a) * 3.5, fy + Math.sin(a) * 2.4, fx + Math.cos(a) * 6.6, fy + Math.sin(a) * 4.5, PAPER[5], 1);
    }
    ell(fx + r * 0.5, fy + r * 0.5, 2.9, 2.2, PAPER[2]);
    ell(fx, fy, 2.5, 1.9, P(PAPER, T.stone, 0.08, 1));
  }
  function scene(f) {
    const lift = Math.round(-16 * (ease(span(f, 14, 21)) - ease(span(f, 36, 42))));
    const sq = ease(span(f, 3, 8)) - ease(span(f, 11, 15));
    const sq2 = ease(span(f, 43, 45)) - ease(span(f, 46, 48));
    const squeeze = Math.max(sq, sq2);
    put(sheet);
    flower(f < 14 ? 2 : ease(span(f, 16, 24)) * 2);
    if (f >= 23 && f < 33) spark(fx - 11, fy - 7, f % 4 < 2 ? 4 : 2.6, SKYB[9]);
    if (f >= 26 && f < 35) spark(fx + 11, fy + 4, f % 4 < 2 ? 2.6 : 4, SKYB[9]);
    if (lift < -6) ell(46, 52, 7, 2.5, P(PAPER, T.grain, -0.2, 0.5));
    const y = lift;
    const sqz = squeeze * 6;
    layer(() => {
      seg(47, 43 + y, 60, 46 + y, 3.2, 2.8, iron2);
      ell(60, 46 + y, 3.5, 3.2, iron2);
      line(49, 41.6 + y, 58, 43.8 + y, DARK[11], 1);
    });
    layer(() => seg(32, 39 + y, 47, 38 + y, 4, 5, iron));
    const dy = squeeze * 2;
    layer(() => {
      ell(fx, fy + y - 1, 11, 5.5, P(DARK, T.metal, -0.02, 1));
      rect(fx - 10, fy - 7 + y + dy, 21, 6, (lv, lx, ly, x, yy) => {
        const u = (lx - fx) / 11;
        let v = 0.5 - u * 0.34 + (Math.abs(u + 0.4) < 0.1 ? 0.3 : 0) + T.metal(x, yy);
        return DARK[clamp((v * 16) | 0, 0, 15)];
      }, 0);
      ell(fx, fy - 7 + y + dy, 11, 5.5, iron);
      ell(fx, fy - 7 + y + dy, 7, 3.4, P(STEEL, T.metal, -0.14, 0.9));
      ell(fx, fy - 7.2 + y + dy, 5.4, 2.5, iron);
      line(fx - 8, fy - 9 + y + dy, fx - 3, fy - 11.4 + y + dy, STEEL[13], 2);
    });
    layer(() => {
      seg(34, 37 + y + dy, 48, 34 + y, 3.4, 3.4, iron);
      seg(48, 34 + y, 60, 24 + y + sqz * 2, 3.2, 3.2, iron);
      ell(59, 24 + y + sqz * 2, 4, 3.8, P(DARK, T.cloth, 0.06, 1.1));
      line(37, 34.6 + y + dy, 46, 32.4 + y, STEEL[9], 1);
      line(49.4, 31 + y, 56, 25.4 + y + sqz * 2, STEEL[10], 1);
    });
    layer(() => {
      ell(48, 37 + y, 3.5, 3.5, P(BRASS, T.metal, 0.05, 1.1));
      ell(48, 37 + y, 1.6, 1.6, BRASS[5]);
      line(47, 37.8 + y, 49, 36.2 + y, BRASS[1], 2);
    });
    if (squeeze > 0.8) {
      for (const [a, b, ux, uy] of [[11, 37, -1, -1], [10, 46, -1, 0], [30, 29, 0, -1]]) {
        for (let k = 0; k < 6; k++) dot(a + ux * k * 0.5, b + uy * k * 0.5, NAVY[8], 2);
      }
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return embosser_hi;
},
function(){
const tower_viewer_hi = (() => {
  // 展望台の硬貨式双眼鏡　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const steel = P(STEEL, T.metal, 0.02, 1.1);
  const blue = P(NAVY, (x, y) => T.grain(x, y) * 0.6, 0.06, 1.05);
  const stand = bake(() => {
    layer(() => {
      ell(32, 57, 17, 4.5, P(STEEL, T.stone, -0.08, 0.9));
      ell(32, 56, 12, 2.6, P(STEEL, T.stone, 0.06, 0.8));
      for (const x of [20, 44]) { ell(x, 57, 1.5, 1.2, STEEL[2]); ell(x - 0.3, 56.6, 0.6, 0.5, STEEL[13]); }
    });
    layer(() => { cyl(28, 36, 9, 21, steel); line(30.6, 52, 30.6, 56, STEEL[14], 2); });
    layer(() => {
      cyl(24, 40, 17, 12, steel);
      rect(24, 40, 17, 2, P(STEEL, T.metal, 0.2, 0.8));
      line(25, 50.8, 40, 50.8, STEEL[4], 1);
      for (const x of [25.6, 39.4]) for (const y of [43.6, 50]) ell(x, y, 0.55, 0.55, STEEL[4]);
    });
  });
  const lens = R("0a0c2a 16246a 2448a8 3474dc 66b0f8 c8ecff");
  function scene(f) {
    const sway = f < 12 ? 0 : Math.sin((f - 12) / 36 * TAU);
    const dx = sway * 4, hx = dx / 2;
    put(stand);
    const clicked = f >= 10 && f < 16;
    layer(() => {
      rect(33, 43, 5, 6, P(BRASS, T.metal, 0.08, 1));
      rect(35, 44, 1.2, 4, INK, 0);
    });
    ell(28.8, 45.6, 1.3, 1.3, clicked || f >= 16 ? GREEN[12] : RED[8]);
    ell(28.5, 45.2, 0.5, 0.5, clicked || f >= 16 ? C("e8ffd0") : RED[13]);
    layer(() => ell(32 + hx, 36, 8, 3.5, steel));
    layer(() => {
      ell(32 + hx, 22, 23, 15, blue);
      ell(32 + hx, 10, 8, 3, P(NAVY, T.grain, 0.16, 1));
      for (let a = 0.15; a < 3; a += 0.02) {
        const x = 32 + hx + Math.cos(a) * 20.6, y = 23 + Math.sin(a) * 12.4;
        line(x, y, x, y, NAVY[4], 1);
      }
      ell(18 + hx, 13.6, 4.4, 1.8, NAVY[12]);
      ell(16.8 + hx, 13, 1.8, 0.9, NAVY[15]);
      for (const x of [13, 51]) ell(x + hx, 27, 0.8, 0.8, STEEL[11]);
    });
    layer(() => {
      for (const side of [-1, 1]) {
        const lx = 32 + side * 10 + dx;
        const rx = 8.5 - Math.max(0, side * sway) * 2.2;
        const s = sway;
        layer(() => {
          ell(lx, 23, rx, 9, steel);
          ell(lx, 23, rx - 1.2, 7.8, P(STEEL, T.metal, 0.12, 0.8));
          ell(lx, 23, rx - 2.3, 6.5, DARK[1]);
          const r2 = Math.max(2, rx - 3.8);
          ell(lx + s, 23, r2, 4.8, P(lens, null, -0.04, 1.1));
          ell(lx + s + r2 * 0.2, 24.6, r2 * 0.6, 2.2, lens[9]);
          ell(lx + s + r2 * 0.1, 23.6, r2 * 0.45, 1.8, lens[5]);
          ell(lx + s - r2 * 0.4, 20.6, 1.3, 1, WHITE);
          ell(lx + s + r2 * 0.45, 26, 0.6, 0.55, SKYB[14]);
        });
      }
    });
    layer(() => { rect(29 + dx, 12, 6, 4, P(BRASS, T.metal, 0.1, 1)); line(30 + dx, 12.6, 34 + dx, 12.6, BRASS[15], 1); });
    layer(() => {
      for (const [a, b] of [[9, 8], [55, 56]]) {
        seg(a + hx, 27, b + hx, 33, 2.4, 2.4, P(DARK, T.cloth, 0.1, 1.1));
        ell(b + hx, 34, 2.8, 2.6, P(BRASS, T.metal, 0, 1.1));
      }
    });
    if (f < 11) {
      const p = f / 10;
      const cx = lerp(56, 37, ease(p)), cy = lerp(38, 43, p) - Math.sin(p * Math.PI) * 4;
      const wide = [4, 3, 1.5, 3][f % 4] * (f > 8 ? 0.5 : 1);
      layer(() => {
        ell(cx, cy, wide, 4, P(BRASS, T.metal, 0.14, 1));
        ell(cx, cy, wide * 0.65, 2.7, P(BRASS, T.grain, -0.06, 0.8));
        rect(cx - 0.3, cy - 1.4, 0.8, 2.8, BRASS[14], 0);
      });
    }
    if (clicked) {
      const r = f - 9;
      for (const [ux, uy] of [[1, -1], [1, 1], [1, 0]]) {
        dot(41 + ux * r, 45 + uy * r, GOLD[11], 3); dot(40 + ux * r, 45 + uy * (r - 1), GOLD[7]);
      }
      spark(36, 43, r < 4 ? 4 : 2.6, GOLD[11]);
    }
    if (f >= 16 && Math.abs(sway) > 0.5) {
      const s = sway > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) line(clamp(32 + s * (26 + (k === 1 ? 1 : 0)) + hx, 4, 64), 16 + k * 6, clamp(32 + s * (29 + (k === 1 ? 1 : 0)) + hx, 4, 64), 16 + k * 6, NAVY[11], 2);
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return tower_viewer_hi;
},
function(){
const leprechaun_hi = (() => {
  // 金壺を守るレプラコーン　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const green = P(GREEN, T.cloth, 0.06, 1);
  const flesh = P(SKIN, T.soft, 0.08, 0.85);
  const iron = P(DARK, T.stone, 0.12, 1);
  const beard = (bob) => (lv, lx, ly, x, y) => {
    const flow = lx * 2 + Math.sin(ly * 0.7 - bob) * 2.4 + nz(x * 2, y) * 2.6;
    let v = 0.66 - (lx - 28) * 0.022 + (lv - 0.6) * 0.7;
    const s = mod(flow, 3);
    if (s < 0.8) v -= 0.22; else if (s > 2.1) v += 0.16;
    v += DI[((y & 3) << 2) | (x & 3)];
    return ORANGE[clamp((v * 16) | 0, 0, 15)];
  };
  const coin = (x, y) => layer(() => {
    ell(x, y, 3.6, 2.5, P(BRASS, T.metal, 0.12, 1));
    ell(x, y, 2.2, 1.4, P(BRASS, null, -0.08, 0.8));
    line(x - 0.2, y - 0.8, x - 0.2, y + 0.8, BRASS[13], 1);
  });
  const pot = bake(() => {
    layer(() => {
      ell(27, 52, 19, 10, iron);
      rect(19, 59, 4, 3, iron); rect(32, 59, 4, 3, iron);
      ell(16, 50, 2.4, 4, DARK[9]);
      ell(15.4, 49, 1, 2, DARK[13]);
      line(10, 55, 44, 55, DARK[2], 1);
    });
    layer(() => { ell(27, 44, 19, 3.5, P(DARK, T.metal, 0.22, 1)); ell(27, 43.6, 16, 2.2, BRASS[4]); });
    layer(() => {
      for (const [x, y] of [[20, 43], [27, 43.6], [34, 43], [12, 42], [17, 40], [23, 41], [31, 40], [38, 41], [43, 43], [14, 44], [35, 43]]) coin(x, y);
    });
  });
  function scene(f) {
    const grow = f < 30 ? ease(span(f, 2, 29)) : 1;
    const fade = span(f, 41, 47);
    if (grow > 0 && fade < 1) {
      const bands = [R("7c1228 e03a39 ff8a70"), R("96360e f5841f ffc060"), R("b07a10 ffd030 fff090"), R("27702f 5cc04a b4ec80"), R("2458b0 4cacf4 b4e8ff"), R("22308a 3a62d0 88a8f8"), R("48207a 8c4ed0 cc98fc")];
      rect(30, 8, 34, 42, (lv, lx, ly, x, y) => {
        const ex = lx - 34, ey = ly - 36;
        const d = Math.hypot(ex, ey);
        if (d < 16 || d >= 28.5) return 0;
        const a = Math.atan2(-ey, ex);
        const u = (1.75 - a) / 1.95;
        if (u < fade || u > grow || a < -0.25) return 0;
        const q = (28.5 - d) / 1.8;
        const i = clamp(q | 0, 0, 6);
        const v = 9 + (q % 1 < 0.3 ? 4 : q % 1 > 0.75 ? -3 : 0) + DI[((y & 3) << 2) | (x & 3)] * 30 + (hs(x, y) > 0.95 ? 4 : 0);
        return bands[i][clamp(Math.round(v), 0, 15)];
      }, 0);
      if (grow < 1) {
        const a = 1.75 - grow * 1.95;
        spark(34 + Math.cos(a) * 22, 36 - Math.sin(a) * 22, 4, GOLD[11]);
      }
    }
    const bob = f % 12 < 6 ? 0 : 1;
    put(pot);
    layer(() => {
      poly([[21, 25 + bob], [35, 25 + bob], [38, 41], [18, 41]], green);
      line(28, 26 + bob, 28, 35, GREEN[4], 1);
      for (const y of [28, 32]) ell(29.4, y + bob, 0.8, 0.8, BRASS[13]);
      rect(19, 36, 18, 3, P(BROWN, T.grain, 0, 0.9));
      rect(25, 35, 6, 5, P(BRASS, T.metal, 0.08, 1));
      rect(26.6, 36.6, 2.8, 1.9, BROWN[5], 0);
    });
    layer(() => {
      seg(22, 28 + bob, 15, 35, 3, 2.6, green);
      seg(34, 28 + bob, 41, 33 + bob, 3, 2.6, green);
      line(14.6, 33.4, 17, 35.8, GREEN[13], 2); line(41.6, 31.6 + bob, 39.4, 34.4 + bob, GREEN[12], 2);
    });
    layer(() => { ell(14, 36, 2.6, 2.6, flesh); ell(42, 34 + bob, 2.6, 2.6, flesh); });
    layer(() => {
      layer(() => ell(28, 19 + bob, 9, 7.5, flesh));
      layer(() => {
        poly([[18, 18 + bob], [22, 23 + bob], [28, 22 + bob], [34, 23 + bob], [38, 18 + bob], [37, 28 + bob], [32, 32 + bob], [28, 30 + bob], [24, 32 + bob], [19, 28 + bob]], beard(bob));
      });
      rect(25, 24 + bob, 7, 2.2, RED[2]);
      rect(26, 24 + bob, 5, 1, PAPER[14], 0);
      layer(() => { ell(28, 21 + bob, 2.4, 2, P(RED, null, 0.5, 0.45)); ell(27.3, 20.3 + bob, 0.7, 0.5, C("ffe0d4")); });
      for (const ex of [23.8, 32]) {
        if (f % 24 === 20) line(ex - 1.2, 18 + bob, ex + 1.2, 18 + bob, INK, 2);
        else { ell(ex, 17.6 + bob, 1.2, 1.6, INK); ell(ex - 0.35, 17 + bob, 0.45, 0.5, WHITE); }
        path([[ex - 2.2, 15.4 + bob], [ex, 14.4 + bob], [ex + 2.2, 15 + bob]], ORANGE[4], 3);
      }
      ell(21.6, 21.4 + bob, 1.6, 1, C("f08070")); ell(34.6, 21.4 + bob, 1.6, 1, C("e06a60"));
    });
    layer(() => {
      poly([[21, 4 + bob], [36, 4 + bob], [35, 12 + bob], [22, 12 + bob]], green);
      line(23, 5 + bob, 23.6, 9 + bob, GREEN[13], 2);
      rect(21.4, 9 + bob, 14.4, 3, P(DARK, T.cloth, -0.02, 0.8));
      rect(26, 8 + bob, 5, 5, P(BRASS, T.metal, 0.1, 1));
      rect(27.6, 9.6 + bob, 1.8, 1.8, DARK[2], 0);
      ell(28.5, 13 + bob, 13, 2.4, green);
      line(18, 12.2 + bob, 38, 12.2 + bob, GREEN[12], 1);
    });
    const k = f % 12;
    const gap = k < 3 ? 6 - k : k < 5 ? 0 : k < 8 ? (k - 4) * 2 : 7;
    layer(() => {
      seg(23, 40, 25 - gap, 49, 3, 2.4, green);
      seg(33, 40, 31 + gap, 49, 3, 2.4, green);
    });
    layer(() => {
      for (const [x, b] of [[23 - gap, 22 - gap], [33 + gap, 32 + gap]]) {
        ell(x, 52, 4.8, 3.4, P(BROWN, T.grain, 0.04, 1.1));
        ell(x - 1.6, 50.8, 1.4, 0.7, BROWN[13]);
        rect(b, 49.8, 3, 2.4, P(BRASS, T.metal, 0.1, 1));
        line(x - 4, 54.2, x + 4, 54.2, BROWN[3], 1);
      }
    });
    if (gap === 0) spark(28, 56, k === 3 ? 5 : 3.6, GOLD[11]);
    if (f % 16 < 6) spark(10, 37, f % 16 < 3 ? 2.6 : 4, GOLD[11]);
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return leprechaun_hi;
},
function(){
const sign_interpreter_hi = (() => {
  // 手話通訳士　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const flesh = P(SKIN, T.soft, 0.1, 0.85);
  const shirt = P(DARK, T.cloth, 0.06, 0.95);
  const HAIR = R("1a0c0c 34180e 582c16 7e4422 a86432 d08c4c");
  const hair = (lv, lx, ly, x, y) => {
    const s = mod((lx - 34) * 1.5 - (ly - 6) * (lx - 34) * 0.06 + nz(x * 2, y) * 3, 2.6);
    let v = 0.5 + (lv - 0.6) * 0.8 + (s < 0.7 ? -0.2 : s > 1.9 ? 0.16 : 0) - (lx - 34) * 0.008;
    if (Math.abs(ly - 10 - Math.abs(lx - 34) * 0.3) < 1.2) v += 0.14;
    v += DI[((y & 3) << 2) | (x & 3)];
    return HAIR[clamp((v * 16) | 0, 0, 15)];
  };
  function hands(f) {
    const a = f / N * TAU * 2;
    return [
      [21 + Math.sin(a) * 7, 43 + Math.cos(a) * 5 + Math.sin(a * 2) * 2],
      [47 + Math.sin(a + 2.2) * 7, 41 - Math.cos(a + 1.1) * 7]
    ];
  }
  function hand(x, y, dir, open) {
    layer(() => {
      ell(x, y, 3.8, 3.8, flesh);
      for (let k = 0; k < 4; k++) {
        const a = -Math.PI / 2 + dir * ((k - 1.2) * (open ? 0.38 : 0.2));
        const len = open ? 7.5 : (k < 2 ? 7.5 : 4);
        layer(() => {
          seg(x + Math.cos(a) * 2, y + Math.sin(a) * 2, x + Math.cos(a) * len, y + Math.sin(a) * len, 1.05, 0.85, flesh);
          ell(x + Math.cos(a) * (len - 0.1), y + Math.sin(a) * (len - 0.1), 0.45, 0.45, SKIN[14]);
        });
      }
      seg(x + dir * 2, y + 1, x + dir * 6, y - 1, 1.4, 1, flesh);
      path([[x - 2, y + 0.6], [x, y + 1.6], [x + 2, y + 0.4]], SKIN[7], 1);
    });
  }
  function scene(f) {
    const nod = Math.round(1.4 * Math.max(0, Math.sin(f / N * TAU * 3)) * 1.4);
    const h = hands(f);
    layer(() => ell(34, 19 + nod, 13, 13, hair));
    layer(() => {
      poly([[28, 29], [40, 29], [52, 36], [55, 61], [13, 61], [16, 36]], (lv, lx, ly, x, y) => {
        const u = (lx - 34) / 21;
        let v = 0.42 - u * 0.2 - Math.max(0, Math.abs(u) - 0.66) * 0.5 + (lv - 0.6) * 0.8 + T.cloth(x, y);
        if (Math.abs(Math.abs(lx - 34) - 11 - (ly - 45) * 0.12) < 0.6 && ly > 38) v -= 0.14;
        v += DI[((y & 3) << 2) | (x & 3)];
        return DARK[clamp((v * 16) | 0, 0, 15)];
      });
      poly([[29, 29], [39, 29], [34, 36]], P(SKIN, T.soft, -0.04, 0.8), 0);
      path([[28.4, 29], [34, 36.6], [39.6, 29]], DARK[11], 2);
      line(34, 37, 34, 60, DARK[3], 1);
    });
    layer(() => rect(31, 27 + nod, 7, 5 - nod, P(SKIN, T.soft, -0.14, 0.9), 0));
    layer(() => {
      ell(23.5, 20 + nod, 1.8, 2.5, flesh); ell(44.5, 20 + nod, 1.8, 2.5, flesh);
      ell(34, 19 + nod, 10, 11, flesh);
    });
    layer(() => {
      poly([[23, 20 + nod], [22, 11 + nod], [28, 6 + nod], [39, 6 + nod], [45, 11 + nod], [45, 20 + nod], [43, 15 + nod], [40, 12 + nod], [33, 14 + nod], [28, 13 + nod], [25, 16 + nod]],
        (lv, lx, ly, x, y) => hair(lv, lx, ly - nod, x, y));
    });
    const up = f % 16 < 8 ? 1 : 0;
    const happy = f % 24 >= 16;
    for (const ex of [30, 39]) {
      path([[ex - 2, 16.4 + nod - up], [ex, 15.4 + nod - up], [ex + 2, 16 + nod - up]], HAIR[4], 2);
      if (happy) path([[ex - 1.8, 20 + nod], [ex, 18.6 + nod], [ex + 1.8, 20 + nod]], INK, 2);
      else {
        ell(ex, 19 + nod, 1.4, 1.7, PAPER[14]);
        ell(ex, 19.2 + nod, 1, 1.4, HAIR[3]);
        ell(ex, 19.3 + nod, 0.6, 0.9, INK);
        ell(ex - 0.3, 18.4 + nod, 0.4, 0.4, WHITE);
        line(ex - 1.5, 17.3 + nod, ex + 1.5, 17.3 + nod, HAIR[1], 1);
      }
    }
    path([[34.4, 20.4 + nod], [34, 23 + nod], [35.2, 23.4 + nod]], SKIN[6], 1);
    ell(28, 23.4 + nod, 1.8, 1, C("f08a7c")); ell(41, 23.4 + nod, 1.8, 1, C("ea7c72"));
    if (up) {
      poly([[31, 25 + nod], [38, 25 + nod], [36.4, 28.2 + nod], [32.6, 28.2 + nod]], RED[2], 0);
      rect(32, 25 + nod, 5, 1, WHITE, 0);
      ell(34.5, 27.4 + nod, 1.6, 0.7, RED[10]);
    } else path([[31.4, 25.4 + nod], [33, 26.4 + nod], [36, 26.4 + nod], [37.6, 25.4 + nod]], RED[3], 2);
    const elbows = [[13, 50], [55, 50]];
    const shoulders = [[20, 37], [48, 37]];
    for (let k = 0; k < 2; k++) {
      layer(() => {
        seg(shoulders[k][0], shoulders[k][1], elbows[k][0], elbows[k][1], 4.5, 4, shirt);
        seg(elbows[k][0], elbows[k][1], h[k][0], h[k][1] + 4, 4, 3, shirt);
        line(shoulders[k][0], shoulders[k][1] - 2.6, elbows[k][0], elbows[k][1] - 2.4, DARK[10], 1);
      });
      layer(() => ell(h[k][0], h[k][1] + 4, 3, 1.8, P(PAPER, T.cloth, 0, 0.9)));
      hand(h[k][0], h[k][1], k ? -1 : 1, mod(f + k * 8, 24) < 14);
    }
    for (let k = 0; k < 2; k++) {
      for (let j = 2; j <= 9; j += 0.5) {
        const p = hands(f - j * 1.3)[k];
        const x = p[0] + (k ? 7 : -7), y = p[1] - 2;
        dot(x, y, j < 4 ? WHITE : j < 7 ? C("7ff0ff") : NAVY[10], j < 5 ? 3 : j < 7 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return sign_interpreter_hi;
},
function(){
const egg_cup_hi = (() => {
  // 半熟卵のエッグスタンド　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const cx = 29, cy = 29;
  const SHELL = R("8a5a44 b4845c d8ae7c eecc98 f8e2b8 fffaec");
  const steel = P(STEEL, T.metal, 0.08, 1.15);
  const blue = P(SKYB, T.grain, -0.08, 1.05);
  const rim = (x) => { const m = mod(x, 6); return 23 + (m < 3 ? m : 6 - m); };
  const shell = (lx, ly, x, y) => {
    const nx = (lx - cx) / 13, ny = (ly - cy) / 17, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    const n = Math.sqrt(1 - d);
    let v = (-0.45 * nx - 0.55 * ny + 0.72 * n) * 0.62 + 0.36;
    if (n < 0.5 && nx + ny > 0.6) v += 0.14;
    const h = hs(x, y);
    v += (nz(x * 3, y * 3) - 0.5) * 0.08 + (h > 0.95 ? -0.12 : 0) + DI[((y & 3) << 2) | (x & 3)];
    return SHELL[clamp((v * 16) | 0, 0, 15)];
  };
  const cup = bake(() => {
    layer(() => {
      poly([[13, 37], [45, 37], [44, 42], [40, 46.5], [35, 49.4], [23, 49.4], [18, 46.5], [14, 42]], (lv, lx, ly, x, y) => {
        const u = (lx - cx) / 16;
        let v = 0.66 - u * 0.34 - Math.max(0, u - 0.62) * 0.3 - (ly - 37) * 0.016 + (Math.abs(u + 0.5) < 0.09 ? 0.26 : 0);
        v += T.grain(x, y) * 0.5 + DI[((y & 3) << 2) | (x & 3)];
        return SKYB[clamp((v * 16) | 0, 0, 15)];
      });
      for (const [a, b] of [[18, 42], [27.6, 41.4], [36.6, 42], [22.6, 46], [33, 46.6], [41.2, 40]]) {
        ell(a, b, 1.5, 1.5, P(PAPER, null, 0.14, 0.8));
      }
      rect(13, 37, 32.4, 2.2, P(PAPER, T.soft, 0.1, 0.9));
    });
    layer(() => cyl(24, 49, 11, 6, blue));
    layer(() => {
      ell(cx, 57, 14, 4.5, blue);
      ell(cx, 56, 9, 2.4, P(SKYB, T.grain, 0.08, 0.8));
      for (const [a, b] of [[20, 57], [31, 59], [39, 57]]) ell(a, b, 1.2, 0.8, PAPER[14]);
    });
  });
  function draw(f) {
    const taps = [6, 13, 20];
    let hit = 0;
    for (const h of taps) if (f >= h) hit++;
    if (f >= 44) hit = 0;
    const off = ease(span(f, 24, 30)) - ease(span(f, 40, 46));
    const open = off > 0.02;
    layer(() => rect(16, 12, 26, 34, (lv, lx, ly, x, y) => (!open || ly > rim(lx)) ? shell(lx, ly, x, y) : 0, 0));
    if (open) {
      layer(() => {
        ell(cx, 25, 11.5, 4.5, P(PAPER, T.soft, 0.12, 0.8));
        ell(cx, 24, 7, 4.5, P(R("b04a08 e07010 f89818 ffbc28 ffd850 fff4a8"), T.grain, 0, 1.05));
        ell(cx - 2.6, 22, 1.9, 1.1, C("fff6c0"));
        ell(cx - 3, 21.7, 0.8, 0.6, WHITE);
      });
      if (off > 0.8 && f % 8 < 6) spark(14, 18, f % 8 < 3 ? 4 : 2.6, GOLD[11]);
      if (off > 0.8) {
        for (let k = 0; k < 3; k++) {
          for (let j = 0; j < 7; j += 0.5) {
            const y = 17 - j - mod(f, 4);
            dot(cx - 5 + k * 5 + Math.sin((j + f * 0.6) * 0.9 + k), y, j < 4 ? STEEL[11] : STEEL[13], j < 3 ? 3 : 2);
          }
        }
      }
    }
    const CR = SHELL[1];
    if (hit >= 1 && !open) path([[29, 13], [30, 16], [27, 18], [29, 20]], CR, 2);
    if (hit >= 2 && !open) {
      path([[30, 16], [34, 18], [33, 21], [37, 23]], CR, 2);
      path([[27, 18], [23, 19], [22, 22]], CR, 2);
    }
    if (hit >= 3 && !open) { for (let x = 18; x < 40; x += 1) line(x, rim(x), x + 1, rim(x + 1), CR, 2); }
    if (open) {
      layer(() => rect(16, 12, 26, 19, (lv, lx, ly, x, y) => {
        if (ly > rim(lx)) return 0;
        if (ly > rim(lx) - 0.8 && shell(lx, ly, x, y)) return PAPER[14];
        return shell(lx, ly, x, y);
      }, 0), { a: -off, ox: 20, oy: 24, tx: -off * 6, ty: -off * 2 });
    }
    put(cup);
    const rest = ease(span(f, 22, 26)) - ease(span(f, 42, 47));
    let lifted = -0.28;
    for (const h of taps) {
      if (f >= h - 1 && f <= h) lifted = 0;
      else if (f === h - 2 || f === h + 1) lifted = -0.14;
    }
    const a = lerp(lifted, -0.25, rest);
    layer(() => {
      seg(41, 13, 57, 29, 1.6, 2.4, steel);
      ell(57.5, 29.5, 3, 3, steel);
      ell(38, 11, 6, 4.2, steel);
      ell(38.4, 11.4, 4, 2.6, P(STEEL, T.metal, -0.12, 0.8));
      line(34, 9.4, 37, 8.2, WHITE, 2);
      line(43, 14, 55, 26, STEEL[14], 1);
    }, { a: -a, ox: 56, oy: 28 });
    if (taps.some((h) => f >= h && f < h + 3)) {
      for (const [ux, uy, x, y] of [[-1, -1, 25, 12], [-1, 0, 20, 17], [0, -1, 30, 9]]) {
        for (let k = 0; k < 8; k++) dot(x + ux * k * 0.5, y + uy * k * 0.5, k < 4 ? ORANGE[9] : ORANGE[12], 2);
      }
    }
  }
  function scene(f) {
    layer(() => draw(f), { ty: 3, ol: 0 });
    for (const q of post) q[1] += Math.round(3 * Z);
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return egg_cup_hi;
}
]);
