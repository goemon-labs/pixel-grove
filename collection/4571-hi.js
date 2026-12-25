window.pixelBatch("4571-hi",[
function(){
const gold_leaf_hi = (() => {
  // 金箔の束　12fps・48コマ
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

  const gold = M("5a3802 8a5806 bc820c e8b01c ffd23c ffee82 fffce4", (x, y) => (vn(x * 0.22 + y * 0.1, y * 0.34 - x * 0.07) - 0.5) * 0.36 + (h2(x, y) > 0.965 ? 0.2 : 0));
  const paper = M("80745c a89c88 d6ccb4 f2ebd8 fffaf0 ffffff", TX.soft);
  const bamboo = M("343c0c 5c6a1e 98a63c cfd468 f4f4a8", (x, y) => (Math.sin((x + y) * 0.9) > 0.9 ? -0.1 : 0));
  const knot = M("4a2a0c 8a5a22 c8903c f0c470");
  const white = hex("ffffff");
  function sheetQuad(oy, m, inset, o) {
    poly([[6 + inset, oy + 8], [30, oy - 3 + inset * 0.5], [58 - inset, oy + 5], [34, oy + 18 - inset * 0.5]], m, o);
  }
  const stack = make(() => {
    layer(() => {
      poly([[6, 46], [34, 56], [58, 43], [58, 49.4], [34, 62.4], [6, 52.4]], paper, { v: 0.46, g: 0.3, bv: 1 });
      for (let d = 1; d < 6; d += 1) {
        const c = d % 2 ? gold.r[d === 3 ? 18 : 13] : paper.r[d === 4 ? 8 : 21];
        line(6, 46 + d, 34, 56 + d, c, 1); line(34, 56 + d, 58, 43 + d, d % 2 ? gold.r[9] : paper.r[11], 1);
      }
    });
    layer(() => {
      sheetQuad(38, paper, 0, { v: 0.78, g: 0.25, bv: 0.8 });
      for (let k = 0; k < 40; k++) { const x = 12 + h2(k, 1) * 40, y = 39 + h2(k, 2) * 12; line(x, y, x + 1.2, y + 0.3, paper.r[10], 1); }
    });
    layer(() => {
      sheetQuad(38, gold, 4, { v: 0.62, g: 0.55, bv: 0.8 });
      curve([[15, 45], [22, 42], [30, 39]], gold.r[22], 1); curve([[34, 50], [40, 47.4], [46, 44]], gold.r[6], 1);
      curve([[20, 47], [28, 46], [33, 48]], gold.r[20], 1); curve([[36, 41], [43, 44], [50, 43]], gold.r[20], 1);
    });
  });
  function scene(f, ph) {
    put(stack);
    const rise = 0.5 - 0.5 * Math.cos(ph);
    const lift = 9 + rise * 9;
    const C = [[11, 45], [31, 36], [54, 43], [34, 53]];
    const at = (u, v) => {
      const x = (C[0][0] * (1 - u) + C[1][0] * u) * (1 - v) + (C[3][0] * (1 - u) + C[2][0] * u) * v;
      const y = (C[0][1] * (1 - u) + C[1][1] * u) * (1 - v) + (C[3][1] * (1 - u) + C[2][1] * u) * v;
      return [x, y - lift - Math.sin(u * 4 + v * 2 - ph * 3) * 3];
    };
    const n = 9;
    layer(() => {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const u = i / n, v = j / n, e = 1.07 / n;
          const sl = Math.cos((u + e / 2) * 4 + (v + e / 2) * 2 - ph * 3);
          const val = 0.6 + sl * 0.22 - (v - 0.5) * 0.1 + (h2(i, j) - 0.5) * 0.1;
          poly([at(u, v), at(u + e, v), at(u + e, v + e), at(u, v + e)], gold, { v: val, g: 0.06, bv: 0 });
        }
      }
      const edge = k => [0, 0.2, 0.4, 0.6, 0.8, 1].map(k);
      curve(edge(u => at(u, 0.02)), gold.r[22], 1); curve(edge(u => at(0.02, u)), gold.r[21], 1);
      curve(edge(u => at(u, 0.98)), gold.r[6], 1); curve(edge(u => at(0.98, u)), gold.r[8], 1);
      curve(edge(u => at(0.15 + u * 0.6, 0.3 + u * 0.3)), gold.r[20], 1);
    });
    const tip = at(0.92, 0.5);
    const stick = (ax, ay, bx, by) => layer(() => {
      seg(ax, ay, bx, by, 0.9, 2.1, bamboo);
      line(ax + 1, ay - 1.2, bx - 1.6, by - 0.6, bamboo.r[21], 1);
      for (const u of [0.72, 0.76]) seg(ax + (bx - ax) * u, ay + (by - ay) * u, ax + (bx - ax) * (u + 0.02), ay + (by - ay) * (u + 0.02), 2, 2, knot);
    });
    stick(tip[0] + 1, tip[1] - 1, 62, tip[1] - 17);
    stick(tip[0], tip[1] + 2, 63.4, tip[1] - 9);
    for (let i = 0; i < 20; i++) {
      const t = ((f + i * 11) % 48) / 48;
      const x = 8 + (i * 13) % 50 + Math.sin(t * TAU + i) * 3, y = 40 - t * 34 + (i % 3) * 3;
      if (t < 0.85) { glint(x, y, gold.r[i % 2 ? 18 : 14], i % 4 === 0 ? 3 : 2); if (i % 3 === 0) glint(x + 1, y + 0.6, gold.r[10], 1); }
    }
    [[13, 14], [45, 9], [27, 24]].forEach(([x, y], i) => {
      const k = (f + i * 8) % 24;
      if (k < 10) sparkle(x, y, [1.4, 2.6, 3.6, 3.6, 2.6, 2.4, 1.6, 1.2, 0.8, 0.5][k], gold.r[17], white);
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
return gold_leaf_hi;
},
function(){
const folding_umbrella_hi = (() => {
  // 折りたたみ傘　12fps・48コマ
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

  const navy = M("080c24 10163e 1c2a6a 2c4496 4666c0 7a9ae8 b8ccff", TX.cloth);
  const dotM = M("7a8ac0 b4c4ee e8f0ff ffffff");
  const steel = M("3c4258 6a7290 8890a8 cdd4e6 ffffff", TX.brush);
  const wood = M("2a1006 5a2e16 8c4c24 c47c3c f0b470", TX.wood);
  const white = hex("ffffff"), drop = hex("54b4f4"), dropL = hex("b4e6ff"), dropD = hex("2a78c8");
  const grip = make(() => {
    layer(() => {
      rbox(30.8, 50.6, 7.4, 10, 1.6, wood, { v: 0.6 });
      ell(34, 60, 3.8, 3.2, wood);
      rect(30.8, 52.6, 7.4, 1.8, steel, { v: 0.66, bv: 0.5 });
      for (const y of [56, 58]) line(31.4, y, 37.6, y, wood.r[6], 1);
      line(32.2, 55, 32.2, 59, wood.r[21], 1);
      path([[37, 60], [40.4, 62.2], [42.8, 60], [43, 57], [40, 55]], 0.9, navy, 0.9, 0.1);
    });
  });
  function scene(f, ph) {
    let open = 1, ext = 1;
    if (f >= 28 && f < 33) open = 1 - (f - 27) / 5;
    else if (f >= 33 && f < 38) { open = 0; ext = 1 - (f - 32) / 5; }
    else if (f >= 38 && f < 43) { open = 0; ext = (f - 37) / 5; }
    else if (f >= 43) open = [0.3, 0.65, 0.95, 1.12, 1.04][f - 43];
    const top = 34 - 22 * ext - (1 - ext) * 2;
    layer(() => {
      const mid1 = top + (50 - top) * 0.34, mid2 = top + (50 - top) * 0.67;
      seg(34, top, 34, mid1, 0.7, 0.7, steel, 0.1);
      seg(34, mid1, 34, mid2, 1.3, 1.3, steel);
      seg(34, mid2, 34, 52, 1.8, 1.8, steel);
      for (const y of [mid1, mid2]) seg(34, y - 0.4, 34, y + 0.6, 2, 2, steel, -0.16);
    });
    put(grip);
    if (open > 0.02) {
      const hw = 8 + 22 * open, apex = top - 1, rim = apex + 30 - 10 * Math.min(1, open);
      const rot = f < 28 ? f / 28 * 2 : 0;
      layer(() => {
        const pts = [];
        for (let i = 0; i <= 32; i++) { const a = Math.PI + i / 32 * Math.PI; pts.push([34 + Math.cos(a) * hw, rim + Math.sin(a) * (rim - apex)]); }
        for (let i = 23; i >= 0; i--) pts.push([34 - hw + 2 * hw * i / 24, rim - 3.2 * Math.sin((i % 6) / 6 * Math.PI)]);
        poly(pts, (lx, ly, x, y) => {
          const h = (rim - ly) / (rim - apex);
          const half = hw * Math.sqrt(Math.max(0.04, 1 - Math.max(0, h) ** 2));
          const lon = Math.asin(cl((lx - 34) / half, -1, 1)) / Math.PI + 0.5;
          const g6 = lon * 4 + rot;
          const fr = g6 - Math.floor(g6);
          const seamW = 0.62 / Math.max(2, half * 0.7);
          const light = 0.68 - (lon - 0.3) * 0.5 + Math.max(0, h) * 0.14 - (ly > rim - 3 ? 0.08 : 0);
          if (fr < seamW) return navy.r[lon < 0.5 ? 20 : 2];
          if (fr < seamW * 2.4) return tone(navy, light + 0.18, x, y);
          const du = (((g6 * 2) % 1) - 0.5) * half / 4, dv = (((ly - apex + (Math.floor(g6 * 2) % 2) * 3.6) % 7.2) + 7.2) % 7.2 - 3.6;
          if (du * du * 1.4 + dv * dv < 2.5) return tone(dotM, light + 0.18 - dv * 0.07, x, y);
          return tone(navy, light + (fr - 0.5) * 0.16, x, y);
        }, { bv: 0 });
        for (let i = 0; i <= 4; i++) ell(34 - hw + hw * i / 2, rim + 0.6, 0.9, 1.1, steel);
      });
      layer(() => { rbox(32.6, apex - 3.4, 3, 4.4, 1, steel, { v: 0.66 }); });
    } else {
      layer(() => {
        poly([[33, top], [36, top], [40.2, top + 8], [38, 48], [34, 51.4], [30, 48], [27.8, top + 8]], (lx, ly, x, y) => tone(navy, 0.66 - (lx - 28) / 24 + (Math.abs(lx - 31) < 0.8 ? 0.16 : 0), x, y), { bv: 0 });
        curve([[32, top + 3], [30.6, top + 14], [31, 47]], navy.r[3], 2); curve([[36, top + 3], [37.6, top + 14], [37, 47]], navy.r[3], 2);
        curve([[34, top + 2], [34.4, top + 20], [33.6, 49]], navy.r[15], 1);
        for (let y = top + 6; y < 46; y += 7) { ell(34, y + 1, 1.2, 1.2, dotM); ell(29.6, y + 4, 0.9, 1.1, dotM, 0, -0.1); ell(38, y + 4.6, 0.8, 1, dotM, 0, -0.25); }
        rect(28.6, top + 17, 10.8, 1.8, navy, { v: 0.3, bv: 0.4 }); ell(36, top + 17.8, 0.8, 0.8, white);
      });
    }
    for (let i = 0; i < 9; i++) {
      const x = 5 + i * 7 + (i % 2), t = ((f * 2 + i * 7) % 24) / 24;
      const hw = 8 + 22 * open, dx = (x - 34) / hw;
      const hit = open > 0.6 && Math.abs(dx) < 0.95 ? top - 1 + 20 * (1 - Math.sqrt(1 - dx * dx)) - 1 : 60;
      const y = 2 + t * 40;
      if (y < hit - 2) {
        glint(x, y - 0.6, dropL, 1); glint(x, y, dropL, 2); glint(x, y + 0.9, drop, 2); glint(x - 0.3, y + 1.8, drop, 3); glint(x, y + 3, dropD, 2);
      } else if (hit < 60 && y < hit + 8) {
        const k = Math.min(3, (y - hit + 2) / 2);
        glint(x - 1 - k, hit - 1 - Math.min(k, 2), dropL); glint(x + 1 + k, hit - 1 - Math.min(k, 2), dropL);
        glint(x - 1.6 - k * 1.3, hit - Math.min(k, 1.5), drop, 1); glint(x + 2 + k * 1.3, hit - Math.min(k, 1.5), drop, 1); glint(x - 0.4, hit - 1, drop);
      }
    }
    if (f >= 46 || f < 2) { sparkle(8, 36, 2.4, hex("ffe27a")); sparkle(59, 36, 2.4, hex("ffe27a")); }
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
return folding_umbrella_hi;
},
function(){
const affection_meter_hi = (() => {
  // 好感度ハート目盛り　12fps・48コマ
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

  const pink = M("520a30 8a1450 cc2874 ff4f94 ff8cba ffc8de ffffff");
  const rimP = M("a8406c ff8cba ffc8de ffffff");
  const purple = M("1a0e30 3c2858 5c4480 8466ac b49cd8 e4d8fc", TX.brush);
  const slot = M("100820 241438 3c2858 5c4480");
  const gold = M("70480a a8740c f4be2c ffee8c fffce0", TX.brush);
  const white = hex("ffffff");
  const panel = make(() => {
    layer(() => {
      rbox(3, 34.6, 62, 19, 4, purple, { v: 0.56 });
      rbox(5.2, 32.6, 57.6, 4, 1.6, purple, { v: 0.66 });
      line(9, 33.8, 59, 33.8, purple.r[23], 1); line(8, 52, 60, 52, purple.r[4], 1);
      for (const [x, y] of [[6, 37.6], [62, 37.6], [6, 50.6], [62, 50.6]]) { ell(x, y, 1.1, 1.1, gold); dot(x - 0.4, y - 0.4, white, 1); }
    });
    layer(() => { rbox(7.6, 37, 52.8, 14, 3, slot, { v: 0.34, bv: 1.4 }); });
    for (const x of [8.6, 57]) layer(() => rbox(x, 53.4, 3, 3.4, 0.8, gold, { v: 0.55 }));
    layer(() => { rbox(12, 56.4, 44, 7, 2.4, purple, { v: 0.45 }); rbox(13.6, 58.2, 40.8, 3.6, 1.4, slot, { v: 0.25, bv: 0.8 }); });
  });
  function heart(x, y, r, fill) {
    scan(x - r * 1.35, y - r * 1.35, x + r * 1.35, y + r * 1.35, (i, j, px, py) => {
      const u = (i - x) / r, v = -(j - y) / r + 0.15, q = u * u + v * v - 1;
      return q * q * q - u * u * v * v * v <= 0 ? fill(i, j, px, py, u, v) : 0;
    });
  }
  const puffy = (u, v) => lam(u * 0.72, -(v - 0.15) * 0.7, Math.sqrt(Math.max(0.05, 1 - (u * u * 0.52 + (v - 0.15) * (v - 0.15) * 0.49))));
  const mini = [pink.r[17], pink.r[12]].map(c => centered(() => {
    layer(() => { heart(0, 0, 3, () => pink.r[21]); heart(0, 0, 2.1, () => c); dot(-1.6, -1.2, white, 2); });
  }));
  function scene(f, ph) {
    const t = (f + 20) % 48;
    const filled = t / 6;
    const full = t >= 30;
    put(panel);
    const w = Math.min(1, t / 30) * 40;
    if (w > 0.5) rect(14, 58.6, w, 2.8, (lx, ly, x, y) => tone(pink, 0.82 - (ly - 58.6) * 0.16 + (((lx - ly * 1.2 - f * 0.5) % 4 + 4) % 4 < 1.2 ? 0.14 : 0), x, y), { bv: 0 });
    for (let k = 0; k < 5; k++) {
      const x = 12 + k * 11, lv = cl(filled - k, 0, 1);
      let r = 4.2, y = 43.4;
      if (full) { const b = Math.max(0, Math.sin((t - 30 - k * 1.5) * 0.7)); if (t - 30 > k * 1.5 && t < 45) { r += b * 1.1; y -= b * 4; } }
      else if (lv > 0 && lv < 1) r += 0.5;
      layer(() => {
        heart(x, y, r + 1.1, (i, j, px, py, u, v) => tone(rimP, 0.72 - u * 0.2 + v * 0.22, px, py));
        heart(x, y, r, (i, j, px, py, u, v) => {
          const level = y + r - lv * r * 2.2 + Math.sin(i * 1.6 + ph * 4) * 0.35;
          if (j < level || lv <= 0) return tone(slot, 0.62 + v * 0.3 - u * 0.12, px, py);
          if (j < level + 0.6 && lv < 1) return pink.r[21];
          return tone(pink, puffy(u, v) * 0.82 + 0.14, px, py);
        });
        if (lv >= 0.8) { dot(x - r * 0.64, y - r * 0.48, white, 3, 2); dot(x - r * 0.72, y - r * 0.12, white, 2); }
      });
    }
    const beat = full ? Math.max(0, Math.sin((t - 30) * 0.8)) * 2 : (t % 6 < 2 ? 0.7 : 0);
    const big = 8 + Math.min(1, t / 30) * 2 + beat;
    layer(() => {
      heart(34, 19, big + 1.8, (i, j, px, py, u, v) => tone(gold, 0.66 - u * 0.24 + v * 0.26, px, py));
      heart(34, 19, big + 0.1, () => gold.r[4]);
      heart(34, 19, big - 0.6, (i, j, px, py, u, v) => tone(pink, puffy(u, v) * 0.92 + 0.08, px, py));
      ell(34 - big * 0.48, 19 - big * 0.4, big * 0.24, big * 0.15, white, -0.6);
      dot(34 - big * 0.64, 19 - big * 0.08, white, 3, 3);
    });
    if (full) {
      for (let i = 0; i < 8; i++) {
        const u = (t - 30) / 18, a = -Math.PI + (i + 0.5) * Math.PI / 8;
        const x = 34 + Math.cos(a) * (13 + u * 17), y = 24 + Math.sin(a) * (10 + u * 9) - u * 3;
        if (y > 4) put(mini[i % 2], x, y);
      }
      sparkle(10, 24, t % 4 < 2 ? 3.6 : 2.4, gold.r[18]); sparkle(58, 24, t % 4 < 2 ? 2.4 : 3.6, gold.r[18]);
    } else {
      sparkle(13, 16, t % 12 < 6 ? 2.4 : 1.2, gold.r[18]); sparkle(55, 12, t % 12 < 6 ? 1.2 : 2.4, gold.r[18]);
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
return affection_meter_hi;
},
function(){
const golden_monkey_hi = (() => {
  // キンシコウ　12fps・48コマ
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

  const furM = M("4a1804 7a2e08 b44e0c e27714 ffa424 ffcd55 ffeca0 fffbd8");
  const faceM = M("2c5078 4c7ca8 7eb6d8 b4e0f0 e2f8ff ffffff", TX.soft);
  const bark = M("1c100c 3a2a28 5c4438 8a6a50 c4a074", (x, y) => (vn(x * 0.1, y * 0.6) - 0.5) * 0.5);
  const paw = M("3a6890 7eb6d8 b4e0f0 e2f8ff");
  const white = hex("ffffff"), inkc = hex("251728"), mouth = hex("c0506a");
  // 毛並み：beta は下方向の流れの強さ
  const fur = (base, sx = 1.5) => (lx, ly, x, y, v) => tone(furM, v * 0.78 + base + (vn(x * 0.62 * sx + vn(x * 0.1, y * 0.1) * 3, y * 0.14) - 0.5) * 0.46, x, y);
  function tufts(list) {
    for (const [x, y, dx, dy, b] of list) {
      seg(x, y, x + dx, y + dy, 1.3, 0.25, fur(b === undefined ? 0.12 : b));
    }
  }
  const branch = make(() => {
    layer(() => {
      seg(5, 61, 63, 60, 3.2, 3.2, bark);
      seg(52, 61, 59, 64, 1.6, 1, bark);
      curve([[10, 59.4], [20, 58.8], [30, 59.4]], bark.r[20], 1); curve([[40, 62], [50, 61.2], [56, 61]], bark.r[3], 1);
      ell(5.6, 61, 1.6, 2.8, M("8a5a30 c4905a f4d8a0")); ell(5.6, 61, 0.7, 1.4, bark);
      ell(14, 60.6, 1.6, 1.1, bark.r[3]);
      for (const [x, y, a] of [[60, 57, -0.5], [63, 61.6, 0.5]]) ell(x, y, 2.8, 1.5, M("123c1c 2c7a3c 57b548 b0e878"), a);
    });
  });
  const coat = make(() => {
    layer(() => {
      ell(32, 42, 17.2, 17.2, fur(0.06));
      for (let i = 0; i < 46; i++) {
        const x = 19 + h2(i, 1) * 26, y = 29 + h2(i, 2) * 22;
        const s = x < 32 ? -1 : 1;
        curve([[x, y], [x + s * 1, y + 2.4], [x + s * 1.6, y + 5.4]], furM.r[i % 3 === 0 ? 20 : i % 3 === 1 ? 7 : 16], 1);
      }
    });
  });
  const feet = make(() => {
    for (const s of [-1, 1]) {
      layer(() => {
        ell(32 + s * 12, 53, 8.2, 6.2, fur(0.1));
        tufts([[32 + s * 18, 52, s * 4, 4], [32 + s * 16, 55, s * 3, 3.6]]);
        ell(32 + s * 11, 59, 5.2, 2.8, paw);
        for (const k of [-2, 0, 2]) line(32 + s * 11 + k, 59.6, 32 + s * 11 + k, 61.4, paw.r[5], 1);
      });
    }
  });
  const head = make(() => {
    layer(() => {
      ell(31, 21, 16.2, 14.2, fur(0.2, 1.2));
      for (const s of [-1, 1]) {
        poly([[31 + s * 11, 17], [31 + s * 19, 20.6], [31 + s * 23, 24.4], [31 + s * 17, 24], [31 + s * 14, 25], [31 + s * 20, 31.4], [31 + s * 13, 29.4], [31 + s * 7, 32]], fur(s < 0 ? 0.34 : 0.08), { v: 0.5, bv: 1 });
        for (const k of [0, 3, 6]) curve([[31 + s * 10, 19 + k], [31 + s * 15, 21 + k * 1.1], [31 + s * 19, 24 + k]], furM.r[s < 0 ? 23 : 18], 1);
      }
      for (let x = 22; x <= 40; x += 2.4) curve([[x, 9.2 + ((x - 31) / 9) ** 2 * 2], [x + (x - 31) / 5, 12.6], [x + (x - 31) / 3.4, 15]], furM.r[x % 4.8 < 2.4 ? 22 : 9], 1);
    });
  });
  const faces = [false, true].map(blink => make(() => {
    layer(() => {
      ell(26.5, 21, 6.2, 6.7, faceM, 0, 0.08); ell(35.5, 21, 6.2, 6.7, faceM, 0, 0.04); ell(31, 26, 7.7, 6.2, faceM, 0, 0.04);
      for (const x of [26.6, 35.4]) {
        if (blink) curve([[x - 1.6, 21], [x, 22], [x + 1.6, 21]], inkc, 2);
        else { ell(x, 21, 1.6, 2, M("100814 251728 5a3a48")); dot(x - 1, 19.6, white, 2); dot(x + 0.4, 21.8, hex("8a6a60"), 1); }
        curve([[x - 2.2, 17.8], [x, 16.8], [x + 2.2, 17.8]], faceM.r[5], 2);
      }
      ell(31, 23.6, 2.6, 1.7, faceM, 0, 0.18); dot(29.4, 23.8, inkc, 2); dot(32.2, 23.8, inkc, 2);
      ell(31, 29, 4.7, 2.6, faceM, 0, 0.16);
      curve([[28.6, 28.8], [31, 29.8], [33.4, 28.8]], mouth, 2);
      dot(27.6, 27.6, faceM.r[6], 2); dot(34.2, 27.6, faceM.r[6], 2);
    });
  }));
  const baby = make(() => {
    layer(() => {
      ell(30, 47, 7.2, 8.2, fur(0.28, 1.4));
      ell(30, 39, 8.2, 7.2, fur(0.32, 1.4));
      tufts([[23.4, 37, -2.6, 2, 0.4], [36.6, 37, 2.6, 2, 0.3], [30, 33, -1, -3.4, 0.4], [31, 33, 1.6, -3, 0.35]]);
    });
    layer(() => {
      ell(30, 40, 5.2, 4.8, faceM, 0, 0.1);
      for (const x of [27.8, 32.2]) { ell(x, 39.6, 1.1, 1.3, M("100814 251728 5a3a48")); dot(x - 0.6, 38.8, white, 2); }
      dot(29.6, 42, faceM.r[5], 2, 1); curve([[29, 43.4], [30, 44], [31, 43.4]], mouth, 1);
    });
  });
  const arms = make(() => {
    layer(() => { seg(18, 37, 18, 49, 5.1, 4.6, fur(0.12)); seg(18, 49, 30, 52, 4.6, 3.6, fur(0.12)); tufts([[15, 42, -3.6, 4], [15, 47, -3, 4.6], [22, 53, -2, 3.4]]); });
    layer(() => { seg(46, 37, 44, 46, 5.1, 4.6, fur(0.02)); seg(44, 46, 34, 49, 4.6, 3.6, fur(0.02)); tufts([[48.6, 40, 3.6, 4, 0], [47, 45, 3, 4.4, 0], [40, 50, 1.6, 3.6, 0]]); });
    layer(() => { ell(31, 52, 3.5, 2.9, paw); ell(34, 49, 3.3, 2.9, paw); for (const k of [-1.4, 0.2]) { line(31 + k, 51, 31 + k, 53.6, paw.r[6], 1); line(34 + k, 48, 34 + k, 50.6, paw.r[6], 1); } });
  });
  function scene(f, ph) {
    const w = Math.sin(ph), w2 = Math.sin(ph * 2 - 1);
    const br = Math.sin(ph * 2) * 0.7;
    const tail = [[44, 54], [56, 55], [60, 47], [57 + w * 1.6, 39], [59.4 + w * 3, 31]];
    layer(() => {
      for (let i = 1; i < 5; i++) seg(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], 4.3 - i * 0.2, 4.1 - i * 0.2, fur(0.06, 1.3));
      for (let i = 2; i < 5; i++) seg(tail[i][0] + 1.6, tail[i][1] + 1, tail[i][0] + 4.4 + w, tail[i][1] + 3.4, 1.4, 0.25, fur(0.1));
      seg(tail[4][0], tail[4][1] - 1, tail[4][0] + w * 2, tail[4][1] - 6, 2.6, 0.4, fur(0.24));
    });
    put(branch);
    put(coat);
    layer(() => {
      for (let i = 0; i < 7; i++) {
        const y = 30 + i * 4, s = w2 * (i % 3 === 0 ? 2 : 1);
        poly([[19, y], [13, y + 3], [9 + (i > 4 ? 3 : 0) + s, y + 7.4], [20, y + 6]], fur(i % 2 ? 0.14 : 0.24), { v: 0.5, bv: 0.7 });
        poly([[45, y], [51, y + 3], [55 - (i > 4 ? 3 : 0) + s, y + 7.4], [44, y + 6]], fur(i % 2 ? -0.04 : 0.08), { v: 0.5, bv: 0.7 });
      }
      for (const [x, y] of [[20, 36], [23, 44], [42, 33], [46, 42], [18, 48], [41, 50]]) curve([[x, y], [x - 0.6 + w2 * 0.4, y + 3], [x - 1 + w2, y + 6]], furM.r[22], 1);
    });
    put(feet);
    put(head, w * 0.2, br);
    layer(() => {
      for (const [x, y, dx] of [[26, 9, -1], [29, 8.4, 0], [33, 8, 0.6], [36, 9.4, 1.6]]) seg(x, y + br + 1, x + dx + w * 2, y + br - 4.4, 1.5, 0.3, fur(0.24));
    });
    put(faces[f % 48 >= 30 && f % 48 < 33 ? 1 : 0], 0, br);
    put(baby, 0, br * 0.5);
    put(arms);
    for (let k = 0; k < 3; k++) {
      const x = 5 + ((f * 62 / 48) + k * 21) % 55, y = [8, 14, 50][k];
      for (let i = 0; i < 7; i += 0.5) glint(x + i - 2, y + Math.sin(i * 0.8), hex(i < 2 ? "b4e0f0" : "7eb6d8"), i > 4 ? 1 : 2);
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
return golden_monkey_hi;
},
function(){
const shiromuku_hi = (() => {
  // 白無垢の花嫁衣装　12fps・48コマ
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

  const silk = M("5c5c80 7c7c9c aeaecb d3d4e8 eeeef9 ffffff", (x, y) => (((x + y) % 7 === 0 && (x - y + 700) % 7 < 3) ? -0.06 : 0) + (vn(x * 0.2, y * 0.06) - 0.5) * 0.07);
  const red = M("4a0414 8c0c24 d01c34 f4505a ff9498");
  const gold = M("7a4c08 e8ac24 ffe478 fffbd8");
  const lacquer = M("140806 3c1c14 6c3420 a45c30 e09058", TX.wood);
  const hairM = M("0c0610 241626 44304c 7a6088", TX.fur);
  const skinM = M("a86c60 e4bca8 fbe6da fff8f0");
  const white = hex("ffffff"), inkc = hex("251728");
  const robe = make(() => {
    layer(() => {
      rbox(5, 59.6, 58, 4.8, 1, lacquer, { v: 0.55 });
      line(8, 60.6, 60, 60.6, gold.r[15], 1); line(7, 63.2, 61, 63.2, lacquer.r[4], 1);
      for (const x of [8, 58]) rect(x, 61.4, 2.4, 2, gold, { v: 0.6, bv: 0.4 });
    });
    layer(() => {
      poly([[24, 27], [44, 27], [47, 40], [52, 52], [61, 58], [56, 61], [12, 61], [7, 58], [16, 52], [21, 40]], silk, { v: 0.72, g: 0.45, bv: 2 });
      curve([[24, 42], [21, 50], [17, 58]], silk.r[8], 2); curve([[44, 42], [47, 50], [51, 58]], silk.r[7], 2);
      curve([[28, 48], [26, 54], [24, 60]], silk.r[11], 1); curve([[41, 48], [43, 54], [45, 60]], silk.r[11], 1);
      curve([[25, 43], [22.6, 50], [18.6, 58]], white, 1); curve([[29, 49], [27.4, 55], [26, 60]], white, 1);
    });
    for (const s of [-1, 1]) {
      layer(() => {
        poly([[34 + s * 9, 27], [34 + s * 16, 31], [34 + s * 23, 47], [34 + s * 23, 52], [34 + s * 20, 54], [34 + s * 11, 52], [34 + s * 10, 38]], silk, { v: s < 0 ? 0.76 : 0.6, g: 0.4, bv: 2 });
        curve([[34 + s * 13, 32], [34 + s * 15.6, 41], [34 + s * 18, 49]], silk.r[s < 0 ? 9 : 6], 2);
        curve([[34 + s * 15, 33], [34 + s * 18.4, 42], [34 + s * 21, 49]], white, 1);
        curve([[34 + s * 11, 51], [34 + s * 20, 53], [34 + s * 22.6, 51.4]], red.r[17], 2);
        curve([[34 + s * 11, 52.2], [34 + s * 20, 54], [34 + s * 23, 52]], red.r[11], 2);
        // 袖の鶴菱
        const mx = 34 + s * 16, my = 43;
        curve([[mx, my - 3], [mx + 2.4, my], [mx, my + 3], [mx - 2.4, my], [mx, my - 3]], silk.r[9], 1);
        curve([[mx - 1.6, my - 0.6], [mx, my + 0.6], [mx + 1.6, my - 0.6]], silk.r[10], 1);
      });
    }
    layer(() => {
      poly([[7, 58], [12, 57], [22, 59.6], [46, 59.6], [56, 57], [61, 58], [58, 61.4], [10, 61.4]], red, { v: 0.6, g: 0.4, bv: 1 });
      curve([[9, 58.6], [22, 60.4], [46, 60.4], [59, 58.6]], red.r[19], 1);
    });
    layer(() => {
      poly([[27, 27], [34, 40], [41, 27], [38, 27], [34, 34], [30, 27]], red, { v: 0.62, bv: 0.7 });
      line(28.4, 27, 34, 37.6, red.r[20], 1); line(31, 27, 34, 32, white, 2); line(37, 27, 34, 32, silk.r[18], 2);
      line(34, 41, 29, 60, silk.r[7], 2); line(34, 41, 39, 60, silk.r[8], 2);
      seg(34.4, 43, 34.4, 59.4, 1, 1.1, red);
    });
    layer(() => {
      rbox(25, 39.6, 19, 6, 1.2, silk, { v: 0.72 });
      rect(25, 42, 19, 1.4, gold, { v: 0.6, bv: 0.3 });
      for (let x = 27; x < 43; x += 3) { line(x, 40.4, x + 1.2, 41.4, silk.r[9], 1); line(x + 1.2, 43.8, x, 44.8, silk.r[9], 1); }
      // 懐剣袋
      rbox(36.2, 33, 3.6, 6.6, 1, red, { v: 0.55 });
      rect(36.2, 34.4, 3.6, 1, gold, { v: 0.66, bv: 0.2 }); line(38, 39, 39, 42, gold.r[14], 1); line(37.4, 39, 36.4, 41.6, gold.r[10], 1);
    });
    layer(() => {
      poly([[31, 46], [37, 46], [36, 53.4], [32, 53.4]], gold, { v: 0.66, g: 0.4, bv: 0.6 });
      line(34, 46.4, 34, 53, red.r[11], 1); line(32.4, 46.6, 33.2, 53, gold.r[5], 1); line(35.6, 46.6, 34.8, 53, gold.r[5], 1);
      rect(32, 50.4, 4, 1, red, { v: 0.6, bv: 0 });
    });
  });
  const head = make(() => {
    layer(() => {
      ell(34, 17, 17.2, 13.2, silk, 0, 0.14);
      poly([[18, 17], [50, 17], [48, 27], [42, 30.4], [26, 30.4], [20, 27]], silk, { v: 0.66, g: 0.5, bv: 1.6 });
    });
    layer(() => { ell(34, 21.5, 11.2, 8.7, red, 0, 0.04); ell(34, 22, 9.7, 8.2, red, 0, -0.14); });
    layer(() => {
      ell(27.6, 21, 3.1, 6.2, hairM); ell(40.4, 21, 3.1, 6.2, hairM);
      ell(34, 22.5, 6.7, 7.2, skinM, 0, 0.16);
      poly([[30.4, 27], [37.6, 27], [36.8, 31.4], [31.2, 31.4]], skinM, { v: 0.62, bv: 0.8 });
      curve([[29, 17], [31.6, 16], [34, 17.4], [36.4, 16], [39, 17]], hairM.r[10], 2);
      for (const x of [31.2, 36.8]) {
        curve([[x - 1.2, 22.4], [x, 21.8], [x + 1.2, 22.4]], inkc, 2);
        curve([[x - 1.4, 20.2], [x, 19.6], [x + 1.4, 20.2]], hairM.r[8], 1);
        ell(x, 24.6, 1.4, 0.7, M("f0a0a0 ffc4bc"));
        dot(x - (x < 34 ? 1.8 : -1.2), 22.2, red.r[13], 1);
      }
      curve([[34.2, 22.6], [33.6, 24.6], [34.4, 24.8]], skinM.r[7], 1);
      ell(34, 26.8, 1.3, 0.8, red, 0, 0.04); dot(33.6, 26.4, red.r[21], 1);
    });
    for (const [x, y, m] of [[25.2, 22.2, gold], [42.6, 22.2, red]]) {
      layer(() => { for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; ell(x + 1.3 * Math.cos(a), y + 1.3 * Math.sin(a), 1, 1, m); } ell(x, y, 0.8, 0.8, m === gold ? white : gold); });
    }
    layer(() => {
      poly([[20, 17], [23, 12], [28, 10], [34, 9], [40, 10], [45, 12], [48, 17], [44, 22], [39, 20], [34, 19], [29, 20], [24, 22]], silk, { v: 0.78, g: 0.45, bv: 2.4 });
      curve([[21, 23], [23, 26.4], [26, 28.4]], silk.r[8], 2); curve([[47, 23], [45.4, 26.4], [42, 28.4]], silk.r[5], 2);
      curve([[27, 8], [23, 10.6], [20.6, 14]], white, 2); curve([[28, 8.6], [31, 7]], white, 2);
      curve([[24, 19], [29, 17], [34, 16.4], [39, 17], [44, 19]], silk.r[13], 1);
    });
    layer(() => { for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; ell(44.6 + 1.4 * Math.cos(a), 20 + 1.4 * Math.sin(a), 1.1, 1.1, red); } ell(44.6, 20, 0.9, 0.9, gold); });
  });
  const motifs = [[14, 49], [50, 48], [20, 55], [46, 55], [28, 52], [40, 50], [55, 57], [13, 56]];
  const order = [0, 4, 2, 6, 1, 5, 3, 7];
  function motif(x, y, c, c2) {
    curve([[x, y - 2.4], [x + 2.4, y], [x, y + 2.4], [x - 2.4, y], [x, y - 2.4]], c, 1);
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; line(x + 0.4 * Math.cos(a), y + 0.4 * Math.sin(a), x + 1.1 * Math.cos(a), y + 1.1 * Math.sin(a), c2, 1); }
    dot(x - 0.2, y - 0.2, c2, 1);
  }
  function scene(f, ph) {
    put(robe);
    motifs.forEach(([x, y], i) => {
      const on = Math.floor(f / 6) === order[i];
      motif(x, y, on ? gold.r[17] : silk.r[9], on ? white : silk.r[11]);
      if (on) sparkle(x, y, f % 6 < 3 ? 3.2 : 4.4, gold.r[18]);
    });
    put(head);
    for (const x of [25.2, 42.6]) {
      const d = Math.sin(ph * 2 + x);
      for (const o of [-0.9, 0.9]) {
        line(x + o, 23.6, x + o + d, 26.6, gold.r[11], 1);
        dot(x + o + d - 0.4, 26.4, gold.r[19], 2);
      }
    }
    if (f % 24 < 8) sparkle(54, 10, f % 24 < 4 ? 2.6 : 1.4, gold.r[18]);
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      const x = [8, 60, 11, 57][k] + 2 * Math.sin(ph * 2 + k), y = 5 + t * 34 + k * 3;
      glint(x, y, red.r[18], 3); glint(x + 1, y + 0.4, red.r[11], 2); glint(x + 0.4, y + 1.2, red.r[11], 2); glint(x - 0.4, y + 0.6, red.r[20], 1);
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
return shiromuku_hi;
},
function(){
const lobster_roll_hi = (() => {
  // ロブスターロール
  const S = 68, PAD = 0;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const bun = R("6e3414 8a4a1c b96a24 dd9433 f4bb55 ffdc8a ffeeb8", 18);
  const toast = R("5a2810 8a4a1c b96a24 dd9433 eeae48", 14);
  const flesh = R("cf9a82 e4b49a f6cdb4 ffe6d2 fff6ea ffffff", 16);
  const skinR = R("7e141c a81f24 e23a2e ff6a45 ffa070", 14);
  const leaf = R("1d5a26 2f7d32 4fa83d 7ed04a b8ee6c", 12);
  const crumb = (lx, ly, v) => tone(bun, v + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.18 - (h2(PX, PY) > 0.95 ? 0.16 : 0));
  const round = (lx, ly, nx, ny, nz) => crumb(lx, ly, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.75 + 0.2);
  const back = layer(() => {
    ell(12, 34, 8, 9, round);
    ell(56, 30, 8, 9, round);
    poly([[11, 26], [56, 21], [58, 38], [10, 44]], (lx, ly) => {
      const d = ly - (26.5 - (lx - 11) * 0.11);
      return crumb(lx, ly, d < 1 ? 0.9 : d < 5 ? 0.72 - d * 0.02 : 0.5);
    });
  });
  const meat = [[16, 33, 7, 6], [28, 27, 8, 7], [41, 25, 8, 7], [53, 28, 7, 6], [21, 37, 7, 6], [34, 33, 8, 7], [47, 33, 8, 7], [56, 34, 5, 5], [34, 21, 6, 5]];
  const pieces = meat.map((m, i) => layer(() => {
    const cx = m[0], cy = m[1];
    ell(cx, cy, m[2], m[3], (lx, ly, nx, ny, nz) => {
      const light = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      const fiber = Math.sin((lx * 0.9 + ly * 1.5 * (i % 2 ? 1 : -1)) * 2.1 + vn(lx * 0.7, ly * 0.7) * 3);
      let s = i % 2 ? nx - ny * 0.6 : -ny - nx * 0.5;
      s += (vn(lx * 0.55 + i * 9, ly * 0.55) - 0.5) * 0.55;
      if (s > 0.12) return tone(skinR, light * 0.5 + 0.42 + (fiber > 0.55 ? 0.14 : 0) - (nx + ny > 0.75 ? 0.3 : 0));
      if (s > -0.08) return tone(skinR, 0.9 + light * 0.1 + (fiber > 0.3 ? 0.1 : -0.06));
      return tone(flesh, light * 0.55 + 0.46 - (fiber > 0.72 ? 0.2 : 0));
    });
    ell(cx - 2.4, cy - 3, 1.5, 0.8, C("#ffffff"));
    dot(cx - 0.2, cy - 3.6, C("#ffffff"));
  }));
  const front = layer(() => {
    ell(11, 46, 7, 10, round);
    ell(57, 42, 7, 10, round);
    poly([[10, 37], [20, 40], [34, 38], [48, 35], [58, 33], [60, 51], [54, 53], [12, 57]], (x, y) => {
      const top = 38 - (x - 34) * 0.1, d = y - top;
      if (d < 1.2) return crumb(x, y, 0.98);
      if (d < 3.2) return crumb(x, y, 0.84);
      if (y > 53 - (x - 12) * 0.1) return crumb(x, y, 0.4);
      return crumb(x, y, 0.68);
    });
    poly([[13, 44], [55, 39], [57, 47], [53, 49], [14, 53], [11, 49]], (x, y) => {
      const v = Math.sin(x * 0.55) * 0.5 + Math.sin(x * 0.23 + y * 0.8) * 0.5 + (vn(x * 0.6, y * 0.8) - 0.5) * 1.1;
      const edge = Math.min(y - (44 - (x - 13) * 0.12), (53 - (x - 12) * 0.1) - y);
      let k = 0.62 - v * 0.34 + (edge < 1 ? 0.22 : 0);
      if (h2(PX, PY) > 0.93) k += 0.2;
      return tone(toast, k);
    });
  });
  const herbs = [[18, 29], [26, 22], [31, 28], [39, 19], [44, 27], [50, 23], [57, 30], [23, 34], [41, 33], [34, 17], [52, 34], [15, 36]];
  function herb(x, y, i) {
    const a = i * 1.7, ux = Math.cos(a), uy = Math.sin(a) * 0.6;
    part(() => {
      seg(x - ux * 1.5, y - uy * 1.5, x + ux * 1.5, y + uy * 1.5, 0.5, 1.15, (lx, ly, t, s) => tone(leaf, 0.55 + s * 0.35 + t * 0.2));
      line(x - ux, y - uy, x + ux, y + uy, leaf[3]);
    }, C("#1d5a26"));
  }
  function scene(t, p) {
    draw(back);
    pieces.forEach((L, i) => {
      const b = Math.max(0, Math.sin(p * 2 - i * 0.9)) * 2;
      draw(L, 0, -b, C("#8c2a26"));
    });
    draw(front);
    herbs.forEach((c, i) => {
      const b = Math.max(0, Math.sin(p * 2 - (i % 9) * 0.9)) * 2;
      herb(c[0], c[1] - b, i);
    });
    const gx = 14 + t * 46 / N;
    for (let k = 0; k < 9; k++) fx(gx + k * 0.42, 41 - (gx - 14) * 0.1 - k * 0.14, C(k > 2 && k < 7 ? "#ffffff" : "#fffbd0"));
    if (t % 24 < 8) spark(29, 23, t % 24 < 4 ? 2.4 : 1.4, C("#ffe98a"));
    if ((t + 12) % 24 < 8) spark(50, 28, 1.6, C("#ffe98a"));
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return lobster_roll_hi;
},
function(){
const peacock_chair_hi = (() => {
  // 籐のピーコックチェア
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const cane = R("4a2410 7a3f16 b86b22 dc9838 f6c566 ffe4a0", 18);
  const glow = R("c98a2c f6c566 ffe9a8 fffbe0", 10);
  const dark = R("2c150c 4a2414 6a3418", 8);
  const cush = R("5e1c28 8f2f38 c2484a e2705e f59c7c ffc7a8", 16);
  // 籐の質感。光の帯の位置 band のとき lit 側の色を返す
  function wicker(v, band) { return tone(band ? glow : cane, band ? v * 0.75 + 0.3 : v); }
  function chairBack(band) {
    part(() => {
      for (let i = 0; i < 17; i++) {
        const a = Math.PI * (0.83 + i * 1.34 / 16), cx = 34 + Math.cos(a) * 25, cy = 28 + Math.sin(a) * 22;
        part(() => {
          ell(cx, cy, 4.3, 4.3, (lx, ly, nx, ny, nz) => {
            const d = Math.sqrt(nx * nx + ny * ny), coil = Math.sin(Math.atan2(ny, nx) * 7 + d * 7);
            if (d < 0.3) return tone(dark, 0.3 - nx * 0.4);
            return wicker((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.7 + 0.18 + coil * 0.14, band);
          });
        }, cane[1]);
      }
      ell(34, 28, 25, 22, (x, y, nx, ny) => {
        const dx = x - 34, dy = y - 46, ang = Math.atan2(dy, dx), r = Math.sqrt(dx * dx + dy * dy);
        const u = wrap(ang * 13 / Math.PI, 1), ring = wrap(r / 7, 1);
        const shade = 0.66 - nx * 0.16 - ny * 0.18;
        if (u < 0.26) return wicker(shade + Math.sin(u / 0.26 * Math.PI) * 0.22 - 0.06 + (wrap(r * 0.9, 1) < 0.25 ? -0.2 : 0), band);
        if (ring < 0.17) return wicker(shade - 0.14 + Math.sin(ring / 0.17 * Math.PI) * 0.24 + (wrap(ang * 40, 1) < 0.3 ? -0.18 : 0), band);
        const a = wrap((x + y) / 2.6, 1), b = wrap((x - y) / 2.6, 1);
        const over = (Math.floor((x + y) / 2.6) + Math.floor((x - y) / 2.6)) & 1;
        if (a < 0.28 && (over || b >= 0.28)) return wicker(shade - 0.22 + (a < 0.14 ? 0.1 : 0), band);
        if (b < 0.28) return wicker(shade - 0.34 + (b < 0.14 ? 0.1 : 0), band);
        return tone(dark, 0.35 - ny * 0.2);
      });
    });
    part(() => {
      ell(34, 30, 13, 15, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny, ang = Math.atan2(ny, nx);
        if (d > 0.64) {
          const tw = Math.sin(ang * 26 + d * 14), rim = Math.sin((Math.sqrt(d) - 0.8) / 0.2 * Math.PI);
          return wicker(0.5 - (nx + ny) * 0.25 + tw * 0.16 + rim * 0.14, band);
        }
        if (d > 0.56) return tone(dark, 0.3);
        const row = Math.floor(y / 1.6), f = wrap(y / 1.6, 1), c = wrap((x + (row & 1) * 1.8) / 3.6, 1);
        if (Math.abs(x - 34) < 0.5 || Math.abs(x - 28) < 0.4 || Math.abs(x - 40) < 0.4) return wicker(0.75 - f * 0.2, band);
        return wicker(0.3 + Math.sin(c * Math.PI) * 0.34 + Math.sin(f * Math.PI) * 0.18 - (f < 0.16 ? 0.28 : 0), band);
      });
    });
  }
  const backDim = layer(() => chairBack(false));
  const backLit = layer(() => chairBack(true));
  const front = layer(() => {
    part(() => {
      poly([[21, 48], [47, 48], [42, 54], [41, 56], [48, 62], [20, 62], [27, 56], [26, 54]], (x, y) => {
        const a = wrap((x + y) / 3.2, 1), b = wrap((x - y) / 3.2, 1);
        const side = x < 30 ? 0.74 : x > 39 ? 0.32 : 0.56;
        if (a < 0.24) return tone(cane, side - 0.22);
        if (b < 0.24) return tone(cane, side - 0.3);
        return tone(cane, side + Math.sin(a * Math.PI) * 0.14 + Math.sin(b * Math.PI) * 0.1 - 0.06);
      });
      const braid = (lx, ly) => tone(cane, 0.68 - (lx - 34) * 0.012 + Math.sin((lx + ly * 1.4) * 2.6) * 0.18);
      rect(24, 54, 21, 2, braid);
      rect(20, 61, 29, 2, braid);
      line(24, 54, 33, 54, cane[16]); line(20, 61, 32, 61, cane[16]);
    });
    const arm = (lx, ly, t, s) => tone(cane, 0.62 - s * 0.3 + Math.sin((lx + ly) * 2.4) * 0.14 - (lx - 34) * 0.005);
    part(() => {
      seg(12, 40, 19, 47, 2.5, 2.5, arm); seg(56, 40, 49, 47, 2.5, 2.5, arm);
      line(11, 39, 18, 46, cane[16]); line(57, 39, 50, 46, cane[13]);
      ell(12, 40, 2.6, 2.6, cane); ell(56, 40, 2.6, 2.6, cane);
    });
    part(() => {
      ell(34, 47, 19, 5, (x, y, nx, ny, nz) => tone(cane, 0.5 - nx * 0.22 - ny * 0.3 + Math.sin(Math.atan2(ny, nx) * 40 + ny * 6) * 0.17));
    });
    part(() => {
      ell(34, 44, 14, 4.3, (x, y, nx, ny, nz) => {
        const weave = ((PX + PY) & 2) ? 0.04 : -0.04;
        return tone(cush, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.66 + 0.22 + weave);
      });
      line(25, 43, 31, 42, cush[15]);
      for (let k = -12; k <= 12; k += 1.3) dot(34 + k, 44 + 3.1 * Math.sqrt(Math.max(0, 1 - (k / 13) * (k / 13))), cush[2], 1);
      dot(34, 44, cush[1], 3);
    });
  });
  function scene(t) {
    const sweep = t * 110 / N - 10;
    draw(backDim, 0, 0, 0);
    const s = backLit.d, d = T.d;
    for (let y = backLit.y0; y <= backLit.y1; y++) {
      const ly = (y + 0.5) / Z - 2.5;
      for (let x = backLit.x0; x <= backLit.x1; x++) {
        const i = y * D + x;
        if (!s[i]) continue;
        const e = Math.abs((x + 0.5) / Z - 2.5 + ly * 0.6 - sweep);
        if (e < 3.5 || (e < 5.5 && ((x + y) & 1))) d[i] = s[i];
      }
    }
    draw(front);
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return peacock_chair_hi;
},
function(){
const ad_balloon_hi = (() => {
  // アドバルーン
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wall = R("4e4a5c 77737f 98949c aaa6ab c4c0c2 d9d6cf", 14);
  const ledge = R("8a847f b9b2ad e9e4da faf7ef", 10);
  const red = R("4a0c20 7d1b30 b9262f e6423a ff7a5c ffc0a0", 18);
  const white = R("7e789a a9a3bd d6d1de f4efec ffffff", 16);
  const cloth = R("a99ca0 cfc4bd f3ecdf ffffff", 14);
  const wood = R("4a2a1c 8a5a3a c48a55 e8b878", 10);
  const glass = R("2c2e4c 4b4f72 8fb4d8 d8f0ff", 10);
  const roof = layer(() => {
    part(() => {
      rect(9, 55, 50, 8, (x, y, u, v) => {
        let k = x < 14 ? 0.92 : x > 52 ? 0.26 : 0.6;
        k += (vn(x * 1.3, y * 1.3) - 0.5) * 0.16 - v * 0.14;
        if (wrap(y - 55, 2.7) < 0.35) k -= 0.14;
        return tone(wall, k);
      });
      rect(7, 52, 54, 3, (x, y, u, v) => tone(ledge, v < 0.3 ? 0.98 : v < 0.7 ? 0.72 - u * 0.2 : 0.3));
      for (let x = 15; x < 52; x += 9) {
        rect(x, 57, 5, 4, (lx, ly, u, v) => {
          if (u > 0.45 && u < 0.56) return ledge[2];
          if (v < 0.24) return glass[7];
          return tone(glass, (u + v > 0.55 && u + v < 0.8) ? 0.7 : 0.34 - v * 0.2);
        });
        rect(x, 61, 5, 1, ledge[6]);
      }
    });
    for (let x = 9; x <= 59; x += 6) line(x, 48, x, 51.5, C("#6d6a7c"), 2);
    line(9, 48, 59, 48, C("#b8b6c4"), 2);
    line(9, 50, 59, 50, C("#8a879a"));
    part(() => {
      rect(30, 48, 9, 4, (x, y, u, v) => tone(wood, v < 0.25 ? 0.85 : 0.45 - u * 0.2 + Math.sin(x * 4) * 0.08));
      dot(31, 50, wood[1]); dot(37, 50, wood[1]);
    });
  });
  const body = layer(() => {
    part(() => { ell(34, 30, 4, 3, red); ell(34, 31.6, 4.4, 1.1, red); });
    part(() => {
      ell(34, 17, 15, 14, (x, y, nx, ny) => {
        const u = Math.asin(clamp(nx / Math.sqrt(Math.max(0.05, 1 - ny * ny)), -1, 1));
        const g = (u / Math.PI + 0.5) * 5, stripe = Math.floor(g) % 2, f = wrap(g, 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.14;
        if (f < 0.07) v -= 0.14; else if (f < 0.16) v += 0.08;
        if (nx * 0.7 + ny * 0.7 > 0.72) v += 0.1;
        v += (vn(x * 0.9, y * 0.9) - 0.5) * 0.06;
        return tone(stripe ? white : red, v);
      });
      ell(27, 10, 2.6, 3.2, (x, y, nx, ny) => (nx * nx + ny * ny < 0.45 ? white[15] : ((PX + PY) & 1 ? white[14] : 0)));
      dot(26, 15, C("#ffd9cc"), 3);
    });
    part(() => { ell(34, 3.4, 2, 1.1, red); });
  });
  function rope(x0, y0, x1, y1, c, sag) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const q = k / 8, x = x0 + (x1 - x0) * q + Math.sin(q * Math.PI) * sag, y = y0 + (y1 - y0) * q;
      line(px, py, x, y, c, 2);
      px = x; py = y;
    }
  }
  function scene(t, p) {
    const sw = 3 * Math.sin(p), by = 17 + Math.sin(p * 2);
    draw(roof);
    rope(34 + sw - 12, by + 8, 25, 49, C("#5a3b30"), -sw * 0.3);
    rope(34 + sw + 12, by + 8, 43, 49, C("#5a3b30"), -sw * 0.3);
    rope(34 + sw, by + 14, 34, 49, C("#8a6650"), -sw * 0.4);
    const mid = ly => {
      const y = ly - by - 17, u = 1 - y / 22;
      return 34 + sw * u + Math.sin(p * 2 - y * 0.45) * (0.6 + y * 0.09);
    };
    part(() => {
      scan(20, by + 16.5, 48, by + 33.5, (lx, ly) => {
        const y = ly - by - 17;
        if (y < -0.5 || y > 16.5) return 0;
        const d = lx - mid(ly), sh = Math.cos(p * 2 - y * 0.45);
        if (Math.abs(d) > 6.5) return 0;
        let v = 0.62 + sh * 0.3 - d * 0.015 + (((PX + PY * 2) & 3) === 0 ? -0.07 : 0);
        if (Math.abs(d) > 4.4) return tone(red, v * 0.72 - (d > 0 ? 0.14 : 0));
        if (Math.abs(d) > 3.7) return tone(cloth, v - 0.3);
        return tone(cloth, v);
      });
      for (const y of [0, 16]) {
        const m = mid(by + 17 + y);
        seg(m - 7, by + 17 + y, m + 7, by + 17 + y, 0.9, 0.9, wood);
        ell(m - 7.2, by + 17 + y, 1, 1.2, wood); ell(m + 7.2, by + 17 + y, 1, 1.2, wood);
      }
    });
    draw(body, sw, by - 17);
    const wx = (t * 2) % 48;
    const wind = C("#bfe0f5"), wind2 = C("#ffffff");
    if (wx < 24) for (let k = 0; k < 12; k++) fx(3 + wx / 3 + k * 0.45, 22 + Math.sin(k * 0.5) * 0.7, k > 7 ? wind2 : wind);
    if (wx >= 20) for (let k = 0; k < 10; k++) fx(48 + (wx - 20) / 3 + k * 0.45, 37 + Math.sin(k * 0.55) * 0.7, k > 6 ? wind2 : wind);
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return ad_balloon_hi;
},
function(){
const snowy_onsen_town_hi = (() => {
  // 雪の温泉街の夕べ
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const sky = R("23245a 2b2c62 44387a 6d4a8a a8628a e08a78 f6b078 ffd09a", 28);
  const rock = R("3e4278 555a92 6b6fa8 8a8ec4", 12);
  const snow = R("8e96c8 b9c2e8 d9def8 f2f4ff ffffff", 14);
  const water = R("161e42 26345f 384a80 56669e 8c9ad0", 14);
  const plank = R("24121a 3e221c 48261f 6a3b2c 8e5638 b0734a", 14);
  const warm = R("a5622e d98a44 ffc457 ffeb9a fffbe0", 12);
  const verm = R("5a1020 8c1f2a c22c2c d8362f ff7450 ffaa80", 14);
  const mist = R("8a86b4 b7b4d8 e9e6f8 ffffff", 10);
  function house(x, y, w, h, flip) {
    part(() => {
      rect(x, y, w, h, (lx, ly) => {
        const side = flip ? lx < x + 2.6 : lx > x + w - 3.6;
        let v = (side ? 0.26 : 0.56) + (vn(lx * 0.5, ly * 3) - 0.5) * 0.2;
        if (wrap(lx - x, 1.8) < 0.45) v -= 0.16;
        return tone(plank, v);
      });
      for (let k = x + 2; k < x + w - 2; k += 6) {
        const win = (yy, lo) => {
          rect(k - 0.5, yy - 0.5, 5, 5, plank[2]);
          rect(k, yy, 4, 4, (lx, ly, u, v) => {
            if (Math.abs(u - 0.5) < 0.07 || Math.abs(v - 0.5) < 0.07) return warm[0];
            if (Math.abs(u - 0.25) < 0.035 || Math.abs(u - 0.75) < 0.035) return warm[4];
            return tone(warm, lo - Math.hypot(u - 0.5, v - 0.5) * 0.45);
          });
        };
        win(y + 3, 1.02);
        if (h > 14) win(y + 11, 0.86);
      }
      rect(x, y + 8, w, 2, (lx, ly, u, v) => tone(plank, v < 0.4 ? 0.92 : 0.6));
      for (let k = x + 1; k < x + w; k += 2.4) line(k, y + 7, k, y + 8, plank[9]);
    });
    part(() => {
      poly([[x - 3, y + 1], [x + 3, y - 6], [x + w - 4, y - 6], [x + w + 2, y + 1]], (lx, ly, u, v) => tone(snow, 0.98 - v * 0.3 - u * 0.18 + (vn(lx * 0.8, ly * 1.3) - 0.5) * 0.2));
      poly([[x - 3, y + 1], [x + w + 2, y + 1], [x + w + 1, y - 1], [x - 2, y - 1]], (lx, ly) => tone(snow, 0.42 + Math.sin(lx * 1.9) * 0.1));
      line(x + 3, y - 6, x + w - 4, y - 6, snow[13]);
      rect(x - 2, y + 2, w + 3, 1, plank[1]);
      for (let k = x - 1; k < x + w + 1; k += 2.7) seg(k, y + 1.2, k, y + 2.6 + (h2(k * 7, y) > 0.5 ? 0.8 : 0), 0.45, 0.2, snow[10]);
    });
  }
  const bg = layer(() => {
    rect(5, 5, 58, 58, (x, y) => tone(sky, clamp((y - 6) / 30, 0, 1)));
    for (let i = 0; i < 16; i++) dot(7 + h2(i, 3) * 54, 6 + h2(i, 9) * 11, sky[i % 3 ? 12 : 26], i % 4 ? 1 : 2);
    const shade = (lx, ly) => tone(rock, 0.72 - (ly - 16) * 0.022 + (vn(lx * 0.35 + ly * 0.3, ly * 0.2) - 0.5) * 0.6);
    poly([[5, 33], [16, 20], [24, 27], [36, 14], [49, 28], [55, 23], [62, 31], [62, 38], [5, 38]], shade);
    const cap = (lx, ly) => tone(snow, 0.9 - (lx - 30) * 0.008 + (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.3);
    poly([[16, 20], [21, 26], [17, 25], [14, 27], [11, 26]], cap);
    poly([[36, 14], [43, 22], [39, 21], [36, 25], [33, 21], [28, 23]], cap);
    poly([[36, 14], [43, 22], [39, 21], [37.5, 24]], (lx, ly) => tone(snow, 0.45 + (vn(lx, ly) - 0.5) * 0.3));
    poly([[55, 23], [59, 27], [56, 26], [53, 28], [52, 26]], cap);
    for (let i = 0; i < 26; i++) {
      const x = 6 + i * 2.2, y = 34.5 + h2(i, 5) * 2.4, hh = 3 + h2(i, 8) * 2.5;
      poly([[x, y - hh], [x + 1.6, y + 3], [x - 1.6, y + 3]], (lx, ly) => (ly < y - hh * 0.45 && h2(PX, PY) > 0.45 ? snow[5] : rock[0]));
    }
  });
  const town = layer(() => {
    house(5, 30, 16, 18, false);
    house(48, 28, 15, 20, true);
    house(22, 30, 10, 10, false);
    part(() => {
      const bank = (lx, ly) => tone(snow, 0.88 - (ly - 47) * 0.028 + (vn(lx * 0.45, ly * 0.7) - 0.5) * 0.3);
      poly([[5, 48], [14, 47], [23, 50], [18, 55], [12, 62], [5, 62]], bank);
      poly([[62, 47], [52, 47], [45, 50], [50, 55], [56, 62], [62, 62]], (lx, ly) => tone(snow, 0.66 - (ly - 47) * 0.028 + (vn(lx * 0.45, ly * 0.7) - 0.5) * 0.3));
      line(6, 49, 21, 50, snow[13]); line(50, 49, 62, 48, snow[11]);
      for (const [x, y] of [[20, 55], [14, 60], [49, 56], [54, 61]]) ell(x, y, 2, 1.3, rock);
    });
    part(() => {
      const top = x => 42 + Math.pow((x - 34) / 17, 2) * 6;
      scan(15.5, 36, 52.5, 51.5, (lx, ly) => {
        const d = ly - top(lx);
        if (d >= -0.5 && d < 2.5) return d < 0.1 ? verm[11] : d > 1.8 ? verm[3] : tone(verm, wrap(lx, 2.2) < 0.4 ? 0.3 : 0.66);
        if (d >= -5.5 && d < -4.4) return d < -5 ? verm[11] : verm[7];
        if (d >= -5 && d < 0 && wrap(lx - 16, 3) < 0.6) return verm[5];
        return 0;
      });
      for (let x = 16; x <= 52; x++) {
        if (x % 6 !== 4) continue;
        const y = top(x);
        rect(x, y - 6, 2, 6, (lx, ly, u) => tone(verm, 0.75 - u * 0.5));
        ell(x + 0.5, y - 6.8, 1.5, 1.4, warm);
        dot(x + 0.5, y - 8.2, snow[13], 3);
      }
      rect(19, 49, 3, 6, verm); rect(47, 49, 3, 6, verm);
      line(19, 51, 22, 54, verm[2]); line(47, 54, 50, 51, verm[2]);
    });
    part(() => {
      rect(10, 51, 1, 7, plank[1]);
      ell(10, 50, 1.8, 2.3, warm);
      line(10, 48, 10, 52, warm[1]);
      poly([[7.5, 48], [10, 46], [12.5, 48]], snow);
    });
  });
  function scene(t, p) {
    draw(bg, 0, 0, 0);
    rect(5, 38, 58, 25, (x, y) => {
      const w = Math.sin(y * 1.9 + Math.sin(x * 0.4) * 1.5 + x * 0.12 - p * 2);
      const base = 0.46 - (y - 38) * 0.011;
      if (w > 0.86) return tone(water, base + 0.42);
      if (w > 0.6) return tone(water, base + 0.14);
      return tone(water, base + w * 0.08);
    });
    for (let y = 46; y < 62; y += 1.4) {
      const o = Math.sin(p * 2 + y * 0.8) * 1.2, w = 4 - ((y * 5) % 3) * 0.6;
      line(25 + o, y, 25 + o + w, y, warm[y < 53 ? 6 : 3]);
      line(41 - o, y + 0.6, 41 - o + w - 1, y + 0.6, warm[y < 53 ? 4 : 2]);
    }
    draw(town);
    for (const k of [7, 13, 50, 56]) {
      const y = k < 30 ? 33 : 31;
      if ((t + k) % 24 < 3) rect(k + (k < 30 ? 0 : 0), y, 4, 1, warm[9]);
    }
    [[30, 52, 0], [39, 56, 16], [56, 27, 32], [13, 28, 8]].forEach((s, n) => {
      const k = (t + s[2]) % N;
      if (k >= N * 0.8) return;
      const y = s[1] - k * 14 / N, x = s[0] + Math.sin(k * Math.PI * 4 / N) * 2;
      const r = 1.4 + k * 2.4 / N, fade = k / N;
      const puff = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (lx, ly, nx, ny) => {
        const q = nx * nx + ny * ny, b = B4[(PY & 3) * 4 + (PX & 3)] / 16;
        if (b < fade * 0.8 || (q > 0.55 && b < q - 0.2 + fade)) return 0;
        return tone(mist, 0.82 - ny * 0.25 - nx * 0.15 - fade * 0.4 + (vn(lx + n * 7, ly + t * 0.2) - 0.5) * 0.4);
      });
      puff(x, y, r + 0.8, r);
      puff(x + 2, y - 2, r * 0.85, r * 0.75);
      puff(x - 1.6, y - 1, r * 0.6, r * 0.6);
    });
    for (let i = 0; i < 46; i++) {
      const big = i % 5 === 0;
      const x = 6 + (i * 23) % 56, y = 6 + wrap((i * 37) % 56 + t * (i % 3 === 0 ? 2 : 1) * 56 / N, 56);
      const xx = clamp(x + Math.sin(p * 2 + i) * 1.2, 5, 61.5);
      fx(xx, y, snow[13], big ? 3 : i % 2 ? 2 : 1);
      if (big && y < 61) { fx(xx + 0.8, y, snow[9], 1); fx(xx - 0.8, y, snow[9], 1); }
    }
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return snowy_onsen_town_hi;
},
function(){
const antlion_pit_hi = (() => {
  // 蟻地獄のくぼみ
  const S = 68, PAD = 0;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const sand = R("3a2016 4a2a1c 6e4424 8a5a2c b07c3c d0a052 e8c270 f8dc94 fff0bc", 26);
  const jawC = R("2e100c 4a1a14 6a2c20 8c3a24 b85a30 d87040 f0a060 ffd0a0", 18);
  const headC = R("26100c 4a2418 6a3422 8c4a2c b06a3c d89460", 16);
  const stone = R("4a3c42 6e5a58 9a8a80 c8bcae eae2d4", 10);
  const grit = (lx, ly, v) => {
    const h = h2(PX, PY);
    return tone(sand, v + (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.1 + (h > 0.9 ? 0.13 : h < 0.1 ? -0.12 : 0));
  };
  const ground = layer(() => {
    part(() => {
      ell(34, 42, 29, 18, (x, y, nx, ny) => grit(x, y, 0.36 - nx * 0.1));
      ell(34, 37, 29, 18, (x, y, nx, ny) => {
        const rip = Math.sin(y * 1.7 + Math.sin(x * 0.28) * 1.8);
        let v = 0.74 - nx * 0.08 - ny * 0.05 + (rip > 0.7 ? 0.1 : rip < -0.8 ? -0.09 : 0);
        if (ny > 0.72) v -= 0.12;
        return grit(x, y, v);
      });
    }, C("#8a5a2c"));
    ell(34, 36, 23, 14, (x, y, nx, ny) => {
      const d = Math.sqrt(nx * nx + ny * ny), far = ny < 0 ? 1 : 0;
      if (d > 0.93) return grit(x, y, ny > 0 ? 0.92 : 0.5);
      let v = d * 0.62 + (nx * 0.14 + ny * 0.24) + 0.05 - far * 0.05;
      const ray = Math.sin(Math.atan2(ny * 1.6, nx) * 26 + vn(x * 0.4, y * 0.4) * 5);
      const ring = Math.sin(d * 24 + vn(x * 0.25, y * 0.25) * 4);
      v += ray * 0.04 * d + (ring > 0.8 ? 0.07 : 0);
      return grit(x, y, v);
    });
  });
  const jawHead = layer(() => {
    part(() => {
      ell(34, 41, 8, 4.5, (x, y, nx, ny, nz) => tone(headC, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.16 + (Math.abs(wrap(y, 1.7) - 0.85) < 0.25 ? -0.1 : 0) + (h2(PX, PY) > 0.92 ? 0.14 : 0)));
      line(34, 37.5, 34, 40, headC[2]);
      for (const ex of [31, 37]) { ell(ex, 38.8, 1.3, 1.3, C("#14080a")); dot(ex - 0.4, 38.3, C("#ffffff")); }
      for (let k = -6; k <= 6; k += 2) line(34 + k, 37.4 + Math.abs(k) * 0.15, 34 + k * 1.15, 36.2 + Math.abs(k) * 0.2, headC[12]);
    });
  });
  function scene(t, p) {
    draw(ground);
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI * 2 / 24 + (i % 3) * 0.17;
      const k = ((t * 2 + i * 13) % N) / N;
      for (let j = 0; j < 6; j++) {
        const r = 1 - Math.min(0.92, k * 0.8 + j * 0.028);
        dot(34 + Math.cos(a) * 22 * r, 36 + Math.sin(a) * 13 * r + (1 - r) * 3, sand[j > 4 ? 25 : j > 2 ? 23 : j > 0 ? 20 : 17], j > 2 ? 2 : 1);
      }
    }
    const open = 0.5 + 0.5 * Math.sin(p * 2);
    const rise = Math.max(0, Math.sin(p)) * 3;
    for (const s of [-1, 1]) {
      part(() => {
        const bx = 34 + s * 4, by = 40 - rise;
        const mx = 34 + s * (8 + open * 4), my = 32 - rise;
        const tx = 34 + s * (1 + open * 8), ty = 22 - rise + open * 2;
        const shell = (lx, ly, tt, q) => tone(jawC, 0.45 - q * s * -0.28 + tt * 0.08 + (wrap(tt * 7, 1) < 0.14 ? -0.14 : 0));
        seg(bx, by, mx, my, 2.9, 2.3, shell);
        seg(mx, my, tx, ty, 2.3, 0.55, shell);
        seg(mx - s * 1, my, mx - s * 5, my - 2, 1.1, 0.35, jawC);
        seg(tx + s * 1.6, ty + 5, tx - s * 1.4, ty + 4, 0.7, 0.25, jawC);
        line(bx, by - 2, mx - s, my - 1, jawC[12]);
        line(mx - s, my - 1, tx, ty, jawC[15]);
      });
    }
    draw(jawHead, 0, -rise);
    ell(34, 45, 10, 3, (x, y) => (y >= 43 + Math.sin(x * 0.9) - (rise > 1 ? 0 : 1) ? grit(x, y, 0.5 + (y - 43) * 0.07) : 0));
    part(() => { ell(12, 46, 3, 2, stone); ell(55, 30, 2.4, 1.8, stone); });
    part(() => { ell(51, 50, 2, 1.5, sand); ell(19, 52, 1.6, 1.1, stone); });
    const k = (t * 2) % N;
    fx(18 + k / 6, 24 + k / 5, sand[23], 3);
    fx(52 - k / 7, 26 + k / 6, sand[21], 3);
    fx(17 + k / 6, 22.8 + k / 5, sand[19], 1);
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return antlion_pit_hi;
}
]);
