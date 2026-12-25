window.pixelBatch("4301-hi",[
function(){
const mentaiko_rice_hi = (() => {
  // 明太子ご飯　12fps・48コマ
  const S = 68, OX = -1, OY = -1;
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
  const porc = mat("10163a 1b2458 27408c 3468c8 52a0ea a4daff e8f8ff", noise(0.09, 0.06));
  const rice = mat("9c8688 c4b0ac e4d8cc f6ecdc fffaf0 ffffff");
  const roe = mat("3a0616 7a1020 b41a2c dc2e30 f2503c ff7c5c ffc0a0", noise(0.55, 0.22));
  const backRim = part(() => {
    ell(34, 36, 27, 7.2, porc);
    ell(34, 36, 25, 5.8, "a4daff");
    ell(34, 36, 24, 5, porc, { v: (x, y) => 0.08 + (y - 31) * 0.03 });
  });
  const gohan = part(() => {
    ell(34, 34, 23, 12, rice);
    ell(25, 33, 11, 9, rice, { b: 0.05 });
    for (let k = 0; k < 150; k++) {
      const x = 13 + rnd(k, 1) * 42, y = 23 + rnd(k, 2) * 17, a = rnd(k, 3) * 3.14;
      if ((x - 34) ** 2 / 480 + (y - 34) ** 2 / 125 > 1) continue;
      const dx = Math.cos(a) * 0.9, dy = Math.sin(a) * 0.6;
      seg(x - dx, y - dy + 0.35, x + dx, y + dy + 0.35, 0.75, 0.75, "cbb8b4", { on: true });
      seg(x - dx, y - dy, x + dx, y + dy, 0.72, 0.72, rice, { b: 0.12 - (y - 23) * 0.012 });
    }
  });
  const bowl = part(() => {
    const lip = x => 36 + 7 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 27.5) ** 2));
    const body = cyl(6, 62);
    poly([[7, 36], [61, 36], [59, 45], [52, 54], [44, 59], [24, 59], [16, 54], [9, 45]], porc, { v: (x, y) => y < lip(x) - 1 ? -9 : body(x) - (y - 44) * 0.008 });
    for (let x = 7; x < 61.5; x += 0.3) {
      line(x, lip(x) - 1.2, x, lip(x) - 1, x < 40 ? "e8f8ff" : "a4daff", 2);
      line(x, lip(x) + 2.2, x, lip(x) + 2.4, "27408c", 1, { on: true });
    }
    for (let x = 12; x < 58; x += 8) {
      const y = 48 + (x > 22 && x < 46 ? 2 : 0);
      path([[x, y], [x + 2, y - 2], [x + 4, y]], "f4fbff", 2, { on: true });
      path([[x, y + 2.4], [x + 2, y + 0.4], [x + 4, y + 2.4]], "7cc0f4", 1, { on: true });
      dot(x + 6, y + 1, 0.55, "e8f8ff", { on: true });
    }
    path([[11, 43], [13, 49], [17, 53]], "e8f8ff", 3, { on: true });
    line(19, 54.5, 20, 55.3, "ffffff", 2);
    poly([[25, 59], [43, 59], [42, 62.6], [26, 62.6]], porc, { v: cyl(25, 43, -0.15) });
    line(27, 62, 41, 62, "d9c9bf", 2);
  });
  const mentai = part(() => {
    seg(20, 30, 33, 25, 4.5, 7, roe);
    seg(33, 25, 47, 27, 7, 3.5, roe);
    seg(22, 27, 33, 22, 1.5, 3.2, roe, { b: 0.12 });
    seg(33, 22, 43, 24, 3.2, 1, roe, { b: 0.1 });
    for (let k = 0; k < 170; k++) {
      const x = 17 + rnd(k, 4) * 32, y = 19 + rnd(k, 5) * 14;
      ell(x, y, 0.75, 0.75, roe, { on: true, b: (rnd(k, 6) - 0.45) * 0.35 - (y - 25) * 0.02 });
    }
    path([[21, 33], [27, 31], [34, 31], [42, 32]], "7a1020", 1, { on: true });
    path([[24, 26], [30, 21.5], [36, 20.5]], "ffc0a0", 2, { on: true });
    dot(38.5, 21, 0.7, "fff0e4", { on: true });
  });
  const bit = part(() => {
    ell(50, 31, 3.5, 3, roe);
    for (let k = 0; k < 12; k++) ell(47.5 + rnd(k, 7) * 5, 29 + rnd(k, 8) * 4, 0.7, 0.7, roe, { on: true, b: 0.2 - rnd(k, 9) * 0.3 });
    dot(49, 29.5, 0.6, "ffe0cc");
  });
  const loose = part(() => { ell(54.4, 34.2, 1.2, 1.1, roe, { b: 0.1 }); ell(17.3, 34.3, 1.1, 1, roe, { b: 0.1 }); });
  function scene(f) {
    put(backRim); put(gohan); put(bowl); put(mentai); put(bit); put(loose);
    for (let k = 0; k < 30; k++) {
      if ((Math.floor(f / 4) + k) % 6) continue;
      const x = 20.5 + (k * 7) % 27, y = 21.5 + (k * 13) % 9 + Math.abs(k % 27 - 13) * 0.1;
      glint(x, y, "ffd8a0", 3); glint(x - 0.3, y - 0.3, "fffdf0", 2);
    }
    steam(23, 17, f, 0, 12); steam(36, 14, f, 9, 9); steam(47, 17, f, 16, 11);
    if (f % 12 < 6) sparkle(30, 23, 1, "ffe0a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return mentaiko_rice_hi;
},
function(){
const kiritanpo_hotpot_hi = (() => {
  // きりたんぽ鍋　12fps・48コマ
  const S = 76, OX = 3, OY = 4;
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
  const pot = mat("0c0a10 1c1822 302a3a 4a445a 6e6884 a8a2c0 e4e0f4", grit(0.07));
  const rice = mat("9c6c50 c49c78 e4c8a0 f6e4c0 fff4dc ffffff", crumbT(0.09));
  const toast = mat("4a1c0c 7a3814 b0601c d8882c f0b050", noise(0.5, 0.35));
  const soup = mat("5a3008 8a5412 b87c20 d8a030 f0c450 ffe490", noise(0.14, 0.18));
  const kino = mat("1c0c10 3a2018 5e3c28 8a6440 b08c60 d8bc90", furT(0.2));
  const meat = mat("8a4a20 b87438 e0a860 f8d090 fff0c8", crumbT(0.08));
  const leaf = mat("0e2a22 1e5430 329040 66c04a a8e468 e0ff9c", noise(0.3, 0.12));
  const rear = part(() => {
    ell(7, 39, 5, 4, pot); ell(61, 39, 5, 4, pot);
    ell(7, 39, 2.4, 1.8, "0c0a10"); ell(61, 39, 2.4, 1.8, "0c0a10");
    ell(34, 37, 28, 12, pot, { b: 0.06 });
    ell(34, 37, 26, 10.4, "1c1822");
    ell(34, 37, 24.5, 9.4, soup, { v: (x, y) => 0.4 + (y - 30) * 0.025 });
  });
  const mai = part(() => {
    for (const [x, y, rx, ry] of [[24, 27, 5.5, 5], [18, 30, 6, 5], [15, 35, 5, 4]]) {
      for (let k = 0; k < 9; k++) {
        const a = Math.PI * (1 + k / 8), px = x + Math.cos(a) * rx * 0.6, py = y + Math.sin(a) * ry * 0.6;
        ell(px, py, 2.7, 2.2, kino, { b: (k % 3) * 0.08 - 0.05 });
        line(px - 1.6, py - 0.8, px + 1.2, py - 1.2, "d8bc90", 1);
        line(px - 1.8, py + 1.4, px + 1.8, py + 1.4, "3a2018", 1, { on: true });
      }
    }
  });
  const tube = (x0, y0, x1, y1) => part(() => {
    seg(x0, y0, x1, y1, 4.6, 4.6, rice);
    for (const t of [0.22, 0.52, 0.8]) {
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      seg(x - 2.6, y + 1.6, x + 3.4, y - 1.4, 1.5, 1.5, toast, { on: true });
      seg(x - 1.4, y + 0.8, x + 1.8, y - 0.8, 0.6, 0.6, "7a3814", { on: true });
    }
    ell(x1, y1, 4.2, 4.2, rice, { b: 0.14 });
    ell(x1, y1, 3.3, 3.3, "d8a468");
    ell(x1, y1, 2.4, 2.4, "8a4a2a"); ell(x1 + 0.3, y1 + 0.3, 1.7, 1.7, "3a1c1e");
  });
  const t1 = tube(30, 39, 38, 18), t2 = tube(41, 40, 52, 24);
  const seri = part(() => {
    for (const [x, y] of [[45, 40], [50, 37], [55, 39], [52, 42], [23, 42]]) {
      line(x, y + 4, x + 1, y, "236b38", 3);
      for (const [dx, dy, r] of [[-1.6, -1, 2.3], [1, -2.2, 2], [3, 0, 2.2]]) {
        ell(x + dx, y + dy, r, r * 0.75, leaf);
        line(x + 0.6, y + 0.4, x + dx * 1.3, y + dy * 1.3, "e0ff9c", 1, { on: true });
        dot(x + dx - r * 0.7, y + dy - r * 0.5, 0.45, "17402c");
      }
    }
  });
  const chick = (x, y, rx, ry) => part(() => {
    ell(x, y, rx, ry, meat);
    path([[x - 4, y + 1], [x - 1, y + 2], [x + 3, y + 0.6]], "b87438", 1, { on: true });
    path([[x - 3, y - 1], [x, y], [x + 2, y - 2]], "e0a860", 1, { on: true });
    dot(x - 2.4, y - 1.8, 0.8, "fffaf0", { on: true });
    for (let k = 0; k < 4; k++) dot(x - 3 + rnd(k, x) * 6, y - 2 + rnd(k, y) * 4, 0.45, "8a4a20", { on: true });
  });
  const c1 = chick(19, 40, 6, 4.5), c2 = chick(32, 42, 6, 4);
  const front = part(() => {
    const lip = x => 37 + 11 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 28.5) ** 2));
    const body = cyl(5, 63);
    poly([[6, 38], [62, 38], [60, 48], [53, 58], [45, 62], [23, 62], [15, 58], [8, 48]], pot, { v: (x, y) => y < lip(x) - 2 ? -9 : body(x) * 0.85 });
    for (let x = 6.3; x < 62; x += 0.3) line(x, lip(x) - 1.6, x, lip(x) - 0.6, x < 38 ? "a8a2c0" : "6e6884", 1);
    for (let x = 14; x < 52; x += 0.5) {
      line(x, 55 + Math.sin(x * 0.7) * 1.1, x, 55.4 + Math.sin(x * 0.7) * 1.1, x % 5 < 3 ? "e09c5a" : "b86e38", 2, { on: true });
    }
    path([[11, 46], [15, 53], [20, 57]], "a8a2c0", 2, { on: true });
    line(25, 62, 43, 62, "302a3a", 2);
  });
  function scene(f) {
    const bob = k => Math.round(wob(f, 4, k));
    put(rear);
    put(mai, 0, bob(0)); put(t1, 0, bob(1)); put(t2, 0, bob(2.5)); put(seri, 0, bob(4)); put(c1, 0, bob(3)); put(c2, 0, bob(5));
    put(front);
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 5) % 16;
      const x = [13, 27, 39, 57, 25, 46, 37][k], y = [40, 44, 44, 40, 37, 44, 38][k];
      if (t < 12) {
        const r = 0.7 + t * 0.13;
        for (let a = 0; a < 6.28; a += t < 9 ? 0.35 : 1.4) glint(x + Math.cos(a) * r, y - t * 0.1 + Math.sin(a) * r * 0.8, a > 3.4 && a < 5 ? "fffbe0" : "ffd850", 2);
        if (t < 9) glint(x - r * 0.4, y - r * 0.4 - t * 0.1, "ffffff", 2);
      }
    }
    steam(15, 22, f, 3, 14); steam(29, 14, f, 12, 9); steam(58, 24, f, 19, 14);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return kiritanpo_hotpot_hi;
},
function(){
const hoto_noodles_hi = (() => {
  // ほうとう　12fps・48コマ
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
  const iron = mat("0c0a10 201c28 38323f 585266 807a94 b4b0c4 ecEAf8", grit(0.09));
  const miso = mat("4a2008 7a3c10 a8601c c8842c e0a848 f8cc74", noise(0.15, 0.2));
  const dough = mat("a8782c cca050 e8c478 f8e0a0 fff0c4 fffae8", noise(0.2, 0.08));
  const lid = part(() => {
    ell(56, 38, 7, 19, WOOD, { b: -0.08 });
    ell(54.6, 38, 5.4, 17.4, WOOD, { v: (x, y) => 0.66 - (x - 54) * 0.03 - (y - 38) * 0.006 });
    for (const x of [52, 54.5, 57]) path([[x, 24], [x - 0.8, 34], [x + 0.4, 44], [x, 52]], "8a4a2a", 1, { on: true });
    seg(59.5, 30, 59.5, 46, 2, 2, WOOD);
    line(58.6, 31, 58.6, 45, "f8d098", 1);
  });
  const rear = part(() => {
    seg(8, 37, 6, 29, 1.6, 1.6, iron); seg(48, 37, 50, 29, 1.6, 1.6, iron);
    path([[6, 29], [12, 20], [20, 16]], "585266", 2);
    ell(28, 37, 23, 10, iron, { b: 0.05 });
    ell(28, 37, 21.2, 8.6, "201c28");
    ell(28, 37, 20, 8, miso, { v: (x, y) => 0.42 + (y - 31) * 0.03 });
  });
  const noodle = (x0, y0, len, amp, ph) => part(() => {
    for (let k = 0; k < len; k += 0.4) {
      const y = y0 + amp * Math.sin(k * 0.35 + ph);
      line(x0 + k, y, x0 + k, y + 3.6, "a8782c", 2);
      line(x0 + k, y + 0.2, x0 + k, y + 2.8, "f8e0a0", 2);
      line(x0 + k, y + 0.2, x0 + k, y + 0.8, "fffae8", 2);
      if (h2(k * 10, ph * 9) > 0.8) dot(x0 + k, y + 1.8, 0.4, "e8c478");
    }
  });
  const n1 = noodle(12, 33, 24, 2, 0), n2 = noodle(20, 39, 22, 2, 2.4), n3 = noodle(8, 40, 18, 1.6, 4.2);
  const shii = part(() => {
    seg(19, 31, 19, 35.6, 2.6, 2.4, CREAM);
    ell(19, 30, 7, 4, BROWN, { b: 0.05 });
    path([[16, 30], [19, 28], [22, 31]], "f3e6d2", 2); line(17, 28.4, 21, 32, "f3e6d2", 2);
    dot(15.5, 28.6, 0.7, "e09c5a");
  });
  const squash = (x, y) => part(() => {
    poly([[x - 7, y + 3], [x - 3, y - 5], [x + 6, y - 2], [x + 5, y + 5]], mat("8a3014 bd4c1c ea7424 ff9c32 ffbc40 ffe080", noise(0.35, 0.12)));
    poly([[x - 5, y + 2], [x - 2, y - 3], [x + 4, y - 1], [x + 1, y + 2]], GOLD, { b: 0.05 });
    line(x - 3, y - 5, x + 6, y - 2, "17402c", 4); line(x - 2.8, y - 3.8, x + 5.8, y - 1, "6cc24a", 2);
    for (let k = 0; k < 4; k++) dot(x - 2 + k * 2.2, y - 5 + k * 0.75, 0.45, "b4e46a");
    line(x - 2, y, x + 1, y - 1, "fff8c0", 2);
  });
  const s1 = squash(33, 30), s2 = squash(41, 37);
  const negi = part(() => {
    for (const [x, y] of [[12, 34], [18, 37]]) {
      ell(x, y, 3.4, 2.8, GREEN); ell(x, y - 0.2, 2.4, 1.9, "e8ffa8"); ell(x, y - 0.1, 1.5, 1.2, "fff6e6"); ell(x, y, 0.6, 0.5, "b4e46a");
    }
  });
  const lifted = part(() => {
    for (const x of [17, 23]) {
      for (let y = 22; y <= 40; y += 0.4) {
        const w = x + Math.sin(y * 0.45 + x) * 1.6;
        line(w, y, w + 3.6, y, "a8782c", 2); line(w + 0.4, y, w + 2.8, y, "f8e0a0", 2); line(w + 0.6, y, w + 1.2, y, "fffae8", 2);
      }
    }
  });
  const sticks = part(() => {
    seg(7, 15, 30, 25, 0.6, 1.1, WOOD, { b: 0.12 });
    seg(8, 20, 30, 28, 0.6, 1.1, WOOD, { b: -0.05 });
  });
  const front = part(() => {
    const lip = x => 37 + 9.5 * Math.sqrt(Math.max(0, 1 - ((x - 28) / 23.5) ** 2));
    const body = cyl(4, 52);
    poly([[5, 38], [51, 38], [50, 49], [43, 58], [36, 61], [20, 61], [13, 58], [6, 49]], iron, { v: (x, y) => y < lip(x) - 2 ? -9 : body(x) * 0.88 });
    for (let x = 5.3; x < 51; x += 0.3) line(x, lip(x) - 1.6, x, lip(x) - 0.6, x < 32 ? "dcdae6" : "807a94", 1);
    for (let x = 10; x <= 46; x += 6) { dot(x, 52, 0.9, "b4b0c4"); dot(x + 0.3, 52.3, 0.5, "38323f"); }
    path([[9, 45], [11, 51], [16, 56]], "b4b0c4", 2, { on: true });
    poly([[16, 60.5], [20, 60.5], [19, 63], [17, 63]], iron); poly([[36, 60.5], [40, 60.5], [39, 63], [37, 63]], iron);
  });
  function scene(f) {
    const bob = k => Math.round(wob(f, 4, k));
    put(lid); put(rear);
    put(n1, 0, bob(0)); put(shii, 0, bob(2)); put(s1, 0, bob(1)); put(s2, 0, bob(3)); put(negi, 0, bob(5)); put(n2, 0, bob(2.4)); put(n3, 0, bob(4.2));
    const lift = bob(1.5);
    put(lifted, lift, lift); put(sticks, lift, lift);
    put(front);
    steam(14, 23, f, 0, 16); steam(27, 20, f, 8, 15); steam(40, 23, f, 16, 16);
    steam(21, 19, f, 13, 13); steam(34, 16, f, 2, 10);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return hoto_noodles_hi;
},
function(){
const imo_kenpi_hi = (() => {
  // 芋けんぴ　12fps・48コマ
  const S = 68, OX = -2, OY = -1;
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
  const candy = mat("5a2c08 9c5c10 d89420 fcc034 ffe060 fff6b0", noise(0.4, 0.12));
  const kraft = mat("4a2418 7a4424 a86c34 c8884a e0a860 f8cc88", grit(0.08));
  const stick = (x0, y0, x1, y1) => part(() => {
    seg(x0, y0, x1, y1, 2.2, 2.2, candy);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = -dy / l, uy = dx / l, sg = ux > 0 ? -1 : 1;
    line(x0 + ux * sg, y0 + uy * sg, x1 + ux * sg - dx * 0.08, y1 + uy * sg - dy * 0.08, "fff6b0", 2, { on: true });
    line(x0 - ux * sg * 1.3, y0 - uy * sg * 1.3, x1 - ux * sg * 1.3, y1 - uy * sg * 1.3, "c47c14", 2, { on: true });
    ell(x1, y1, 1.7, 1.7, "ffe060", { on: true });
    dot(x1 - 0.6, y1 - 0.5, 0.6, "fffdf0");
    for (let k = 0; k < 3; k++) { const t = 0.25 + k * 0.22; dot(x0 + dx * t + ux * (rnd(k, x1) - 0.5) * 2, y0 + dy * t + uy * (rnd(k, x1) - 0.5) * 2, 0.4, "9c5c10", { on: true }); }
  });
  const sticks = [[25, 36, 14, 14], [31, 36, 27, 9], [41, 36, 52, 13], [36, 36, 41, 8], [22, 36, 9, 24], [46, 36, 59, 25], [28, 36, 19, 10], [39, 36, 34, 12], [43, 36, 47, 18], [33, 36, 35, 17], [23, 36, 22, 18]].map(q => stick(...q));
  const bag = part(() => {
    const body = cyl(10, 58);
    poly([[13, 31], [17, 28], [21, 32], [26, 28], [31, 32], [36, 28], [41, 32], [46, 28], [51, 32], [55, 29], [52, 63], [16, 63]], kraft, { v: (x, y) => body(x) + (y < 37 ? 0.1 : 0) });
    line(14, 37, 54, 37, "7a4424", 2); line(14, 38.4, 54, 38.4, "f8cc88", 1, { on: true });
    path([[21, 39], [20, 49], [19, 61]], "7a4424", 2); path([[22, 39], [21, 49], [20, 61]], "e0a860", 1);
    path([[48, 39], [49, 50], [50, 61]], "7a4424", 2);
    for (let x = 18; x < 52; x += 3) line(x, 34, x + 0.4, 36, "a86c34", 1, { on: true });
    path([[22, 58], [27, 61], [33, 59]], "a86c34", 1, { on: true });
    ell(34, 50, 10.4, 9.4, "7a4424"); ell(34, 50, 9.6, 8.6, CREAM, { b: 0.08 });
    seg(29, 53, 39, 47, 2.6, 3.4, mat("4a0c30 7a2050 a8346a d05080 f07ca0", noise(0.45, 0.25)));
    line(31, 50, 37, 46, "ff96b4", 2);
    for (const [x, y] of [[31, 52], [35, 50], [38, 48]]) line(x, y, x + 0.9, y + 0.5, "4a0c30", 1);
    ell(41, 45, 2.8, 1.8, GREEN); line(39, 46, 43, 44, "e8ffa8", 1);
    line(28, 54, 26.6, 55.4, "6e3824", 2);
  });
  function scene(f) {
    sticks.forEach(s => put(s));
    put(bag);
    const t = f % 24, up = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
    const cx = 51 + up * 4, cy = 27 - up * 18, ang = -1.1 + (t < 16 ? t / 16 * Math.PI : 0);
    put(stick(cx - Math.cos(ang) * 6, cy - Math.sin(ang) * 6 + 2, cx + Math.cos(ang) * 6, cy + Math.sin(ang) * 6 + 2));
    const band = Math.round((((f % 24) * 3 + 8) + 8 + OX + OY) * Z);
    for (let y = Math.round(7 * Z); y < Math.round(28 * Z); y++) {
      for (let x = band - y - 3; x <= band - y + 2; x++) {
        if (x < 1 || x > size - 2) continue;
        const i = y * size + x, c = fb[i];
        if (c && ((c >> 8) & 255) > 100) fb[i] = mixc(c, 0xffffffff, x > band - y - 1 ? 0.75 : 0.4);
      }
    }
    if (f % 24 >= 16) sparkle(12, 10, 2, "ffe870");
    if (f % 24 < 8) sparkle(58, 41, 2, "ffe870");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return imo_kenpi_hi;
},
function(){
const yatsuhashi_hi = (() => {
  // 生八ツ橋　12fps・48コマ
  const S = 72, OX = 1, OY = 0;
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
  const nikki = mat("5e2a18 8a4a24 b47038 d89450 f0b870 ffdca0", grit(0.11));
  const matcha = mat("17401c 2c6428 488c30 6cb440 98d858 d0f488", grit(0.11));
  const anko = mat("0c0608 24101a 3c1c24 5a2c30 7c4844", noise(0.5, 0.35));
  const tray = part(() => {
    ell(34, 47, 30, 16, WOOD, { b: -0.04 });
    ell(34, 45, 27, 13, WOOD, { v: (x, y) => 0.68 - (x - 34) * 0.004 - (y - 45) * 0.008 });
    for (let k = 0; k < 4; k++) {
      const y = 40 + k * 5;
      path([[14 + k * 3, y], [24 + k * 4, y + 1.2], [30 + k * 6, y + 0.6]], "8a4a2a", 1, { on: true });
    }
    for (let x = 12; x < 56; x += 0.5) { const q = (x - 34) / 27; line(x, 45 + 13 * Math.sqrt(1 - q * q), x, 45.3 + 13 * Math.sqrt(1 - q * q), "f8d098", 1); }
  });
  const sweet = (cx, by, m, hi, lo, wd) => part(() => {
    const top = by - 22, w = 14 + wd;
    poly([[cx - w + 1, by], [cx + w - 1, by], [cx + w - 3, by + 4.4], [cx - w + 3, by + 4.4]], anko, { v: (x, y) => 0.62 - (y - by) * 0.09 - Math.abs(x - cx + 4) * 0.015 });
    for (let k = 0; k < 14; k++) ell(cx - 10 + k * 1.5 + rnd(k, cx), by + 1 + rnd(k, by) * 2, 0.9, 0.8, anko, { on: true, b: 0.15 });
    line(cx - w + 4, by + 4.6, cx + w - 4, by + 4.6, hi, 2);
    poly([[cx - w - 1, by], [cx - w + 1.4, by - 3], [cx - 2.4, top + 1], [cx, top], [cx + 2.4, top + 1], [cx + w - 1.4, by - 3], [cx + w + 1, by], [cx + w - 2, by + 1.2], [cx - w + 2, by + 1.2]], m, { v: (x, y) => {
      const u = (x - cx) * 0.7 + (y - by + 11);
      return 0.66 - u * 0.022 + (y > by - 2 ? -0.1 : 0);
    } });
    path([[cx - w + 3, by - 2], [cx - 6, by - 12], [cx - 1.6, top + 3]], hi, 2);
    path([[cx - w + 3, by - 0.8], [cx, by - 0.2], [cx + w - 3, by - 0.8]], lo, 2);
    path([[cx + 1, top + 3], [cx + 5, top + 12], [cx + w - 4, by - 2]], lo, 1);
    for (let k = 0; k < 40; k++) {
      const x = cx - 9 + rnd(k, cx + 1) * 18, y = by - 16 + rnd(k, by + 1) * 14;
      dot(x, y, 0.4, k % 3 ? hi : lo, { on: true });
    }
  });
  const list = [[21, 33, 0, 0], [47, 33, 1, 1], [20, 52, 1, 3], [46, 52, 0, 2]].map(([cx, by, g, idx]) => {
    const m = g ? matcha : nikki, hi = g ? "d0f488" : "ffdca0", lo = g ? "2c6428" : "8a4a24";
    return { cx, by, idx, s: [sweet(cx, by, m, hi, lo, 0), sweet(cx, by, m, hi, lo, 1), sweet(cx, by, m, hi, lo, -1)] };
  });
  function scene(f) {
    put(tray);
    for (const q of list) {
      const t = (f - q.idx * 6 + N) % 24;
      const d = t < 3 ? 2 : t < 6 ? -2 : t < 9 ? 1 : 0;
      put(q.s[d > 0 ? 1 : d < 0 ? 2 : 0], 0, d);
      if (t >= 3 && t < 7) sparkle(q.cx - 3, q.by - 12, 1, "fff8c0");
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
return yatsuhashi_hi;
},
function(){
const panettone_hi = (() => {
  // パネトーネ　12fps・48コマ
  const S = 68, OX = -2, OY = -2;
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
  const crust = mat("4a1c10 8a3c14 bc641c e08c2c f8b448 ffd880", noise(0.22, 0.2));
  const crumb = mat("b8842c dcac48 f8d468 ffe890 fff6c0 fffce8", crumbT(0.14));
  const paper = mat("3a1c1e 5e2f22 8a4a2a b86e38 e09c5a f8cc88");
  const fruit = (x, y, m) => { ell(x, y, 1.9, 1.4, m); dot(x - 0.5, y - 0.5, 0.45, "fff0d0"); };
  const CITRON = mat("8a5412 cf8d1e ffcb3d ffe870 fff8c0");
  const dome = part(() => {
    ell(26, 29, 20, 21, crust);
    poly([[8, 28], [45, 28], [45, 39], [8, 39]], crust, { v: cyl(6, 47) });
    path([[14, 16], [20, 18], [27, 24]], "8a3c14", 3); path([[14, 15], [20, 16.6], [27, 23]], "ffd880", 1);
    path([[36, 13], [31, 18], [25, 23]], "8a3c14", 3); path([[35, 12.4], [30, 17], [25, 22]], "ffd880", 1);
    ell(20, 17, 6, 3, crust, { b: 0.18, on: true });
    for (const [x, y] of [[15, 24], [30, 14], [37, 24], [21, 32], [33, 32], [12, 33], [25, 20]]) fruit(x + 1.2, y + 0.8, RED);
    for (const [x, y] of [[23, 12], [40, 31], [28, 27], [17, 19]]) fruit(x + 1, y + 1, GREEN);
    for (const [x, y] of [[36, 18], [13, 29]]) fruit(x + 1, y + 1, CITRON);
    for (let k = 0; k < 26; k++) dot(10 + rnd(k, 1) * 32, 12 + rnd(k, 2) * 20, 0.45, "ffd880", { on: true });
  });
  const mold = part(() => {
    const body = cyl(6, 47);
    poly([[7, 37], [45, 37], [42, 62], [10, 62]], paper, { v: (x, y) => {
      const u = ((x - 26) / (19 - (y - 37) * 0.12) + 1) * 7;
      return body(x) + ((u - Math.floor(u)) < 0.3 ? -0.18 : (u - Math.floor(u)) < 0.55 ? 0.1 : 0);
    } });
    for (let x = 7; x < 45; x += 2) ell(x + 1, 37.2, 1.2, 1, paper, { b: 0.15 });
  });
  const ribbon = part(() => {
    poly([[8, 45], [44, 45], [43.6, 51], [8.6, 51]], RED, { v: cyl(6, 47) });
    line(9, 46, 43, 46, "ff6a58", 1, { on: true }); line(9, 50, 43, 50, "6e0f1e", 1, { on: true });
    poly([[24, 49], [20, 59], [23, 57], [26, 60], [27, 49]], RED, { b: -0.08 });
    poly([[27, 49], [32, 58], [30.4, 57.4], [29, 59.4], [25, 49]], RED);
    poly([[25, 47], [16, 41], [15, 52]], RED, { b: 0.05 }); poly([[27, 47], [36, 41], [37, 52]], RED, { b: -0.04 });
    path([[17, 43], [21, 45], [24, 47]], "ffc0a8", 2); path([[34, 43], [31, 45], [29, 46.6]], "ff6a58", 2);
    line(18, 49, 23, 48, "6e0f1e", 2); line(34, 49, 29, 48, "6e0f1e", 2);
    ell(26, 48, 3.5, 3.5, RED, { b: 0.08 }); dot(25, 46.8, 0.7, "ffc0a8");
  });
  const slice = part(() => {
    poly([[45, 16], [50, 17], [54, 22], [56, 30], [56, 57], [45, 57]], crumb, { v: (x, y) => 0.78 - (x - 45) * 0.022 - (y - 16) * 0.004 });
    path([[45, 16], [50, 17], [54, 22], [55.4, 30], [55.4, 56]], "bc641c", 4);
    path([[46, 16], [50, 17.4], [53.4, 22], [54.6, 30]], "f8b448", 1);
    for (const [a, b] of [[3, 24], [6, 33], [2, 41], [7, 46], [4, 52], [8, 27], [3, 30], [7, 21], [5, 37]]) {
      ell(45.6 + a, b, 1.1, 0.8, "dcac48"); dot(45.8 + a, b + 0.5, 0.45, "fff6c0");
    }
    for (const [a, b, m] of [[5, 27, RED], [2, 34, GREEN], [6, 40, RED], [3, 47, ORG], [7, 52, RED], [4, 20, ORG]]) fruit(46 + a, b + 1, m);
    poly([[45, 55], [57, 55], [56.4, 62], [45.4, 62]], paper, { v: (x, y) => ((x - 45) % 4 < 1.2 ? 0.25 : 0.55) });
    line(45, 55.4, 57, 55.4, "f8cc88", 2);
  });
  function scene(f) {
    const ease = v => v * v * (3 - 2 * v);
    const dx = 7 * (f < 8 ? 0 : f < 18 ? ease((f - 8) / 10) : f < 34 ? 1 : f < 44 ? 1 - ease((f - 34) / 10) : 0);
    put(dome); put(mold); put(ribbon); put(slice, dx, 0);
    if (dx >= 6 && f % 8 < 5) sparkle(56, 11, 2, "ffe870");
    if (f < 8) sparkle(16, 13, 2, "ffe870");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return panettone_hi;
},
function(){
const pierogi_dumplings_hi = (() => {
  // ピエロギ　12fps・48コマ
  const S = 68, OX = -1, OY = -2;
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
  const plate = mat("5a5468 85809a b4b0c4 dcdae6 f4f2fc ffffff");
  const dough = mat("a8845c ccac80 e8d0a4 f8e8c4 fff6e0 ffffff", noise(0.18, 0.09));
  const onion = mat("5a2c08 9c5c10 cf8d1e ecb030 ffd860", noise(0.5, 0.2));
  const dish = part(() => {
    ell(34, 43, 29, 19, plate);
    ell(34, 43, 26.4, 16.4, "3468c8"); ell(34, 43, 25, 15.2, "f4f2fc");
    ell(34, 43, 23.6, 14, plate, { v: (x, y) => 0.6 + (x - 34) * 0.004 + (y - 43) * 0.008 });
    for (let a = 0; a < 6.28; a += 0.28) dot(34 + Math.cos(a) * 27.7, 43 + Math.sin(a) * 17.7, 0.55, "52a0ea");
    path([[9, 40], [13, 34], [20, 29]], "ffffff", 2);
  });
  const piero = (cx, cy, rx, ry) => part(() => {
    for (let k = 0; k <= 9; k++) {
      const a = Math.PI * (1.02 + k * 0.106);
      ell(cx + Math.cos(a) * (rx - 1.2), cy + Math.sin(a) * (ry - 1.2), 2.4, 2.4, dough);
    }
    area(cx - rx, cy - ry, cx + rx, cy + 3, (lx, ly, x, y) => {
      const nx = (lx - cx) / (rx - 2), ny = (ly - cy) / (ly > cy ? 3 : ry - 2), q = nx * nx + ny * ny;
      return q >= 1 ? 0 : paint(dough, lt(nx, ny * 0.8, Math.sqrt(1 - q)), lx, ly, x, y);
    });
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI * (1.07 + k * 0.106), c = Math.cos(a), s = Math.sin(a);
      line(cx + c * (rx - 3.6), cy + s * (ry - 3.6), cx + c * (rx - 1), cy + s * (ry - 1), "b89870", 2);
      line(cx + c * (rx - 3.6) - 0.6, cy + s * (ry - 3.6), cx + c * (rx - 1) - 0.6, cy + s * (ry - 1), "fff6e0", 1);
    }
    ell(cx - 1.6, cy - 2, 3.4, 2.2, "d8a048", { on: true });
    ell(cx - 2, cy - 2.4, 2.4, 1.4, GOLD, { on: true }); dot(cx - 3.2, cy - 3, 0.6, "fffbe0");
    for (const [a, b] of [[4, -3], [5, -1.6], [2, -5], [-5, 0.6]]) dot(cx + a, cy + b, 0.55, "b86e38", { on: true });
  });
  const d1 = piero(23, 34, 13, 14), d2 = piero(45, 33, 13, 14), d3 = piero(20, 50, 13, 13);
  const onions = part(() => {
    for (const [x, y] of [[36, 45], [40, 43], [33, 50], [44, 46], [38, 52], [34, 40], [41, 50]]) {
      seg(x - 2.2, y, x, y - 1.4, 1.1, 1.3, onion); seg(x, y - 1.4, x + 2.2, y - 0.4, 1.3, 0.9, onion);
      line(x - 1.6, y - 0.9, x + 0.6, y - 1.8, "fff0b0", 1);
    }
  });
  const cream = part(() => {
    ell(47, 50, 10, 6, CREAM, { b: 0.08 });
    ell(47, 45.6, 6.4, 4.2, CREAM, { b: 0.1 });
    seg(48, 43, 51.4, 39, 2.2, 0.5, CREAM, { b: 0.1 });
    path([[40, 49], [44, 52.4], [50, 52.6], [55, 50]], "d9c9bf", 2, { on: true });
    path([[43, 46], [46, 47.8], [50, 47], [51, 44]], "ffffff", 2, { on: true });
  });
  const herbs = part(() => {
    for (const [x, y] of [[47, 44], [33, 46], [41, 49], [24, 30], [46, 28], [20, 46]]) {
      line(x, y, x + 3, y - 2, "236b38", 2);
      for (const [a, b] of [[0.4, -1.6], [2.4, -2.8], [2.4, 0.4], [3.6, -1.6]]) ell(x + a, y + b, 1.1, 0.8, GREEN, { b: 0.1 });
    }
  });
  const butter = part(() => {
    poly([[30, 24], [36, 21], [42, 24], [36, 27]], GOLD, { b: 0.1 });
    poly([[30, 24], [36, 27], [36, 31], [30, 28]], GOLD, { v: () => 0.55 });
    poly([[36, 27], [42, 24], [42, 28], [36, 31]], GOLD, { v: () => 0.32 });
    line(32.4, 23.8, 36, 22, "fffbe0", 2);
  });
  function scene(f) {
    const drip = Math.floor((f % 24) / 3);
    put(dish); put(d1); put(d2); put(d3); put(onions); put(cream); put(herbs); put(butter);
    draw(() => { seg(33, 29, 33, 31 + drip, 1.3, 1.6, GOLD); dot(32.5, 30.4 + drip, 0.5, "fffbe0"); });
    const s = (f % 24) * 2, y = 36 + Math.round(wob(f, 2));
    glint(12 + s, y, "ffffff", 3); glint(11 + s, y + 1, "ffee8c", 2);
    if (f % 16 < 8) sparkle(34, 22, 2, "ffe870");
    if (f % 16 >= 8) sparkle(52, 43, 1, "a4daff");
    steam(20, 17, f, 4, 9); steam(50, 17, f, 16, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return pierogi_dumplings_hi;
},
function(){
const satay_skewers_hi = (() => {
  // サテ　12fps・48コマ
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
  const leafm = mat("0e2a22 17402c 236b38 3a9a3e 6cc24a b4e46a", noise(0.2, 0.1));
  const meat = mat("2a0c0c 4a1c14 7a3418 a85424 d07c34 f0a850 ffd488", crumbT(0.15));
  const sauce = mat("3a1808 6a3410 9c5c18 c07c24 e0a040 fcc868", noise(0.3, 0.2));
  const dish = part(() => {
    ell(50, 50, 13, 6, CREAM, { b: 0.06 });
    ell(50, 50, 11, 4.5, "8c7480");
    ell(50, 50, 10.5, 4.2, sauce, { v: (x, y) => 0.4 + (y - 46) * 0.05 });
    const body = cyl(36, 64);
    area(37, 50, 63, 63, (lx, ly, x, y) => {
      const nx = (lx - 50) / 13;
      if (Math.abs(nx) > 1) return 0;
      const top = 50 + 5.5 * Math.sqrt(1 - nx * nx), bot = 50 + 12 * Math.sqrt(1 - nx * nx * 0.7);
      return ly >= top && ly <= bot ? paint(CREAM, body(lx), lx, ly, x, y) : 0;
    });
    path([[40, 58], [45, 60], [50, 60.6], [56, 59.8], [60, 58]], "3468c8", 2, { on: true });
    for (const [x, y, r] of [[46, 49, 0.9], [53, 51, 0.8], [50, 48, 0.7], [55, 49, 0.6], [44, 51, 0.6], [49, 51.6, 0.6]]) { dot(x, y, r, "fcc868"); dot(x + 0.4, y + 0.4, r * 0.55, "6a3410"); }
    path([[42, 49], [45, 47.4], [50, 46.8]], "ffe29a", 1, { on: true });
  });
  const leaves = part(() => {
    poly([[3, 49], [10, 38], [24, 32], [44, 31], [58, 36], [65, 42], [57, 54], [42, 61], [22, 62], [10, 58]], leafm, { v: (x, y) => x * 0.4 + y > 64 ? 0.3 : x * 0.4 + y > 52 ? 0.52 : 0.72 });
    line(3, 49, 64, 42, "b4e46a", 2, { on: true });
    for (let x = 10; x < 60; x += 6) {
      const y = 49 - (x - 3) * 0.115;
      path([[x, y], [x + 3, y - 5], [x + 7, y - 11]], "6cc24a", 1, { on: true });
      path([[x, y + 1], [x + 3, y + 6], [x + 6, y + 12]], "17402c", 1, { on: true });
    }
  });
  const piece = (x, y, r) => {
    ell(x, y, 5.2 * r, 4.6 * r, meat);
    line(x - 3.4, y + 1, x + 0.8, y - 3.2, "2a0c0c", 3, { on: true });
    line(x - 0.4, y + 3.2, x + 3.4, y - 0.4, "2a0c0c", 3, { on: true });
    line(x - 2.6, y + 1.4, x + 1.4, y - 2.6, "7a3418", 1, { on: true });
    dot(x - 2.2, y - 2, 0.9, "ffd488", { on: true }); dot(x + 1.6, y - 1.6, 0.5, "ffee8c", { on: true });
  };
  const skewer = (x0, y0, x1, y1) => part(() => {
    seg(x0, y0, x1, y1, 1.1, 1.1, WOOD, { b: 0.22 });
    for (const t of [0.42, 0.61, 0.8]) {
      draw2(() => piece(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 1));
    }
  });
  // 串の肉の間に境目の線を入れる
  function draw2(fn) {
    const keep = sc.slice(), k = [bx0, by0, bx1, by1];
    sc.fill(0); fn();
    for (let i = size; i < sc.length - size; i++) {
      if (sc[i]) continue;
      const n = sc[i - 1] || sc[i + 1] || sc[i - size] || sc[i + size];
      if (n && keep[i]) keep[i] = ink(n);
    }
    for (let i = 0; i < sc.length; i++) if (sc[i]) keep[i] = sc[i];
    sc.set(keep);
    bx0 = Math.min(bx0, k[0]); by0 = Math.min(by0, k[1]); bx1 = Math.max(bx1, k[2]); by1 = Math.max(by1, k[3]);
  }
  const s1 = skewer(6, 50, 36, 17), s2 = skewer(12, 57, 49, 22), s3 = skewer(20, 61, 60, 32);
  const lstick = part(() => seg(63, 17, 41, 40, 1.1, 1.1, WOOD, { b: 0.22 }));
  const lmeat = part(() => {
    draw2(() => { piece(53, 26, 1); });
    draw2(() => { piece(47, 32, 1); });
    ell(46, 35, 4.5, 3.5, sauce, { b: 0.1 }); ell(51, 28, 3, 2.5, sauce, { b: 0.1 });
    dot(45, 33.6, 0.8, "ffe29a"); dot(50.4, 27.2, 0.7, "ffe29a");
  });
  function scene(f) {
    put(leaves); put(s1); put(s2); put(s3); put(dish);
    const lift = Math.round(wob(f, 2));
    put(lstick, 0, lift); put(lmeat, 0, lift);
    const t = f % 16;
    if (t < 8) draw(() => seg(45, 38 + lift, 45, 39 + lift + t / 2, 0.8, 1.4, sauce, { b: 0.1 }));
    else {
      const y = 43 + (t - 8);
      if (y < 50) draw(() => ell(45, y, 1.6, 2.3, sauce, { b: 0.1 }));
      else { glint(42, 48, "e0a040", 3); glint(48, 48, "e0a040", 3); glint(45, 46.6, "fcc868", 3); }
    }
    steam(14, 27, f, 0, 17); steam(27, 17, f, 11, 11); steam(8, 34, f, 17, 18);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return satay_skewers_hi;
},
function(){
const arancini_balls_hi = (() => {
  // アランチーニ　12fps・48コマ
  const S = 72, OX = 1, OY = 1;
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
  const fried = mat("5a2808 8a4c10 bc7c18 e4a828 fcc838 ffe470 fff8b8", crumbT(0.17));
  const riceIn = mat("b87c20 e0a830 fccc50 ffe488 fff4c0", crumbT(0.14));
  const rag = mat("3a0616 6e0f1e a3162a d02432 ec3d3c ff8068", noise(0.6, 0.4));
  const cheese = mat("c89030 f0bc48 ffe070 fff4a8 fffce0");
  const plate = part(() => {
    ell(34, 56, 30, 8, GRAY, { b: 0.2 });
    ell(34, 55, 26, 5.6, GRAY, { v: (x, y) => 0.62 + (y - 55) * 0.02 });
    path([[8, 56], [14, 60], [26, 63]], "f8f6ff", 2, { on: true });
  });
  const crumbs = (cx, cy, r) => {
    for (let k = 0; k < 60; k++) {
      const x = cx - r + rnd(k, cx) * r * 2, y = cy - r + rnd(k, cy) * r * 2;
      dot(x + 0.5, y + 0.6, 0.6, "a86c14", { on: true }); dot(x, y, 0.55, k % 3 ? "ffe470" : "fff8b8", { on: true });
    }
  };
  const cone = part(() => {
    poly([[20, 6], [23, 8], [30, 20], [37, 35], [34, 43], [22, 46], [10, 43], [7, 35], [13, 20], [18, 8]], fried, { v: (x, y) => cyl(20 - (y - 2) * 0.42, 24 + (y - 2) * 0.38)(x) - (y > 38 ? (y - 38) * 0.035 : 0) });
    crumbs(22, 27, 17);
    path([[18, 11], [15, 19], [11, 28]], "fff8b8", 2, { on: true });
  });
  const ball = part(() => { ell(52, 47, 11, 11, fried); crumbs(52, 47, 11); dot(47, 42, 1.2, "fff8b8"); });
  const lower = part(() => {
    area(10, 47, 40, 62, (lx, ly, x, y) => {
      const nx = (lx - 25) / 14, ny = (ly - 47) / 14, q = nx * nx + ny * ny;
      return q >= 1 ? 0 : paint(fried, lt(nx, ny * 0.7, Math.sqrt(1 - q)), lx, ly, x, y);
    });
    crumbs(25, 53, 9);
    ell(25, 47, 14, 6, "bc7c18");
    ell(25, 47, 12.6, 4.9, riceIn, { v: (x, y) => 0.7 - (y - 47) * 0.02 });
    for (let k = 0; k < 40; k++) ell(14 + rnd(k, 3) * 22, 43.5 + rnd(k, 4) * 7, 0.8, 0.6, riceIn, { on: true, b: rnd(k, 5) * 0.4 - 0.1 });
    ell(25, 47, 8, 3.4, rag);
    for (const [x, y, c] of [[21, 46, "6cc24a"], [28, 47, "ff9c32"], [24, 48.4, "b4e46a"], [30, 46, "ffc25a"], [25, 45.4, "ff9c32"]]) { dot(x, y, 0.8, c); }
    dot(22.6, 45.6, 0.5, "ffc0a8");
  });
  function scene(f) {
    const lift = Math.round(3 - 3 * Math.cos(f / N * Math.PI * 2));
    const ux = 46 + Math.round(lift * 0.5), uy = 24 - lift;
    put(plate); put(cone); put(ball); put(lower);
    draw(() => {
      area(ux - 12, uy - 12, ux + 12, uy + 6, (lx, ly, x, y) => {
        const u = (lx - ux) * 0.94 + (ly - uy) * 0.34, v = (ly - uy) * 0.94 - (lx - ux) * 0.34;
        const nx = u / 12, ny = v / (v < 0 ? 12 : 4.5), q = nx * nx + ny * ny;
        if (q >= 1) return 0;
        if (v > -4 && (u / 11) ** 2 + (v / 4) ** 2 < 1) {
          const c = (u / 6.5) ** 2 + (v / 2.4) ** 2;
          return paint(c < 1 ? rag : riceIn, c < 1 ? 0.55 - c * 0.15 : 0.68, lx, ly, x, y);
        }
        return paint(fried, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
      });
      for (let k = 0; k < 22; k++) {
        const a = rnd(k, 8) * 2.8 - 2.9, r = 3 + rnd(k, 9) * 6;
        dot(ux + Math.cos(a) * r + 1, uy - 3 + Math.sin(a) * r, 0.55, k % 2 ? "ffe470" : "a86c14", { on: true });
      }
    });
    draw(() => {
      for (const [x0, y0, x1, y1, sag, th] of [[25, 46, ux - 5, uy, 2, 1.7], [31, 47, ux + 2, uy + 4, 5, 1.3], [21, 47, ux - 8, uy - 2, -1, 0.75]]) {
        let px = x0, py = y0, pr = th * 1.4;
        for (let k = 1; k <= 10; k++) {
          const u = k / 10, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag;
          const r = th * (1.4 - Math.sin(u * Math.PI) * 0.7);
          seg(px, py, x, y, pr, r, cheese, { b: 0.12 });
          px = x; py = y; pr = r;
        }
      }
    });
    const g = (f % 12) / 12;
    glint(25 + (ux - 30) * g, 46 + (uy - 46) * g + Math.sin(g * Math.PI) * 2, "ffffff", 3);
    steam(9, 22, f, 2, 12); steam(58, 36, f, 14, 14);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return arancini_balls_hi;
},
function(){
const pao_de_queijo_hi = (() => {
  // ポンデケージョ　12fps・48コマ
  const S = 74, OX = 2, OY = 4;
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
  const bread = mat("8a4c14 bc781c e0a430 f8cc50 ffe478 fff2a8 fffce0", noise(0.25, 0.13));
  const inside = mat("cca050 ecc870 ffe498 fff2bc fffae0 ffffff", crumbT(0.15));
  const cane = mat("2a1214 4a2420 7a4224 a86030 d08844 f0b468 ffdc9c", grit(0.08));
  const rear = part(() => {
    ell(34, 41, 28, 8, cane, { v: (x, y) => 0.3 + (y - 36) * 0.02 });
    ell(34, 41.4, 25, 6, "3a1c1e");
  });
  const bun = (x, y, r) => part(() => {
    ell(x, y, r, r - 1, bread);
    for (let k = 0; k < 16; k++) {
      const a = rnd(k, x) * 6.28, q = Math.sqrt(rnd(k, y)) * r * 0.82;
      const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * 0.85;
      ell(px, py, 1.1, 0.75, "bc781c", { on: true }); dot(px + 0.2, py + 0.8, 0.4, "ffe478", { on: true });
    }
    path([[x - r * 0.65, y - r * 0.1], [x - r * 0.5, y - r * 0.5], [x - r * 0.15, y - r * 0.7]], "fffce0", 2);
  });
  const buns = [bun(17, 36, 10), bun(51, 36, 10), bun(34, 33, 11), bun(25, 42, 9), bun(44, 42, 9)];
  const basket = part(() => {
    const body = cyl(2, 66);
    poly([[6, 42], [62, 42], [53, 62], [15, 62]], cane, { v: (x, y) => {
      const row = Math.floor((y - 42) / 4), xx = x + row * 3, u = ((xx % 6) + 6) % 6, v = (y - 42) % 4;
      const over = (Math.floor(xx / 6) + row) & 1;
      return body(x) * 0.62 + (over ? 0.2 : 0.04) + Math.sin(u / 6 * Math.PI) * 0.24 - (v > 3 ? 0.42 : 0) - (u < 0.8 ? 0.28 : 0) + (v < 1 ? 0.12 : 0);
    } });
    seg(6, 42, 62, 42, 2.4, 2.4, cane, { b: 0.08 });
    for (let x = 7; x < 62; x += 3.4) { line(x, 44, x + 2.4, 40.4, "4a2420", 2, { on: true }); line(x + 1, 43.4, x + 2.6, 41, "ffdc9c", 1, { on: true }); }
    line(16, 62, 52, 62, "4a2420", 3);
  });
  const half = (dir, open) => part(() => {
    const cx = 34, cy = 17;
    area(cx - 11, cy - 10, cx + 11, cy + 10, (lx, ly, x, y) => {
      const nx = (lx - cx) / 11, ny = (ly - cy) / 10, q = nx * nx + ny * ny;
      const edge = open ? Math.sin(ly * 1.7) * 0.6 + Math.sin(ly * 4) * 0.25 : 0;
      if (q >= 1 || (lx - cx - edge) * dir < 0) return 0;
      return paint(bread, lt(nx, ny, Math.sqrt(1 - q)), lx, ly, x, y);
    });
    if (open) {
      ell(cx + dir * 2.2, cy, 2.6, 7.6, inside, { on: true });
      for (const [a, b] of [[2, -3], [1.4, 2], [2.6, 4], [3, -1]]) ell(cx + dir * a, cy + b, 0.8, 1.1, "cca050", { on: true });
    }
    for (const [a, b] of [[6, -4], [5, 3], [7.4, 0], [4, 7], [8, -2]]) { ell(cx + dir * a, cy + b, 1, 0.7, "bc781c", { on: true }); dot(cx + dir * a + 0.2, cy + b + 0.8, 0.4, "ffe478", { on: true }); }
    if (dir < 0) path([[27, 16], [28.6, 11.6], [32, 9]], "fffce0", 2, { on: true });
  });
  const halves = [half(-1, false), half(1, false), half(-1, true), half(1, true)];
  function scene(f) {
    put(rear); buns.forEach(b => put(b)); put(basket);
    const sep = f < 6 ? 0 : f < 20 ? (f - 6) / 14 * 7 : f < 32 ? 7 : f < 42 ? (42 - f) / 10 * 7 : 0;
    const open = sep > 0.4;
    if (sep > 1) draw(() => {
      for (const [y, sag] of [[13, 1], [19, 3], [23, 1]]) {
        let px = 34 - sep, py = y;
        for (let k = 1; k <= 10; k++) {
          const u = k / 5 - 1, x = 34 + u * sep, yy = y + sag * (1 - u * u);
          const r = sep < 5 ? 0.9 : 0.35 + Math.abs(u) * 0.7;
          seg(px, py, x, yy, r, r, inside, { b: 0.1 });
          px = x; py = yy;
        }
      }
    });
    put(halves[open ? 2 : 0], -sep, 0); put(halves[open ? 3 : 1], sep, 0);
    if (sep > 2) { steam(34, 9, f, 0, 5); steam(31, 10, f, 12, 6); }
    else { steam(22, 20, f, 4, 13); steam(48, 20, f, 16, 13); }
    if (f % 16 < 8) sparkle(12, 29, 2, "fff8c0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; back.length = 0;
    scene(f);
    finish();
    return canvas;
  };
})();
return pao_de_queijo_hi;
}
]);
