window.pixelBatch("4561-hi",[
function(){
const mariachi_hi = (() => {
  // マリアッチ楽士　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const cloth = M("08060c 17131f 2b2638 474058 6d6488", TX.cloth);
  const gold = M("5c3608 b8791a ffcf3a fff09a fffce4");
  const skin = M("6a2c18 96482c b96a42 e0996a f8c393 ffe0bc");
  const hair = M("140a06 2a160c 3a1f14 6a3c24", TX.fur);
  const red = M("5c0814 a01c2c d8283a ff6b5e ffb0a0");
  const wood = M("2c1208 5a2c12 8c4a1c c4762e eba652 ffd090", TX.wood);
  const white = hex("ffffff"), inkc = hex("251728");
  const torso = make(() => {
    layer(() => {
      poly([[22, 32], [44, 32], [43, 50.4], [23, 50.4]], cloth, { v: 0.6, g: 0.55, bv: 2.4 });
      poly([[29, 32], [37, 32], [33, 43.4]], M("b8b4d0 e8e6f4 ffffff"), { v: 0.8, bv: 0.6 });
      line(28, 32, 32, 43.4, gold.r[17], 2); line(38, 32, 34, 43.4, gold.r[11], 2);
      poly([[33, 35], [29.6, 33.6], [30, 36.8]], red, { v: 0.6, bv: 0.6 }); poly([[33, 35], [36.4, 33.6], [36, 36.8]], red, { v: 0.5, bv: 0.6 });
      ell(33, 35, 1.1, 1.1, red, 0, 0.1); line(32.4, 36, 31, 39.6, red.r[13], 2); line(33.6, 36, 35, 39.6, red.r[9], 2);
      rect(23, 48, 20.6, 2.4, gold, { v: 0.6, bv: 0.6 }); rbox(31, 46.8, 4.4, 4.4, 1, gold, { v: 0.76 }); dot(32.4, 48.2, red.r[12], 3);
      for (const s of [-1, 1]) {
        for (const y of [36, 40, 44]) { ell(33 + s * 8, y, 1, 1, gold, 0, 0.1); curve([[33 + s * 8, y + 1.4], [33 + s * 6.2, y + 2], [33 + s * 7.4, y + 3]], gold.r[11], 1); }
        curve([[33 + s * 6, 33.4], [33 + s * 8.8, 34.4], [33 + s * 6.4, 35]], gold.r[17], 1);
      }
    });
  });
  const heads = [false, true].map(open => make(() => {
    layer(() => {
      ell(23.8, 25, 1.8, 2.4, skin); ell(42.2, 25, 1.8, 2.4, skin);
      ell(33, 24, 9.2, 9.2, skin, 0, 0.05);
      ell(33, 18.6, 9.2, 4.2, hair);
      for (const s of [-1, 1]) {
        ell(33 + s * 7.6, 23, 1.6, 3.6, hair);
        line(33 + s * 2, 20.8, 33 + s * 5.6, 20.4, hair.r[4], 2);
        ell(33 + s * 3.8, 23, 1.2, 1.6, inkc); dot(33 + s * 3.8 - 0.8, 22, white, 2);
        ell(33 + s * 6, 26.4, 1.6, 1, M("c85438 ff6b5e ff9a88"));
      }
      curve([[33.2, 23], [32.6, 25.4], [34, 25.8]], skin.r[7], 1);
      if (open) { ell(33, 30, 2.8, 2, red, 0, -0.2); line(31.4, 28.8, 34.6, 28.8, white, 2); }
      else curve([[30.8, 30], [33, 30.8], [35.2, 30]], red.r[8], 2);
      layer(() => {
        for (const s of [-1, 1]) path([[33, 27.4], [33 + s * 2.8, 27.2], [33 + s * 5, 28.6], [33 + s * 6, 27]], 1.4, hair, 0.35);
      });
    });
  }));
  const hat = make(() => {
    layer(() => {
      ell(33, 14, 23.4, 5.2, cloth, 0, 0.04);
      ell(33, 13, 19, 3.2, cloth, 0, -0.14);
      const rim = [], inner = [];
      for (let k = -22; k <= 22; k += 2) {
        rim.push([33 + k, 14 + 4.3 * Math.sqrt(Math.max(0, 1 - (k / 23.4) ** 2))]);
        inner.push([33 + k, 13 + (k % 4 ? 2 : 3) * Math.sqrt(Math.max(0, 1 - (k / 23.4) ** 2))]);
      }
      curve(rim, gold.r[18], 2);
      curve(inner, gold.r[12], 1);
      curve([[11, 12.4], [9.8, 14], [12, 15.6]], gold.r[22], 2);
    });
    layer(() => {
      poly([[24, 13], [27, 4], [31, 2], [36, 2], [40, 4], [43, 13]], cloth, { v: 0.6, g: 0.6, bv: 2.4 });
      rect(25, 9.6, 17, 3.4, gold, { v: 0.62, bv: 0.7 });
      for (let k = -6; k < 8; k += 3) poly([[33 + k, 9.8], [34.4 + k, 11.3], [33 + k, 12.8], [31.6 + k, 11.3]], red, { v: 0.6, bv: 0 });
      curve([[30, 4], [28, 8.6]], cloth.r[20], 2);
      for (const s of [-1, 1]) curve([[33, 3], [33 + s * 3, 5.4], [33 + s * 1.6, 7.6], [33, 6]], gold.r[14], 1);
    });
  });
  const guitar = make(() => {
    layer(() => {
      seg(35, 43, 52, 35, 1.9, 1.9, wood, -0.1);
      seg(52, 35, 56, 33, 2.8, 2.6, wood);
      for (const [x, y] of [[53.6, 31.4], [56, 30.6], [54.6, 36.4], [57, 35.4]]) ell(x, y, 1, 1, gold);
      for (let k = 1; k < 7; k++) { const x = 35 + k * 2.4, y = 43 - k * 1.13; line(x - 0.6, y - 1.5, x + 0.8, y + 1.4, gold.r[20], 1); }
    });
    layer(() => {
      ell(27, 47, 9.2, 8.2, wood); ell(34, 43, 6.7, 6.2, wood);
      for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; dot(27 + 8 * Math.cos(a), 47 + 7 * Math.sin(a), wood.r[i % 2 ? 4 : 20], 2); }
      ell(29, 46, 3.6, 3.6, gold, 0, -0.1); ell(29, 46, 2.7, 2.7, hair, 0, -0.1);
      for (const o of [-0.8, 0, 0.8]) line(23 + o * 0.4, 50 + o, 51 + o * 0.4, 36 + o, gold.r[o ? 17 : 22], 1);
      seg(22, 51, 25, 49, 1.3, 1.3, hair);
    });
  });
  const NOTE = ["1c5a9a 3a8cd8 5ec8ff b8ecff", "9a2c60 d84c88 ff7fb0 ffc8dc", "96640c d69a1c ffd34d fff0a8"].map(s => {
    const m = M(s);
    return centered(() => { ell(0, 0, 2, 1.5, m, -0.35); seg(1.5, -0.4, 1.5, -6, 0.55, 0.55, m, 0.1); path([[1.5, -6], [3.4, -4.6], [3.4, -2.8]], 0.7, m, 0.3); });
  });
  function scene(f, ph) {
    const sw = 2 * Math.sin(ph * 2), bob = f % 12 < 6 ? 0 : 0.6;
    for (const s of [-1, 1]) {
      layer(() => {
        seg(33 + sw + s * 5, 48, 33 + s * 7, 60, 4.6, 3.6, cloth);
        for (let k = 1; k < 5; k++) {
          const u = k / 5;
          ell(33 + sw + s * 5 + (s * 2 - sw) * u + s * (3.2 - u), 48 + 12 * u, 0.8, 0.8, gold, 0, 0.14);
        }
      });
      layer(() => {
        ell(33 + s * 9, 62, 5.2, 2.9, M("06040a 17131f 342c44 7a7098 d8d4ee"));
        line(33 + s * 5.4, 63.2, 33 + s * 12.6, 63.2, gold.r[8], 1);
      });
    }
    put(torso, sw, bob);
    put(heads[f % 24 < 12 ? 1 : 0], sw, bob);
    put(hat, sw, bob);
    const x = 33 + sw;
    layer(() => { seg(x + 10, 35 + bob, x + 17, 40, 3.9, 3.1, cloth, 0.06); curve([[x + 11, 33 + bob], [x + 16, 36], [x + 19, 39.4]], gold.r[13], 1); });
    put(guitar, sw, 0);
    layer(() => { ell(x + 17, 40, 2.9, 2.9, skin); for (let k = 0; k < 3; k++) line(x + 14.6, 38.6 + k * 1.3, x + 17, 38.4 + k * 1.3, skin.r[6], 1); });
    const st = 3 * Math.sin((f % 12) / 12 * TAU);
    layer(() => { seg(x - 11, 35 + bob, x - 15, 45, 3.9, 3.1, cloth); curve([[x - 12.6, 34 + bob], [x - 17.4, 44]], gold.r[13], 1); });
    layer(() => {
      seg(x - 15, 45, x - 5.6, 45 + st, 3.3, 2.5, cloth, 0.04);
      seg(x - 7.6, 45 + st * 0.8 - 1.6, x - 6.8, 45 + st * 0.85 + 2, 0.9, 0.9, gold);
      ell(x - 3, 45 + st, 2.9, 2.9, skin);
      for (let k = 0; k < 3; k++) line(x - 2.4, 43.8 + st + k * 1.2, x - 0.4, 44 + st + k * 1.2, skin.r[6], 1);
    });
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      put(NOTE[k], [6.4, 56, 8][k] + 2 * Math.sin(t * TAU), [35, 31, 15][k] - t * 9);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return mariachi_hi;
},
function(){
const flame_test_hi = (() => {
  // 炎色反応　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const steel = M("23263a 3a3f55 636b86 98a2be ced6ea ffffff", TX.brush);
  const brass = M("5a3408 9a6412 d69a24 ffd04a fff2a8", TX.brush);
  const wood = M("2c1208 5a2e16 8e4c22 c47a34 eeb060", TX.wood);
  const glass = M("7c90b4 a8bcd8 dceaf8 ffffff");
  const HUE = [["a02c08", "e05a10", "ff9a1a", "ffd23a", "fff6b0"], ["56106a", "8a1f9a", "d0389e", "ff78c4", "ffd4f0"], ["064c58", "0d7a80", "14b89c", "54ecb8", "d2ffe8"]].map(a => a.map(hex));
  const white = hex("ffffff");
  const burner = make(() => {
    layer(() => {
      rbox(30, 53, 9.4, 4.2, 1, steel, { v: 0.55 });
      seg(38, 55, 46, 60, 2.5, 2.5, M("120a14 2a1e2c 5c4458 8a6a80"));
      for (let k = 0; k < 4; k++) line(40 + k * 1.6, 54 + k, 38.6 + k * 1.6, 56.6 + k, hex("1a1020"), 1);
    });
    layer(() => {
      ell(24, 61, 15.4, 4.2, steel);
      ell(24, 60, 11, 2.4, steel, 0, 0.1);
      for (const x of [11.6, 36]) ell(x, 61.4, 1.2, 0.9, brass);
      rbox(17, 56.6, 15, 3.6, 1, brass, { v: 0.6 });
    });
    layer(() => {
      rect(19, 41, 11, 16, (lx, ly, x, y) => { const u = (lx - 24.5) / 5.5; return tone(steel, 0.66 - u * 0.2 - u * u * 0.3 + (Math.abs(u + 0.45) < 0.12 ? 0.25 : 0), x, y); }, { bv: 0.8 });
      rbox(18, 40.6, 13, 3.4, 1, steel, { v: 0.66 });
      for (let x = 19.4; x < 30; x += 1.6) line(x, 41.4, x, 43.4, steel.r[6], 1);
      ell(24, 51, 2.6, 2.6, brass); ell(24, 51, 1.7, 1.7, hex("140a18")); dot(23.2, 50.2, brass.r[16], 2, 1);
      rect(18.6, 54.6, 12, 1.8, brass, { v: 0.55, bv: 0.4 });
    });
  });
  const vials = [0, 1, 2].map(i => {
    const liq = M(["96640c e09a18 ffd23a fff6b0", "6a145c d0389e ff78c4 ffd4f0", "064c58 14b89c 54ecb8 d2ffe8"][i]);
    return make(() => {
      const x = 46 + i * 7;
      layer(() => {
        rbox(x, 50.6, 5.4, 12.8, 2, glass, { v: 0.72 });
        rbox(x + 0.6, 55, 4.2, 7.8, 1.8, liq, { v: 0.62, g: 0.3 });
        line(x + 0.6, 55.2, x + 4.6, 55.2, liq.r[22], 1);
        line(x + 1.2, 52, x + 1.2, 61, white, 1);
        for (const [a, b] of [[2.8, 58], [3.6, 60], [2.2, 61]]) dot(x + a, b, liq.r[20], 1);
        rbox(x - 0.1, 47.6, 5.6, 3.6, 0.8, wood, { v: 0.6 });
      });
    });
  });
  function flame(c, sx, sy, ph, f) {
    const top = 4 + 36 - 36 * sy + [0, 2, 1, 3][f % 4] * (sx > 1 ? 1 : 0.5);
    const H = 40 - top;
    scan(4, top, 44, 40, (lx, ly) => {
      const u = (ly - top) / H;
      if (u < 0 || u > 1) return 0;
      const w = 13 * sx * Math.sin(Math.PI * Math.pow(u, 0.62)) * (0.35 + 0.65 * u) * 1.1;
      const off = 3.5 * (1 - u) * Math.sin(ph * 4 + u * 5);
      const n = (vn(lx * 0.45, ly * 0.26 + f * 0.9) - 0.5) * 3.2 * (1 - u * 0.5);
      const d = Math.abs(lx - 24 - off) + n;
      if (d > w) return 0;
      return d > w - 1.1 && sx > 0.5 ? c[0] : c[1];
    });
  }
  function scene(f, ph) {
    const phase = Math.floor(f / 16), k = f % 16;
    const hue = HUE[phase], next = HUE[(phase + 1) % 3];
    const col = k >= 13 ? next : hue;
    layer(() => {
      flame([col[0], col[1]], 1.06, 1, ph, f);
      flame([col[1], col[2]], 0.82, 0.83, ph, f);
      flame([hue[2], hue[3]], 0.57, 0.63, ph, f);
      flame([hue[3], hue[4]], 0.32, 0.4, ph, f);
      ell(24, 39, 5.2, 4.2, M("10307c 2a62d8 66b4ff d8f0ff"));
      ell(24, 39.6, 2.6, 3, M("3a8ce8 9adcff ffffff"));
    });
    put(burner);
    const wob = 0.6 * Math.sin(ph * 6);
    layer(() => {
      line(31, 28 + wob, 46, 22.4 + wob, steel.r[20], 2); line(31, 29 + wob, 46, 23.4 + wob, steel.r[10], 1);
      scan(22, 23, 34, 35, (lx, ly, x, y) => {
        const d = Math.hypot(lx - 27.5, ly - 29 - wob);
        return d < 4.4 && d > 2.9 ? tone(steel, ly < 29 + wob ? 0.96 : 0.7, x, y) : 0;
      });
    });
    layer(() => {
      seg(45, 23 + wob, 52, 20 + wob, 2.3, 2.3, steel);
      seg(52, 20 + wob, 63, 15 + wob, 3.1, 3.1, wood);
      seg(52, 20 + wob, 53.6, 19.3 + wob, 3.2, 3.2, brass);
      ell(62.6, 15.2 + wob, 1.8, 2.6, wood, -0.45, 0.1);
    });
    for (let i = 0; i < 16; i++) {
      const t = ((f * 3 + i * 17) % 48) / 48, a = -Math.PI / 2 + ((i * 37) % 23 - 11) * 0.12;
      const r = 6 + t * 24;
      const x = 26 + Math.cos(a) * r, y = 28 + Math.sin(a) * r + t * t * 5;
      if (t < 0.85 && y > 2) { glint(x, y, t < 0.4 ? hue[4] : hue[3], 2); if (t < 0.3) glint(x, y + 1, hue[2], 1); }
    }
    if (k < 5) sparkle(36, 30, k < 2 ? 3.4 : 2, hue[3]);
    for (let i = 0; i < 3; i++) {
      put(vials[i], 0, i === phase ? -1 : 0);
      if (i === phase) sparkle(48.6 + i * 7, 43, 2.4, HUE[0][3]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return flame_test_hi;
},
function(){
const nurse_call_button_hi = (() => {
  // ナースコール　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const plastic = M("4a4e70 6a6f8c 9ba3c0 c9cfe4 e8ecf8 ffffff", TX.soft);
  const cordM = M("50546e 7a809c aab0ca dce0f0 ffffff");
  const orange = M("6c2404 b8480c f07818 ffa436 ffd488 fff0cc");
  const redOff = M("3c0410 6a0814 8a0c1c c01828 e84850");
  const redOn = M("b0101c e8202e ff5c58 ffb0a0 ffffff");
  const jack = M("1c2036 46506e 687494 9ba3c0 d0d6ea", TX.brush);
  const white = hex("ffffff");
  const cap = [0, 3].map(py => make(() => {
    layer(() => ell(30, 15, 9.2, 3.7, plastic));
    layer(() => {
      rect(22.6, 9 + py, 15.6, 7 - py, (lx, ly, x, y) => { const u = (lx - 30.4) / 7.8; return tone(orange, 0.55 - u * 0.3 - u * u * 0.18, x, y); }, { bv: 0 });
      ell(30.4, 16, 7.8, 1.8, orange, 0, -0.16);
      ell(30.4, 9 + py, 7.8, 4.1, orange, 0, 0.1);
      curve([[25.4, 9 + py], [26.6, 7.2 + py], [29, 6 + py]], white, 2);
      dot(30.6, 5.8 + py, white, 2);
    });
  }));
  const grip = make(() => {
    layer(() => {
      ell(30, 20, 13.2, 5.2, plastic, 0, 0.1);
      poly([[17, 20], [43, 20], [40, 34], [38, 46], [39, 52], [35, 57.4], [25, 57.4], [21, 52], [22, 46], [20, 34]], (lx, ly, x, y) => {
        const u = (lx - 30) / (13 - Math.max(0, Math.min(1, (ly - 20) / 26)) * 5);
        return tone(plastic, 0.8 - u * 0.22 - u * u * 0.3 + (Math.abs(u + 0.55) < 0.09 ? 0.16 : 0), x, y);
      }, { bv: 0 });
      ell(30, 18.6, 12.2, 3.2, plastic, 0, 0.2);
      curve([[19, 22], [20.4, 29], [22, 34]], white, 2);
      curve([[23.2, 45], [23, 50]], white, 2);
      for (const y of [45, 48, 51]) {
        const i = y === 45 ? 0 : 1;
        line(22 + i, y, 38 - i, y, plastic.r[8], 2); line(22 + i, y + 1, 38 - i, y + 1, white, 1);
      }
      curve([[18, 24], [30, 26], [42, 24]], plastic.r[12], 1);
      rbox(26.6, 55.4, 7.8, 3.8, 1, plastic, { v: 0.46 });
    });
  });
  const lamp = [false, true].map(lit => make(() => {
    layer(() => {
      ell(30, 27, 5.4, 5.4, plastic, 0, -0.1);
      ell(30, 27, 4.2, 4.2, lit ? redOn : redOff, 0, 0.06);
      curve([[27.6, 26.4], [28.4, 24.8], [30, 24.2]], lit ? white : redOff.r[21], 2);
      if (lit) { ell(30, 27, 1.8, 1.8, redOn, 0, 0.35); }
    });
  }));
  const mark2 = make(() => {
    layer(() => {
      ell(30, 37.4, 5, 4.4, orange);
      ell(30, 37.4, 3.6, 3.1, M("e8d8c8 ffffff"));
      line(30, 35.4, 30, 39.4, orange.r[10], 3); line(27.8, 37.4, 32.2, 37.4, orange.r[10], 3);
    });
  });
  const plug = make(() => { layer(() => { seg(60, 33, 63, 26, 2.7, 2.7, jack); seg(61, 30.6, 62, 28.4, 3, 3, jack, -0.12); ell(63.2, 25.4, 1.4, 1.6, orange); }); });
  function scene(f, ph) {
    const cyc = f % 48, press = cyc >= 4 && cyc < 10, call = cyc >= 6 && cyc < 44;
    const base = u => [31 + 29 * u, 57 + 6 * Math.sin(u * Math.PI) - 24 * u * u];
    const pts = [];
    for (let i = 0; i <= 110; i++) {
      const u = i / 110, p = base(u), a = u * TAU * 6 - ph * 2, r = 3.6 * Math.min(1, u * 5, (1 - u) * 5);
      pts.push([p[0] + Math.cos(a) * r * 0.8 - r * 0.4, p[1] + Math.sin(a) * r]);
    }
    layer(() => path(pts, 1, cordM));
    put(plug);
    put(cap[press ? 1 : 0]);
    put(grip);
    const lit = call && Math.floor(cyc / 4) % 2 === 1;
    put(lamp[lit ? 1 : 0]);
    if (lit) for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      glint(29.6 + 6.8 * Math.cos(a), 26.6 + 6.8 * Math.sin(a), hex("ff8a80"), 2);
      if (i % 2 === 0) line(30 + 7.6 * Math.cos(a), 27 + 7.6 * Math.sin(a), 30 + 9 * Math.cos(a), 27 + 9 * Math.sin(a), hex("e8202e"), 1);
    }
    put(mark2);
    if (call) {
      for (let w = 0; w < 3; w++) {
        const r = 14 + ((cyc - 6 + w * 4) % 12);
        const c = hex(r < 19 ? "b8480c" : r < 23 ? "f07818" : "ffa436");
        for (let a = -0.6; a <= 0.6; a += 0.025) {
          for (const s of [-1, 1]) {
            const x = 30 + s * r * Math.cos(a), y = 19 + r * Math.sin(a);
            glint(x, y, c, Math.abs(a) < 0.4 ? 2 : 1);
          }
        }
      }
    }
    if (press) { sparkle(18, 6, 2.6, hex("ffe14a")); sparkle(43, 6, 2.6, hex("ffe14a")); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return nurse_call_button_hi;
},
function(){
const twin_tails_hi = (() => {
  // ツインテール　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const hairM = M("2a0e08 5a2410 8a3d16 b85c22 dd8332 f6ac50 ffd88c");
  const ribbon = M("4a0418 8c0d28 d01c3a f4455a ff98a0 ffd8d8", TX.cloth);
  const gold = hex("ffd88c");
  const strand = (lx, ly, x, y, v, t, s) => {
    const a = s * 7 + vn(s * 5 + 3, t * 2.4) * 2.6;
    const fr = a - Math.floor(a);
    return tone(hairM, v * 0.92 + 0.02 + (fr < 0.2 ? -0.17 : fr > 0.74 ? 0.12 : 0) + (h2(Math.floor(a) + 20, 5) - 0.5) * 0.12, x, y);
  };
  const headBack = make(() => {
    layer(() => {
      ell(34, 25, 16.2, 16.2, (lx, ly, x, y, v) => {
        const dx = lx - 34, a = Math.atan2(dx, ly - 6) * 26 + vn(lx * 0.25, ly * 0.1) * 2;
        const fr = a - Math.floor(a);
        const halo = Math.abs(ly - 17 - dx * dx / 34) < 2 && Math.abs(dx) > 2 ? 0.22 + (fr > 0.5 ? 0.08 : -0.06) : 0;
        return tone(hairM, v * 0.86 + halo + (fr < 0.2 ? -0.14 : fr > 0.75 ? 0.08 : 0), x, y);
      });
      for (const [a, b, c] of [[23, 28, 44], [28, 34, 45.6], [34, 40, 45], [40, 45, 40]]) {
        seg((a + b) / 2, 34, (a + b) / 2, c, 3.4, 0.4, strand, -0.04);
      }
      curve([[34, 9.4], [34.3, 20], [34, 30], [34, 40]], hairM.r[2], 2);
      for (const s of [-1, 1]) {
        for (const [x0, y0] of [[2, 14], [2, 22], [3, 31], [5, 36]]) {
          curve([[34 + s * x0, y0], [34 + s * (x0 + 5), y0 - 2], [34 + s * 11, 18.6], [34 + s * 14.4, 19]], hairM.r[5], 1);
        }
      }
    });
  });
  function scene(f, ph) {
    const step = Math.abs(Math.sin(ph * 2)), dy = -2 * step + 1;
    const lag = Math.sin(ph * 4 - 1.2), swing = Math.sin(ph * 2 - 0.9);
    put(headBack, 0, dy);
    for (const s of [-1, 1]) {
      const tx = 34 + s * 15, ty = 19 + dy;
      const sw = swing * 2.7, lift = lag * 2;
      const P = [[tx, ty], [34 + s * 23 + sw * 0.4, 21 + dy], [34 + s * 24.4 + sw * 0.8, 36 + dy + lift * 0.5], [34 + s * 22 + sw, 49 + lift], [34 + s * 24.2 + sw, 59 + lift]];
      const R = [2.6, 5.7, 6.7, 4.6, 0.7];
      layer(() => {
        for (let i = 1; i < 5; i++) seg(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], R[i - 1], R[i], strand);
        for (const o of [-2.6, 1.4]) curve([[P[1][0] + o * 0.6, P[1][1] + 1], [P[2][0] + o, P[2][1]], [P[3][0] + o * 0.7, P[3][1]], [P[4][0], P[4][1] - 1]], hairM.r[o < 0 ? 20 : 4], 1);
        seg(P[2][0] + s * 2, P[2][1] + 3, P[3][0] + s * 6, P[3][1] + 4, 2.2, 0.35, strand, 0.05);
        seg(P[3][0] - s, P[3][1], P[4][0] - s * 4.6, P[4][1] - 1.4, 2, 0.35, strand, -0.04);
        curve([[P[1][0] - 3.4, P[1][1] + 2], [P[2][0] - 4, P[2][1] - 6], [P[2][0] - 3.6, P[2][1] - 2]], hairM.r[23], 1);
      });
    }
    for (const s of [-1, 1]) {
      const x = 34 + s * 15, y = 18 + dy, fl = lag * 1.6;
      layer(() => {
        seg(x, y, x + s * 3, y + 10 + fl, 1.8, 2.3, ribbon, -0.04);
        seg(x, y, x - s * 3, y + 9 - fl * 0.5, 1.8, 2.1, ribbon, -0.1);
      });
      layer(() => {
        poly([[x, y], [x - 5.6, y - 6.6 - fl], [x - 9, y - 8 - fl], [x - 10.4, y - 3.4 - fl], [x - 10, y + 2 - fl]], ribbon, { v: 0.66, g: 0.5, bv: 1.6 });
        poly([[x, y], [x + 5.6, y - 6.6 - fl], [x + 9, y - 8 - fl], [x + 10.4, y - 3.4 - fl], [x + 10, y + 2 - fl]], ribbon, { v: 0.56, g: 0.5, bv: 1.6 });
        for (const k of [-1, 1]) {
          curve([[x + k * 8, y - 5 - fl], [x + k * 5, y - 2.6 - fl * 0.6], [x + k * 2.4, y - 0.6]], ribbon.r[5], 2);
          curve([[x + k * 8.4, y - 0.4 - fl], [x + k * 4, y - 0.2]], ribbon.r[7], 1);
        }
      });
      layer(() => { ell(x, y, 3.2, 3.4, ribbon); dot(x - 1.6, y - 1.8, hex("ffd8d8"), 3, 1); });
    }
    if (f % 24 < 10) sparkle(27, 14 + dy, f % 24 < 3 || f % 24 > 6 ? 1.4 : 2.8, gold);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return twin_tails_hi;
},
function(){
const pinata_hi = (() => {
  // ピニャータ　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const COLS = ["70104a c0185a ff4f8a ff9cc0", "a04806 e8860c ffc21c fff07a", "0a5838 14925a 46d46a b0f4a0", "102c78 2458c8 35b4f0 a8e8ff", "461068 7a2cb4 b86cf0 e4c0ff"].map(s => M(s, TX.grain));
  const stick = M("70707c b8b8c8 ffffff");
  const red = M("7a0c14 c01c2c f03a3a ff8a80");
  const wood = M("3a1c08 6a3a18 a8662c dca05a f4d098", TX.wood);
  const goldM = M("8a4a08 e0900c ffd21c fff07a ffffff");
  const white = hex("ffffff");
  const SP = [30, 30];
  const starBase = make(() => {
    const [cx, cy] = SP;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5;
      const tip = [cx + 23 * Math.cos(a), cy + 23 * Math.sin(a)];
      layer(() => {
        seg(cx + 7 * Math.cos(a), cy + 7 * Math.sin(a), tip[0], tip[1], 7.2, 0.8, (lx, ly, x, y, v, t, s) => {
          const d = t * 16 + Math.abs(((s * 3.2) % 1 + 1) % 1 - 0.5) * 1.5;
          const fr = d / 2.6 - Math.floor(d / 2.6);
          const c = COLS[(Math.floor(d / 2.6) + i) % 5];
          const nick = fr > 0.6 && (Math.floor(s * 9 + 20) & 1);
          return tone(c, v * 0.7 + 0.2 + (fr < 0.2 ? 0.14 : 0) - (nick ? 0.3 : fr > 0.85 ? 0.14 : 0), x, y);
        });
      });
    }
    layer(() => {
      ell(cx, cy, 12.2, 12.2, (lx, ly, x, y, v) => {
        const wave = Math.abs((((lx - cx) / 2.4) % 1 + 1) % 1 - 0.5) * 2.6;
        const yy = ly - cy + wave + 13;
        const band = Math.floor(yy / 3.6), fr = yy / 3.6 - band;
        const c = COLS[[0, 1, 3, 2, 4, 0, 1, 3][Math.max(0, Math.min(7, band))]];
        const cut = ((lx * 1.35 + (band & 1) * 0.5) % 1 + 1) % 1 < 0.28 && fr > 0.45;
        return tone(c, v * 0.8 + 0.12 + (fr < 0.22 ? 0.12 : 0) - (cut ? 0.22 : fr > 0.84 ? 0.2 : 0), x, y);
      });
    });
    layer(() => {
      ell(cx, cy, 4.2, 4.2, goldM);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8; dot(cx + 2.8 * Math.cos(a) - 0.4, cy + 2.8 * Math.sin(a) - 0.4, goldM.r[6], 2); }
      dot(cx - 2, cy - 2, white, 2);
    });
  });
  const candy = COLS.map(c => centered(() => {
    layer(() => {
      poly([[-1, 0], [-3.6, -1.8], [-3.6, 1.8]], c, { v: 0.75, bv: 0.5 });
      poly([[1, 0], [3.6, -1.8], [3.6, 1.8]], c, { v: 0.55, bv: 0.5 });
      ell(0, 0, 2, 1.8, c, 0, 0.04);
      line(-0.8, 1, 0.8, -1.2, c.r[22], 1);
      dot(-1, -1, white, 2, 1);
    });
  }));
  const pile = make(() => {
    [[9, 62, 0], [15, 63, 3], [21, 61, 1], [40, 63, 2], [47, 62, 4], [12, 60.4, 2], [44, 60, 1]].forEach(([x, y, i]) => {
      layer(() => { ell(x, y, 2.8, 2, COLS[i], (x % 5 - 2) * 0.2); dot(x - 1.4, y - 1.2, white, 2, 1); line(x + 0.6, y - 1.4, x + 1.2, y + 1.4, COLS[i].r[20], 1); });
    });
  });
  function scene(f, ph) {
    const hit = f % 24;
    const kick = hit >= 6 ? Math.exp(-(hit - 6) / 8) * Math.sin((hit - 6) * 0.7) : Math.exp(-(hit + 18) / 8) * Math.sin((hit + 18) * 0.7);
    const ang = -0.28 * kick;
    const cx = 30 - Math.sin(ang) * 24, cy = 30;
    line(30, 1.4, cx, cy - 14, wood.r[6], 2); line(30.6, 1.4, cx + 0.6, cy - 14, wood.r[18], 1);
    xform(starBase, { cx: SP[0], cy: SP[1], a: ang, dx: cx - SP[0] });
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5 + ang;
      const tip = [cx + 22.6 * Math.cos(a), cy + 22.6 * Math.sin(a)];
      const sw = Math.sin(ph * 4 + i * 2) + kick * 2;
      layer(() => {
        for (let k = -2; k <= 2; k++) {
          const c = COLS[(i + 2 + (k & 1)) % 5];
          curve([tip, [tip[0] + Math.cos(a) * 1.8 + k * 0.9 + sw * 0.4, tip[1] + Math.sin(a) * 1.8 + 1.4], [tip[0] + Math.cos(a) * 3 + k * 1.6 + sw, tip[1] + Math.sin(a) * 3 + 3]], c.r[k & 1 ? 18 : 12], 2);
        }
        ell(tip[0], tip[1], 1.3, 1.3, goldM);
      });
    }
    put(pile);
    const sa = hit < 4 ? -0.3 - hit * 0.12 : hit < 7 ? -0.66 + (hit - 4) * 0.42 : hit < 12 ? 0.3 : 0.3 - (hit - 12) * 0.05;
    const hx = 64, hy = 58, len = 25;
    const ex = hx - len * Math.cos(sa + 0.55), ey = hy - len * Math.sin(sa + 0.55);
    layer(() => {
      seg(hx, hy, ex, ey, 2.5, 2.5, (lx, ly, x, y, v, t, s) => tone(Math.floor(t * 9 + s * 0.6) % 2 ? red : stick, v * 0.9 + 0.1, x, y));
      ell(ex, ey, 2.6, 2.6, red);
      ell(hx - 1, hy - 1, 3.3, 3.3, wood);
    });
    if (hit >= 6 && hit < 10) sparkle(ex, ey, hit < 8 ? 5 : 3.4, hex("ffc21c"));
    for (let i = 0; i < 8; i++) {
      const t = (f + 48 - 7 - i * 3) % 24;
      const x = cx + ((i * 7) % 17 - 8) * (1 + t * 0.08), y = cy + 12 + t * 1.3 + t * t * 0.06 - (i % 3) * 2;
      if (y < 63 && t < 19) put(candy[i % 5], x, y);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return pinata_hi;
},
function(){
const noodle_maker_hi = (() => {
  // 自動製麺機　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const body = M("5c617c 7a7f9a a9b0c8 d2d7e8 ecf0fa ffffff", TX.soft);
  const darkM = M("14182c 2c3048 474c66 6a7090 a0a8c4");
  const glassB = M("4a80a8 6aa4c8 8fc4e0 c4e8f8 f0fcff");
  const dough = M("a06c28 c8903c e8bc6c f4d898 fff0c8 fffcec", (x, y) => (vn(x * 0.2, y * 0.2) - 0.5) * 0.22);
  const nood = M("9a5c08 b87c14 f0b428 ffd95a fff0a4 fffcd8");
  const plate = M("500c14 8c2a30 c44448 ee7468", TX.soft);
  const porcelain = M("a8b4d0 dce4f4 ffffff");
  const metal = M("4a5068 7a809c b4bcd4 e8ecf8 ffffff", TX.brush);
  const red = M("7a0c18 c02430 e8404a ff9098");
  const white = hex("ffffff");
  const box = make(() => {
    layer(() => {
      poly([[11, 17.4], [17, 12.6], [58.4, 12.6], [52, 17.4]], body, { v: 0.9, bv: 0.8 });
      poly([[52, 17], [58.4, 12.6], [58.4, 46], [52, 52.4]], body, { v: 0.4, g: 0.5, bv: 1 });
      rbox(11, 16.6, 41.4, 36, 2.4, body, { v: 0.74, g: 0.3 });
      line(13, 39.4, 50, 39.4, body.r[9], 1); line(13, 40.2, 50, 40.2, white, 1);
      for (let y = 22; y < 38; y += 2.2) line(54, y + 1.6, 56.6, y, body.r[5], 1);
    });
    layer(() => {
      rbox(19, 7.6, 30, 6.8, 2, body, { v: 0.66 });
      rbox(28.6, 4.4, 11, 4, 1.4, darkM, { v: 0.6 });
      line(21, 12.6, 47, 12.6, body.r[8], 1);
    });
    layer(() => rbox(14.2, 19.4, 34.6, 19.2, 3, glassB, { v: 0.5, bv: 1.6 }));
  });
  const panel = make(() => {
    layer(() => rbox(13.6, 40.8, 10, 7, 1.2, darkM, { v: 0.55 }));
    layer(() => { ell(44, 44, 3.2, 3.2, red); dot(42.6, 42.4, white, 2); });
    layer(() => ell(37, 44, 2.2, 2.2, metal));
    line(37, 44, 38, 42.6, darkM.r[3], 1);
    layer(() => {
      rbox(21.6, 46, 23, 5.2, 1, metal, { v: 0.62 });
      for (let x = 24.6; x < 43; x += 3) { rect(x, 48.6, 1.4, 2.6, darkM.r[1], { bv: 0 }); }
      for (const x of [23, 43.4]) ell(x, 48, 0.8, 0.8, darkM);
    });
    for (const x of [13, 45]) rbox(x, 52.2, 6.4, 3.2, 1, darkM, { v: 0.5 });
    layer(() => {
      ell(33, 61, 23.4, 4.2, plate);
      ell(33, 60, 19.4, 2.7, porcelain, 0, 0.1);
      curve([[15, 60], [22, 62.2], [33, 62.8], [44, 62.2], [51, 60]], porcelain.r[2], 1);
    });
  });
  const nest = make(() => {
    layer(() => {
      ell(33, 59.6, 13.4, 3.8, nood);
      for (let k = 0; k < 26; k++) {
        const x = 22 + h2(k, 1) * 17, y = 57.4 + h2(k, 2) * 4.4;
        curve([[x, y], [x + 2, y - 1.2], [x + 4, y + 0.2], [x + 6, y - 0.6]], nood.r[k % 3 === 0 ? 21 : k % 3 === 1 ? 7 : 16], 1);
      }
      dot(30, 57, hex("3f9a46"), 3, 2); dot(37, 58.4, hex("3f9a46"), 2, 2);
    });
  });
  function scene(f, ph) {
    put(box);
    layer(() => ell(31, 30, 10 + Math.sin(ph * 4) * 2, 7 - Math.sin(ph * 4), dough, Math.sin(ph * 2) * 0.35, 0.04));
    const a = ph * 3;
    layer(() => {
      seg(31 - 12 * Math.cos(a), 29 - 6 * Math.sin(a), 31 + 12 * Math.cos(a), 29 + 6 * Math.sin(a), 1.4, 1.4, metal);
      ell(31, 29, 2.7, 2.7, metal);
      dot(30.4, 28.4, darkM.r[8], 3);
    });
    for (let i = 0; i < 7; i++) { const q = ph * 2 + i * 0.9; dot(31 + 14 * Math.cos(q), 29 + 7 * Math.sin(q), dough.r[i % 2 ? 19 : 14], 2); }
    line(16.6, 22, 16.6, 33, white, 2); line(19, 22, 19, 27, white, 1); line(21, 21.6, 25, 21.6, white, 1); line(46, 28, 46, 36, glassB.r[20], 1);
    put(panel);
    const on = f % 16 < 8;
    rbox(15, 42, 7.2, 3.6, 0.8, M(on ? "107838 56d07a c8ffd8" : "2a5878 8fc4e0 e0f4ff"), { v: 0.6 });
    for (let k = 0; k < 3; k++) dot(15.8 + k * 2.4, 46.2, hex(k === Math.floor(f / 8) % 3 ? "ffd95a" : "6a7090"), 2);
    layer(() => {
      for (let i = 0; i < 7; i++) {
        const x = 25 + i * 2.6;
        const l = Math.min(10, 8.5 + (((i * 3 + f / 4) % 4)));
        const pts = [];
        for (let y = 50.6; y <= 51 + l; y += 1.2) pts.push([x + Math.sin(y * 0.55 - ph * 4 + i) * 0.8, y]);
        curve(pts, nood.r[i % 2 ? 15 : 18], 3);
        curve(pts.map(p => [p[0] - 0.4, p[1]]), nood.r[i % 2 ? 20 : 23], 1);
        const g = (i + f / 4) % 4;
        const p = pts[Math.min(pts.length - 1, Math.floor(g * 2))];
        if (p) dot(p[0] - 0.4, p[1], white, 1, 2);
      }
    });
    put(nest);
    if (f % 16 < 6) sparkle(55, 8, f % 16 < 3 ? 2.8 : 1.4, hex("ffd95a"));
    for (let k = 0; k < 3; k++) { const t = ((f + k * 16) % 48) / 48; glint(7 - Math.sin(t * TAU), 40 - t * 20, hex("d2d7e8")); glint(63, 34 - t * 18, hex("fff0c8")); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return noodle_maker_hi;
},
function(){
const samovar_tea_hi = (() => {
  // サモワールの紅茶　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const goldM = M("321802 6e3c0a a5650f d49420 f4c23c ffe684 fffbe0");
  const porcelain = M("6c78a8 a0acd0 c4cce6 f4f6ff ffffff");
  const blue = M("0c1c54 1c3a82 3468c0 74a4ec");
  const glassM = M("7090b4 9ebcd8 d8ecf8 ffffff");
  const tea = M("4c1402 8a2c08 d0580e f69222 ffc25c ffe4a0");
  const wood = M("2a1208 4a2414 7a4226 b87040", TX.wood);
  const white = hex("ffffff");
  const metalV = (x0, x1) => (lx, ly, x, y) => {
    const u = (lx - x0) / (x1 - x0) * 2 - 1;
    return tone(goldM, 0.62 - u * 0.2 - u * u * 0.3 + (Math.abs(u + 0.5) < 0.12 ? 0.3 : 0) + (Math.abs(u - 0.2) < 0.07 ? -0.2 : 0) + (Math.abs(u - 0.72) < 0.08 ? 0.2 : 0), x, y);
  };
  const urn = make(() => {
    layer(() => { ell(28, 62, 20.4, 3.6, goldM, 0, -0.06); ell(28, 61.4, 17, 2.2, goldM, 0, 0.08); });
    layer(() => {
      poly([[18, 52], [38, 52], [42, 60], [14, 60]], metalV(14, 43), { bv: 0 });
      rect(14, 59, 29, 2.2, metalV(14, 43), { bv: 0 }); line(14, 59.2, 43, 59.2, goldM.r[4], 1); line(18, 53, 38, 53, goldM.r[21], 1);
      for (let x = 18; x < 40; x += 4) { ell(x, 56.4, 1, 1.6, goldM, 0, 0.1); }
    });
    layer(() => {
      ell(28, 39, 18.2, 15.2, (lx, ly, x, y, v) => {
        const u = (lx - 28) / (18.2 * Math.sqrt(Math.max(0.05, 1 - ((ly - 39) / 15.2) ** 2)));
        return tone(goldM, v * 0.84 + 0.06 + (Math.abs(u + 0.52) < 0.07 ? 0.24 : 0) + (Math.abs(u - 0.3) < 0.05 ? -0.18 : 0) + (Math.abs(u - 0.75) < 0.06 ? 0.16 : 0), x, y);
      });
      rbox(15.6, 25.4, 25.2, 4.4, 1.2, goldM, { v: 0.66 });
      for (const [y, a, b] of [[34, 12, 44], [47, 13, 43]]) {
        curve([[a, y - 1], [20, y + 0.6], [28, y + 1], [36, y + 0.6], [b, y - 1]], goldM.r[5], 2);
        curve([[a, y], [20, y + 1.6], [28, y + 2], [36, y + 1.6], [b, y]], goldM.r[20], 1);
      }
      curve([[16.4, 36], [15.8, 40], [17, 44]], white, 2); curve([[17, 31.4], [19, 29.6], [22, 29]], white, 1);
      for (let x = 17; x < 40; x += 3.6) { dot(x, 50, goldM.r[21], 2); dot(x, 27.4, goldM.r[8], 2); }
      ell(28, 41.4, 4.4, 4.4, goldM, 0, 0.14); ell(28, 41.4, 2.8, 2.8, goldM, 0, -0.2);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8; dot(27.6 + 3.6 * Math.cos(a), 41 + 3.6 * Math.sin(a), goldM.r[22], 2); }
      ell(28, 41.4, 1.2, 1.2, goldM, 0, 0.1);
      for (const s of [-1, 1]) curve([[28 + s * 6, 40], [28 + s * 9, 38], [28 + s * 11, 41], [28 + s * 9, 43], [28 + s * 8, 41]], goldM.r[6], 1);
    });
    for (const s of [-1, 1]) {
      layer(() => {
        path([[28 + s * 16, 31], [28 + s * 20, 28.6], [28 + s * 23, 31], [28 + s * 22, 38], [28 + s * 17, 41]], 1.6, goldM);
        ell(28 + s * 22.4, 33.6, 2.4, 3.8, wood);
      });
    }
    layer(() => {
      rect(20, 21, 17, 5.4, metalV(20, 37), { bv: 0 }); for (let x = 22; x < 36; x += 2.6) line(x, 22, x, 24.6, goldM.r[5], 1);
      rbox(17.6, 24.8, 21.6, 2.8, 1, goldM, { v: 0.66 });
    });
  });
  const teapot = make(() => {
    layer(() => path([[36, 16.4], [40.6, 14.6], [42.4, 11], [44.4, 8.8]], 2.2, porcelain, 1.2));
    layer(() => path([[19, 13], [14.6, 12.6], [13.4, 16], [15, 19.4], [20, 19]], 1.3, porcelain));
    layer(() => {
      ell(28, 16, 10.2, 7.2, porcelain, 0, 0.06);
      curve([[19, 13.6], [24, 15], [28, 15.2], [32, 15], [37, 13.6]], blue.r[12], 2);
      curve([[19.4, 20], [24, 21.6], [28, 22], [32, 21.6], [36.6, 20]], blue.r[8], 1);
      for (const x of [23, 28, 33]) {
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; ell(x + 1.3 * Math.cos(a), 18.2 + 1.3 * Math.sin(a), 0.8, 0.8, blue); }
        dot(x - 0.4, 17.8, white, 2);
      }
      dot(21.6, 12, white, 4, 2); dot(21, 13.4, white, 2, 2);
    });
    layer(() => { rbox(22.6, 8.6, 11.6, 2.4, 1, goldM, { v: 0.62 }); ell(28.4, 7.6, 2.6, 2.2, goldM, 0, 0.06); });
  });
  const tap = make(() => {
    layer(() => {
      seg(42, 45, 53, 45, 2.5, 2.5, goldM);
      seg(52, 45, 52, 49.2, 1.9, 1.9, goldM);
      seg(48, 45, 48, 40, 1.1, 1.1, goldM);
      rbox(44.6, 37.4, 7.4, 3.2, 1.4, goldM, { v: 0.7 });
      seg(43.6, 45, 45, 45, 3.2, 3.2, goldM, -0.06);
      seg(51, 49, 53, 49, 1, 1, goldM, 0.1);
    });
  });
  const holder = make(() => {
    layer(() => {
      rbox(46.6, 57, 13.6, 3.4, 0.8, goldM, { v: 0.6 });
      rbox(47.6, 60.6, 11.6, 2.8, 0.8, goldM, { v: 0.5 });
      for (let x = 48; x < 59; x += 2.4) { dot(x, 58.2, goldM.r[5], 2); dot(x + 1, 58.6, goldM.r[22], 1); }
      path([[59.6, 53.6], [63.4, 54], [63.6, 58.6], [59.6, 59.4]], 0.9, goldM);
    });
  });
  function scene(f, ph) {
    put(urn);
    put(teapot);
    put(tap);
    const lvl = f < 36 ? f / 36 * 8 + 3 : 11 - (f - 36) / 12 * 8;
    const top = 62 - lvl;
    layer(() => {
      poly([[46, 50], [60, 50], [58, 63.2], [48, 63.2]], glassM, { v: 0.74, g: 0.4, bv: 0.8 });
      poly([[47, top], [59, top], [58, 62], [48, 62]], (lx, ly, x, y) => tone(tea, 0.72 - (lx - 47) / 30 + (Math.abs(lx - 50) < 0.8 ? 0.2 : 0) + (ly - 56) * 0.012, x, y), { bv: 0 });
      line(47.2, top, 58.6, top, tea.r[21], 2);
      line(48, 52, 49, 61, white, 2); line(57.4, 51.6, 57, 55, white, 1);
      line(46.2, 50.2, 59.8, 50.2, white, 1); line(46.6, 51, 59.4, 51, glassM.r[7], 1);
    });
    put(holder);
    if (f < 36) {
      for (let y = 49.8; y < top; y += 0.46) {
        const n = Math.sin(y * 1.8 - f * 1.6);
        dot(51.4 + 0.2 * n, y, tea.r[n > 0.5 ? 21 : 17], 3, 1);
      }
      glint(50 + (f % 3), top - 1, tea.r[21]); glint(54.6 - (f % 2), top - 1.2, tea.r[21]);
      glint(49 + (f % 4), top - 0.4, tea.r[23], 1);
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48, yy = 9 - t * 6;
      for (let j = 0; j < 4.4; j += 0.5) {
        const x = 44.4 + k * 3 + 1.8 * Math.sin(j * 1.1 + ph * 3 + k * 2) + t * 5;
        if (yy + j - 1 > -1) { glint(x, yy + j - 1, white, j > 1 && j < 3.5 ? 2 : 1); if (t < 0.6) glint(x + 1, yy + j - 1, porcelain.r[12], 1); }
      }
    }
    if (f % 24 < 8) sparkle(18, 33, f % 24 < 4 ? 2.8 : 1.4, goldM.r[21]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return samovar_tea_hi;
},
function(){
const stained_glass_window_hi = (() => {
  // 丸いステンドグラス　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const RAMP = {
    r: M("40041a 8c1030 d6243c ff6a6a ffc0b0"), b: M("0a104c 1a2e8c 2c68d8 70c0ff d0f0ff"),
    g: M("04341e 0e6a44 1eaa5a 80ec8c d8ffd0"), y: M("70400a b87410 f0b41e ffee78 fffce0")
  };
  const stoneM = M("2c2a3c 4c4a5e 7c7a90 aaa8bc d6d4e2 f4f3fa", TX.stone);
  const lead = hex("161020"), leadH = hex("4a4460"), white = hex("ffffff");
  const cx = 33.5, cy = 33.5;
  const KEYS = ["r", "b", "g", "y"];
  const cells = [];
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const lx = (x + 0.5) / Z - 4, ly = (y + 0.5) / Z - 4;
      const dx = lx - cx, dy = ly - cy, r = Math.hypot(dx, dy);
      if (r > 26.4) continue;
      const a = Math.atan2(dy, dx), deg = (a + TAU) % TAU;
      const pet = TAU / 8;
      const k = Math.floor((deg + pet / 2) % TAU / pet);
      const local = ((deg + pet / 2) % pet) - pet / 2;
      const edge = 9 + 12 * Math.sqrt(Math.max(0, Math.cos(local * Math.PI / pet)));
      let key = "r", id = 0, isLead = false, lit = false;
      if (r < 6.6) { key = "y"; id = 0; }
      else if (r < 8) isLead = true;
      else if (r < edge) { key = k % 2 ? "b" : "r"; id = k * 2 + (r < 15 ? 1 : 2) + (r >= 15 && local > 0 ? 20 : 0); }
      else if (r < edge + 1.2) isLead = true;
      else { const j = Math.floor(deg / pet); key = j % 2 ? "y" : "g"; id = j + 40 + (r > 20.4 ? 10 : 0); }
      if (r >= 8 && r < edge && Math.abs(local) * r > (pet / 2) * r - 0.6) isLead = true;
      if (r >= edge && Math.abs((deg % pet) * r) < 0.7) isLead = true;
      if (r >= edge + 1.2 && Math.abs(r - 20.4) < 0.45) isLead = true;
      if (r >= 8 && r < edge && Math.abs(r - 15) < 0.55) isLead = true;
      if (r >= 15.4 && r < edge && Math.abs(local) * r < 0.45) isLead = true;
      if (r > 25) isLead = true;
      if (isLead) lit = (Math.abs(r - 25.6) < 0.25 || Math.abs(r - 7) < 0.25);
      const tex = (vn(x * 0.12 + id * 3, (y - x * 0.4) * 0.3) - 0.5) * 0.24 + (h2(x, y) > 0.975 ? 0.28 : 0) + (h2(id, 3) - 0.5) * 0.14 - (dx + dy) / 260;
      cells.push({ i: y * S + x, x, y, a, r, key: isLead ? -1 : KEYS.indexOf(key), tex, lit });
    }
  }
  const frame = make(() => {
    scan(2, 2, 65, 65, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, r = Math.hypot(dx, dy);
      if (r > 31 || r <= 26.2) return 0;
      const deg = (Math.atan2(dy, dx) + TAU) % TAU;
      const seg12 = (deg + 0.13) % (TAU / 12);
      if (seg12 * r < 0.8) return stoneM.r[3];
      const l = -(dx + dy) / r * 0.7;
      let v = 0.58 + l * 0.14 + (h2(Math.floor((deg + 0.13) / (TAU / 12)), 7) - 0.5) * 0.14;
      if (r > 29.6) v += l * 0.3; else if (r < 27.6) v -= l * 0.3;
      if (seg12 * r < 1.6) v += 0.16;
      return tone(stoneM, v, x, y);
    });
    for (let k = 0; k < 12; k++) { const a = (k + 0.5) * TAU / 12 - 0.13; ell(cx + 28.6 * Math.cos(a), cy + 28.6 * Math.sin(a), 0.9, 0.9, stoneM, 0, 0.1); }
  });
  const boss = make(() => {
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      line(cx + 2 * Math.cos(a), cy + 2 * Math.sin(a), cx + 6.4 * Math.cos(a), cy + 6.4 * Math.sin(a), hex("7a4a0a"), 2);
    }
    layer(() => { ell(cx, cy, 2.2, 2.2, RAMP.y); dot(cx - 1.2, cy - 1.2, white, 2); });
  });
  function scene(f, ph) {
    const light = f / 48 * TAU - Math.PI * 0.75;
    for (const c of cells) {
      if (c.key < 0) { T[c.i] = c.lit ? leadH : lead; continue; }
      const diff = Math.abs(Math.atan2(Math.sin(c.a - light), Math.cos(c.a - light)));
      let v = 0.36 + 0.42 * Math.max(0, 1 - diff / 2) + c.tex;
      if (c.r < 6.6) v = 0.62 + 0.14 * Math.sin(ph * 4) + c.tex;
      else if (c.r < 15) v += 0.07;
      if (diff < 0.3 && c.r > 6.6) v += 0.08;
      T[c.i] = tone(RAMP[KEYS[c.key]], v, c.x, c.y);
    }
    mark(0, 0, S - 1, S - 1);
    put(frame);
    put(boss);
    const sx = cx + 18 * Math.cos(light), sy = cy + 18 * Math.sin(light);
    sparkle(sx, sy, f % 8 < 4 ? 3.6 : 2.4, RAMP.y.r[18]);
    sparkle(cx + 11 * Math.cos(light + 0.4), cy + 11 * Math.sin(light + 0.4), 1.4, RAMP.y.r[18]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return stained_glass_window_hi;
},
function(){
const chokoku_to_hi = (() => {
  // 彫刻刀セット　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const navy = M("0c1430 1c2c58 2e4886 4468ac 6c94d0 a8c4ec", TX.cloth);
  const woodH = M("3a1c08 5e3212 90541e c28434 e8b05e ffdc9a", (x, y) => (Math.sin(x * 1.3 + vn(x * 0.2, y * 0.05) * 7) > 0.8 ? -0.14 : 0) + (h2(x, y) - 0.5) * 0.06);
  const board = M("5e3212 90541e c28434 e8b05e ffdc9a fff0c8", TX.wood);
  const steel = M("30364c 5c647c 98a2bc d0d8ec ffffff", TX.brush);
  const brass = M("6a4408 b88418 f0c030 fff2a0");
  const cord = M("5a0c1c a01c30 d0364a ff8a90");
  const white = hex("ffffff");
  const caseBack = make(() => {
    layer(() => {
      poly([[5, 10], [50, 8], [52, 38], [4, 40]], navy, { v: 0.46, g: 0.45, bv: 1.8 });
      curve([[6.4, 11.6], [48.8, 9.6]], navy.r[20], 1);
      for (let x = 8; x < 48; x += 2.6) line(x, 12.6 - x * 0.04, x + 1.2, 12.55 - x * 0.04, navy.r[19], 1);
      for (const x of [17, 27, 37]) line(x, 10, x + 0.4, 27, navy.r[4], 2);
    });
  });
  function knife(x, y0, kind) {
    layer(() => {
      rect(x - 1.2, y0, 3.4, 8, steel, { v: 0.62, g: 0.3, bv: 0.8 });
      if (kind === 0) poly([[x - 2, y0 + 1], [x + 2.2, y0 - 4.4], [x + 2.2, y0 + 1]], steel, { v: 0.78, bv: 0.8 });
      if (kind === 1) { rbox(x - 2.2, y0 - 3.4, 5.4, 4.6, 0.5, steel, { v: 0.72 }); line(x + 0.5, y0 - 3.4, x + 0.5, y0 - 1, steel.r[4], 2); }
      if (kind === 2) poly([[x - 2.2, y0 + 1], [x + 0.4, y0 - 5.4], [x + 3, y0 + 1]], steel, { v: 0.72, bv: 1 });
      if (kind === 3) { ell(x + 0.4, y0 - 1, 2.8, 3.2, steel, 0, 0.08); ell(x + 0.4, y0 - 2.4, 1.2, 1.6, steel.r[5]); }
      line(x - 0.6, y0 - 0.4, x - 0.6, y0 + 6.6, white, 1);
    });
    layer(() => {
      seg(x + 0.4, y0 + 9, x + 0.4, y0 + 22, 2.7, 2.9, woodH);
      rbox(x - 2.4, y0 + 7.6, 5.6, 3, 0.8, brass, { v: 0.62 });
      line(x - 0.8, y0 + 12, x - 0.8, y0 + 20, woodH.r[22], 1);
    });
  }
  const knives = make(() => { knife(12, 10, 0); knife(22, 9, 1); knife(32, 9, 2); knife(42, 9, 3); });
  const pocket = make(() => {
    layer(() => {
      poly([[4, 25], [52, 23], [52, 40], [4, 41]], navy, { v: 0.58, g: 0.4, bv: 2 });
      for (let x = 6.4; x < 50; x += 2.4) {
        line(x, 26.6 - x / 24, x + 1.2, 26.55 - x / 24, navy.r[22], 1);
        line(x, 38.8 - x / 48, x + 1.2, 38.75 - x / 48, navy.r[18], 1);
      }
      for (const x of [17, 27, 37]) { line(x, 26, x, 39.6, navy.r[3], 2); line(x + 0.8, 26, x + 0.8, 39.6, navy.r[18], 1); }
      for (let x = 9; x < 50; x += 10) for (const y of [30, 34.6]) { line(x - 1, y, x + 1, y, navy.r[17], 1); line(x, y - 1, x, y + 1, navy.r[17], 1); }
    });
    layer(() => {
      path([[52, 31], [55, 29], [58, 30], [59.4, 33], [58.4, 37]], 0.9, cord);
      rbox(56.6, 36.4, 3.8, 5.4, 1, cord, { v: 0.55 });
      for (const x of [57.4, 58.6, 59.8]) line(x, 39, x, 41.6, cord.r[5], 1);
      rect(56.6, 37, 3.8, 1.2, brass, { v: 0.65, bv: 0.3 });
      ell(52, 31, 1.4, 1.4, brass);
    });
  });
  const slab = make(() => {
    layer(() => {
      poly([[3, 58], [64, 56], [64, 61], [3, 63.4]], board, { v: 0.36, bv: 1 });
      poly([[4, 49], [62, 47], [64, 56.2], [3, 58.2]], board, { v: 0.72, g: 0.25, bv: 1 });
      for (const [a, b, c, d] of [[8, 52, 26, 51.4], [34, 55, 60, 53.6], [12, 55.6, 30, 54.8], [46, 49.6, 58, 49.2], [6, 50, 16, 49.8]]) {
        curve([[a, b], [(a + c) / 2, (b + d) / 2 + 0.7], [c, d]], board.r[8], 1);
      }
      ell(11, 53.6, 2.2, 1, board.r[8]); ell(11, 53.6, 1, 0.5, board.r[4]);
      for (let x = 7; x < 62; x += 7) curve([[x, 59.4 - x / 34], [x + 2, 60.6 - x / 34], [x + 4.6, 59.6 - x / 34]], board.r[5], 1);
    });
  });
  function scene(f, ph) {
    put(caseBack);
    put(knives);
    put(pocket);
    put(slab);
    const t = f < 36 ? f / 36 : 1 - (f - 36) / 12;
    const tip = 34 - 18 * t;
    if (tip < 33) {
      line(tip + 1, 53, 35, 52, board.r[5], 2); line(tip + 2, 54, 34, 53, board.r[23], 1); line(tip + 1, 52, 33, 51.2, board.r[11], 1);
    }
    const ky = 53;
    layer(() => {
      seg(tip, ky, tip + 10, ky - 4, 0.8, 1.9, steel, 0.08);
      line(tip + 0.6, ky - 0.6, tip + 9, ky - 4.6, white, 1);
      seg(tip + 10, ky - 4, tip + 27, ky - 11, 2.9, 3.3, woodH);
      seg(tip + 10, ky - 4, tip + 12.4, ky - 5, 3, 3, brass);
      ell(tip + 26.4, ky - 10.8, 2, 3.2, woodH, -0.4, 0.06);
      line(tip + 14, ky - 7.2, tip + 25, ky - 11.8, woodH.r[22], 1);
    });
    const grow = f < 36 ? Math.min(1, f / 24 + 0.25) : 1 - (f - 36) / 12;
    if (grow > 0.15) {
      layer(() => {
        const R = 2 + 5 * grow, ox = tip - R * 0.6, oy = ky - R + 1;
        let p = [tip, ky];
        for (let i = 1; i <= 40; i++) {
          const u = i / 40, a = 0.9 + u * TAU * 1.45, r = R * (1 - u * 0.62);
          const q = [ox + r * Math.cos(a), oy + r * Math.sin(a)];
          seg(p[0], p[1], q[0], q[1], 1.4 - u * 0.5, 1.4 - u * 0.5, board, 0.1);
          p = q;
        }
      });
    }
    for (const [x, y] of [[48, 59], [53, 60], [9, 60], [57, 58], [20, 61]]) {
      layer(() => path([[x - 1.6, y], [x - 0.4, y - 1.4], [x + 1.4, y - 0.8], [x + 1.2, y + 0.6]], 0.8, board, 0.5, 0.12));
    }
    if (f % 24 < 8) sparkle(42, 4, f % 24 < 4 ? 2.6 : 1.4, hex("d0d8ec"));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return chokoku_to_hi;
},
function(){
const beach_flags_hi = (() => {
  // ビーチフラッグス　12fps・48コマ
  const S = 164, Z = S / 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const pool = [];
  let depth = 0, OF = 0, T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 色と質感
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (u + (((b >> 16) & 255) - u) * t + 0.5) | 0);
  }
  const ink = (c, k) => pack((18 + (c & 255) * k) | 0, (10 + ((c >> 8) & 255) * k * 0.9) | 0, (30 + ((c >> 16) & 255) * k) | 0);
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
  const TX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.09,
    wood: (x, y) => (Math.sin(y * 1.1 + vn(x * 0.05, y * 0.11) * 11) > 0.8 ? -0.13 : 0) + (h2(x, y) - 0.5) * 0.06,
    cloth: (x, y) => (((x + y * 2) & 3) === 0 ? -0.055 : ((x * 2 - y) & 7) === 0 ? 0.045 : 0),
    stone: (x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? -0.1 : 0),
    fur: (x, y) => (vn(x * 0.8, y * 0.19) - 0.5) * 0.36,
    brush: (x, y) => (vn(x * 0.85, y * 0.07) - 0.5) * 0.13,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.1
  };
  // 暗→明の色の並びから24段の素材を作る
  function M(list, tex) {
    const src = list.split(" ").map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = (i / 23) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return { r, tex };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    if (m.tex) v += m.tex(x, y);
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045) * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function paint(p, v, lx, ly, x, y, t, s) {
    return typeof p === "number" ? p : typeof p === "function" ? p(lx, ly, x, y, v, t, s) : tone(p, v, x, y);
  }
  function lam(nx, ny, nz) {
    let v = 0.2 + 0.68 * (-0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (nz < 0.6 && nx + ny > 0.55) v += 0.11;
    return v;
  }

  // 図形（座標は 76 単位の設計座標）
  function mark(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 4 + OF) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 4 + OF) * Z));
    const ya = Math.max(0, Math.floor((y0 + 4 + OF) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 4 + OF) * Z));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 4 - OF;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 4 - OF, ly, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0, b = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
      if (d >= 1) return 0;
      return paint(p, lam(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)) + b, lx, ly, x, y, u, w);
    });
  }
  // 太さの変わる丸棒。p が関数なら t（線上の位置）と s（左右）も受け取る
  function seg(x0, y0, x1, y1, r0, r1, p, b = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      const q = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? q : -q;
      const nx = (-dy / L) * side, ny = (dx / L) * side;
      return paint(p, lam(nx, ny, Math.sqrt(1 - q * q)) + b, lx, ly, x, y, t, side);
    });
  }
  function path(pts, r0, p, r1 = r0, b = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p, b);
  }
  // 多角形。v=明るさ、g=左上から右下への勾配、bv=面取り幅
  function poly(pts, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.28 : o.g, bv = o.bv === undefined ? 1.2 : o.bv;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        if (bv) {
          const ax = xj - xi, ay = yj - yi, t = cl(((lx - xi) * ax + (ly - yi) * ay) / (ax * ax + ay * ay || 1), 0, 1);
          const qx = xi + ax * t - lx, qy = yi + ay * t - ly, d = qx * qx + qy * qy;
          if (d < best) { best = d; ex = qx; ey = qy; }
        }
      }
      if (!inside) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && best < bv * bv) {
        const d = Math.sqrt(best) || 0.01;
        v += (-0.6 * ex - 0.8 * ey) / d * 0.26 * (1 - d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  const rect = (x, y, w, h, p, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o);
  // 角丸の箱
  function rbox(x0, y0, w, h, r, p, o = {}) {
    const v0 = o.v === undefined ? 0.6 : o.v, g = o.g === undefined ? 0.25 : o.g, bv = o.bv === undefined ? r : o.bv;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const qx = Math.abs(lx - cx) - (w / 2 - r), qy = Math.abs(ly - cy) - (h / 2 - r);
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), d = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = v0 - g * ((lx - x0) / w - 0.5) * 0.7 - g * ((ly - y0) / h - 0.5);
      if (bv && -d < bv) {
        let nx = mx, ny = my;
        if (!mx && !my) { if (qx > qy) nx = 1; else ny = 1; }
        const l = Math.hypot(nx, ny) || 1;
        v += (-0.55 * Math.sign(lx - cx) * nx - 0.75 * Math.sign(ly - cy) * ny) / l * 0.3 * (1 + d / bv);
      }
      return paint(p, v, lx, ly, x, y, (lx - x0) / w, (ly - y0) / h);
    });
  }
  function put1(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) { T[y * S + x] = c; mark(x, y, x, y); } }
  function dot(lx, ly, c, w = 1, h = w) {
    const x = Math.round((lx + 4 + OF) * Z), y = Math.round((ly + 4 + OF) * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + 4 + OF) * Z, ay = (y0 + 4 + OF) * Z, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n - w / 2), y = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put1(x + k, y + j, c);
    }
  }
  function curve(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }

  // 部品：描いた絵を切り出し、重ねるときに境目へ輪郭線を引く
  function make(fn) {
    const prev = T, saved = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    depth--; T = prev;
    const x0 = bx0, y0 = by0, w = Math.max(0, bx1 - bx0 + 1), h = Math.max(0, by1 - by0 + 1);
    [bx0, by0, bx1, by1] = saved;
    const d = new Uint32Array(w * h), rim = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y0 + j) * S + x0 + i;
        d[j * w + i] = buf[k];
        buf[k] = 0;
      }
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const inX = i >= 0 && i < w, inY = j >= 0 && j < h;
        if (inX && inY && d[j * w + i]) continue;
        const n = (inX && j + 1 >= 0 && j + 1 < h && d[(j + 1) * w + i]) || (inX && j - 1 >= 0 && j - 1 < h && d[(j - 1) * w + i]) ||
          (inY && i + 1 < w && d[j * w + i + 1]) || (inY && i - 1 >= 0 && d[j * w + i - 1]);
        if (n) rim.push(x0 + i, y0 + j, ink(n, 0.3));
      }
    }
    return { x0, y0, w, h, d, rim };
  }
  function put(sp, dx = 0, dy = 0, edge = true) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), { x0, y0, w, h, d, rim } = sp;
    if (edge) {
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k] + ox, y = rim[k + 1] + oy;
        if (x >= 0 && y >= 0 && x < S && y < S && T[y * S + x]) T[y * S + x] = rim[k + 2];
      }
    }
    for (let j = 0; j < h; j++) {
      const y = y0 + j + oy;
      if (y < 0 || y >= S) continue;
      for (let i = 0; i < w; i++) {
        const c = d[j * w + i], x = x0 + i + ox;
        if (c && x >= 0 && x < S) T[y * S + x] = c;
      }
    }
    if (w) mark(Math.max(0, x0 + ox), Math.max(0, y0 + oy), Math.min(S - 1, x0 + w - 1 + ox), Math.min(S - 1, y0 + h - 1 + oy));
  }
  const layer = (fn) => put(make(fn));
  // 原点まわりに描く部品（put の位置がそのまま中心になる）
  function centered(fn) {
    const k = 65;
    OF = k / Z;
    const sp = make(fn);
    OF = 0;
    sp.x0 -= k; sp.y0 -= k;
    for (let i = 0; i < sp.rim.length; i += 3) { sp.rim[i] -= k; sp.rim[i + 1] -= k; }
    return sp;
  }
  // 部品を回転・拡大縮小して重ねる（cx,cy は支点）
  function xform(sp, { cx = 0, cy = 0, a = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) {
    const px = (cx + 4) * Z, py = (cy + 4) * Z, ca = Math.cos(a), sa = Math.sin(a), tx = dx * Z, ty = dy * Z;
    layer(() => {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const u = (sp.x0 + (k & 1 ? sp.w : 0) - px) * sx, v = (sp.y0 + (k & 2 ? sp.h : 0) - py) * sy;
        const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
          const X = x + 0.5 - px - tx, Y = y + 0.5 - py - ty;
          const i = Math.floor((X * ca + Y * sa) / sx + px) - sp.x0, j = Math.floor((Y * ca - X * sa) / sy + py) - sp.y0;
          if (i < 0 || j < 0 || i >= sp.w || j >= sp.h) continue;
          const c = sp.d[j * sp.w + i];
          if (c) put1(x, y, c);
        }
      }
    });
  }
  // 部品の表面を斜めの光の帯がなでる（pos は設計座標の x+y*0.5）
  function shine(sp, pos, width, dx = 0, dy = 0, k = 0.6) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), white = pack(255, 253, 232);
    for (let j = 0; j < sp.h; j++) {
      for (let i = 0; i < sp.w; i++) {
        const c = sp.d[j * sp.w + i];
        if (!c) continue;
        const x = sp.x0 + i + ox, y = sp.y0 + j + oy, q = Math.abs((x / Z - 4) + (y / Z - 4) * 0.5 - pos);
        if (q < width && x >= 0 && y >= 0 && x < S && y < S && T[y * S + x] === c) T[y * S + x] = mix(c, white, q < width * 0.5 ? k : k * 0.5);
      }
    }
  }

  // 輪郭の外に載せる光や粒
  function glint(lx, ly, c, s = 2) { post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), 0, c, s]); }
  function sparkle(lx, ly, r, c, c2 = 0xffffffff) {
    if (r <= 0) return;
    post.push([Math.round((lx + 4) * Z), Math.round((ly + 4) * Z), Math.round(r * Z), c, c2 >>> 0]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = y > 0 ? fb[i - S] : 0;
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = (x > 0 && fb[i - 1]) || (x < S - 1 && fb[i + 1]);
        if (n) { data[i] = ink(n, 0.24); continue; }
        n = y < S - 1 ? fb[i + S] : 0;
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (const [x, y, r, c, e] of post) {
      if (!r) {
        for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) plot(x + i, y + j, c);
        continue;
      }
      plot(x, y, e); plot(x - 1, y, e); plot(x + 1, y, e); plot(x, y - 1, e); plot(x, y + 1, e);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? e : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const sand = M("7c5830 b8905c dab87e f0d8a0 fff0c8 fffbe8", (x, y) => (h2(x, y) - 0.5) * 0.22 + (vn(x * 0.09, y * 0.24) - 0.5) * 0.22);
  const flagM = M("4c040e 8a0c1c d01c2c f8463c ff8c70 ffc4a8", TX.cloth);
  const poleM = M("3a1c08 6a3a18 9c5c28 d29048 f4c488", TX.wood);
  const gold = M("8a5a08 d69a18 ffe05a fff8b0");
  const skin = M("6a2c18 b8663c e0925e f8bc86 ffd8b0");
  const shirt = M("0c2c68 1c60c0 48a0f0 a0d0ff", TX.cloth);
  const white = hex("ffffff");
  const beach = make(() => {
    layer(() => {
      ell(34, 57, 31.4, 8.2, sand, 0, 0.1);
      for (const [y, a, b] of [[54, 10, 26], [59, 30, 54], [61.4, 14, 34], [53, 46, 58]]) {
        curve([[a, y], [(a + b) / 2, y - 1], [b, y + 0.4]], sand.r[9], 1);
        curve([[a, y + 0.6], [(a + b) / 2, y - 0.4], [b, y + 1]], sand.r[22], 1);
      }
      for (const [x, y] of [[12, 57], [20, 61], [28, 55], [44, 62], [52, 56], [58, 59], [36, 61], [48, 53]]) { dot(x, y, sand.r[5], 2); dot(x + 0.5, y - 0.6, white, 1); }
      ell(55, 61, 2, 1.4, M("9a4a5a e08890 ffc4c4 fff0ec")); for (let k = -1; k <= 1; k++) line(55, 62.2, 55 + k * 1.6, 60, hex("b86070"), 1);
    });
  });
  const hands = [true, false].map(grab => centered(() => {
    layer(() => {
      for (let k = 0; k < 3; k++) seg(1, -3 + k * 3, grab ? 5.4 : 8.4, -4 + k * 3 + (grab ? 1.2 : 0), 1.4, 1.1, skin);
      ell(0, 0, 5, 4.4, skin);
      seg(-1, 3, 4, grab ? 4 : 6.2, 1.5, 1.2, skin, -0.05);
      for (let k = 0; k < 2; k++) curve([[1.6, -1.6 + k * 3], [3.6, -1.6 + k * 3]], skin.r[5], 1);
      dot(grab ? 4.6 : 7.4, -4.4, hex("ffe4d0"), 2);
    });
  }));
  function scene(f, ph) {
    put(beach);
    let lift = 0, tilt = 0, hx = 4, hy = 46, grab = false;
    if (f < 12) { const t = f / 12; hx = 6 + t * t * 24; hy = 47 + Math.sin(t * Math.PI) * -4 + t * 3; }
    else if (f < 26) { const t = Math.min(1, (f - 12) / 9); grab = true; lift = t * 16; tilt = -t * 0.45; hy = 50 - lift; }
    else if (f < 36) { const t = (f - 26) / 10; lift = 16 * (1 - t * t); tilt = -0.45 * (1 - t); grab = f < 33; hx = 34 - lift * 0.9; hy = 50 - lift; if (!grab) hx -= (f - 32) * 5; }
    else { const t = (f - 36) / 12; hx = 19 - t * 13; hy = 50 - t * 4; }
    if (f >= 12 && f < 26) hx = 34 - lift * 0.9;
    const bx = 40 - lift * 0.8, by = 56 - lift;
    const len = 34;
    const tx = bx + Math.sin(tilt) * len, ty = by - Math.cos(tilt) * len;
    if (lift < 2) { ell(40, 57, 5.4, 2.2, sand.r[6]); ell(40, 56.4, 3.4, 1.2, sand.r[3]); }
    layer(() => {
      seg(bx, by, tx, ty, 1.7, 1.7, poleM);
      for (let k = 1; k < 4; k++) { const u = k / 9; seg(bx + (tx - bx) * u, by + (ty - by) * u, bx + (tx - bx) * (u + 0.04), by + (ty - by) * (u + 0.04), 1.9, 1.9, white); }
      ell(tx, ty - 1, 2.7, 2.7, gold); dot(tx - 1.4, ty - 2.4, white, 2);
    });
    layer(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, wav = Math.sin(u * 5 - ph * 4) * 2.4 * u;
        top.push([tx + 1 + u * 19, ty + 2 + wav + u * 2]);
        bot.unshift([tx + 1 - Math.sin(tilt) * 13 + u * 19, ty + 16 + wav - u * 3]);
      }
      poly(top.concat(bot), (lx, ly, x, y) => {
        const u = (lx - tx - 1) / 19, s = Math.cos(u * 5 - ph * 4);
        return tone(flagM, 0.56 + 0.26 * s * Math.min(1, u * 2.2) - (ly - ty - 9) * 0.008, x, y);
      }, { bv: 0 });
      curve(top, flagM.r[21], 1);
      for (let i = 3; i <= 12; i++) {
        const u = i / 14, wav = Math.sin(u * 5 - ph * 4) * 2.4 * u;
        line(tx + 1 + u * 19, ty + 8.4 + wav, tx + 1 + u * 19, ty + 10.6 + wav, white, 3);
      }
    });
    if (f < 46) {
      const sx = Math.max(4, hx - 17), sy = Math.min(58, hy + 7);
      layer(() => {
        seg(sx, sy, hx - 3, hy + 0.8, 4, 3, skin);
        seg(sx, sy, Math.max(5, hx - 11), Math.min(56, hy + 4), 4.7, 4.5, shirt);
        seg(Math.max(5, hx - 11.6), Math.min(56, hy + 4.2), Math.max(5, hx - 10.4), Math.min(56, hy + 3.6), 4.9, 4.9, shirt, 0.2);
      });
      put(hands[grab ? 0 : 1], hx, hy);
    }
    const C = [sand.r[5], hex("b8663c"), sand.r[11]];
    const puff = (x, y, t) => {
      if (t < 0 || t >= 1) return;
      for (let i = 0; i < 26; i++) {
        const a = -Math.PI + (i + 0.5) / 26 * Math.PI, r = 3 + t * (9 + (i * 7) % 8);
        const gx = Math.max(4, x + Math.cos(a) * r), gy = Math.min(62, y - 2 + Math.sin(a) * r * 1.5 + t * t * 10);
        glint(gx, gy, C[i % 3], t < 0.6 && i % 2 ? 3 : 2);
        if (t < 0.5 && i % 3 === 0) glint(gx + 0.6, gy - 0.6, sand.r[22], 1);
      }
    };
    puff(14, 58, f / 14);
    puff(40, 56, (f - 12) / 12);
    puff(40, 56, (f - 35) / 11);
    if (f >= 46 || f < 1) puff(12, 59, 0.2);
    if (f >= 35 && f < 41) sparkle(48, 12, f < 38 ? 3.8 : 2.4, gold.r[18]);
    sparkle(8, 12, f % 24 < 12 ? 2.4 : 1.2, gold.r[18]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return beach_flags_hi;
}
]);
