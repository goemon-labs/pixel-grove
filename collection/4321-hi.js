window.pixelBatch("4321-hi",[
function(){
const fireworks_artisan_hi = (() => {
  // 花火職人　12fps・48コマ
  const S = 76, OX = 4, OY = 4;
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
  const coat = mat("080c24 101a40 1b2860 2a4088 3c60b0 6890d8", clothT(0.09));
  const white = mat("8c8ca8 b4b4cc dcdcec f4f4fc ffffff", clothT(0.06));
  const hair = mat("08060c 120e1a 221c30 38304a 5a5074", furT(0.3));
  const shell = mat("5a2c14 8c5424 c08838 e4b458 f8d884 fff4c0", grit(0.15));
  const legs = part(() => {
    for (const x of [23, 37]) {
      poly([[x, 52], [x + 9, 52], [x + 9, 60], [x, 60]], coat, { v: cyl(x, x + 9, -0.2) });
      ell(x + 4.4, 61, 6, 2.7, WOOD, { b: 0.12 }); line(x + 4.4, 59.6, x + 1.8, 61.6, "a3162a", 2); line(x + 4.4, 59.6, x + 7, 61.6, "a3162a", 2);
    }
  });
  const happi = part(() => {
    poly([[20, 30], [48, 30], [53, 55], [15, 55]], coat, { v: cyl(13, 55) });
    poly([[27, 30], [41, 30], [36, 44], [32, 44]], CREAM, { v: () => 0.6 });
    for (const [a, b] of [[26, 31], [42, 37]]) { poly([[a - 1, 30], [a + 1.4, 30], [b + 1.4, 55], [b - 1, 55]], white, { v: () => 0.72 }); }
    for (let y = 34; y < 54; y += 4) { line(28.6 + (y - 31) * 0.21, y, 29.6 + (y - 31) * 0.21, y + 2, "1b2458", 2); line(39.4 - (y - 31) * 0.21, y, 38.4 - (y - 31) * 0.21, y + 2, "1b2458", 2); }
    for (let x = 17; x <= 50; x += 4) poly([[x, 50.6], [x + 2.2, 50.6], [x + 2.2, 53], [x, 53]], white);
    line(15.5, 54, 52.5, 54, "6890d8", 1, { on: true });
    path([[20, 36], [18, 45], [17, 49]], "101a40", 2); path([[48, 36], [50, 45], [51, 49]], "101a40", 2);
  });
  const head = part(() => {
    ell(34, 19, 15, 14, hair);
    for (const x of [21.4, 46.6]) { ell(x, 23.6, 2.6, 3, SKIN, { b: -0.04 }); ell(x, 23.8, 1.1, 1.4, "d98c68"); }
    ell(34, 22, 13, 11.5, SKIN, { b: 0.05 });
    poly([[21, 17], [25, 11], [43, 11], [47, 17], [43.4, 15], [40, 16.6], [37, 14.6], [34, 18], [31, 14.6], [28, 16.4], [25, 14.6]], hair, { v: (x) => 0.4 - (x - 34) * 0.012 });
    for (const x of [27.2, 39.6]) {
      ell(x + 1, 23.6, 1.8, 2.3, "1c0c10"); dot(x + 0.4, 22.6, 0.75, "ffffff"); dot(x + 1.7, 24.7, 0.4, "8a4a2a");
    }
    line(25.6, 19.6, 30.6, 20.4, "2a1214", 3); line(38, 20.4, 43, 19.6, "2a1214", 3);
    ell(24.8, 27.4, 2.2, 1.3, "ff8c80"); ell(43.6, 27.4, 2.2, 1.3, "ff8c80");
    path([[33.4, 25.4], [34.6, 26.4], [33.6, 26.8]], "d98c68", 1);
    poly([[31, 28.2], [37.4, 28.2], [36, 30.4], [34.2, 31], [32.4, 30.4]], "6e0f1e"); line(31.6, 28.6, 36.8, 28.6, "ffffff", 2); ell(34.2, 30, 1.6, 0.8, "ff6a58");
  });
  const bandTies = w => part(() => {
    poly([[49, 11], [56, 6 + w], [57, 8.6 + w], [55, 11 + w]], white, { b: 0.05 });
    poly([[49, 13], [57, 16 - w], [55.6, 18.4 - w], [53, 18 - w]], white, { b: -0.08 });
    line(50, 11.6, 55, 8.4 + w, "b4b4cc", 1, { on: true }); line(50, 13.4, 55, 16.4 - w, "b4b4cc", 1, { on: true });
  });
  const ties = [bandTies(-1), bandTies(0), bandTies(1)];
  const band = part(() => {
    seg(21, 14, 34, 10, 2.5, 2.5, white, { b: 0.08 }); seg(34, 10, 47, 14, 2.5, 2.5, white, { b: 0.02 });
    for (let x = 23; x < 47; x += 4) { const y = 10 + Math.abs(x - 34) * 0.3; line(x, y + 1.4, x + 1.6, y - 1.4, "3468c8", 3, { on: true }); }
    ell(48, 12, 2.9, 2.7, white); line(46.6, 11, 49.4, 13, "b4b4cc", 1);
  });
  const ball = part(() => {
    ell(34, 46, 13.5, 13, shell, { b: 0.04 });
    for (const [a, b] of [[-6, -3], [7, 3], [0.4, 0]]) {
      const pts = [];
      for (let y = 33.4; y <= 58.6; y += 2.1) { const u = (y - 46) / 13; pts.push([34 + a * Math.sqrt(Math.max(0, 1 - u * u)), y]); }
      path(pts, "8c5424", 1, { on: true });
    }
    for (let j = 0; j < 3; j++) {
      const pts = [];
      for (let x = 20; x <= 48; x += 2) { const u = (x - 34) / 13.5; pts.push([x, 47 + j + 3 * Math.sqrt(Math.max(0, 1 - u * u))]); }
      path(pts, ["ec3d3c", "d02432", "8a0f22"][j], 3, { on: true });
    }
    poly([[30.6, 38], [37.4, 38], [36.6, 44.6], [31.4, 44.6]], white, { v: () => 0.7 });
    ell(34, 41.4, 2, 2, "d02432"); ell(34, 41.4, 0.9, 0.9, "ffcb3d");
    path([[24, 42], [26, 37.6], [30, 35]], "fffbe0", 3, { on: true });
  });
  const arms = part(() => {
    for (const d of [-1, 1]) {
      seg(34 + d * 13, 33, 34 + d * 19, 42, 4.6, 4.6, coat, { b: 0.04 });
      seg(34 + d * 19, 42, 34 + d * 16, 50, 4.6, 3.8, coat);
      line(34 + d * 14, 30, 34 + d * 21, 40, "6890d8", 1, { on: true });
      seg(34 + d * 17.6, 47.6, 34 + d * 15, 49.6, 3.9, 3.9, white, { on: true });
    }
  });
  const hands = part(() => {
    for (const d of [-1, 1]) {
      ell(34 + d * 13, 50, 4.2, 4.6, SKIN, { b: 0.04 });
      for (const y of [48.6, 50.6, 52.4]) line(34 + d * 9.6, y, 34 + d * 13.4, y - 0.2, "a85c48", 1, { on: true });
    }
  });
  const fuse = part(() => {
    poly([[35, 32.4], [41, 32.4], [41, 36], [35, 36]], GRAY, { v: (x) => 0.55 - (x - 35) * 0.06 });
    path([[39, 33], [43, 30], [48, 32], [49.4, 35.4]], "8a4a2a", 3);
    path([[39, 32.4], [43, 29.4], [48, 31.4]], "e09c5a", 1);
  });
  function scene(f) {
    for (const [x, y, off, c, c2] of [[9, 14, 0, "d02432", "ffc25a"], [58, 11, 16, "3468c8", "6ce4d4"], [59, 36, 32, "e0608c", "f5b52c"], [8, 40, 40, "3a9a3e", "f5b52c"]]) {
      const t = (f + off) % 48;
      if (t < 24) {
        const r = 1 + Math.min(7, t * 0.55);
        for (let k = 0; k < 10; k++) {
          const a = k * Math.PI / 5, ca = Math.cos(a), sa = Math.sin(a);
          aura(x + ca * r, y + sa * r, t > 16 && k % 2 ? c2 : c, 3);
          if (t < 18) { aura(x + ca * r * 0.65, y + sa * r * 0.65, c2, 2); aura(x + ca * r * 0.83, y + sa * r * 0.83, c, 2); }
        }
        if (t < 6) sparkle(x, y, 2, c);
      }
    }
    const b = Math.round(wob(f, 2) * 0.6 + 0.4);
    put(legs); put(happi); put(head, 0, b); put(ties[Math.round(wob(f, 4)) + 1], 0, b); put(band, 0, b);
    put(ball); put(arms); put(hands); put(fuse);
    const fx0 = 50, fy0 = 36;
    sparkle(fx0, fy0, 2 + (f % 4 < 2 ? 1 : 0), f % 6 < 3 ? "ff9c32" : "ffcb3d", "fff8c0");
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 3) % 8, a = k * 1.1 + Math.floor((f + k * 3) / 8) * 1.7;
      glint(fx0 + Math.cos(a) * (2 + t * 0.7), fy0 + Math.sin(a) * (2 + t * 0.7), t < 4 ? "ffe870" : "ea7424", 2);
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
return fireworks_artisan_hi;
},
function(){
const lighthouse_keeper_hi = (() => {
  // 灯台守　12fps・48コマ
  const S = 74, OX = -2, OY = 3;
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
  const coat = mat("080c24 101a40 1b2860 2a4088 3c60b0 6890d8", clothT(0.11));
  const beard = mat("8c88a4 b4b0c4 d8d4e4 f2f0f8 ffffff", furT(0.2));
  const brass = mat("3a2008 6a440c a06c14 d09c24 f4c844 ffe880 fffbe0");
  const flame = mat("d88c1c f8b830 ffe060 fff4a8 ffffff");
  const boots = part(() => {
    for (const x of [15, 29]) {
      poly([[x, 52], [x + 9, 52], [x + 9, 60], [x, 60]], GRAY, { v: cyl(x, x + 9, -0.3) });
      ell(x + 3.4, 61, 6, 2.8, BROWN, { b: 0.05 }); dot(x + 1, 59.8, 0.8, "e09c5a"); line(x - 2, 62.6, x + 9, 62.6, "1c0c10", 2);
    }
  });
  const coatBody = part(() => {
    poly([[15, 31], [38, 31], [44, 56], [8, 56]], coat, { v: cyl(7, 45) });
    line(26, 36, 26, 56, "080c24", 2); line(27.2, 36, 27.2, 56, "6890d8", 1);
    for (const y of [42, 48, 53]) for (const x of [22.6, 31]) { ell(x, y, 1.7, 1.7, brass); dot(x - 0.5, y - 0.5, 0.45, "fffbe0"); }
    path([[11, 49], [14, 49.6], [18, 49]], "080c24", 2); path([[35, 49], [39, 49.6], [42, 49]], "080c24", 2);
    path([[13, 44], [11, 52], [10, 55]], "101a40", 2); path([[40, 44], [42, 52]], "101a40", 2);
    line(9, 54.8, 43, 54.8, "3c60b0", 1, { on: true });
    seg(15, 33, 11, 46, 4.6, 3.8, coat, { b: 0.06 }); line(12, 35, 9, 45, "6890d8", 1, { on: true });
    line(7.6, 45.6, 14.8, 47.4, "080c24", 2, { on: true });
  });
  const handL = part(() => { ell(11, 49, 3.6, 3.6, SKIN); line(9.6, 50.4, 12.6, 51.4, "a85c48", 1, { on: true }); });
  const face = part(() => {
    ell(14, 23, 2.6, 3.4, SKIN, { b: -0.05 }); ell(38, 23, 2.6, 3.4, SKIN, { b: -0.08 });
    ell(26, 22, 12, 11, SKIN);
    ell(15, 19.4, 3, 4.2, beard); ell(37, 19.4, 3, 4.2, beard, { b: -0.08 });
    for (const x of [21, 31]) { ell(x, 21.4, 1.3, 1.8, "1c0c10"); dot(x - 0.4, 20.6, 0.55, "ffffff"); path([[x - 2.6, 23.6], [x, 24.4], [x + 2.4, 23.8]], "d98c68", 1); }
    seg(18, 17.6, 23, 16.6, 1.2, 1.3, beard, { b: 0.1 }); seg(29, 16.6, 34, 17.6, 1.3, 1.2, beard, { b: 0.1 });
  });
  const beardPart = s => part(() => {
    poly([[14, 24], [20, 27], [26, 26], [32, 27], [38, 24], [39, 33], [36 + s * 0.5, 39], [33 + s, 37], [30 + s, 45], [26 + s * 0.8, 40], [22 + s, 43], [19 + s * 0.5, 37], [15 + s * 0.3, 38], [13, 31]], beard, { v: (x, y) => 0.84 - (y - 26) * 0.016 - (x - 26) * 0.008 });
    for (const [a, b, c, d, e] of [[17, 29, 18, 36, 0.6], [23, 31, 23, 39, 0.8], [30, 31, 30, 40, 0.8], [35, 29, 35, 35, 0.4], [20.4, 31, 21, 34, 0.5], [27, 33, 28, 37, 0.8], [32.6, 30, 33, 37, 0.8]]) {
      path([[a, b], [a + 1.2 + s * e * 0.4, (b + d) / 2], [c + s * e, d]], "b4b0c4", 1, { on: true });
      path([[a + 1, b], [a + 2.2 + s * e * 0.4, (b + d) / 2], [c + 1 + s * e, d]], "ffffff", 1, { on: true });
    }
    seg(26, 27, 19, 30, 2.6, 0.8, beard, { b: 0.14 }); seg(26, 27, 33, 30, 2.6, 0.8, beard, { b: 0.14 });
    path([[20, 31], [23, 30.6], [26, 29.4], [29, 30.6], [32, 31]], "8c88a4", 1, { on: true });
  });
  const beards = {};
  for (let k = -3; k <= 3; k++) beards[k] = beardPart(k);
  const nose = part(() => { ell(26, 25, 3.3, 2.9, SKIN, { b: -0.02 }); ell(26, 25.4, 2.2, 1.9, "f2907c"); dot(25, 24, 0.8, "ffe4c4"); });
  const cap = part(() => {
    poly([[13, 14], [14, 7], [20, 4], [32, 4], [38, 7], [39, 14]], coat, { v: cyl(12, 40, 0.04) });
    poly([[13, 11.6], [39, 11.6], [39, 15], [13, 15]], INK, { v: cyl(13, 39, -0.1) });
    line(13.4, 11.8, 38.6, 11.8, "f4c844", 1);
    seg(14, 15.2, 38, 15.2, 1.5, 1.5, INK); line(17, 14.6, 30, 14.6, "85809a", 1);
    path([[17, 7], [21, 5.2], [26, 4.8]], "6890d8", 2, { on: true });
    ell(26, 9, 3.1, 2.9, brass); line(26, 7.2, 26, 11, "6a440c", 1); line(24.4, 8.6, 27.6, 8.6, "6a440c", 1); dot(25, 8, 0.5, "fffbe0");
  });
  const armR = part(() => {
    seg(37, 34, 47, 34, 4.6, 4, coat, { b: 0.04 }); seg(47, 34, 52, 23, 4, 3.4, coat, { b: 0.06 });
    line(38, 31, 46, 30, "6890d8", 1, { on: true });
    seg(50.6, 26, 51.8, 23.4, 3.7, 3.7, brass, { on: true });
  });
  const lampPart = turn => part(() => {
    path([[48, 25], [53, 17], [58, 25]], "a06c14", 3); path([[48.4, 24], [53, 16.8]], "ffe880", 1);
    poly([[47, 26], [50, 22], [56, 22], [59, 26]], brass, { b: 0.05 });
    poly([[47, 26], [60, 26], [60, 40], [47, 40]], brass, { v: cyl(46, 61) });
    poly([[49, 27], [58, 27], [58, 39], [49, 39]], flame, { v: (x, y) => 0.75 - Math.hypot(x - 53.5 - turn * 2, (y - 33) * 0.7) * 0.13 });
    ell(53.5 + turn * 2, 33.6, 3, 4.6, flame, { b: 0.1 });
    poly([[53.5 + turn * 2 - 1.6, 35], [53.5 + turn * 2, 29], [53.5 + turn * 2 + 1.6, 35]], "fffce0");
    ell(53.5 + turn * 2, 35.4, 1.6, 2, "ffffff");
    line(53.5, 27, 53.5, 39, "a06c14", 1); line(49, 33, 58, 33, "d09c24", 1);
    poly([[46, 39], [61, 39], [61, 42], [46, 42]], brass, { v: cyl(45, 62) });
    poly([[48, 42], [59, 42], [58, 44], [49, 44]], brass, { v: () => 0.3 });
    line(47.4, 27, 47.4, 38, "fffbe0", 1); line(59, 27, 59, 38, "6a440c", 2);
  });
  const lamps = {};
  for (let k = -2; k <= 2; k++) lamps[k] = lampPart(k / 2);
  const grip = part(() => { ell(52, 19, 3.8, 3.8, SKIN, { b: 0.04 }); for (const y of [18.4, 20.4]) line(49.6, y, 54, y - 0.2, "a85c48", 1, { on: true }); });
  function scene(f) {
    const lx0 = 53.5, ly0 = 31, turn = wob(f, 1), dir = Math.cos(f * Math.PI * 2 / N);
    for (const side of [-1, 1]) {
      const power = Math.max(0, side * turn + 0.45), len = 3 + power * 5;
      for (const tilt of [-0.55, 0, 0.55]) {
        const a = tilt + dir * 0.18;
        for (let r = 9; r < 9 + len; r += 0.5) {
          if (Math.floor(r) % 4 === 3) continue;
          aura(lx0 + side * Math.cos(a) * r, ly0 + Math.sin(a) * r, r < 12 ? "f5b52c" : "cf8d1e", 2);
          if (tilt === 0 && power > 0.7) aura(lx0 + side * Math.cos(a) * r, ly0 + Math.sin(a) * r + 0.9, "ffee8c", 2);
        }
      }
    }
    put(boots); put(coatBody); put(handL); put(face); put(beards[Math.round(wob(f, 3) * 3)]); put(nose); put(cap);
    put(armR); put(lamps[Math.round(turn * 2)]); put(grip);
    if (Math.abs(turn) > 0.85) sparkle(53.5 + turn * 2, 33, 4, "ffe870");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return lighthouse_keeper_hi;
},
function(){
const nursery_teacher_hi = (() => {
  // 保育士　12fps・48コマ
  const S = 72, OX = 2, OY = 1;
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
  const hair = mat("1c0c10 3a1c1e 5e2f22 8a4a2a ac6a34 d89450", furT(0.22));
  const shirt = mat("7a4808 b47408 e4a018 fcc434 ffe064 fff4a8", clothT(0.07));
  const apron = mat("8a2c58 bc4c7c ec749c ff9cb8 ffc4d4 ffe8f0", clothT(0.08));
  const rabbit = mat("8c7c90 bcb0c4 e4dce8 fbf6fc ffffff", noise(0.4, 0.07));
  const legs = part(() => {
    for (const x of [17, 29]) {
      poly([[x, 53], [x + 7, 53], [x + 7, 60], [x, 60]], BLUE, { v: cyl(x, x + 7, -0.12) });
      ell(x + 3, 61, 5, 2.7, PINK, { b: -0.02 }); line(x, 62.4, x + 6.4, 62.4, "fff0f4", 2); line(x + 1, 59.8, x + 5, 59.8, "fff0f4", 1);
    }
  });
  const hairBack = s => part(() => {
    ell(26, 20, 18, 16, hair, { b: -0.04 });
    ell(9, 26 + s, 5, 8, hair);
    path([[7, 22 + s], [6, 28 + s], [9, 32 + s]], "ac6a34", 1, { on: true }); path([[11, 24 + s], [10, 30 + s]], "3a1c1e", 1, { on: true });
    ell(11.4, 19.4 + s * 0.5, 2.2, 1.8, PINK);
  });
  const backs = [hairBack(-1), hairBack(0), hairBack(1)];
  const dress = part(() => {
    poly([[18, 33], [34, 33], [39, 55], [13, 55]], shirt, { v: cyl(12, 40) });
    seg(18, 35, 12, 48, 4, 3.2, shirt, { b: 0.05 }); line(15, 36, 10, 46, "fff4a8", 1, { on: true });
    line(8.8, 46.4, 15, 48.8, "b47408", 2, { on: true });
  });
  const handL = part(() => { ell(12, 50, 3.2, 3.2, SKIN); });
  const bib = part(() => {
    poly([[20, 36], [32, 36], [33, 42], [37, 56], [15, 56], [19, 42]], apron, { v: cyl(13, 39, 0.04) });
    line(20, 36, 19, 32, "ec749c", 3); line(32, 36, 33, 32, "bc4c7c", 3);
    line(19, 43, 33, 43, "bc4c7c", 2); line(19, 44.2, 33, 44.2, "ffc4d4", 1);
    for (let x = 16; x < 37; x += 2.6) ell(x + 0.6, 55.6, 1.5, 1.2, apron, { b: 0.2 });
    path([[21, 46], [18.6, 54]], "bc4c7c", 1); path([[31, 46], [34, 54]], "bc4c7c", 1);
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - Math.PI / 2;
      ell(26 + Math.cos(a) * 3, 49 + Math.sin(a) * 3, 2.3, 2.3, CREAM, { b: 0.12 });
    }
    ell(26, 49, 2, 2, GOLD); dot(25.4, 48.4, 0.5, "fffbe0");
    for (const [x, y] of [[21.4, 52.4], [30.8, 51.6]]) { ell(x, y, 1.6, 1, GREEN); }
  });
  const face = part(() => {
    ell(26, 22, 13.5, 12, SKIN, { b: 0.07 });
    poly([[11, 22], [13, 10], [22, 5], [34, 6], [41, 14], [41, 23], [36, 15], [30, 13], [28, 17], [24, 13], [17, 15], [13, 27]], hair, { v: (x, y) => 0.62 - (y - 6) * 0.012 - (x - 20) * 0.012 });
    path([[15.6, 12.4], [19, 8.6], [25, 7.4]], "d89450", 2, { on: true }); path([[29, 8], [33, 9], [36.6, 12]], "d89450", 2, { on: true });
    path([[21, 9], [18.6, 13]], "3a1c1e", 1, { on: true }); path([[31, 9], [34, 13]], "3a1c1e", 1, { on: true });
    ell(37, 11, 3, 2.7, PINK); dot(37, 11, 0.9, "ffee8c");
    for (const x of [20, 32]) path([[x - 2.2, 23], [x - 1, 21.6], [x, 21.2], [x + 1, 21.6], [x + 2.2, 23]], "2a1214", 3);
    ell(17, 27, 2.6, 1.6, "ff9c98"); ell(35, 27, 2.6, 1.6, "ff9c98");
    path([[25.6, 24.6], [26.4, 25.2]], "d98c68", 2);
    poly([[22.2, 27.4], [29.8, 27.4], [29, 30.4], [27.4, 32], [24.6, 32], [23, 30.4]], "7a1020"); ell(26, 31, 2.6, 1.3, "ff6a58"); line(23.4, 27.8, 28.6, 27.8, "ffffff", 2);
  });
  const armR = part(() => {
    seg(34, 36, 43, 46, 4.4, 3.4, shirt, { b: 0.04 }); seg(43, 46, 51, 43, 3.4, 3, shirt, { b: 0.05 });
    line(35, 33, 43, 42, "fff4a8", 1, { on: true }); seg(48.4, 44, 50, 43.4, 3.1, 3.1, "b47408", { on: true });
  });
  const handR = part(() => { ell(52, 42, 4.2, 4, SKIN, { b: 0.03 }); });
  const sleeve = part(() => {
    poly([[49, 30], [56, 30], [57, 41], [48, 41]], BLUE, { v: cyl(47, 58, 0.05) });
    line(50, 32, 49.6, 40, "a4daff", 1); line(48, 40.4, 57, 40.4, "27408c", 2);
    for (const [x, y] of [[53, 33], [52, 37], [55, 36]]) dot(x, y, 0.65, "fff8c0");
  });
  const puppet = bow => {
    const dx = -Math.round(bow * 6), dy = Math.round(bow * 6);
    for (const [ox, lean] of [[-4, -2], [4, 3]]) draw(() => {
      const bx = 53 + ox * 0.8 + dx, by = 20 + dy, ex = bx + lean - bow * 6, ey = by - 11 + bow * 8;
      seg(bx, by, ex, ey, 2.6, 2.2, rabbit);
      seg(bx + (ex - bx) * 0.2, by + (ey - by) * 0.2, ex, ey + 1, 1.1, 0.8, "ff9cb8", { on: true });
    });
    draw(() => {
      const x = 53 + dx, y = 24 + dy;
      ell(x, y, 8, 7, rabbit, { b: 0.06 });
      if (bow > 0.5) { path([[x - 5, y + 1], [x - 4, y + 1.6], [x - 3, y + 1]], "1c0c10", 2); path([[x + 1, y + 1], [x + 2, y + 1.6], [x + 3, y + 1]], "1c0c10", 2); }
      else { for (const e of [-3, 3]) { ell(x + e, y - 0.6, 1.2, 1.7, "1c0c10"); dot(x + e - 0.4, y - 1.4, 0.5, "ffffff"); } }
      ell(x, y + 2, 1.3, 0.9, "e0608c");
      path([[x - 1.8, y + 4.2], [x - 0.8, y + 3.2], [x, y + 3], [x + 0.8, y + 3.2], [x + 1.8, y + 4.2]], "8a2c58", 1);
      ell(x - 5, y + 2.4, 1.5, 1, "ffc4d4"); ell(x + 4.6, y + 2.4, 1.5, 1, "ffc4d4");
    });
  };
  function scene(f) {
    const t = f % 24, bow = t < 6 ? 0 : t < 18 ? Math.sin((t - 6) / 12 * Math.PI) : 0;
    const b = Math.round(wob(f, 2) * 0.5 + 0.5);
    put(legs); put(backs[Math.round(wob(f, 2, 1)) + 1], 0, b); put(dress); put(handL); put(bib); put(face, 0, b);
    put(armR); put(handR); put(sleeve); puppet(bow);
    if (bow > 0.4) { sparkle(61, 15, 2, "e0608c", "ffd0dc"); sparkle(45, 10, 1, "f5b52c", "fff8c0"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return nursery_teacher_hi;
},
function(){
const manga_artist_hi = (() => {
  // 漫画家　12fps・48コマ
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
  const shirt = mat("0e2a22 1c4c30 2c7438 44a044 70c850 a8e870", clothT(0.09));
  const hair = mat("08060c 120e1a 221c30 38304a 5a5074 847aa0", furT(0.25));
  const paper = mat("9c94ac c4bcd0 e4e0ec f8f6fc ffffff", grit(0.03));
  const lens = mat("2c78b8 58a8e0 8ccef4 bce8ff e8faff");
  const torso = part(() => {
    poly([[19, 33], [43, 33], [50, 50], [13, 50]], shirt, { v: cyl(12, 51) });
    path([[25, 33.4], [28, 37], [31, 40], [34, 37], [37, 33.4]], "1c4c30", 3); line(31, 40, 31, 45, "1c4c30", 2);
    dot(31, 42, 0.6, "e8faff"); path([[18, 41], [20, 46]], "1c4c30", 2);
  });
  const hairPart = part(() => {
    ell(30, 19, 16, 14, hair);
    for (const [x, y, ex, ey] of [[18, 12, 11, 9], [23, 8, 20, 3], [33, 7, 36, 3], [42, 11, 49, 9], [45, 18, 50, 21], [15, 20, 11, 22], [28, 7, 27, 4]]) {
      seg(x, y, ex, ey, 3, 0.4, hair, { b: 0.02 });
    }
    path([[19, 10], [24, 7], [30, 6]], "847aa0", 2, { on: true }); path([[36, 7.4], [41, 10]], "847aa0", 1, { on: true });
  });
  const face = part(() => {
    ell(30, 23, 12.5, 11, SKIN, { b: 0.05 });
    poly([[18, 18], [42, 18], [39, 20], [35, 17], [31, 21], [27, 17], [22, 20]], hair, { v: () => 0.34 });
  });
  const bandTie = w => part(() => { poly([[15, 16], [7, 20 + w], [8.6, 22.6 + w], [11, 23]], RED); line(14, 17, 8.4, 20.8 + w, "ff6a58", 1, { on: true }); });
  const ties = [-1, 0, 1].map(bandTie);
  const band = part(() => {
    poly([[16, 13], [45, 13], [45, 17], [16, 17]], RED, { v: cyl(14, 47, 0.04) });
    line(17, 13.6, 44, 13.6, "ff6a58", 1); line(17, 16.4, 44, 16.4, "8a0f22", 1);
    ell(16, 15, 2.7, 2.7, RED, { b: 0.08 });
    ell(30, 15, 1.6, 1.6, "fff6e6");
  });
  const glasses = part(() => {
    for (const x of [24, 36]) {
      ell(x, 24, 5.6, 5, "1c1420"); ell(x, 24, 4.5, 3.9, lens, { v: (a, b) => 0.82 - (b - 21) * 0.07 });
      ell(x, 24.4, 1.6, 1.9, "1c0c10"); dot(x - 0.6, 23.4, 0.7, "ffffff");
      line(x - 3.4, 22.6, x - 1.6, 21, "ffffff", 2); line(x - 4, 18.6, x + 3, 19, "2a1214", 2);
    }
    path([[29, 23], [30, 22.2], [31, 23]], "1c1420", 2);
    ell(19, 30.4, 2, 1.2, "ff9c98"); ell(41, 30.4, 2, 1.2, "ff9c98");
    path([[27, 31.4], [29, 30.4], [31, 31.4], [33, 30.4]], "8a0f22", 2);
  });
  const desk = part(() => {
    poly([[8, 44], [58, 44], [65, 55], [3, 55]], WOOD, { v: (x, y) => 0.72 - (x - 34) * 0.003 - (y - 50) * 0.006 });
    for (const y of [46.6, 49.4, 52.4]) path([[10 - (y - 44) * 0.4, y], [26, y + 0.7], [44, y - 0.4], [57 + (y - 44) * 0.6, y]], "8a4a2a", 1, { on: true });
    line(8.6, 44.4, 57.4, 44.4, "f8d098", 1);
    poly([[3, 55], [66, 55], [66, 59], [3, 59]], WOOD, { v: () => 0.3 }); line(3, 55.4, 65, 55.4, "f8d098", 2);
    poly([[6, 59], [11, 59], [11, 63], [6, 63]], BROWN, { v: cyl(6, 11) }); poly([[57, 59], [62, 59], [62, 63], [57, 63]], BROWN, { v: cyl(57, 62) });
  });
  const sheet = part(() => {
    poly([[17, 45], [40, 45], [43, 55], [14, 55]], paper, { v: (x, y) => 0.82 - (x - 17) * 0.006 });
    path([[20, 46.6], [27.6, 46.6], [27.6, 50.4], [18.8, 50.4], [20, 46.6]], "38323f", 1);
    path([[29.6, 46.6], [38, 46.6], [39.4, 50.4], [29.6, 50.4], [29.6, 46.6]], "38323f", 1);
    path([[18.4, 51.6], [39.8, 51.6], [40.6, 54], [17.2, 54], [18.4, 51.6]], "38323f", 1);
    ell(23, 49, 1.5, 1.3, "5a5468"); path([[31.6, 49.4], [33, 47.8], [35, 48.6]], "85809a", 1); line(20, 52.8, 28, 52.8, "85809a", 1);
  });
  const stack = part(() => {
    poly([[46, 47], [58, 47], [60, 54], [46, 54]], paper, { v: () => 0.35 });
    for (let y = 49; y < 54; y += 1.4) line(46.4, y, 59, y, "85809a", 1, { on: true });
    poly([[46, 46], [57, 46], [59, 52], [46, 52]], paper, { v: () => 0.85 });
    line(48, 48, 55, 48, "85809a", 1); line(48, 50, 56, 50, "85809a", 1);
  });
  const armL = part(() => {
    seg(18, 36, 13, 47, 4.2, 3.4, shirt, { b: 0.05 });
    ell(16, 48, 4.2, 3, SKIN); for (const x of [15, 17, 19]) line(x, 48.4, x + 0.4, 50.4, "a85c48", 1, { on: true });
  });
  function scene(f) {
    const b = Math.round(Math.abs(wob(f, 8))), t = f % 24;
    put(torso); put(hairPart, 0, b); put(face, 0, b); put(ties[Math.round(wob(f, 4)) + 1], 0, b); put(band, 0, b); put(glasses, 0, b);
    const g = t - 4;
    if (g > -4 && g < 4) for (const x of [24, 36]) draw(() => line(x + g - 1, 26 + b, x + g + 2, 22 + b, "ffffff", 3));
    put(desk); put(sheet); put(stack);
    if (t < 14) {
      const a = t / 14 * Math.PI, ex = 52 + Math.cos(a) * 9, ey = 46 - Math.sin(a) * 22;
      draw(() => {
        poly([[50, 47], [ex, ey], [ex + 4, ey + 7], [55, 52]], paper, { v: () => 0.92 - Math.sin(a) * 0.12 });
        line(51, 47, ex, ey + 2, "b4b0c4", 1, { on: true }); line(53, 49, ex + 2, ey + 5, "b4b0c4", 1, { on: true });
      });
    }
    const hx = 34 + Math.round(wob(f, 8) * 4), hy = 46 + Math.round(wob(f, 16));
    draw(() => { seg(44, 36, 49, 44, 4.4, 3.6, shirt, { b: 0.04 }); seg(49, 44, hx + 4, hy + 1, 3.6, 2.8, shirt, { b: 0.06 }); line(45, 33, 51, 42, "a8e870", 1, { on: true }); });
    draw(() => { seg(hx - 4, hy + 5, hx + 2, hy - 10, 1.3, 1.3, BLUE, { b: 0.05 }); line(hx - 1, hy - 3, hx + 2, hy - 10, "a4daff", 1, { on: true }); poly([[hx - 5, hy + 4], [hx - 3, hy + 5], [hx - 4.8, hy + 7.4]], "1c1420"); });
    draw(() => { ell(hx + 1, hy, 4.4, 3.8, SKIN, { b: 0.04 }); line(hx - 2.4, hy - 0.6, hx + 1, hy - 1.6, "ffe4c4", 1, { on: true }); line(hx - 2.4, hy + 1.6, hx + 1.4, hy + 1.4, "a85c48", 1, { on: true }); });
    put(armL);
    for (const off of [0, 12]) {
      const s = (f + off) % 24;
      if (s < 14) {
        const d = off ? 1 : -1, x = 30 + d * (19 + s * 0.6), y = 16 - Math.sin(s / 14 * Math.PI) * 6 + s * 0.4;
        draw(() => { ell(x, y, 1.6, 1.6, lens, { b: -0.1 }); poly([[x - 1.5, y - 0.5], [x, y - 3.2], [x + 1.5, y - 0.5]], "58a8e0"); dot(x - 0.5, y - 0.4, 0.5, "ffffff"); });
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
return manga_artist_hi;
},
function(){
const zashiki_warashi_hi = (() => {
  // 座敷童子　12fps・48コマ
  const S = 72, OX = 2, OY = 3;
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
  const PAL = pale => ({
    red: pale ? mat("7a2040 b4406c e870a0 ff9cbc ffc8d8 ffe8f0", clothT(0.07)) : mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff7c68", clothT(0.08)),
    hair: pale ? mat("3a3450 5a5474 847ea0 b0aac8 dcd8ec", furT(0.2)) : mat("08060c 141020 241e32 3a324c 5c5276 8c82a8", furT(0.2)),
    skin: pale ? mat("b09ca8 d8c4c8 f4e4e0 fff4ee ffffff") : SKIN,
    kimono: pale ? mat("2c6c84 48a0b8 7cd0dc b8f0f0 ecffff", clothT(0.07)) : mat("10163a 1b2458 27408c 3468c8 52a0ea 8cc8fc", clothT(0.08))
  });
  const build = pale => {
    const c = PAL(pale);
    const body = part(() => {
      for (const x of [25, 39]) {
        poly([[x - 2.4, 52], [x + 2.6, 52], [x + 2.6, 59], [x - 2.4, 59]], c.skin, { v: cyl(x - 3, x + 3, -0.1) });
        ell(x, 59.6, 4.5, 2.7, c.skin); for (let k = -1; k <= 1; k++) line(x + k * 1.8, 60.4, x + k * 1.9, 62, "a85c48", 1, { on: true });
      }
      poly([[23, 34], [41, 34], [47, 55], [17, 55]], c.kimono, { v: cyl(16, 48) });
      line(19, 51, 45, 51, pale ? "ecffff" : "fff6e6", 2);
      for (let x = 22; x < 45; x += 6) for (const [a, b] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) dot(x + a, 53.2 + b * 0.8, 0.5, "fff6e6", { on: true });
      poly([[22, 33], [29, 33], [31, 40], [31, 49], [17, 49]], c.red, { v: cyl(16, 48, 0.03) });
      poly([[35, 33], [42, 33], [47, 49], [33, 49], [33, 40]], c.red, { v: cyl(16, 48, 0.03) });
      path([[29, 33.6], [31, 40], [31, 49]], "fff6e6", 2); path([[35, 33.6], [33, 40], [33, 49]], "fff6e6", 2);
      for (const [x, y] of [[22, 45], [26, 38], [40, 40], [42, 46]]) {
        for (let k = 0; k < 5; k++) dot(x + Math.cos(k * 1.257) * 1.3, y + Math.sin(k * 1.257) * 1.3, 0.55, "ffe870", { on: true });
        dot(x, y, 0.55, "fff6e6", { on: true });
      }
    });
    const head = part(() => {
      ell(32, 19, 17, 15, c.hair);
      poly([[15, 19], [50, 19], [50, 31], [46, 33], [20, 33], [15, 31]], c.hair, { v: (x) => 0.36 - (x - 32) * 0.01 });
      ell(32, 23, 13, 11.5, c.skin, { b: 0.07 });
      poly([[18, 16], [22, 9], [42, 9], [47, 16], [47, 19], [18, 19]], c.hair, { v: (x, y) => 0.6 - (y - 9) * 0.028 - (x - 30) * 0.008 });
      poly([[15, 17], [20, 17], [20, 32], [15, 31]], c.hair, { v: () => 0.45 }); poly([[45, 17], [50, 17], [50, 31], [45, 32]], c.hair, { v: () => 0.3 });
      for (let x = 21; x <= 45; x += 3) line(x, 16.4, x + 0.2, 19, "141020", 1, { on: true });
      path([[19, 14], [24, 9.6], [31, 8]], "8c82a8", 2, { on: true }); path([[35, 8], [40, 9.4], [43, 12]], "8c82a8", 2, { on: true });
      path([[16.6, 21], [16.4, 29]], "5c5276", 2, { on: true });
      ell(45, 11, 3.1, 2.7, c.red, { b: 0.06 }); dot(44.2, 10, 0.7, "fff6e6");
      ell(22, 29, 2.6, 1.6, "ff9c98"); ell(43, 29, 2.6, 1.6, "ff9c98");
      path([[30, 29.6], [31, 30.8], [32.4, 31.2], [33.6, 30.8], [34.6, 29.6]], "8a0f22", 2);
    });
    const eyes = [1, 0].map(off => part(() => {
      for (const x of [25, 36]) {
        ell(x + 1.8, 24.4, 2.1, 2.7, "1c0c10"); ell(x + 1.8, 25.6, 1.3, 1.1, "5e2f22");
        dot(x + 1, 23 + off, 0.95, "ffffff"); dot(x + 2.6, 25.8 + off * 0.4, 0.45, "ffd0dc");
      }
    }));
    return { body, head, eyes, c };
  };
  const solid = build(false), faint = build(true);
  const ballPart = sq => part(() => {
    const rx = 9 + sq, ry = 9 - sq, my = 45;
    ell(32, my, rx, ry, RED, { b: 0.04 });
    for (const [a, col, w] of [[3, "ffe870", 3], [-3, "3a9a3e", 3], [5.6, "fff6e6", 1]]) {
      const p = [], q = [];
      for (let k = -8.6; k <= 8.7; k += 1.72) { const u = Math.sqrt(Math.max(0, 1 - (k / 9) ** 2)); p.push([32 + k, my + a * u]); q.push([32 + a * u * 1.3, my + k]); }
      path(p, col, w, { on: true }); path(q, a > 4 ? "a4daff" : col === "ffe870" ? "fff6e6" : "f5b52c", w > 1 ? 2 : 1, { on: true });
    }
    ell(32, my, 2.3, 2.3, GOLD, { b: 0.1 }); dot(29, my - 6, 1.2, "ffffff"); dot(27.4, my - 4.4, 0.6, "ffd0dc");
  });
  const balls = [ballPart(0), ballPart(1)];
  const wisp = [];
  for (let k = -1; k <= 1; k++) wisp[k + 1] = part(() => {
    ell(32, 32, 3.4, 3.4, TEAL, { b: 0.08 });
    seg(32, 30, 32 + k * 2, 24, 2.2, 0.4, TEAL, { b: 0.12 });
    ell(31.4, 32.6, 1.6, 1.8, "d0fff4");
  });
  function scene(f) {
    const pale = f % 24 >= 14 && f % 24 < 22;
    const float = Math.round(wob(f, 2) * 1.2), t = f % 24;
    const bounce = Math.round(Math.sin(t / 24 * Math.PI) * 13), squash = t < 2 || t > 22 ? 1 : 0;
    const q = pale ? faint : solid;
    for (let k = 0; k < 18; k++) {
      const a = k * Math.PI / 9 + f * Math.PI * 2 / N;
      if ((k + Math.floor(f / 3)) % 3 === 0) aura(32 + Math.cos(a) * 27, 34 + Math.sin(a) * 28, pale ? "22b8b4" : "52a0ea", 3);
    }
    for (const [x, y, ph] of [[9, 14, 0], [58, 22, 3]]) {
      put(wisp[Math.round(wob(f, 4, ph)) + 1], x - 32, y + Math.round(wob(f, 2, ph) * 3) - 32);
    }
    put(q.body, 0, float); put(q.head, 0, float); put(q.eyes[bounce > 7 ? 1 : 0], 0, float);
    put(balls[squash], 0, float - bounce + squash);
    const hy = 47 + float - Math.round(bounce * 0.35);
    for (const d of [-1, 1]) {
      draw(() => { seg(32 + d * 11, 36 + float, 32 + d * 14, hy - 2, 3.8, 4.2, q.c.red, { b: 0.04 }); line(32 + d * 12, 36 + float, 32 + d * 15, hy - 4, pale ? "ffe8f0" : "ff7c68", 1, { on: true }); line(32 + d * 10, hy - 0.4, 32 + d * 17, hy - 0.6, "fff6e6", 2, { on: true }); });
      draw(() => { ell(32 + d * 11, hy + 2, 3.4, 3.2, q.c.skin, { b: 0.05 }); line(32 + d * 9.4, hy + 3, 32 + d * 12, hy + 3.4, "a85c48", 1, { on: true }); });
    }
    if (pale) { sparkle(52, 44, 2, "22b8b4", "d0fff4"); sparkle(11, 38, 1, "22b8b4", "d0fff4"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return zashiki_warashi_hi;
},
function(){
const genbu_tortoise_hi = (() => {
  // 玄武　12fps・48コマ
  const S = 68, OX = 0, OY = -1, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const green = ramp("0d2c24 164534 25683f 3a9248 63bd50 a4e06a e2f7a8");
  const shell = ramp("0e0c14 102a24 1a4a34 27713f 3a9a55 7fc878");
  const teal = ramp("083038 0f4a52 17807a 2fb8a0 5fdcb8 8af0d0 e4fff2");
  const skin = (v, u, w, x, y) => {
    const c = cells(u, w, 1.5);
    return tone(green, v + (c > 0.42 ? -0.16 : 0.05 - c * 0.12) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.12, x, y);
  };
  const snake = (v, u, w, x, y, a, b) => {
    if (b > 0.5) return tone(teal, v * 0.5 + 0.56 - (a % 1.7 < 0.4 ? 0.2 : 0), x, y);
    const c = cells(a, b * 3.4, 1.45);
    let k = v * 0.92 + (c > 0.44 ? -0.18 : 0.08 - c * 0.14);
    if (a % 6.2 < 1.3 && b > -0.55) k -= 0.16;
    return tone(teal, k, x, y);
  };
  const grooves = [[28, 33, 39, 33], [39, 33, 43, 39], [43, 39, 37, 44], [37, 44, 28, 44], [28, 44, 23, 39], [23, 39, 28, 33],
    [28, 33, 23, 27], [39, 33, 44, 27], [43, 39, 55, 40], [23, 39, 13, 41], [33, 33, 33, 23], [37, 44, 41, 48], [28, 44, 24, 48]];
  const carapace = layer(() => {
    ell(35, 47, 21, 22, (v, u, w, x, y, a, b) => {
      if (w > 47) return 0;
      let d = 99, d2 = 99;
      for (const g of grooves) {
        d = min(d, segd(u, w, ...g));
        d2 = min(d2, segd(u - 0.55, w - 0.65, ...g));
      }
      let k = -0.3 * a - 0.45 * b + 0.45 * Math.sqrt(max(0, 1 - a * a - b * b)) + 0.1;
      if (d < 0.42) return shell[0];
      if (d2 < 0.45) k += 0.24;
      else if (d < 3.6 && (d % 1.15) < 0.36) k -= 0.12;
      k += (vn(x * 0.16, y * 0.16) - 0.5) * 0.2 + (h2(x, y) > 0.94 ? 0.1 : 0);
      return tone(shell, k, x, y);
    });
  });
  const rim = layer(() => {
    chain([[16, 47], [54, 47]], 2.6, 2.6, (v, u, w, x, y) => tone(green, v * 0.95 + (abs(((u - 14) % 6) - 3) > 2.6 ? -0.34 : 0.04) + (h2(x, y) - 0.5) * 0.06, x, y));
    for (let x = 20; x < 54; x += 6) dot(x - 2.6, 47.2, 0.4, green[18]);
  });
  const backLegs = layer(() => {
    seg(24, 48, 22, 56, 4, 3.5, (v, u, w, x, y) => skin(v * 0.62, u, w, x, y));
    seg(49, 47, 52, 54, 4, 3.5, (v, u, w, x, y) => skin(v * 0.62, u, w, x, y));
    for (const x of [20, 22.5, 50, 53]) seg(x, x > 40 ? 56.6 : 58.6, x - 0.5, x > 40 ? 57.8 : 59.8, 0.8, 0.3, hex("b9a77c"));
  });
  const front = layer(() => {
    seg(19, 49, 17, 56, 4.5, 4, skin);
    seg(43, 50, 45, 57, 4.5, 4, skin);
    for (const x of [14.5, 17.5, 20.5, 42.5, 45.5, 48.5]) seg(x, x > 30 ? 59.6 : 58.6, x - 0.6, x > 30 ? 61 : 60, 1, 0.3, ramp("8a7450 d8c49a fff6d8"));
  });
  const headBase = layer(() => {
    seg(19, 45, 13, 42, 4, 4, skin);
    ell(12, 41, 7, 6, skin);
    path([[5.6, 43.4], [8, 44.4], [12.5, 45.2], [15, 44.4]], 0.5, green[2]);
    path([[5.8, 44.3], [9, 45.3], [12.5, 46]], 0.4, green[17]);
    dot(6, 41.2, 0.4, green[1]);
    path([[9, 36.6], [12, 36.2], [14.5, 37.6]], 0.6, green[3]);
  });
  const neckAt = w => [[50, 40], [57, 31], [53 + w, 22], [46, 20.5 - w * 0.4], [39 - w, 19], [34 + w, 15], [30 + w, 13]];

  function scene(t, ph) {
    const w = R(sin(ph * 2) * 4) / 4;
    put(backLegs);
    put(cache("neck" + w, () => chain(neckAt(w), 3.7, 3, snake)));
    const hx = 28 + w, hy = 12;
    part(() => {
      ell(hx, hy, 6.5, 4.8, (v, u, y, px, py, a, b) => tone(teal, v + (b > 0.45 ? 0.2 : cells(u, y, 1.4) > 0.44 ? -0.14 : 0), px, py));
      ell(hx - 4, hy + 1, 3.5, 2.6, teal);
      path([[hx - 7, hy + 2], [hx - 3, hy + 2.4], [hx + 0.5, hy + 1.6]], 0.55, teal[1]);
      path([[hx - 3.5, hy - 3], [hx, hy - 3.6], [hx + 2.5, hy - 2.2]], 0.7, teal[5]);
      ell(hx - 1.3, hy - 1, 1.7, 1.5, hex("ffcb3d"));
      line(hx - 1.3, hy - 2, hx - 1.3, hy, 0.7, hex("17121f"));
      dot(hx - 2, hy - 1.8, 0.35, hex("ffffff"));
      dot(hx - 6, hy - 0.2, 0.4, teal[1]);
    });
    if (t % 12 < 6) {
      const len = t % 12 < 2 || t % 12 > 3 ? 3 : 5;
      part(() => {
        line(hx - 7.2, hy + 2.4, hx - 7.5 - len, hy + 2.6, 0.75, hex("ec3d3c"));
        line(hx - 7.5 - len, hy + 2.6, hx - 9 - len, hy + 1.2, 0.6, hex("ff6a5a"));
        line(hx - 7.5 - len, hy + 2.6, hx - 9 - len, hy + 4, 0.6, hex("d02432"));
      });
    }
    put(carapace);
    put(rim);
    put(cache("coil" + w, () => chain([[57, 33], [54, 36 + w * 0.5], [50, 39 + w], [45, 39 + w * 0.5], [40, 38], [35, 37 - w * 0.5], [31, 36 - w], [26, 34 - w * 0.4], [22, 31], [17, 33]], 2.5, 3.5, snake)));
    put(cache("tail" + w, () => chain([[55, 46], [58, 48], [60, 50], [60.5, 53], [59, 56], [57 + w, 58], [55 + w * 2, 58]], 2.3, 0.6, snake)));
    put(front);
    put(headBase);
    part(() => {
      if (t % 24 > 20) line(8, 39.3, 11.4, 39.3, 0.8, hex("0d2c24"));
      else {
        ell(9, 39, 1.8, 1.7, ramp("8a5412 cf8d1e ffcb3d fff09a"));
        line(9.2, 37.9, 9.2, 40.1, 0.75, hex("17121f"));
        dot(8.3, 38.2, 0.4, hex("ffffff"));
      }
    });
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return genbu_tortoise_hi;
},
function(){
const quetzalcoatl_hi = (() => {
  // ケツァルコアトル　12fps・48コマ
  const S = 75, OX = 5, OY = 2, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const green = ramp("0d2c24 16483a 25703c 3c9c44 6cc84c aee86a ecfbb0");
  const red = ramp("4a0818 8a1024 c42030 ec3d3c ff7a62 ffc0a0");
  const gold = ramp("6e3a0c a86a14 e0a020 ffcb3d ffe878 fffad0");
  const body = (v, u, w, x, y, a, b) => {
    if (b > 0.52) return tone(gold, v * 0.6 + 0.34 - (a % 2 < 0.45 ? 0.24 : 0), x, y);
    const c = cells(a, b * 4.8, 1.9);
    let k = v * 0.9 + (c > 0.45 ? -0.2 : 0.1 - c * 0.18) + (vn(x * 0.15, y * 0.15) - 0.5) * 0.1;
    if (abs(b + 0.35) < 0.16 && a % 4.5 < 1.8) return tone(red, k + 0.1, x, y);
    return tone(green, k, x, y);
  };
  // 根元から先へ伸びる羽根。軸と羽枝を描く
  function feather(x0, y0, x1, y1, r, col, tip) {
    const mx = x0 + (x1 - x0) * 0.62, my = y0 + (y1 - y0) * 0.62;
    const fill = (v, u, w, x, y, a, b) => {
      const barb = (a * 1.5 - abs(b) * 2.4) % 1.3 < 0.4 ? -0.13 : 0.05;
      const len = hypot(x1 - x0, y1 - y0);
      if (abs(b) < 0.14 && a < len * 0.9) return tone(tip, 0.82, x, y);
      return tone(a > len * 0.8 ? tip : col, v * 0.92 + barb, x, y);
    };
    chain([[x0, y0], [mx, my], [x1, y1]], r, r * 0.45, fill);
  }
  function wing(sx, dir, lift) {
    const X = v => sx + dir * v;
    part(() => {
      for (let k = 4; k >= 0; k--) {
        feather(X(7), 27 - lift * 0.4 + k * 1.5, X(25 - k * 3.6), 13 - lift + k * 7, 3.6, k % 2 ? red : green, gold);
      }
    });
    part(() => {
      poly([[X(1), 33], [X(5), 21 - lift * 0.5], [X(17), 15 - lift], [X(26), 11 - lift], [X(18), 23 - lift * 0.6], [X(11), 32]],
        (v, u, w, x, y) => tone(green, v * 0.7 + (cells((u - sx) * dir + w * 0.6, w + lift * 0.5, 2.6) > 0.4 ? -0.18 : 0.06), x, y));
      chain([[X(3), 25 - lift * 0.4], [X(9), 19 - lift * 0.7], [X(24), 12 - lift]], 1.8, 0.8, green);
      for (let k = 0; k < 4; k++) feather(X(6 + k * 3.6), 28 - k * 3 - lift * 0.5, X(11 + k * 3.6), 21.5 - k * 2.8 - lift * 0.75, 1.2, green, green);
    });
  }
  const coilBack = layer(() => chain([[14, 53], [17, 56.5], [22, 59], [32, 60.5], [42, 60], [49, 57.5], [52, 54], [51, 50], [46, 48]], 2.3, 5.1, body));
  const coilFront = layer(() => chain([[46, 48], [39, 50.5], [30, 52], [23, 50.5], [19, 47], [20, 43.5], [24, 41], [30, 40.5], [36, 41]], 5.1, 5.1, body));
  const neck = layer(() => chain([[36, 41], [40, 38], [41, 34], [38.5, 31], [35, 28], [31.5, 25], [30, 22]], 5.1, 4.2, body));

  function scene(t, ph) {
    const bob = R(sin(ph) * 1.6 * Z) / Z;
    const lift = R(sin(ph * 2) * 5);
    put(cache("wr" + lift, () => wing(36, 1, lift)), 0, bob);
    put(cache("wl" + lift, () => wing(28, -1, lift)), 0, bob);
    put(coilBack, 0, bob);
    put(coilFront, 0, bob);
    const f = lift / 5;
    put(cache("tail" + lift, () => {
      feather(14, 53, 5.5, 46 + f * 2, 2.6, red, gold);
      feather(14, 53, 4, 53 + f, 2.4, gold, red);
      feather(14, 53, 7.5, 60, 2.2, green, gold);
    }), 0, bob);
    put(neck, 0, bob);
    const q = t % 16;
    put(cache("ruff" + q, () => {
      for (let k = 0; k < 7; k++) {
        const a = -1.9 + k * 0.52 + 0.08 * sin(q * PI / 8 + k);
        feather(30 + cos(a) * 4, 20 + sin(a) * 4, 30 + cos(a) * 15, 20 + sin(a) * 14, 2.8, [red, gold, red][k % 3], [gold, red, gold][k % 3]);
      }
    }), 0, bob);
    const open = t % 24 < 8;
    put(cache(open ? "o" : "c", () => {
      part(() => {
        ell(27, 19, 8, 7, (v, u, w, x, y) => tone(green, v + (cells(u, w, 1.8) > 0.45 ? -0.16 : 0.03), x, y));
        ell(19, 21, 6.5, 4.5, green);
      });
      if (open) {
        poly([[12, 23], [25, 22.5], [25, 27], [15, 27.5]], hex("6e0f1e"));
        chain([[25, 26.5], [15, 28.5]], 2.5, 1.5, green);
        line(17, 26.2, 22, 25.2, 1, hex("ec3d3c"));
        for (const x of [14.5, 18.5, 22]) seg(x, 23.5, x + 0.3, 25.2, 0.55, 0.15, hex("fff8e4"));
        seg(16, 26.8, 16.3, 25.6, 0.5, 0.1, hex("fff8e4"));
      } else {
        path([[13, 23.2], [18, 24], [23, 23.6], [26, 22.4]], 0.7, green[1]);
        seg(16, 23.6, 16.3, 25.4, 0.6, 0.15, hex("fff8e4"));
      }
      ell(26, 17.2, 2.4, 2.2, gold);
      line(26.2, 15.6, 26.2, 18.8, 0.9, hex("17121f"));
      dot(24.9, 16.2, 0.5, hex("ffffff"));
      chain([[21.5, 15.4], [25, 13.8], [30, 14.6]], 1.1, 0.5, green);
      path([[21.5, 16.4], [25, 15], [29, 15.8]], 0.5, green[1]);
      dot(14, 19.5, 0.55, green[1]);
    }), 0, bob);
    spark(52, 56, t % 24 < 12 ? 2.2 : 1.1, hex("ffcb3d"), hex("fffad0"));
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return quetzalcoatl_hi;
},
function(){
const gnome_fairy_hi = (() => {
  // 大地の小人ノーム　12fps・48コマ
  const S = 74, OX = 4, OY = 4, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const red = ramp("4a0818 8a1024 c42030 ec3d3c ff7a62 ffc4ac");
  const skin = ramp("8a4a3a b8745a d9966c f2b48c ffd5b0 ffeada");
  const beard = ramp("68678a 9a9fbc c4cce2 e4e9f8 ffffff");
  const green = ramp("10301f 1f5e3e 2f8a4a 55b84e a4e06a");
  const leather = ramp("2a140e 4a2418 733828 a0542c cc7c3e eeb066");
  const iron = ramp("241f36 4a4666 8a8fb0 c4cce2 eef1fc ffffff");
  const felt = (v, u, w, x, y) => tone(red, v * 0.92 + (vn(x * 0.8, y * 0.8) - 0.5) * 0.14 + (vn(x * 0.12, y * 0.12) - 0.5) * 0.1, x, y);
  const wood = (v, u, w, x, y, a, b) => tone(leather, v + (sin(b * 9 + vn(a * 0.5, b) * 4) > 0.6 ? -0.16 : 0.06), x, y);
  const hair = (v, u, w, x, y) => {
    const s = sin((u + sin(w * 0.45) * 1.6) * 3.4 + vn(u * 0.4, w * 0.2) * 5);
    return tone(beard, v * 0.55 + 0.42 + (s > 0.55 ? 0.14 : s < -0.6 ? -0.2 : 0), x, y);
  };
  const pick = layer(() => {
    seg(19, 50, 52, 19, 1.8, 1.8, wood);
    part(() => {
      chain([[52, 19], [49, 15.5], [45, 12], [40.5, 10.4], [36, 10]], 3, 0.5, iron);
      chain([[52, 19], [55.5, 22.5], [59, 26], [60.5, 31], [61, 36]], 3, 0.5, iron);
      ell(52, 19, 3.6, 3.6, iron);
      dot(52, 19, 1, iron[3]);
      dot(51.4, 18.4, 0.5, iron[23]);
      path([[50, 14.8], [45, 11], [40, 9.6]], 0.45, iron[22]);
    });
  });
  const boots = layer(() => {
    for (const x of [25, 40]) {
      ell(x, 59, 7, 3.8, leather);
      line(x - 6, 60.8, x + 6, 60.8, 1, leather[2]);
      path([[x - 3, 57.4], [x, 56.6], [x + 3, 57.4]], 0.5, leather[18]);
    }
  });
  const torso = layer(() => {
    poly([[22, 37], [43, 37], [47, 57], [18, 57]], (v, u, w, x, y) => tone(green, 0.72 - (u - 18) / 52 - (sin(u * 1.3 + w * 0.25) > 0.75 ? 0.14 : 0) + ((x + y) & 3 ? 0 : -0.06), x, y));
    box(19, 51, 28, 3, leather);
    for (let x = 21; x < 46; x += 2) dot(x, 52, 0.2, leather[19]);
    box(30, 50.5, 5.4, 4.2, ramp("8a5412 cf8d1e ffcb3d fff09a"), 1);
    box(31.5, 52, 2.4, 1.4, leather[4]);
  });
  const face = layer(() => {
    part(() => { ell(20, 30, 3.5, 4, skin); ell(44, 30, 3.5, 4, skin); ell(20, 30.5, 1.6, 2, skin[8]); ell(44, 30.5, 1.6, 2, skin[7]); });
    part(() => ell(32, 29, 12, 9, skin));
    ell(24, 31.5, 2.6, 1.8, hex("ff9c8c"));
    ell(40.5, 31.5, 2.6, 1.8, hex("ef8c80"));
  });
  const whiskers = layer(() => {
    part(() => {
      poly([[20, 32], [44, 32], [44, 41], [39, 47], [35, 46], [32, 52.5], [28, 46], [24, 47], [20, 40]], hair);
      ell(22, 37, 4, 4, hair);
      ell(42, 37, 4, 4, hair);
      for (const [a, b, c, d] of [[25, 39, 27.5, 46], [33, 41, 32, 50], [38.5, 38, 36, 45], [22, 36, 23.5, 43], [43, 36, 41, 43]]) line(a, b, c, d, 0.55, beard[7]);
    });
    part(() => {
      chain([[31.5, 34], [26, 34.6], [20.5, 33], [19, 30.8]], 3, 0.8, hair);
      chain([[32.5, 34], [38, 34.6], [43.5, 33], [45, 30.8]], 3, 0.8, hair);
    });
    part(() => {
      ell(32, 31, 4, 3.6, ramp("a8506a d0707a f09090 ffb4a8 ffd8d0"));
      dot(30.8, 29.6, 0.7, hex("ffece8"));
    });
    path([[23, 24], [25.5, 23], [28.5, 23.8]], 1.3, beard[20]);
    path([[35.5, 23.8], [38.5, 23], [41, 24]], 1.3, beard[18]);
  });
  const hand = layer(() => {
    for (const [x, y, s] of [[20, 46, 4], [44, 45, 3.5]]) {
      part(() => {
        ell(x, y, s, s, skin);
        path([[x - 1.6, y + 1], [x - 0.8, y + s - 0.4]], 0.45, skin[4]);
        path([[x + 0.6, y + 1], [x + 0.9, y + s - 0.4]], 0.45, skin[4]);
      });
    }
  });
  const hatAt = tip => {
    part(() => {
      poly([[18, 20], [23, 13], [28, 8], [34 + tip, 4.6], [34, 9], [40, 12], [46, 20]], (v, u, w, x, y) => felt(0.9 - (u - 18) / 40 - (w - 6) / 60, u, w, x, y));
      chain([[34, 7], [36 + tip * 1.6, 5]], 2.6, 1.5, felt);
      path([[26, 14.5], [28.5, 11], [32, 8.6]], 0.7, red[19]);
      path([[37, 11.5], [39, 15], [39.5, 17.5]], 0.6, red[6]);
    });
    part(() => {
      chain([[18, 19], [46, 19]], 2, 2, (v, u, w, x, y) => felt(v + 0.04, u, w, x, y));
      for (let x = 19; x < 46; x += 2) dot(x, 19.4, 0.22, red[21]);
    });
  };
  function shroom(x, base, rx, grow) {
    part(() => {
      seg(x, base - 1, x, base - 4 - grow, 2, 1.8, ramp("8a7450 d8c09a f4e4c0 fff8e4"));
      line(x - rx * 0.7, base - 3.6 - grow, x + rx * 0.7, base - 3.6 - grow, 1.2, hex("d8c09a"));
      ell(x, base - 6 - grow, rx, 3.6, (v, u, w, px, py) => w > base - 3.8 - grow ? 0 : tone(red, v, px, py));
      for (const [dx, dy, r] of [[-rx * 0.4, -1, 1], [rx * 0.2, -2.4, 0.7], [rx * 0.55, 0, 0.8], [-rx * 0.05, 0.6, 0.45]]) dot(x + dx, base - 6 - grow + dy, r, hex("fff8e4"));
    });
  }

  function scene(t, ph) {
    const hop = t % 24 < 12 ? R(sin((t % 12) * PI / 12) * 2 * Z) / Z : 0;
    const tip = R(3 * sin(ph * 2));
    put(pick, 0, -hop);
    put(boots);
    put(torso, 0, -hop);
    put(face, 0, -hop);
    put(whiskers, 0, -hop);
    part(() => {
      for (const x of [26.5, 36.5]) {
        if (t % 24 > 20) line(x - 1.5, 27 - hop, x + 2, 27 - hop, 0.8, hex("2b2438"));
        else {
          ell(x, 26.6 - hop, 1.5, 1.9, hex("17121f"));
          dot(x - 0.5, 25.8 - hop, 0.55, hex("ffffff"));
          dot(x + 0.6, 27.6 - hop, 0.25, hex("8a8fb0"));
        }
      }
    });
    put(cache("hat" + tip, () => hatAt(tip)), 0, -hop);
    put(hand, 0, -hop);
    shroom(10, 62, 6, R(1 + sin(ph)));
    shroom(55, 62, 6.5, R(1 - sin(ph)) * 2);
    shroom(49, 62, 3.5, -1);
    part(() => {
      line(5, 62.2, 60, 62.2, 1.3, green[11]);
      for (let x = 6; x < 60; x += 2.3) line(x, 62.2, x + sin(x * 3) * 0.8, 60.6 - h2(R(x * 9), 3) * 1.2, 0.55, green[14 + (R(x) % 3) * 3]);
    });
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return gnome_fairy_hi;
},
function(){
const greenhouse_vinyl_hi = (() => {
  // ビニールハウス　12fps・48コマ
  const S = 71, OX = 2, OY = -5, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const soil = ramp("2a140e 4a2418 733828 a0542c cc7c3e");
  const film = ramp("2a6a70 5a9aa8 8cc4d8 b8e4f4 dff2fc ffffff");
  const leaf = ramp("0e2e24 1f5e3e 2f8a4a 55b84e a4e06a e2f7a8");
  const berry = ramp("6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0c0");
  const pipe = ramp("3a3550 68678a 9a9fbc cdd4e8 ffffff");
  function strawberry(x, y, r) {
    for (let k = -1; k <= 1; k++) ell(x + k * r * 0.9, y - r * 0.7 - (k ? 0 : 0.5), r * 0.85, r * 0.55, leaf, k * 0.6);
    chain([[x, y + r * 0.2], [x, y + r * 1.6]], r * 0.8, r * 0.2, (v, u, w, px, py) => h2(px >> 1, py >> 1) > 0.86 ? hex("ffd070") : tone(berry, v, px, py));
  }
  const ground = layer(() => {
    poly([[5, 52], [26, 62], [63, 49], [42, 41]], (v, u, w, x, y) => tone(soil, v + (sin((w - u * 0.0) * 1.1 + u * 0.37 * 1.1) > 0.4 ? -0.2 : 0.04) + (h2(x >> 1, y >> 1) - 0.5) * 0.22, x, y));
  });
  const top = (u, t) => {
    const k = (u - 20) / 41;
    return 28 - k * 9 + (k > 0.05 && k < 0.95 ? sin(t * PI / 12 + u * 0.3) * 0.9 : 0);
  };
  function sheet(t) {
    part(() => {
      area(19.5, 17, 61.5, 57, (u, w, x, y) => {
        const k = (u - 20) / 41, hi = top(u, t), lo = 56 - k * 9;
        if (u > 61.3 || w < hi || w > lo) return 0;
        const q = (w - hi) / (lo - hi);
        const crease = sin(u * 1.35 + sin(w * 0.3 + t * PI / 24) * 1.6);
        let v = 0.98 - q * 0.42 + (crease > 0.82 ? 0.12 : crease < -0.88 ? -0.1 : 0);
        if (q < 0.13) v = 1 - q;
        if (q > 0.34 && ((x + y) & 1) && crease <= 0.82) v = 0.34 - q * 0.22;
        return tone(film, v, x, y);
      });
      for (let row = 0; row < 2; row++) {
        for (let x = 36 + row * 2; x < 59; x += 6) {
          const y = 50 - (x - 20) * 0.22 - row * 7;
          path([[x - 3, y + 0.4], [x + 3, y - 1]], 0.7, leaf[4]);
          strawberry(x, y + 0.6, 1.7);
        }
      }
      for (let k = 0; k < 9; k++) {
        const u = 36 + k * 2.8;
        line(u, top(u, t) + 7, u - 1.6, top(u, t) + 11 + (k % 3), 0.35, film[22]);
      }
    });
  }
  const frame = layer(() => {
    for (const k of [0.34, 0.67, 1]) {
      const x = 20 + k * 41, hi = 28 - k * 9, base = 56 - k * 9;
      chain([[x, hi + 1], [x + 0.8, hi + 4], [x + 1, hi + 8], [x + 1, base]], 0.55, 0.55, pipe);
    }
    chain([[21, 29], [60, 20.3]], 0.5, 0.5, pipe);
  });
  const door = layer(() => {
    part(() => {
      poly([[5, 55], [5, 43], [8, 35], [13, 30], [20, 28], [27, 30], [32, 35], [35, 43], [35, 55]],
        (v, u, w, x, y) => tone(film, 1 - (w - 28) / 55 - (sin(u * 1.1 + w * 0.5) > 0.8 ? 0.14 : 0), x, y));
      poly([[9, 55], [9, 43], [13, 36], [20, 33], [27, 36], [31, 43], [31, 55]], (v, u, w, x, y) =>
        w > 48.5 ? tone(soil, 0.6 - (w - 48) / 20 + (h2(x >> 1, y >> 1) - 0.5) * 0.3, x, y) : tone(ramp("06222a 0f4a52 17807a"), (w - 33) / 20, x, y));
      for (const [x, y] of [[13, 46], [20, 43], [27, 46], [12, 52], [28, 52]]) {
        part(() => {
          for (let k = 0; k < 7; k++) {
            const a = PI + k * PI / 6;
            ell(x + cos(a) * 2.2, y + sin(a) * 1.3, 1.8, 1.1, leaf, a * 0.5);
          }
          strawberry(x, y + 1.6, 1.4);
        });
      }
      line(20, 29, 20, 55, 0.8, pipe[14]);
    });
    for (let k = 0; k < 12; k++) {
      const a = k * PI / 12, b = (k + 1) * PI / 12;
      chain([[20 + cos(a) * 15, 55 - sin(a) * 27], [20 + cos(b) * 15, 55 - sin(b) * 27]], 1.4, 1.4, pipe);
    }
    for (const x of [6, 34]) box(x - 1, 54, 3, 2, pipe);
  });
  const dew = [[26, 31], [45, 26], [55, 31], [10, 36]];

  function scene(t, ph) {
    put(ground);
    put(cache("s" + (t % 24), () => sheet(t % 24)));
    put(frame);
    put(door);
    const n = floor(t / 12);
    spark(dew[n][0], dew[n][1], sin((t % 12) * PI / 12) * 3 + 0.6, hex("8cd4f4"), hex("ffffff"));
    part(() => {
      for (let k = 0; k < 4; k++) {
        const [x, y] = dew[k];
        ell(x + 1.5, y + 3, 0.7, 0.9, ramp("5a9aa8 b8e4f4 ffffff"));
      }
    });
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return greenhouse_vinyl_hi;
},
function(){
const thatched_tea_stall_hi = (() => {
  // 峠の茶屋　12fps・48コマ
  const S = 76, OX = 0, OY = 3, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const wood = ramp("220f0c 4a2418 733828 a0542c cc7c3e eeb066");
  const straw = ramp("5a3208 8a5412 cf8d1e ffcb3d ffe878 fff6c0");
  const red = ramp("4a0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8");
  const blue = ramp("101a40 1c2c5e 2a52a0 3b87d4 6cc4ee");
  const cloth = ramp("8a8fb0 cdd4e8 eef1fc ffffff");
  const grain = (v, u, w, x, y) => tone(wood, v + (sin(u * 5 + vn(u * 0.7, w * 0.25) * 6) > 0.7 ? -0.16 : 0.03) + (h2(x, y >> 2) - 0.5) * 0.07, x, y);
  const back = layer(() => {
    box(12, 26, 30, 28, (v, u, w, x, y) => tone(wood, 0.34 - (w < 32 ? 0.22 : 0) - (u % 7 < 0.6 ? 0.18 : 0) + vn(u * 2, w * 0.2) * 0.12, x, y));
    box(19, 33, 24, 10, (v, u, w, x, y) => tone(wood, w % 5 > 3.6 ? 0.72 : 0.14, x, y));
    for (const x of [22, 30, 38]) {
      ell(x + 1.5, 36, 2.2, 2, ramp("8a7450 d8c09a f4e4c0 fff8e4"));
      box(x + 0.6, 33.2, 2.6, 1.2, wood[14]);
      line(x, 36.6, x + 3, 36.6, 0.5, blue[10]);
    }
    for (const x of [14, 39]) box(x, 25, 3, 34, grain);
  });
  const roof = layer(() => {
    poly([[5, 29], [12, 10], [38, 10], [46, 29]], (v, u, w, x, y) => {
      const row = floor((w - 10) / 6.4), q = (w - 10) / 6.4 - row;
      const fan = (u - 25) / (1 + (w - 10) / 26);
      const strand = h2(floor(fan * 2.6 + vn(w * 0.3, u * 0.2) * 1.5), row);
      let k = 0.78 - (u - 5) / 110 + (strand - 0.5) * 0.45 - (q > 0.72 ? (q - 0.72) * 1.4 : 0) + (q < 0.16 ? 0.12 : 0);
      if (q > 0.9 && strand > 0.55) k += 0.3;
      return tone(straw, k, x, y);
    });
    for (let x = 6; x < 46; x += 1.25) line(x, 28.6, x - 0.2, 29.6 + h2(R(x * 8), 1) * 1.8, 0.55, straw[6 + (R(x * 4) % 5) * 3]);
    part(() => {
      chain([[13, 10], [37, 10]], 3, 3, (v, u, w, x, y) => tone(wood, v + (sin(w * 4.5 + vn(u, w) * 2) > 0.6 ? -0.18 : 0.04), x, y));
      for (let x = 16; x < 37; x += 7) {
        box(x - 0.3, 7, 1.8, 6.4, straw);
        line(x - 0.2, 9, x + 1, 9, 0.5, straw[4]);
      }
    });
  });
  const bench = layer(() => {
    for (const x of [19, 43]) box(x, 57, 3, 6, grain);
    part(() => {
      box(17, 54, 30, 4.4, (v, u, w, x, y) => tone(red, 0.5 - (sin(u * 1.05) > 0.8 ? 0.2 : 0) - (w - 54) / 18 + (h2(x, y) - 0.5) * 0.12, x, y));
      box(17, 51, 30, 3.4, (v, u, w, x, y) => tone(red, 0.72 - (u - 17) / 120 + (h2(x, y) - 0.5) * 0.18, x, y));
      for (let x = 18; x < 47; x += 1.6) line(x, 58.2, x, 59.2, 0.45, red[13]);
    });
  });
  const teaware = layer(() => {
    part(() => {
      const pot = ramp("0e2e24 1f5e3e 2f8a4a 55b84e a4e06a f0ffd8");
      chain([[30, 48], [32.5, 46], [34.5, 45]], 1.3, 0.8, pot);
      chain([[22, 45.5], [20, 47], [20.5, 49], [22, 49.5]], 0.8, 0.8, pot);
      ell(26, 48, 5, 3.8, pot);
      ell(26, 44.8, 3, 1.1, pot);
      dot(26, 43.4, 0.9, wood[12]);
      dot(23.8, 46.6, 0.7, hex("f0ffd8"));
      line(22, 49.4, 30, 49.4, 0.45, pot[7]);
    });
    part(() => {
      box(36, 47, 4.4, 4.4, ramp("8a7450 d8c09a f4e4c0 fff8e4"), 1.2);
      ell(37.7, 47.2, 1.8, 0.6, hex("7aa832"));
      line(36, 49.4, 39.4, 49.4, 0.6, blue[10]);
    });
  });
  function flag(t) {
    part(() => {
      area(6.5, 29, 14.5, 51, (u, w, x, y) => {
        const phase = t * PI / 12 - u * 0.7, d = sin(phase) * 1.4 * (u - 6.5) / 6;
        const q = w - d - 31.5;
        if (q < 0 || q > 16) return 0;
        const light = 0.72 + cos(phase) * 0.22 * min(1, (u - 6.5) / 4) - ((x + y) & 1) * 0.05;
        const mark = hypot(u - 10.7, q - 8) < 2.2 && hypot(u - 10.7, q - 8) > 0.9;
        if (q < 3 || q > 13 || mark) return tone(cloth, light + 0.1, x, y);
        return tone(blue, light - (u > 12.5 ? 0.2 : 0), x, y);
      });
    });
  }
  const umbrella = layer(() => {
    part(() => box(51, 22, 2, 41, grain));
    part(() => {
      poly([[33, 34], [38, 24], [45, 18], [52, 15.5], [59, 18], [66, 24], [71, 34]], (v, u, w, x, y) => {
        const s = (u - 52) / (w - 12.5) * 2.6 + 30, f = s - floor(s);
        let k = (floor(s) % 2 ? 0.62 : 0.46) - (u - 52) / 75 + (0.5 - abs(f - 0.5)) * 0.2 - (w - 16) / 110;
        if (f < 0.1) k = 0.86 - (u - 33) / 70;
        return tone(red, k + (h2(x, y) - 0.5) * 0.05, x, y);
      });
      line(33.6, 33.4, 70.4, 33.4, 1, red[3]);
      for (let x = 36; x < 70; x += 4) {
        dot(x, 33.4, 0.55, straw[16]);
        line(x, 34, x, 35.6, 0.7, red[13]);
        dot(x, 36, 0.55, red[16]);
      }
      box(50, 13, 4.4, 3.4, straw, 1.4);
    });
  });

  function scene(t, ph) {
    put(back);
    put(roof);
    part(() => box(5, 31, 2, 30, grain));
    put(cache("f" + (t % 24), () => flag(t % 24)));
    put(bench);
    put(teaware);
    part(() => {
      for (let k = 0; k < 3; k++) {
        const q = ((t + k * 8) % 24) / 24;
        const x = 34 + sin(q * 6 + k) * 2, y = 43 - q * 11;
        const r = 1.25 * sin(min(1, q * 1.4 + 0.15) * PI);
        ell(x, y, r, r * 1.1, cloth[20]);
        ell(x + 0.9, y - 1.4, r * 0.6, r * 0.7, cloth[14]);
        dot(x - 0.4, y - 0.4, 0.4, cloth[23]);
      }
    });
    put(umbrella);
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return thatched_tea_stall_hi;
}
]);
