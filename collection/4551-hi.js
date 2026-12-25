window.pixelBatch("4551-hi",[
function(){
const zither_hi = (() => {
  // ツィター　12fps・48コマ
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

  const wood = M("3a150c 6a2a14 98441e c2662a e08a3c f6b262 ffd896", TX.wood);
  const side = M("2a0e0a 4a1c10 702c18 944020 b4582a", TX.wood);
  const gold = M("5a3408 9a6412 d69a24 ffd04a fff2a8", TX.brush);
  const metal = M("3c3e50 70748a a8acc0 dce0f0 ffffff");
  const dark = M("12070a 24101a 3e1c1c 5c2c20");
  const OUT = [[4, 27], [30, 24], [40, 25], [47, 29], [56, 32], [63, 34], [63, 61], [4, 61]];
  const body = make(() => {
    poly(OUT.map(p => [p[0], p[1] + 3.4]), side, { v: 0.45, bv: 1.6 });
    for (let x = 7; x < 62; x += 4) dot(x, 62.4, gold.r[14], 2);
    layer(() => {
      poly(OUT, wood, { v: 0.62, g: 0.42, bv: 1.8 });
      const inner = [[6, 29], [30, 26], [40, 27], [47, 31], [56, 34], [61, 36], [61, 59], [6, 59], [6, 29]];
      curve(inner, gold.r[15], 1);
      curve(inner.map(p => [p[0], p[1] + 0.5]), wood.r[5], 1);
      for (let x = 8; x < 60; x += 3) { dot(x, 57.6, gold.r[18], 2, 1); dot(x + 1.4, 57.6, dark.r[8], 1); }
      // ニスの照り
      for (let k = 0; k < 22; k++) { line(38 + k * 0.45, 29 + k * 0.1, 27 + k * 0.45, 52, k % 7 < 2 ? wood.r[21] : 0, k % 7 < 2 ? 1 : 0); }
    });
    ell(24, 43, 10.6, 10.6, dark);
    ell(24, 43, 9.8, 9.8, gold);
    ell(24, 43, 8.4, 8.4, side);
    ell(24, 43, 7.2, 7.2, (lx, ly) => (Math.hypot(lx - 25, ly - 44.2) < 6 ? dark.r[0] : dark.r[9]));
    for (let k = 0; k < 16; k++) { const a = k * TAU / 16; dot(23.7 + 9.1 * Math.cos(a), 42.7 + 9.1 * Math.sin(a), k % 2 ? side.r[2] : gold.r[23], 2); }
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.25; ell(24 + 4.1 * Math.cos(a), 43 + 4.1 * Math.sin(a), 2.2, 1.1, gold, a, -0.05); }
    ell(24, 43, 1.8, 1.8, gold);
    layer(() => rbox(7.4, 29.5, 3.4, 29, 1.2, side, { v: 0.55 }));
    layer(() => seg(52, 33, 55, 58.4, 1.7, 1.7, side, 0.1));
    layer(() => {
      for (let k = 0; k < 18; k++) { const y = 32 + k * 1.5; ell(60.4, y, 0.8, 0.7, metal); if (k % 2 === 0) ell(5.9, y, 0.85, 0.75, gold); }
    });
  });
  const NOTE = [hex("5ec8ff"), hex("ff7fb0"), hex("ffd34d")];
  const notes = NOTE.map((c, k) => centered(() => {
    const head = M(k === 0 ? "1c5a9a 3a8cd8 5ec8ff b8ecff" : k === 1 ? "9a2c60 d84c88 ff7fb0 ffc8dc" : "96640c d69a1c ffd34d fff0a8");
    const H = (x, y) => ell(x, y, 2, 1.55, head, -0.35);
    H(0, 0); seg(1.5, -0.4, 1.5, -6.4, 0.55, 0.55, head, 0.1);
    if (k === 1) { H(4.6, -1); seg(6.1, -1.4, 6.1, -7.4, 0.55, 0.55, head, 0.1); seg(1.5, -6.4, 6.1, -7.4, 0.9, 0.9, head, 0.1); }
    else path([[1.5, -6.4], [3.4, -4.8], [3.6, -3]], 0.7, head, 0.3);
  }));
  function scene(f, ph) {
    put(body);
    const hit = Math.floor(f / 4) % 9;
    for (let k = 0; k < 18; k++) {
      const y = 32 + k * 1.5, main = k % 2 === 0, on = main && k / 2 === hit;
      const col = !main ? wood.r[20] : k % 6 === 4 ? gold.r[20] : metal.r[19];
      if (on) {
        const amp = (f % 2 ? -1.3 : 1.3) * (f % 4 < 2 ? 1 : 0.65);
        const pts = [], ghost = [];
        for (let x = 10.5; x <= 59.5; x += 3.5) {
          const a = Math.sin((x - 10.5) / 49 * Math.PI) * amp;
          pts.push([x, y + a]); ghost.push([x, y - a * 0.6]);
        }
        curve(ghost, metal.r[11], 1);
        curve(pts, metal.r[23], 2);
      } else {
        line(10.5, y, 59.5, y, col, 1);
        if (main) line(31.5, y + 0.5, 58, y + 0.5, wood.r[6], 1);
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      put(notes[k], [16, 34, 48][k] + 3 * Math.sin(t * TAU), 23 - t * 17);
    }
    const hy = 32 + hit * 3;
    if (f % 4 < 2) sparkle(42 + hit, hy, 1.6, NOTE[2]);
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
return zither_hi;
},
function(){
const popup_book_hi = (() => {
  // 飛び出す絵本　12fps・48コマ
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

  const cover = M("4a0c22 7d1630 b4243c e0454e ff8a80", TX.cloth);
  const page = M("9c805c c9b08c ead7b2 fff3da fffdf4", TX.soft);
  const stoneT = M("4e4a70 807ba0 bcb8d4 e0deee ffffff", TX.stone);
  const roof = M("142660 2f5fb0 5b98e8 a8d0ff");
  const leaf = M("0e3a28 1f6b3d 35a04f 7ed464 d0f4a0", (x, y) => (vn(x * 0.45, y * 0.45) - 0.5) * 0.5);
  const trunk = M("321a10 5a3418 7a4a26 b07c40", TX.wood);
  const drake = M("0c3c44 156a66 1f9a86 38c4a8 a4f0c4", (x, y) => (((x + (y >> 1) * 2) % 4 === 0 && y % 2 === 0) ? -0.16 : 0));
  const gold = M("8a4a08 c07c14 ffd23f fff3a0");
  const red = hex("e0454e"), redD = hex("a02038"), inkc = hex("3a2440");
  const B = 51;
  const book = make(() => {
    poly([[9, 46], [58, 46], [65.4, 62.4], [1.6, 62.4]], cover, { v: 0.58, bv: 1.6 });
    for (const [x, y] of [[4, 61], [63, 61]]) ell(x, y, 1.6, 1.1, gold);
    layer(() => {
      poly([[10, 45], [33.4, 47], [33.4, 59.6], [4, 58.4]], page, { v: 0.8, g: 0.2, bv: 1 });
      poly([[33.6, 47], [57, 45], [63, 58.4], [33.6, 59.6]], page, { v: 0.72, g: 0.2, bv: 1 });
      for (let k = 0; k < 3; k++) {
        line(4.4 + k * 0.2, 58.8 + k * 0.7, 33, 60 + k * 0.7, page.r[k % 2 ? 6 : 14], 1);
        line(34, 60 + k * 0.7, 62.6 - k * 0.2, 58.8 + k * 0.7, page.r[k % 2 ? 6 : 14], 1);
      }
      line(33.5, 46, 33.5, 60, page.r[3], 2);
      // 頁の挿し絵（草地と小道）
      for (let i = 0; i < 26; i++) {
        const x = 9 + h2(i, 3) * 48, y = 50 + h2(i, 9) * 8;
        if (Math.abs(x - 33) > 3) { line(x, y, x + 0.6, y - 1.2, leaf.r[15], 1); line(x + 0.6, y, x + 1.6, y - 0.8, leaf.r[11], 1); }
      }
      curve([[31, 52], [28, 54.5], [21, 55.5], [17, 58]], page.r[5], 1);
      curve([[36, 52], [39, 55], [47, 56], [51, 58.6]], page.r[5], 1);
    });
  });
  const castle = make(() => {
    layer(() => {
      rect(23, B - 22, 22, 23, stoneT, { v: 0.62, g: 0.5, bv: 1 });
      for (let x = 23; x < 45; x += 4.8) rect(x, B - 25.4, 3, 3.8, stoneT, { v: 0.75, bv: 0.8 });
      for (let j = 0; j < 7; j++) {
        const y = B - 19 + j * 3.2;
        line(23, y, 45, y, stoneT.r[7], 1);
        for (let x = 24 + (j % 2) * 2.4; x < 45; x += 4.8) line(x, y, x, y + 3, stoneT.r[8], 1);
      }
      ell(34, B - 6, 4.6, 4.6, trunk); rect(29.4, B - 6, 9.2, 7, trunk, { v: 0.45 });
      for (let x = 31; x < 39; x += 2) line(x, B - 9.4, x, B, inkc, 1);
      line(34, B - 10, 34, B, inkc, 2); dot(35.4, B - 4, gold.r[18], 2);
      line(29.4, B - 7, 32, B - 7, stoneT.r[2], 2); line(36, B - 7, 38.6, B - 7, stoneT.r[2], 2);
    });
    for (const [tx, h] of [[17, 27], [44, 27], [29, 34]]) {
      const w = tx === 29 ? 10 : 7;
      layer(() => {
        rect(tx, B - h, w, h + 1, stoneT, { v: 0.62, g: 0.65, bv: 1 });
        for (let j = 1; j * 3.4 < h; j++) {
          const y = B - h + j * 3.4;
          line(tx, y, tx + w, y, stoneT.r[8], 1);
          line(tx + (j % 2 ? w * 0.35 : w * 0.68), y, tx + (j % 2 ? w * 0.35 : w * 0.68), y + 3.2, stoneT.r[9], 1);
        }
        rbox(tx + w / 2 - 1.4, B - h + 4, 2.8, 4.8, 1.4, M("140c28 3a2440 5a4470"), { v: 0.3 });
        line(tx + w / 2 - 1.8, B - h + 9, tx + w / 2 + 1.8, B - h + 9, stoneT.r[23], 1);
      });
      layer(() => {
        poly([[tx - 2.2, B - h + 0.4], [tx + w / 2, B - h - 11.4], [tx + w + 2.2, B - h + 0.4]], (lx, ly, x, y) => {
          const u = (lx - tx) / w, row = Math.floor((ly - (B - h - 11)) / 2.4);
          const scale = ((lx + (row & 1) * 1.3) % 2.6 + 2.6) % 2.6 < 0.5 || ((ly - (B - h - 11)) % 2.4) > 1.9;
          return tone(roof, 0.82 - u * 0.55 - (scale ? 0.16 : 0), x, y);
        }, { bv: 0.8 });
        line(tx - 2, B - h, tx + w + 2, B - h, gold.r[16], 2);
        line(tx + w / 2, B - h - 11, tx + w / 2, B - h - 16, trunk.r[10], 2);
        ell(tx + w / 2, B - h - 11.4, 1.1, 1.1, gold);
      });
    }
  });
  const tree = make(() => {
    seg(11.5, B + 3, 11.5, B - 13, 1.9, 1.4, trunk);
    layer(() => ell(11, B - 14, 8.2, 7.4, leaf));
    layer(() => { ell(9, B - 19, 4.8, 4, leaf); ell(11.6, B - 22, 5.8, 5.6, leaf); });
    for (const [x, y] of [[7, -14], [14, -17], [10, -23], [15, -12]]) ell(x, B + y, 1.1, 1.1, M("7a1020 d8303c ff9a80"));
  });
  const dragonBody = make(() => {
    path([[55, B - 3], [59, B - 4], [62.4, B - 7], [62.6, B - 12]], 3.2, drake, 1);
    poly([[61, B - 11], [62.6, B - 16], [65, B - 11]], gold, { v: 0.6 });
    layer(() => poly([[56, B - 13], [64.4, B - 26], [63.4, B - 18], [66, B - 15], [61.4, B - 15], [60, B - 9]], M("7a3008 c05c10 e07b20 ffb454"), { v: 0.62, bv: 1.4 }));
    curve([[57, B - 14], [64, B - 25]], hex("ffd088"), 1); curve([[58, B - 13], [63, B - 18]], hex("ffd088"), 1);
    layer(() => {
      ell(54, B - 7, 6.2, 8.6, drake);
      ell(51.6, B - 6, 2.8, 6.4, M("8c7828 d0b850 fff0a0 fffbd8"), 0.1);
      for (let j = 0; j < 5; j++) line(49.6, B - 11 + j * 2.4, 53.6, B - 10.6 + j * 2.4, hex("a89030"), 1);
    });
    layer(() => seg(53, B - 12, 51, B - 21, 3, 2.7, drake));
    layer(() => ell(57.4, B - 1, 3.4, 2.2, drake));
  });
  const dragonHead = make(() => {
    poly([[51.6, B - 25], [57.4, B - 31.4], [55.6, B - 23]], gold, { v: 0.7 });
    layer(() => {
      ell(51, B - 23, 6.2, 4.6, drake);
      ell(46.8, B - 21.4, 3.8, 2.8, drake, 0, 0.04);
    });
    ell(50, B - 24.4, 1.6, 1.8, M("e8e4ff ffffff"));
    dot(49.4, B - 24.6, inkc, 2, 3); dot(49.4, B - 24.6, hex("ffffff"), 1);
    dot(44.2, B - 22.4, inkc, 2, 1);
    curve([[44, B - 20], [47, B - 19.4], [50, B - 20.2]], drake.r[2], 1);
    dot(46, B - 19.6, hex("ffffff"), 1, 2);
  });
  function scene(f, ph) {
    let s = 1, turn = -1;
    if (f >= 26 && f < 32) s = 1 - (f - 25) / 6 * 0.92;
    else if (f >= 32 && f < 38) { s = 0.08; turn = (f - 32) / 5; }
    else if (f >= 38 && f < 46) s = [0.2, 0.4, 0.62, 0.84, 1.01, 1.04, 1.03, 1.01][f - 38];
    const bob = f < 26 ? Math.sin(f / 26 * TAU * 2) : 0;
    put(book);
    const Y = v => B - v * s;
    if (s > 0.99 && s < 1.001) put(castle); else xform(castle, { cx: 34, cy: B, sy: s });
    for (const [tx, h] of [[17, 27], [44, 27], [29, 34]]) {
      const w = tx === 29 ? 10 : 7, wav = Math.sin(ph * 4 + tx), top = Y(h + 16);
      layer(() => {
        poly([[tx + w / 2 + 0.4, top], [tx + w / 2 + 4, top + 0.6 + wav * 0.8], [tx + w / 2 + 7.4, top + 1.8 + wav], [tx + w / 2 + 4, top + 2.8 + wav * 0.6], [tx + w / 2 + 0.4, top + 3.8]], red, { bv: 0 });
        line(tx + w / 2 + 1, top + 2.6, tx + w / 2 + 5, top + 2.4 + wav, redD, 1);
      });
    }
    const sm = Math.max(0.1, s);
    xform(tree, { cx: 11, cy: B, sy: sm, dy: -bob * 0.5 * s });
    xform(dragonBody, { cx: 55, cy: B, sy: sm });
    if (s > 0.6) xform(dragonHead, { cx: 52, cy: B, sy: s, dy: bob * 0.9 });
    else xform(dragonHead, { cx: 52, cy: B, sy: sm });
    if (turn >= 0) {
      const a = turn * Math.PI, x = 33.5 + 27 * Math.cos(a), lift = 22 * Math.sin(a);
      layer(() => {
        poly([[33.5, 46.4], [(33.5 + x) / 2, 45.4 - lift * 0.72], [x, 45 - lift], [x + 3 * Math.cos(a), 57.4 - lift], [(33.5 + x) / 2, 58.4 - lift * 0.62], [33.5, 59.4]], page, { v: 0.78 - 0.16 * Math.sin(a), g: 0.3, bv: 0.8 });
        for (let k = 1; k < 4; k++) line(33.5 + (x - 33.5) * 0.25, 48 + k * 2.6 - lift * 0.3, 33.5 + (x - 33.5) * 0.8, 47 + k * 2.6 - lift * 0.75, page.r[6], 1);
      });
    }
    const gc = hex("ffd23f");
    if (f < 26) { sparkle(6, 12, f % 12 < 6 ? 2.4 : 1.2, gc); sparkle(61, 11, f % 12 < 6 ? 1.2 : 2.4, gc); }
    if (f >= 42) sparkle(34, 3, 2.4, gc);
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
return popup_book_hi;
},
function(){
const biplane_hi = (() => {
  // 赤い複葉機　12fps・48コマ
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

  const red = M("4a0618 7a0f22 b31a2b e23333 ff6a4d ffb08a ffdcc0");
  const metal = M("2c3044 54596e 8e96ad ccd3e4 ffffff", TX.brush);
  const wood = M("3a1c0c 6b3e22 a8652f d89858", TX.wood);
  const skin = M("8a4a30 c88868 e8b48c ffd6b0 fff0dc");
  const leather = M("2a1408 4c2a14 6b3e22 a06838", TX.soft);
  const gold = M("7a4a08 c08a18 ffd34d fff2a8");
  const scarf = M("8c9cc8 b8c8ee dbe8ff ffffff");
  const cream = M("a89888 d8ccb8 fff4e0 ffffff");
  const tire = M("120a14 2a1e2c 4a3c50 6c5c74");
  const back = make(() => {
    layer(() => {
      poly([[17, 35], [14, 19], [21, 19], [29, 32]], red, { v: 0.6, bv: 1.4 });
      line(20, 20, 26.4, 31, red.r[6], 1);
    });
    layer(() => { ell(20, 24.4, 2.8, 2.8, cream); ell(20, 24.4, 1.3, 1.3, red); });
    for (const x of [33, 47]) seg(x, 21, x - 2, 49, 1, 1, wood);
    line(33, 24, 45, 48, metal.r[14], 1); line(47, 23, 31, 46, metal.r[11], 1);
    layer(() => {
      poly([[15, 35], [30, 30], [50, 29], [56.4, 31], [56.4, 45], [46, 47], [30, 44], [15, 38.4]], red, { v: 0.6, g: 0.55, bv: 2.4 });
      line(24, 35.8, 50, 35.8, gold.r[19], 2); line(25, 37.2, 50, 37.2, cream.r[21], 1);
      for (let x = 22; x < 34; x += 3.4) line(x, 32.6 + (33 - x) * 0.2, x - 0.4, 42 - (33 - x) * 0.3, red.r[6], 1);
      for (let x = 36; x < 53; x += 2.6) dot(x, 40.4, red.r[19], 1);
      line(17, 36.2, 30, 31.4, red.r[19], 1);
      line(32, 30.6, 44, 29.8, leather.r[6], 3);
    });
    layer(() => poly([[13, 35], [24, 34.6], [26, 36.6], [15, 39]], red, { v: 0.55, bv: 0.9 }));
  });
  const pilot = make(() => {
    layer(() => ell(38, 25, 4.8, 4.8, skin));
    layer(() => { ell(37.4, 22.6, 5.2, 3.8, leather); ell(34.4, 25.4, 1.9, 2.6, leather); line(33.6, 21, 40, 19.6, leather.r[18], 1); });
    layer(() => {
      rbox(38.4, 22.4, 5.4, 3.4, 1.5, gold);
      ell(41.4, 24, 1.8, 1.2, M("14508c 3aa0e8 8fe0ff ffffff"));
      dot(40.4, 23.2, hex("ffffff"), 2, 1);
    });
    line(34, 23.6, 38.4, 24, leather.r[3], 1);
    dot(42.4, 26.4, skin.r[7], 1); curve([[39.6, 27.8], [41, 28.6], [42.2, 28]], hex("8a1828"), 1);
    dot(39, 27, hex("f08878"), 2, 1);
    layer(() => rbox(32.8, 29, 10.6, 2.8, 1.2, red));
  });
  const front = make(() => {
    layer(() => {
      ell(53.6, 38, 6.4, 8.8, metal);
      for (let k = -5; k <= 5; k += 2.5) { line(52.5, 38 + k, 58.5, 38 + k * 0.9, metal.r[5], 1); line(52.5, 38.6 + k, 58, 38.6 + k * 0.9, metal.r[17], 1); }
      ell(54.6, 38, 3, 5, metal, 0, -0.14);
    });
    for (let k = -6; k <= 6; k += 3) dot(50.2, 38 + k, metal.r[20], 2);
    layer(() => {
      poly([[25, 14], [56, 14], [59.4, 17], [56, 21.4], [24, 21.4], [20.6, 18]], red, { v: 0.66, g: 0.45, bv: 2 });
      for (let x = 29; x < 56; x += 4.6) { line(x, 15, x - 1.2, 20.4, red.r[7], 1); line(x + 0.5, 15, x - 0.7, 20.4, red.r[17], 1); }
      line(22.4, 19.6, 56.4, 19.6, gold.r[17], 1);
    });
    layer(() => {
      poly([[29, 42], [53, 42], [55.4, 45], [50, 50.4], [25, 50.4], [22.6, 47]], red, { v: 0.62, g: 0.5, bv: 2 });
      for (let x = 31; x < 52; x += 4.6) { line(x, 43, x - 2.4, 49.4, red.r[7], 1); line(x + 0.5, 43, x - 1.9, 49.4, red.r[16], 1); }
      ell(37, 46.2, 3.4, 3.4, cream); ell(37, 46.2, 2.2, 2.2, M("123a78 2a70c8 6fd0ff")); ell(37, 46.2, 1.1, 1.1, red);
    });
    seg(46, 50, 49, 55, 1, 1, metal); seg(38, 50, 47, 55, 1, 1, metal);
    layer(() => {
      ell(48, 56, 4.9, 4.9, tire);
      ell(48, 56, 2.5, 2.5, metal);
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; line(48, 56, 48 + 2.2 * Math.cos(a), 56 + 2.2 * Math.sin(a), metal.r[6], 1); }
      ell(48, 56, 0.9, 0.9, gold);
    });
  });
  function scene(f, ph) {
    const dy = 2 * Math.sin(ph);
    for (let k = 0; k < 4; k++) {
      const t = ((f * 2 + k * 12) % 48) / 48;
      const x = 15 - t * 12, y = 37 + dy + Math.sin(k * 2 + t * 5);
      layer(() => { ell(x, y, 3.4 - t * 1.8, 3 - t * 1.6, scarf, 0, 0.16); ell(x + 2, y + 1, 2.4 - t * 1.4, 2 - t * 1.1, scarf, 0, 0.08); });
    }
    put(back, 0, dy);
    layer(() => {
      const pts = [];
      for (let i = 0; i <= 5; i++) pts.push([34.6 - i * 1.9, 29.4 + dy - i * 0.5 + Math.sin(ph * 4 - i * 0.9) * 0.45 * i]);
      path(pts, 1.9, scarf, 0.8);
    });
    put(pilot, 0, dy);
    put(front, 0, dy);
    const len = [13, 10, 4, 10][f % 4], cy = 38 + dy;
    layer(() => {
      path([[61, cy], [61.3, cy - len * 0.55], [60.8, cy - len]], 1.5, wood, 1.1);
      path([[61, cy], [60.7, cy + len * 0.55], [61.2, cy + len]], 1.5, wood, 1.1);
      if (len > 6) { line(60.4, cy - len + 1, 61.6, cy - len + 1, gold.r[18], 2); line(60.4, cy + len - 1, 61.6, cy + len - 1, gold.r[18], 2); }
      ell(61, cy, 2.7, 2.7, gold); ell(62, cy, 1.4, 1.4, metal);
    });
    if (f % 4 === 2) for (let k = 5; k < 14; k += 1.6) { glint(63, cy - k, metal.r[17], 1); glint(59, cy + k, metal.r[17], 1); }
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
return biplane_hi;
},
function(){
const trullo_house_hi = (() => {
  // 円錐屋根の白い石の家　12fps・48コマ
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

  const stoneR = M("2e2c40 4b4a5c 6d6c80 9493a6 bcbccb e8e9f2", TX.stone);
  const wall = M("7e7ca4 b4b2cc dcdbe8 f4f3fa ffffff", (x, y) => (vn(x * 0.3, y * 0.3) - 0.5) * 0.18);
  const blue = M("10245a 1c3f86 2f6cc4 62a6f0 b8dcff", TX.wood);
  const green = M("123c22 2c7a3c 57b548 a4e470");
  const gold = M("8a4408 c9822c ffc83a ffec80 fffce0");
  const glass = M("8a5008 e09418 ffd84a fff6b8");
  function cone(cx, top, base, half) {
    const H = base - top;
    poly([[cx - 2.2, top], [cx + 2.2, top], [cx + half * 0.55, (top + base) / 2 - 0.6], [cx + half + 1.4, base], [cx - half - 1.4, base], [cx - half * 0.55, (top + base) / 2 - 0.6]], (lx, ly, x, y) => {
      const yy = ly - top, row = Math.floor(yy / 2.7), k = yy - row * 2.7;
      const u = (lx - cx) / (half * (yy / H) + 3);
      const a = Math.asin(cl(u, -1, 1)) * 5.2 + (row & 1) * 0.5;
      const cell = a - Math.floor(a);
      let v = 0.66 - u * 0.3 - u * u * 0.2 + (h2(Math.floor(a) + 40, row) - 0.5) * 0.2;
      if (k > 2.15) v -= 0.3; else if (k < 0.6) v += 0.14;
      if (cell < 0.12) v -= 0.22; else if (cell < 0.28) v += 0.08;
      return tone(stoneR, v, x, y);
    }, { bv: 0 });
  }
  const house = make(() => {
    layer(() => {
      rect(33, 37, 27.4, 23.4, wall, { v: 0.66, g: 0.4, bv: 1.4 });
      line(33, 39.4, 60, 39.4, wall.r[5], 2);
    });
    layer(() => cone(46, 13, 38.4, 16));
    layer(() => {
      rect(6.8, 39, 29.4, 22.4, wall, { v: 0.76, g: 0.35, bv: 1.6 });
      line(7, 41.4, 36, 41.4, wall.r[7], 2);
    });
    layer(() => cone(21, 18, 40.4, 17));
    for (const [x, y] of [[46, 13], [21, 18]]) {
      layer(() => {
        rbox(x - 2.6, y - 1.4, 5.2, 3, 0.8, stoneR, { v: 0.72 });
        rbox(x - 1.5, y - 3.4, 3, 2.4, 0.6, stoneR, { v: 0.66 });
        ell(x, y - 5.8, 2.8, 2.8, gold);
        dot(x - 1.2, y - 7.2, hex("ffffff"), 2);
      });
    }
    layer(() => {
      ell(21.4, 49.4, 7.6, 6.4, stoneR, 0, 0.06); rect(13.8, 49.4, 15.2, 12, stoneR, { v: 0.68, bv: 0.8 });
      for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8; line(21.4 + 6.2 * Math.cos(a), 49.4 + 5.2 * Math.sin(a), 21.4 + 7.8 * Math.cos(a), 49.4 + 6.6 * Math.sin(a), stoneR.r[6], 1); }
      ell(21.4, 49.6, 6, 5.2, blue); rect(15.4, 49.6, 12, 11.8, blue, { v: 0.55, g: 0.4, bv: 1 });
      for (const x of [18.4, 24.4]) line(x, 46.4, x, 61, blue.r[5], 1);
      line(21.4, 45, 21.4, 61, blue.r[2], 2);
      for (const y of [50, 57]) line(15.6, y, 27.2, y, blue.r[4], 1);
      ell(23.4, 53.4, 0.9, 0.9, gold); ell(19.4, 53.4, 0.9, 0.9, gold);
    });
    layer(() => {
      rbox(42.4, 44.2, 10.4, 9.4, 1, stoneR, { v: 0.74 });
      rect(43.6, 45.4, 8, 7, glass, { v: 0.6, g: 0.7, bv: 0.7 });
      line(47.6, 45.4, 47.6, 52.4, hex("5d4632"), 2); line(43.6, 48.8, 51.6, 48.8, hex("5d4632"), 2);
      dot(44.4, 46.2, hex("ffffff"), 3, 1); dot(44.4, 46.2, hex("ffffff"), 1, 3);
      for (const x of [39.8, 53.2]) {
        rect(x, 44.6, 2.6, 8.6, blue, { v: 0.6, bv: 0.6 });
        for (let y = 46; y < 53; y += 1.5) line(x + 0.3, y, x + 2.3, y, blue.r[5], 1);
      }
      rect(41.6, 53, 12, 2.4, blue, { v: 0.4 });
      for (let x = 43; x < 53; x += 2) { ell(x, 52.8, 1.1, 1, green); dot(x - 0.2, 52, hex(x % 4 < 2 ? "ff8fb0" : "e23c6a"), 2); }
    });
    for (const [x, y] of [[9.4, 44], [30, 52.6], [56, 42], [36.6, 56], [10, 56], [55.4, 49]]) {
      rbox(x, y, 3.8, 2, 0.7, wall, { v: 0.5 }); line(x, y + 2.2, x + 3.6, y + 2.2, wall.r[4], 1);
    }
    layer(() => {
      rect(3.6, 61, 60, 3.6, stoneR, { v: 0.6, g: 0.4, bv: 1 });
      for (let x = 8; x < 62; x += 6.4) { line(x, 61, x - 0.6, 64.4, stoneR.r[3], 1); line(x + 0.5, 61, x - 0.1, 64.4, stoneR.r[17], 1); }
    });
  });
  const COL = { m: M("7a1038 e23c6a ff7a9a ffc4d0"), y: M("a06008 f0b01c ffd84a fff6b8"), n: M("a03064 f06c98 ff8fb0 ffd4e0") };
  const flowers = [[5, 55, "m"], [11.4, 57.4, "y"], [33, 56, "n"], [53, 57, "m"], [60, 55, "n"], [45, 58, "y"]];
  const heads = flowers.map(([, , c]) => centered(() => {
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - Math.PI / 2; ell(1.6 * Math.cos(a), 1.6 * Math.sin(a), 1.5, 1.5, COL[c]); }
    ell(0, 0, 1.1, 1.1, c === "y" ? M("8a3a1c c9602c ff9a50") : gold);
  }));
  function scene(f, ph) {
    put(house);
    flowers.forEach(([x, y], i) => {
      const s = 1.3 * Math.sin(ph * 2 + i * 1.3);
      layer(() => {
        ell(x, 61, 4.2, 2.6, green); ell(x - 2.6, 61.6, 2.4, 1.6, green, 0.4); ell(x + 2.8, 61.4, 2.2, 1.5, green, -0.4);
        path([[x, 61], [x + s * 0.4, (y + 61) / 2], [x + s, y + 1]], 0.6, green);
      });
      put(heads[i], x + s, y);
    });
    for (const [x, y, off] of [[46, 7.2, 12], [21, 12.2, 0]]) {
      const k = (f + off) % 24;
      if (k < 12) sparkle(x, y, k < 3 || k > 8 ? 3.4 : 4.8, gold.r[17], gold.r[23]);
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
return trullo_house_hi;
},
function(){
const soft_rime_tree_hi = (() => {
  // 樹氷の木　12fps・48コマ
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

  const ice = M("405890 5f79ae 8aa8d6 b6d3f0 dcefff f4fbff ffffff", (x, y) => (vn((x + y * 0.3) * 0.11, (y - x * 0.2) * 0.55) - 0.5) * 0.3 + (h2(x, y) > 0.955 ? 0.2 : 0));
  const pine = M("06241e 0e3c30 14503f 24795a 4cac7c", TX.fur);
  const bark = M("2a160e 5a3a2a 8c5e40 b8865c", TX.wood);
  const hole = M("24305c 3c5088 5f79ae");
  function blob(x, y, rx, ry, a) {
    layer(() => {
      ell(x, y, rx, ry, ice, a, 0.1);
      const n = Math.round(rx * 1.1);
      for (let i = 0; i < n; i++) {
        const u = i / n * 1.9 - 0.75, px = x + Math.cos(a + u) * rx * 0.86, py = y + Math.sin(a + u) * ry * 0.86;
        const l = 1.6 + h2(i, (x * 7) | 0) * 2.2;
        seg(px, py, px + l, py + l * 0.3, 1, 0.2, ice, 0.06);
      }
      for (let i = 0; i < rx; i++) {
        const px = x + (h2(i, y | 0) - 0.6) * rx * 1.3, py = y + (h2(i + 9, x | 0) - 0.55) * ry * 1.1;
        ell(px, py, 1.7, 1.3, ice, 0, 0.08);
      }
    });
  }
  const trunkS = make(() => {
    seg(27.5, 50, 27.5, 61, 3.8, 3.8, bark);
    for (const [x, y, w] of [[27, 51, 16], [28, 42, 13]]) {
      layer(() => {
        poly([[x - w, y + 5], [x, y - 8], [x + w, y + 5]], pine, { v: 0.55, bv: 1.6 });
        for (let k = -w + 2; k < w; k += 3) poly([[x + k - 2, y + 4], [x + k, y + 8], [x + k + 2, y + 4]], pine, { v: 0.45, bv: 0.6 });
      });
    }
  });
  const g1 = make(() => { blob(22, 52, 14, 7, -0.15); blob(36, 51, 12, 6, 0.2); });
  const g2 = make(() => blob(47, 50, 8, 4, 0.35));
  const g3 = make(() => blob(29, 43, 14, 8, 0.1));
  const g4 = make(() => { blob(45, 40, 11, 4.5, 0.28); blob(55, 43, 6, 3.5, 0.55); });
  const g5 = make(() => blob(20, 40, 8, 7, -0.3));
  const g6 = make(() => {
    blob(29, 32, 12, 8, 0.2); blob(46, 28, 10, 4.5, 0.2); blob(56, 31, 5, 3.2, 0.6); blob(29, 21, 10, 9, 0.1);
    blob(40, 17, 10, 5.5, 0.15); blob(50, 19, 6, 3.5, 0.5); blob(31, 11, 7, 6, -0.2); blob(39, 9, 6, 4, 0.35);
    for (const [x, a] of [[32.4, 0.2], [40.4, -0.2]]) {
      ell(x, 22, 2, 2.8, hole, a, -0.2); ell(x + 0.3, 22.6, 1.1, 1.6, M("10102a 251728"), a);
      dot(x - 0.4, 21.2, hex("dcefff"), 2, 1);
      line(x - 2.4, 18.8 + (a > 0 ? -0.4 : 0.6), x + 2.4, 18.8 + (a > 0 ? 0.8 : -0.6), ice.r[5], 2);
    }
    curve([[33, 27.4], [35, 26.4], [36.6, 28], [39, 26.2], [41, 26.6]], hole.r[10], 2);
  });
  const tufts = make(() => {
    for (const [x, y] of [[15.5, 56.5], [21.5, 48.5], [38.5, 57.5], [44.5, 47.5], [22.5, 34.5], [35.5, 39.5]]) {
      layer(() => {
        for (let k = -2; k <= 2; k++) seg(x, y - 2.6, x + k * 1.5, y + 1 - Math.abs(k) * 0.3, 0.8, 0.45, pine);
        ell(x, y - 2.6, 1.6, 1, ice, 0, 0.1);
      });
    }
  });
  const snow = make(() => {
    layer(() => { ell(30, 62, 27.5, 4.2, ice, 0, 0.08); ell(44, 60, 12, 3.2, ice, 0, 0.14); ell(17, 60.6, 9, 2.6, ice, 0, 0.12); });
    for (let i = 0; i < 28; i++) dot(8 + h2(i, 5) * 46, 60 + h2(i, 8) * 5, hex(i % 3 ? "ffffff" : "8aa8d6"), 1);
  });
  function scene(f, ph) {
    const c1 = hex("b6d3f0"), c2 = hex("8aa8d6"), white = hex("ffffff");
    for (let k = 0; k < 12; k++) {
      const x = 3 + (k * 17 + f * 62 / 48 * (k % 2 + 1)) % 62, y = 6 + (k * 23) % 50 + 2 * Math.sin(ph * 2 + k);
      glint(x, y, c1, 2); glint(x - 1.2, y - 0.2, c2, 1); if (k % 3 === 0) glint(x - 2.2, y - 0.4, c2, 1);
    }
    const sw = 0.9 * Math.sin(ph);
    put(trunkS);
    put(g1); put(g2, sw); put(g3); put(g4, sw); put(g5); put(g6, sw);
    put(tufts);
    for (const [x, y, l] of [[52, 53, 4], [59, 45, 3], [58, 33, 4], [52, 22, 3], [44, 8, 3]]) {
      layer(() => seg(x + sw, y, x + l + sw + 1, y + 1.4, 0.9, 0.25, ice, 0.1));
    }
    put(snow);
    [[24, 17], [44, 39], [18, 50], [47, 27], [35, 7], [33, 46]].forEach(([x, y], i) => {
      const k = (f + i * 8) % 24;
      if (k < 8) sparkle(x, y, k < 2 || k > 5 ? 1.4 : 2.8, c1, white);
    });
    for (let k = 0; k < 10; k++) {
      const x = 3 + (k * 29 + 10 + f * 62 / 48) % 62, y = 4 + (k * 13) % 56;
      glint(x, y, white, 2); glint(x - 1.2, y, hex("dcefff"), 1); glint(x - 2, y, c1, 1);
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
return soft_rime_tree_hi;
},
function(){
const momo_dumpling_hi = (() => {
  // ヒマラヤ蒸し餃子モモ　12fps・48コマ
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

  const bamboo = M("3c240c 6b4318 97662a c4923f e4bd68 f8dd96 fff0c0", TX.wood);
  const dough = M("8a6450 b08a6c c9a47e e8cfa8 f7e9cc fff8e8 ffffff", TX.soft);
  const bowl = M("4c5878 7c8aac b8c6e0 dce6f5 ffffff");
  const sauce = M("3c0610 7d1320 c4262a f4553a ff9a70", (x, y) => (h2(x >> 1, y >> 1) > 0.86 ? 0.18 : 0));
  const basket = make(() => {
    layer(() => {
      scan(3, 36, 65, 64, (lx, ly, x, y) => {
        const u = (lx - 34) / 30.5;
        if (Math.abs(u) > 1) return 0;
        const yy = ly - 13.4 * Math.sqrt(1 - u * u);
        if (yy > 50.2 || ly < 40) return 0;
        let v = 0.74 - u * 0.22 - u * u * 0.34;
        if (yy > 44.2 && yy < 46) v -= 0.36;
        else if (yy > 46 && yy < 46.8) v += 0.14;
        else if (yy > 49.2) v -= 0.18;
        return tone(bamboo, v, x, y);
      });
      for (const x of [8, 20, 34, 48, 60]) {
        const y = 40 + 13.4 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 30.5) ** 2)) + 4.6;
        rbox(x - 1.2, y - 2.4, 2.6, 4.6, 0.8, M("2c1c08 4c3410 7a5820 a88438"), { v: 0.6 });
      }
    });
    layer(() => {
      ell(34, 40, 30.4, 14.2, (lx, ly, x, y) => tone(bamboo, 0.86 - (lx - 4) / 130 - (ly - 26) / 120, x, y));
      ell(34, 40, 27, 11.6, bamboo.r[5]);
      ell(34, 40.6, 26, 10.8, (lx, ly, x, y) => {
        const a = (lx + ly * 0.9) % 4.2, b = (lx - ly * 0.9 + 80) % 4.2;
        return tone(bamboo, a < 1 ? 0.56 : b < 1 ? 0.46 : 0.27, x, y);
      });
    });
  });
  const momo = centered(() => {
    layer(() => {
      ell(0, 1.4, 8.2, 6.2, dough, 0, 0.1);
      poly([[-5.4, -2], [-1.4, -8], [1.4, -8], [5.4, -2]], dough, { v: 0.78, g: 0.3, bv: 0 });
      for (const [ex, ey] of [[-6.4, 1.6], [-3.6, 3], [-0.4, 3.4], [3, 2.8], [5.8, 1]]) {
        const pts = [[0, -7], [ex * 0.3, -4.6], [ex * 0.72, -1.6], [ex, ey]];
        curve(pts, dough.r[8], 1);
        curve(pts.map(p => [p[0] - 0.5, p[1]]), dough.r[23], 1);
      }
      ell(0, -7.6, 2, 1.4, dough, 0, 0.06);
      dot(-0.4, -8, dough.r[5], 2); line(-1.6, -7.4, 1.6, -7.4, dough.r[9], 1);
    });
  });
  const dish = make(() => {
    layer(() => {
      ell(34, 41, 9.6, 6, bowl);
      ell(34, 40, 8, 4.4, bowl.r[6]);
      ell(34, 40.3, 7.2, 3.6, sauce);
      ell(31.4, 39, 2.2, 0.9, M("f4553a ffd0b0"));
      for (const [x, y, c] of [[36, 40, "ffb04a"], [33, 42, "3f9a46"], [37.6, 39, "3f9a46"], [31, 40.6, "ffb04a"], [35, 38.4, "fff8e8"], [30, 41.4, "3f9a46"]]) dot(x, y, hex(c), 2, 1);
      line(26.4, 43.4, 30, 45.6, bowl.r[10], 1); line(38, 45.6, 41.6, 43.4, bowl.r[10], 1);
    });
  });
  function scene(f, ph) {
    put(basket);
    put(momo, 25, 33); put(momo, 43, 33); put(momo, 14, 39); put(momo, 54, 39);
    put(dish);
    put(momo, 21, 47); put(momo, 47, 47); put(momo, 34, 50);
    const c1 = hex("ffffff"), c2 = hex("dce6f5"), c3 = hex("b8c6e0");
    [[16, 0], [34, 16], [52, 32], [26, 40], [44, 8]].forEach(([x, o], i) => {
      const t = ((f + o) % 48) / 48;
      const yy = 28 - t * 23, r = t < 0.15 ? 1 : t > 0.75 ? 1 : 2;
      for (let k = 0; k < 8; k += 0.5) {
        const xx = x + 2.2 * Math.sin(k * 0.8 + ph * 2 + i);
        if (yy + k > 3) {
          glint(xx, yy + k, c1, 2);
          if (r > 1) { glint(xx + 1, yy + k, c2, 1); if (k > 1 && k < 6) glint(xx - 0.6, yy + k, c3, 1); }
        }
      }
    });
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
return momo_dumpling_hi;
},
function(){
const seiryu_hi = (() => {
  // 青龍の神獣　12fps・48コマ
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

  const scaleB = M("062830 0c4250 11727a 1ba896 4fd9ae b6f8d2 e8fff2");
  const belly = M("8a5c28 b88840 d6a75c f2d79a fff2cc");
  const gold = M("6c3c06 c77b16 ffb828 ffd23f fff2a8 fffde8");
  const maneM = M("123c8c 1c5cc0 2a86e0 66d4ff c8f0ff", TX.fur);
  const cloudM = M("7090d0 9cb8ec d3e6ff f2f8ff ffffff", TX.soft);
  const orbM = M("143c90 2a86e0 66d4ff d3f4ff ffffff", (x, y) => (vn(x * 0.25, y * 0.25) - 0.5) * 0.25);
  const red = hex("e83a48"), white = hex("ffffff"), inkc = hex("251728");
  const cloud = centered(() => {
    layer(() => {
      ell(0, 0, 8.4, 4.2, cloudM, 0, 0.1); ell(-6, 2, 5.2, 3.2, cloudM, 0, 0.08); ell(7, 2, 5.2, 3.2, cloudM, 0, 0.08); ell(1, -3, 5.2, 3.8, cloudM, 0, 0.14);
      for (const [x, y] of [[-6, 2], [4, 1.6]]) curve([[x + 1.6, y], [x + 0.4, y - 1.4], [x - 1.4, y - 0.6], [x - 0.8, y + 0.8]], cloudM.r[8], 1);
    });
  });
  const head = make(() => {
    const hx = 45, hy = 32;
    layer(() => {
      seg(hx - 1, hy - 5, hx - 9, hy - 12, 1.9, 0.7, gold);
      seg(hx - 6, hy - 10, hx - 6, hy - 14.4, 1.1, 0.6, gold);
      seg(hx + 3, hy - 5, hx - 2, hy - 14, 1.9, 0.7, gold);
      seg(hx, hy - 10.4, hx + 2.4, hy - 13, 1, 0.5, gold);
      for (let k = 0; k < 4; k++) line(hx - 2.4 - k * 1.7, hy - 7.4 - k * 1.3, hx - 3.6 - k * 1.7, hy - 6.2 - k * 1.3, gold.r[5], 1);
    });
    layer(() => {
      poly([[hx - 1, hy - 5.4], [hx - 11.4, hy - 6.4], [hx - 6, hy - 2.4], [hx - 11.6, hy + 2], [hx - 5.4, hy + 3], [hx - 8.6, hy + 8.4], [hx + 2, hy + 5]], maneM, { v: 0.66, g: 0.5, bv: 1.2 });
      for (const [x, y] of [[-9, -5], [-9.4, 1.8], [-7, 7]]) curve([[hx + x, hy + y], [hx + x * 0.5, hy + y * 0.5], [hx, hy]], maneM.r[20], 1);
    });
    layer(() => {
      seg(hx + 2, hy + 5, hx + 9.4, hy + 6.2, 2, 1.3, belly);
      ell(hx + 1, hy, 6.8, 6.2, scaleB);
      ell(hx + 8.2, hy + 1, 5.2, 3.6, scaleB, 0, 0.04);
      ell(hx + 11.4, hy - 0.4, 2.4, 2, scaleB, 0, 0.08);
      dot(hx + 11.4, hy - 1.6, scaleB.r[1], 2); dot(hx + 11.4, hy - 2.4, scaleB.r[21], 2, 1);
      line(hx + 3.6, hy + 4.2, hx + 11.6, hy + 4, red, 2);
      for (const x of [6, 8, 10.4]) poly([[hx + x - 0.7, hy + 4], [hx + x, hy + 5.6], [hx + x + 0.7, hy + 4]], white, { bv: 0 });
      ell(hx + 2.8, hy - 1.6, 2.4, 2, gold, 0, 0.1);
      rect(hx + 2.6, hy - 3.2, 1.2, 3.4, inkc, { bv: 0 }); dot(hx + 2, hy - 2.6, white, 2);
      curve([[hx - 0.4, hy - 3.4], [hx + 2.6, hy - 4.6], [hx + 6, hy - 2.8]], scaleB.r[1], 2);
      curve([[hx - 0.4, hy - 4.6], [hx + 2.6, hy - 5.6], [hx + 5.4, hy - 4.4]], gold.r[17], 1);
      for (const [x, y] of [[-3, -1], [-2.4, 2], [-4, 0.6], [0, 3], [-0.6, -5]]) curve([[hx + x, hy + y], [hx + x + 0.9, hy + y + 0.8], [hx + x + 1.8, hy + y]], scaleB.r[5], 1);
    });
  });
  const orb = centered(() => {
    layer(() => {
      ell(0, 0, 6.2, 6.2, orbM, 0, 0.08);
      dot(-3.4, -3, white, 4, 2); dot(-3.4, -3, white, 2, 4);
      curve([[-2, 3.4], [1, 4], [3.6, 2]], orbM.r[20], 1);
      curve([[-1, -1], [1, -1.6], [2, 0], [0.6, 1.4], [-0.8, 0.6]], orbM.r[18], 1);
    });
  });
  function scene(f, ph) {
    const d = 1.5 * Math.sin(ph);
    put(cloud, 14 + d, 16); put(cloud, 50 - d, 56);
    const pt = u => [9 + 36 * u + 7 * Math.sin(u * TAU), 46 - 14 * u + 10 * Math.sin(u * TAU * 1.25 - ph) * (1 - u * 0.45)];
    const n = 26, pts = [];
    for (let i = 0; i <= n; i++) pts.push(pt(i / n));
    const t0 = pts[0];
    layer(() => {
      poly([[t0[0] + 2, t0[1] - 2], [t0[0] - 5, t0[1] - 9], [t0[0] - 2, t0[1] - 3], [t0[0] - 6.4, t0[1] - 1], [t0[0] - 1, t0[1] + 1], [t0[0] - 4, t0[1] + 7.4], [t0[0] + 3, t0[1] + 2]], gold, { v: 0.62, g: 0.5, bv: 1 });
      line(t0[0] + 1, t0[1], t0[0] - 4.4, t0[1] - 7.4, gold.r[21], 1); line(t0[0] + 1, t0[1], t0[0] - 3.4, t0[1] + 5.6, gold.r[8], 1);
    });
    const leg = (i, front) => {
      const [x, y] = pts[i];
      layer(() => {
        seg(x, y + 2, x + 3.4, y + 8, 2.8, 2, scaleB, front ? 0 : -0.14);
        seg(x + 3.4, y + 8, x + 3, y + 10.6, 1.8, 1.5, scaleB, front ? 0 : -0.14);
        for (let k = -1; k <= 1; k++) seg(x + 3, y + 10.4, x + 3 + k * 2.2, y + 12.6, 0.9, 0.35, gold);
      });
    };
    leg(7, false); leg(19, false);
    layer(() => {
      for (let i = 1; i < n; i += 2) { const [x, y] = pts[i]; poly([[x - 2.2, y - 2], [x - 1.2, y - 8], [x + 2.6, y - 3]], gold, { v: 0.6, g: 0.5, bv: 0.7 }); }
      for (let i = 1; i <= n; i++) {
        const r = 1.5 + Math.min(1, i / 9) * 3.8, rp = 1.5 + Math.min(1, (i - 1) / 9) * 3.8;
        seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], rp, r, (lx, ly, x, y, v, t, s) => {
          const q = -s;
          const down = ly - (pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t);
          if (down > r * 0.42) { const k = ((i - 1 + t) * 2.2) % 1; return tone(belly, v + 0.16 - (k < 0.28 ? 0.22 : 0), x, y); }
          const u = (i - 1 + t) * 1.55, w = (down + 6) / 1.7 + (Math.floor(u) % 2) * 0.5;
          const fu = u - Math.floor(u), fw = w - Math.floor(w);
          const edge = fu < 0.28 + Math.abs(fw - 0.5) * 0.5;
          return tone(scaleB, v + (edge ? -0.17 : fu > 0.72 ? 0.13 : 0) + q * 0.02, x, y);
        });
      }
    });
    leg(8, true); leg(20, true);
    const hx = pts[n][0], hy = Math.max(17, Math.min(46, pts[n][1]));
    put(head, hx - 45, hy - 32);
    for (let j = 0; j < 2; j++) {
      const line1 = [];
      for (let k = 0; k < 13; k++) {
        const w = Math.sin(k * 0.55 - ph * 2) * 1.6 * Math.min(1, k / 4);
        line1.push(j ? [hx + 10 + Math.sin(k * 0.4) * 3 - k * 0.6, hy - 2 - k * 0.9 + w * 0.5] : [hx + 10 - k * 0.9, hy + 3 + k * 0.85 + w * 0.6]);
      }
      curve(line1.slice(0, 7), gold.r[18], 2); curve(line1.slice(6), gold.r[21], 1);
    }
    const ox = 56 + Math.sin(ph * 2), oy = Math.max(9, hy - 16 + 2 * Math.cos(ph * 2));
    layer(() => {
      for (let k = 0; k < 3; k++) {
        const a = -2.45 + k * 0.75, l = 10 + 2 * Math.sin(ph * 4 + k * 2);
        poly([[ox + 5 * Math.cos(a - 0.62), oy + 5 * Math.sin(a - 0.62)], [ox + l * 0.72 * Math.cos(a - 0.22), oy + l * 0.72 * Math.sin(a - 0.22)], [ox + l * Math.cos(a + 0.08), oy + l * Math.sin(a + 0.08)], [ox + 5 * Math.cos(a + 0.62), oy + 5 * Math.sin(a + 0.62)]], gold, { v: k === 1 ? 0.78 : 0.45, bv: 0.8 });
      }
    });
    put(orb, ox, oy);
    for (let k = 0; k < 4; k++) {
      const a = ph * 2 + k * TAU / 4;
      sparkle(ox + 8 * Math.cos(a), oy + 8 * Math.sin(a), k % 2 ? 1.4 : 0.8, hex("66d4ff"));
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
return seiryu_hi;
},
function(){
const glass_slippers_hi = (() => {
  // ガラスの靴　12fps・48コマ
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

  const glassA = M("1c4c7c 2f6f9e 54a6d0 8ad3ee c4eefc ffffff", (x, y) => (Math.sin((x + y * 0.55) * 0.32) > 0.82 ? 0.18 : Math.sin((x * 0.6 - y) * 0.27) > 0.88 ? -0.14 : 0));
  const glassB = M("2f6f9e 54a6d0 8ad3ee c4eefc eefcff ffffff", (x, y) => (Math.sin((x + y * 0.55) * 0.32) > 0.82 ? 0.18 : Math.sin((x * 0.6 - y) * 0.27) > 0.88 ? -0.14 : 0));
  const gold = M("5a380a 8a5a10 c88c1c e9ac2c ffe27a fffbe0", TX.brush);
  const velvet = M("2a0412 4e0820 870f2e bc1a3c e63a55 ff8090", TX.grain);
  const white = hex("ffffff"), edgeD = hex("2f6f9e"), rim = hex("54a6d0");
  function shoe(ox, oy, m) {
    return make(() => {
      layer(() => {
        poly([[ox + 2, oy + 12], [ox + 8.4, oy + 14], [ox + 5.4, oy + 19], [ox + 4.6, oy + 27.4], [ox + 2, oy + 27.4], [ox + 2.4, oy + 18]], m, { v: 0.52, g: 0.3, bv: 1.6 });
        line(ox + 3.2, oy + 16, ox + 3, oy + 26, white, 2);
        poly([[ox + 1, oy], [ox + 5, oy - 1.2], [ox + 10, oy + 6.6], [ox + 18, oy + 12.8], [ox + 25, oy + 14], [ox + 33, oy + 17.6], [ox + 38.4, oy + 23],
          [ox + 37.4, oy + 27], [ox + 25, oy + 27.2], [ox + 17, oy + 23], [ox + 11, oy + 17.2], [ox + 3, oy + 15], [ox, oy + 9]], m, { v: 0.62, g: 0.55, bv: 3 });
        poly([[ox + 4.6, oy + 1.6], [ox + 10, oy + 9], [ox + 18, oy + 14.6], [ox + 24.4, oy + 16], [ox + 20, oy + 18.4], [ox + 12, oy + 15.2], [ox + 4, oy + 9]], m, { v: 0.42, g: -0.4, bv: 0 });
        // カット面
        curve([[ox + 4, oy + 9], [ox + 14, oy + 18], [ox + 22, oy + 25]], rim, 1);
        curve([[ox + 14, oy + 18], [ox + 27, oy + 19], [ox + 37, oy + 25]], rim, 1);
        curve([[ox + 27, oy + 19], [ox + 31, oy + 26.4]], m.r[20], 1);
        curve([[ox + 1.4, oy + 1], [ox + 1.2, oy + 9], [ox + 3.6, oy + 13]], white, 2);
        curve([[ox + 5, oy - 0.2], [ox + 10, oy + 8], [ox + 18, oy + 14], [ox + 25, oy + 15.2]], white, 2);
        curve([[ox + 4.6, oy + 3], [ox + 10, oy + 10.2], [ox + 18, oy + 15.8], [ox + 23, oy + 16.8]], rim, 1);
        curve([[ox + 4, oy + 14.6], [ox + 12, oy + 17.4], [ox + 18, oy + 23], [ox + 26, oy + 26.2], [ox + 37, oy + 26]], edgeD, 1);
        curve([[ox + 28, oy + 19], [ox + 33, oy + 21], [ox + 35.6, oy + 23.6]], white, 2);
      });
      layer(() => {
        const bx = ox + 28.6, by = oy + 15.6;
        poly([[bx, by], [bx - 4.4, by - 2.8], [bx - 4, by + 2.4]], glassB, { v: 0.8, bv: 1 });
        poly([[bx, by], [bx + 4.4, by - 1.8], [bx + 4, by + 3]], glassB, { v: 0.68, bv: 1 });
        ell(bx, by, 1.6, 1.6, glassB, 0, 0.14);
        dot(bx - 0.6, by - 0.8, white, 2);
      });
    });
  }
  const shoeB = shoe(21, 15, glassA);
  const shoeF = shoe(10, 25, glassB);
  const stand = make(() => {
    layer(() => {
      rbox(12, 55.6, 44, 6.6, 1.4, gold, { v: 0.55 });
      rbox(7.6, 61, 52.8, 4.2, 1.4, gold, { v: 0.6 });
      for (let x = 16; x < 54; x += 5.2) { ell(x, 58.8, 1.4, 1.8, gold, 0, 0.14); dot(x + 1.8, 58.6, gold.r[5], 2); }
    });
    layer(() => {
      ell(34, 53, 30.4, 7.2, velvet);
      curve([[6, 53.6], [20, 55.4], [34, 56], [48, 55.4], [62, 53.6]], gold.r[17], 2);
      curve([[9, 55.6], [22, 57.2], [34, 57.8], [46, 57.2], [59, 55.6]], gold.r[8], 1);
      for (let x = 13; x < 58; x += 7) { ell(x + 0.6, 55.2 - ((x - 34) / 30) ** 2 * 1.2, 1, 1, gold); }
      // しわと座面の沈み
      curve([[16, 49.6], [24, 51.4], [34, 52]], velvet.r[5], 1); curve([[38, 52], [47, 50.6], [54, 48.8]], velvet.r[5], 1);
    });
  });
  const tassel = centered(() => {
    layer(() => {
      ell(0, 0, 1.9, 1.9, gold);
      poly([[-1, 1], [1, 1], [2.4, 8], [-2.4, 8]], gold, { v: 0.55, bv: 0.6 });
      for (const x of [-1.2, 0, 1.2]) line(x * 0.5, 2.4, x * 1.4, 7.6, gold.r[7], 1);
      line(-1.4, 2, 1.4, 2, gold.r[4], 1);
    });
  });
  function scene(f, ph) {
    put(stand);
    for (const x of [4.4, 63.4]) put(tassel, x + 0.6 * Math.sin(ph * 2 + x), 54);
    const pos = o => ((f + o) % 48) / 48 * 100 - 6;
    put(shoeB); shine(shoeB, pos(0), 3.2); shine(shoeB, pos(0) - 7, 1.2);
    put(shoeF); shine(shoeF, pos(6), 3.2); shine(shoeF, pos(6) - 7, 1.2);
    [[10, 11], [54, 16], [44, 7], [7, 34], [59, 40], [28, 6]].forEach(([x, y], i) => {
      const k = (f + i * 8) % 24;
      if (k < 12) sparkle(x, y, [0.6, 1.2, 2, 3, 3.4, 2.6, 2, 1.4, 1, 0.6, 0.4, 0.4][k], hex(i % 2 ? "8ad3ee" : "ffe27a"), white);
    });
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
return glass_slippers_hi;
},
function(){
const coconut_crab_hi = (() => {
  // ヤシガニ　12fps・48コマ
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

  const shell = M("160c3a 2a1c5c 453394 5f55c4 7f86e8 b4c4ff e4ecff", (x, y) => (vn(x * 0.3, y * 0.3) - 0.5) * 0.22 + (h2(x >> 1, y >> 1) > 0.9 ? 0.14 : 0));
  const tip = M("5c2410 c25a32 f09050 ffc890");
  const coco = M("220e04 4a240e 7a421a a8682a d29a52 f0cc8c", (x, y) => (vn(x * 0.8 + y * 0.35, y * 0.16 - x * 0.05) - 0.5) * 0.55);
  const eyeM = M("0c0614 251728 4a3458 8a74a0");
  const white = hex("ffffff");
  const carapace = make(() => {
    layer(() => {
      ell(34, 29, 18.4, 15.2, shell);
      ell(34, 24, 12, 8, shell, 0, 0.03);
      curve([[34, 16], [33.4, 21], [34, 26]], shell.r[5], 2);
      curve([[21, 27], [26, 31.4], [34, 30], [42, 31.4], [47, 27]], shell.r[6], 1);
      curve([[21, 28], [26, 32.4], [34, 31], [42, 32.4], [47, 28]], shell.r[18], 1);
      for (const [x, y] of [[24, 22], [28, 18], [41, 21], [46, 27], [22, 29], [39, 17], [26, 25], [43, 25], [31, 20], [37, 23]]) {
        ell(x, y, 1.2, 1, shell, 0, 0.18); dot(x + 0.6, y + 0.8, shell.r[3], 2, 1);
      }
      for (let k = -2; k <= 2; k++) poly([[34 + k * 3.4 - 1.2, 15.4 + Math.abs(k)], [34 + k * 3.4, 12.6 + Math.abs(k) * 1.2], [34 + k * 3.4 + 1.2, 15.4 + Math.abs(k)]], shell, { v: 0.7, bv: 0 });
    });
  });
  const nut = make(() => {
    layer(() => {
      ell(34, 45, 12.3, 12.2, coco);
      for (let i = 0; i < 80; i++) {
        const a = h2(i, 1) * TAU, r = Math.sqrt(h2(i, 2)) * 11;
        const x = 34 + Math.cos(a) * r, y = 45 + Math.sin(a) * r;
        line(x, y, x + 0.8, y + 1.8, coco.r[i % 3 ? 5 : 19], 1);
      }
      for (const [x, y] of [[31, 41.4], [37, 41.4], [34, 45.6]]) { ell(x, y, 1.5, 1.3, coco.r[3]); dot(x - 0.6, y - 0.4, coco.r[0], 2); dot(x - 0.4, y + 1, coco.r[20], 2, 1); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; line(34 + 12 * Math.cos(a), 45 + 12 * Math.sin(a), 34 + 13 * Math.cos(a + 0.12), 45 + 13 * Math.sin(a + 0.12), coco.r[12], 1); }
    });
  });
  const eyes = make(() => {
    for (const s of [-1, 1]) {
      layer(() => {
        seg(34 + s * 6, 24, 34 + s * 7, 20, 2.1, 2.1, shell, 0.06);
        ell(34 + s * 7, 19, 3.2, 3.3, eyeM);
        dot(34 + s * 7 - 1.6, 17.2, white, 3); dot(34 + s * 7 + 0.8, 20.2, hex("8a74a0"), 2, 1);
      });
    }
  });
  function scene(f, ph) {
    const bob = Math.sin(ph * 2) * 0.8;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const lift = Math.sin(ph * 2 + i * 2 + s) * 1.2;
        const x0 = 34 + s * 14, y0 = 32 + i * 5, x1 = 34 + s * (26 + (i === 1 ? 3 : 0)), y1 = 28 + i * 10 + lift;
        layer(() => {
          seg(x0, y0, x1, y1, 3.1, 2.3, shell);
          seg(x1, y1, x1 + s * 2, y1 + 6, 2.3, 1.5, shell, -0.04);
          seg(x1 + s * 2, y1 + 6, x1 + s * 1.6, y1 + 10, 1.3, 0.4, tip);
          ell(x1, y1, 2.2, 2, shell, 0, 0.1);
          for (let k = 1; k < 4; k++) { const x = x0 + (x1 - x0) * k / 4, y = y0 + (y1 - y0) * k / 4; line(x, y - 2.4, x + s * 0.6, y - 4, shell.r[13], 1); }
        });
      }
    }
    put(carapace, 0, bob);
    for (const s of [-1, 1]) {
      const w = Math.sin(ph * 3 + s) * 3;
      const a = [[34 + s * 5, 20 + bob], [34 + s * 10, 10 + bob], [34 + s * 14 + w * 0.5, 6.4 + Math.abs(w) * 0.5], [34 + s * 17 + w, 5 + Math.abs(w)]];
      layer(() => {
        path(a, 1.1, tip, 0.6);
        ell(a[3][0], a[3][1], 1, 1, tip, 0, 0.14);
        for (let k = 1; k < 3; k++) dot(a[k][0], a[k][1], tip.r[5], 2);
      });
    }
    put(eyes, 0, bob);
    put(nut, 0, bob);
    const beat = f % 16 < 8 ? [0, 1, 2, 3, 3, 2, 1, 0][f % 8] : 0;
    for (const s of [-1, 1]) {
      const cx = 34 + s * 18, cy = 44 + bob;
      layer(() => { seg(34 + s * 13, 31 + bob, cx + s * 3, cy - 2, 4.2, 4.2, shell); ell(cx + s * 3, cy - 2, 3.6, 3.6, shell, 0, 0.08); });
      layer(() => {
        ell(cx, cy + 2, 7.2, 7.7, shell, 0, 0.02);
        seg(cx - s, cy - 2, 34 + s * 11, cy - 10 - beat, 5.2, 3.3, shell, 0.08);
        seg(34 + s * 11, cy - 10 - beat, 34 + s * 3, cy - 8 - beat * 1.5, 3.1, 0.8, shell, 0.1);
        for (let k = 0; k < 4; k++) dot(34 + s * (10 - k * 1.7), cy - 7.6 - beat * (1.1 + k * 0.1) + (k > 2 ? -0.6 : 0), white, 2);
        for (const [dx, dy] of [[-1, 1], [2, 4], [-3, 4], [1, -1], [3, 1]]) ell(cx + dx * s, cy + dy, 1, 0.9, shell, 0, 0.2);
      });
      layer(() => {
        seg(cx - s * 2, cy + 6, 34 + s * 10, cy + 12 + beat * 0.5, 4.1, 2.7, shell, -0.02);
        seg(34 + s * 10, cy + 12 + beat * 0.5, 34 + s * 3, cy + 11 + beat, 2.5, 0.8, shell, 0.04);
        for (let k = 0; k < 4; k++) dot(34 + s * (9 - k * 1.6), cy + 10 + beat * (0.55 + k * 0.1), white, 2, 1);
      });
      line(34 + s * 3, cy - 8 - beat * 1.5, 34 + s * 6.4, cy - 9 - beat * 1.3, tip.r[15], 2);
      line(34 + s * 3, cy + 11 + beat, 34 + s * 6.4, cy + 12 + beat * 0.8, tip.r[15], 2);
      if (beat === 0 && f % 16 < 8) sparkle(34 + s * 17, cy - 13, 2.4, shell.r[20]);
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
return coconut_crab_hi;
},
function(){
const smores_hi = (() => {
  // 焼きマシュマロサンドのスモア　12fps・48コマ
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

  const biscuit = M("4a2408 6e3a12 a05f20 cc8a34 e8ad50 f8cf7c ffeab0", (x, y) => (h2(x, y) - 0.5) * 0.12 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.26);
  const mallow = M("9a7460 c9a88e ecd8c0 fbf0df fffaf2 ffffff", TX.soft);
  const toast = M("6e3410 a85a1e d98f3c f4bc68 ffe0a0", (x, y) => (vn(x * 0.35, y * 0.35) - 0.5) * 0.4);
  const choco = M("120604 2c120c 4e2416 733a22 9c5834 c88458");
  const white = hex("ffffff");
  function cracker() {
    return make(() => {
      layer(() => {
        poly([[5, 9], [27, 0], [63, 7], [63, 12.4], [41, 23.4], [5, 14.4]], biscuit, { v: 0.36, bv: 1 });
        poly([[5, 9], [27, 0], [63, 7], [41, 17.4]], biscuit, { v: 0.7, g: 0.3, bv: 1.8 });
        line(6, 9.4, 41, 17.6, biscuit.r[21], 1); line(41, 18, 62, 8, biscuit.r[17], 1);
        line(41, 18.4, 41, 23, biscuit.r[6], 1);
        for (const d of [0, 0.7]) line(16, 4 + d, 52, 12.4 + d, biscuit.r[d ? 20 : 8], 1);
        for (const [x, y] of [[20, 7], [28, 5], [36, 4], [45, 7], [53, 9], [28, 11], [38, 13], [15, 10], [24, 9], [46, 11]]) {
          ell(x, y, 1.3, 0.8, biscuit.r[5]); dot(x - 0.6, y + 0.8, biscuit.r[22], 3, 1);
        }
        // 縁のぎざぎざ
        for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9; ell(5 + 36 * u, 11.8 + 8.6 * u, 1, 0.9, biscuit, 0, -0.14); ell(41 + 22 * u, 20.6 - 11 * u, 1, 0.9, biscuit, 0, -0.24); }
      });
    });
  }
  const top = cracker(), bottom = cracker();
  const plate = make(() => {
    layer(() => {
      poly([[9, 41], [28, 35], [60, 43], [60, 46.4], [40, 55.4], [9, 46.4]], choco, { v: 0.36, bv: 1 });
      poly([[9, 41], [28, 35], [60, 43], [40, 51.4]], choco, { v: 0.6, g: 0.5, bv: 1.6 });
      for (const [a, b] of [[[20, 38], [51, 47]], [[30, 36.4], [20, 45]], [[45, 40], [31, 49]]]) {
        line(a[0], a[1], b[0], b[1], choco.r[3], 2); line(a[0] + 0.7, a[1] + 0.7, b[0] + 0.7, b[1] + 0.7, choco.r[20], 1);
      }
    });
  });
  const goo = make(() => {
    layer(() => {
      ell(22, 37, 13.2, 7.2, mallow); ell(45, 39, 14.2, 7.2, mallow); ell(33, 35, 18.2, 9.2, mallow, 0, 0.03);
      ell(14, 41, 6.2, 5.2, mallow); ell(53, 43, 6.2, 4.7, mallow); ell(38, 44, 8.2, 4.2, mallow, 0, -0.04);
    });
    for (const [x, y, rx] of [[18, 37.4, 5.2], [31, 41.2, 4.4], [46, 40.2, 5.4], [54, 44, 3.2]]) {
      ell(x, y, rx, 2.8, toast);
      ell(x - 0.6, y, rx * 0.45, 1.3, toast, 0.1, -0.24);
      ell(x + rx * 0.4, y - 1.2, rx * 0.25, 0.7, toast, 0, 0.3);
    }
    for (const [x, y] of [[12, 39], [28, 35.6], [41, 36], [50, 40]]) curve([[x - 2, y + 1.6], [x, y], [x + 2.4, y + 0.4]], white, 2);
  });
  function scene(f, ph) {
    const sq = Math.sin(ph);
    put(bottom, 0, 39);
    put(plate);
    put(goo, 0, sq);
    const t = f / 48, L = 4 + 9 * Math.sin(t * Math.PI);
    layer(() => {
      seg(12, 43 + sq, 12, 46 + L, 2.7, 1.2, mallow);
      ell(12, 47 + L, 2.5, 3, mallow);
      dot(11, 46 + L, white, 2);
    });
    const M2 = 3 + 5 * (0.5 - 0.5 * Math.cos(ph + 2));
    layer(() => { seg(50, 48, 50, 50 + M2, 2.1, 1.2, choco, 0.08); ell(50, 52 + M2, 2.3, 2.8, choco, 0, 0.04); dot(49, 50.8 + M2, choco.r[22], 2); });
    put(top, 0, 17 + sq);
    ell(24, 23 + sq, 2.2, 1.1, biscuit, 0.2, -0.2); ell(48, 27 + sq, 2.4, 1, biscuit, -0.2, -0.2);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, x = [20, 35, 49][k], yy = 17 - u * 12;
      if (u < 0.85) for (let j = 0; j < 6; j += 0.5) glint(x + 1.6 * Math.sin(j + ph * 2 + k), yy + j, j < 3.5 ? white : hex("ecd8c0"), j > 1 && j < 4 ? 2 : 1);
    }
    if (f % 24 < 8) sparkle(59, 17, f % 24 < 4 ? 2.6 : 1.4, hex("ffd86a"));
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
return smores_hi;
}
]);
