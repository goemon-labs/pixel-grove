window.pixelBatch("5941-hi",[
function(){
const rhythm_lane_hi = (() => {
  // 落ちる音符のレーン　12fps・48コマ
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
  const PINK = ramp("#6e0f30", "#b01c48", "#e83c68", "#ff7a9a", "#ffd0dc");
  const COL = [PINK, GOLD, BLUE];
  function scene(f, t, ph) {
    const lanes = [18, 34, 50];
    keep("board", () => {
      part(() => {
        B(7, 6, 54, 56, DARK, 3, { m: brushed(0.14, true) });
        for (let i = 0; i < 3; i++) {
          R(lanes[i] - 7, 8, 14, 51, (lx, ly, x, y) => tone(DARK, 0.04 + (ly - 8) / 51 * 0.2 + (Math.abs(lx - lanes[i]) < 3 ? 0.05 : 0), x, y));
          L(lanes[i] - 8, 8, lanes[i] - 8, 58, DARK[9]);
          L(lanes[i] + 7, 8, lanes[i] + 7, 58, DARK[6]);
        }
        for (const x of [9.4, 58.6]) for (const y of [8.4, 59.6]) { D(x, y, 0.9, METAL[9]); D(x + 0.3, y + 0.3, 0.4, METAL[1]); }
      });
      for (let i = 0; i < 3; i++) B(lanes[i] - 5, 2.6, 11, 4, COL[i], 1.4, { b: 0.04 });
    });
    for (let i = 0; i < 3; i++) {
      for (let y = 8 + ((f * 2) % 12); y < 58; y += 12) L(lanes[i] - 6, y, lanes[i] + 5, y, DARK[5]);
    }
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1, x = lanes[i], c = COL[i];
      const hit = u >= 0.7, k = (u - 0.7) / 0.3, lit = hit && k < 0.5;
      shape(x - 7, 43, x + 7, 57, (lx, ly, px, py) => {
        const d = Math.hypot(lx - x, ly - 50);
        if (d > 7 || d < 5.6) return 0;
        return lit ? (d > 6.6 || d < 6 ? c[10] : c[12]) : tone(c, 0.56 - (ly - 50) * 0.04 - (lx - x) * 0.02, px, py);
      });
      if (hit && k < 0.6) E(x, 50, 4.6, 4.6, c, { b: 0.2, s: 0.3 });
      if (!hit) {
        const y = 13 + u / 0.7 * 37;
        for (let j = 1; j < 7; j++) {
          const ty = y - 4 - j * 1.8;
          if (ty > 8.5) L(x - 4.4 + j * 0.6, ty, x + 4.4 - j * 0.6, ty, c[Math.max(1, 8 - j)]);
        }
        part(() => {
          E(x, y, 5.6, 5.2, c, { s: 0.3 });
          E(x, y + 0.4, 3, 2.6, c, { b: -0.14 });
          D(x - 2.4, y - 2.8, 0.9, hx("#ffffff")); D(x - 3.4, y - 1.4, 0.5, hx("#ffffff")); D(x + 2.6, y + 2.8, 0.5, c[11]);
        });
      } else {
        const r = 4 + k * 7;
        if (k < 0.8) {
          for (let p = 0; p < 6; p++) {
            const an = p / 6 * TAU + k, px = x + Math.cos(an) * r, py = 50 + Math.sin(an) * r;
            if (k < 0.5) part(() => E(px, py, 2.2 - k * 2, 2.2 - k * 2, c, { b: 0.3 }));
            spark(px, py, k < 0.45 ? 2 : 1, c[k < 0.45 ? 10 : 8]);
          }
        }
        if (k < 0.3) spark(x, 50, 5.4, c[11]);
      }
    }
    R(10, 59, 48, 1, BLUE[9]);
    for (let x = 10; x < 58; x += 8) G(x + (f % 8), 59, hx("#ffffff"));
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return rhythm_lane_hi;
},
function(){
const meteor_hammer_hi = (() => {
  // 紐付きの流星錘　12fps・48コマ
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
  const ROPE = ramp("#4e0a1c", "#8a1226", "#c01e30", "#ec4a3c", "#ff9a7a");
  const HAIR = ramp("#14141f", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const TUNIC = ramp("#0e3326", "#18603a", "#2c9048", "#4cb456", "#96dc78");
  const BALL = ramp("#1c1c30", "#3c4262", "#6f7aa0", "#aeb8d8", "#ffffff");
  function scene(f, t, ph) {
    const an = ph + 0.6;
    const bx = 34 + Math.cos(an) * 23, by = 36 + Math.sin(an) * 17, front = Math.sin(an) >= 0;
    const hxp = 34 + Math.cos(an) * 5, hy = 29 + Math.sin(an) * 2;
    const look = Math.cos(an) > 0.5 ? 1 : Math.cos(an) < -0.5 ? -1 : 0;
    const weapon = () => {
      for (let k = 8; k <= 90; k++) {
        const a = an - k * 0.025, x = 34 + Math.cos(a) * 23, y = 36 + Math.sin(a) * 17;
        const c = hx(k < 30 ? "#ffffff" : k < 52 ? "#c6f2ff" : k < 72 ? "#56b8f0" : "#2f7cd0");
        const w = k < 46 ? 1.4 * (1 - k / 56) : 0.2;
        G(x, y, c, k < 66 ? 2 : 1);
        G(x, y + w, c, 1); G(x, y - w, c, 1);
      }
      part(() => {
        const mx = (hxp + bx) / 2 + Math.sin(an) * 4, my = (hy + by) / 2 - Math.cos(an) * 3;
        const pt = (u) => [(1 - u) * (1 - u) * hxp + 2 * u * (1 - u) * mx + u * u * bx, (1 - u) * (1 - u) * hy + 2 * u * (1 - u) * my + u * u * by];
        for (let k = 0; k < 10; k++) {
          const p = pt(k / 10), q = pt((k + 1) / 10);
          S(p[0], p[1], q[0], q[1], 0.75, 0.75, ROPE[k % 2 ? 6 : 9]);
        }
      });
      part(() => {
        E(bx, by, 5.6, 5.6, BALL, { s: 0.4, m: mottle(1.5, 0.12) });
        D(bx - 2, by - 2.6, 1.1, hx("#ffffff")); D(bx - 3.2, by - 0.8, 0.5, hx("#ffffff")); D(bx + 2.4, by + 3, 0.7, BALL[9]);
        for (let a = 0; a <= 16; a++) { const q = a / 16 * Math.PI; D(bx + Math.cos(q) * 5.2, by + Math.sin(q) * 1.8, 0.35, BALL[2]); }
      });
      for (let k = 0; k < 3; k++) L(bx - 1 + k, by - 5.6, bx - 3 + k * 2.6, by - 8.4, ROPE[8]);
    };
    if (!front) weapon();
    keep("lower", () => {
      part(() => {
        S(31, 44, 26, 55, 3.4, 3, DARK, { b: -0.02, m: cloth(0.12) });
        part(() => S(37, 44, 42, 55, 3.4, 3, DARK, { b: 0.1, m: cloth(0.12) }));
        part(() => E(25, 58, 4.7, 2.7, DARK, { s: 0.3, b: -0.06 }));
        part(() => E(43, 58, 4.7, 2.7, DARK, { s: 0.3 }));
        L(23.6, 53.6, 28.6, 54.6, GOLD[7], 2); L(39.4, 54.6, 44.4, 53.6, GOLD[7], 2);
      });
      part(() => {
        P([[27, 30], [41, 30], [42, 46], [26, 46]], (lx, ly, x, y) => tone(TUNIC, 0.66 - (lx - 27) * 0.026 + cloth(0.14)(lx, ly) - (ly > 45 ? 0.2 : 0), x, y));
        L(30, 31, 36, 40, GOLD[10], 2); L(31.4, 31, 37.4, 40, GOLD[6]);
        B(26, 41, 17, 3.6, GOLD, 0.6); B(33, 41.4, 4, 3, RED, 1);
        L(29, 45, 27.6, 51, ROPE[6], 2); L(30.6, 45, 31, 50, ROPE[4], 2);
      });
    });
    part(() => { S(37, 33, hxp, hy, 2.8, 2.2, TUNIC, { b: 0.04, m: cloth(0.12) }); E(hxp, hy, 2.6, 2.6, SKIN, { b: 0.06 }); });
    part(() => { S(29, 33, 22, 39, 2.8, 2.4, TUNIC, { b: 0.14, m: cloth(0.12) }); E(21, 40, 2.6, 2.6, SKIN, { b: 0.06 }); L(20, 39.4, 22.6, 39.4, SKIN[3]); });
    keep("head", () => {
      part(() => {
        E(34, 20, 10, 9.5, SKIN, { b: 0.12, s: 0.06 });
        E(34, 14, 10.6, 5.6, HAIR, { m: fur(0.45) });
        E(25, 18, 2.8, 6, HAIR, { m: fur(0.45), b: -0.06 }); E(43, 18, 2.8, 6, HAIR, { m: fur(0.45) });
        for (const q of [[28, 17], [33, 16.6], [38, 17]]) P([[q[0] - 3, q[1] - 3], [q[0] + 3, q[1] - 3], [q[0] - 1.6, q[1] + 1]], HAIR, { v: 0.4 });
        R(25, 14.6, 19, 2.2, RED[6]); L(25, 14.4, 43.6, 14.4, RED[10]);
        E(27.5, 25, 1.6, 0.9, hx("#ff9a8e")); E(40.5, 25, 1.6, 0.9, hx("#ff9a8e"));
      });
      part(() => { E(34, 8, 4, 3.4, HAIR, { m: fur(0.45) }); R(31.4, 10, 5.4, 1.8, RED[6]); });
    });
    for (const x of [30, 38]) { E(x + look, 22, 0.8, 1.4, INK); D(x + look - 0.3, 21.3, 0.45, hx("#ffffff")); }
    L(28 + look, 19, 31.6 + look, 20, INK, 2); L(36.4 + look, 20, 40 + look, 19, INK, 2);
    L(33 + look, 26.2, 35 + look, 26.2, RED[2], 2);
    if (front) weapon();
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return meteor_hammer_hi;
},
function(){
const boot_jack_hi = (() => {
  // ブーツ脱ぎ台　12fps・48コマ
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
  const BOOT = ramp("#0e2c20", "#174a30", "#24703e", "#3c9a4e", "#8cd078");
  const PLANK = ramp("#4a2210", "#7c4420", "#ac6c32", "#d89a50", "#fccc84");
  const DENIM = ramp("#17225a", "#27449a", "#3668c0", "#5c94dc", "#a8d0f4");
  const WOOL = ramp("#7e86a6", "#b4bcd4", "#e2e8f4", "#ffffff");
  function scene(f, t, ph) {
    const tug = t < 0.3 ? Math.sin(t / 0.3 * Math.PI * 3) : 0;
    const pull = t < 0.3 ? 0 : t < 0.48 ? ease((t - 0.3) / 0.18) : t < 0.8 ? 1 : 1 - ease((t - 0.8) / 0.2);
    const fall = t < 0.42 ? 0 : t < 0.6 ? Math.pow((t - 0.42) / 0.18, 2) : t < 0.66 ? 1 - Math.sin((t - 0.6) / 0.06 * Math.PI) * 0.08 : t < 0.8 ? 1 : 1 - ease((t - 0.8) / 0.14);
    keep("jack", () => {
      part(() => {
        P([[61, 55], [40, 50], [28, 50], [38, 54], [26, 57], [33, 59], [59, 60]], PLANK, { v: 0.68, g: 0.18, e: 1, m: wood(0.24) });
        P([[59, 60], [33, 59], [26, 57], [26, 59], [33, 62], [59, 62]], PLANK, { v: 0.24, g: 0.1, e: 0.6, m: wood(0.2) });
        for (const x of [46, 54]) { D(x, 55, 1, METAL[5]); D(x - 0.3, 54.7, 0.5, METAL[11]); }
      });
      part(() => { B(52, 59, 8, 4, PLANK, 1, { m: wood(0.22), b: -0.04 }); });
    });
    keep("boot", () => {
      part(() => {
        P([[18, 30], [34, 30], [34, 45], [33, 56], [9, 56], [7, 53], [10, 48], [18, 45]], (lx, ly, x, y) => {
          const n = (lx - 26) / 8.6;
          let v = ly < 47 ? 0.6 - n * 0.22 - n * n * 0.14 : 0.66 - (ly - 47) * 0.03 - (lx - 20) * 0.008;
          if (ly < 45 && Math.abs(lx - 21.6) < 0.9) v += 0.3;
          v += (nz(lx * 1.2, ly * 1.2) - 0.5) * 0.16;
          return tone(BOOT, v, x, y);
        });
        B(7.6, 55, 27, 3.2, BOOT, 1, { b: -0.34 });
        B(27.6, 55, 7, 4.4, BOOT, 0, { b: -0.38 });
        for (let x = 10; x < 27; x += 3) L(x, 57.6, x, 58.8, BOOT[1], 2);
        L(18, 46, 23, 50, BOOT[2], 2); L(23, 50, 24, 54, BOOT[2]);
        L(10.6, 51, 14, 48.8, BOOT[11], 2);
      });
      part(() => { E(26, 30, 8.5, 3, BOOT, { b: 0.14 }); E(26, 30, 6.2, 1.8, BOOT, { b: -0.4 }); });
      part(() => { B(18, 34, 17, 3, GOLD, 0.6); B(29, 33.4, 4, 4.2, METAL, 1); R(30.2, 34.6, 1.6, 1.8, BOOT[2]); });
    }, 0, 0, fall * 1.35, 34, 57);
    const fx = -pull * 5 + tug, fy = -pull * 15 - (tug > 0.5 ? 1 : 0);
    if (pull > 0.05) {
      part(() => {
        S(26 + fx, 26 + fy, 26 + fx, 35 + fy, 4.4, 4, (lx, ly, x, y, v) => ((ly - fy + 40) % 4 < 2 ? tone(WOOL, v + 0.1, x, y) : tone(RED, v, x, y)));
        S(26 + fx, 36 + fy, 19 + fx, 38 + fy, 4, 3.6, (lx, ly, x, y, v) => (lx < 21 + fx ? tone(RED, v + 0.04, x, y) : tone(WOOL, v + 0.1, x, y)));
      });
    }
    const top = 5 + fy * 0.07;
    part(() => {
      P([[19 + fx, top], [33 + fx, top], [32 + fx, 29 + fy], [21 + fx, 29 + fy]], (lx, ly, x, y) => {
        const n = (lx - 26.4 - fx) / 7;
        const i = Math.floor((lx - fx) * Z), j = Math.floor((ly - fy) * Z);
        const v = 0.62 - n * 0.24 - n * n * 0.12 + (((i + j) % 4) === 0 ? 0.14 : 0) + (nz((lx - fx) * 0.4, (ly - fy) * 0.9) - 0.5) * 0.2;
        return tone(DENIM, v, x, y);
      });
    });
    part(() => { B(20 + fx, 26 + fy, 13, 3.4, DENIM, 1, { b: 0.08 }); for (let x = 21.4; x < 32; x += 2.2) D(x + fx, 27.6 + fy, 0.3, GOLD[9]); });
    for (let y = top + 2; y < 24 + fy; y += 1.4) D(27 + fx - (y - top) * 0.05, y, 0.3, GOLD[8]);
    L(22 + fx, 18 + fy, 25 + fx, 19.4 + fy, DENIM[2]);
    if (pull > 0.15 && pull < 0.95 && t < 0.6) {
      for (let k = 0; k < 10; k++) { G(9, 24 + k * 0.5, GOLD[9]); G(40, 16 + k * 0.5, GOLD[9]); G(43, 20 + k * 0.5, GOLD[9]); }
    }
    if (t > 0.6 && t < 0.72) { spark(58, 27, 2.2, GOLD[9]); spark(48, 22, 1.2, GOLD[9]); }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return boot_jack_hi;
},
function(){
const pixel_dissolve_hi = (() => {
  // 粒になって消える分解　12fps・48コマ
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
  const CUBE = ramp("#111c5a", "#1f44a4", "#2c7ad8", "#52bcf4", "#c4f4ff");
  let source = null;
  function cube() {
    const glass = (lx, ly, x, y) => (nz(lx * 0.35, ly * 0.35) - 0.5) * 0.2 + (Math.abs(((lx + ly * 0.6) % 17) - 8) < 1.2 ? 0.1 : 0);
    const face = (pts, v, g2) => P(pts, CUBE, { v, g: g2, e: 1, m: glass });
    face([[34, 19], [52, 29], [34, 39], [16, 29]], 0.82, 0.18);
    face([[16, 29], [34, 39], [34, 59], [16, 49]], 0.58, 0.24);
    face([[34, 39], [52, 29], [52, 49], [34, 59]], 0.34, 0.2);
    face([[34, 23], [45, 29], [34, 35], [23, 29]], 0.6, -0.3);
    face([[34, 25.6], [41, 29.4], [34, 33], [27, 29.4]], 0.92, 0.2);
    face([[19.6, 34.6], [30.4, 40.6], [30.4, 52.4], [19.6, 46.4]], 0.36, -0.2);
    face([[37.6, 40.6], [48.4, 34.6], [48.4, 46.4], [37.6, 52.4]], 0.18, -0.2);
    for (const q of [[16, 29, 34, 39], [34, 39, 52, 29], [34, 39, 34, 59], [34, 19, 16, 29], [34, 19, 52, 29]]) L(q[0], q[1], q[2], q[3], CUBE[11]);
    L(16, 49, 34, 59, CUBE[6]); L(34, 59, 52, 49, CUBE[4]);
    for (const q of [[22, 39, 27, 42], [27, 42, 27, 48], [42, 41, 45, 39], [45, 39, 45, 44]]) L(q[0], q[1], q[2], q[3], CUBE[9]);
    D(34, 29.4, 1.6, hx("#ffffff")); L(34, 26.6, 34, 32.4, CUBE[12]); L(31, 29.4, 37, 29.4, CUBE[12]);
    for (const q of [[34, 39], [16, 29], [52, 29], [34, 19]]) D(q[0], q[1], 0.9, hx("#ffffff"));
  }
  function scene(f, t, ph) {
    const amt = t < 0.15 ? 0 : t < 0.55 ? (t - 0.15) / 0.4 : t < 0.63 ? 1 : t < 0.95 ? 1 - (t - 0.63) / 0.32 : 0;
    if (!source) {
      open(); cube(); const d = depth; close();
      source = pool[d].slice();
      wipe(d);
    }
    const cell = 12, x0s = 35, y0s = 44;
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 8; i++) {
        const noise = ((i * 37 + j * 91 + i * j * 13) % 17) / 17;
        const order = cl((8 - i + j) / 18 + noise * 0.3 - 0.05);
        const m = ease((amt - order * 0.55) / 0.45);
        const dx = Math.round(m * (Math.sin(noise * 19 + m * 4) * 8 + (i - 3.5) * 1.6) * Z);
        const dy = Math.round(-m * (8 + noise * 14) * Math.min(1, (18 + j * 5 - 6) / 26) * Z);
        const moving = m > 0.04, size = m > 0.6 ? 7 : moving ? 10 : cell;
        const sx = x0s + i * cell, sy = y0s + j * cell;
        const draw = () => {
          for (let b = 0; b < size; b++) {
            for (let a = 0; a < size; a++) {
              const c = source[(sy + b) * SZ + sx + a];
              if (!c) continue;
              const X = sx + a + dx, Y = sy + b + dy;
              if (X < 1 || Y < 1 || X > SZ - 2 || Y > SZ - 2) continue;
              g[Y * SZ + X] = moving && (b === 0 || a === 0) ? CUBE[11] : moving && (b === size - 1 || a === size - 1) ? CUBE[3] : c;
              mark(X, Y);
            }
          }
        };
        if (moving) part(draw); else draw();
      }
    }
    for (let x = 18; x <= 50; x += 1) {
      const k = (Math.floor(x) + f) % 4;
      if (k < 2) G(x, 63 - (Math.floor(x / 2) + f) % 2 * 0.5, CUBE[k ? 7 : 10]);
    }
    for (let x = 24; x <= 44; x += 1) G(x, 64.6, CUBE[5], 1);
    for (let k = 0; k < 7; k++) {
      const u = (t * 2 + k / 7) % 1;
      spark(8 + (k * 29) % 52, 52 - u * 40, u < 0.5 ? 1.4 : 0.6, CUBE[8], CUBE[12]);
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
return pixel_dissolve_hi;
},
function(){
const burr_seeds_hi = (() => {
  // 服につくひっつき虫　12fps・48コマ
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
  const BURR = ramp("#1e3810", "#3a601a", "#628c28", "#94b83c", "#d0e478");
  const THORN = ramp("#4a3010", "#7c561c", "#b08a2c", "#dcbc4c", "#fff09a");
  const STEM = ramp("#3a220c", "#624018", "#8c6424", "#b88c3a");
  const FABRIC = ramp("#17225a", "#2a4292", "#3e66bc", "#6290da", "#a4c8f0");
  function burr(x, y, r, spin) {
    part(() => {
      for (let k = 0; k < 15; k++) {
        const a = spin + k / 15 * TAU, c = Math.cos(a), s = Math.sin(a);
        const ex = x + c * (r + 3.2), ey = y + s * (r + 3.2);
        S(x + c * r * 0.8, y + s * r * 0.8, ex, ey, 0.45, 0.2, THORN, { b: c * -0.1 + s * -0.14 });
        L(ex, ey, ex - s * 1.4 - c * 0.5, ey + c * 1.4 - s * 0.5, THORN[9]);
      }
      E(x, y, r, r * 1.08, BURR, { m: mottle(1.4, 0.18) });
      if (r > 3) for (const p of [[-2.4, -1.4], [1, 1], [2.2, -2.2], [-1, 3], [2.6, 2], [0, -3], [-3, 1.6], [0.4, -1]]) {
        const u = p[0] * r / 5.5, v = p[1] * r / 5.5;
        L(x + u, y + v, x + u * 1.3, y + v * 1.3 - 0.9, THORN[10]);
        D(x + u + 0.4, y + v + 0.4, 0.4, BURR[1]);
      }
    });
  }
  function leaf(pts, v, x0, y0, x1, y1) {
    part(() => {
      P(pts, GREEN, { v, g: 0.3, e: 1, m: mottle(0.8, 0.14) });
      L(x0, y0, x1, y1, GREEN[9]);
      for (const u of [0.3, 0.55, 0.78]) {
        const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
        L(px, py, px - 1.6, py - 1.8, GREEN[7]); L(px, py, px + 2, py + 0.6, GREEN[7]);
      }
    });
  }
  function scene(f, t, ph) {
    const sway = Math.round(Math.sin(ph * 2) * 2) / 2;
    const hit = t > 0.36 ? Math.sin((t - 0.36) * 40) * Math.max(0, 1 - (t - 0.36) * 3.5) : 0;
    const cx = Math.round(hit * 2 * 2) / 2;
    part(() => {
      S(14, 61, 17, 40, 1.8, 1.4, STEM, { b: 0.1 });
      S(17, 40, 14 + sway, 24, 1.4, 1, STEM, { b: 0.1 });
      S(17, 40, 28 + sway, 29, 1.2, 0.9, STEM);
      S(16, 48, 25 + sway, 45, 1.1, 0.9, STEM);
    });
    keep("leaves", () => {
      leaf([[15, 54], [9, 51], [6, 47], [5, 41], [10, 42], [13, 45]], 0.58, 15, 53.4, 6, 42.4);
      leaf([[15, 58], [19, 54.6], [23, 53], [32, 54], [29, 58], [26, 60], [20, 60]], 0.44, 16, 58, 31, 54.4);
    });
    burr(15 + sway, 21, 6, 0.2);
    keep("low", () => burr(16, 37, 5.5, 0.7));
    burr(27 + sway, 46, 5.5, 0.4);
    keep("cloth" + cx, () => {
      part(() => {
        P([[39 + cx, 27], [60, 29], [60 - cx, 58], [56, 56], [51 - cx, 60], [45, 57], [38 - cx, 59]], (lx, ly, x, y) => {
          const fold = Math.sin((lx + cx * (ly - 27) / 16) * 0.4);
          const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
          let v = 0.52 + fold * 0.24 + (((i + j) % 4) === 0 ? 0.16 : ((i - j + 400) % 4) === 0 ? -0.08 : 0);
          v += (h2(i, j) - 0.5) * 0.14;
          return tone(FABRIC, v, x, y);
        });
        for (let x = 42; x < 58; x += 2.6) L(x + cx / 2, 31, x + 1.4 + cx / 2, 31.1, METAL[9], 2);
        for (let x = 39; x < 60; x += 1.6) L(x - cx, 57.6 + Math.sin(x) * 0.8, x - cx - 0.3, 60.4, FABRIC[x % 3.2 < 1.6 ? 8 : 5]);
      });
    });
    const home = [28 + sway, 24];
    if (t < 0.18) {
      burr(home[0] + (f % 2) * 0.6, home[1], 5.5, 0);
    } else if (t < 0.36) {
      const u = (t - 0.18) / 0.18;
      burr(28 + u * 21, 24 + u * 18 - Math.sin(u * Math.PI) * 14, 5.5, u * 7);
      for (let k = 1; k < 8; k++) {
        const v = u - k * 0.05;
        if (v > 0) G(28 + v * 21, 24 + v * 18 - Math.sin(v * Math.PI) * 14, k < 4 ? hx("#ffffff") : THORN[10]);
      }
    } else if (t < 0.78) {
      burr(49 + cx, 42, 5.5, 7);
      if (t < 0.46) { spark(40, 36, 2, GOLD[9]); spark(58, 37, 2, GOLD[9]); }
    } else if (t < 0.9) {
      const u = (t - 0.78) / 0.12;
      burr(49, 42 + u * u * 15, 5.5 - u * 2.5, 7 + u * 3);
    }
    if (t >= 0.8) burr(home[0], home[1], 1.5 + ease((t - 0.8) / 0.2) * 4, 0);
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return burr_seeds_hi;
},
function(){
const cinnabar_hi = (() => {
  // 朱色の辰砂結晶　12fps・48コマ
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
  const ROCK = ramp("#5c6078", "#8c90a6", "#bcbecc", "#e4e4ea", "#fffdf6");
  const CIN = ramp("#40040e", "#780a18", "#b41620", "#e43028", "#ff6a4c");
  const LIT = ramp("#8a0c18", "#d02420", "#ff5438", "#ff9a72", "#fff0d8");
  function crystal(bx, by, tx, ty, w, on) {
    const dx = tx - bx, dy = ty - by, len = Math.sqrt(dx * dx + dy * dy), nx = -dy / len, ny = dx / len;
    const at = (u, v) => [bx + dx * u + nx * v * w, by + dy * u + ny * v * w];
    const R0 = on ? LIT : CIN, gloss = (lx, ly, x, y) => mottle(0.7, 0.2)(lx, ly, x, y) + (h2(x, y) > 0.975 ? 0.2 : 0);
    const face = (pts, v, g2) => P(pts, R0, { v, g: g2, e: 0.6, m: gloss });
    part(() => {
      face([at(0, -1), at(0.74, -1), at(1, 0), at(0.74, 1), at(0, 1)], 0.42, 0.14);
      face([at(0, -1), at(0.74, -1), at(0.82, -0.28), at(0, -0.28)], 0.66, 0.2);
      face([at(0, 0.38), at(0.82, 0.38), at(0.74, 1), at(0, 1)], 0.2, 0.1);
      face([at(0.74, -1), at(1, 0), at(0.82, -0.28)], 0.92, 0.06);
      face([at(1, 0), at(0.82, -0.28), at(0.82, 0.38)], 0.74, 0.1);
      face([at(1, 0), at(0.74, 1), at(0.82, 0.38)], 0.34, 0.1);
      const p = at(0.82, -0.28), q = at(0.04, -0.28), r = at(0.82, 0.38), s = at(0.04, 0.38), tip = at(1, 0);
      L(p[0], p[1], q[0], q[1], R0[on ? 12 : 10]);
      L(r[0], r[1], s[0], s[1], R0[on ? 8 : 7]);
      L(p[0], p[1], r[0], r[1], R0[9]);
      L(p[0], p[1], tip[0], tip[1], R0[on ? 12 : 11]);
      const a = at(0.2, -0.66), b = at(0.56, -0.66);
      L(a[0], a[1], b[0], b[1], R0[on ? 12 : 9], 2);
      D(p[0], p[1], 0.6, hx("#ffd8d0"));
    });
  }
  const SPEC = [[24, 44, 11, 22, 5], [42, 44, 56, 21, 5.5], [33, 46, 32, 7, 8], [26, 49, 17, 33, 5], [42, 49, 50, 33, 5], [34, 52, 36, 33, 5.5]];
  function scene(f, t, ph) {
    const active = Math.floor(f / 8) % 6;
    keep("rock", () => {
      part(() => {
        const face = (pts, v, g2) => P(pts, ROCK, { v, g: g2, e: 0.9, m: mottle(1, 0.3) });
        face([[5, 54], [9, 45], [18, 42], [27, 46], [40, 43], [52, 42], [61, 49], [63, 57], [54, 62], [14, 62]], 0.6, 0.2);
        face([[9, 45], [18, 42], [27, 46], [20, 51], [10, 52]], 0.88, 0.1);
        face([[40, 43], [52, 42], [61, 49], [50, 50]], 0.76, 0.1);
        face([[5, 54], [20, 51], [30, 62], [14, 62]], 0.44, 0.1);
        face([[50, 50], [61, 49], [63, 57], [54, 62], [44, 62]], 0.26, 0.1);
        face([[20, 51], [36, 48], [50, 50], [40, 56], [28, 56]], 0.74, 0.14);
        L(20, 51, 28, 60, ROCK[2]); L(40, 56, 46, 61, ROCK[4]); L(12, 56, 17, 58, ROCK[4]); L(52, 54, 57, 58, ROCK[2]);
        for (let k = 0; k < 26; k++) { const x = 10 + h2(k, 3) * 48, y = 51 + h2(k, 9) * 10; D(x, y, 0.35, k % 3 ? ROCK[3] : CIN[8]); }
      });
    });
    SPEC.forEach((s, k) => keep("c" + k + (active === k), () => crystal(s[0], s[1], s[2], s[3], s[4], active === k)));
    keep("nubs", () => {
      part(() => { E(15, 51, 3, 2.6, CIN, { s: 0.4 }); E(53, 53, 2.6, 2.2, CIN, { s: 0.4 }); D(14, 50, 0.6, hx("#ffd8d0")); D(52, 52, 0.6, hx("#ffd8d0")); });
    });
    const s = SPEC[active], gx = s[0] + (s[2] - s[0]) * 0.8, gy = s[1] + (s[3] - s[1]) * 0.8;
    spark(gx - 1.4, gy, f % 8 < 2 || f % 8 > 5 ? 1.2 : 3, LIT[10]);
    for (let k = 0; k < 16; k++) {
      const u = (t * 2 + k * 0.37) % 1, left = k % 2;
      const x = (left ? 8 : 59) + (left ? 1 : -1) * (k % 4) + Math.sin(u * 7 + k);
      const y = 24 + u * 26 + (k % 3) * 2;
      G(x, y, CIN[k % 3 ? 9 : 7], k < 9 ? 2 : 1);
      if (u < 0.5) G(x, y - 1.2, CIN[11], 1);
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
return cinnabar_hi;
},
function(){
const donation_bus_hi = (() => {
  // 献血の移動バス　12fps・48コマ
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
  const BODY = ramp("#636a8c", "#99a2c0", "#cbd3e6", "#eef2fa", "#ffffff");
  const BLOOD = ramp("#5a081a", "#98101e", "#d01c2e", "#f2463c", "#ff8c72");
  const GLASS = ramp("#18285c", "#2456a0", "#3a8cd0", "#78ccf0", "#e0faff");
  const sheen = (lx, ly, x, y) => tone(GLASS, 0.66 - (ly - 24) * 0.02 + (((lx + ly) % 9) < 1.6 ? 0.28 : 0), x, y);
  function scene(f, t, ph) {
    const hop = Math.round(Math.max(0, Math.sin(ph * 2)) * 3 * 2) / 2;
    const door = ease(Math.sin(ph) * 1.6);
    const bounce = f % 8 < 4 ? 0 : 0.5;
    keep("bus", () => {
      part(() => {
        B(5, 17, 58, 36, BODY, 6, { b: 0.06, e: 2.4 });
        CY(5.6, 44, 56.6, 4.2, BLOOD, { h: true, b: 0.04 });
        R(6, 48.6, 56, 1, BLOOD[3]);
        L(8, 42.4, 60, 42.4, BLOOD[9]);
        L(6, 51, 61, 51, BODY[3]);
        for (const x of [32, 36.6]) L(x, 19, x, 43, BODY[6]);
      });
      part(() => { B(22, 13, 24, 5, BODY, 2); for (let x = 25; x < 44; x += 3) L(x, 14.4, x, 16.4, BODY[3], 2); });
      part(() => { P([[51.4, 21.4], [59.4, 21.4], [61.6, 25], [61.6, 35.6], [51.4, 35.6]], DARK, { v: 0.4 }); P([[52.4, 22.4], [59, 22.4], [60.6, 25.4], [60.6, 34.6], [52.4, 34.6]], sheen); });
      part(() => { B(7.4, 21.4, 10.2, 12.2, METAL, 2); R(8.6, 22.6, 7.8, 9.8, sheen); });
    });
    keep("inside", () => {
      part(() => { R(39, 27, 12, 23, DARK[2]); });
    });
    if (door > 0) {
      keep("nurse", () => {
        R(40, 29, 10, 20, (lx, ly, x, y) => tone(ORANGE, 0.96 - (ly - 29) * 0.022, x, y));
        R(40, 29, 10, 3, GOLD[9]);
        E(45, 37.4, 3.1, 3.1, SKIN, { b: 0.1 }); E(45, 35, 3.5, 2.2, WOOD, { m: fur(0.4) });
        P([[41, 49], [42, 41], [48, 41], [49, 49]], BODY, { v: 0.8 });
        for (const x of [44, 46.4]) D(x, 37.6, 0.5, INK);
        L(44.4, 39, 45.8, 39, BLOOD[5]);
        B(43, 32.6, 4, 2.2, BODY, 0.6); R(44.7, 32.8, 0.8, 1.6, BLOOD[6]);
        R(44, 43.4, 3, 1, BLOOD[6]); R(45, 42.4, 1, 3, BLOOD[6]);
      });
    }
    const w = 12 - door * 9;
    part(() => {
      B(39, 27, w, 23, BODY, 0.6, { b: -0.04 });
      if (w > 5) { R(40.6, 30, w - 3.4, 9, sheen); L(40.6, 30, 40.6, 38.4, METAL[3]); }
      R(39 + w - 2.4, 40.4, 1.2, 2.6, DARK[6]);
    });
    keep("awning", () => {
      part(() => {
        for (let k = 0; k < 5; k++) {
          const a = 33 + k * 5 - (k === 0 ? 0 : 0), b = Math.min(58, a + 5);
          const ta = 35 + k * 4, tb = 39 + k * 4;
          const r = k % 2 ? BODY : BLOOD;
          P([[ta, 22], [tb, 22], [b, 27], [a, 27]], r, { v: k % 2 ? 0.82 : 0.62, g: 0.2, e: 0.7 });
          E((a + b) / 2, 27.4, 2.2, 1.5, r, { b: -0.1 });
        }
        L(35, 21.6, 55, 21.6, METAL[3], 2);
      });
    });
    const y = 34 - hop;
    part(() => {
      E(25, y + 3, 5.6, 5.6, BLOOD, { s: 0.25 });
      P([[25, y - 9], [20, y + 1], [30, y + 1]], BLOOD, { v: 0.6, g: 0.16, e: 0 });
      D(22, y + 1.4, 1, hx("#ffffff")); D(22.6, y - 0.6, 0.6, hx("#ffd0c8")); D(23.2, y - 2, 0.4, hx("#ffd0c8"));
    });
    part(() => {
      E(11.6, 38 - bounce, 3.2, 3, BLOOD, { s: 0.3 }); E(17, 38 - bounce, 3.2, 3, BLOOD);
      P([[8, 39 - bounce], [20.8, 39 - bounce], [14.4, 45.4 - bounce]], BLOOD, { v: 0.54, e: 0 });
      D(10, 37 - bounce, 0.8, hx("#ffffff"));
    });
    if (hop > 1) for (let k = 0; k < 3; k++) { G(34, 33 - k * 2 - hop, BLOOD[10]); G(17 - k, 26 - k, BLOOD[10]); }
    part(() => { B(59, 44.4, 3.4, 4.4, f % 12 < 6 ? GOLD : ORANGE, 1, { b: f % 12 < 6 ? 0.2 : -0.14 }); });
    B(4.6, 39.6, 2.4, 4.6, BLOOD, 0.6);
    for (const x of [17, 52]) {
      keep("tire" + x, () => {
        part(() => {
          E(x, 53, 7.1, 7.1, DARK, { b: -0.02 });
          for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; D(x + Math.cos(a) * 6, 53 + Math.sin(a) * 6, 0.45, DARK[1]); }
          E(x, 53, 3.6, 3.6, METAL, { s: 0.3 });
        });
      });
      for (let k = 0; k < 4; k++) { const a = t * TAU * 2 + k * TAU / 4; D(x + Math.cos(a) * 2.1, 53 + Math.sin(a) * 2.1, 0.65, k % 2 ? METAL[2] : DARK[3]); }
      D(x, 53, 0.9, METAL[11]);
    }
    part(() => R(26, 52.4, 17, 2, DARK[6]));
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return donation_bus_hi;
},
function(){
const spherical_gas_tank_hi = (() => {
  // 球形のガス貯蔵タンク　12fps・48コマ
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
  const TANK = ramp("#1c4448", "#356e6c", "#5c9e90", "#92c8b4", "#dcf6e8");
  const cx = 34, cy = 29, r = 22;
  const stairs = [];
  for (let k = 0; k <= 80; k++) {
    const u = k / 80, y = 50 - u * 42, w = Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy)));
    stairs.push([cx - Math.cos(u * Math.PI * 0.92) * (w + 1), y]);
  }
  function scene(f, t, ph) {
    keep("globe", () => {
      part(() => { B(5, 58, 59, 3.6, DARK, 1, { b: 0.14, m: mottle(1.6, 0.24) }); });
      part(() => { for (const x of [23, 45]) CY(x - 1, 42, 4, 16, DARK, { b: 0.08 }); });
      part(() => {
        E(cx, cy, r, r, TANK, { s: 0.2, m: mottle(0.35, 0.07) });
        for (const a of [-0.9, -0.35, 0.35, 0.9]) {
          for (let y = -21.4; y <= 21.4; y += 0.4) {
            const w = Math.sqrt(r * r - y * y), x = cx + Math.sin(a) * w;
            D(x, cy + y, 0.25, TANK[a < 0 ? 5 : 3]);
          }
        }
        for (let x = -21.6; x <= 21.6; x += 0.4) {
          const y = cy + 2 + 5 * Math.sqrt(Math.max(0, 1 - x * x / 484));
          D(cx + x, y, 0.45, TANK[2]); D(cx + x, y + 1, 0.3, TANK[11]);
          if (Math.abs((x + 30) % 4) < 0.4) D(cx + x, y - 1.2, 0.35, TANK[10]);
          D(cx + x * 0.86, cy - 12 + 2.6 * Math.sqrt(Math.max(0, 1 - x * x / 484)), 0.25, TANK[4]);
        }
      });
    });
    for (const off of [0, 0.5]) {
      const a = ((t + off) % 1) * Math.PI - Math.PI / 2;
      for (let y = -17; y <= 17; y += 0.4) {
        const w = Math.sqrt(r * r - y * y), x = cx + Math.sin(a) * w;
        const thick = 0.6 + 2.6 * Math.max(0, 1 - Math.abs(y + 6) / 10) * Math.cos(a);
        const X = Math.floor((x + 0.5) * Z), Y = Math.floor((cy + y + 0.5) * Z), n = Math.round(thick * Z);
        for (let k = -n >> 1; k <= n >> 1; k++) {
          const i = Y * SZ + X + k;
          if (Math.abs((X + k + 0.5) / Z - 0.5 - cx) < w - 1.4 && g[i]) g[i] = mix(g[i], TANK[12], Math.abs(k) * 4 < n ? 0.62 : 0.3);
        }
      }
    }
    keep("frame", () => {
      E(24, 19, 4.2, 3.2, TANK, { b: 0.28 }); D(22.4, 18, 1.4, hx("#ffffff")); D(25, 16.6, 0.6, hx("#ffffff"));
      for (const q of [[13, 25], [25, 13], [43, 55], [55, 43]]) L(q[0], 44, q[1], 57, DARK[8], 2);
      part(() => {
        for (const x of [13, 27, 40, 53]) {
          const side = x === 13 || x === 53, y = side ? 38 : 47;
          CY(x - 1, y, 4, side ? 20 : 11, METAL, { m: brushed(0.1, true) });
          B(x - 2.4, y - 0.6, 6.8, 2, METAL, 0.6, { b: -0.14 });
          B(x - 2.4, 56.8, 6.8, 2.4, DARK, 0.6, { b: 0.22 });
        }
      });
      part(() => { for (const p of stairs) R(p[0] - 1, p[1], 3, 1.6, GOLD[7]); });
      stairs.forEach((p, k) => {
        if (k % 3 === 0) L(p[0] - 1, p[1], p[0] + 1.4, p[1], GOLD[11]);
        if (k % 6 === 0) L(p[0], p[1] - 4, p[0], p[1] - 0.6, METAL[2], 2);
      });
      for (let k = 1; k < stairs.length; k++) L(stairs[k - 1][0], stairs[k - 1][1] - 4, stairs[k][0], stairs[k][1] - 4, METAL[10], 2);
      part(() => { CY(27, 6, 15, 2.4, METAL); CY(32, 4, 5, 2.6, DARK, { b: 0.2 }); for (let x = 28; x <= 41; x += 3.2) L(x, 4.4, x, 6, METAL[6]); L(28, 4.2, 40.8, 4.2, METAL[10]); });
    });
    const on = f % 16 < 8;
    part(() => { E(34, 3.4, 2.4, 2, on ? RED : DARK, { b: on ? 0.3 : 0.04, s: 0.4 }); if (on) D(33.2, 2.8, 0.6, hx("#ffffff")); });
    if (on) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { G(34 + s * (4.6 + k * 0.6), 3.2, RED[k < 2 ? 10 : 8]); G(34 + s * (4.6 + k * 0.6), 1.8 - k * 0.2, RED[9], 1); }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return spherical_gas_tank_hi;
},
function(){
const vanishing_message_hi = (() => {
  // 消えるメッセージ　12fps・48コマ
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
  const BUB = ramp("#1c3c86", "#2c68c0", "#48a0e4", "#82d2f8", "#dcfaff");
  const FACE = ramp("#8a92b4", "#c0c8de", "#e8ecf6", "#ffffff");
  function bubble(dots) {
    const gl = (lx, ly) => (Math.abs(lx + ly * 0.9 - 33) < 2.2 ? 0.1 : 0) + (nz(lx * 0.3, ly * 0.3) - 0.5) * 0.08;
    B(6, 9, 48, 34, BUB, 9, { b: 0.02, e: 2.4, m: gl });
    P([[13, 40], [25, 40], [11, 53.4]], BUB, { v: 0.4, g: 0.12, e: 0.8 });
    L(12, 49.4, 18, 42.6, BUB[8], 2);
    L(12, 12, 16, 10.6, BUB[12], 2); L(10.6, 16, 11.6, 12.8, BUB[12], 2);
    for (let k = 0; k < 3; k++) {
      const up = Math.floor(dots / 4) === k ? 1 : 0;
      E(19 + k * 11, 19 - up, 3.1, 3.1, FACE, { b: 0.06 });
    }
    B(13, 28, 34, 3.2, FACE, 1.4, { b: 0.14 });
    B(13, 34, 24, 3.2, BUB, 1.4, { b: 0.42 });
  }
  function scene(f, t, ph) {
    const gone = t < 0.2 ? 0 : t < 0.62 ? (t - 0.2) / 0.42 : t < 0.72 ? 1 : t < 0.94 ? 1 - (t - 0.72) / 0.22 : 0;
    const edge = 55 - gone * 56;
    const dots = Math.floor(f % 24 / 4);
    let s = store["b" + dots];
    if (!s) { keep("b" + dots, () => bubble(dots * 4)); s = store["b" + dots]; wipe(0); }
    part(() => {
      for (let y = s.bb[1]; y <= s.bb[3]; y++) {
        const ly = Math.floor(y / Z / 1.3);
        const lim = Math.floor((edge - ((ly * 7) % 5) + 2.5) * Z);
        for (let x = s.bb[0]; x <= s.bb[2] && x < lim; x++) {
          const c = s.d[y * SZ + x];
          if (c) { g[y * SZ + x] = c; mark(x, y); }
        }
      }
    });
    if (gone > 0) {
      for (let y = 10; y < 52; y += 2.5) {
        for (let x = 8; x < 54; x += 2.5) {
          const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), src = s.d[Y * SZ + X];
          if (!src || x < edge) continue;
          const d = (x - edge) / 18;
          if (d >= 1) continue;
          const px = x + d * 9 + Math.sin(y + d * 5) * 2, py = y - d * 8 + Math.cos(x) * d * 3;
          const size = d < 0.3 ? 4 : d < 0.6 ? 3 : d < 0.82 ? 2 : 1;
          G(px, py, src, size);
          if (size > 2) G(px, py, mix(src, WHITE, 0.6), 1);
        }
      }
    }
    const left = 1 - (t < 0.62 ? t / 0.62 : t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28);
    keep("clock", () => {
      part(() => { E(50, 50, 10.5, 10.5, METAL, { b: 0.08, s: 0.3 }); E(50, 50, 9, 9, DARK, { b: 0.1 }); });
    });
    const col = left < 0.3 ? RED : ORANGE, from = (1 - left) * TAU;
    shape(41, 41, 59, 59, (lx, ly, x, y) => {
      const dx = lx - 50, dy = ly - 50, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 9 || d < 5.6) return 0;
      if ((Math.atan2(dx, -dy) + TAU) % TAU < from) return 0;
      return tone(col, 0.74 - (dx + dy) * 0.022 - Math.abs(d - 7.2) * 0.1, x, y);
    });
    part(() => {
      E(50, 50, 5.2, 5.2, FACE, { b: 0.12, s: 0 });
      for (let k = 0; k < 8; k++) D(50 + Math.sin(k / 8 * TAU) * 4.2, 50 - Math.cos(k / 8 * TAU) * 4.2, k % 2 ? 0.25 : 0.45, DARK[6]);
    });
    L(50, 50, 50 + Math.sin(from) * 3.8, 50 - Math.cos(from) * 3.8, DARK[3], 2);
    L(50, 50, 50, 46.6, BUB[3], 2);
    D(50, 50, 0.9, GOLD[8]);
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return vanishing_message_hi;
},
function(){
const ups_battery_hi = (() => {
  // 無停電電源装置　12fps・48コマ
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
  const CASE = ramp("#10101a", "#22232f", "#363846", "#545869", "#8c92a8");
  const LCD = ramp("#04060c", "#0c1220", "#17243a", "#2a3c58");
  const matte = (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.12;
  function scene(f, t, ph) {
    const power = t < 0.2 ? 0 : t < 0.85 ? 1 : 0;
    const bars = !power ? 1 : Math.min(5, 1 + Math.floor((t - 0.2) / 0.1));
    keep("box", () => {
      part(() => {
        for (const q of [[12, 40, 8, 46], [8, 46, 8, 58], [8, 58, 14, 60]]) S(q[0], q[1], q[2], q[3], 1.7, 1.7, CASE, { b: 0.06 });
        B(9.4, 39, 3.6, 4, CASE, 0.8, { b: 0.1 });
      });
      part(() => {
        P([[10, 34], [18, 26], [62, 26], [55, 34]], CASE, { v: 0.76, g: 0.18, e: 0.8, m: matte });
        P([[55, 34], [62, 26], [62, 50], [55, 58]], CASE, { v: 0.24, g: 0.14, e: 0.6, m: matte });
        B(10, 34, 46, 25, CASE, 2, { m: matte });
        L(11, 34, 55, 34, CASE[11]);
      });
      part(() => { B(12, 59, 8, 3, CASE, 0); B(46, 59, 8, 3, CASE, 0); });
      for (const x of [21, 33, 45]) {
        part(() => P([[x, 32], [x + 4, 28], [x + 11, 28], [x + 7, 32]], CASE, { v: 0.94, g: 0.1, e: 0.7 }));
        L(x + 4.4, 29.6, x + 3.4, 30.8, INK, 2); L(x + 7.6, 29.2, x + 6.6, 30.4, INK, 2); D(x + 6, 30.6, 0.45, INK);
      }
      part(() => { B(14, 39, 27, 13, LCD, 1, { b: -0.1 }); R(41, 43, 2, 5, CASE[10]); });
      for (let y = 54; y < 58; y += 1.6) { R(16, y, 24, 0.7, CASE[1]); L(16, y + 0.6, 39, y + 0.6, CASE[9]); }
      L(58, 34, 58, 48, CASE[8], 2); L(60, 32, 60, 46, CASE[8], 2);
      D(12.6, 36.4, 0.6, METAL[8]); D(53, 36.4, 0.6, METAL[8]); D(53, 56, 0.6, METAL[5]); D(12.6, 56, 0.6, METAL[5]);
    });
    for (let k = 0; k < 5; k++) {
      const x = 16 + k * 5, lit = k < bars;
      B(x, 41, 4, 9, lit ? (power ? GREEN : ORANGE) : LCD, 0.6, { b: lit ? 0.14 : 0.3 });
    }
    const blink = f % 10 < 5;
    part(() => { E(49, 42, 3.2, 3.2, ORANGE, { b: blink ? 0.24 : -0.44, s: 0.4 }); if (blink) D(48, 41, 0.8, hx("#ffffff")); });
    if (blink) for (let k = 0; k < 3; k++) { G(49, 37.6 - k * 0.6, ORANGE[9]); G(53.6 + k * 0.6, 42, ORANGE[9]); G(52.6 + k * 0.45, 38.4 - k * 0.45, ORANGE[9]); }
    part(() => { E(49, 51, 2.7, 2.7, METAL, { b: -0.16 }); E(49, 51, 1.6, 1.6, power ? GREEN : DARK, { b: 0.14, s: 0.4 }); });
    if (power && !(t < 0.3 && f % 2)) {
      const big = t < 0.32 ? 1 : 0;
      part(() => {
        P([[36, 6 - big], [23 - big, 17], [31, 17], [27, 27], [44 + big, 11], [35, 11], [42, 6 - big]], GOLD, { v: 0.72, g: 0.34, e: 1.4 });
        L(35.6, 7.4 - big, 26 - big, 15.6, GOLD[12], 2);
      });
      spark(17, 12, f % 8 < 4 ? 3 : 1.2, GOLD[9]);
      spark(50, 18, f % 8 < 4 ? 1.2 : 3, GOLD[9]);
    } else if (!power) {
      const pts = [[36, 6], [23, 17], [31, 17], [27, 27], [44, 11], [35, 11], [42, 6], [36, 6]];
      for (let i = 0; i < pts.length - 1; i++) {
        for (let u = 0; u < 1; u += 0.2) G(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, METAL[3], 1);
      }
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
return ups_battery_hi;
}
]);
