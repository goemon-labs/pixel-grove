window.pixelBatch("4311-hi",[
function(){
const musk_ox_hi = (() => {
  // ジャコウウシ　12fps・48コマ
  const S = 76, OX = 4, OY = 0;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const coat = mat("12080c 24121a 3c2020 5a3426 7a4c30 9c6c40 c89860", furT(0.32));
  const saddle = mat("4a2c20 7a5030 a87c4c d0a870 f0d8a0", furT(0.3));
  const muzzle = mat("1c1420 38323f 5a5468 85809a b4b0c4", grit(0.08));
  const horns = mat("5a4a4c 8c7880 b9a5a8 e4d8cc fff6e6 ffffff", noise(0.2, 0.1));
  const hoof = mat("0c0810 1c1420 38323f 5a5468");
  const legs = part(() => {
    for (const [x, b] of [[25, -0.08], [34, 0.04], [48, -0.08], [56, 0.04]]) {
      poly([[x, 50], [x + 5, 50], [x + 5, 61], [x, 61]], CREAM, { v: cyl(x, x + 5, b - 0.1) });
      for (let y = 51; y < 59; y += 2.2) line(x + 1, y, x + 2.4, y + 1.6, "8c7480", 1);
      poly([[x - 1, 60], [x + 5, 60], [x + 5.6, 63], [x - 1.4, 63]], hoof, { b: b + 0.2 });
      line(x + 2, 61, x + 2, 63, "0c0810", 1);
    }
  });
  const lock = (x, y0, x1, y1, r, k) => {
    seg(x, y0, x1, y1, r, 0.5, coat, { b: (k % 3) * 0.09 - 0.12 });
    path([[x - r * 0.4, y0 + 2], [(x + x1) / 2 - r * 0.3, (y0 + y1) / 2], [x1, y1 - 1]], k % 2 ? "9c6c40" : "24121a", 1, { on: true });
  };
  const body = wind => part(() => {
    ell(40, 32, 23, 19, coat);
    ell(31, 26, 14, 15, coat, { b: 0.05 });
    for (let k = 0; k < 16; k++) {
      const x = 19 + k * 2.8, len = 51 + ((k * 7) % 5) + (k % 2);
      lock(x + 1, 33 + (k % 3), x + wind * (0.6 + (k % 4) * 0.2), len, 2.5, k);
    }
    for (let k = 0; k < 11; k++) lock(21 + k * 3.8, 28 + (k % 4) * 2, 20 + k * 3.8 + wind, 41 + (k * 5) % 7, 1.8, k + 1);
    ell(46, 21, 12, 6, saddle, { on: true });
    for (let k = 0; k < 40; k++) {
      const x = 35 + rnd(k, 1) * 22, y = 14 + rnd(k, 2) * 12;
      line(x, y, x + 1.6, y + 3, k % 2 ? "d0a870" : "7a5030", 1, { on: true });
    }
    for (let k = 0; k < 60; k++) {
      const x = 20 + rnd(k, 3) * 40, y = 16 + rnd(k, 4) * 24;
      line(x, y, x + 1.2 + wind * 0.3, y + 3.4, k % 3 ? "7a4c30" : "12080c", 1, { on: true });
    }
  });
  const bodies = {}, tails = {};
  for (const w of [-2, -1, 0, 1, 2]) {
    bodies[w] = body(w);
    tails[w] = part(() => { seg(61, 29, 63 + w * 0.5, 42, 2.4, 0.8, coat); line(62, 32, 63 + w * 0.5, 40, "9c6c40", 1, { on: true }); });
  }
  const head = w => part(() => {
    ell(19, 32, 11, 13, coat, { b: 0.04 });
    for (let k = 0; k < 7; k++) lock(11 + k * 2.7, 37, 11 + k * 2.7 + w * 0.6, 50 + (k % 3) + (k % 2), 1.9, k);
  });
  const heads = { "-2": head(-2), "-1": head(-1), 0: head(0), 1: head(1), 2: head(2) };
  const face = part(() => {
    ell(17, 39, 6.5, 6.5, muzzle, { b: -0.08 });
    ell(17, 42, 5.6, 3.6, muzzle, { b: 0.14 });
    ell(14.6, 42, 1.3, 1, "0c0810"); ell(19.8, 42, 1.3, 1, "0c0810");
    dot(14, 41.2, 0.45, "b4b0c4"); dot(19.2, 41.2, 0.45, "b4b0c4");
    path([[14, 45], [17, 45.8], [20, 45]], "1c1420", 2);
    for (const ex of [13.4, 23.4]) {
      ell(ex, 32.4, 2.2, 2.2, "0c0810"); dot(ex - 0.6, 31.6, 0.7, "ffffff"); dot(ex + 0.7, 33.3, 0.4, "8a4a2a");
      line(ex - 2.4, 29.6, ex + 2.4, 30, "24121a", 3);
    }
    const horn = dir => {
      const X = v => 17 + dir * v;
      seg(X(1), 22, X(9), 26, 3.8, 3.2, horns);
      seg(X(9), 26, X(12), 34, 3.2, 2.2, horns);
      seg(X(12), 34, X(14.4), 33.6, 2.2, 1.6, horns);
      seg(X(14.4), 33.6, X(14.2), 27, 1.6, 0.5, horns, { b: 0.12 });
      line(X(3), 19.6, X(3), 25.6, "8c7480", 1, { on: true }); line(X(6), 21.4, X(5), 27.4, "8c7480", 1, { on: true });
      line(X(9.6), 23.6, X(8), 29.4, "b9a5a8", 1, { on: true });
      path([[X(2), 20.4], [X(8), 23.4], [X(11), 28]], "ffffff", 1, { on: true });
    };
    horn(-1); horn(1);
    ell(17, 22, 4.6, 3.8, horns, { b: -0.05 });
    line(17, 18.6, 17, 25.4, "8c7480", 2); path([[13.6, 21], [15, 19.6], [16, 19.2]], "ffffff", 1);
  });
  function scene(f) {
    const w = Math.round(1.6 * wob(f, 3, 0)), nod = Math.round(wob(f, 1));
    put(legs); put(tails[Math.round(1.6 * wob(f, 3, 2))]); put(bodies[w]);
    put(heads[Math.round(1.6 * wob(f, 3, 1))], 0, nod); put(face, 0, nod);
    const t = f % 24;
    if (t < 16) {
      puff(12 - t * 0.4, 47 + nod + t * 0.35, 2.2 + t * 0.14);
      if (t > 5) puff(13 - (t - 6) * 0.45, 44 + nod, 1.8);
      puff(12 - t * 0.4 - 2, 47 + nod + t * 0.35 + 1.6, 1.2 + t * 0.07);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return musk_ox_hi;
},
function(){
const japanese_pika_hi = (() => {
  // エゾナキウサギ　12fps・48コマ
  const S = 74, OX = 4, OY = 4;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const rock = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6", crumbT(0.12));
  const fur = mat("2a1214 5e2f22 8a4a2a b86e38 dc9450 f8c884 ffe8b8", furT(0.28));
  const belly = mat("a87c5c d0a880 f0d4ac fff0d4 fffaf0", furT(0.14));
  const moss = mat("17402c 236b38 3a9a3e 6cc24a b4e46a", grit(0.3));
  const stone = part(() => {
    poly([[4, 56], [9, 48], [20, 45], [40, 46], [55, 44], [63, 52], [61, 62], [8, 63]], rock, { v: (x, y) => 0.6 - (y - 48) * 0.012 - (x - 30) * 0.002 });
    poly([[9, 48], [20, 45], [40, 46], [55, 44], [58, 49], [38, 52], [18, 51]], rock, { v: (x, y) => 0.82 - (x - 9) * 0.003 });
    poly([[44, 52], [63, 52], [61, 62], [40, 63]], rock, { v: () => 0.33 });
    path([[10, 48.4], [20, 45.6], [30, 46.2], [40, 46.6], [55, 44.8]], "dcdae6", 2, { on: true });
    path([[18, 51], [21, 57], [24, 62]], "38323f", 2); path([[38, 52], [42, 56], [43.4, 62]], "17121c", 2);
    path([[24, 57], [28, 55.6], [33, 56.4]], "38323f", 1); path([[25, 58], [30, 56.8]], "b4b0c4", 1);
    for (const [x, y] of [[8, 55], [11, 58], [53, 45], [56, 47], [30, 60], [50, 57]]) {
      ell(x, y, 3, 1.9, moss);
      for (let k = 0; k < 5; k++) dot(x - 3 + rnd(k, x) * 6, y - 2 + rnd(k, y) * 3, 0.5, "6cc24a");
    }
  });
  const tufts = (cx, cy, rx, ry, n, seed) => {
    for (let k = 0; k < n; k++) {
      const a = rnd(k, seed) * 6.28, q = Math.sqrt(rnd(k, seed + 1));
      const x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q;
      line(x, y, x + 1.1, y + 1.3, k % 2 ? "8a4a2a" : "f8c884", 1, { on: true });
    }
  };
  const body = part(() => {
    ell(41, 36, 18, 14, fur);
    tufts(41, 36, 17, 13, 70, 3);
    ell(36, 42, 11, 8, belly, { on: true });
    for (let x = 27; x < 46; x += 2) line(x, 49.4 - Math.abs(x - 36) * 0.3, x - 0.6, 51 - Math.abs(x - 36) * 0.3, "d0a880", 1, { on: true });
  });
  const haunch = part(() => { ell(50, 46, 8, 4.4, fur, { b: 0.08 }); tufts(50, 46, 7, 3, 16, 7); ell(56, 47, 3, 2, belly); line(56, 47, 56, 49, "a87c5c", 1); });
  const ears = part(() => {
    for (const [x, y] of [[17, 14], [35, 13]]) {
      ell(x, y, 7, 7, fur, { b: 0.04 });
      ell(x, y + 1, 4.4, 4.4, mat("5a2830 8a4a48 b87064 e0a088 f8ccb0"), { v: (a, b) => 0.3 + (b - y + 3) * 0.08 });
      for (let k = 0; k < 4; k++) line(x - 2 + k * 1.3, y + 4, x - 3 + k * 1.8, y + 0.4, "fff0d4", 1);
      path([[x - 5.6, y - 1], [x - 3.6, y - 4.6], [x, y - 5.8]], "ffe8b8", 1);
    }
  });
  const head = part(() => {
    ell(26, 27, 15, 13, fur, { b: 0.05 });
    tufts(26, 25, 14, 11, 50, 11);
    ell(22, 34, 9, 6, belly, { on: true }); ell(30, 34, 6, 4.4, belly, { on: true });
    for (const x of [18, 32]) ell(x, 22.6, 4.2, 3, fur, { b: 0.22, on: true });
    path([[30, 15.6], [32.4, 17], [34, 19.4]], "ffe8b8", 2, { on: true });
    ell(14, 31, 2.6, 1.6, "ff96b4", { on: true }); ell(36, 31, 2.6, 1.6, "ff96b4", { on: true });
    ell(25, 30, 2.2, 1.4, "3a1c1e"); dot(24.4, 29.5, 0.45, "d98c68"); line(25, 31, 25, 32.6, "3a1c1e", 1);
    for (const [a, b, c, d] of [[14, 31, 5, 29], [14, 33, 6, 35.4], [15, 32, 7, 32], [36, 33, 44, 36], [36, 31.4, 43, 30.4]]) line(a, b, c, d, "d9c9bf", 1);
  });
  const eyesOpen = part(() => {
    for (const x of [18, 32]) { ell(x, 24, 3, 3.4, "1c0c10"); ell(x, 25.4, 2, 1.6, "5e2f22"); ell(x, 24, 1.6, 2, "0c0608"); ell(x - 1, 22.6, 1.1, 1.1, "ffffff"); dot(x + 1.2, 25.6, 0.5, "f8ccb0"); }
  });
  const eyesShut = part(() => { for (const x of [18, 32]) path([[x - 2.6, 25], [x, 23], [x + 2.6, 25]], "1c0c10", 3); });
  const shut = part(() => { path([[21.6, 33.2], [24, 32.4], [25, 33], [26, 32.4], [28.4, 33.2]], "5e2f22", 2); });
  const open = part(() => {
    ell(25, 36, 4, 4.5, "6e0f1e"); ell(25, 37.8, 2.8, 2.2, "ff96b4"); line(25, 36.6, 25, 39, "e0608c", 1);
    ell(23.8, 33, 1, 1.2, "fffaf0"); ell(26.2, 33, 1, 1.2, "fffaf0");
  });
  const paws = part(() => {
    for (const x of [22, 36]) {
      ell(x, 46, 4.2, 3.2, belly, { b: 0.1 });
      line(x - 1.4, 46.4, x - 1.4, 49, "8a4a2a", 1); line(x + 1.4, 46.4, x + 1.4, 49, "8a4a2a", 1);
    }
  });
  function scene(f) {
    const t = f % 24, hop = t < 12 ? Math.round(5 * Math.sin(t / 12 * Math.PI)) : 0, call = t >= 2 && t < 11;
    put(stone);
    for (const s of [body, haunch, ears, head, call ? eyesShut : eyesOpen, call ? open : shut, paws]) put(s, 0, -hop);
    if (call) {
      const r = t % 4 < 2 ? 0 : 1;
      for (const [a, b, c, d] of [[8, 19, 4, 16], [8, 25, 3, 25], [12, 13, 10, 8]]) {
        for (let u = 0; u <= 1; u += 0.12) glint(a - r + (c - a) * u, b - hop + 1 + (d - b) * u, u > 0.5 ? "3468c8" : "52a0ea", 3);
      }
      draw(() => { ell(51, 14, 2.8, 2.2, BLUE); line(53.2, 14, 53.2, 6, "3468c8", 3); path([[53.6, 6], [56, 7], [58, 9.6]], "52a0ea", 3); });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return japanese_pika_hi;
},
function(){
const horned_frog_hi = (() => {
  // ベルツノガエル　12fps・48コマ
  const S = 76, OX = 3, OY = 5;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const skin = mat("0e2a1c 17402c 2c6c30 48a438 74c844 a8e45c e0fc98", crumbT(0.09));
  const patch = mat("24100c 3a1c14 6a3820 94572c c07c40 e8ac68", crumbT(0.14));
  const belly = mat("9c8c70 c4b490 e4d8b4 f8f0d4 fffcec", noise(0.35, 0.09));
  const hind = part(() => {
    for (const [x, d] of [[11, -1], [57, 1]]) {
      ell(x, 52, 8, 8, skin, { b: -0.04 }); ell(x + d * 2, 59, 7, 3, skin, { b: 0.04 });
      ell(x - 1.4, 50.4, 3.4, 2.4, "b4e46a", { on: true }); ell(x - 1.4, 50.6, 2.7, 1.8, patch, { on: true }); ell(x + 2, 55, 1.6, 1.3, patch, { on: true });
      for (let k = 0; k < 3; k++) line(x + d * (3 + k * 2), 58.4, x + d * (4 + k * 2.4), 61, "17402c", 1);
    }
  });
  const trunk = up => part(() => {
    ell(34, 41, 27, 19, skin);
    for (const [x, y, rx, ry] of [[34, 27, 4, 8], [13, 36, 6, 4], [55, 36, 6, 4], [24, 32, 4, 3], [45, 31, 4, 4]]) {
      area(x - rx - 2, y - up - ry - 2, x + rx + 2, y - up + ry + 2, (lx, ly, px, py) => {
        const w = 1 + (vn(px * 0.16, py * 0.16) - 0.5) * 0.5;
        const q = Math.sqrt(((lx - x) / rx) ** 2 + ((ly - y + up) / ry) ** 2) / w;
        if (q > 1.3) return 0;
        return q > 1 ? paint("c8f074", 0) : paint(patch, 0.75 - q * 0.22 - (ly - y + up) * 0.03, lx, ly, px, py);
      }, true);
    }
    for (let k = 0; k < 40; k++) {
      const x = 10 + rnd(k, 1) * 48, y = 23 + rnd(k, 2) * 32 - up;
      ell(x, y, 0.9, 0.8, k % 3 ? "2c6c30" : "a8e45c", { on: true }); dot(x - 0.3, y - 0.3, 0.35, "e0fc98", { on: true });
    }
    path([[11, 33 - up], [16, 27 - up], [25, 23.6 - up]], "e0fc98", 2, { on: true });
  });
  const eyes = up => part(() => {
    for (const [cx, d] of [[18, -1], [50, 1]]) {
      const y = 23 - up;
      poly([[cx - 5, y - 4], [cx + d * 7, y - 16], [cx + 5, y - 4]], patch, { v: (a) => 0.62 - (a - cx) * 0.04 });
      line(cx + d * 6, y - 14, cx - d, y - 6, "e8ac68", 2); line(cx + d * 6.4, y - 14, cx + d * 3, y - 6, "3a1c14", 1);
      ell(cx, y, 9, 8.5, skin, { b: 0.05 });
      ell(cx, y, 6.4, 5.9, "17402c");
      ell(cx, y, 5.8, 5.3, GOLD, { v: (a, b) => 0.55 + (b - y) * 0.05 });
      for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; line(cx + Math.cos(a) * 3.6, y + Math.sin(a) * 3.3, cx + Math.cos(a) * 5.2, y + Math.sin(a) * 4.7, "cf8d1e", 1); }
      poly([[cx - 4, y - 0.6], [cx - 1.2, y - 1.2], [cx, y - 3.6], [cx + 1.2, y - 1.2], [cx + 4, y - 0.6], [cx + 4, y + 0.8], [cx + 1.2, y + 1.4], [cx, y + 3.8], [cx - 1.2, y + 1.4], [cx - 4, y + 0.8]], "0c0608");
      ell(cx - 2, y - 2.2, 1.6, 1.3, "ffffff"); dot(cx + 2.6, y + 2.2, 0.6, "fff8c0");
      path([[cx - 6.4, y - 3.6], [cx - 2, y - 6.8], [cx + 3, y - 6.4]], "a8e45c", 2);
    }
    ell(31, 33 - up, 0.9, 0.7, "0e2a1c"); ell(37, 33 - up, 0.9, 0.7, "0e2a1c");
  });
  const trunks = [], eyeSets = [];
  for (let up = 0; up <= 6; up++) { trunks[up] = trunk(up); eyeSets[up] = eyes(up); }
  const throat = puffT => part(() => {
    ell(34, 52, 17 + puffT, 7 + puffT * 0.7, belly);
    for (let k = 0; k < 26; k++) dot(20 + rnd(k, 5) * 28, 47 + rnd(k, 6) * 10, 0.45, "c4b490", { on: true });
    path([[24, 55], [34, 56.6], [44, 55]], "c4b490", 1, { on: true });
    path([[20, 51], [24, 48], [30, 46.6]], "fffcec", 2, { on: true });
  });
  const throats = [0, 1, 2, 3].map(throat);
  const closed = part(() => {
    for (let x = 9; x <= 59; x += 0.3) {
      const y = 45 - ((x - 34) / 25) ** 2 * 7;
      line(x, y - 1.2, x, y - 0.8, "c8f074", 1); line(x, y, x, y + 0.4, "0e2a1c", 2); line(x, y + 1.4, x, y + 1.6, "f8f0d4", 1);
    }
  });
  const front = part(() => {
    for (const x of [17, 51]) {
      seg(x, 49, x, 59, 4.5, 3.5, skin, { b: 0.08 });
      line(x - 2, 51, x - 2, 56, "a8e45c", 2); ell(x + 0.6, 54, 1.6, 2.2, patch, { on: true });
      for (const d of [-4, 0, 4]) { seg(x, 59.6, x + d, 61.4, 1.6, 1.8, skin, { b: 0.14 }); dot(x + d - 0.4, 60.8, 0.5, "e0fc98"); }
    }
  });
  function scene(f) {
    const open = f >= 20 && f < 36 ? Math.round(11 * Math.sin((f - 20) / 16 * Math.PI)) : 0;
    const puffT = f < 20 ? Math.round(3 * Math.abs(wob(f, 4))) : 0;
    const up = Math.round(open * 0.5);
    put(hind); put(trunks[up]); put(eyeSets[up]); put(throats[puffT]);
    if (open > 1) draw(() => {
      ell(34, 42, 22.6, open + 1.6, "a8e45c");
      ell(34, 42, 22, open + 1, "6e0f1e");
      ell(34, 42 - open * 0.3, 17, Math.max(1, open * 0.38), "3a0616");
      ell(34, 42 + open * 0.45, 13, Math.max(1, open * 0.5), PINK);
      line(34, 42 + open * 0.2, 34, 42 + open * 0.75, "a8346a", 2, { on: true });
      for (let x = 16; x <= 52; x += 4) {
        const y = 42 - open * Math.sqrt(Math.max(0, 1 - ((x - 34) / 22) ** 2));
        poly([[x - 1, y], [x + 1, y], [x, y + Math.min(2.2, open * 0.4)]], "fff6e6");
      }
    });
    else put(closed);
    put(front);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return horned_frog_hi;
},
function(){
const blue_footed_booby_hi = (() => {
  // アオアシカツオドリ　12fps・48コマ
  const S = 70, OX = -2, OY = 0;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const down = mat("85707c b4a4ac d9ccd0 f4ecec fffaf6 ffffff", noise(0.3, 0.07));
  const wingm = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b07044 d8a070", noise(0.25, 0.12));
  const foot = mat("064050 08708c 14a0b8 30c8d8 70e8ec c8fffa", noise(0.4, 0.07));
  const bill = mat("2a2434 46405c 6a6888 9498b4 c4c8dc ecf0fc");
  const tail = part(() => {
    poly([[40, 36], [63, 49], [58, 50], [55, 47], [54, 51], [38, 45]], wingm);
    path([[43, 40], [52, 45], [60, 48.6]], "d8a070", 1); path([[42, 43], [50, 47], [54, 49]], "3a1c1e", 1);
  });
  const legSet = (x, d) => {
    const list = [];
    for (let lift = 0; lift <= 9; lift++) list[lift] = part(() => {
      const kx = x + d * lift * 0.4, ky = 52 - lift * 0.5;
      seg(x, 43, kx, ky, 2.2, 1.8, foot, { b: -0.08 }); seg(kx, ky, x + d, 58 - lift, 1.8, 1.8, foot, { b: -0.08 });
      for (let k = 1; k < 4; k++) line(kx - 1.2, ky + k * 1.4 - 0.5, kx + 1, ky + k * 1.4, "08708c", 1);
      const y = 57 - lift, cx = x + d, tilt = lift > 2 ? 2 : 0;
      poly([[cx - 2, y - 1], [cx + 2, y - 1], [cx + 11, y + 6 - tilt], [cx + 6, y + 4.4], [cx + 3, y + 7], [cx, y + 4.4], [cx - 3, y + 7], [cx - 6, y + 4.4], [cx - 11, y + 6 - tilt], [cx - 7, y + 2]], foot, { v: (a, b) => 0.72 - (b - y) * 0.04 - (a - cx) * 0.01 });
      for (const [ex, ey] of [[-10.4, 5.6 - tilt], [-3, 6.6], [3, 6.6], [10.4, 5.6 - tilt]]) {
        line(cx + ex * 0.1, y, cx + ex, y + ey, "c8fffa", 1); line(cx + ex * 0.1 + 0.8, y + 0.4, cx + ex + 0.6, y + ey, "08708c", 1);
        dot(cx + ex, y + ey + 0.2, 0.55, "d9ccd0");
      }
    });
    return list;
  };
  const legL = legSet(25, -1), legR = legSet(43, 1);
  const trunk = part(() => {
    ell(34, 33, 13, 16, down);
    ell(34, 24, 8, 10, down, { b: 0.04 });
    for (let j = 0; j < 4; j++) for (let k = -2; k <= 2; k++) {
      const x = 34 + k * 4 + (j & 1) * 2, y = 30 + j * 4.6;
      path([[x - 1.4, y - 0.6], [x, y + 0.6], [x + 1.4, y - 0.6]], "c8b8c0", 1, { on: true });
    }
  });
  const wingSet = d => {
    const list = [];
    for (let flap = 0; flap <= 4; flap++) list[flap] = part(() => {
      const X = v => 34 + d * v;
      poly([[X(9), 23], [X(15), 28], [X(18 + flap), 45 - flap], [X(14 + flap), 43 - flap], [X(12), 48 - flap], [X(10), 36]], wingm, { b: d < 0 ? 0.06 : -0.08 });
      for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) {
        const x = X(11 + k * 2.4 + j * 0.3), y = 27 + j * 4 + k * 2;
        path([[x - 1.3, y - 0.8], [x, y + 0.8], [x + 1.3, y - 0.8]], "d8a070", 1, { on: true });
      }
      path([[X(10), 24], [X(15), 32], [X(17 + flap), 43 - flap]], "d8a070", 2);
      path([[X(12), 34], [X(13), 45 - flap]], "3a1c1e", 2); path([[X(14.6), 36], [X(15 + flap), 41 - flap]], "3a1c1e", 1);
    });
    return list;
  };
  const wingL = wingSet(-1), wingR = wingSet(1);
  const head = part(() => {
    ell(34, 14, 9, 9, down);
    for (let k = 0; k < 40; k++) {
      const x = 27 + rnd(k, 1) * 13, y = 5.6 + rnd(k, 2) * 10;
      line(x, y, x + (x - 34) * 0.12, y + 2.4, k % 3 ? "8a4a2a" : "3a1c1e", 1, { on: true });
    }
    for (const d of [-1, 1]) {
      const x = 34 + d * 5;
      ell(x, 13, 2.8, 2.8, "3a1c1e"); ell(x, 13, 2.3, 2.3, GOLD, { b: 0.06 });
      ell(x, 13.2, 1.1, 1.3, "0c0608"); dot(x - 0.8, 12.2, 0.6, "ffffff");
    }
    poly([[31, 14], [37, 14], [36, 22], [34, 30.4], [32, 22]], bill, { v: (x, y) => 0.72 - (x - 31) * 0.085 });
    line(33, 15, 33, 21, "ecf0fc", 2); line(34, 19, 34, 29, "2a2434", 1);
    line(32.6, 17.4, 32.6, 19, "2a2434", 1); line(35.4, 17.4, 35.4, 19, "2a2434", 1);
  });
  function scene(f) {
    const s = wob(f, 3), lL = Math.round(Math.max(0, s) * 9), lR = Math.round(Math.max(0, -s) * 9), sway = Math.round(s * 1.4);
    put(tail); put(legL[lL]); put(legR[lR]); put(trunk, sway, 0);
    const flap = Math.round(Math.abs(s) * 4);
    put(wingL[flap], sway, 0); put(wingR[flap], sway, 0);
    put(head, sway * 2, 0);
    if (f % 16 < 8) sparkle(11, 12, 2, "52a0ea", "a4daff");
    else sparkle(57, 17, 2, "52a0ea", "a4daff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return blue_footed_booby_hi;
},
function(){
const oriental_stork_hi = (() => {
  // コウノトリ　12fps・48コマ
  const S = 76, OX = 4, OY = 7;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const plume = mat("7c748c aaa4bc d0ccdc eeeaf4 ffffff", noise(0.3, 0.05));
  const black = mat("08060c 16121e 262034 3c3652 5c587c");
  const leg = mat("5a0c14 98181c d02c28 f05038 ff8c68");
  const twig = ["4a2420", "8a4a2a", "3a1c1e", "b86e38", "6e3824"].map((c, i) => mat(["2a1214 4a2420 6e3824 8a4a2a", "4a2420 8a4a2a b86e38 e09c5a", "1c0c10 3a1c1e 5e2f22 7a4028", "5e2f22 9c5a2c c88848 f0c078", "3a1c1e 6e3824 9c5a2c b86e38"][i]));
  const nestBack = part(() => {
    ell(34, 56, 27, 7, BROWN, { b: -0.06 });
    for (let k = 0; k < 40; k++) {
      const a = rnd(k, 1) * 6.28, x = 34 + Math.cos(a) * 24 * rnd(k, 2), y = 55 + Math.sin(a) * 5.4 * rnd(k, 3);
      line(x - 3, y - 0.6 + rnd(k, 4) * 1.6, x + 3, y, k % 2 ? "8a4a2a" : "2a1214", 1, { on: true });
    }
  });
  const legs = part(() => {
    for (const [x, b] of [[37, -0.1], [45, 0.08]]) {
      seg(x, 40, x - 2, 48, 1.4, 1.3, leg, { b }); seg(x - 2, 48, x - 1, 55, 1.3, 1.3, leg, { b });
      ell(x - 2, 48, 1.9, 1.9, leg, { b: b + 0.1 });
      for (let y = 49.6; y < 55; y += 1.5) line(x - 2.6, y, x - 0.6, y - 0.2, "98181c", 1, { on: true });
    }
  });
  const flight = part(() => {
    poly([[42, 29], [55, 32], [63, 42], [58, 42], [59, 46], [52, 44], [44, 42]], black, { v: (x, y) => 0.66 - (y - 29) * 0.03 });
    for (const [a, b, c, d] of [[46, 33, 61, 41], [46, 37, 57, 44], [48, 31, 57, 35], [45, 40, 51, 43]]) { line(a, b, c, d, "5c587c", 1); line(a, b + 1.2, c - 1, d + 1, "08060c", 1, { on: true }); }
  });
  const trunk = part(() => {
    ell(39, 33, 16, 11, plume);
    for (const [a, b, c, d] of [[34, 34, 50, 39], [37, 37.4, 48, 42], [36, 30, 52, 35], [32, 39, 40, 42]]) path([[a, b], [(a + c) / 2, (b + d) / 2 + 1.4], [c, d]], "b0aac4", 1, { on: true });
    for (let k = 0; k < 18; k++) { const x = 27 + rnd(k, 5) * 16, y = 27 + rnd(k, 6) * 13; path([[x - 1, y], [x, y + 0.8], [x + 1.2, y]], "c4c0d4", 1, { on: true }); }
  });
  const nestFront = part(() => {
    for (let k = 0; k < 60; k++) {
      const x = 9 + (k * 17) % 46 + rnd(k, 7) * 2, y = 52 + (k * 7) % 9, dx = 5 + (k % 4) * 2, dy = (k % 5) - 2;
      seg(x - dx / 2, y - dy / 2, x + dx, y + dy * 0.8, 0.95, 0.75, twig[k % 5]);
    }
    line(5, 53, 14, 57, "b86e38", 2); line(54, 58, 62, 52, "8a4a2a", 2); line(8, 60, 2.8, 58, "6e3824", 2);
    for (const [x, y] of [[16, 55], [38, 59], [50, 54]]) { seg(x, y, x + 4, y - 1.4, 1.1, 0.4, CREAM); line(x, y, x + 3.4, y - 1.2, "8c7480", 1); }
  });
  function scene(f) {
    const ease = v => v * v * (3 - 2 * v);
    const bend = f < 10 ? 0 : f < 20 ? ease((f - 10) / 10) : f < 36 ? 1 : f < 46 ? 1 - ease((f - 36) / 10) : 0;
    const clack = (f >= 20 && f < 36 && f % 4 < 2) || (f < 8 && f % 4 < 2);
    const lerp = (a, b) => a + (b - a) * bend;
    const mx = lerp(20, 25), my = lerp(27, 18), hx = lerp(21, 33), hy = lerp(14, 12);
    put(nestBack); put(legs); put(flight); put(trunk);
    draw(() => {
      seg(31, 34, mx, my, 5, 3.2, plume);
      seg(29, 33, mx, my, 5.5, 3.2, plume, { b: 0.04 });
      seg(mx, my, hx, hy, 3.2, 3.2, plume, { b: 0.04 });
      path([[30, 37], [mx + 1.4, my + 3], [hx + 1, hy + 3]], "aaa4bc", 1, { on: true });
      ell(hx, hy, 5, 4.6, plume, { b: 0.06 });
    });
    const ang = lerp(Math.PI * 0.9, -Math.PI * 0.16), bx = Math.cos(ang), by = Math.sin(ang);
    const openA = clack ? 0.2 : 0.03;
    for (const [turn, len, th] of [[-openA, 17, 2.1], [openA, 15, 1.4]]) {
      const a = ang + turn, c = Math.cos(a), s = Math.sin(a);
      draw(() => { seg(hx + bx * 4, hy + by * 4, hx + c * len, hy + s * len, th, 0.5, black, { b: 0.1 }); line(hx + c * 6, hy + s * 6 - 0.7, hx + c * (len - 4), hy + s * (len - 4) - 0.5, "8a86a8", 1, { on: true }); });
    }
    draw(() => { ell(hx + bx * 2, hy - 1, 3, 2.6, RED); ell(hx + bx * 2, hy - 1, 1.5, 1.5, "0c0608"); dot(hx + bx * 2 - 0.6, hy - 1.7, 0.55, "ffffff"); });
    put(nestFront);
    if (clack) {
      const x = hx + bx * 17, y = hy + by * 17;
      for (const s of [-1, 1]) {
        const px = -by * s, py = bx * s;
        for (const k of [-2, 2]) for (let u = 0; u <= 1; u += 0.34) glint(x + px * (4 + u * 2) + bx * k * (1 + u * 0.8), y + py * (4 + u * 2) + by * k * (1 + u * 0.8), "3468c8", 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return oriental_stork_hi;
},
function(){
const japanese_bell_cricket_hi = (() => {
  // スズムシ　12fps・48コマ
  const S = 74, OX = 2, OY = 3;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const chit = mat("0c0608 1c0c10 3a1c1e 5e2f22 8a5030 c08c58", noise(0.25, 0.09));
  const dark = mat("08040a 160a0e 2a1418 452620 6a3c28");
  const wingm = mat("3a1c14 6a3818 9c5c24 c8842c e8ac48 ffd478 fff0b8", noise(0.3, 0.1));
  const wingb = mat("2a1210 4a2414 7a421c ac6c28 d49440 f8c068", noise(0.3, 0.1));
  const legSet = (dy, m, hi) => part(() => {
    seg(38, 46 + dy, 52, 34 + dy, 3.4, 2, m); line(40, 43 + dy, 50, 34.6 + dy, hi, 1, { on: true });
    for (let k = 1; k < 5; k++) line(40 + k * 2.6, 45.6 + dy - k * 2.3, 42 + k * 2.6, 46 + dy - k * 2.3, "0c0608", 1, { on: true });
    seg(52, 34 + dy, 60, 57 + dy, 1.4, 1.1, m); line(60, 57 + dy, 64, 59 + dy, "1c0c10", 2);
    for (let k = 1; k < 5; k++) line(52 + k * 1.6, 34 + dy + k * 4.6, 54 + k * 1.6, 33.4 + dy + k * 4.6, "1c0c10", 1);
    seg(27, 47 + dy, 21, 53 + dy, 1.4, 1.2, m); seg(21, 53 + dy, 16, 59 + dy, 1.2, 1, m); line(16, 59 + dy, 12, 59 + dy, "1c0c10", 2);
    seg(33, 49 + dy, 33, 55 + dy, 1.4, 1.2, m); seg(33, 55 + dy, 38, 61 + dy, 1.2, 1, m); line(38, 61 + dy, 42, 61 + dy, "1c0c10", 2);
  });
  const farLegs = legSet(-3, dark, "452620"), nearLegs = legSet(0, chit, "c08c58");
  const wing = (cx, cy, rx, ry, m, hi, lo) => part(() => {
    ell(cx, cy, rx, ry, m);
    poly([[31, 43], [cx - rx + 2, cy + 3], [cx + rx - 4, cy + 7]], m, { v: () => 0.46 });
    ell(cx, cy, rx - 1.2, ry - 1.2, m, { b: 0.08 });
    for (let k = 0; k < 8; k++) {
      const a = Math.PI * (1.05 + k * 0.13);
      const ex = cx + Math.cos(a) * (rx - 1.4), ey = cy + Math.sin(a) * (ry - 1.4);
      path([[32, 41], [(32 + ex) / 2 - 1, (41 + ey) / 2 - 1], [ex, ey]], lo, 1, { on: true });
      line(32.6, 40, ex + 0.6, ey + 0.6, hi, 1, { on: true });
    }
    for (let k = -2; k <= 2; k++) path([[cx - rx * 0.6, cy + k * 4 + 1], [cx, cy + k * 4 - 2], [cx + rx * 0.6, cy + k * 4 + 1]], lo, 1, { on: true });
    ell(cx + 3, cy - 1, 5, 4, lo, { on: true }); ell(cx + 3, cy - 1, 4, 3.1, m, { b: 0.2 });
    path([[cx + 0.4, cy - 2.4], [cx + 2.6, cy - 3.2], [cx + 4.4, cy - 2.8]], "fff0b8", 2);
  });
  const w1 = wing(47, 27, 15, 14, wingb, "f8c068", "4a2414"), w2 = wing(36, 23, 14, 16, wingm, "fff0b8", "6a3818");
  const abdomen = part(() => {
    ell(41, 46, 18, 9, chit);
    for (const x of [36, 42, 48, 54]) { path([[x, 38], [x - 0.4, 46], [x - 3, 54]], "0c0608", 2, { on: true }); path([[x + 1.4, 39], [x + 1, 46], [x - 1.4, 53]], "8a5030", 1, { on: true }); }
    seg(55, 49, 64, 47, 1.2, 0.5, chit); seg(54, 51, 62, 55, 1.2, 0.5, chit);
  });
  const thorax = part(() => {
    ell(26, 44, 8, 8, chit, { b: 0.05 });
    path([[22, 39.6], [27, 37.6], [31, 40]], "c08c58", 2, { on: true });
    line(30, 38, 32, 49, "0c0608", 2, { on: true });
  });
  const head = part(() => {
    ell(16, 44, 7, 7.5, chit);
    ell(14, 42, 3, 3, "0c0608"); dot(13, 41, 0.9, "ffffff"); dot(15, 43.2, 0.55, "5c587c");
    path([[11.6, 39], [15, 37.4], [19, 38.6]], "c08c58", 1, { on: true });
    seg(12, 49, 9, 53, 1, 0.6, CREAM); seg(15, 49, 14, 53.4, 0.9, 0.5, CREAM);
  });
  function scene(f) {
    const chirp = f % 24 < 18, q = chirp ? (f % 2 ? 1 : -1) : 0, raise = chirp ? 0 : 3;
    put(farLegs); put(w1, q, raise - q); put(w2, -q, raise + q); put(abdomen); put(thorax); put(head); put(nearLegs);
    const sw = wob(f, 2);
    for (const pts of [[[14, 37], [8, 27], [5 + sw, 17], [7 + sw * 2, 8], [13 + sw * 2, 4]], [[18, 37], [17, 24], [20 + sw, 12], [27 + sw * 2, 5]]]) {
      draw(() => path(pts, "fff6e6", 2));
    }
    if (chirp) {
      const r = Math.floor((f % 6) / 2);
      for (const [x, y, d] of [[55, 13, 1], [24, 24, -1]]) {
        for (let k = 0; k <= r; k++) {
          const R = 3 + k * 3;
          for (let a = -0.7; a <= 0.7; a += 0.14) {
            const px = x + d * Math.cos(a) * R, py = y + Math.sin(a) * R - (d > 0 ? k : 0);
            glint(d > 0 ? px : px - 1, d > 0 ? py : py - 3, k === r ? "52a0ea" : "3468c8", 2);
          }
        }
      }
      const ny = 27 - (f % 12) / 3;
      draw(() => { ell(59, ny, 2.6, 2, BLUE); line(61.2, ny, 61.2, ny - 6, "3468c8", 3); path([[61.4, ny - 6], [63, ny - 5], [64, ny - 3]], "52a0ea", 2); });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return japanese_bell_cricket_hi;
},
function(){
const weevil_hi = (() => {
  // ゾウムシ　12fps・48コマ
  const S = 76, OX = 4, OY = 5;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const shell = mat("06202a 0a3c48 0e606c 189094 2cc0b4 70e8cc d8fff0", grit(0.08));
  const limb = mat("06202a 0e4a58 14808a 22b8b4 6ce4d4");
  const nut = mat("4a2008 8a4a10 bc741c e4a030 fcc850 ffe490 fff8c8", noise(0.08, 0.08));
  const cup = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a", noise(0.4, 0.1));
  const acorn = part(() => {
    ell(31, 52, 25, 11, nut);
    poly([[4, 50], [9, 48], [9, 55]], cup);
    for (const [a, b, c] of [[46, 55, 57], [49, 58.4, 61], [56, 47.6, 45]]) path([[9, a], [24, b], [44, c]], "bc741c", 1, { on: true });
    path([[12, 47], [18, 44], [27, 43]], "fff8c8", 3, { on: true }); dot(14, 49, 1, "fff8c8", { on: true });
  });
  const cap = part(() => {
    ell(52, 51, 10, 12, cup);
    for (let j = 0; j < 8; j++) for (let k = 0; k < 6; k++) {
      const x = 43 + k * 4 + (j & 1) * 2, y = 40.6 + j * 3;
      ell(x, y, 2.2, 1.8, cup, { on: true, b: 0.1 - (x - 46) * 0.018 - (y - 48) * 0.012 });
      path([[x - 1.6, y + 0.8], [x, y + 1.7], [x + 1.6, y + 0.8]], "1c0c10", 1, { on: true });
    }
    seg(60, 49, 65, 45, 1.7, 1.1, cup);
  });
  const leg = (x0, y0, kx, ky, fx, fy, b) => part(() => {
    seg(x0, y0, kx, ky, 2.1, 1.5, limb, { b }); seg(kx, ky, fx, fy, 1.5, 1, limb, { b });
    ell(kx, ky, 1.8, 1.8, limb, { b: b + 0.1 });
    line(fx, fy, fx - 3, fy, "0e4a58", 2); line(fx - 3, fy, fx - 3.6, fy + 1.2, "06202a", 1);
  });
  const far = [], near = [];
  for (let s = -2; s <= 2; s++) {
    far[s + 2] = [leg(28, 33, 23 - s, 31, 22 - s, 42, -0.18), leg(36, 35, 36 + s, 33, 33 + s, 42, -0.18), leg(47, 33, 56 - s, 31, 58 - s, 41, -0.18)];
    near[s + 2] = [leg(29, 34, 22 + s, 39, 17 + s, 44, 0.06), leg(39, 37, 39 - s, 42, 34 - s, 46, 0.06), leg(49, 35, 54 + s, 39, 50 + s, 45, 0.06)];
  }
  const elytra = part(() => {
    ell(43, 24, 17, 15, shell);
    for (const off of [-10, -6, -2, 1.6, 5, 8, 11.4]) {
      const pts = [];
      for (let x = 27; x <= 59; x += 2) { const u = (x - 43) / 17; pts.push([x, 24 + off * Math.sqrt(Math.max(0, 1 - u * u)) + u * 2]); }
      path(pts, "0a3c48", 1, { on: true });
      for (let x = 29; x <= 58; x += 2.6) { const u = (x - 43) / 17; dot(x, 24 + off * Math.sqrt(Math.max(0, 1 - u * u)) + u * 2 + 1.3, 0.45, "70e8cc", { on: true }); }
    }
    ell(37, 16, 3.8, 2.6, "d8fff0", { on: true }); ell(36.4, 15.6, 2, 1.3, "ffffff", { on: true });
    for (const [x, y] of [[46, 19], [52, 25], [42, 30], [49, 33], [33, 25]]) { ell(x, y, 1.3, 0.9, "b4e46a", { on: true }); dot(x + 0.8, y + 0.5, 0.5, "ffe490", { on: true }); }
    path([[52, 33], [57, 28], [58.6, 22]], "6ce4d4", 2, { on: true });
  });
  const collar = part(() => {
    ell(27, 29, 8, 8.5, shell);
    for (let k = 0; k < 14; k++) dot(21 + rnd(k, 1) * 12, 23 + rnd(k, 2) * 12, 0.45, "70e8cc", { on: true });
    ell(25, 24.4, 1.8, 1.2, "ffffff");
  });
  const face = part(() => {
    ell(21, 29, 6.5, 6.5, shell, { b: 0.04 });
    ell(20, 28, 3, 3, "0c0608"); dot(19, 26.8, 1, "ffffff"); dot(21.2, 29.4, 0.55, "3c8c94");
  });
  function scene(f) {
    const nose = wob(f, 3), step = Math.round(wob(f, 6) * 2), bob = Math.round(Math.abs(wob(f, 6)));
    put(acorn); put(cap);
    far[step + 2].forEach(s => put(s));
    put(elytra, 0, -bob); put(collar, 0, -bob);
    const tipx = 5 - nose * 0.5, tipy = 37 + nose * 7, mx = 11, my = 28 + nose * 3;
    draw(() => {
      seg(19, 29 - bob, mx, my, 3.4, 2.4, limb); seg(mx, my, tipx, tipy, 2.4, 1.7, limb);
      path([[18, 26.6 - bob], [mx, my - 1.2], [tipx + 0.8, tipy - 1.2]], "6ce4d4", 1, { on: true });
      ell(tipx, tipy, 1.9, 1.9, "0e4a58"); dot(tipx - 0.5, tipy - 0.5, 0.5, "6ce4d4");
    });
    put(face, 0, -bob);
    for (const [ex, ey, kx, ky] of [[10, 14 + nose * 2, 3 + nose, 18 + nose * 3], [17, 10 + nose * 2, 11, 6 + nose * 2]]) {
      draw(() => { seg(mx + 2, my - 1, ex, ey, 0.8, 0.8, limb, { b: -0.1 }); seg(ex, ey, kx, ky, 0.8, 0.8, limb); ell(kx, ky, 2.4, 2.4, shell, { b: 0.1 }); dot(kx - 0.8, ky - 0.8, 0.6, "d8fff0"); });
    }
    near[step + 2].forEach(s => put(s));
    if (f % 16 < 6) sparkle(54, 10, 2, "6ce4d4", "d8fff0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return weevil_hi;
},
function(){
const sea_pen_hi = (() => {
  // ウミエラ　12fps・48コマ
  const S = 74, OX = 3, OY = 2;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const frond = mat("5a1c14 8a3014 c04c1c ec7420 ff9c34 ffc866 fff0b8", noise(0.35, 0.09));
  const stem = mat("6a2414 a84418 e06c20 ff9c34 ffc866 ffe8a8", grit(0.07));
  const sand = mat("6e4228 9c6438 c88c50 e8b470 fcd898 fff0cc", grit(0.18));
  const LEN = [11, 15, 19, 21, 23, 23, 21, 17, 12];
  const bend = (y, f) => { const u = (56 - y) / 50; return 34 + wob(f, 2, -u * 2.2) * 4.5 * u; };
  // 枝は形ごとに作り置き（右向き・左向き × 反り5段階）
  const fronds = LEN.map((len, k) => [-1, 1].map(d => [-2, -1, 0, 1, 2].map(w => part(() => {
    const x0 = 34, y = 14 + k * 4.4;
    const mx = x0 + d * len * 0.6, my = y - len * 0.12 + w * 0.5;
    const ex = x0 + d * len, ey = y - len * 0.42 + w;
    for (let n = 3; n < len - 1; n += 2.6) {
      const u = n / len, px = x0 + d * n, py = y - len * 0.42 * u * u + w * u;
      seg(px, py + 1, px + d * 2, py - 2.8, 1.1, 0.4, frond, { b: -0.02 });
    }
    seg(x0, y + 2, mx, my, 2.5, 2.3, frond);
    seg(mx, my, ex, ey, 2.3, 0.7, frond, { b: 0.05 });
    path([[x0 + d * 2, y + 0.8], [mx, my - 1], [ex, ey]], "ffe8a8", 1, { on: true });
    path([[x0 + d * 3, y + 3.6], [mx, my + 1.6]], "8a3014", 1, { on: true });
    for (let n = 4; n < len - 2; n += 3) {
      const u = n / len;
      dot(x0 + d * n, y - len * 0.42 * u * u + 0.8 + w * u, 0.45, "fff0b8", { on: true });
    }
  }))));
  const shaft = f => part(() => {
    for (let y = 58; y >= 9; y -= 2) {
      const r = y > 46 ? 3.6 : 1.4 + (y - 9) / 37 * 1.8;
      const r2 = y - 2 > 46 ? 3.6 : 1.4 + (y - 11) / 37 * 1.8;
      seg(bend(y, f), y, bend(y - 2, f), y - 2, r, r2, stem);
    }
    for (let y = 56; y > 12; y -= 3.4) { dot(bend(y, f) - 0.8, y, 0.55, "fff0b8", { on: true }); line(bend(y, f) - 2, y + 1.6, bend(y, f) + 2.4, y + 1, "c04c1c", 1, { on: true }); }
    ell(bend(8, f), 9, 2.8, 3.8, stem, { b: 0.14 }); dot(bend(8, f) - 0.8, 7.6, 0.7, "fffce8");
  });
  const shafts = [];
  for (let f = 0; f < 24; f++) shafts[f] = shaft(f * 2);
  const bed = part(() => {
    ell(34, 61, 22, 5, sand, { v: (x, y) => 0.62 - (y - 61) * 0.06 - (x - 34) * 0.006 });
    for (let k = 0; k < 40; k++) dot(14 + rnd(k, 1) * 40, 57.6 + rnd(k, 2) * 6.6, 0.4 + rnd(k, 3) * 0.4, k % 3 ? "9c6438" : "fff0cc", { on: true });
    ell(17, 59, 3, 2, GRAY); ell(50, 60, 2.8, 2.1, PINK);
    for (let k = -2; k <= 2; k++) line(50, 61.6, 50 + k * 1.3, 58.6, "a8346a", 1, { on: true });
  });
  function scene(f) {
    for (let k = 8; k >= 0; k--) {
      const y = 14 + k * 4.4, len = LEN[k], glow = (Math.floor(f / 3) + k) % 8;
      const dx = Math.round((bend(y, f) - 34) * Z) / Z;
      [-1, 1].forEach((d, i) => {
        const w = wob(f, 3, -k * 0.6 + (d > 0 ? 1.2 : 0)) * 2;
        put(fronds[k][i][Math.round(w) + 2], dx, 0);
        if (glow < 2) for (let u = 0.45; u < 0.95; u += 0.1) glint(34 + dx + d * len * u, y - len * 0.42 * u * u - 0.6 + w * u, "fffce8", 2);
        if (glow === 0) sparkle(34 + dx + d * len, y - len * 0.42 + w - 1, 1, "ffe870");
      });
    }
    put(shafts[f >> 1]); put(bed);
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 11) % 48;
      const x = [8, 59, 12, 55, 6][k], y = [44, 36, 20, 8, 56][k] - t / 6;
      if (t < 30) {
        glint(x, y, "22b8b4", 3); glint(x - 0.3, y - 0.3, "d0fff4", 2);
        if (t % 10 < 5) { glint(x - 1.2, y, "52a0ea", 2); glint(x + 1.2, y, "52a0ea", 2); glint(x, y - 1.2, "52a0ea", 2); glint(x, y + 1.2, "52a0ea", 2); }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return sea_pen_hi;
},
function(){
const glyptodon_hi = (() => {
  // グリプトドン　12fps・48コマ
  const S = 76, OX = 4, OY = 2;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const hide = mat("24100c 4a2414 6e3a1c 985828 c07c38 e4a858 fcd488", crumbT(0.09));
  const armor = mat("1c0c10 3c1c14 64361a 8c5424 b47830 dca44c f8d480 fff0bc", grit(0.09));
  const bone = mat("8c6c5c bca088 e0cca8 f6e8cc fffaea");
  const tailPart = tq => {
    const tail = tq / 3, ex = 60, ey = 27 + tail * 6;
    return part(() => {
      seg(46, 42, 55, 43 + tail * 2, 5.5, 4, hide);
      seg(55, 43 + tail * 2, ex, ey, 4, 3, hide);
      for (let u = 0.15; u < 1; u += 0.28) line(46 + u * 9 - 1, 37 + u * 3 + tail * u, 46 + u * 9 + 1, 48 + u * 1 + tail * u, "4a2414", 2, { on: true });
      for (const [dx, dy] of [[-5, -5], [3, -6], [5.4, 1], [1, 6], [-6, 3]]) {
        poly([[ex + dy * 0.38, ey - dx * 0.38], [ex + dx * 1.18, ey + dy * 1.18], [ex - dy * 0.38, ey + dx * 0.38]], bone, { v: () => 0.62 - (dx + dy) * 0.035 });
        line(ex + dx * 0.5, ey + dy * 0.5, ex + dx * 1.05, ey + dy * 1.05, "fffaea", 1);
      }
      ell(ex, ey, 4.9, 4.9, armor, { b: 0.05 });
      for (const [a, b] of [[-1.8, -1.6], [1.6, -0.6], [-0.6, 1.8], [-2.6, 1], [1.4, -2.8]]) { ell(ex + a, ey + b, 1.1, 1.1, "8c5424", { on: true }); dot(ex + a - 0.3, ey + b - 0.3, 0.6, "f8d480"); }
    });
  };
  const tails = [];
  for (let q = -3; q <= 3; q++) tails[q + 3] = tailPart(q);
  const legPart = (list, b) => part(() => {
    for (const x of list) {
      poly([[x, 46], [x + 8, 46], [x + 8, 59], [x, 59]], hide, { v: cyl(x, x + 8, b) });
      ell(x + 3.6, 59, 5, 3, hide, { b: b + 0.08 });
      for (const k of [0, 3, 6]) { ell(x + k + 0.6, 61, 1.3, 1.1, bone); }
      for (let y = 49; y < 57; y += 2.6) path([[x + 1.4, y], [x + 4, y + 0.8], [x + 6.6, y]], "4a2414", 1, { on: true });
    }
  });
  const farLegs = legPart([21, 47], -0.2), nearLegs = legPart([14, 39], 0.04);
  const headPart = out => part(() => {
    const hx = 16 - out;
    seg(22, 42, hx, 40, 6.5, 6, hide);
    ell(hx, 40, 8.5, 8, hide, { b: 0.09 });
    ell(hx - 3, 44, 5.4, 4.2, hide, { b: 0.04 });
    poly([[hx - 4, 33.4], [hx + 3, 29.6], [hx + 8, 36], [hx + 2, 36.6]], armor, { b: 0.04 });
    for (const [a, b] of [[-1, 33.6], [2.6, 32.4], [4.6, 35], [1, 35]]) { ell(hx + a, b, 1.3, 1, "8c5424", { on: true }); dot(hx + a - 0.3, b - 0.3, 0.55, "fff0bc", { on: true }); }
    ell(hx - 2, 39.4, 2.4, 2.6, "1c0c10"); dot(hx - 2.8, 38.4, 0.8, "ffffff"); dot(hx - 1.4, 40.6, 0.45, "8c5424");
    path([[hx - 5, 36.6], [hx - 2, 35.8], [hx + 1, 37]], "4a2414", 2, { on: true });
    ell(hx - 6.8, 43, 0.9, 0.7, "24100c"); line(hx - 7, 46, hx - 1, 45.6, "24100c", 2);
    path([[hx + 4, 43], [hx + 6, 45.4], [hx + 9, 46.4]], "6e3a1c", 1, { on: true });
  });
  const heads = [0, 1, 2, 3, 4, 5].map(headPart);
  const shell = part(() => {
    area(18, 8, 54, 52, (lx, ly, x, y) => {
      const u = (lx - 36) / 18, ny = (ly - 34) / (ly < 34 ? 24 : 22), q = u * u + ny * ny;
      if (q >= 1 || ly > 47 + 3 * (1 - u * u)) return 0;
      let v = lt(u, ny, Math.sqrt(1 - q));
      const wx = Math.asin(u) * 17, wy = Math.asin(cl(ny, -1, 1)) * 20;
      const row = Math.round(wy / 5.4), col = Math.round((wx - (row & 1) * 3) / 6);
      const dx = wx - col * 6 - (row & 1) * 3, dy = wy - row * 5.4;
      const d = Math.max(Math.abs(dx), Math.abs(dy) * 0.9 + Math.abs(dx) * 0.45);
      if (d > 2.55) v -= 0.34;
      else if (d > 2 && dx + dy < 0) v += 0.14;
      else if (d < 1.2) v += dx + dy < 0 ? 0.17 : 0.04;
      else if (d < 1.6) v -= 0.14;
      return paint(armor, v, lx, ly, x, y);
    });
    for (let x = 19; x <= 53; x += 5) {
      const u = (x - 36) / 18;
      ell(x, 46 + 3 * (1 - u * u), 3, 2.6, bone, { b: -0.04 });
      dot(x - 0.8, 45.2 + 3 * (1 - u * u), 0.7, "fffaea");
    }
    path([[22.4, 22], [25, 17], [29, 13.6]], "fff0bc", 3, { on: true });
  });
  function scene(f) {
    const out = Math.round(2.5 + 2.5 * wob(f, 1, -Math.PI / 2) + 0.5);
    put(tails[Math.round(wob(f, 2) * 3) + 3]); put(farLegs); put(heads[Math.min(5, out)]); put(nearLegs); put(shell);
    if (f % 24 < 8) sparkle(45, 11, 2, "ffe870");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return glyptodon_hi;
},
function(){
const iguanodon_hi = (() => {
  // イグアノドン　12fps・48コマ
  const S = 74, OX = 2, OY = 1;
  const size = 164, Z = size / S, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), sc = new Uint32Array(size * size);
  const post = [], back = [];
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const memo = {};
  function hex(h) {
    if (typeof h === "number") return h;
    if (memo[h] === undefined) { const n = parseInt(h, 16); memo[h] = pack(n >> 16, n >> 8, n); }
    return memo[h];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixc(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  function mat(s, tex, d) {
    const src = s.split(" ").map(hex), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mixc(src[k], src[k + 1], f - k);
    }
    return { r, tex, d: d === undefined ? 0.07 : d };
  }
  function tx(m, tex) { return { r: m.r, tex, d: m.d }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function paint(m, v, lx, ly, x, y, t, s) {
    if (typeof m !== "object") return hex(m);
    if (m.tex) v += m.tex(lx, ly, x, y, t, s);
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * m.d) * 11 + 0.5);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 質感
  const noise = (sc1, a) => (lx, ly, x, y) => (vn(x * sc1, y * sc1) - 0.5) * a;
  const grit = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a + (vn(x * 0.16, y * 0.16) - 0.5) * a * 0.8;
  const woodT = a => (lx, ly, x, y) => Math.sin(y * 0.9 + vn(x * 0.05, y * 0.14) * 9) * a + (vn(x * 0.3, y * 0.9) - 0.5) * a;
  const furT = a => (lx, ly, x, y) => (vn((x + y * 0.25) * 0.55, y * 0.13) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.3;
  const clothT = a => (lx, ly, x, y) => ((x + y) & 1 ? a : -a) * 0.35 + (vn(x * 0.12, y * 0.12) - 0.5) * a * 1.4;
  const crumbT = a => (lx, ly, x, y) => { const n = vn(x * 0.42, y * 0.42); return n > 0.68 ? a : n < 0.3 ? -a : (h2(x, y) - 0.5) * a * 0.6; };

  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  const cyl = (x0, x1, b) => lx => { const n = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) + (b || 0); };

  // 16bit版と同じ座標系で描く
  function area(x0, y0, x1, y1, fn, on) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z) - 1), xb = Math.min(size - 2, Math.ceil((x1 + OX + 0.5) * Z) + 1);
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z) - 1), yb = Math.min(size - 2, Math.ceil((y1 + OY + 0.5) * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (on && !sc[i]) continue;
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (!c) continue;
        sc[i] = c;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  const NO = {};
  function ell(cx, cy, rx, ry, m, o) {
    o = o || NO;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      const v = o.v ? o.v(lx, ly) : lt(nx, ny, Math.sqrt(1 - q));
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || NO;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const s = ((lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      return paint(m, lt(-dy / len * s, dx / len * s, Math.sqrt(Math.max(0, 1 - s * s))) + (o.b || 0), lx, ly, x, y, t, s);
    }, o.on);
  }
  function poly(p, m, o) {
    o = o || NO;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const v = o.v ? o.v(lx, ly) : 0.86 - 0.28 * (lx - a) / (e - a || 1) - 0.34 * (ly - b) / (f - b || 1);
      return v <= -9 ? 0 : paint(m, v + (o.b || 0), lx, ly, x, y);
    }, o.on);
  }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w, o) {
    const r = Math.max(0.62, (w || 1) / 2) / Z, col = hex(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly;
      return px * px + py * py <= r * r ? col : 0;
    }, o && o.on);
  }
  function path(p, c, w, o) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, w, o); }
  function dot(x, y, r, c, o) { const col = hex(c); ell(x, y, r, r, col, o); }

  function ink(c) { return pack(20 + (c & 255) * 0.24, 10 + ((c >> 8) & 255) * 0.19, 30 + ((c >> 16) & 255) * 0.23); }
  // 描いたものを部品として切り出す（周りに境界線の情報を持たせる）
  function part(fn) {
    bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return null;
    const x = bx0 - 1, y = by0 - 1, w = bx1 - bx0 + 3, h = by1 - by0 + 3;
    const c = new Uint32Array(w * h), r = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y + j) * size + x + i;
      c[j * w + i] = sc[k]; sc[k] = 0;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (c[k]) continue;
      const n = (i > 0 && c[k - 1]) || (i < w - 1 && c[k + 1]) || (j > 0 && c[k - w]) || (j < h - 1 && c[k + w]);
      if (n) r[k] = ink(n);
    }
    return { x, y, w, h, c, r };
  }
  // dx,dy は16bit版の画素単位。row は行ごとの横ずれ（画面画素）
  function put(s, dx, dy, row) {
    if (!s) return;
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let j = 0; j < s.h; j++) {
      const y = s.y + j + oy;
      if (y < 1 || y > size - 2) continue;
      const x0 = s.x + ox + (row ? row(s.y + j) : 0);
      for (let i = 0; i < s.w; i++) {
        const x = x0 + i, k = j * s.w + i;
        if (x < 1 || x > size - 2) continue;
        const t = y * size + x;
        if (s.c[k]) fb[t] = s.c[k];
        else if (s.r[k] && fb[t]) fb[t] = s.r[k];
      }
    }
  }
  function draw(fn) { put(part(fn)); }
  function glint(x, y, c, w) { post.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function aura(x, y, c, w) { back.push([0, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, w || 2, hex(c)]); }
  function sparkle(x, y, r, c, c2) { post.push([1, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, Math.round((r + 0.4) * Z), hex(c), hex(c2 || "ffffff")]); }
  function puff(x, y, r) { post.push([2, (x + OX + 0.5) * Z, (y + OY + 0.5) * Z, r * Z]); }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24, s = Math.sin(t * Math.PI);
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1 + s * 1.5);
    puff(x + Math.sin(t * 6.283 + 1.7) * 2.2, y - t * rise + 3.4, 0.45 + s * 0.6);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));
  const rnd = (k, a) => h2(k * 7 + 3, (a || 0) * 13 + 5);

  function set(x, y, c, empty) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!empty || !data[i]) data[i] = c;
  }
  const PF = [hex("8f8aac"), hex("c4c0da"), hex("e6e4f4"), hex("ffffff")];
  function fx(q, empty) {
    const x = Math.round(q[1]), y = Math.round(q[2]);
    if (q[0] === 0) {
      const w = q[3], h = w >> 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - h + i, y - h + j, q[4], empty);
    } else if (q[0] === 1) {
      const r = q[3];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r / 2 ? q[4] : q[5];
        set(x + k, y, c); set(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, q[5]);
      set(x - 2, y - 2, q[4]); set(x + 2, y - 2, q[4]); set(x - 2, y + 2, q[4]); set(x + 2, y + 2, q[4]);
    } else {
      const r = q[3], R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d > r) continue;
        const l = (i + j) / r;
        set(x + i, y + j, d > r - 1.1 ? PF[l > 0 ? 0 : 1] : l > 0.55 ? PF[1] : l < -0.5 ? PF[3] : PF[2]);
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of back) fx(q, true);
    for (const q of post) fx(q, false);
    ctx.putImageData(img, 0, 0);
  }

  // 素材の色（暗い順）
  const RED = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8");
  const ORG = mat("4a1810 8a3014 bd4c1c ea7424 ff9c32 ffc25a ffe6a8");
  const GOLD = mat("4a2808 8a5412 cf8d1e f5b52c ffd850 ffee8c fffbe0");
  const WOOD = mat("2a1214 4a2420 6e3824 8a4a2a b86e38 e09c5a f8d098", woodT(0.07));
  const BROWN = mat("1c0c10 3a1c1e 5e2f22 8a4a2a b86e38 e09c5a");
  const GREEN = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a e8ffa8");
  const BLUE = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff");
  const TEAL = mat("08262e 0e4a58 14808a 22b8b4 6ce4d4 d0fff4");
  const PINK = mat("5a1840 a8346a e0608c ff96b4 ffd0dc fff0f4");
  const GRAY = mat("17121c 38323f 5a5468 85809a b4b0c4 dcdae6 f8f6ff");
  const INK = mat("0c0810 1c1420 2e2434 463a52 6a5c78");
  const SKIN = mat("7a3e34 a85c48 d98c68 f2ac80 ffd0a4 ffe4c4 fff4e4");
  const CREAM = mat("8c7480 b9a5a8 d9c9bf f3e6d2 fff6e6 ffffff");

  // ここから作品
  const scale = (lx, ly, x, y) => {
    const row = Math.floor(y / 3), u = (x + (row & 1) * 2) % 4;
    return (y % 3 === 0 && u !== 0 ? -0.07 : u === 1 && y % 3 === 1 ? 0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.16;
  };
  const green = mat("0c241c 17402c 246834 379a3a 62c044 a2e05c e4fca0", scale);
  const under = mat("7a5c18 ac8c24 d8bc38 f4dc60 fff098 fffcd0", noise(0.3, 0.08));
  const claw = mat("8c7480 b9a5a8 e4d8c0 fff6e6 ffffff");
  const tailPart = tq => part(() => {
    const t = tq / 3, p = [[38, 42], [51, 48], [59, 45 + t * 2], [63, 34 + t * 6]];
    seg(38, 42, 51, 48, 8, 5.5, green); seg(51, 48, 59, 45 + t * 2, 5.5, 3, green); seg(59, 45 + t * 2, 63, 34 + t * 6, 3, 0.8, green);
    seg(40, 47, 52, 51.4, 3.4, 2.2, under, { b: -0.14, on: true });
    path([[41, 36], [52, 43], [59, 41 + t * 2], [62.4, 35 + t * 6]], "a2e05c", 1, { on: true });
    for (const [x, y] of [[44, 41], [50, 45], [56, 44]]) { line(x - 1, y - 4, x + 1, y + 3, "17402c", 3, { on: true }); }
  });
  const tails = [];
  for (let q = -3; q <= 3; q++) tails[q + 3] = tailPart(q);
  const legPart = (x, y, b) => part(() => {
    ell(x, y, 8, 10, green, { b });
    seg(x + 1, y + 6, x + 4, y + 13, 4, 2.8, green, { b: b - 0.06 });
    seg(x + 4, y + 13, x + 1, y + 16, 2.8, 2.6, green, { b: b - 0.06 });
    seg(x + 2, y + 17, x - 6, y + 17, 2.6, 2, green, { b });
    for (const d of [-7, -4, -1]) { ell(x + d, y + 18, 1.3, 1, claw, { b: b * 2 }); }
    path([[x - 6, y - 2], [x - 3, y + 4], [x + 3, y + 6]], "17402c", 1, { on: true });
  });
  const farLeg = legPart(42, 43, -0.16), nearLeg = legPart(31, 44, 0.04);
  const arm = (sx, sy, ang, b) => {
    const hx = sx - 14, hy = sy + 4 + ang * 2;
    draw(() => {
      seg(sx, sy, sx - 6, sy + 8, 3.6, 2.8, green, { b });
      seg(sx - 6, sy + 8, hx, hy, 2.8, 2.6, green, { b });
    });
    draw(() => {
      ell(hx, hy, 3.8, 3.6, green, { b: b + 0.06 });
      seg(hx - 2, hy + 1, hx - 5, hy + 3, 1.3, 0.8, green, { b }); dot(hx - 5.2, hy + 3.2, 0.8, "fff6e6");
      seg(hx - 1, hy + 2, hx - 3, hy + 6, 1.3, 0.8, green, { b }); dot(hx - 3.2, hy + 6.2, 0.8, "fff6e6");
    });
    draw(() => {
      const a = -2.1 + ang * 0.5;
      seg(hx + 1, hy - 1, hx + 1 + Math.cos(a) * 8, hy - 1 + Math.sin(a) * 8, 2.3, 0.4, claw, { b: b * 1.5 });
      line(hx + 0.4, hy - 1.8, hx + Math.cos(a) * 6, hy - 1.8 + Math.sin(a) * 6, "ffffff", 1, { on: true });
    });
  };
  const trunkPart = br => part(() => {
    seg(33, 29 + br, 39, 42, 10.5, 12, green);
    seg(33, 29, 25, 17, 8, 5.5, green);
    seg(29, 30, 34, 45, 6.5, 8, under, { on: true });
    seg(28, 27, 21, 19, 4, 3, under, { on: true });
    for (let y = 22; y < 54; y += 3.4) path([[20, y], [28, y + 3], [42, y + 2]].map(q => q), "c8a830", 1, { on: true, });
    seg(37, 23, 46, 39, 2.2, 2.2, "a2e05c", { on: true });
    for (const [x, y] of [[43, 34], [45, 44], [39, 29], [47, 38], [36, 23], [41, 50]]) { ell(x, y, 1.6, 1.3, "246834", { on: true }); dot(x - 0.5, y - 0.6, 0.45, "62c044", { on: true }); }
  });
  const trunks = [trunkPart(-1), trunkPart(0), trunkPart(1)];
  const head = part(() => {
    ell(23, 14, 10, 8, green, { b: 0.04 });
    seg(19, 16, 8, 18, 6, 4, green, { b: 0.04 });
    seg(19, 13.6, 9, 15.2, 2.4, 1.4, "a2e05c", { on: true });
    ell(7, 19, 3.6, 4, claw, { b: -0.04 });
    path([[4.4, 20.6], [8, 21.4], [13, 21], [18, 21.4]], "0c241c", 2);
    ell(10.4, 16.4, 1.1, 0.8, "0c241c");
    for (const [x, y] of [[28, 10], [30, 15], [27, 18], [18, 8]]) { ell(x, y, 1.3, 1, "246834", { on: true }); dot(x - 0.4, y - 0.4, 0.4, "a2e05c", { on: true }); }
    ell(23, 12, 3.8, 3.8, "17402c"); ell(23, 12, 3.1, 3.1, GOLD, { b: 0.08 });
    ell(23, 12.2, 1.4, 1.9, "0c0608"); dot(22, 10.8, 0.8, "ffffff");
    path([[19, 8.4], [23, 6.8], [26.4, 8.2]], "0c241c", 2);
  });
  function scene(f) {
    const tail = wob(f, 2), wave = wob(f, 4), breathe = Math.round(wob(f, 2, 1) * 0.6);
    put(tails[Math.round(tail * 3) + 3]); put(farLeg);
    arm(34, 31, -wave, -0.18);
    put(trunks[breathe + 1]); put(head); put(nearLeg);
    arm(31, 36, wave, 0.08);
    if (f % 12 < 6) sparkle(10, 29, 2, "ffe870");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return iguanodon_hi;
}
]);
