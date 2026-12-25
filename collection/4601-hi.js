window.pixelBatch("4601-hi",[
function(){
const ratatouille_hi = (() => {
  // ラタトゥイユ　12fps・48コマ
  const S = 68, N = 48, PAD = 3, ZOOM = 1;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const ENAMEL = tx(RED, "peel", 0.55), SAUCE = mat(RED.r, TX.stone);
  function slice(x, y, rx, ry, skin, flesh, seed, k) {
    part(() => {
      ell(x, y + 0.5, rx, ry, skin, -0.08);
      ell(x, y - 0.1, rx - 0.3, ry - 0.3, skin);
      ell(x, y - 0.35, rx - 1.2, ry - 1.05, flesh, 0.1);
      ell(x, y - 0.35, rx - 2.6, ry - 2.1, flesh, -0.03);
      for (let i = 0; i < 7; i++) {
        const a = i * TAU / 7 + k;
        const sx = x + Math.cos(a) * (rx - 2.4), sy = y - 0.35 + Math.sin(a) * (ry - 2);
        ell(sx, sy, 0.55, 0.4, seed);
        line(x, y - 0.35, x + Math.cos(a + 0.45) * (rx - 2), y - 0.35 + Math.sin(a + 0.45) * (ry - 1.7), shade(flesh, 0.55, 0, 0));
      }
      arc(x, y - 0.35, rx - 0.9, ry - 0.8, 3.4, 4.7, shade(flesh, 0.98, 0, 0));
    });
  }
  function pot() {
    // 取っ手と胴
    part(() => {
      box(3, 35, 10, 7, ENAMEL, 2.5); box(55, 35, 10, 7, ENAMEL, 2.5);
    });
    box(5, 38, 4, 2, DARK.r[1], 1); box(59, 38, 4, 2, DARK.r[1], 1);
    part(() => area(8, 36, 60, 61, (u, v, x, y) => {
      const nx = (u - 34) / 26.5;
      if (Math.abs(nx) > 1) return 0;
      const bottom = 36 + 25 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(nx), 4)), 0.5);
      if (v > bottom || v < 36) return 0;
      let l = 0.6 - 0.42 * nx - (v - 48) / 52 - Math.pow(Math.abs(nx), 6) * 0.2;
      if (nx > -0.72 && nx < -0.6 && v > 46 && v < 57) l = 0.98;
      if (nx > -0.55 && nx < -0.51 && v > 48 && v < 55) l = 0.88;
      if (v > bottom - 1.6) l += nx > 0 ? 0.14 : -0.06;
      if (Math.abs(v - (55.5 - nx * nx * 4)) < 0.3) l -= 0.2;
      return shade(ENAMEL, l, x, y);
    }));
    [[11.5, 38.5], [56.5, 38.5]].forEach(q => { dot(q[0], q[1], 1.1, GOLD); });
    part(() => ell(34, 36, 28, 14, ENAMEL, 0.1));
    ell(34, 36, 26, 12.6, tx(RED, "peel"), 0.02);
    ell(34, 36, 24.5, 11.5, RED.r[1]);
    ell(34, 37, 23.5, 10.5, SAUCE, -0.14);
    ell(34, 37.5, 19, 8.4, mat(ORANGE.r, TX.stone), -0.24);
    arc(34, 36, 27, 13.2, 3.5, 4.5, C("ffc0a8"), 2);
    arc(34, 36, 27, 13.2, 0.4, 1.1, C("ff6a58"));
    for (let i = 0; i < 60; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 60);
      dot(34 + Math.cos(a) * r * 21, 37 + Math.sin(a) * r * 9, 0.45, i % 3 ? ORANGE.r[11] : GOLD.r[13]);
    }
    const veg = [[GREEN, tx(GREEN, "peel"), CREAM.r[15]], [GOLD, LEMON, GOLD.r[8]], [PURPLE, tx(CREAM, "skin"), GOLD.r[8]], [RED, tx(ORANGE, "peel"), LEMON.r[20]]];
    veg[0][1] = mat(ramp("35a253 6cca55 bdea78 e4f8a8 fbffd8"), TX.peel);
    veg[3][1] = mat(ramp("a3162a d02432 ec3d3c ff6a58 ff9a80"), TX.peel);
    const list = [];
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.15;
      list.push([34 + 18.5 * Math.cos(a), 36.5 + 7.5 * Math.sin(a), 5.6, 4.3, k % 4, k]);
    }
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + 0.6;
      list.push([34 + 8.8 * Math.cos(a), 36 + 3.7 * Math.sin(a), 5.3, 4.1, (k + 2) % 4, k + 2]);
    }
    list.sort((p, q) => p[1] - q[1]);
    for (const s of list) slice(s[0], s[1], s[2], s[3], veg[s[4]][0], veg[s[4]][1], veg[s[4]][2], s[5]);
    slice(34, 35.3, 4.6, 3.5, RED, veg[3][1], LEMON.r[20], 1);
    // タイムの小枝
    part(() => {
      chain([[30, 35], [33, 33], [37, 32.4]], 0.45, 0.3, GREEN);
      [[31, 33.4, -1], [32.6, 34.6, 1], [34, 32, -1], [35.4, 34, 1], [37, 31.6, -1], [38.2, 33, 1]].forEach(q => ell(q[0], q[1], 1.5, 0.95, GREEN, 0.12));
    });
    for (let i = 0; i < 46; i++) {
      const x = 14 + grain(i, 3) * 40, y = 30 + grain(i, 9) * 14;
      line(x, y, x + 0.4, y, i % 2 ? GREEN.r[5] : DARK.r[3]);
    }
  }
  function scene(f, ph) {
    still("pot", pot);
    [[18, 41, 0], [46, 44, 17], [52, 34, 31], [27, 46, 9], [40, 29, 39]].forEach(b => {
      const t = (f + b[2]) % 24;
      if (t < 8) {
        ell(b[0], b[1] - t / 10, 0.7 + t / 8, 0.6 + t / 10, ORANGE, 0.2);
      } else if (t < 17) {
        const r = 1.5 + (t - 8) / 8;
        part(() => ell(b[0], b[1] - 1, r, r * 0.92, tx(ORANGE, "skin", 0.8), 0.12), true);
        dot(b[0] - r * 0.4, b[1] - 1 - r * 0.4, 0.5, W);
      } else if (t < 20) {
        const d = (t - 16) * 1.1;
        [[-1.3, -0.8], [1.3, -0.8], [0, -1.6], [-1.5, 0.3], [1.5, 0.3]].forEach(q => glint(b[0] + q[0] * d, b[1] + q[1] * d, ORANGE.r[17]));
      }
    });
    [21, 34, 47].forEach((x, k) => {
      const off = (f + k * 16) % 48;
      for (let j = 0; j < 30; j++) {
        const y = 24 - j * 0.45 - Math.floor(off / 8);
        const sx = x + 2.4 * Math.sin(j * 0.25 - ph * 3 + k * 2);
        const wide = j > 5 && j < 24;
        glint(sx, y, STEEL.r[18], 2);
        if (wide) { glint(sx + 0.9, y, STEEL.r[15], 2); if (j % 2) glint(sx - 0.7, y, WHITE.r[21], 1); }
      }
    });
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return ratatouille_hi;
},
function(){
const gibbon_hi = (() => {
  // テナガザル　12fps・48コマ
  const S = 68, N = 48, PAD = 4, ZOOM = 1;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const FUR = mat(ramp("0e0a14 221b2b 3a3147 58506c 7d7596 a9a2c0"), TX.fur);
  const PALE = mat(CREAM.r, TX.fur), FACE = tx(DARK, "skin");
  const BARK = tx(WOOD, "wood"), LEAF = tx(GREEN, "leaf");
  function branch() {
    part(() => {
      chain([[5, 11], [18, 9], [34, 10], [50, 8], [63, 10]], 3.2, 2.6, BARK);
      cap(12, 10, 9, 6, 1.4, 0.8, BARK);
      cap(53, 9, 57, 5, 1.4, 0.8, BARK);
    });
    for (let k = 0; k < 18; k++) {
      const x = 7 + k * 3.1, y = 9.6 + Math.sin(k * 2.3) * 1.3;
      line(x, y, x + 1.6, y - 0.3, WOOD.r[4]);
      line(x, y + 0.5, x + 1.6, y + 0.2, WOOD.r[16]);
    }
    [[5, 11, 2.6], [63, 10, 2.1]].forEach(q => {
      part(() => ell(q[0], q[1], 1.6, q[2], mat(WOOD.r, null), 0.3));
      arc(q[0], q[1], 0.7, q[2] * 0.55, 0, TAU, WOOD.r[8]);
    });
    ell(26, 10.5, 1.5, 1, WOOD.r[4]); arc(26, 10.5, 2.1, 1.5, 0, TAU, WOOD.r[12]);
  }
  function arm(pts) {
    part(() => chain(pts, 3.5, 2.3, FUR));
  }
  function hand(x, y, side, curl) {
    part(() => {
      ell(x, y, 3.2, 2.8, PALE);
      for (let k = -1; k <= 1; k++) chain([[x + side * 1.2, y + k * 1.5], [x + side * 3.6, y + k * 1.7 + curl - 0.8]], 0.95, 0.65, PALE);
    });
  }
  function scene(f, ph) {
    const a = 0.5 * Math.sin(ph * 2);
    const grip = [34, 10];
    const sh = [grip[0] + Math.sin(a) * 15, grip[1] + Math.cos(a) * 15];
    const half = f < 24 ? 0 : 1;
    const u = (f % 24) / 24;
    const side = half ? -1 : 1;
    const at = (x, y, k) => rot(sh[0] + x, sh[1] + y, sh[0], sh[1], -a * (k === undefined ? 0.8 : k));
    still("branch", branch);
    [[8, 6, -1], [13, 14, 1], [56, 5, 1], [59, 13, -1]].forEach((l, k) => {
      const w = Math.sin(ph * 2 + k) * 0.9;
      part(() => {
        const x = l[0] + w, y = l[1];
        poly([[x - 5, y], [x - 2.5, y - 2.6], [x + 1.5, y - 2.4], [x + 5, y - 0.2], [x + 1.5, y + 2.4], [x - 2.5, y + 2.5]], LEAF, { b: 0.56, g: 0.5 });
        line(x - 4, y, x + 3.8, y - 0.1, GREEN.r[5]);
        for (let j = -2; j <= 2; j += 2) { line(x + j, y, x + j + 1.3, y - 1.4, GREEN.r[16]); line(x + j, y, x + j + 1.3, y + 1.4, GREEN.r[6]); }
      });
    });
    tox = PX(sh[0]) & 255; toy = PX(sh[1]) & 255;
    const hipL = at(-4, 18), hipR = at(4, 18);
    [[hipL, -1], [hipR, 1]].forEach(v => {
      const s = v[1], h = v[0];
      const knee = [h[0] + s * 9 - a * 5, h[1] + 4];
      const foot = [h[0] + s * 4 - a * 9, h[1] + 12];
      part(() => chain([h, knee, foot], 3.9, 2.5, FUR));
      part(() => {
        ell(foot[0] + s, foot[1] + 1, 3.4, 2.3, PALE);
        for (let k = 0; k < 3; k++) ell(foot[0] + s * (1 + k * 1.3), foot[1] + 2.3 - k * 0.3, 1, 1.1, PALE);
      });
    });
    part(() => {
      const top = at(0, 4), low = at(0, 16);
      cap(top[0], top[1], low[0], low[1], 7.5, 7, FUR);
      const belly = at(0, 13);
      ell(belly[0], belly[1], 4.4, 6.2, FUR, 0.18);
      for (let k = 0; k < 20; k++) {
        const p = at((grain(k, 1) - 0.5) * 12, 6 + grain(k, 2) * 14);
        line(p[0], p[1], p[0] - 0.6, p[1] + 1.4, FUR.r[13]);
      }
    });
    const swing = Math.sin(u * Math.PI);
    const free = [grip[0] + side * swing * 26 - side * 2, grip[1] + swing * 25];
    const fsh = at(side * 5, 4);
    const elbow = [(fsh[0] + free[0]) / 2 + side * (4 + swing * 2), (fsh[1] + free[1]) / 2 + 2 * swing];
    arm([fsh, elbow, free]);
    hand(free[0], free[1], side, 2 * swing);
    const gsh = at(-side * 5, 4);
    const mid = [(gsh[0] + grip[0]) / 2 - side * 5, (gsh[1] + grip[1]) / 2];
    arm([gsh, mid, [grip[0] - side * 2, grip[1]]]);
    part(() => {
      const gx = grip[0] - side * 2;
      box(gx - 3, grip[1] - 3, 7, 6, PALE, 2.5);
      for (let k = -1; k <= 1; k++) cap(gx + k * 2.1, grip[1] - 3, gx + k * 2.1, grip[1] + 0.5, 1.1, 1, PALE, 0.08);
    });
    const h = at(0, 0, 0.3);
    const hx = h[0], hy = h[1] + 1;
    tox = PX(hx) & 255; toy = PX(hy) & 255;
    part(() => {
      ell(hx, hy, 10, 9.5, FUR);
      for (let k = -2; k <= 2; k++) cap(hx + k * 1.6, hy - 8, hx + k * 2.1 + Math.sin(a) * 1.5, hy - 10.6 + Math.abs(k) * 0.5, 1, 0.3, FUR, 0.1);
    });
    part(() => { ell(hx, hy + 1, 7.7, 7.3, PALE, 0.05); }, true);
    ell(hx, hy + 2, 5.9, 5.5, FACE);
    ell(hx - 2.6, hy + 0.6, 2.9, 2.6, FACE, 0.1);
    ell(hx + 2.6, hy + 0.6, 2.9, 2.6, FACE, 0.1);
    arc(hx - 2.6, hy + 0.3, 2.6, 2.3, 3.6, 5.4, CREAM.r[14], 2);
    arc(hx + 2.6, hy + 0.3, 2.6, 2.3, 4.0, 5.8, CREAM.r[14], 2);
    const blink = f === 20 || f === 21;
    [-2.5, 2.5].forEach(d => {
      if (blink) { line(hx + d - 1.2, hy + 1, hx + d + 1.2, hy + 1, K, 2); return; }
      ell(hx + d, hy + 1, 1.6, 1.8, C("8a4a1c"));
      ell(hx + d, hy + 1, 1.05, 1.3, K);
      dot(hx + d - 0.5, hy + 0.3, 0.55, W);
    });
    ell(hx, hy + 4.6, 3.6, 2.6, mat(SKIN.r, TX.skin), -0.12);
    dot(hx - 0.9, hy + 4, 0.5, K); dot(hx + 0.9, hy + 4, 0.5, K);
    arc(hx, hy + 4.6, 2, 1.4, 0.4, 2.7, WOOD.r[2], 2);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return gibbon_hi;
},
function(){
const garuda_hi = (() => {
  // 神鳥ガルーダ　12fps・48コマ
  const S = 72, N = 48, PAD = 2, ZOOM = 1;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const FRED = tx(RED, "skin"), GLD = tx(GOLD, "metal", 0.5), TAN = tx(SKIN, "skin");
  function feather(x0, y0, x1, y1, r0, r1, m, rib, tip) {
    part(() => {
      cap(x0, y0, x1, y1, r0, r1, m);
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      for (let t = 0.3; t < 0.92; t += 0.11) {
        const x = x0 + dx * t, y = y0 + dy * t, r = r0 + (r1 - r0) * t;
        line(x, y, x + dx / l * 2 + nx * r * 0.8, y + dy / l * 2 + ny * r * 0.8, m.r[7]);
        line(x, y, x + dx / l * 2 - nx * r * 0.8, y + dy / l * 2 - ny * r * 0.8, m.r[9]);
      }
      line(x0, y0, x1 - dx / l, y1 - dy / l, rib);
      cap(x1 - dx / l * 3, y1 - dy / l * 3, x1, y1, r1 * 0.95, r1 * 0.5, tip);
    });
  }
  function scene(f, ph) {
    const flap = Math.sin(ph * 2);
    const bob = -1.5 * flap;
    [-1, 1].forEach(s => {
      const sx = 36 + s * 7, sy = 33 + bob;
      for (let k = 7; k >= 0; k--) {
        const ang = -0.9 + k * (0.24 - flap * 0.02) - flap * 0.62;
        const len = 25.5 - k * 1.5;
        const ex = sx + s * Math.cos(ang) * len, ey = sy + Math.sin(ang) * len;
        feather(sx + s * 3, sy, ex, ey, 3.6, 1.7, k % 2 ? FRED : tx(ORANGE, "skin"), GOLD.r[11], GLD);
      }
      part(() => cap(sx, sy, sx + s * 12 * Math.cos(-0.7 - flap * 0.6), sy + 12 * Math.sin(-0.7 - flap * 0.6), 4.5, 2.5, GLD));
      for (let k = 0; k < 3; k++) {
        part(() => ell(sx + s * (4 + k * 3), sy + 2 - k * (2 + flap), 2.6, 3, GLD));
        dot(sx + s * (4 + k * 3), sy + 2.4 - k * (2 + flap), 0.8, k === 1 ? TEAL.r[13] : RED.r[11]);
      }
    });
    const y = bob;
    [-7, 0, 7].forEach((d, k) => {
      const w = Math.sin(ph * 2 + k) * 1.5;
      feather(36 + d * 0.4, 50 + y, 36 + d + w, 65 + y - Math.abs(d) * 0.3, 2.5, 3.2, k === 1 ? GLD : FRED, GOLD.r[17], k === 1 ? FRED : GLD);
    });
    [-1, 1].forEach(s => {
      part(() => cap(36 + s * 4, 48 + y, 36 + s * 8, 57 + y, 3.8, 2.3, FRED));
      part(() => {
        cap(36 + s * 8, 57 + y, 36 + s * 9, 60 + y, 1.6, 1.4, GLD);
        [-3, 0, 3].forEach(t => { cap(36 + s * 9, 60 + y, 36 + s * 9 + t, 63 + y, 1.2, 0.7, GLD); dot(36 + s * 9 + t * 1.15, 63.6 + y, 0.5, CREAM.r[17]); });
      });
      for (let j = 0; j < 3; j++) line(36 + s * 7.3 - 1.2, 57 + y + j * 1.1, 36 + s * 8.3 + 1, 57 + y + j * 1.1, GOLD.r[6]);
    });
    part(() => poly([[27, 30 + y], [45, 30 + y], [41, 46 + y], [31, 46 + y]], TAN, { b: 0.66, g: 0.4, e: 4 }));
    line(36, 35 + y, 36, 43 + y, SKIN.r[6]);
    arc(32, 32.6 + y, 4, 3, 0.4, 2.7, SKIN.r[5]); arc(40, 32.6 + y, 4, 3, 0.4, 2.7, SKIN.r[5]);
    [38.5, 41].forEach(v => { line(33, v + y, 35.3, v + y + 0.4, SKIN.r[8]); line(36.8, v + y + 0.4, 39, v + y, SKIN.r[8]); });
    part(() => poly([[29, 44 + y], [43, 44 + y], [46, 52 + y], [39, 50 + y], [36, 56 + y], [33, 50 + y], [26, 52 + y]], tx(RED, "cloth"), { b: 0.55, g: 0.4 }));
    path([[27, 51 + y], [33, 49 + y], [36, 54.5 + y], [39, 49 + y], [45, 51 + y]], GOLD.r[14], 2);
    part(() => box(29, 44 + y, 15, 4, GLD, 0.5));
    for (let x = 30; x < 43; x += 2.4) dot(x, 45.6 + y, 0.6, GOLD.r[5]);
    part(() => ell(36, 46 + y, 2, 2.3, RED, 0.15));
    dot(35.4, 45.2 + y, 0.5, W);
    [-1, 1].forEach(s => {
      part(() => chain([[36 + s * 9, 32 + y], [36 + s * 13, 40 + y], [36 + s * 6, 40 + y - flap]], 2.8, 2, TAN));
      part(() => box(36 + s * 12 - 2, 36 + y, 5, 3, GLD, 0.5));
      dot(36 + s * 12, 37 + y, 0.8, TEAL.r[14]);
      part(() => ell(36 + s * 6, 40 + y - flap, 2.3, 2.2, TAN, 0.06));
      for (let j = 0; j < 3; j++) line(36 + s * 4.6, 39 + y - flap + j, 36 + s * 6.4, 39 + y - flap + j, SKIN.r[6]);
    });
    part(() => {
      arc(36, 28 + y, 8, 7, 0.2, 2.94, GOLD.r[16], 3);
      arc(36, 28 + y, 8, 8.4, 0.3, 2.84, GOLD.r[10], 2);
      for (let k = 0; k <= 8; k++) { const a = 0.35 + k * 0.3; dot(36 + Math.cos(a) * 8, 28 + y + Math.sin(a) * 8, 0.9, k % 2 ? TEAL : RED); }
      ell(36, 37 + y, 2.7, 2.7, GLD);
    });
    ell(36, 37 + y, 1.4, 1.4, TEAL); dot(35.5, 36.5 + y, 0.45, W);
    part(() => {
      ell(36, 22 + y, 9, 9, FRED);
      for (let k = 0; k < 12; k++) {
        const a = 1.9 + k * 0.23;
        [1, -1].forEach(s => { if (k < 6) line(36 + s * Math.cos(a) * 6.8, 22 + y + Math.sin(a) * 6.8, 36 + s * Math.cos(a) * 9, 22 + y + Math.sin(a) * 9, RED.r[13]); });
      }
    });
    part(() => ell(36, 25 + y, 6.6, 5.6, tx(CREAM, "fur")), true);
    [-3, 3].forEach(d => {
      ell(36 + d, 21.4 + y, 1.9, 1.8, K);
      ell(36 + d, 21.4 + y, 1.35, 1.3, GOLD.r[17]);
      ell(36 + d, 21.5 + y, 0.6, 0.9, K);
      dot(36 + d - 0.6, 20.8 + y, 0.4, W);
    });
    path([[28.8, 17 + y], [31.5, 18.4 + y], [34.6, 20.4 + y]], K, 3); path([[43.2, 17 + y], [40.5, 18.4 + y], [37.4, 20.4 + y]], K, 3);
    part(() => poly([[32, 23 + y], [34.5, 22 + y], [37.5, 22 + y], [40, 23 + y], [39.3, 28 + y], [36, 33.4 + y], [32.7, 28 + y]], GLD, { b: 0.66, g: 0.55 }));
    path([[34, 27 + y], [36, 29.2 + y], [38, 27 + y]], GOLD.r[3], 2);
    line(36, 22.6 + y, 36, 27 + y, GOLD.r[20]);
    dot(34.4, 25 + y, 0.55, GOLD.r[2]); dot(37.6, 25 + y, 0.55, GOLD.r[2]);
    part(() => {
      poly([[27, 17 + y], [27, 9 + y], [31, 13 + y], [36, 4.6 + y], [41, 13 + y], [45, 9 + y], [45, 17 + y]], GLD, { b: 0.62, g: 0.5 });
      box(27, 14 + y, 19, 3, GLD, 0.5);
      dot(27, 9 + y, 1.3, GOLD); dot(45, 9 + y, 1.3, GOLD); dot(36, 4.8 + y, 1.4, GOLD);
    });
    ell(36, 11.6 + y, 1.8, 2.3, RED, 0.1); dot(35.5, 10.6 + y, 0.45, W);
    ell(31, 15 + y, 1.1, 1.1, TEAL); ell(41, 15 + y, 1.1, 1.1, TEAL); ell(36, 15 + y, 1.2, 1.2, RED);
    for (let x = 28; x <= 44; x += 1.8) dot(x, 17 + y, 0.45, GOLD.r[20]);
    for (let k = 0; k < 9; k++) {
      const t = (f * 2 + k * 11) % 48;
      const sd = k % 2 ? 1 : -1;
      const x = 36 + sd * (13 + (k * 7) % 19) + 2 * Math.sin(ph * 2 + k);
      const yy = 66 - t * 0.7 - (k % 3) * 4;
      if (t < 30) spark(x, yy, t > 8 && t < 22 ? 4 : 2, k % 3 ? ORANGE.r[13] : GOLD.r[14], GOLD.r[19]);
      else glint(x, yy, ORANGE.r[9]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return garuda_hi;
},
function(){
const peking_opera_hi = (() => {
  // 京劇の武将役　12fps・48コマ
  const S = 72, N = 48, PAD = 2, ZOOM = 1;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const SILK = tx(RED, "cloth"), JADE = tx(GREEN, "cloth"), AZURE = tx(BLUE, "cloth"), GLD = tx(GOLD, "metal", 0.55);
  const PHEAS = tx(WOOD, "skin"), PAINT = tx(CREAM, "skin");
  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    const tilt = 1.5 * Math.sin(ph);
    [[-1, 23, 8], [1, 23, 8], [-1, 28, 24], [1, 28, 24]].forEach((q, k) => {
      const s = q[0];
      const x = 36 + s * q[1] * 0.92, y = q[2] + (k > 1 ? 2 : 0);
      const bx = 36 + s * 7, by = 40;
      line(bx, by, x, y, GOLD.r[8], 3);
      line(bx - 0.3, by - 0.3, x - 0.3, y - 0.3, GOLD.r[17]);
      const w = Math.sin(ph * 3 + k * 1.7) * 2.2;
      const m = k % 3 === 0 ? SILK : k % 3 === 1 ? AZURE : JADE;
      part(() => poly([[x, y], [x + s * 6, y + 4 + w], [x + s * 4, y + 9 + w], [x - s * 2, y + 18], [x - s * 8, y + 11]], m, { b: 0.56, g: 0.5 }));
      path([[x, y + 1], [x + s * 5.2, y + 4.4 + w], [x + s * 3.3, y + 9 + w], [x - s * 2, y + 16.4], [x - s * 6.8, y + 11], [x, y + 1]], GOLD.r[14], 2);
      for (let j = 0; j < 3; j++) arc(x - s, y + 9.5 + w * 0.5, 1.2 + j * 1.2, 1.2 + j * 1.2, 0.2, 2.9, j % 2 ? GOLD.r[10] : GOLD.r[18]);
      part(() => ell(x, y - 1, 1.7, 1.7, GLD));
    });
    [-1, 1].forEach(s => {
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        pts.push([36 + tilt + s * (4 + t * 23), 17 - Math.sin(t * 2.3) * 13 + t * t * 6 + sw * t * t * 4 * (s > 0 ? 1 : -1)]);
      }
      part(() => chain(pts, 2.2, 0.7, PHEAS, 0.08));
      path(pts, CREAM.r[14]);
      for (let k = 2; k < 12; k++) {
        const p = pts[k], n = pts[k + 1], r = 2.1 - k * 0.12;
        line(p[0], p[1] - r, p[0] + (n[0] - p[0]) * 0.35, p[1] + r, k % 2 ? WOOD.r[2] : WOOD.r[6], k % 2 ? 2 : 1);
      }
    });
    [-1, 1].forEach(s => {
      part(() => box(36 + s * 8 - 5, 58, 11, 7, DARK, 1.5));
      box(36 + s * 8 - 4.5, 63, 10, 1.6, WHITE, 0.3);
      line(36 + s * 8 - 4, 59.5, 36 + s * 8 + 4, 59.5, GOLD.r[13], 2);
    });
    part(() => poly([[25, 37], [47, 37], [52, 60], [20, 60]], SILK, { b: 0.52, g: 0.5 }));
    [[29, 24], [43, 48]].forEach(q => { line(q[0], 49, q[1], 59, RED.r[4], 2); line(q[0] + 0.7, 49, q[1] + 0.7, 59, RED.r[15]); });
    part(() => poly([[31, 46], [41, 46], [44, 61], [28, 61]], JADE, { b: 0.55, g: 0.4 }));
    path([[31.6, 47], [29.2, 60], [42.8, 60], [40.4, 47]], GOLD.r[14], 2);
    for (let j = 0; j < 3; j++) {
      const yy = 51 + j * 3.2;
      for (let x = 32 + (j % 2); x < 41; x += 2.6) arc(x, yy, 1.3, 1.3, 0.1, 3.0, GOLD.r[12]);
    }
    for (let x = 21.5; x < 51; x += 3.2) {
      if (x > 28 && x < 43) continue;
      arc(x, 59, 1.6, 1.8, 3.3, 6.1, BLUE.r[13], 2);
      arc(x, 59, 0.8, 0.9, 3.3, 6.1, WHITE.r[20]);
    }
    line(21, 56.6, 28, 56.6, GOLD.r[12], 2); line(44, 56.6, 51, 56.6, GOLD.r[12], 2);
    part(() => box(25, 45, 22, 4, GLD, 0.5));
    for (let x = 26.5; x < 47; x += 3) dot(x, 46.5, 0.7, x % 2 > 1 ? TEAL : RED);
    part(() => ell(36, 46.8, 3, 2.7, GLD));
    ell(36, 46.8, 1.8, 1.7, TEAL); dot(35.3, 46.1, 0.5, W);
    part(() => chain([[27, 39], [19, 45], [25, 49]], 4.6, 3.4, SILK));
    path([[23.4, 45.6], [25, 49], [23, 50.6]], GOLD.r[14], 2);
    part(() => ell(26, 49, 2.6, 2.4, SKIN));
    const arm = sw * 2;
    part(() => chain([[45, 39], [53, 42], [57, 33 - arm]], 4.6, 3.6, SILK));
    part(() => ell(57, 34 - arm, 4.2, 2.7, WHITE));
    line(53.6, 34.4 - arm, 60.4, 34.4 - arm, WHITE.r[8]);
    part(() => {
      ell(57, 30 - arm, 2.6, 3, SKIN);
      cap(55.6, 29 - arm, 55.4, 26.2 - arm, 0.9, 0.7, SKIN);
      cap(57.4, 29 - arm, 57.8, 25.8 - arm, 0.9, 0.7, SKIN);
    });
    line(55.5, 31 - arm, 58.5, 31 - arm, SKIN.r[6]);
    [-1, 1].forEach(s => {
      part(() => ell(36 + s * 11, 38, 6, 4, GLD));
      arc(36 + s * 11, 38, 4.4, 2.8, 0, TAU, GOLD.r[6]);
      for (let k = -2; k <= 2; k++) arc(36 + s * 11 + k * 2, 40.2, 1, 1.2, 0.1, 3, GOLD.r[18]);
      ell(36 + s * 11, 37.6, 1.5, 1.4, RED); ell(36 + s * 14, 39, 0.9, 0.9, TEAL);
    });
    const cx = 36 + tilt;
    part(() => ell(cx, 27, 10, 11, PAINT));
    poly([[cx - 8.4, 22.6], [cx - 1, 25], [cx - 3, 30.4], [cx - 7.8, 29]], K);
    poly([[cx + 8.4, 22.6], [cx + 1.4, 25], [cx + 3.4, 30.4], [cx + 8.2, 29]], K);
    poly([[cx - 1.1, 17], [cx + 1.6, 17], [cx + 0.9, 30.6], [cx - 0.4, 30.6]], RED, { b: 0.62, g: 0.2, e: 0 });
    path([[cx - 8.4, 20], [cx - 5, 21.2], [cx - 1.8, 23.4]], RED.r[12], 3); path([[cx + 8.8, 20], [cx + 5.4, 21.2], [cx + 2.4, 23.4]], RED.r[12], 3);
    path([[cx - 8.4, 31.4], [cx - 6.8, 34], [cx - 4.4, 35.4]], RED.r[14], 2); path([[cx + 8.8, 31.4], [cx + 7.2, 34], [cx + 4.8, 35.4]], RED.r[14], 2);
    line(cx - 9.2, 30.6, cx - 7.2, 33.4, BLUE.r[13], 2); line(cx + 9.6, 30.6, cx + 7.6, 33.4, BLUE.r[13], 2);
    [-4.4, 4.6].forEach(d => {
      ell(cx + d, 26.6, 2.1, 1.25, W);
      dot(cx + d + (d < 0 ? 0.5 : -0.5), 26.7, 0.9, K);
      dot(cx + d + (d < 0 ? 0.2 : -0.8), 26.3, 0.35, W);
      arc(cx + d, 26.6, 2.4, 1.6, 3.4, 6, GOLD.r[14]);
    });
    path([[cx - 1.4, 30.8], [cx + 0.3, 31.6], [cx + 2, 30.8]], RED.r[7], 2);
    path([[cx - 3, 33.8], [cx - 1, 33.3], [cx + 0.3, 33.9], [cx + 1.6, 33.3], [cx + 3.6, 33.8]], RED.r[5], 2);
    ell(cx + 0.3, 35, 2.4, 1.1, RED, 0.12);
    part(() => {
      poly([[cx - 12, 19], [cx - 11, 12], [cx - 5, 14], [cx, 7], [cx + 5, 14], [cx + 11, 12], [cx + 12, 19]], GLD, { b: 0.64, g: 0.45 });
      box(cx - 11, 16, 23, 4, GLD, 0.5);
    });
    path([[cx - 10, 15], [cx - 5, 16], [cx, 10], [cx + 5, 16], [cx + 10, 15]], GOLD.r[6]);
    for (let x = -10; x <= 10; x += 2) dot(cx + x, 19.6, 0.65, GOLD.r[20]);
    [-7, 0, 7].forEach((d, k) => { ell(cx + d, 17.6, 1.6, 1.6, k === 1 ? RED : BLUE, 0.12); dot(cx + d - 0.5, 17.1, 0.35, W); });
    part(() => ell(cx, 10, 2.8, 2.8, SILK, 0.08));
    dot(cx - 0.9, 9, 0.6, PINK.r[18]);
    [-1, 1].forEach(s => {
      const y = 13 - Math.abs(sw);
      line(cx + s * 7, 15, cx + s * 9, y, GOLD.r[16]);
      part(() => ell(cx + s * 9, y, 2.4, 2.4, tx(PINK, "fur")));
      const py = 21 + sw * s * 0.6;
      part(() => ell(cx + s * 12, py, 2.1, 2.1, tx(RED, "fur")));
      for (let j = -1; j <= 1; j++) path([[cx + s * 12 + j * 0.5, py + 2], [cx + s * 12 + j * 0.9 + sw, py + 5], [cx + s * 12 + j + sw, 29 + Math.abs(j)]], j ? RED.r[9] : RED.r[14]);
    });
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return peking_opera_hi;
},
function(){
const mobius_strip_hi = (() => {
  // メビウスの帯　12fps・60コマ
  const S = 68, N = 60, PAD = 0, ZOOM = 0.99;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const NU = 120, NV = 8, VERT = new Float32Array((NU + 1) * (NV + 1) * 7);
  const zbuf = new Float32Array(SIZE * SIZE), ub = new Float32Array(SIZE * SIZE);
  const BL = tx(BLUE, "metal", 0.5), OR = tx(ORANGE, "metal", 0.5);
  function scene(f, ph) {
    zbuf.fill(-999);
    const R = 20, Wd = 10, tilt = 1.02, ct = Math.cos(tilt), st = Math.sin(tilt);
    const wob = 0.12 * Math.sin(ph), cw = Math.cos(wob), sw = Math.sin(wob);
    function point(u, v) {
      const rr = R + v * Math.cos(u / 2);
      const x = rr * Math.cos(u - 0.15), y = rr * Math.sin(u - 0.15), z = v * Math.sin(u / 2) * 1.35;
      const Y = y * ct - z * st;
      return [34 + x * cw - Y * sw, 35 + x * sw + Y * cw, y * st + z * ct];
    }
    function normal(u, v) {
      const p = point(u, v), a = point(u + 0.01, v), b = point(u, v + 0.3);
      const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const l = Math.hypot(nx, ny, nz) || 1;
      return [nx / l, ny / l, nz / l];
    }
    for (let i = 0, k = 0; i <= NU; i++) {
      const u = i / NU * TAU;
      for (let j = 0; j <= NV; j++, k += 7) {
        const v = -Wd + j / NV * 2 * Wd, p = point(u, v), n = normal(u, v);
        VERT[k] = (p[0] + OX) * Z - 0.5; VERT[k + 1] = (p[1] + OX) * Z - 0.5; VERT[k + 2] = p[2];
        VERT[k + 3] = u; VERT[k + 4] = v; VERT[k + 5] = n[0]; VERT[k + 6] = n[1];
        ub[k / 7] = n[2];
      }
    }
    const NZ = ub.slice(0, (NU + 1) * (NV + 1));
    function tri(a, b, c) {
      const A = a * 7, B = b * 7, Cc = c * 7;
      const ax = VERT[A], ay = VERT[A + 1], bx = VERT[B], by = VERT[B + 1], cx = VERT[Cc], cy = VERT[Cc + 1];
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(den) < 1e-6) return;
      const xa = Math.max(1, Math.floor(Math.min(ax, bx, cx))), xb = Math.min(SIZE - 2, Math.ceil(Math.max(ax, bx, cx)));
      const ya = Math.max(1, Math.floor(Math.min(ay, by, cy))), yb = Math.min(SIZE - 2, Math.ceil(Math.max(ay, by, cy)));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const p = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den;
          const q = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den;
          const r = 1 - p - q;
          if (p < -0.02 || q < -0.02 || r < -0.02) continue;
          const z = p * VERT[A + 2] + q * VERT[B + 2] + r * VERT[Cc + 2];
          const i = y * SIZE + x;
          if (z <= zbuf[i]) continue;
          zbuf[i] = z;
          const u = p * VERT[A + 3] + q * VERT[B + 3] + r * VERT[Cc + 3];
          const v = p * VERT[A + 4] + q * VERT[B + 4] + r * VERT[Cc + 4];
          let nx = p * VERT[A + 5] + q * VERT[B + 5] + r * VERT[Cc + 5];
          let ny = p * VERT[A + 6] + q * VERT[B + 6] + r * VERT[Cc + 6];
          let nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const blue = Math.cos(u) > -0.05;
          const m = blue ? BL : OR;
          let l = 0.12 - 0.42 * nx - 0.46 * ny + 0.58 * nz;
          const av = Math.abs(v);
          if (av > Wd - 1) l = 0.93;
          else if (av > Wd - 1.7) l = 0.3;
          else if (av > Wd - 2.3) l += 0.2;
          else {
            const s = u * 30 / TAU, fr = s - Math.floor(s);
            if (av < 0.7 && fr < 0.5) l += 0.3;
            if (Math.abs(av - 4.6 - Math.abs(fr - 0.5) * 2) < 0.45) l -= 0.14;
          }
          const gd = Math.cos(u * 2 - ph * 1 + v * 0.12);
          if (gd > 0.93) l += 0.13;
          main[i] = shade(m, l, x, y);
        }
      }
    }
    for (let i = 0; i < NU; i++) {
      for (let j = 0; j < NV; j++) {
        const a = i * (NV + 1) + j, b = a + NV + 1;
        tri(a, b, a + 1);
        tri(b, b + 1, a + 1);
      }
    }
    const edges = [];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const k = y * SIZE + x;
        if (!main[k]) continue;
        const d = zbuf[k] + 4.5;
        if ((main[k - 1] && zbuf[k - 1] > d) || (main[k + 1] && zbuf[k + 1] > d) || (main[k - SIZE] && zbuf[k - SIZE] > d) || (main[k + SIZE] && zbuf[k + SIZE] > d)) edges.push(k);
      }
    }
    for (const k of edges) main[k] = K;
    for (let t = 8; t >= 0; t--) {
      const u = ((f - t * 0.9 + N) % N) / N * TAU * 2;
      const p = point(u, 0), n = normal(u, 0);
      const x = p[0] + n[0] * 2.5, y = p[1] + n[1] * 2.5;
      if (t > 0) {
        glint(x, y, t < 4 ? GOLD.r[19] : GOLD.r[14], t < 3 ? 4 : t < 6 ? 3 : 2);
        if (t < 5) glint(x + Math.sin(t * 2.6) * 1.8, y + Math.cos(t * 2.6) * 1.8, GOLD.r[16], 1);
      } else {
        for (let dy = -7; dy <= 7; dy++) {
          for (let dx = -7; dx <= 7; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= 50) glint(x + dx / Z, y + dy / Z, d <= 9 ? W : d <= 20 ? GOLD.r[20] : d <= 36 ? GOLD.r[15] : GOLD.r[7], 1);
          }
        }
        spark(x, y, 11, GOLD.r[19], W);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return mobius_strip_hi;
},
function(){
const throat_spray_hi = (() => {
  // のど用スプレー　12fps・48コマ
  const S = 68, N = 48, PAD = 4, ZOOM = 1;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const GLASS = tx(BLUE, "peel", 0.8), PLASTIC = mat(WHITE.r, null, 0.4), HAND = tx(SKIN, "skin");
  function bottle() {
    part(() => box(33, 34, 26, 29, GLASS, 5, { b: 0.56, g: 0.55, e: 3 }));
    part(() => box(39, 28, 14, 7, GLASS, 1));
    for (let x = 41; x < 52; x += 2) line(x, 29, x, 33, BLUE.r[5]);
    box(35.6, 39, 2.4, 19, BLUE.r[17], 1);
    line(36, 41, 36, 47, W, 2); line(36, 49, 36, 50.4, W, 2);
    line(55.4, 42, 55.4, 58, BLUE.r[10], 2);
    arc(46, 57, 11.5, 4.4, 0.3, 2.85, BLUE.r[13], 2);
    part(() => box(40, 43, 17, 14, tx(WHITE, "cloth"), 1));
    line(40.5, 44.2, 56, 44.2, BLUE.r[11], 2); line(40.5, 55.4, 56, 55.4, BLUE.r[11], 2);
    box(46, 45.8, 5, 9, TEAL, 0.5); box(44, 47.8, 9, 5, TEAL, 0.5);
    box(46.6, 46.6, 3.6, 7.6, mat(TEAL.r), 0.2); box(44.8, 48.6, 7.4, 3.6, mat(TEAL.r), 0.2);
    line(47, 47, 47, 50, TEAL.r[20]);
  }
  function scene(f, ph) {
    const t = f % 24;
    const press = t < 3 ? t : t < 11 ? 3 : t < 14 ? 13 - t : 0;
    still("bottle", bottle);
    part(() => box(37, 24, 18, 6, PLASTIC, 1.5));
    for (let x = 39; x < 54; x += 2) { line(x, 25.6, x, 28.6, WHITE.r[6]); line(x + 0.5, 25.6, x + 0.5, 28.6, W); }
    const d = press;
    part(() => box(42, 17 + d, 9, 8 - d, PLASTIC, 0.5));
    part(() => chain([[44, 20 + d], [34, 17 + d], [24, 19 + d], [18, 23 + d]], 2.6, 1.9, PLASTIC));
    path([[42, 18.6 + d], [34, 15.8 + d], [25, 17.6 + d], [20, 20.6 + d]], W);
    part(() => ell(18, 24 + d, 2.6, 2.6, GLASS));
    dot(17, 25.4 + d, 0.8, BLUE.r[2]);
    part(() => box(40, 15 + d, 14, 5, PLASTIC, 2));
    for (let x = 43; x < 52; x += 2) line(x, 16 + d, x, 17.6 + d, WHITE.r[8]);
    part(() => chain([[62, 8 + d], [56, 9 + d], [47, 12 + d]], 4.8, 3.4, HAND));
    part(() => ell(45.6, 10.8 + d, 2.6, 1.8, mat(PINK.r, null, 0.6), 0.16), true);
    arc(45.8, 10.4 + d, 1.4, 0.8, 3.5, 5, W);
    arc(55.6, 9 + d, 1.2, 3.4, 1.9, 4.4, SKIN.r[6], 2);
    arc(57.4, 8.8 + d, 1.2, 3.4, 2.1, 4.1, SKIN.r[7]);
    if (t >= 2 && t < 20) {
      const age = t - 2;
      for (let k = 0; k < 130; k++) {
        const spread = grain(k, 5) - 0.5;
        const sp = 0.7 + grain(k, 6) * 0.65;
        const dist = 2.5 + age * sp * 1.5 - (k % 9) * 0.8;
        if (dist < 2 || dist > 19 - (age > 12 ? (age - 12) * 2 : 0)) continue;
        const ang = 2.15 + spread * 1.35;
        const x = 17 + Math.cos(ang) * dist, y = 26 + d + Math.sin(ang) * dist * 1.35;
        glint(x, y, k % 3 === 0 ? W : k % 3 === 1 ? BLUE.r[18] : BLUE.r[14], k % 7 === 0 ? 3 : k % 2 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return throat_spray_hi;
},
function(){
const painted_nails_hi = (() => {
  // ネイルした指先　12fps・48コマ
  const S = 68, N = 48, PAD = 3, ZOOM = 1;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const HAND = tx(SKIN, "skin"), LACE = tx(PINK, "cloth"), NAIL = mat(PINK.r, null, 0.8), TIP = mat(GOLD.r, TX.peel, 0.7);
  function gem(x, y, m) {
    poly([[x, y - 1.7], [x + 1.5, y], [x, y + 1.7], [x - 1.5, y]], m, { b: 0.62, g: 0.7, e: 1 });
    dot(x - 0.45, y - 0.55, 0.35, W);
  }
  function scene(f, ph) {
    part(() => poly([[20, 49], [50, 46], [48, 64], [23, 64]], HAND, { b: 0.62, g: 0.42, e: 4, k: 0.12 }));
    part(() => box(21, 58, 30, 7, LACE, 2.5));
    for (let x = 23; x < 50; x += 3.4) { arc(x, 58.4, 1.7, 1.5, 0.1, 3.04, PINK.r[19], 2); dot(x + 1.2, 61.4, 0.7, W); dot(x + 1.5, 61.8, 0.4, PINK.r[8]); }
    line(22, 63, 50, 63, PINK.r[6], 2);
    part(() => ell(33, 46, 17, 11, HAND, 0.03));
    const lift = k => {
      const t = (f - k * 8 + N) % N;
      return t < 12 ? 3 * Math.sin(t / 12 * Math.PI) : 0;
    };
    const fingers = [[18, 21, 21, 44, 4.6], [28, 12, 29, 42, 5], [39, 9, 38, 42, 5], [49, 15, 45, 44, 4.8]];
    const tl = lift(4);
    part(() => cap(44, 54, 58, 39 - tl, 6, 4.4, HAND));
    arc(50, 48, 3.4, 4, 4.4, 5.8, SKIN.r[7]);
    const nails = [];
    fingers.forEach((q, k) => {
      const up = lift(k);
      tox = 0; toy = -PX(up) + PX(0);
      part(() => cap(q[0], q[1] - up + 3, q[2], q[3], q[4], q[4] + 0.6, HAND), true);
      const mx = (q[0] + q[2]) / 2, my = (q[1] + q[3]) / 2 - up / 2;
      arc(mx, my - 1.4, 3.4, 2, 0.6, 2.5, SKIN.r[8]);
      arc(mx, my + 0.2, 3.2, 1.8, 0.8, 2.3, SKIN.r[9]);
      arc(mx, my + 1, 3.2, 1.8, 0.9, 2.2, SKIN.r[18]);
      line(q[2] - 2, q[3] - 3, q[2] - 1.2, q[3] + 1, SKIN.r[11]);
      nails.push([q[0], q[1] - up + 3, 3.4, 6.2, k]);
    });
    tox = 0; toy = 0;
    line(31.5, 45, 33, 54, SKIN.r[10]); line(41.5, 45, 40, 53, SKIN.r[10]);
    nails.push([57.5, 40 - tl, 3, 4.6, 4]);
    nails.forEach(q => {
      const x = q[0], y = q[1], rx = q[2], ry = q[3], k = q[4];
      const sh = ((f * 2 - k * 7 + 96) % 48) - 6;
      part(() => {
        ell(x, y, rx + 0.15, ry + 0.15, SKIN.r[7]);
        area(x - rx, y - ry, x + rx, y + ry, (u, v, px, py) => {
          const nx = (u - x) / rx, ny = (v - y) / ry, d = nx * nx + ny * ny;
          if (d > 1) return 0;
          const edge = y - ry + 4 + nx * nx * 2.2;
          let l = lit(nx * 0.9, ny * 0.6, Math.sqrt(1 - d), 0.8) + 0.04;
          const stripe = (u - x) + (v - y) * 0.4 + 3 - sh * 0.45;
          if (Math.abs(stripe) < 0.65) l += 0.28;
          else if (Math.abs(stripe - 1.5) < 0.25) l += 0.18;
          if (v < edge) return shade(TIP, l, px, py);
          if (v < edge + 0.6) return WHITE.r[20];
          return shade(NAIL, l, px, py);
        });
      }, true);
      line(x - rx + 1, y - 1, x - rx + 1.2, y + 2.4, PINK.r[21]);
      const gy = y + ry - 3;
      if (k % 2 === 0) { gem(x, gy, BLUE); dot(x - 2, gy + 1, 0.45, GOLD.r[19]); dot(x + 2, gy + 1, 0.45, GOLD.r[19]); }
      else { gem(x - 0.8, gy, WHITE); dot(x + 1.2, gy - 1.2, 0.6, GOLD.r[19]); dot(x + 1.5, gy + 1, 0.6, BLUE.r[18]); }
    });
    [[9, 14, 0], [59, 10, 16], [8, 36, 32]].forEach(s => {
      const t = (f + s[2]) % 24;
      if (t < 12) spark(s[0], s[1], t < 3 || t > 8 ? 3 : 7, GOLD.r[14], W);
    });
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return painted_nails_hi;
},
function(){
const bamboo_leaf_boat_hi = (() => {
  // 笹舟　12fps・48コマ
  const S = 68, N = 48, PAD = 4, ZOOM = 1;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WATER = mat(BLUE.r), LEAF = tx(GREEN, "leaf"), UNDER = mat(ramp("15452f 21704a 35a253 6cca55 bdea78 eaffb4"), TX.leaf);
  function scene(f, ph) {
    const bob = 2 * Math.sin(ph * 2);
    const tilt = 0.07 * Math.sin(ph * 2 + 1.3);
    part(() => area(4, 28, 64, 62, (u, v, x, y) => {
      const nx = (u - 34) / 30, ny = (v - 45) / 17, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      let l = 0.5 - (v - 45) / 60 - (u - 34) / 160;
      if (q > 0.84) l += ny < 0 ? 0.16 : -0.14;
      if (q > 0.955) l = ny < 0 ? 0.82 : 0.2;
      const w = Math.sin(u * 0.55 + Math.sin(v * 0.8 + ph * 2) * 2 + v * 0.3);
      if (w > 0.94) l += 0.13; else if (w < -0.95) l -= 0.09;
      return shade(WATER, l, x, y);
    }));
    [0, 1].forEach(k => {
      const t = ((f + k * 24) % 48) / 48;
      const rx = 18 + t * 10, ry = 8 + t * 7;
      arc(34, 45, rx, ry, 0, TAU, t < 0.6 ? BLUE.r[13] : BLUE.r[9]);
      arc(34, 45, rx - 0.7, ry - 0.5, 0.4, 2.7, BLUE.r[6]);
      arc(34, 45, rx, ry, 0.5, 1.2, BLUE.r[18], 2);
      arc(34, 45, rx, ry, 2.0, 2.7, BLUE.r[18], 2);
    });
    area(10, 43, 58, 57, (u, v, x, y) => {
      const nx = (u - 34 - Math.sin(v * 1.8 + ph * 4) * 0.7) / 24, ny = (v - 48 - bob / 2) / 5.6;
      if (nx * nx + ny * ny > 1 || (y % 4 === 0 && Math.abs(nx) > 0.3)) return 0;
      return shade(TEAL, 0.14 + (ny > 0.3 ? 0.12 : 0) - nx * 0.06, x, y);
    });
    const P = (x, y) => rot(x, y + bob, 34, 38, tilt);
    const poli = pts => pts.map(p => P(p[0], p[1]));
    const stroke = (pts, c, w) => path(poli(pts), c, w);
    toy = PX(bob) - PX(0);
    part(() => chain(poli([[52, 38], [59, 29], [65, 17]]), 3.4, 0.5, LEAF));
    stroke([[53, 37], [59, 29], [64.4, 18]], GREEN.r[17]);
    part(() => chain(poli([[13, 40], [7, 38], [3, 33]]), 2, 0.8, tx(WOOD, "wood")));
    part(() => poly(poli([[12, 36], [22, 31], [46, 31], [56, 36], [46, 40], [22, 40]]), LEAF, { b: 0.34, g: 0.5 }));
    stroke([[19, 33], [34, 32], [49, 33]], GREEN.r[12]);
    stroke([[18, 36], [34, 37], [50, 36]], GREEN.r[3], 2);
    for (let x = 20; x < 50; x += 3) stroke([[x, 33.6], [x + 3, 35.6]], GREEN.r[5]);
    part(() => poly(poli([[8, 37], [20, 39], [34, 40], [48, 39], [60, 35], [54, 45], [44, 50], [32, 51], [19, 49], [11, 44]]), UNDER, { b: 0.56, g: 0.55, e: 3 }));
    stroke([[10, 39], [21, 41], [34, 42], [48, 41], [58, 37]], GREEN.r[18], 2);
    stroke([[12, 43], [22, 46], [34, 47], [46, 45], [55, 40]], GREEN.r[15]);
    stroke([[18, 48], [32, 49], [43, 48]], GREEN.r[9]);
    stroke([[15, 45.5], [26, 48], [38, 48.3], [50, 44]], GREEN.r[8]);
    stroke([[11, 41], [22, 43.6], [36, 44.6], [52, 41]], GREEN.r[9]);
    [[[9, 38], [11, 31], [14, 26], [21, 24], [24, 31], [21, 42], [12, 42]], [[58, 38], [56, 31], [53, 26], [46, 23], [43, 31], [46, 42], [55, 42]]].forEach((q, k) => {
      part(() => poly(poli(q), UNDER, { b: 0.58, g: 0.5, e: 3 }), true);
      const X = x => k ? 67 - x : x;
      stroke([[X(13), 39], [X(15), 30], [X(20), 25.6]], GREEN.r[19], 2);
      stroke([[X(16.6), 39], [X(19), 31]], GREEN.r[4], 2);
      stroke([[X(20.6), 37], [X(22.4), 31]], GREEN.r[5]);
      stroke([[X(10.6), 37], [X(13), 30]], GREEN.r[8]);
      stroke([[X(12), 41], [X(21), 41]], GREEN.r[4]);
    });
    toy = 0;
    for (let x = 10; x <= 58; x += 0.9) {
      const y = 50 + bob * 0.6 + Math.sin(x * 0.7 + ph * 4) * 0.8 - Math.pow((x - 34) / 11, 2);
      if (main[PX(y) * SIZE + PX(x)]) glint(x, y, (x + f) % 6 < 3 ? W : BLUE.r[18], 2);
    }
    if (f % 24 < 12) spark(52, 56, f % 24 < 4 || f % 24 > 8 ? 3 : 6, BLUE.r[17], W);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bamboo_leaf_boat_hi;
},
function(){
const ice_maker_machine_hi = (() => {
  // 卓上製氷機　12fps・48コマ
  const S = 68, N = 48, PAD = 2, ZOOM = 1;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const BODY = tx(STEEL, "metal", 0.35), ICE = mat(ramp("2b4fa8 64b5f0 a5dcfa d4f1ff f0fbff ffffff"), null, 0.7), INNER = mat(BLUE.r);
  function bullet(x, y, s) {
    part(() => {
      box(x - 3, y, 7, 7, ICE, 0.6, { b: 0.66, g: 0.6, e: 2 });
      ell(x, y + 6, 3.5, 3.5, ICE);
      box(x - 2.6, y + 0.4, 6.2, 6.2, ICE, 0.4, { b: 0.66, g: 0.6, e: 0 });
    }, true);
    line(x - 1.6, y + 1.4, x - 1.6, y + 5.4, W, 2);
    if (s) line(x + 1.6, y + 2, x + 1.6, y + 5, BLUE.r[14]);
  }
  function shell() {
    part(() => { box(14, 61, 8, 4, DARK, 1); box(47, 61, 8, 4, DARK, 1); });
    part(() => box(8, 8, 53, 54, BODY, 4.5, { b: 0.6, g: 0.45, e: 3 }));
    part(() => box(8, 5, 53, 9, BODY, 3.5, { b: 0.78, g: 0.35, e: 2 }));
    line(16, 8, 52, 8, STEEL.r[9], 2); line(16, 9, 52, 9, W);
    for (let x = 22; x <= 46; x += 3) line(x, 6, x + 1.4, 6, STEEL.r[8]);
    line(11, 48.4, 58, 48.4, STEEL.r[7]); line(11, 49.2, 58, 49.2, W);
    part(() => box(13, 16, 43, 31, DARK, 2.5));
    box(14.4, 17.4, 40.2, 28.2, mat(STEEL.r), 2, { b: 0.4, g: 0.5 });
    box(15.4, 18.4, 38.2, 26.2, INNER, 1.5, { b: 0.16, g: 0.1, e: 0 });
    box(16, 19, 37, 25, INNER, 1, { b: 0.3, g: 0.35, e: 0 });
    for (let x = 19; x < 52; x += 6) line(x, 23, x, 37, BLUE.r[5]);
    box(18, 19, 33, 4, BODY, 0.5);
    part(() => box(13, 50, 43, 9, DARK, 2.5));
    box(39, 52, 13, 5, mat(TEAL.r), 0.4, { b: 0.2, g: 0.2 });
    [[60.5, 18], [60.5, 22], [60.5, 26], [60.5, 30]].forEach(q => line(q[0] - 2, q[1], q[0], q[1], STEEL.r[6], 2));
  }
  function scene(f, ph) {
    still("shell", shell);
    [23, 34, 45].forEach((x, k) => {
      box(x - 1, 22.6, 3, 3.4, STEEL, 0.4);
      const t = (f + k * 16) % 48;
      if (t < 26) {
        const h = Math.min(9, 2 + t / 3);
        part(() => { box(x - 3, 24, 7, Math.max(1, h - 3), ICE, 0.4, { b: 0.66, g: 0.5 }); ell(x, 24 + h - 3, 3.5, 3.2, ICE); }, true);
        line(x - 1.6, 25, x - 1.6, 24 + Math.max(2, h - 3), W);
        if (t > 14 && t % 8 < 4) glint(x + 1, 24 + h, W, 2);
      } else if (t < 34) {
        const d = t - 26;
        bullet(x + (k - 1) * d * 0.3, 24 + Math.min(10, d * d * 0.35 + d), 1);
      }
    });
    [[21, 37], [29, 39], [38, 38], [46, 36], [25, 33], [42, 33]].forEach((q, k) => {
      const j = (f + k * 8) % 48 < 3 ? -1 : 0;
      const a = [0.7, -0.5, 0.3, -0.8, 1.2, -1.1][k];
      const dx = Math.sin(a) * 2.6, dy = Math.cos(a) * 2.6;
      part(() => cap(q[0] - dx, q[1] + j - dy + 1, q[0] + dx, q[1] + j + dy + 1, 2.9, 2.7, ICE, 0.04));
      line(q[0] - dx - 0.6, q[1] + j - dy + 0.6, q[0] + dx * 0.3 - 0.8, q[1] + j + dy * 0.3, W, 2);
      dot(q[0] + dx * 0.6 + 0.6, q[1] + j + dy * 0.6 + 1.8, 0.7, BLUE.r[14]);
    });
    for (let x = 17; x <= 52; x += 3.5) { line(x, 39, x, 44, STEEL.r[10], 2); line(x, 39, x, 44, STEEL.r[18]); }
    line(16, 39, 52, 39, STEEL.r[19], 3); line(16, 40, 52, 40, STEEL.r[9]); line(16, 44, 52, 44, STEEL.r[16], 2);
    const sh = (f * 2) % 96;
    for (let v = 19; v < 38; v += 0.45) {
      [0, 4].forEach(off => {
        const x = 20 + sh + off - (v - 19) / 2;
        if (x > 16 && x < 52) glint(x, v, off ? BLUE.r[15] : BLUE.r[18], (PX(v) % 3 === 0 || v > 25) ? 1 : 2);
      });
    }
    [[19, GREEN], [25, BLUE], [31, GOLD]].forEach((q, k) => {
      const on = Math.floor(f / 8) % 3 === k;
      part(() => ell(q[0], 54, 2.4, 2.4, on ? q[1] : DARK, on ? 0.18 : 0.12));
      dot(q[0] - 0.7, 53.2, 0.55, on ? W : DARK.r[19]);
      if (on) arc(q[0], 54, 3.2, 3.2, 0, TAU, q[1].r[13]);
    });
    for (let k = 0; k < 5; k++) if (k <= Math.floor(f / 10)) box(40 + k * 2.3, 53, 2, 3, TEAL, 0.3, { b: 0.8, g: 0.3, e: 1 });
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return ice_maker_machine_hi;
},
function(){
const box_stairs_hi = (() => {
  // 箱階段　12fps・48コマ
  const S = 68, N = 48, PAD = 0, ZOOM = 1;
  const SIZE = 164, D = S + PAD * 2, Z = SIZE / D * ZOOM, OX = PAD + 0.5 + (SIZE / Z - D) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(SIZE * SIZE);
  const stamp = new Int32Array(SIZE * SIZE);
  const scratch = [], cache = {}, post = [];
  let g = main, depth = 0, gen = 0, bx0 = SIZE, by0 = SIZE, bx1 = 0, by1 = 0, tox = 0, toy = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gr = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((gr + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function ramp(str) {
    const src = str.split(" ").map(h => hex("#" + h)), n = 22, res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  // 質感用のノイズ表
  const HASH = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HASH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (a, b) => HASH[((b & 63) << 8) | (a & 63)];
      SOFT[(y << 8) | x] = (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy;
    }
  }
  const noise = (x, y) => SOFT[((y & 255) << 8) | (x & 255)];
  const grain = (x, y) => HASH[((y & 255) << 8) | (x & 255)];
  const TX = {
    wood: (x, y) => Math.sin((y + noise(x >> 1, y) * 11) * 1.05) * 0.075 + (noise(x >> 2, y * 3) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin((x + noise(x, y >> 1) * 11) * 1.05) * 0.075 + (noise(x * 3, y >> 2) - 0.5) * 0.12,
    metal: (x, y) => (noise(x >> 2, y * 3) - 0.5) * 0.13 + (grain(x, y) > 0.985 ? 0.14 : 0),
    stone: (x, y) => (noise(x, y) - 0.5) * 0.24 + (grain(x, y) > 0.93 ? -0.11 : grain(x, y) < 0.05 ? 0.11 : 0),
    cloth: (x, y) => (((x + y) & 3) === 0 ? 0.065 : ((x - y) & 3) === 0 ? -0.055 : 0) + (noise(x, y) - 0.5) * 0.05,
    knit: (x, y) => ((x % 3) === 0 ? -0.07 : (y % 3) === 0 ? 0.05 : 0),
    skin: (x, y) => (noise(x, y) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 3, (y >> 1) + x) - 0.5) * 0.34 + (grain(x, y >> 1) > 0.86 ? 0.09 : 0),
    leaf: (x, y) => (noise(x * 2, y * 2) - 0.5) * 0.12 + (((x + y * 2) % 7) === 0 ? 0.06 : 0),
    marble: (x, y) => (Math.abs(Math.sin((x * 0.6 + y) * 0.11 + noise(x, y) * 7)) < 0.09 ? -0.12 : 0) + (noise(x * 2, y * 2) - 0.5) * 0.06,
    peel: (x, y) => (grain(x, y) > 0.9 ? -0.09 : grain(x, y) < 0.08 ? 0.08 : 0)
  };
  const mat = (r, t, s) => ({ r: r, t: t || null, s: s || 0 });
  const tx = (m, t, s) => mat(m.r, TX[t], s === undefined ? m.s : s);
  const RED = mat(ramp("3c0715 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"));
  const GOLD = mat(ramp("4a2a0a 8a5412 cf8d1e ffcb3d ffe880 fffbe0"), null, 0.3);
  const SKIN = mat(ramp("6e3430 a85f4a d98e6a f4b88e ffd7b4 fff0de"), TX.skin);
  const CREAM = mat(ramp("7d5c50 c9a98f ecd2b8 fff0de fffaf2 ffffff"));
  const GREEN = mat(ramp("0d2b22 15452f 21704a 35a253 6cca55 bdea78 eaffb4"));
  const BLUE = mat(ramp("111a44 1c2a66 2b4fa8 3b7fd8 64b5f0 bfe8ff f4fcff"));
  const STEEL = mat(ramp("23253a 3b3f55 646a84 939bb4 c3cbdc eef2fa ffffff"), TX.metal, 0.3);
  const PURPLE = mat(ramp("1f0f36 321b50 55307f 8050b0 b484da e6c8f8"));
  const WOOD = mat(ramp("22100c 3f2018 6b3720 9a562b c8823f eab369 ffdc9a"), TX.wood);
  const ORANGE = mat(ramp("4a1408 a8411a e06a1c ff9a2e ffc46a ffe9b8"));
  const PINK = mat(ramp("521844 b8407a ee6fa0 ffa6c4 ffd6e4 fff4f8"));
  const TEAL = mat(ramp("072e36 12565e 1f8a8a 3fc2b4 9aeedd e4fff6"));
  const DARK = mat(ramp("0e0a14 1b1622 2e2839 484158 6c6482 9c93b4"));
  const WHITE = mat(ramp("7f86a6 aab2cc d0d6e8 eef1fa ffffff"));
  const LEMON = mat(ramp("8a5412 cf8d1e ffcb3d ffe470 fff09a fffbd6"));
  const K = hex("#251728"), W = hex("#ffffff");
  const C = h => hex(h);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t((x - tox) & 255, (y - toy) & 255);
    v += (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  function lit(nx, ny, nz, s) {
    let d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + 0.68 * (d > 0 ? d : 0);
    if (nz < 0.45 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.1;
    if (s) {
      d = -0.3 * nx - 0.37 * ny + 0.88 * nz;
      if (d > 0.9) v += s * (d - 0.9) * (d - 0.9) * 110;
    }
    return v;
  }
  const X0 = u => Math.max(1, Math.floor((u + OX) * Z));
  const X1 = u => Math.min(SIZE - 2, Math.ceil((u + OX) * Z));
  const U = x => (x + 0.5) / Z - OX;
  const PX = u => Math.round((u + OX) * Z - 0.5);
  function grow(a, b, c, d) {
    if (a < bx0) bx0 = a;
    if (b < by0) by0 = b;
    if (c > bx1) bx1 = c;
    if (d > by1) by1 = d;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = X0(u0), xb = X1(u1), ya = X0(v0), yb = X1(v1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U(x), U(y), x, y);
        if (c) g[y * SIZE + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    if (rx <= 0 || ry <= 0) return;
    const xa = X0(cx - rx), xb = X1(cx + rx), ya = X0(cy - ry), yb = X1(cy + ry), b = bias || 0;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (U(y) - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (U(x) - cx) / rx, q = nx * nx + ny * ny;
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(nx, ny, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, b = bias || 0;
    const xa = X0(Math.min(x0, x1) - R), xb = X1(Math.max(x0, x1) + R), ya = X0(Math.min(y0, y1) - R), yb = X1(Math.max(y0, y1) + R);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = U(y);
      for (let x = xa; x <= xb; x++) {
        const u = U(x);
        let t = ((u - x0) * dx + (v - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t, q = (ax * ax + ay * ay) / (r * r);
        if (q > 1) continue;
        g[y * SIZE + x] = typeof m === "number" ? m : shade(m, lit(ax / r, ay / r, Math.sqrt(1 - q), m.s) + b, x, y);
      }
    }
  }
  function chain(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
  }
  // 多角形（o.b:基本の明るさ o.g:傾斜 o.e:縁の面取り幅px o.k:面取りの強さ）
  function poly(pts, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
    const xa = X0(a), xb = X1(c), ya = X0(b), yb = X1(d);
    grow(xa, ya, xb, yb);
    const id = ++gen, spans = [];
    for (let y = ya; y <= yb; y++) {
      const v = U(y), xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil((xs[i] + OX) * Z - 0.5)), e = Math.min(xb, Math.floor((xs[i + 1] + OX) * Z - 0.5));
        if (e < s) continue;
        spans.push(y, s, e);
        stamp.fill(id, y * SIZE + s, y * SIZE + e + 1);
      }
    }
    const flat = typeof m === "number";
    const base = o.b === undefined ? 0.6 : o.b, gr = o.g === undefined ? 0.34 : o.g, ed = o.e === undefined ? 2 : o.e, ek = o.k === undefined ? 0.2 : o.k;
    const off = ed * SIZE + ed, w = c - a + 0.01, h = d - b + 0.01;
    for (let i = 0; i < spans.length; i += 3) {
      const y = spans[i], v = U(y);
      for (let x = spans[i + 1]; x <= spans[i + 2]; x++) {
        const p = y * SIZE + x;
        if (flat) { g[p] = m; continue; }
        let l = base - gr * ((U(x) - a) / w - 0.5) - gr * 1.3 * ((v - b) / h - 0.5);
        if (ed) {
          if (stamp[p - off] !== id) l += ek;
          else if (stamp[p + off] !== id) l -= ek;
        }
        g[p] = shade(m, l, x, y);
      }
    }
  }
  // 16bit版と同じ座標の角丸箱
  function box(x, y, w, h, m, round, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const r = Math.min(round === undefined ? 1 : round, (x1 - x0) / 2, (y1 - y0) / 2);
    const pts = [];
    [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]].forEach(q => {
      for (let k = 0; k <= 4; k++) {
        const a = (q[2] + k / 4) * Math.PI / 2;
        pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
      }
    });
    poly(pts, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + OX) * Z - 0.5, ay = (y0 + OX) * Z - 0.5, bx = (x1 + OX) * Z - 0.5, by = (y1 + OX) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - h, y = Math.round(ay + (by - ay) * i / n) - h;
      if (x < 1 || y < 1 || x + w > SIZE - 1 || y + w > SIZE - 1) continue;
      grow(x, y, x + w - 1, y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) g[(y + j) * SIZE + x + k] = c;
    }
  }
  function path(pts, c, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil((a1 - a0) * Math.max(rx, ry) * Z / 3));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  const dot = (x, y, r, c) => ell(x, y, r, r, c);
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c, k) {
    return (0xff000000 | ((((c >> 16) & 255) * k + 26) << 16) | ((((c >> 8) & 255) * k * 0.85 + 11) << 8) | ((c & 255) * k + 18)) >>> 0;
  }
  // 部品を別紙に描き、重なる境目を濃くして貼る
  function part(fn, soft) {
    const level = depth++;
    const sheet = scratch[level] || (scratch[level] = new Uint32Array(SIZE * SIZE));
    const save = [g, bx0, by0, bx1, by1];
    g = sheet; bx0 = SIZE; by0 = SIZE; bx1 = 0; by1 = 0;
    fn();
    const a = bx0, b = by0, c = bx1, d = by1;
    g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4];
    depth--;
    if (c < a) return;
    grow(a, b, c, d);
    const k = soft ? 0.55 : 0.26;
    for (let y = Math.max(1, b - 1); y <= Math.min(SIZE - 2, d + 1); y++) {
      for (let x = Math.max(1, a - 1); x <= Math.min(SIZE - 2, c + 1); x++) {
        const i = y * SIZE + x;
        if (!sheet[i] && g[i] && (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE])) g[i] = ink(g[i], k);
      }
    }
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * SIZE + x;
        if (sheet[i]) { g[i] = sheet[i]; sheet[i] = 0; }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す（dx,dyは画素単位の移動）
  function still(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = [g, bx0, by0, bx1, by1, tox, toy];
      const sheet = new Uint32Array(SIZE * SIZE);
      g = sheet; tox = 0; toy = 0;
      part(fn);
      g = save[0]; bx0 = save[1]; by0 = save[2]; bx1 = save[3]; by1 = save[4]; tox = save[5]; toy = save[6];
      const at = [], col = [], rim = [];
      for (let i = SIZE; i < SIZE * SIZE - SIZE; i++) {
        if (sheet[i]) { at.push(i); col.push(sheet[i]); }
        else if (sheet[i - 1] || sheet[i + 1] || sheet[i - SIZE] || sheet[i + SIZE]) rim.push(i);
      }
      s = cache[key] = { at: Int32Array.from(at), col: Uint32Array.from(col), rim: Int32Array.from(rim) };
    }
    const off = (dy || 0) * SIZE + (dx || 0), lim = SIZE * SIZE;
    for (let i = 0; i < s.rim.length; i++) {
      const p = s.rim[i] + off;
      if (p >= 0 && p < lim && g[p]) g[p] = ink(g[p], 0.26);
    }
    for (let i = 0; i < s.at.length; i++) {
      const p = s.at[i] + off;
      if (p >= 0 && p < lim) g[p] = s.col[i];
    }
  }
  // 輪郭を付けない光やしぶき（sは画素の大きさ）
  function glint(u, v, c, s) { post.push(PX(u), PX(v), c, s || 2, 0); }
  function spark(u, v, r, c, core) { post.push(PX(u), PX(v), c, Math.round(r), core || W); }
  function dab(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) out[y * SIZE + x] = c; }
  function flush() {
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - SIZE] || main[i - 1] || main[i + 1] || main[i + SIZE];
        out[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (let i = 0; i < post.length; i += 5) {
      const x = post[i], y = post[i + 1], c = post[i + 2], r = post[i + 3], core = post[i + 4];
      if (!core) {
        for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) dab(x + k, y + j, c);
        continue;
      }
      dab(x, y, core);
      for (let k = 1; k <= r; k++) {
        const col = k <= r / 2 ? core : c;
        dab(x - k, y, col); dab(x + k, y, col); dab(x, y - k, col); dab(x, y + k, col);
      }
      if (r > 2) { dab(x - 1, y - 1, c); dab(x + 1, y - 1, c); dab(x - 1, y + 1, c); dab(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const LACQ = mat(ramp("120a10 2a1512 45231a 6b3720 9a562b c8823f eab369"), TX.woodv, 0.5), PANEL = mat(LACQ.r, TX.wood, 0.3);
  const IRON = tx(GOLD, "metal", 0.6), HOLE = mat(DARK.r);
  const cols = [[5, 46], [19, 34], [33, 22], [47, 8]];
  const floor = 58;
  function frameBody() {
    cols.forEach(q => {
      const x = q[0], top = q[1];
      part(() => box(x, top, 15, floor - top + 1, LACQ, 0.3, { b: 0.34, g: 0.3 }));
      part(() => box(x, top - 1, 15, 4, PANEL, 0.6, { b: 0.66, g: 0.4 }));
      line(x + 0.6, top - 0.6, x + 13.4, top - 0.6, WOOD.r[19]);
      line(x + 1, top + 1, x + 5, top + 1, WOOD.r[21], 2);
      line(x + 1.2, top + 3.4, x + 1.2, floor - 1, WOOD.r[9]);
      [x, x + 12.2].forEach(a => { box(a + 0.1, top - 0.8, 2, 2.4, IRON, 0.3); });
    });
    part(() => box(4, 59, 59, 4, LACQ, 0.5, { b: 0.42, g: 0.2 }));
    line(4, 59.2, 62, 59.2, WOOD.r[12]);
    [[5, 58], [19, 58], [33, 58], [47, 58]].forEach(q => { box(q[0], q[1], 3, 1.4, IRON, 0.2); box(q[0] + 11.6, q[1], 2.4, 1.4, IRON, 0.2); });
  }
  function scene(f, ph) {
    still("frame", frameBody);
    const cells = [[0, 49, 9], [1, 38, 9], [1, 49, 9], [2, 26, 10], [2, 38, 20], [3, 13, 11], [3, 26, 11], [3, 39, 19]];
    const order = [0, 2, 1, 4, 3, 7, 6, 5];
    cells.forEach((c, k) => {
      const x = cols[c[0]][0] + 2, y = c[1], h = c[2] - 1;
      const t = (f - order.indexOf(k) * 6 + N) % N;
      const open = t < 4 ? t : t < 8 ? 4 : t < 12 ? 11 - t : 0;
      const door = h > 14;
      if (door) {
        if (open > 0) {
          part(() => box(x, y, 11, h, HOLE, 0.3, { b: 0.1, g: 0.1 }));
          line(x + 1, y + 8, x + 9.6, y + 8, WOOD.r[10], 3); line(x + 1, y + 8, x + 9.6, y + 8, WOOD.r[15]);
          part(() => { ell(x + 7, y + 5.6, 2.2, 2.2, tx(RED, "peel", 0.8)); cap(x + 7, y + 3.4, x + 7, y + 2.6, 0.8, 1, RED); });
          part(() => ell(x + 5.6, y + 13.8, 3.2, 3.2, tx(BLUE, "peel", 0.8)));
          arc(x + 5.6, y + 13, 2.3, 1, 0, TAU, BLUE.r[18]);
          part(() => poly([[x, y], [x + 11 - open * 2, y + open], [x + 11 - open * 2, y + h + open * 0.6], [x, y + h]], LACQ, { b: 0.55, g: 0.4 }));
        } else {
          part(() => box(x, y, 11, h, LACQ, 0.3, { b: 0.56, g: 0.4 }));
          box(x + 1.6, y + 1.6, 7.8, h - 3.2, LACQ, 0.3, { b: 0.48, g: 0.45, e: 2, k: -0.18 });
        }
        const kx = x + 8 - open * 2;
        line(x + 1.6, y + 2, x + 1.6, y + h - 3, WOOD.r[13]);
        part(() => ell(kx, y + h / 2, 1.7, 2.5, IRON));
        ell(kx, y + h / 2 + 0.3, 0.6, 1, DARK.r[2]);
        [y + 1.5, y + h - 3].forEach(a => box(x + 0.2, a, 2, 1.8, IRON, 0.2));
      } else {
        const front = () => {
          const fx = x - (open > 0 ? 1 : 0), fy = y + open + (open ? 2 : 0), fw = 11 + (open ? 1 : 0), fh = h - (open ? 1 : 0);
          toy = PX(open) - PX(0);
          part(() => box(fx, fy, fw, fh, PANEL, 0.3, { b: 0.57, g: 0.4 }));
          line(fx + 0.6, fy + 0.2, fx + fw - 1.6, fy + 0.2, WOOD.r[18]);
          const yy = fy + Math.floor(h / 2);
          box(x + 3, yy - 1.4, 5, 3.4, IRON, 1);
          dot(x + 5, yy - 0.2, 0.55, DARK.r[2]); line(x + 5, yy, x + 5, yy + 1, DARK.r[2], 2);
          arc(x + 5, yy + 1.4, 2.6, 1.7, 0.2, 2.94, GOLD.r[8], 2);
          [[x + 0.6, fy + 0.8], [x + 8.6, fy + 0.8]].forEach(q => dot(q[0] + 0.4, q[1] + 0.2, 0.55, GOLD.r[15]));
          toy = 0;
        };
        if (open > 0) {
          part(() => box(x, y, 11, h, HOLE, 0.3, { b: 0.1, g: 0.1 }));
          part(() => poly([[x, y + 1], [x + 11, y + 1], [x + 10, y + open + 2], [x - 1, y + open + 2]], PANEL, { b: 0.66, g: 0.35 }));
          box(x + 1, y + 2, 8, Math.max(1, open - 1), LACQ, 0.2, { b: 0.14, g: 0.1, e: 0 });
          if (open > 2) {
            part(() => ell(x + 3, y + open, 2.1, 1.4, tx(CREAM, "cloth")));
            part(() => ell(x + 7.6, y + open, 1.3, 1.1, RED));
          }
        }
        front();
      }
    });
    const t = f % 24;
    if (t < 10) spark(58, 12, t < 3 || t > 6 ? 3 : 6, GOLD.r[18], W);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    tox = 0; toy = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return box_stairs_hi;
}
]);
