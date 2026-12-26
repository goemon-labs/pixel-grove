window.pixelBatch("5931-hi",[
function(){
const ship_chest_hi = (() => {
  // 船乗りの鉄金具箪笥　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const KEYAKI = ramp("#3a160c", "#64280f", "#903e16", "#bc621f", "#e8963e");
  const IRON = ramp("#0e0c14", "#1f1e2c", "#353648", "#545872", "#8a90ac");
  function scene(f, t, ph) {
    const op = t < 0.35 ? 0 : t < 0.55 ? ease((t - 0.35) / 0.2) : t < 0.82 ? 1 : 1 - ease((t - 0.82) / 0.16);
    const spin = ease(t / 0.33) * Math.PI;
    keep("chest", () => {
      part(() => { B(9, 55, 11, 7, IRON, 1); B(48, 55, 11, 7, IRON, 1); });
      part(() => {
        B(6, 10, 56, 47, KEYAKI, 2, { m: wood(0.24), b: -0.02 });
        for (const k of [[13, 19, 3], [46, 53, 2.4], [30, 14, 2]]) for (let r = k[2]; r > 0; r -= 0.8) for (let a = 0; a < 40; a++) D(k[0] + Math.cos(a / 40 * TAU) * r * 1.9, k[1] + Math.sin(a / 40 * TAU) * r * 0.6, 0.25, KEYAKI[r % 1.6 < 0.8 ? 3 : 6]);
        R(8, 24, 52, 2, KEYAKI[1]); R(8, 26, 52, 0.8, KEYAKI[10]);
        R(33, 27, 2, 28, KEYAKI[1]); R(35, 27, 0.8, 28, KEYAKI[10]);
      });
      // 透かし金具
      const iron = (x, y, w, h) => part(() => {
        B(x, y, w, h, IRON, 1, { m: mottle(1.6, 0.18), b: 0.04 });
        const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
        if (h > 5.5) {
          for (const s of [[-3.2, -1.6], [3.2, -1.6], [-3.2, 1.6], [3.2, 1.6]]) if (Math.abs(s[0]) < w / 2) { D(cx + s[0] * (w / 13), cy + s[1] * (h / 8), 1.1, KEYAKI[4]); D(cx + s[0] * (w / 13) + 0.5, cy + s[1] * (h / 8) + 0.5, 0.5, KEYAKI[7]); }
          P([[cx, cy - 1.8], [cx + 1.6, cy], [cx, cy + 1.8], [cx - 1.6, cy]], KEYAKI[3]);
        }
        for (const p of [[x + 1, y + 1], [x + w - 2, y + 1], [x + 1, y + h - 2], [x + w - 2, y + h - 2]]) { D(p[0], p[1], 0.8, IRON[11]); D(p[0] + 0.35, p[1] + 0.35, 0.35, IRON[3]); }
      });
      iron(6, 10, 13, 8); iron(49, 10, 13, 8); iron(6, 49, 13, 8); iron(49, 49, 13, 8);
      iron(24, 10, 20, 5); iron(6, 23, 8, 6); iron(54, 23, 8, 6);
      for (const x of [19, 49]) part(() => {
        B(x - 6, 17, 13, 3, IRON, 1, { b: 0.1 });
        for (let a = 0; a <= 20; a++) D(x + Math.cos(a / 20 * Math.PI) * 3.2, 20 + Math.sin(a / 20 * Math.PI) * 2.4, 0.7, IRON[a < 10 ? 6 : 10]);
        D(x - 5, 18, 0.7, IRON[12]); D(x + 5, 18, 0.7, IRON[12]);
      });
      part(() => {
        E(20, 40, 11, 11, IRON, { b: 0.05, m: mottle(1.4, 0.16) });
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.39; D(20 + Math.cos(a) * 9.6, 40 + Math.sin(a) * 9.6, 0.8, IRON[12]); }
        E(20, 40, 8, 8, IRON, { b: -0.2 });
      });
    });
    for (let k = 0; k < 4; k++) {
      const a = spin + k * Math.PI / 4, c = k === 0 ? GOLD[9] : IRON[9];
      L(20 - Math.cos(a) * 7, 40 - Math.sin(a) * 7, 20 + Math.cos(a) * 7, 40 + Math.sin(a) * 7, c, 2);
    }
    keep("hub", () => {
      part(() => { E(20, 40, 3.6, 3.6, GOLD, { s: 0.35 }); E(20, 39.4, 0.9, 0.9, INK); R(19.6, 40, 0.9, 2.2, INK); });
      part(() => {
        R(38, 30, 18, 22, IRON[0]);
      });
    });
    if (op > 0) {
      keep("gold", () => {
        R(40, 32, 14, 18, (lx, ly, x, y) => tone(KEYAKI, 0.5 - (ly - 32) * 0.02, x, y));
        for (const q of [[47, 47.6, 7, 3.4], [44, 44, 3.2, 3.2], [50, 43, 3.6, 3.6], [47, 41.4, 2.6, 1.8]]) part(() => { E(q[0], q[1], q[2], q[3], GOLD, { s: 0.35, m: grain(0.16) }); });
        for (const q of [[43, 46], [48, 45], [51, 47], [46, 49]]) part(() => E(q[0], q[1], 1.8, 1.1, GOLD, { b: 0.12 }));
        R(40, 38, 14, 1.2, KEYAKI[2]);
        part(() => { E(46, 35.4, 3, 2.5, GOLD, { b: 0.08 }); R(44, 32.6, 4.4, 1.2, GOLD[4]); });
      });
    }
    const dw = 18 - op * 13, x1 = 55, x0 = x1 - dw + 1, skew = op * 3;
    part(() => {
      P([[x0 - 0.4, 30 - skew], [x1 + 0.4, 29.6], [x1 + 0.4, 51.4], [x0 - 0.4, 51 + skew]], KEYAKI, { v: 0.62, g: 0.2, e: 1.2, m: wood(0.2, true) });
      for (const y of [33, 46]) {
        B(x0, y, dw, 3, IRON, 0, { b: 0.06 });
        for (let i = x0 + 2; i < x1; i += 4) D(i, y + 1, 0.55, IRON[12]);
      }
      E(x0 + 3, 41, 2, 2.7, IRON, { s: 0.3 });
      E(x0 + 3, 41, 0.8, 1.2, GOLD);
    });
    if (op > 0.6) {
      const k = f % 8 < 4 ? 2 : 3;
      spark(42, 33, k, GOLD[9]);
      if (f % 12 < 6) spark(46, 41, 1.2, GOLD[12]);
    }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return ship_chest_hi;
},
function(){
const jelly_pouch_hi = (() => {
  // 飲むゼリーのパウチ　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const FOIL = ramp("#5a6084", "#8a92b0", "#bcc4da", "#e6ecf6", "#ffffff");
  const LEAF = ramp("#12462e", "#1e7442", "#35a452", "#6cd068", "#c6f29a");
  const FRUIT = ramp("#8c2f10", "#cc5418", "#f67e24", "#ffaa40", "#ffdc80");
  function scene(f, t, ph) {
    const sq = ease(Math.sin(ph) * 1.4);
    const lip = sq * 3;
    const half = (y) => {
      const u = (y - 22) / 39;
      let w = u < 0.12 ? 9 + u / 0.12 * 7 : 16 - (u > 0.9 ? (u - 0.9) * 14 : 0);
      w -= sq * 6 * Math.max(0, 1 - Math.abs(u - 0.5) / 0.3);
      return w;
    };
    part(() => {
      shape(17, 22, 51, 61.6, (lx, ly, x, y) => {
        const w = half(Math.min(61, ly));
        const u = (lx - 34) / w;
        if (Math.abs(u) > 1) return 0;
        const curve = 3 * (1 - u * u);
        const green = ly > 31 + curve && ly < 51 + curve;
        const trim = Math.abs(ly - 31 - curve) < 0.7 || Math.abs(ly - 51 - curve) < 0.7;
        let v = 0.6 - u * 0.2;
        if (Math.abs(u + 0.56) < 0.13) v += 0.3;
        if (Math.abs(u + 0.34) < 0.04) v += 0.18;
        if (u > 0.86) v += 0.16; else if (u > 0.55) v -= 0.14;
        v += (nz(lx * 0.45 + ly * 0.12, ly * 0.16) - 0.5) * 0.22;
        const dent = sq * Math.max(0, 1 - Math.abs(ly - 43) / 11);
        v += dent * (Math.sin((ly + u * u * 8) * 0.9) * 0.24 - 0.04);
        if (ly > 57) v += (Math.floor(lx / 1.4) % 2 ? 0.14 : -0.22);
        if (trim) return tone(FOIL, v + 0.14, x, y);
        return tone(green ? LEAF : FOIL, v, x, y);
      });
    });
    part(() => {
      E(34, 43, 7 - sq * 2, 7, FRUIT, { s: 0.3, m: mottle(1.8, 0.16) });
      for (const q of [[-2, 1], [2, 3], [0, -2], [3, 0], [-3, -2]]) D(34 + q[0] * (1 - sq * 0.3), 43 + q[1], 0.3, hx("#ffdc80"));
      S(34, 37, 34.6, 34.6, 0.6, 0.5, WOOD);
      P([[34.6, 36], [37, 33.4], [41.4, 34], [38.4, 36.8]], LEAF, { v: 0.72 });
      L(35.4, 35.8, 39.6, 34.6, hx("#12462e"));
      D(31.4 + sq, 40.6, 1, hx("#ffffff")); D(32.8 + sq, 39.6, 0.5, hx("#ffffff"));
    });
    if (sq > 0.3) {
      const c = FOIL[1];
      L(23 + sq * 5, 38, 27 + sq * 2, 43, c, 2);
      L(45 - sq * 5, 38, 41 - sq * 2, 43, c, 2);
      L(24 + sq * 5, 50, 28 + sq * 2, 47, c, 2);
      L(44 - sq * 5, 50, 40 - sq * 2, 47, c, 2);
      for (const s of [-1, 1]) for (const dy of [-6, 0, 6]) {
        const x = 34 + s * (20 + (1 - sq) * 2);
        L(x, 43 + dy, x + s * 4.4, 43 + dy * 1.3, hx("#56b8f0"), 2);
      }
    }
    keep("cap", () => {
      part(() => {
        CY(28, 14, 12, 9, FOIL, { b: 0.04 });
        for (let x = 29; x < 40; x += 2) L(x, 14.4, x, 19, FOIL[x < 35 ? 7 : 2]);
        CY(26, 20, 16, 3.2, FOIL, { b: 0.06 });
      });
      part(() => { E(34, 13.6, 6, 2.2, FOIL, { b: 0.08 }); E(34, 13.4, 3.6, 1.2, FOIL, { b: -0.34 }); });
    });
    if (lip > 0.2) {
      part(() => {
        E(34, 12.6 - lip, 2.6 + lip * 0.6, 1 + lip, FRUIT, { s: 0.4 });
        D(32.6, 11.8 - lip * 1.3, 0.7, hx("#ffffff"));
        D(35.6, 13 - lip * 0.6, 0.45, hx("#ffdc80"));
      });
    }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return jelly_pouch_hi;
},
function(){
const sand_mill_toy_hi = (() => {
  // 砂で回る水車玩具　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const SAND = ramp("#96681e", "#c8962e", "#e8bc4a", "#ffda78", "#fff2b4");
  const FUN = ramp("#560c1c", "#94162a", "#cc2a32", "#f04c3c", "#ff8a6a");
  const VANE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  function scene(f, t, ph) {
    const cx = 37, cy = 40;
    keep("frame", () => {
      part(() => {
        CY(8, 14, 5, 42, WOOD, { m: wood(0.2, true) }); CY(55, 14, 5, 42, WOOD, { m: wood(0.2, true), b: -0.06 });
        E(10, 13, 3.5, 3.5, WOOD, { s: 0.3 }); E(57, 13, 3.5, 3.5, WOOD, { s: 0.3 });
      });
      part(() => { CY(12, 15, 44, 3.6, WOOD, { h: true, m: wood(0.2), b: 0.08 }); });
      part(() => {
        P([[18, 8], [48, 8], [36, 21], [30, 21]], (lx, ly, x, y) => {
          const w = 15 - (ly - 8) * 0.92, n = (lx - 33) / w;
          return tone(FUN, 0.66 - n * 0.26 - n * n * 0.14 + (Math.abs(n + 0.45) < 0.1 ? 0.24 : 0) - (ly - 8) * 0.008, x, y);
        });
        CY(30, 20.4, 6.4, 4, FUN);
      });
      part(() => { E(33, 8, 15, 3, FUN, { b: 0.12 }); E(33, 8.2, 12.4, 2, SAND, { m: grain(0.4) }); E(32, 7.4, 5, 1.2, SAND, { b: 0.2, m: grain(0.3) }); });
      part(() => CY(37, 38, 19, 4, WOOD, { h: true, b: -0.04 }));
    });
    part(() => {
      for (let k = 0; k < 6; k++) {
        const a = t * TAU + k * TAU / 6;
        const c = Math.cos(a), s = Math.sin(a), x = cx + c * 9, y = cy + s * 9;
        S(cx, cy, x, y, 1.4, 1.4, VANE, { b: -0.14 });
        part(() => {
          P([[x, y], [x + c * 3.4, y + s * 3.4], [x + c * 3.4 - s * 6, y + s * 3.4 + c * 6], [x - s * 4, y + c * 4]], VANE, { v: 0.6 + (c * -0.2 + s * -0.24), g: 0.16, e: 1 });
          L(x + c * 1.6, y + s * 1.6, x + c * 1.6 - s * 4.4, y + s * 1.6 + c * 4.4, VANE[9]);
        });
      }
      part(() => {
        E(cx, cy, 5.2, 5.2, VANE, { s: 0.3 });
        E(cx, cy, 2.2, 2.2, GOLD, { s: 0.4 });
        for (let k = 0; k < 4; k++) { const a = t * TAU + k * TAU / 4; D(cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6, 0.55, VANE[12]); }
      });
    });
    part(() => shape(30.6, 24, 33.4, 33, (lx, ly, x, y) => {
      const s = h2(x, Math.floor(y - f * 3) + 960);
      return s > 0.86 ? 0 : tone(SAND, 0.68 - (lx - 32) * 0.16 + (s - 0.4) * 0.5, x, y);
    }));
    for (const s of [-1, 1]) { G(32 + s * (3 + f % 4), 31 + f % 4, SAND[9]); G(32 + s * (2 + (f + 2) % 4), 29 + (f + 2) % 4, SAND[11], 1); }
    for (let k = 0; k < 16; k++) {
      const u = ((f * 2 + k * 5) % 24) / 24;
      G(28 - u * 5 + (k % 3), 34 + u * u * 20, SAND[k % 2 ? 7 : 10], k % 3 ? 1 : 2);
      G(27 - u * 3 + (k % 4) * 0.7, 36 + u * u * 17, SAND[5], 1);
    }
    keep("tray", () => {
      part(() => {
        P([[13, 56], [21, 52], [27, 47], [33, 51], [44, 54], [52, 56]], (lx, ly, x, y) => {
          const h = h2(x, y);
          if (h > 0.93) return SAND[12];
          return tone(SAND, 0.68 - (lx - 27) * 0.012 + (lx > 27 ? -0.08 : 0.06) + (h - 0.5) * 0.3, x, y);
        });
        L(27, 47.4, 30, 55, SAND[4]);
      });
      part(() => {
        P([[6, 55], [62, 55], [57, 62], [11, 62]], WOOD, { v: 0.54, g: 0.16, e: 1.2, m: wood(0.22) });
        R(7, 55, 55, 1.2, WOOD[11]);
        for (const x of [13, 55]) D(x, 58.6, 0.8, GOLD[9]);
      });
    });
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return sand_mill_toy_hi;
},
function(){
const drone_race_gate_hi = (() => {
  // ドローン競走の光る門　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const HULL = RED;
  function scene(f, t, ph) {
    const blink = Math.floor(f / 6) % 2;
    const glow = (blink ? ["#c6f2ff", "#56b8f0", "#2f7cd0"] : ["#fff6b8", "#ffd048", "#e0a022"]).map(hx);
    const dx = 34 - 14 * Math.cos(ph), front = Math.sin(ph) >= 0;
    const drone = (s) => {
      const y = 34 - Math.sin(ph) * 3 + Math.sin(ph * 2) * 2;
      rot(front ? 0.28 : -0.22, dx, y, () => {
        part(() => {
          S(dx - 9 * s, y - 3 * s, dx + 9 * s, y - 3 * s, 1.2 * s, 1.2 * s, DARK, { b: 0.14 });
          for (const side of [-1, 1]) B(dx + side * 9 * s - 1.4 * s, y - 6 * s, 2.8 * s, 4.6 * s, DARK, 1, { b: 0.16 });
        });
        part(() => {
          E(dx, y, 8 * s, 4.6 * s, HULL, { s: 0.3 });
          L(dx - 7 * s, y + s, dx + 7 * s, y + s, HULL[2]);
          E(dx + 2 * s, y - 2 * s, 3.5 * s, 2.6 * s, BLUE, { s: 0.45 });
          D(dx + s, y - 3 * s, 0.6 * s, hx("#ffffff"));
          D(dx - 4 * s, y - 0.8 * s, 0.9 * s, glow[0]);
          S(dx - 5 * s, y + 4 * s, dx - 6 * s, y + 6.4 * s, 0.7 * s, 0.7 * s, METAL);
          S(dx + 5 * s, y + 4 * s, dx + 6 * s, y + 6.4 * s, 0.7 * s, 0.7 * s, METAL);
        });
        for (const side of [-1, 1]) {
          const w = (f % 2 ? 5.4 : 3.4) * s, px = dx + side * 9 * s, py = y - 7 * s;
          part(() => {
            E(px, py, w, 0.7 * s, METAL, { b: 0.1 });
            E(px, py, 0.9 * s, 0.9 * s, DARK);
          });
          for (let a = -5; a <= 5; a += 1) if ((a + f) % 3 === 0) G(px + a * s, py - 1.4 * s, METAL[9], 1);
        }
      });
    };
    const trail = () => {
      for (let k = 4; k <= 44; k++) {
        const a = ph - k * 0.03;
        if (Math.sin(a) >= 0 !== front) continue;
        const x = 34 - 14 * Math.cos(a), y = 34 - Math.sin(a) * 3 + Math.sin(a * 2) * 2;
        const c = hx(k < 18 ? "#ffffff" : k < 31 ? "#c6f2ff" : "#56b8f0");
        G(x, y, c, k < 22 ? 3 : 2); if (k < 18) G(x, y + 1, c, 2);
        if (k < 28 && k % 2 === 0) { G(x, y - 3.2, GOLD[9], 1); G(x, y + 4.2, GOLD[9], 1); }
      }
    };
    if (!front) { trail(); drone(0.68); }
    keep("gate", () => {
      part(() => {
        for (const s of [[10, 9, 10, 55], [10, 9, 58, 9], [58, 9, 58, 55]]) S(s[0], s[1], s[2], s[3], 3, 3, DARK, { b: 0.04, m: brushed(0.2, s[0] === s[2]) });
      });
    });
    for (const q of [[9, 10, 9, 55, 0], [10, 10, 10, 55, 1], [11, 11, 11, 55, 2], [10, 8, 58, 8, 0], [10, 9, 58, 9, 1], [11, 10, 57, 10, 2], [57, 11, 57, 55, 2], [58, 10, 58, 55, 1], [59, 10, 59, 55, 0]]) {
      L(q[0], q[1], q[2], q[3], glow[q[4] === 1 ? 0 : q[4] === 0 ? 1 : 2], 2);
    }
    for (let k = 0; k < 7; k++) {
      const y = 14 + ((k * 6.4 + t * 12.8) % 40);
      G(9.6, y, hx("#ffffff")); G(57.6, y, hx("#ffffff"));
    }
    keep("joints" + blink, () => {
      for (const c of [[10, 9], [58, 9]]) part(() => { E(c[0], c[1], 4.2, 4.2, DARK, { b: 0.14, s: 0.3 }); E(c[0], c[1], 2.1, 2.1, blink ? BLUE : GOLD, { b: 0.22, s: 0.4 }); });
      part(() => { B(6, 54, 10, 8, DARK, 2, { b: 0.06 }); B(52, 54, 10, 8, DARK, 2, { b: 0.06 }); });
      for (const x of [8, 55]) {
        B(x - 0.6, 56.6, 6.2, 3, x === 8 ? (blink ? GOLD[9] : BLUE[9]) : (blink ? BLUE[9] : GOLD[9]), 0);
        D(x, 55.2, 0.5, METAL[10]); D(x + 5, 55.2, 0.5, METAL[10]);
      }
    });
    if (front) { trail(); drone(1); }
    for (let x = 16; x <= 52; x += 6) { G(x + (blink ? 3 : 0), 60, glow[1]); G(x + (blink ? 3 : 0) + 0.8, 60, glow[2], 1); }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return drone_race_gate_hi;
},
function(){
const black_forest_cake_hi = (() => {
  // 黒い森のさくらんぼケーキ　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const PLATE = ramp("#636a89", "#98a2bf", "#c8d0e0", "#ecf0f8", "#ffffff");
  const CAKE = ramp("#1c0a08", "#3a170f", "#592817", "#7c3e22", "#a86034");
  const CREAM = ramp("#b09a9c", "#dccac2", "#f4e8da", "#fffaee", "#ffffff");
  const CHERRY = ramp("#3c0618", "#74081e", "#b2102a", "#e42c36", "#ff7a72");
  const curve = (x) => 6 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 23.5, 2)));
  const cherry = (x, y) => {
    part(() => {
      E(x, y + 3, 5, 3.4, CREAM, { b: -0.06 }); E(x, y + 1, 3.2, 2.4, CREAM, { b: 0.06 });
      for (let k = -2; k <= 2; k++) L(x + k * 1.7, y + 5.4 - Math.abs(k) * 0.5, x + k * 0.6, y + 1.6, CREAM[3]);
    });
    part(() => E(x, y - 3, 3.8, 3.8, CHERRY, { s: 0.35 }));
    L(x, y - 6.4, x + 1, y - 8.6, GREEN[3], 2); L(x + 1, y - 8.6, x + 3, y - 10, GREEN[6], 2);
    D(x - 1.7, y - 4.6, 0.8, hx("#ffffff")); D(x - 0.6, y - 5.4, 0.35, hx("#ffd0c8")); D(x + 1.8, y - 1.6, 0.5, CHERRY[10]);
  };
  function scene(f, t, ph) {
    keep("cake", () => {
      part(() => { E(34, 53, 29, 9, PLATE, { s: 0.1 }); E(34, 52, 25.6, 7, PLATE, { b: -0.14 }); });
      part(() => {
        const pts = [[11, 29]];
        for (let x = 11; x <= 57; x += 2) pts.push([x, 47 + curve(x)]);
        pts.push([57, 29]);
        P(pts, (lx, ly, x, y) => {
          const n = (lx - 34) / 23.5, d = ly - curve(lx);
          let v = 0.66 - n * 0.2 - n * n * n * n * 0.3;
          const wav = nz(lx * 0.7, 3) * 0.9 - 0.45;
          const cream = (d > 33 + wav && d < 37 + wav) || (d > 40 + wav && d < 43.5 + wav);
          if (cream) return tone(CREAM, v + 0.1 + (d > 42 + wav || (d > 35.6 + wav && d < 37 + wav) ? -0.22 : 0), x, y);
          const h = nz(lx * 1.5, ly * 1.5), k = h2(x, y);
          v += (h - 0.5) * 0.55 - 0.08;
          if (k > 0.95) v += 0.25;
          if ((d > 37.4 && d < 38) || (d > 44 && d < 44.6)) v -= 0.18;
          return tone(CAKE, v, x, y);
        }, { e: 0 });
        for (const x of [17, 28, 40, 51]) { E(x, 38.5 + curve(x), 1.9, 1.6, CHERRY, { s: 0.4 }); D(x - 0.6, 37.8 + curve(x), 0.35, hx("#ffd0c8")); }
      });
      part(() => { E(34, 29, 23.5, 8, CREAM, { b: -0.02, m: mottle(0.9, 0.12) }); });
      for (let x = 14; x <= 54; x += 5) part(() => E(x, 32 + curve(x) * 0.8, 2.5, 2.7, CREAM, { b: 0.02 }));
      cherry(24, 23); cherry(44, 23); cherry(16, 29); cherry(52, 29);
      part(() => {
        const flakes = [[29, 27], [33, 29], [37, 26], [34, 24], [40, 29], [29, 31], [36, 32], [24, 30], [45, 31], [31, 24], [39, 33], [20, 33], [48, 34]];
        flakes.forEach((q, k) => {
          const ex = q[0] + (k % 2 ? 3 : -2), ey = q[1] - 1 - (k % 3 === 0 ? 1 : 0);
          part(() => S(q[0], q[1], ex, ey, 0.8, 0.5, CAKE, { b: k % 3 ? 0.14 : 0.28 }));
          L(q[0], q[1] - 0.6, ex, ey - 0.3, CAKE[k % 2 ? 9 : 11]);
        });
      });
      cherry(34, 31);
    });
    for (let k = 0; k < 7; k++) {
      const u = (t + k / 7) % 1;
      const x = 12 + (k * 23) % 44 + Math.sin(u * TAU * 2 + k) * 3, y = 6 + u * 22;
      const flat = Math.floor(f / 4 + k) % 2 ? 0.9 : -0.9;
      part(() => S(x - 1.3, y - flat * 0.6, x + 1.5, y + flat * 0.6, 0.55, 0.4, CAKE, { b: 0.22 }));
    }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return black_forest_cake_hi;
},
function(){
const bacteriophage_hi = (() => {
  // 細菌に降りるファージ　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const CELL = ramp("#14492f", "#22804a", "#40ae58", "#7cd86c", "#d0f6a2");
  const LEG = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const BODY = BLUE;
  function scene(f, t, ph) {
    const down = t < 0.4 ? ease(t / 0.4) : t < 0.75 ? 1 : 1 - ease((t - 0.75) / 0.25);
    const squeeze = t > 0.45 && t < 0.72 ? ease((t - 0.45) / 0.1) * (1 - ease((t - 0.62) / 0.1)) : 0;
    const oy = (down - 1) * 3, sink = squeeze * 4;
    keep("host", () => {
      part(() => {
        S(16, 55, 52, 55, 7, 7, CELL, { b: -0.02, m: mottle(0.55, 0.3) });
        for (const q of [[18, 54], [27, 58], [42, 57], [50, 53], [34, 59]]) { E(q[0], q[1], 2.4, 1.9, CELL, { b: -0.2 }); D(q[0] - 0.6, q[1] - 0.6, 0.6, CELL[10]); }
        L(14, 51, 24, 49.6, CELL[12], 2); D(12, 53, 0.8, CELL[12]);
        for (let k = 0; k < 60; k++) { const u = k / 60; const x = 22 + u * 24; D(x, 55.4 + Math.sin(u * 22) * 1.6, 0.35, CELL[2]); }
      });
    });
    for (let k = 0; k < 12; k++) {
      L(9 + (k % 2), 51 + (k % 4) * 2.4, 7 + (k % 2) * 1.4 + Math.sin(ph * 2 + k) * 0.8, 50 + (k % 4) * 2.6, CELL[4]);
      const x = 14 + k * 3.4;
      if (k % 2 === 0) L(x, 61.6, x + Math.sin(ph * 2 + k) * 1.6, 64.4, CELL[7]);
    }
    const spread = 14 + down * 10, base = 44 + oy + sink;
    for (const s of [-1, 1]) {
      part(() => {
        const kx = 34 + s * (spread - 2), ky = base - 10 + down * 5;
        S(34 + s * 4, base, kx, ky, 1.5, 1.2, LEG);
        S(kx, ky, 34 + s * (spread + 3), 47 + (down - 1) * 4, 1.3, 0.8, LEG, { b: 0.1 });
        E(kx, ky, 2.1, 2.1, LEG, { s: 0.35 });
      });
      part(() => {
        const kx = 34 + s * (spread - 10), ky = base - 2 + down * 2;
        S(34 + s * 3, base + 1, kx, ky, 1.4, 1.1, LEG, { b: -0.14 });
        S(kx, ky, 34 + s * (spread - 8), 50 + (down - 1) * 5, 1.2, 0.8, LEG);
        E(kx, ky, 1.5, 1.5, LEG);
      });
    }
    const top = 28 + oy + sink * 2;
    part(() => {
      R(33, base, 3, 9, GOLD[9]); R(34.6, base, 1.4, 9, GOLD[5]);
      CY(29 - sink / 2, top, 11 + sink, base - top, BODY);
      const step = Math.max(1.6, 3.4 - sink / 2);
      for (let y = top + 2; y < base - 0.5; y += step) {
        CY(28.6 - sink / 2, y, 11.8 + sink, 1.2, BODY, { b: -0.3 });
      }
    });
    part(() => P([[25, base - 1], [43, base - 1], [39, base + 4], [29, base + 4]], LEG, { v: 0.6, g: 0.3 }));
    part(() => { CY(28, top - 2, 13, 3.4, GOLD); });
    const hy = top - 11;
    keep("head", () => {
      const face = (p, v) => P(p, LEG, { v, g: 0.14, e: 0.9, m: mottle(0.8, 0.1) });
      part(() => {
        face([[34, 2], [46, 6], [46, 15], [34, 20], [22, 15], [22, 6]], 0.55);
        face([[34, 2], [46, 6], [34, 8]], 0.7);
        face([[34, 2], [22, 6], [34, 8]], 0.94);
        face([[22, 6], [34, 8], [28, 18], [22, 15]], 0.7);
        face([[46, 6], [46, 15], [40, 18], [34, 8]], 0.36);
        for (const q of [[34, 2, 34, 8], [34, 8, 23, 6], [34, 8, 28, 18], [34, 8, 40, 18], [34, 8, 46, 6]]) L(q[0], q[1], q[2], q[3], LEG[12]);
        for (const q of [[34, 2.6], [23, 6.4], [45, 6.4], [34, 8]]) D(q[0], q[1], 0.7, hx("#ffffff"));
      });
    }, 0, hy - 11);
    for (const s of [-1, 1]) {
      E(34 + s * 5, hy + 1, 1.2, 1.8, INK);
      D(34 + s * 5 - 0.5, hy + 0.2, 0.6, hx("#ffffff"));
      E(34 + s * 8.6, hy + 3, 1.3, 0.7, hx("#ff8aa4"));
    }
    L(32.6, hy + 4, 34, hy + 5, INK); L(34, hy + 5, 35.4, hy + 4, INK);
    if (t > 0.4 && t < 0.52) for (const s of [-1, 1]) spark(34 + s * 27, 46, 2.2, GOLD[11]);
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return bacteriophage_hi;
},
function(){
const pith_helmet_hi = (() => {
  // 探検家のつば広ヘルメット　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const PITH = ramp("#6a4c2c", "#9c7a4a", "#c8aa74", "#e8d29e", "#fff2cc");
  const LEATHER = ramp("#2a100a", "#4a2214", "#723a1e", "#9c5a2c", "#c8844a");
  const LEAF = new Uint8Array(160 * 480);
  for (let j = 0; j < 480; j++) {
    for (let i = 0; i < 160; i++) {
      const u = i / 4, v = j / 4 - 30;
      for (const q of [[8, 14, 7, 3], [17, 24, 5, 2.6], [28, 12, 6, 2.4], [31, 30, 7, 3]]) {
        const a = (u - q[0]) / q[2], b = (v - q[1] - (u - q[0]) * 0.4) / q[3];
        if (a * a + b * b < 1) LEAF[j * 160 + i] = 1;
      }
    }
  }
  const weave = cloth(0.1);
  const DOME = (lx, ly) => {
    const nx = (lx - 34) / 19, ny = (ly - 40) / 25;
    if (ly <= 40) return nx * nx + ny * ny <= 1;
    return ly <= 43 + Math.max(0, 2 - Math.abs(lx - 34) / 6) && Math.abs(nx) <= 1 - (ly - 40) * 0.12;
  };
  function scene(f, t, ph) {
    const tilt = 0.17 * Math.sin(ph);
    const off = 40000 - t * 40;
    const shade = (x, y) => LEAF[((y - x * 0.35 + 30) * 4 | 0) * 160 + ((x + y * 0.6 + off) % 40 * 4 | 0)];
    keep("helmet", () => {
      part(() => {
        E(34, 43, 28, 10, PITH, { b: -0.28 });
        P([[6, 43], [10, 37], [20, 34], [48, 34], [58, 37], [62, 43], [56, 48], [46, 50], [22, 50], [12, 48]], (lx, ly, x, y) => {
          const n = (lx - 34) / 28;
          let v = 0.72 - n * 0.24 + weave(lx, ly);
          if (ly > 47) v -= 0.22;
          const rim = n * n + Math.pow((ly - 41.5) / 8.4, 2);
          if (rim > 0.72 && rim < 0.82) v -= 0.14;
          return tone(PITH, v, x, y);
        }, { e: 0 });
      });
      part(() => {
        shape(15, 15, 53, 45, (lx, ly, x, y) => {
          if (!DOME(lx, ly)) return 0;
          const nx = (lx - 34) / 19, ny = (ly - 40) / 25;
          let v = lum(nx, Math.min(0, ny), Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) * 0.86 + 0.1 + weave(lx, ly);
          if (ly < 33 && ny < 0) {
            const w = Math.sqrt(Math.max(0, 1 - ny * ny)) * 19;
            for (const s of [0, -0.55, 0.55]) { const d = lx - 34 - s * w; if (Math.abs(d) < 0.4) v -= 0.26; else if (d > 0.4 && d < 1.1) v += 0.12; }
          }
          return tone(PITH, v, x, y);
        });
      });
      part(() => {
        P([[15, 34], [24, 36], [34, 37], [44, 36], [53, 34], [53, 40], [44, 43], [34, 44], [24, 43], [15, 40]], (lx, ly, x, y) => {
          let v = 0.66 - (lx - 34) / 19 * 0.24 + mottle(1.2, 0.2)(lx, ly, x, y);
          return tone(LEATHER, v, x, y);
        });
        for (let x = 17; x <= 51; x += 2.6) {
          const c = Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 24, 2)));
          L(x, 35.2 + c * 3, x + 1, 35.3 + c * 3, LEATHER[10]); L(x, 39 + c * 3.8, x + 1, 39.1 + c * 3.8, LEATHER[10]);
        }
      });
      part(() => { B(20, 35, 7, 8, GOLD, 1); B(22, 37, 3, 4, LEATHER, 0); L(23.4, 37, 23.4, 41, GOLD[10], 2); });
      part(() => {
        E(34, 15, 6, 3, PITH, { b: -0.06 }); E(34, 12, 3, 2.6, GOLD, { s: 0.4 });
        for (let x = 30; x <= 38; x += 2) D(x, 15.8, 0.4, LEATHER[1]);
      });
      for (const x of [42, 46]) { const y = 26.4 + (x - 42) / 2; E(x, y, 1.3, 1.3, GOLD); D(x, y, 0.6, INK); }
    }, 0, 0, tilt, 34, 38);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * SZ + x;
        if (g[i] && shade((x + 0.5) / Z - 0.5, ly)) g[i] = pack((g[i] & 255) * 0.82, ((g[i] >> 8) & 255) * 0.78, ((g[i] >> 16) & 255) * 0.72);
      }
    }
    const lx0 = 54 + Math.sin(ph) * 4, ly0 = 14 + Math.sin(ph * 2) * 2;
    rot(Math.sin(ph) * 0.6, lx0, ly0, () => {
      part(() => {
        P([[lx0 - 6, ly0 + 2], [lx0 - 3.4, ly0 - 1.8], [lx0 + 1, ly0 - 3.6], [lx0 + 7, ly0 - 3.4], [lx0 + 4, ly0 + 1.4], [lx0 + 0.4, ly0 + 3.2]], GREEN, { v: 0.62, g: 0.3 });
        L(lx0 - 7.4, ly0 + 2.8, lx0 + 5, ly0 - 2.6, GREEN[2]);
        for (const k of [-2, 1]) { L(lx0 + k, ly0 - k * 0.45, lx0 + k + 0.6, ly0 - k * 0.45 - 2, GREEN[3]); L(lx0 + k, ly0 - k * 0.45, lx0 + k + 2.4, ly0 - k * 0.45 + 0.4, GREEN[3]); }
      });
    });
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return pith_helmet_hi;
},
function(){
const phototherapy_crib_hi = (() => {
  // 新生児の光線療法ベッド　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const SHEET = ramp("#8a92b4", "#b8c2da", "#dce4f2", "#f6faff", "#ffffff");
  const PANE = ramp("#2a5a9a", "#3c8ccc", "#6cc0ec", "#b0e8fc", "#f0fdff");
  const BABY = ramp("#a4523e", "#d47e60", "#f2a882", "#ffcaa6", "#ffe8d4");
  function limb(x0, y0, x1, y1, x2, y2, b) {
    part(() => { S(x0, y0, x1, y1, 2.8, 2.4, BABY, { b }); S(x1, y1, x2, y2, 2.4, 2.3, BABY, { b }); E(x2, y2, 2.6, 2.6, BABY, { b: b + 0.04 }); D(x2 + 0.8, y2 - 0.4, 0.3, BABY[2]); });
  }
  function scene(f, t, ph) {
    const k1 = Math.round(Math.sin(ph * 2) * 2.4 * 2) / 2, k2 = Math.round(Math.sin(ph * 2 + 2) * 2.4 * 2) / 2;
    keep("bed", () => {
      part(() => { CY(56, 9, 5, 50, METAL, { m: brushed(0.1, true) }); CY(55.4, 40, 6.2, 4, METAL, { b: -0.1 }); });
      part(() => { S(14, 52, 12, 59, 1.6, 1.6, METAL, { b: -0.1 }); S(50, 52, 52, 59, 1.6, 1.6, METAL, { b: -0.1 }); R(12, 55, 41, 2, METAL[3]); });
      for (const x of [12, 52, 59]) part(() => { E(x, 60, 2.5, 2.5, DARK, { b: 0.05 }); E(x, 60, 1, 1, METAL); });
      part(() => {
        R(7, 34, 49, 15, (lx, ly, x, y) => tone(PANE, 0.82 - (ly - 34) * 0.02 + (Math.abs(lx + ly * 0.8 - 52) < 2 ? 0.14 : 0), x, y));
        R(9, 36, 45, 13, (lx, ly, x, y) => tone(PANE, 0.34 + (ly - 36) * 0.028, x, y));
      });
      part(() => B(9, 45, 45, 6, SHEET, 2, { m: cloth(0.08) }));
      part(() => E(17, 44, 8, 3, SHEET, { b: 0.08, m: cloth(0.08) }));
    });
    limb(30, 40, 33, 34, 35 + k1, 30 + Math.abs(k1), -0.08);
    limb(40, 43, 47, 36 + k2, 51, 40 + k2, -0.1);
    keep("trunk", () => {
      part(() => {
        E(33, 43, 9, 5.5, BABY, { b: 0.04 }); E(29, 42, 0.5, 0.5, BABY[3]);
        E(39, 43, 5.6, 5.6, SHEET, { b: 0.02, m: cloth(0.1) });
        B(35.6, 39, 2.4, 8, PANE, 0, { b: 0.1 });
        D(30.6, 44, 0.5, BABY[2]);
      });
    });
    limb(39, 44, 45 - k1, 39 - k2 / 2, 49 - k1, 44, 0.02);
    part(() => { S(31, 45, 29 + k2, 37, 2.4, 2.2, BABY, { b: 0.08 }); E(29 + k2, 36, 2.7, 2.7, BABY, { b: 0.08 }); D(29 + k2, 35.4, 0.3, BABY[2]); });
    const mouthOpen = f % 24 < 6;
    keep("face" + mouthOpen, () => {
      part(() => {
        E(18, 38, 8.5, 8, BABY, { b: 0.1, s: 0.08 });
        L(20.4, 30.6, 19, 29, WOOD[5], 2); L(19, 29, 17.4, 29.2, WOOD[5], 2); L(17.4, 29.2, 17.8, 27.6, WOOD[5]);
        P([[10, 35.2], [27, 36.2], [27, 39.2], [10, 38.8]], DARK, { v: 0.5, g: 0.1 });
        for (const x of [16, 22.4]) { E(x, x < 19 ? 37.1 : 37.6, 2.8, 2.1, DARK, { b: 0.1, s: 0.35 }); D(x - 1, x < 19 ? 36.3 : 36.8, 0.5, METAL[10]); }
        E(15, 42, 1.4, 0.8, hx("#ff9a8e")); E(23.6, 42, 1.4, 0.8, hx("#ff9a8e"));
        E(19.8, 42.6, 1.2, mouthOpen ? 1.2 : 0.4, RED, { b: -0.2 });
        D(19.4, 40.2, 0.4, BABY[2]);
      });
    });
    keep("front", () => {
      part(() => { R(5, 49, 53, 4, (lx, ly, x, y) => tone(PANE, (ly < 50.2 ? 0.95 : 0.56) - (lx % 17 < 1.4 ? -0.3 : 0), x, y)); });
      part(() => {
        CY(5, 33, 3.2, 17, PANE, { b: 0.14 }); CY(54, 33, 3.2, 17, PANE, { b: 0.1 });
        E(6.2, 32.6, 1.8, 1.4, PANE, { b: 0.2 }); E(55.2, 32.6, 1.8, 1.4, PANE, { b: 0.2 });
      });
      part(() => { B(8, 6, 52, 8, SHEET, 3, { b: -0.02 }); for (let x = 26; x < 42; x += 2.6) L(x, 8, x, 11, METAL[3]); });
    });
    for (let k = 0; k < 8; k++) { G(46 + k, 48 - k, hx("#ffffff"), 2); G(49 + k * 0.7, 48 - k * 0.7, PANE[9], 1); }
    const wob = Math.sin(ph * 3);
    for (let i = 0; i < 6; i++) {
      const x0 = 14 + i * 7;
      for (let y = 17; y < 29; y += 0.5) {
        const x = x0 + (i - 2.5) * (y - 17) * 0.12 + (i % 2 ? wob : -wob) * cl((y - 20) / 8);
        const k = ((y + i * 2 - f / 2) % 5 + 5) % 5;
        if (k < 2.2) G(x, y, hx((i + Math.floor(f / 6)) % 2 ? "#56b8f0" : "#2f7cd0"), k < 1.2 ? 2 : 1);
      }
    }
    part(() => { R(12, 13, 41, 3, (lx) => (Math.floor((lx - f) / 6) & 1 ? PANE[7] : PANE[11])); });
    D(14, 9.4, 0.9, BLUE[7]); D(17, 9.4, 0.9, BLUE[7]);
    B(47.4, 8.4, 6, 3, DARK, 1); R(48.4, 9.2, 4, 1.4, f % 16 < 8 ? GREEN[10] : GREEN[5]);
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return phototherapy_crib_hi;
},
function(){
const honey_dipper_hi = (() => {
  // 蜂蜜すくい棒　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const HONEY = ramp("#8a4a06", "#c87a0c", "#f0a818", "#ffd240", "#fff4a0");
  const POT = ramp("#5a2414", "#8c3e1c", "#bc5e28", "#e08a40", "#ffbe78");
  const STICK = ramp("#5c2c14", "#8e4e24", "#bc7a3a", "#e4a85c", "#ffd896");
  function scene(f, t, ph) {
    const lift = Math.round(Math.sin(ph) * 3 * 2) / 2;
    const hxx = 30, hy = 22 + lift;
    keep("pot", () => {
      part(() => {
        E(30, 49, 21, 13, POT, { s: 0.3, m: mottle(1.1, 0.14) });
        CY(14, 57, 33, 5, POT, { b: -0.12 });
        for (const y of [44, 56]) for (let a = 0; a <= 90; a++) { const u = a / 90 * 2 - 1; D(30 + u * 19.6, y + Math.sqrt(1 - u * u) * 2.2, 0.35, POT[2]); D(30 + u * 19.6, y + 0.8 + Math.sqrt(1 - u * u) * 2.2, 0.3, POT[11]); }
      });
      part(() => { E(30, 38, 17, 5, POT, { b: 0.12 }); E(30, 38, 13, 3, HONEY, { b: -0.08, s: 0.3 }); L(21, 37, 27, 36, HONEY[11]); });
      part(() => {
        E(30, 50, 12, 8, SKIN, { b: 0.2, m: cloth(0.08), s: 0 });
        E(30, 50, 4.6, 4.6, HONEY, { b: 0.06 });
        for (const s of [[-7, -2], [7, 1]]) {
          E(30 + s[0], 50 + s[1], 2.6, 2.1, HONEY, { b: 0.04 });
          for (const k of [-0.9, 0.9]) L(30 + s[0] + k, 48.4 + s[1], 30 + s[0] + k, 51.6 + s[1], INK);
          E(30 + s[0] - 0.8, 47 + s[1], 1.4, 1.2, METAL); E(30 + s[0] + 1.2, 47.2 + s[1], 1.2, 1, METAL);
          D(30 + s[0] - 2.4, 50 + s[1], 0.7, INK);
        }
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; L(30, 50, 30 + Math.cos(a) * 4, 50 + Math.sin(a) * 4, HONEY[4]); }
        D(30, 50, 1.4, HONEY[10]);
      });
    });
    L(11.6, 46, 16.4, 41, POT[12], 2); L(11.2, 49.6, 11.2, 48, POT[12], 2);
    const sway = Math.sin(ph * 2);
    part(() => {
      S(hxx - 1, hy + 9, hxx - 1 + sway, 37.4, 2, 1.1, HONEY, { b: 0.08 });
      E(hxx - 1 + sway, 37.6, 5 - Math.abs(lift) * 0.3, 1.8, HONEY, { s: 0.4 });
    });
    L(hxx - 2, hy + 9, hxx - 2 + sway, 36, HONEY[12]);
    keep("handle", () => {
      part(() => {
        S(34, 19, 56, 9, 2.6, 2.6, STICK, { al: 1, m: wood(0.2) });
        S(54, 10.3, 57, 8.3, 3.2, 3.2, STICK, { b: -0.04 });
        L(52.6, 8.6, 55, 13.4, STICK[2]);
      });
    }, 0, lift);
    const ax = 0.82, ay = -0.57;
    part(() => {
      for (let k = -2; k <= 2; k++) {
        const r = [6.2, 9, 9.5, 8.6, 6.2][k + 2], cx = hxx + ax * k * 4, cy = hy + ay * k * 4;
        part(() => S(cx - 0.57 * (r - 2), cy - 0.82 * (r - 2), cx + 0.57 * (r - 2), cy + 0.82 * (r - 2), 2.3, 2.3, (lx, ly, x, y, v) => {
          const q = (lx - cx) * 0.57 + (ly - cy) * 0.82;
          const spin = ((q + f * 0.75) % 6 + 6) % 6;
          if (spin < 1.3) return tone(HONEY, v * 0.6 + 0.36, x, y);
          return tone(STICK, v + (spin < 1.9 ? -0.24 : 0) + (nz(q * 0.6, (lx - ly) * 1.8) - 0.5) * 0.28 - q / r * 0.16, x, y);
        }));
      }
    });
    part(() => {
      E(hxx - 3, hy + 6, 5, 4, HONEY, { s: 0.45 });
      S(hxx - 6, hy + 3, hxx - 7, hy + 9, 1.8, 1.4, HONEY, { b: 0.05 });
    });
    D(hxx - 5, hy + 4.4, 1, hx("#ffffff")); D(hxx - 3.2, hy + 3.4, 0.5, HONEY[12]); D(hxx - 1, hy + 8, 0.6, HONEY[12]);
    const drip = (f % 16) / 16;
    part(() => { const y = hy + 11 + drip * drip * (26 - hy); E(hxx - 8, y, 1.3, 1.7, HONEY, { s: 0.5 }); P([[hxx - 9.2, y - 0.6], [hxx - 6.8, y - 0.6], [hxx - 8, y - 3]], HONEY, { v: 0.7 }); });
    spark(9, 30, f % 24 < 12 ? 2 : 1, HONEY[9]);
    spark(52, 32, f % 24 < 12 ? 1 : 2, HONEY[9]);
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return honey_dipper_hi;
},
function(){
const atlas_moth_hi = (() => {
  // 蛇の頭模様のヨナグニサン　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const WING = ramp("#3c120c", "#6e2412", "#a03c18", "#c86226", "#eca04c");
  const TAN = ramp("#7a5426", "#b08440", "#d8b466", "#f2dc9a", "#fff4cc");
  const GLASS = ramp("#56769a", "#86b0c8", "#bfe4ee", "#f2ffff");
  const FUR = ramp("#46200e", "#7a3c18", "#aa5e26", "#d88c3c", "#ffc070");
  const dust = (lx, ly, x, y) => (nz(lx * 1.3, ly * 1.3) - 0.5) * 0.2 + (h2(x, y) - 0.5) * 0.16;
  function wings(s) {
    const lift = (1 - s) * 14;
    for (const m of [-1, 1]) {
      const X = (v) => 34 + m * v * s;
      const Y = (u, v) => v - lift * u / 29;
      const Q = (pts) => pts.map((p) => [X(p[0]), Y(p[0], p[1])]);
      const line = (u0, v0, u1, v1, c, w) => L(X(u0), Y(u0, v0), X(u1), Y(u1, v1), c, w);
      const poly = (pts, r, v) => P(Q(pts), r, { v, g: 0.12, e: 0.8, m: dust });
      part(() => {
        poly([[1, 34], [14, 36], [23, 43], [23, 52], [17, 59], [10, 60], [3, 52]], WING, 0.34);
        poly([[2, 36], [13, 39], [19, 45], [19, 52], [14, 56], [9, 56], [4, 49]], WING, 0.58);
        for (const e of [[17, 47], [17, 53], [11, 56]]) line(2, 36, e[0], e[1], WING[2]);
        poly([[8, 42], [16, 45], [11, 50]], TAN, 0.3);
        poly([[9, 43], [14, 45], [11, 48]], GLASS, 0.72);
        for (const p of [[21, 50], [18, 55], [13, 57], [8, 55]]) {
          E(X(p[0]), Y(p[0], p[1]), 1.7, 1.7, TAN, { b: 0.1 });
          D(X(p[0]), Y(p[0], p[1]), 0.6, WING[1]);
        }
      });
      part(() => {
        poly([[1, 27], [8, 14], [18, 8], [25, 8], [29, 11], [29, 16], [25, 20], [28, 28], [26, 36], [16, 38], [2, 34]], WING, 0.34);
        poly([[3, 28], [10, 17], [18, 12], [21, 14], [21, 22], [24, 28], [23, 33], [15, 35], [4, 32]], ORANGE, 0.42);
        poly([[4, 30], [11, 21], [17, 18], [15, 30]], WING, 0.55);
        for (const e of [[13, 15], [19, 14], [22, 29], [19, 35], [10, 34]]) line(2, 29, e[0], e[1], WING[3]);
        for (let v = 6; v <= 23; v += 0.5) D(X(v), Y(v, 33.2 - Math.sin(v * 1.3) * 1.2), 0.5, TAN[9]);
        for (let v = 6; v <= 23; v += 0.5) D(X(v), Y(v, 34.6 - Math.sin(v * 1.3) * 1.2), 0.35, WING[1]);
        P(Q([[8.6, 21.4], [20, 25], [11, 32]]), INK);
        P(Q([[9.6, 22.6], [17.8, 25.2], [11.2, 30]]), GLASS, { v: 0.7, g: 0.4, e: 0.6 });
        line(10.6, 25, 13, 24.4, hx("#ffffff"), 2);
        P(Q([[18, 9], [24, 7.6], [29.4, 11], [29.4, 16], [24, 19.4], [20, 16]]), GOLD, { v: 0.54, g: 0.3, e: 1, m: scales(1.4, 0.14) });
        P(Q([[22, 13], [29, 14], [28, 17], [24, 19], [21, 16]]), TAN, { v: 0.68, e: 0.6 });
        E(X(24), Y(29, 11.8), 1.7, 1.6, INK);
        D(X(23.4), Y(29, 11.2), 0.6, hx("#ffffff"));
        line(21, 15.2, 28.6, 15, RED[5], 2);
        D(X(27.4), Y(27, 12.6), 0.55, INK);
      });
      line(2, 29, 19, 10, TAN[5]);
    }
  }
  function scene(f, t, ph) {
    const s = 0.8 + 0.2 * Math.cos(ph);
    const step = Math.round((s - 0.6) * 30);
    keep("w" + step, () => wings(0.6 + step / 30));
    keep("body", () => {
      part(() => {
        E(34, 43, 4, 11, FUR, { m: fur(0.5) });
        for (let y = 39; y < 53; y += 3) { L(31, y, 34, y + 1, TAN[8], 2); L(34, y + 1, 37, y, TAN[7], 2); }
      });
      part(() => E(34, 30, 4.8, 6, ORANGE, { b: -0.04, m: fur(0.6) }));
      part(() => E(34, 23, 4.2, 4, FUR, { m: fur(0.45) }));
      for (const x of [31.6, 36.4]) { E(x, 22.6, 1.2, 1.2, INK); D(x - 0.4, 22.2, 0.45, hx("#ffffff")); }
    });
    const an = Math.round(Math.sin(ph * 2) * 2) / 2;
    for (const m of [-1, 1]) {
      part(() => {
        S(34 + m * 2, 19, 34 + m * (7 + an), 8, 0.6, 0.5, TAN);
        for (let k = 1; k <= 8; k++) {
          const x = 34 + m * (2 + (5 + an) * k / 8), y = 19 - 11 * k / 8;
          L(x, y, x + m * 2.6, y + 0.4, TAN[k % 2 ? 6 : 8]);
          L(x, y, x - m * 0.8, y - 1.6, TAN[5]);
        }
      });
    }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return atlas_moth_hi;
}
]);
