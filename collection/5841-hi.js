window.pixelBatch("5841-hi",[
function(){
const gravity_press_hi = (() => {
  // 押し潰す重力の柱　12fps・48コマ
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

  const slab = P(STEEL, (x, y) => T.stone(x, y), -0.2, 0.9);
  const rock = P(WOOD, T.stone, 0.04, 1);
  const dust = P(CREAM, T.stone, -0.04, 0.9);
  const VIO = R("24103e 4a2078 7434b4 a05ce0 cc94fc f0d8ff");
  const floor0 = bake(() => {
    layer(() => {
      ell(34, 52, 28, 11, P(DARK, T.stone, 0.02, 0.8));
      ell(34, 50, 28, 11, slab);
    });
    for (const [x1, y1] of [[9, 47], [13, 56], [57, 46], [53, 57]]) {
      const s = x1 < 34 ? 1 : -1, t = y1 < 50 ? 1 : -1;
      path([[x1, y1], [x1 + s * 2.4, y1 + t * 0.4], [x1 + s * 3.4, y1 + t * 1.8], [x1 + s * 5.6, y1 + t * 2]], DARK[5], 1);
    }
  });
  function scene(f) {
    const q = f % 24;
    const press = q < 8 ? ease(q / 8) : q < 16 ? 1 : 1 - ease((q - 16) / 8);
    put(floor0);
    const d = Math.round(press * 3);
    ell(34, 49 + d * 0.5, 20, 7 + d * 0.3, P(DARK, T.stone, -0.02, 0.6));
    ell(34, 50 + d, 18, 5.5, P(STEEL, T.stone, -0.28, 0.6));
    const oval = (cy, rx, ry, c, w) => {
      for (let a = 0; a < TAU; a += 0.025) {
        const x = 34 + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        line(x, y, x, y, typeof c === "function" ? c(a) : c, w);
      }
    };
    oval(49 + d * 0.5, 19.6, 6.8 + d * 0.3, (a) => Math.sin(a) > 0 ? VIO[11] : VIO[7], 2);
    const rr = 1 - (f % 12) / 12;
    oval(50 + d, 6 + rr * 12, 2 + rr * 4, VIO[9], 2);
    const stones = [[23, 49, 5], [36, 53, 6], [45, 47, 4.5], [32, 45, 3.5]];
    for (const [x, y, r] of stones) {
      const h = lerp(r * 0.95, 1.4, press);
      const w = lerp(r, r * 1.5, press);
      layer(() => {
        ell(x, y + d - h + 1, w, h, rock);
        ell(x - w * 0.4, y + d - h * 1.4 + 1, w * 0.22, h * 0.2, CREAM[11]);
        line(x + w * 0.1, y + d - h * 1.5 + 1, x + w * 0.45, y + d - h * 0.5 + 1, WOOD[3], 1);
      });
    }
    const streaks = [[13, 7, 16], [21, 13, 20], [29, 5, 18], [37, 10, 22], [45, 6, 19], [54, 12, 15]];
    streaks.forEach(([x, top, len], k) => {
      const y = Math.max(5, top + mod(f * 3 + k * 11, 24) - 3);
      const end = Math.min(y + len, 40);
      layer(() => {
        seg(x, y, x, end, 0.8, 1.4, (lv, lx, ly) => {
          const u = clamp((ly - y) / Math.max(1, end - y), 0, 1);
          return VIO[clamp(Math.round(4 + u * 8 + (lx < x ? 2 : -1)), 0, 15)];
        });
        poly([[x - 4, end - 2], [x + 5, end - 2], [x + 0.5, end + 4]], (lv, lx) => VIO[lx < x + 0.5 ? (lv > 0.8 ? 14 : 11) : (lv < 0.4 ? 5 : 8)]);
      });
      line(x, lerp(y, end, 0.45), x, end - 1, VIO[14], 1);
      if (y > 6.5) line(x, Math.max(4, y - 4), x, y - 1.6, VIO[7], 1);
    });
    if (q >= 5 && q < 20) {
      const p = (q - 5) / 15;
      for (const s of [-1, 1]) {
        const x = 34 + s * (17 + p * 9), y = 53 - p * 4;
        const r = Math.max(1.2, 4.2 * (1 - p * 0.7));
        layer(() => {
          ell(x, y, r, r * 0.8, dust);
          ell(x - s * 5, y + 3, r * 0.7, r * 0.6, dust);
          ell(x + s * r * 0.7, y + r * 0.2, r * 0.55, r * 0.5, dust);
        });
        dot(x + s * 3, y - 6, STEEL[8], 3); dot(x - s * 2, y - 8, STEEL[5]);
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
return gravity_press_hi;
},
function(){
const snow_roller_hi = (() => {
  // 風が巻いた雪まくり　12fps・48コマ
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

  const field = P(SNOW, (x, y) => (nz(x, y * 3) - 0.5) * 0.14 + (hs(x, y) > 0.965 ? 0.24 : 0), 0.04, 0.8);
  const clump = P(SNOW, (x, y) => (nz(x * 3, y * 3) - 0.5) * 0.24 + (hs(x, y) > 0.95 ? 0.2 : 0), -0.02, 1);
  const ground = bake(() => { layer(() => ell(34, 52, 29, 10, field)); });
  function scene(f) {
    const p = ease(span(f, 0, 40));
    const burst = span(f, 40, 47);
    put(ground);
    const x = lerp(43, 24, p), r = lerp(10, 17, p);
    const x0 = x + 3, x1 = 61;
    for (let k = 0; k < 4; k++) {
      for (let qx = x0; qx < x1; qx += 1 / Z) {
        const y = 49 + k * 2.6 + (qx - x0) * -0.08;
        const c = mod(qx + k * 2, 9) < 7 ? (k % 2 ? 5 : 7) : 10;
        line(qx, y, qx, y, SNOW[c], 1);
        line(qx, y + 0.45, qx, y + 0.45, SNOW[c + 3], 1);
        line(qx, y + 0.9, qx, y + 0.9, SNOW[15], 1);
      }
    }
    for (let qx = 8; qx < 61; qx += 11) line(qx, 57, qx + 2, 56.8, SNOW[5], 1);
    const roller = (cx, rr, turn) => {
      const cy = 54 - rr, depth = rr * 0.75;
      layer(() => {
        seg(cx, cy, cx + depth, cy - 3, rr, rr, (lv, lx, ly, px, py) => {
          const t = clamp((lx - cx) / depth, 0, 1);
          const a = Math.atan2(ly - cy + 3 * t, lx - cx - depth * t);
          const band = mod(a * 3 - turn, TAU) < 0.7;
          let v = 0.56 - (ly - cy) / rr * 0.34 + (band ? -0.2 : 0);
          v += (nz(px * 3, py * 3) - 0.5) * 0.2 + (hs(px, py) > 0.96 ? 0.22 : 0) + DI[((py & 3) << 2) | (px & 3)];
          return SNOW[clamp((v * 16) | 0, 0, 15)];
        });
      });
      layer(() => {
        ell(cx, cy, rr, rr, clump);
        ell(cx, cy, rr - 1.5, rr - 1.5, P(SNOW, (px, py) => (nz(px * 3, py * 3) - 0.5) * 0.18, 0.14, 0.8));
        for (let a = 0; a < TAU * 2.4; a += 0.03) {
          const sr = 1 + a / (TAU * 2.4) * (rr - 2.5);
          const qx = cx + Math.cos(a + turn) * sr, qy = cy + Math.sin(a + turn) * sr;
          line(qx, qy, qx, qy, SKYB[9], 2);
          line(qx + 0.8, qy + 0.3, qx + 0.8, qy + 0.3, SNOW[6], 1);
        }
        ell(cx, cy, 1.4, 1.4, SKYB[6]);
      });
    };
    if (f < 41) {
      roller(x, r, -p * TAU * 3);
    } else {
      layer(() => {
        for (let k = 0; k < 9; k++) {
          const a = -Math.PI + k * Math.PI / 8;
          const d = 6 + burst * 7;
          const s = 6.5 * (1 - burst * 0.8);
          layer(() => ell(24 + Math.cos(a) * d, 45 + Math.sin(a) * d * 0.8 + burst * 7, s, s * 0.85, clump));
        }
      });
      roller(lerp(50, 43, burst), lerp(4, 10, burst), burst * TAU);
    }
    for (let k = 0; k < 16; k++) {
      const u = mod(f + k * 7, 24) / 24;
      const qx = 11 + mod(k * 29, 50) - u * 5, qy = 10 + mod(k * 13, 30) + u * 16;
      dot(qx, qy, SKYB[11], 2);
      if (k % 3 === 0) { dot(qx + 0.9, qy, WHITE); dot(qx, qy + 0.9, SKYB[8]); }
    }
    for (let k = 0; k < 8; k++) {
      const u = mod(f + k * 3, 12) / 12;
      dot(x + r * 0.8 + u * 10, 51 - u * 9 + (k % 2) * 2, WHITE, 3);
      dot(x + r * 0.8 + u * 10, 52 - u * 9 + (k % 2) * 2, SKYB[9]);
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
return snow_roller_hi;
},
function(){
const wolverine_hi = (() => {
  // たくましいクズリ　12fps・48コマ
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

  const FUR = R("120808 24120e 3e2016 5c321e 7e4a28 a86c3a");
  const TAN = R("5a3418 8a5628 b47e3e d8a860 eccc8c fbeac0");
  const fur = P(FUR, T.fur, 0.06, 0.9);
  const dark = P(FUR, T.fur, -0.16, 0.7);
  const mid = P(FUR, T.fur, 0.2, 0.85);
  const tan = P(TAN, T.fur, 0.02, 0.85);
  const snow = P(SNOW, (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.18 + (hs(x, y) > 0.95 ? 0.2 : 0), 0.06, 0.9);
  const tuft = (x, y, dx, dy, c) => line(x, y, x + dx, y + dy, c, 1);
  const bank = bake(() => { layer(() => ell(33, 55, 28, 6, snow)); });
  const trunk = bake(() => {
    layer(() => {
      ell(28, 36, 18, 13, fur);
      ell(37, 34, 12, 13, fur);
      for (let x = 11; x < 40; x += 1.6) {
        const top = 36 - Math.sqrt(Math.max(0, 1 - Math.pow((x - 28) / 18, 2))) * 13;
        tuft(x, top + 0.8, -1.2, -1.8 - hs(x * 7, 3), FUR[9]);
      }
      // 体側の淡い帯
      seg(39, 30, 27, 39, 2, 3, tan);
      seg(27, 39, 13, 34, 3, 1.8, tan);
      for (let x = 14; x < 37; x += 1.3) {
        const y = 41.4 - Math.abs(x - 27) * 0.34;
        tuft(x, y, -0.9, 1.6 + hs(x * 9, 5), TAN[x < 26 ? 6 : 9]);
        tuft(x + 0.5, y - 5, -1.2, 0.6, FUR[9]);
      }
    });
  });
  function scene(f) {
    const digging = f < 24;
    const dig = digging ? Math.sin(f / 8 * TAU) : 0;
    const snarl = ease(span(f, 25, 30)) - ease(span(f, 42, 47));
    const hy = digging ? 3 + Math.abs(dig) : 3 - snarl * 9;
    const hx = 47;
    put(bank);
    const tw = Math.sin(f / N * TAU * 2) * 1.5;
    layer(() => {
      seg(18, 34, 9, 27 + tw, 6, 5, fur);
      for (const [a, b] of [[6, 24], [5, 29], [10, 22]]) seg(10, 28 + tw, a + 1, b + tw, 2.5, 0.6, fur);
      for (let k = 0; k < 7; k++) tuft(16 - k * 1.4, 30 - k * 0.5 + tw * k / 7, -2.4, -1.2, FUR[10]);
    });
    layer(() => { seg(21, 40, 19, 50, 4.5, 3.8, dark); seg(38, 40, 40, 50, 4.5, 3.8, dark); });
    put(trunk);
    const paw = (x, y) => {
      layer(() => {
        ell(x + 1, y, 6, 3.8, fur);
        for (let k = 0; k < 3; k++) {
          line(x + 3 + k * 1.8, y + 1.4, x + 4.6 + k * 1.8, y + 2.6, CREAM[14], 2);
          line(x + 4.6 + k * 1.8, y + 2.6, x + 4.8 + k * 1.8, y + 3.4, STEEL[9], 1);
        }
        line(x - 3, y - 2, x + 1, y - 2.8, FUR[11], 1);
      });
    };
    layer(() => seg(17, 40, 16, 49, 5.5, 4.2, fur));
    paw(15, 51);
    const fx = 43 + (digging ? dig * 5 : 0);
    const fy = 51 - (digging ? Math.max(0, Math.cos(f / 8 * TAU)) * 5 : 0);
    layer(() => seg(36, 39, fx, fy - 3, 5.5, 4.2, fur));
    paw(fx, fy);
    layer(() => {
      for (const [x, y] of [[hx - 8, 23 + hy], [hx + 3, 22 + hy]]) {
        ell(x, y, 3.5, 4, fur);
        ell(x, y + 0.3, 1.8, 2.3, P(TAN, T.fur, -0.14, 0.7));
      }
    });
    const jaw = snarl * 4;
    if (jaw > 0.4) {
      layer(() => {
        poly([[hx + 1, 33 + hy], [hx + 13, 33 + hy + jaw * 0.5], [hx + 10, 36 + hy + jaw], [hx + 1, 37 + hy]], dark);
        poly([[hx + 3, 33 + hy], [hx + 12, 33 + hy + jaw * 0.5], [hx + 9, 33 + hy + jaw]], RED[2], 0);
        ell(hx + 6, 32.6 + hy + jaw * 0.8, 2, 0.8, C("e8708c"));
        poly([[hx + 9, 33 + hy + jaw * 0.3], [hx + 11, 33 + hy + jaw * 0.4], [hx + 9.8, 35.6 + hy + jaw * 0.4]], PAPER[14], 0);
      });
    }
    layer(() => {
      ell(hx - 2, 30 + hy, 10, 9, fur);
      ell(hx - 4, 27 + hy, 6, 4, P(TAN, T.fur, -0.08, 0.8));
      seg(hx + 2, 31 + hy, hx + 10, 31 + hy, 3.8, 2.8, P(TAN, T.fur, 0.08, 0.9));
      for (let k = 0; k < 7; k++) tuft(hx - 9 + k * 0.5, 30 + hy + k * 1.1, -2, 0.9, FUR[9]);
      for (let k = 0; k < 5; k++) tuft(hx - 8 + k * 2, 24.6 + hy - (k % 2) * 0.6, 1.4, -0.6, TAN[10]);
    });
    const ex = hx - 1, ey = 28 + hy;
    ell(ex, ey + 1, 3.5, 2.5, FUR[3]);
    ell(ex + 0.6, ey + 1, 1.4, 1.5, INK);
    ell(ex + 0.2, ey + 0.4, 0.5, 0.5, WHITE);
    line(ex - 2, ey - 2 - snarl, ex + 3, ey - 1 + snarl * 0.5, INK, 2);
    layer(() => {
      ell(hx + 11, 30 + hy, 2.4, 2.1, P(DARK, T.stone, 0, 1));
      ell(hx + 10.3, 29.2 + hy, 0.8, 0.6, STEEL[11]);
    });
    path([[hx + 11, 32 + hy], [hx + 9, 33.6 + hy], [hx + 3, 33.4 + hy]], FUR[1], 1);
    for (const k of [0, 1, 2]) dot(hx + 5 + k * 1.2, 31.6 + hy + k * 0.3, FUR[4], 1);
    if (jaw > 0.4) {
      poly([[hx + 5.4, 33 + hy], [hx + 7.2, 33 + hy], [hx + 6.3, 35.6 + hy]], WHITE, 0);
      line(hx + 8.6, 33.4 + hy, hx + 8.6, 34.2 + hy, WHITE, 2);
    }
    if (digging) {
      for (let k = 0; k < 14; k++) {
        const u = mod(f + k * 3, 8) / 8;
        const x = 46 - u * 6 + (k % 5) * 3, y = 53 - Math.sin(u * Math.PI) * (6 + (k % 4) * 2);
        dot(x, y, WHITE, k % 2 ? 3 : 2); dot(x, y + 1, SKYB[11]);
        if (k % 3 === 0) { dot(x + 1, y, SKYB[10]); dot(x + 1, y + 1, SKYB[7]); }
      }
    } else if (snarl > 0.6) {
      const r = f % 6;
      for (let k = 0; k < 3; k++) {
        const x = 58 + Math.min(3, r), y = 26 + k * 4 + hy - (k === 0 ? r : 0) + (k === 2 ? r : 0);
        line(x, y, x + 2, y, RED[10], 2);
      }
    }
    layer(() => { ell(50, 57, 9, 2.5, snow); ell(16, 57, 9, 2.5, snow); }, { ol: 0 });
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return wolverine_hi;
},
function(){
const fish_gills_hi = (() => {
  // 赤いえらのえら呼吸　12fps・48コマ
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

  const BLUE = R("10163c 1c2e6c 2c4ca0 4478cc 74acec bce0fc");
  const SIL = R("3c4a74 66789c 93a6c4 bccce0 dee8f4 fbfdff");
  const inBody = (lx, ly) => {
    const nx = (lx - 29) / (lx < 29 ? 24 : 25), ny = (ly - 36) / (lx < 29 ? 19 : 19 - Math.max(0, lx - 38) * 0.6);
    return nx * nx + ny * ny > 1 ? null : [nx, ny];
  };
  const trunk = bake(() => {
    layer(() => rect(5, 17, 49, 37, (lv, lx, ly, x, y) => {
      const n = inBody(lx, ly);
      if (!n) return 0;
      const nx = n[0], ny = n[1];
      const h = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      // 前半は頭、後半はうろこ
      let sc = 0;
      if (lx > 33) {
        const row = Math.floor(ly / 2.6), u = mod(lx + (row & 1) * 1.6, 3.2) / 3.2, v = mod(ly, 2.6) / 2.6;
        const e = Math.hypot(u - 0.25, v - 0.5);
        sc = e > 0.58 ? -0.16 : e < 0.3 ? 0.12 : 0;
      }
      let v = -0.2 * nx - 0.3 * ny + 0.3 * h + 0.42 + sc + T.grain(x, y) * 0.5 + DI[((y & 3) << 2) | (x & 3)];
      const i = clamp((v * 16) | 0, 0, 15);
      if (ny < -0.3 + (nz(x * 2, y * 2) - 0.5) * 0.2) return BLUE[i];
      if (ny < -0.08) return BLUE[clamp(i + 3, 0, 15)];
      return SIL[clamp(i + 1, 0, 15)];
    }, 0));
  });
  const fin = (pts, ox, oy) => {
    poly(pts, (lv, lx, ly, x, y) => {
      const a = Math.atan2(ly - oy, lx - ox);
      const ray = mod(a * 13, 1) < 0.3;
      return BLUE[clamp((((lv - 0.1) * 0.9 + (ray ? -0.18 : 0.08) + DI[((y & 3) << 2) | (x & 3)]) * 16) | 0, 2, 15)];
    });
  };
  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f / 24 * TAU);
    const wag = Math.sin(f / 24 * TAU) * 2;
    layer(() => fin([[47, 34], [59, 19 + wag], [55, 34 + wag], [59, 50 + wag], [47, 40]], 46, 37));
    layer(() => fin([[18, 21], [27, 9], [33, 13], [38, 12], [44, 24]], 30, 26));
    layer(() => fin([[30, 49], [40, 61], [46, 49]], 35, 46));
    put(trunk);
    const gap = open * 9;
    rect(27, 22, 22, 30, (lv, lx, ly, x, y) => {
      const front = 30 + Math.pow((ly - 36) / 13, 2) * -7 + 6;
      const back = front + 2 + gap * Math.max(0, 1 - Math.pow((ly - 37) / 14, 2));
      if (ly < 23 || ly > 50 || lx < front - 1 || lx > back || !inBody(lx, ly)) return 0;
      if (lx < front + 0.8) return RED[1];
      const k = mod(ly + (lx - front) * 0.35, 2.4);
      if (k < 0.7) return RED[2];
      return RED[k < 1.4 ? 11 : 8];
    }, 0);
    layer(() => {
      const flare = open * 9;
      rect(12, 21, 38, 32, (lv, lx, ly, x, y) => {
        const q = Math.pow((ly - 36) / 13, 2) * 7;
        const k = Math.max(0, 1 - Math.pow((ly - 37) / 14, 2));
        const back = 36 - q + flare * k + 1;
        const front = 24 - Math.pow((ly - 36) / 14, 2) * 4;
        const lim = gap < 2 ? back : 35 - q + flare * k * 0.3;
        if (ly < 23 || ly > 50 || lx < front || lx > lim) return 0;
        if (lx > lim - 0.8) return SKYB[14];
        if (lx > lim - 2.2) return SIL[5];
        const ridge = mod(Math.hypot(lx - 20, ly - 36), 4) < 0.6 ? -0.09 : 0;
        const v = 0.78 - (ly - 23) * 0.012 - (lx - front) * 0.008 + ridge + T.grain(x, y) * 0.6 + DI[((y & 3) << 2) | (x & 3)];
        const i = clamp((v * 16) | 0, 0, 15);
        return ly < 31 ? BLUE[clamp(i - 2, 0, 15)] : ly < 34 ? BLUE[clamp(i + 1, 0, 15)] : SIL[i];
      }, 0);
      path([[27, 31], [31, 37], [28, 44]], SIL[4], 1);
    });
    layer(() => fin([[34, 43], [46 + wag, 45], [44 + wag, 50], [36, 49]], 32, 44));
    layer(() => {
      ell(17, 30, 6.5, 6.5, P(BRASS, T.stone, 0.08, 1));
      ell(17, 30, 4.2, 4.2, INK);
      ell(17.4, 30.6, 2.6, 2.6, NAVY[2]);
      ell(15.6, 28.4, 1.4, 1.4, WHITE);
      ell(19, 32, 0.7, 0.7, SKYB[13]);
    });
    const m = open * 3;
    poly([[5, 37], [13, 39], [5, 41 + m]], m > 0.5 ? RED[2] : BLUE[5], 0);
    line(5, 37, 13, 39, BLUE[2], 2); line(13, 39, 6, 40 + m, BLUE[3], 2);
    path([[11, 25], [15, 22], [21, 21]], SKYB[13], 1);
    line(22, 21.6, 25, 20.4, WHITE, 2);
    for (let k = 0; k < 6; k++) {
      const u = mod(f + k * 8, 48) / 48;
      const x = 40 + u * 18, y = 28 - u * 16 + (k % 3) * 3 + Math.sin(u * TAU * 2 + k) * 2 - (k % 2) * 6;
      const r = 1 + (k % 3) * 0.8;
      for (let a = 0; a < TAU; a += 0.5 / r) dot(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.sin(a) > 0 ? NAVY[9] : NAVY[12], 1);
      dot(x - r * 0.5, y - r * 0.5, WHITE);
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
return fish_gills_hi;
},
function(){
const pillow_fight_hi = (() => {
  // わいわい枕投げ　12fps・48コマ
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

  const PIL = R("6c74a0 98a2c4 c0c9e0 dde3f2 f2f5fc ffffff");
  function pillow(cx, cy, squash, angle, tint) {
    layer(() => {
      const w = 10 - squash * 3, h = 10 + squash * 2.5;
      const pts = [[cx - w, cy - h], [cx - w * 0.4, cy - h + 2.5], [cx + w * 0.4, cy - h + 2.5], [cx + w, cy - h],
        [cx + w - 2.5, cy - h * 0.35], [cx + w - 2.5, cy + h * 0.35], [cx + w, cy + h], [cx + w * 0.4, cy + h - 2.5],
        [cx - w * 0.4, cy + h - 2.5], [cx - w, cy + h], [cx - w + 2.5, cy + h * 0.35], [cx - w + 2.5, cy - h * 0.35]];
      poly(pts, (lv, lx, ly, x, y) => {
        const nx = (lx - cx) / w, ny = (ly - cy) / h;
        const puff = Math.max(0, 1 - nx * nx * 1.1 - ny * ny * 1.1);
        let v = 0.66 - nx * 0.16 - ny * 0.3 + puff * 0.2 + (lv - 0.6) * 0.5;
        const crease = Math.abs(Math.abs(nx) - Math.abs(ny));
        if (crease < 0.09 && puff < 0.55) v -= 0.14;
        v += (((x + y) & 3) === 0 ? -0.045 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.08 + DI[((y & 3) << 2) | (x & 3)];
        return PIL[clamp((v * 16) | 0, 0, 15)];
      });
      ell(cx - w * 0.25, cy - h * 0.25, w * 0.3, h * 0.2, P(PIL, T.soft, 0.3, 0.5));
      path([[cx - w + 4, cy + 3], [cx - 2, cy + 5], [cx + 3, cy + 4]], tint, 2);
      path([[cx - w + 4, cy + 4.2], [cx - 2, cy + 6.2], [cx + 3, cy + 5.2]], PIL[3], 1);
      path([[cx + w - 5, cy - 4], [cx + w - 6, cy + 1]], PIL[5], 1);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        ell(cx + a * (w - 1.2), cy + b * (h - 1.2), 0.9, 0.9, tint);
        line(cx + a * (w - 2), cy + b * (h - 2), cx + a * (w - 4), cy + b * (h - 4), PIL[4], 1);
      }
    }, { a: angle, ox: cx, oy: cy });
  }
  function feather(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    layer(() => {
      seg(x - c * 3, y - s * 3, x + c * 3.2, y + s * 3.2, 1.5, 0.4, P(PIL, null, 0.18, 0.8));
      line(x - c * 4.4, y - s * 4.4, x + c * 1.8, y + s * 1.8, PIL[3], 1);
      for (const k of [-1.2, 0.6]) line(x + c * k, y + s * k, x + c * (k + 1.3) - s * 1.1, y + s * (k + 1.3) + c * 1.1, PIL[7], 1);
    });
  }
  function scene(f) {
    const inward = f < 14 ? span(f, 0, 14) : f < 19 ? 1 : 1 - ease(span(f, 19, 40));
    const k = f < 14 ? inward * inward : inward;
    const squash = f >= 14 && f < 19 ? (f < 17 ? 1 : 0.5) : 0;
    const hop = f < 14 ? Math.sin(inward * Math.PI) * 6 : f >= 19 ? Math.sin(span(f, 19, 40) * Math.PI) * 4 : 0;
    const gap = lerp(17, 11, k) - squash;
    const spin = f < 14 ? inward * 0.5 : f < 19 ? 0.15 : inward * 0.5;
    pillow(34 - gap, 34 - hop, squash, spin - 0.2, SKYB[8]);
    pillow(34 + gap, 35 - hop, squash, 0.2 - spin, C("f07c94"));
    if (f >= 14 && f < 20) {
      const r = 6 + (f - 14) * 2.5;
      for (let j = 0; j < 8; j++) {
        const a = j * TAU / 8 + 0.4;
        for (let q = 0; q < 4; q += 0.4) dot(34 + Math.cos(a) * (r + q), 34 + Math.sin(a) * (r + q), q < 2 ? GOLD[12] : GOLD[8], q < 2.4 ? 3 : 2);
      }
    }
    const t = mod(f - 15, N);
    if (t < 34) {
      for (let j = 0; j < 9; j++) {
        const ang = -Math.PI / 2 + (j - 4) * 0.55;
        const u = Math.min(1, t / 9);
        const reach = 1 - (1 - u) * (1 - u);
        const x = 34 + Math.cos(ang) * reach * (20 + (j % 3) * 4) + Math.sin(t * 0.35 + j) * 3 * u;
        const y = 32 + Math.sin(ang) * reach * (19 + (j % 2) * 4) + Math.max(0, t - 8) * (0.6 + (j % 3) * 0.15);
        if (y < 59) feather(clamp(x, 11, 57), Math.max(9, y), t * 0.3 * (j % 2 ? 1 : -1) + j);
      }
    } else {
      feather(20 + (t - 34) * 0.4, 52 + (t - 34) * 0.4, t * 0.2);
      feather(47 - (t - 34) * 0.3, 54 + (t - 34) * 0.3, -t * 0.2 + 2);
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
return pillow_fight_hi;
},
function(){
const car_bed_hi = (() => {
  // 車の形の子ども寝台　12fps・48コマ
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

  const paint = P(RED, T.grain, 0.02, 1);
  const tyre = P(DARK, T.stone, -0.04, 0.9);
  const chrome = P(STEEL, T.metal, 0.08, 1.15);
  const shell = bake(() => {
    layer(() => { rect(9, 22, 4, 16, P(RED, T.grain, -0.14, 1)); rect(17, 22, 3, 14, P(RED, T.grain, -0.26, 1)); });
    layer(() => {
      poly([[5, 16], [20, 16], [23, 23], [8, 23]], paint);
      rect(10, 19, 8, 2, CREAM[13]);
      line(6, 16.6, 19.6, 16.6, RED[14], 1);
    });
    layer(() => {
      ell(18, 31, 9, 5.5, P(SNOW, T.cloth, 0.06, 0.9));
      path([[13, 30], [16, 32], [21, 32.6]], SNOW[5], 1);
      line(12.6, 29.4, 16, 27.4, WHITE, 2);
    });
    layer(() => {
      poly([[22, 30], [28, 27], [44, 29], [50, 33], [51, 40], [21, 40]], (lv, lx, ly, x, y) => {
        const fold = Math.sin(lx * 0.5 + ly * 0.22) * 0.1;
        let v = 0.82 - (ly - 27) * 0.036 + fold + (lv - 0.6) * 0.3;
        v += (((x + y) % 5 === 0) || ((x - y + 160) % 5 === 0) ? -0.07 : 0) + DI[((y & 3) << 2) | (x & 3)];
        return NAVY[clamp((v * 16) | 0, 0, 15)];
      });
      for (let x = 34; x < 50; x += 7) {
        const y = 34.6;
        line(x, y - 1.4, x, y + 1.4, SKYB[13], 1); line(x - 1.4, y, x + 1.4, y, SKYB[13], 1);
        line(x, y, x, y, WHITE, 2);
      }
      poly([[22, 30], [28, 27], [30, 39], [23, 39]], P(PAPER, T.cloth, 0.06, 0.9));
      line(29, 29, 31, 39, PAPER[5], 1);
    });
    layer(() => {
      poly([[5, 34], [15, 36], [23, 38], [46, 38], [52, 31], [58, 33], [63, 41], [63, 50], [60, 53], [6, 53], [5, 50]], (lv, lx, ly, x, y) => {
        let v = ly < 39 ? 0.8 : ly < 42 ? 0.7 : ly < 49 ? 0.56 - (ly - 42) * 0.012 : 0.34;
        v += -(lx - 34) * 0.003 + (lv - 0.6) * 0.5 + T.grain(x, y) * 0.6 + DI[((y & 3) << 2) | (x & 3)];
        return RED[clamp((v * 16) | 0, 0, 15)];
      });
      line(8, 40, 45, 40, RED[13], 2);
      line(53, 32.6, 57.4, 34, C("ffd8d0"), 2);
      rect(6, 46, 56, 2, P(PAPER, T.grain, 0.1, 0.7), 0);
      path([[46, 39], [47, 45.6]], RED[3], 1);
    });
    layer(() => {
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.4 : 5.2;
        pts.push([34 + Math.cos(a) * r, 44 + Math.sin(a) * r]);
      }
      poly(pts, P(GOLD, T.metal, 0.06, 1));
      ell(33.2, 42.8, 0.8, 0.8, C("fffbe0"));
    });
    for (const wx of [17, 49]) {
      layer(() => {
        ell(wx, 52, 9, 9, tyre);
        for (let k = 0; k < 16; k++) {
          const a = k * TAU / 16;
          line(wx + Math.cos(a) * 7.2, 52 + Math.sin(a) * 7.2, wx + Math.cos(a) * 8.4, 52 + Math.sin(a) * 8.4, DARK[2], 2);
        }
        ell(wx, 52, 5.8, 5.8, chrome);
        ell(wx, 52, 4.4, 4.4, P(STEEL, T.metal, -0.1, 0.8));
      });
    }
  });
  function scene(f) {
    const t = f / N;
    put(shell);
    for (const wx of [17, 49]) {
      layer(() => {
        for (let k = 0; k < 4; k++) {
          const a = t * TAU + k * TAU / 4;
          seg(wx, 52, wx + Math.cos(a) * 5, 52 + Math.sin(a) * 5, 0.85, 0.85, k ? chrome : P(RED, null, 0.1, 1));
        }
        ell(wx, 52, 2, 2, P(BRASS, T.metal, 0.08, 1.1));
      });
    }
    const on = f % 12 < 6;
    layer(() => {
      ell(60, 41, 3.6, 3.6, P(GOLD, null, on ? 0.34 : -0.08, on ? 0.6 : 0.9));
      ell(59, 39.8, on ? 1.5 : 0.8, on ? 1.3 : 0.7, on ? WHITE : GOLD[11]);
    });
    layer(() => {
      ell(8, 43, 2.6, 3, P(on ? RED : ORANGE, null, on ? -0.14 : 0.26, 0.8));
      ell(7.3, 42, 0.8, 0.8, on ? RED[10] : C("fff0c0"));
    });
    if (on) {
      for (const [a, b, c, d] of [[62.2, 36.6, 63.8, 34.6], [63.8, 41, 64.2, 41], [62.6, 45.4, 64, 47]]) line(a, b, c, d, GOLD[10], 2);
      spark(59, 40, 3, GOLD[13]);
    } else {
      for (const [a, b, c, d] of [[5.8, 39.4, 4.4, 37.8], [5.6, 47, 4.4, 48.4]]) line(a, b, c, d, RED[9], 2);
    }
    for (let k = 0; k < 3; k++) {
      const u = mod(f + k * 16, 48);
      if (u < 24) spark(30 + k * 11, 20 - k * 4 - u / 8, u < 6 || u > 17 ? 1.4 : 3, GOLD[11]);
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
return car_bed_hi;
},
function(){
const caramel_macchiato_hi = (() => {
  // 層のキャラメルマキアート　12fps・48コマ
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

  const side = (y) => 17 - (y - 19) * 0.09;
  const COFFEE = R("2a100c 4a2010 6e3618 935224 b87838 dca05c");
  const MILK = R("a8825c d0ac84 ead2ac f8ead0 fff6e8 ffffff");
  const ESP = R("6a3a18 986028 c08c48 dcb06c eed098 faeac4");
  const SYR = R("5a2404 8c4408 c06c10 e8981c ffc438 ffea90");
  const foam = P(CREAM, (x, y) => (nz(x * 5, y * 5) - 0.5) * 0.16 + (hs(x, y) > 0.93 ? -0.14 : hs(x, y) < 0.05 ? 0.16 : 0), 0.14, 0.75);
  const base2 = bake(() => {
    layer(() => {
      poly([[17.5, 55], [51, 55], [49, 61], [20, 61]], (lv, lx, ly, x, y) => {
        const u = (lx - 34) / 16;
        const v = 0.7 - u * 0.24 + (Math.abs(u + 0.55) < 0.08 ? 0.3 : 0) + (ly < 56.4 ? 0.18 : 0) + DI[((y & 3) << 2) | (x & 3)];
        return SKYB[clamp((v * 16) | 0, 6, 15)];
      });
      for (const x of [25, 34, 43]) line(x, 57, x - 0.4, 60, SKYB[8], 1);
    });
  });
  function draw(f) {
    const t = f / N;
    layer(() => rect(14, 19, 40, 38, (lv, lx, ly, x, y) => {
      const u = (lx - 34) / side(ly);
      if (u < -1 || u > 1) return 0;
      const wave = Math.sin(lx * 0.3 + t * TAU) * 1.6;
      const sw = (nz(x * 1.6 + Math.sin(ly * 0.4 + t * TAU) * 5, y * 3) - 0.5);
      let v = 0.66 - u * 0.2 - Math.max(0, Math.abs(u) - 0.74) * 0.8 + sw * 0.26 + DI[((y & 3) << 2) | (x & 3)];
      const i = clamp((v * 16) | 0, 0, 15);
      const l = ly + sw * 2.4;
      if (l < 23 + wave * 0.4) return CREAM[clamp(i + 2, 0, 15)];
      if (l < 29 + wave) return ESP[clamp(i - 3, 0, 15)];
      if (l < 39 + wave) return COFFEE[i];
      if (l < 43 - wave * 0.6) return ESP[i];
      return MILK[clamp(i + 1, 0, 15)];
    }, 0));
    put(base2);
    for (const s of [-1, 1]) line(34 + s * side(21), 21, 34 + s * side(55), 55, s < 0 ? SKYB[13] : STEEL[10], 2);
    line(34 - side(23) + 2.8, 24, 34 - side(48) + 2.8, 48, WHITE, 2);
    line(34 - side(23) + 4.4, 24, 34 - side(36) + 4.4, 36, CREAM[15], 1);
    line(34 + side(28) - 2.6, 28, 34 + side(44) - 2.6, 44, CREAM[12], 1);
    for (const [x, ph, len] of [[23, 0, 9], [31, 20, 13], [39, 34, 8], [45, 10, 11]]) {
      const u = mod(f + ph, 48) / 48;
      const y = 23 + u * 24;
      for (let j = 0; j < len; j += 0.4) {
        const qy = y - j;
        if (qy < 22) break;
        const qx = x + Math.sin(qy * 0.35);
        line(qx, qy, qx, qy, SYR[j < 3 ? 11 : 8], j < 4 ? 3 : 2);
      }
      const dx = x + Math.sin(y * 0.35);
      ell(dx, y, 1.6, 1.7, P(SYR, null, 0.1, 1));
      ell(dx - 0.5, y - 0.6, 0.45, 0.45, C("fffbe0"));
    }
    layer(() => {
      ell(34, 19, 17, 8, foam);
      for (const [x, y, rx, ry] of [[22, 18, 5, 3], [46, 18.4, 5, 3], [30, 14, 6, 3], [40, 14.6, 5, 3]]) ell(x, y, rx, ry, foam);
      for (const [x, y, r] of [[20, 21, 0.9], [27, 23.4, 1.1], [33, 24.6, 0.7], [42, 23.2, 1], [48, 20.6, 0.8]]) {
        ell(x, y, r, r, CREAM[8]); ell(x - 0.2, y - 0.3, r * 0.65, r * 0.65, CREAM[14]);
      }
      rect(18, 12, 33, 13, (lv, lx, ly) => {
        const q = Math.pow((lx - 34) / 14.5, 2) + Math.pow((ly - 18) / 5.8, 2);
        if (q > 1) return 0;
        const a = mod(lx + ly * 2, 9), b = mod(lx - ly * 2, 9);
        const h = Math.min(a, b);
        if (h > 1.3) return 0;
        return SYR[h < 0.6 ? (ly < 17 ? 12 : 10) : 6];
      }, 0);
    });
    if (f < 32) {
      const sx = 34 + Math.sin(f / 16 * TAU) * 9;
      layer(() => {
        for (let y = 6; y <= 16; y += 0.4) {
          const x = lerp(36, sx, (y - 6) / 10) + Math.sin(y * 0.9 - f) * 0.8;
          line(x, y, x + 0.9, y, SYR[9], 2);
          line(x, y, x, y, SYR[13], 1);
        }
        ell(sx, 17, 2.5, 1.5, P(SYR, null, 0.14, 0.9));
      });
      layer(() => {
        ell(38, 6, 3.5, 2.8, P(STEEL, T.metal, 0.06, 1.1));
        ell(37.6, 6.4, 2.4, 1.7, SYR[9]);
        seg(40, 5, 49, 4, 2.2, 2.6, P(STEEL, T.metal, 0.06, 1.15));
        line(41, 3.6, 48, 2.6, WHITE, 1);
      });
    }
    for (let k = 0; k < 6; k++) {
      const u = mod(f + k * 8, 48) / 48;
      const x = 24 + k * 4 + Math.sin(u * TAU * 2), y = 53 - u * 8;
      dot(x, y, u < 0.5 ? WHITE : MILK[9], 2);
    }
    if (f % 24 < 8) spark(21, 27, f % 24 < 4 ? 2.6 : 4, SKYB[11]);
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
return caramel_macchiato_hi;
},
function(){
const tumbling_doll_hi = (() => {
  // 段返りのからくり人形　12fps・48コマ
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

  const cx = 27, cy = 29;
  const HAIR = R("08040c 140c1c 261a30 3e3048 5e4c66 8c789c");
  const hair = P(HAIR, (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.3, 0.06, 1);
  const face = P(CREAM, T.soft, 0.24, 0.7);
  const kimono = (x0, y0, k) => (lv, lx, ly, x, y) => {
    let v = 0.62 + (lv - 0.6) * 0.9 - (lx - x0) * 0.012 + (k || 0) + T.cloth(x, y) + DI[((y & 3) << 2) | (x & 3)];
    // 小花の散らし模様
    const u = mod(lx - x0 + Math.floor((ly - y0) / 5) * 3, 6), w = mod(ly - y0, 5);
    const d = Math.abs(u - 3) + Math.abs(w - 2.5);
    if (d < 1.3) return d < 0.5 ? GOLD[13] : ORANGE[clamp((v * 16 + 2) | 0, 0, 15)];
    return RED[clamp((v * 16) | 0, 0, 15)];
  };
  function scene(f) {
    const q = f % 24;
    const p = ease(span(q, 4, 18));
    const ox = p * 16, oy = p * 9;
    layer(() => {
      for (let k = -1; k <= 4; k++) {
        const x0 = 14 + 16 * k - ox, y0 = 44 + 9 * k - oy;
        const l = Math.max(6, x0), r = Math.min(62, x0 + 16);
        if (r - l < 0.6 || y0 > 61) continue;
        rect(l, y0, r - l, 62 - y0, (lv, lx, ly, x, y) => {
          const u = lx - x0, v = ly - y0;
          let s;
          if (v < 3) s = 0.8 - (v < 0.6 ? -0.14 : 0) + T.wood(x, Math.round(v * Z));
          else if (v < 3.8) s = 0.16;
          else if (u > 13) s = 0.3 + T.woodv(Math.round(u * Z), y) * 0.7;
          else s = 0.5 + T.woodv(Math.round(u * Z), y) - v * 0.006;
          s += DI[((y & 3) << 2) | (x & 3)];
          return WOOD[clamp((s * 16) | 0, 0, 15)];
        }, 0);
        if (x0 + 1 >= 6 && x0 + 1 <= 60 && y0 < 59) ell(x0 + 1.6, y0 + 1.5, 0.9, 0.8, BRASS[13]);
      }
    });
    const air = p > 0 && p < 1;
    const hop = Math.sin(p * Math.PI) * 9;
    const squat = !air && (q < 4 || (q >= 18 && q < 21)) ? 2 : 0;
    const flutter = air ? Math.sin(p * Math.PI) * 6 : Math.sin(f / 6 * Math.PI) * 1.2;
    layer(() => {
      const d = squat;
      layer(() => {
        for (const s of [-1, 1]) {
          poly([[cx + s * 4, cy - 2 + d], [cx + s * 13, cy + 1 + d - flutter], [cx + s * 15, cy + 10 + d - flutter], [cx + s * 7, cy + 8 + d]], kimono(cx + s * 9, cy, s < 0 ? 0.08 : -0.08));
          path([[cx + s * 14.8, cy + 9 + d - flutter], [cx + s * 7.2, cy + 7.2 + d]], GOLD[11], 2);
          ell(cx + s * 13.6, cy + 10.6 + d - flutter, 1.5, 1.4, face);
        }
      });
      layer(() => {
        poly([[cx - 5, cy - 2 + d], [cx + 6, cy - 2 + d], [cx + 9, cy + 12], [cx - 8, cy + 12]], kimono(cx, cy, 0.04));
        rect(cx - 6, cy + 4 + d, 14, 3.2, P(GREEN, T.cloth, 0.1, 1));
        line(cx - 5.6, cy + 4.6 + d, cx + 7.6, cy + 4.6 + d, GOLD[12], 1);
        ell(cx + 1, cy + 5.8 + d, 1.3, 1.1, GOLD[11]);
        path([[cx - 3.2, cy - 2 + d], [cx, cy + 3 + d], [cx + 4.2, cy - 2 + d]], PAPER[14], 3);
        line(cx + 0.5, cy + 7.6 + d, cx + 0.5, cy + 11.4, RED[3], 1);
      });
      layer(() => {
        rect(cx - 7, cy + 12, 6, 3, P(PAPER, T.cloth, 0.04, 0.9));
        rect(cx + 2, cy + 12, 6, 3, P(PAPER, T.cloth, -0.08, 0.9));
      });
      layer(() => ell(cx + 1, cy - 9 + d, 9, 8.5, hair));
      layer(() => ell(cx - 1, cy - 8 + d, 7, 6.5, face));
      layer(() => {
        poly([[cx - 8, cy - 9 + d], [cx - 5, cy - 16 + d], [cx + 4, cy - 16 + d], [cx + 8, cy - 11 + d], [cx + 2, cy - 11 + d], [cx - 2, cy - 13 + d], [cx - 5, cy - 11 + d]], hair);
        path([[cx - 5, cy - 13.4 + d], [cx - 2, cy - 15 + d], [cx + 2, cy - 15 + d]], HAIR[11], 1);
      }, { ol: 0 });
      for (const ex of [cx - 4, cx + 1]) {
        ell(ex, cy - 6.8 + d, 0.9, 1.2, INK);
        ell(ex - 0.25, cy - 7.3 + d, 0.35, 0.35, WHITE);
        line(ex - 1, cy - 9.2 + d, ex + 1, cy - 9.4 + d, HAIR[6], 1);
      }
      ell(cx - 5.6, cy - 4.6 + d, 1.3, 0.8, C("ffa0ac")); ell(cx + 2.8, cy - 4.6 + d, 1.3, 0.8, C("f8909e"));
      ell(cx - 1.4, cy - 3.6 + d, 1, 0.65, RED[6]);
      layer(() => {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 - Math.PI / 2;
          ell(cx + 6 + Math.cos(a) * 1.9, cy - 15 + d + Math.sin(a) * 1.9, 1.5, 1.5, P(RED, null, 0.12, 0.9));
        }
        ell(cx + 6, cy - 15 + d, 1.1, 1.1, GOLD[12]);
        line(cx + 8, cy - 13 + d, cx + 8.6, cy - 9 + d, GOLD[10], 1);
      });
    }, { a: air ? p * TAU : 0, ox: cx, oy: cy, ty: -hop });
    if (q >= 18 && q < 23) {
      const r = q - 17;
      for (const s of [-1, 1]) {
        dot(cx + s * (9 + r), 43, CREAM[11], 4); dot(cx + s * (10 + r), 42 - r / 2, CREAM[9], 3); dot(cx + s * (8 + r), 43, CREAM[7], 3);
      }
    }
    if (air) {
      for (let a = 0; a < 1.6; a += 0.04) {
        const an = p * TAU - 2.2 - a;
        dot(cx + Math.cos(an) * 18, cy - hop + Math.sin(an) * 18, a < 0.7 ? GOLD[11] : GOLD[7], a < 0.7 ? 2 : 1);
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
return tumbling_doll_hi;
},
function(){
const caber_toss_hi = (() => {
  // 丸太を立て投げる競技　12fps・48コマ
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

  const flesh = P(SKIN, T.soft, 0.04, 0.95);
  const shirt = P(PAPER, T.cloth, -0.04, 1);
  const boot = P(BROWN, T.grain, 0.02, 1.1);
  const sock = P(CREAM, (x, y) => ((y & 2) ? -0.1 : 0.05) + T.grain(x, y), 0, 1);
  const beardP = P(ORANGE, (x, y) => (nz(x * 5, y * 1.5) - 0.5) * 0.4, -0.02, 0.9);
  const BARK = R("2a140c 4a2814 6e4020 945c30 bc8448 e0b070");
  const turf = bake(() => {
    layer(() => ell(34, 58, 28, 4, P(GREEN, (x, y) => (nz(x * 4, y * 2) - 0.5) * 0.34, -0.02, 0.8)));
    for (let x = 8; x < 62; x += 2.3) {
      const y = 55.6 + mod(x * 3.7, 3);
      line(x, y, x + 0.4, y - 1.6, GREEN[x % 3 < 1.5 ? 13 : 9], 1);
      line(x + 0.6, y, x + 1.4, y - 1, GREEN[11], 1);
    }
  });
  const logL = bake(() => {
    // 原点まわり（中心34,34）に丸太を描いておく
    const x = 34, y = 34;
    cyl(x - 3.4, y - 14, 7.4, 29, P(BARK, (px, py) => T.woodv(px, py) * 1.3, 0, 1));
    for (let q = y - 10; q < y + 12; q += 6) {
      ell(x - 0.6, q, 0.8, 1.3, BARK[2]);
      line(x + 1.6, q + 2, x + 1.6, q + 4.4, BARK[4], 1);
    }
    ell(x + 0.3, y - 14, 3.6, 2, P(CREAM, T.grain, -0.08, 0.8));
    ell(x + 0.3, y - 14, 2.2, 1.2, CREAM[8]);
    ell(x + 0.3, y - 14, 1.3, 0.7, CREAM[12]);
    rect(x - 3.4, y + 12, 7.4, 2.4, P(BARK, T.grain, -0.18, 0.9));
  });
  function scene(f) {
    put(turf);
    const run = f < 16;
    const crouch = ease(span(f, 14, 19)) - ease(span(f, 19, 22));
    const lift = ease(span(f, 19, 23)) - ease(span(f, 36, 44));
    const step = run ? Math.sin(f / 8 * TAU) : 0;
    const bob = run ? Math.abs(Math.cos(f / 8 * TAU)) * 1.5 : 0;
    const mx = run ? lerp(14, 18, f / 16) : lerp(18, 14, ease(span(f, 36, 47)));
    const by = crouch * 4 - bob;
    const lfx = mx - 3 - step * 3 - crouch * 3, rfx = mx + 7 + step * 3 + crouch * 3;
    const lfy = 55 - Math.max(0, step) * 3, rfy = 55 - Math.max(0, -step) * 3;
    layer(() => {
      seg(mx - 1, 44 + by, lfx, lfy, 3, 2.4, P(SKIN, T.soft, -0.08, 0.95));
      seg(mx + 5, 44 + by, rfx, rfy, 3, 2.4, flesh);
    });
    layer(() => {
      for (const [x, y] of [[lfx, lfy], [rfx, rfy]]) {
        layer(() => {
          rect(x - 2.3, y - 5.4, 4.8, 3.8, sock);
          line(x - 2, y - 4.8, x + 2.2, y - 4.8, RED[8], 2);
        });
        layer(() => {
          ell(x + (x === lfx ? 0 : 1), y + 0.5, 4, 2.6, boot);
          line(x - 2, y - 0.6, x + 1, y - 0.8, BROWN[13], 1);
        });
      }
    });
    layer(() => {
      poly([[mx - 7, 27 + by], [mx + 10, 27 + by], [mx + 8, 39 + by], [mx - 5, 39 + by]], shirt);
      path([[mx + 1.5, 28 + by], [mx + 1.5, 38 + by]], PAPER[5], 1);
    });
    layer(() => {
      poly([[mx - 6, 38 + by], [mx + 9, 38 + by], [mx + 12, 48 + by], [mx - 9, 48 + by]], (lv, lx, ly, x, y) => {
        const u = mod(lx - mx + (ly - by - 38) * (lx - mx - 1.5) * -0.03, 6), w = mod(ly - by, 5);
        const s = ((x + y) & 1) ? 0 : -1;
        let i = clamp(Math.round(8 + (lv - 0.6) * 9 + (mod(lx - mx, 4) < 0.9 ? -3 : 0)), 2, 14);
        if ((u > 3.8 && u < 4.5) || (w > 2.9 && w < 3.6)) return GOLD[clamp(i + 3, 0, 15)];
        const v = u < 2, h = w < 2;
        if (v && h) return GREEN[clamp(i - 3 + s, 0, 15)];
        if (v || h) return RED[clamp(i - 5 - s, 0, 15)];
        return RED[clamp(i + s, 0, 15)];
      });
      rect(mx - 6, 38 + by, 16, 2, P(BROWN, T.grain, -0.06, 0.9));
      rect(mx + 1, 38 + by, 3, 2.2, P(BRASS, T.metal, 0.1, 1));
    });
    layer(() => {
      ell(mx + 1, 20 + by, 7, 7.5, flesh);
      ell(mx + 1, 15 + by, 7, 3.6, beardP);
      ell(mx - 5, 19 + by, 2.5, 4, beardP);
      layer(() => {
        poly([[mx - 2, 23 + by], [mx + 9, 23 + by], [mx + 6, 29 + by], [mx + 1, 29 + by]], beardP);
        line(mx + 1.6, 23.2 + by, mx + 7.4, 23.2 + by, ORANGE[12], 2);
      });
    });
    for (const x of [mx + 3.4, mx + 6.4]) {
      ell(x, 20 + by, 0.7, 1.1, INK);
      ell(x - 0.2, 19.5 + by, 0.3, 0.3, WHITE);
    }
    line(mx + 2, 17 + by, mx + 4.2, 18 + by, ORANGE[3], 2); line(mx + 7.6, 17 + by, mx + 5.8, 18 + by, ORANGE[3], 2);
    ell(mx + 5, 21.6 + by, 1.1, 0.9, SKIN[8]);
    if (f >= 19 && f < 27) ell(mx + 4.4, 25 + by, 1.6, 1.3, RED[2]);
    const hx = mx + 13;
    const caber = (x, y, a) => put(logL, { a: a, ox: 34, oy: 34, tx: x - 34, ty: y - 34 });
    let held = true;
    if (f < 19) {
      caber(hx, 24 + by, run ? Math.sin(f / 8 * TAU) * 0.09 : 0.03);
    } else if (f < 31) {
      const u = span(f, 19, 31);
      held = false;
      caber(lerp(31, 34, u), lerp(28, 42, u) - Math.sin(u * Math.PI) * 17, u * Math.PI);
      if (u > 0.2 && u < 0.85) {
        for (let a = -2.6; a < -0.7; a += 0.045) dot(34 + Math.cos(a) * 24, 36 + Math.sin(a) * 24, a < -1.5 ? NAVY[11] : NAVY[9], 2);
      }
    } else if (f < 43) {
      held = false;
      const a = Math.PI + ease(span(f, 33, 39)) * (Math.PI / 2 - 0.04);
      const dir = a - Math.PI;
      const ux = Math.sin(dir), uy = -Math.cos(dir);
      caber(34 + ux * 14, 55 + uy * 14 - (f >= 39 ? 1 : 0), a);
      if (f >= 39) {
        const r = f - 38;
        for (let k = 0; k < 3; k++) {
          layer(() => ell(42 + k * 8 + r, 57 - r * 0.8, 3 - r * 0.45, 2.4 - r * 0.35, P(CREAM, T.stone, 0, 1)));
        }
      }
      if (f >= 31 && f < 35) { spark(29, 54, 4, GOLD[11]); spark(40, 54, 2.6, GOLD[11]); }
    } else {
      held = false;
      const u = ease(span(f, 42, 47));
      caber(lerp(48, mx + 13, u), lerp(54, 23, u), lerp(Math.PI * 1.5, Math.PI * 2, u));
      if (f < 46) spark(hx + 6, 30, 2.6, GOLD[13]);
    }
    layer(() => {
      const tx = held ? hx - 1 : mx + 13, ty = held ? 37 + by : lerp(34, 16, lift);
      layer(() => {
        seg(mx - 4, 30 + by, mx + 3, 39 + by, 3, 2.6, flesh);
        seg(mx + 3, 39 + by, tx - 2, ty + 1, 2.6, 2.4, flesh);
      });
      seg(mx + 8, 30 + by, tx + 1, ty - 3, 3, 2.4, flesh);
      ell(tx - 1, ty, 3.2, 3, flesh);
      line(tx - 2.6, ty + 0.4, tx + 0.6, ty + 1, SKIN[5], 1);
      layer(() => ell(mx - 4, 30 + by, 3.6, 3.6, shirt));
    });
    if (run) {
      dot(mx - 7 - (f % 4), 54, CREAM[10], 4); dot(mx - 7 - (f % 4), 51, CREAM[12], 3);
      line(mx - 10, 30, mx - 8, 30, STEEL[9], 2); line(mx - 10, 35, mx - 8, 35, STEEL[11], 2);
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
return caber_toss_hi;
},
function(){
const dragon_beard_candy_hi = (() => {
  // 龍のひげ飴　12fps・48コマ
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

  const SILK = R("8c88a8 b4b0cc d6d4e6 eceaf4 faf9fd ffffff");
  const paper = P(RED, (x, y) => (nz(x * 3, y * 3) - 0.5) * 0.14, -0.04, 0.9);
  const nut = P(CREAM, (x, y) => (nz(x * 4, y * 4) - 0.5) * 0.3 + (((x + y) % 5 === 0) ? -0.12 : 0), -0.24, 1.1);
  const tray = bake(() => {
    layer(() => {
      poly([[9, 45], [52, 43], [62, 53], [17, 61]], paper);
      poly([[14, 47], [50, 45], [57, 52], [20, 58]], (lv, lx, ly, x, y) => {
        if (mod(lx + ly, 9) < 0.8) return GOLD[10];
        return RED[clamp(((lv * 0.9 + 0.08 + DI[((y & 3) << 2) | (x & 3)]) * 16) | 0, 0, 15)];
      });
      path([[9, 45], [52, 43], [62, 53]], GOLD[11], 2);
      path([[62, 53], [17, 61], [9, 45]], GOLD[7], 1);
    });
  });
  const peanuts = bake(() => {
    layer(() => {
      for (const [x, y, rx, ry] of [[46, 53, 5, 4], [51, 51, 4, 3.5]]) {
        ell(x, y, rx, ry, nut);
      }
      line(44, 51.6, 46, 50.6, CREAM[14], 2);
      line(48.6, 50.4, 49.4, 54, CREAM[4], 1);
    });
  });
  function scene(f) {
    const t = f / N;
    const pull = 0.5 - 0.5 * Math.cos(t * TAU);
    put(tray);
    const hx = 48 + pull * 10, hy = 19 - pull * 9;
    for (let k = 0; k < 17; k++) {
      const j0 = k / 2;
      const sx = 24 + j0 * 3.2, sy = 31 + j0 * 1.3;
      const mx = (sx + hx) / 2 + (j0 - 4) * 1.6 * (1 - pull), my = (sy + hy) / 2 + (8 - j0) * 1.1 * (1 - pull);
      let lx = sx, ly = sy;
      for (let j = 1; j <= 14; j++) {
        const u = j / 14, v = 1 - u;
        const x = v * v * sx + 2 * v * u * mx + u * u * (hx + (j0 - 4) * 0.7);
        const y = v * v * sy + 2 * v * u * my + u * u * (hy + (j0 - 4) * 0.5);
        line(lx, ly, x, y, SILK[k % 3 === 0 ? 5 : k % 3 === 1 ? 10 : 8], 1);
        lx = x; ly = y;
      }
      const g = mod(f / 24 + k * 0.17, 1), v = 1 - g;
      if (k % 4 === 0) dot(v * v * sx + 2 * v * g * mx + g * g * hx, v * v * sy + 2 * v * g * my + g * g * hy, WHITE);
    }
    layer(() => {
      ell(hx, hy, 6.5, 5.5, P(SILK, (x, y) => (nz(x * 1.5 + y, y * 6) - 0.5) * 0.24, 0.08, 0.85));
      path([[hx - 4, hy], [hx - 1, hy - 3], [hx + 3, hy - 2]], WHITE, 1);
      path([[hx - 3, hy + 3], [hx + 2, hy + 2], [hx + 4, hy - 1]], SILK[5], 1);
      path([[hx - 5, hy + 1.6], [hx - 1, hy + 0.4], [hx + 2, hy - 3.6]], SILK[7], 1);
    });
    layer(() => {
      rect(9, 24, 45, 30, (lv, lx, ly, x, y) => {
        const dx = lx - 31, dy = ly - 39 - dx * 0.04;
        const ex = dx / 21, ey = dy / 13;
        const d = ex * ex + ey * ey;
        if (d > 1) return 0;
        const n = Math.sqrt(1 - d);
        let v = (-0.45 * ex - 0.55 * ey + 0.72 * n) * 0.6 + 0.42;
        const wind = dy * 1.15 + Math.sin(dx * 0.22) * 3.2 + dx * 0.12 - f * 4 / N * 2;
        const s = mod(wind, 2), fine = mod(wind * 2.6 + nz(x, y) * 1.5, 1);
        if (s < 0.4) v -= 0.14; else if (s > 1.5 && n > 0.4) v += 0.1;
        v += (fine < 0.3 ? -0.09 : 0) + DI[((y & 3) << 2) | (x & 3)];
        return SILK[clamp((v * 16) | 0, 0, 15)];
      }, 0);
    });
    path([[12, 33], [8, 30], [7, 26]], SILK[7], 1);
    path([[13, 31.6], [10.6, 27], [11, 23.4]], SILK[5], 1);
    path([[49, 45], [56, 46], [59, 43 + pull * 2]], SILK[7], 1);
    path([[47, 47], [53, 49], [58, 48 + pull]], SILK[5], 1);
    layer(() => {
      ell(19, 40, 9.5, 10.5, P(SILK, T.grain, 0.02, 0.9));
      rect(10, 30, 19, 21, (lv, lx, ly, x, y) => {
        const d = Math.hypot((lx - 19) / 9, (ly - 40) / 10);
        if (d > 0.93 || d < 0.6) return 0;
        const a = Math.atan2(ly - 40, lx - 19);
        const s = mod(d * 9 + Math.sin(a * 5) * 0.3 + nz(x * 2, y * 2), 1.6);
        return SILK[s < 0.6 ? 6 : s < 1.1 ? 12 : 15];
      }, 0);
      ell(19, 40, 5.2, 6, P(BRASS, T.stone, -0.04, 0.9));
      for (const [x, y, r, c] of [[17, 37.6, 1.5, CREAM[12]], [21, 39.4, 1.4, WOOD[9]], [18, 42.2, 1.6, GOLD[10]], [20.6, 43.8, 1.2, BRASS[6]], [16.4, 40.4, 1.1, WOOD[7]], [21, 36.6, 1.1, GOLD[11]]]) {
        ell(x, y, r, r, c);
        line(x - r * 0.5, y - r * 0.5, x, y - r * 0.6, C("fff6d8"), 1);
      }
    });
    put(peanuts);
    const sp = [[hx - 7, hy - 5, 0], [34, 30, 12], [44, 36, 24], [13, 28, 36]];
    for (const [x, y, ph] of sp) {
      const u = mod(f - ph, 48);
      if (u < 12) spark(x, y, u < 3 || u > 8 ? 1.4 : 4, NAVY[11]);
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
return dragon_beard_candy_hi;
}
]);
