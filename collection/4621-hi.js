window.pixelBatch("4621-hi",[
function(){
const tamahagane_hi = (() => {
  // 玉鋼　12fps・48コマ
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

  const IRONA = mat(ramp("14121f 23253a 3b3f55 646a84 939bb4 c3cbdc f4f7ff"), TX.stone, 0.5), DEEP = mat(ramp("0e0a18 111a44 1c2a66 2b3f80 4a5c9a"), TX.stone);
  const outline = [[7, 45], [8, 33], [15, 28], [17, 17], [27, 18], [33, 9], [42, 15], [51, 13], [55, 24], [62, 31], [58, 40], [61, 49], [51, 58], [38, 56], [27, 61], [16, 55]];
  function lump() {
    part(() => poly(outline, DEEP, { b: 0.6, g: 0.5 }));
    const facets = [
      [[[17, 17], [27, 18], [30, 30], [15, 28]], 0.66],
      [[[27, 18], [33, 9], [42, 15], [40, 28], [30, 30]], 0.82],
      [[[42, 15], [51, 13], [55, 24], [40, 28]], 0.64],
      [[[55, 24], [62, 31], [58, 40], [46, 37], [40, 28]], 0.42],
      [[[8, 33], [15, 28], [30, 30], [24, 42], [7, 45]], 0.56],
      [[[30, 30], [40, 28], [46, 37], [38, 45], [24, 42]], 0.7],
      [[[7, 45], [24, 42], [27, 61], [16, 55]], 0.32],
      [[[24, 42], [38, 45], [38, 56], [27, 61]], 0.4],
      [[[46, 37], [58, 40], [61, 49], [51, 58], [44, 48]], 0.26]
    ];
    facets.forEach((q, k) => part(() => poly(q[0], IRONA, { b: q[1], g: 0.36, e: 2, k: 0.18 })));
    for (let k = 0; k < 24; k++) {
      const x = 10 + grain(k, 91) * 50, y = 13 + grain(k, 97) * 44;
      if (!main[0] && g[PX(y) * SIZE + PX(x)]) {
        const r = 0.6 + grain(k, 99) * 0.9;
        line(x - r, y, x, y - r * 0.6, IRONA.r[5]);
        line(x - r, y + 0.6, x + r * 0.4, y - r * 0.4 + 0.6, IRONA.r[17]);
      }
    }
    const hues = [PURPLE.r[13], BLUE.r[14], TEAL.r[13], GOLD.r[11], ORANGE.r[12], PINK.r[9], PURPLE.r[10]];
    [[22, 24, 9, 7, 0], [48, 20, 9, 7, 3], [15, 41, 7, 8, 6], [52, 33, 7, 6, 1], [34, 50, 5, 5, 2]].forEach(q => {
      area(q[0] - q[2], q[1] - q[3], q[0] + q[2], q[1] + q[3], (u, v, x, y) => {
        const d = Math.pow((u - q[0]) / q[2], 2) + Math.pow((v - q[1]) / q[3], 2) + (noise(x, y) - 0.5) * 0.7;
        const c = g[y * SIZE + x];
        if (d > 1 || !c) return 0;
        if (d > 0.62 && (x + y) % 2) return 0;
        const k = Math.floor((u + v * 2 + Math.sin(u * 0.6) * 2 + noise(x, y) * 3 - q[0] - q[1] * 2 + 40) / 2.4) + q[4];
        return mix(c, hues[k % hues.length], d < 0.3 ? 0.78 : 0.55);
      });
    });
    part(() => poly([[38, 45], [46, 37], [44, 48], [51, 58], [38, 56]], tx(STEEL, "stone", 0.8), { b: 0.62, g: 0.55 }));
    [[[46, 37], [42, 46], [38, 50]], [[46, 37], [44, 48], [40, 55]], [[44, 48], [47, 54]]].forEach(p => { path(p, STEEL.r[20]); path(p.map(q => [q[0] + 0.7, q[1] + 0.5]), STEEL.r[6]); });
    for (let k = 0; k < 50; k++) {
      const x = 39 + grain(k, 101) * 9, y = 42 + grain(k, 103) * 15;
      if (g[PX(y) * SIZE + PX(x)]) line(x, y, x, y, k % 3 === 0 ? W : k % 3 === 1 ? STEEL.r[6] : STEEL.r[17]);
    }
  }
  function scene(f, ph) {
    const heat = 0.5 + 0.5 * Math.sin(ph * 2);
    still("lump", lump);
    const cracks = [[[15, 29], [19, 29.6], [22, 31], [27, 36], [24, 42], [29, 46], [27.6, 50], [27, 54]], [[24, 42], [20, 42.6], [16, 45], [10, 44]], [[40, 28], [44, 33], [46, 37], [53, 38], [57, 40]], [[30, 30], [34, 27], [40, 28]], [[27, 36], [31, 37.6], [33, 41]]];
    cracks.forEach((c, i) => {
      [0, 1, 2].forEach(pass => {
        for (let k = 0; k < c.length - 1; k++) {
          const hot = heat + 0.22 * Math.sin(ph * 4 + k + i);
          const v = hot < 0 ? 0 : hot > 1 ? 1 : hot;
          if (pass === 0) line(c[k][0], c[k][1], c[k + 1][0], c[k + 1][1], RED.r[4 + Math.round(v * 6)], 3);
          else if (pass === 1) line(c[k][0], c[k][1], c[k + 1][0], c[k + 1][1], ORANGE.r[7 + Math.round(v * 7)], 2);
          else line(c[k][0], c[k][1], c[k + 1][0], c[k + 1][1], ORANGE.r[13 + Math.round(v * 8)], 1);
        }
      });
    });
    [[31, 16, 0], [19, 22, 16], [52, 45, 32]].forEach(q => {
      const t = (f + q[2]) % 48;
      if (t < 12) spark(q[0], q[1], t < 3 || t > 8 ? 3 : 8, BLUE.r[17], W);
    });
    if (heat > 0.6) for (let k = 0; k < 9; k++) {
      const t = (f + k * 9) % 24;
      glint(12 + k * 5.6 + Math.sin(t * 0.5) * 1.4, 12 - t / 3 + (k % 2) * 3, t < 12 ? ORANGE.r[16] : ORANGE.r[11], t < 8 ? 2 : 1);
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
return tamahagane_hi;
},
function(){
const glass_shatter_hi = (() => {
  // ガラス割れの衝撃　12fps・48コマ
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

  const PANE = [mat(ramp("2b4fa8 64b5f0 a0d8fa cdeeff eef9ff ffffff")), mat(ramp("1c2a66 3b7fd8 64b5f0 9cd4fa d4f0ff f4fcff")), mat(ramp("3b3f55 8fb4d4 b8dcf0 d8effc f2fbff ffffff"))];
  function scene(f, ph) {
    const t = f / N;
    let d = 0;
    if (t > 0.1 && t <= 0.5) d = 1 - Math.pow(1 - (t - 0.1) / 0.4, 3);
    else if (t > 0.5 && t <= 0.65) d = 1;
    else if (t > 0.65 && t < 0.95) d = (1 + Math.cos((t - 0.65) / 0.3 * Math.PI)) / 2;
    const cx = 34, cy = 34;
    const angs = [0, 0.55, 1.35, 1.95, 2.7, 3.45, 4.0, 4.85, 5.45, TAU];
    const radii = [28, 25, 29, 24, 28, 26, 29, 25, 27, 28];
    const P = (k, r) => [cx + Math.cos(angs[k]) * r, cy + Math.sin(angs[k]) * r];
    for (let k = 0; k < 9; k++) {
      const mid = (angs[k] + angs[k + 1]) / 2;
      const m0 = 11 + (k * 5) % 6, m1 = 11 + ((k + 1) % 9 * 5) % 6;
      const pieces = [
        [[[cx, cy], P(k, m0), P(k + 1, m1)], m0 * 0.6, 1],
        [[P(k, m0), P(k, radii[k]), [cx + Math.cos(mid) * (radii[k] + 2), cy + Math.sin(mid) * (radii[k] + 2)], P(k + 1, radii[(k + 1) % 9]), P(k + 1, m1)], 20, -1]
      ];
      pieces.forEach((q, j) => {
        const dist = d * (j ? 4 + (k % 3) : 6 + (k % 2) * 3);
        const gx = cx + Math.cos(mid) * q[1], gy = cy + Math.sin(mid) * q[1];
        const spin = d * q[2] * (0.35 + (k % 3) * 0.2);
        const pts = q[0].map(p => {
          const s = 1 - d * (j ? 0.3 : 0.15);
          const r = rot(gx + (p[0] - gx) * s, gy + (p[1] - gy) * s, gx, gy, spin);
          return [r[0] + Math.cos(mid) * dist, r[1] + Math.sin(mid) * dist];
        });
        const m = PANE[(k + j) % 3];
        part(() => poly(pts, m, { b: 0.58 + 0.1 * Math.sin(k * 2.2 + j * 3 + d * 3), g: 0.62, e: 1, k: 0.28 }), d < 0.05);
        const a = pts[0], b = pts[1], c = pts[2];
        const mx = (a[0] + b[0] + c[0]) / 3, my = (a[1] + b[1] + c[1]) / 3;
        if ((k + j + Math.floor(f / 3)) % 4 === 0) {
          line(mx - 2.4, my + 2.4, mx + 2.4, my - 2.4, W, 3); line(mx - 0.6, my + 3.4, mx + 3, my - 0.2, W);
        } else { line(mx - 1.6, my + 1.6, mx + 1.6, my - 1.6, m.r[18], 2); line(mx + 0.2, my + 2.2, mx + 1.8, my + 0.6, m.r[16]); }
        line(a[0] + (mx - a[0]) * 0.18, a[1] + (my - a[1]) * 0.18, b[0] + (mx - b[0]) * 0.18, b[1] + (my - b[1]) * 0.18, m.r[19]);
      });
    }
    for (let k = 0; k < 9; k++) {
      const r = radii[k] * (1 - d * 0.75);
      const mid = P(k, r * 0.55);
      const x = mid[0] + Math.sin(angs[k]) * 2, y = mid[1] - Math.cos(angs[k]) * 2;
      line(cx, cy, x, y, W, 2);
      line(x, y, P(k, r)[0], P(k, r)[1], W);
      const br = rot(x + Math.cos(angs[k]) * r * 0.22, y + Math.sin(angs[k]) * r * 0.22, x, y, k % 2 ? 0.7 : -0.7);
      line(x, y, br[0], br[1], W);
    }
    for (let k = 0; k < 9; k++) {
      const rr = 6 * (1 - d * 0.6) + (k % 3) * 0.7;
      const a = P(k, rr), b = P(k + 1, rr);
      line(a[0], a[1], b[0], b[1], W);
    }
    const flash = f % 24;
    ell(cx, cy, 3.3, 3.3, W);
    spark(cx, cy, d < 0.3 ? 17 : flash < 12 ? 10 : 7, BLUE.r[18], W);
    if (d > 0.3) for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24 + 0.3, r = 6 + d * (8 + (k * 7) % 17);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if ((k + f) % 5 === 0) spark(x, y, 3, BLUE.r[17], W);
      else { glint(x, y, BLUE.r[19], k % 2 ? 3 : 2); glint(x + 0.6, y + 0.8, BLUE.r[13], 1); }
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
return glass_shatter_hi;
},
function(){
const vintage_classic_car_hi = (() => {
  // 丸目のクラシックカー　12fps・48コマ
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

  const PAINT = mat(ramp("0a2a20 15452f 21704a 2f9450 6cca55 bdea78 eaffb4"), TX.peel, 0.7), HOOD = mat(PAINT.r, null, 0.6), CANVAS = tx(WOOD, "cloth", 0), CHROME = tx(STEEL, "metal", 0.9), BRASS = tx(GOLD, "metal", 0.9), TIRE = tx(DARK, "skin", 0.2), SEAT = tx(WOOD, "knit", 0.3);
  function wheel(x, y, spin) {
    part(() => ell(x, y, 9.6, 9.6, TIRE));
    arc(x, y, 8, 8, 0, TAU, DARK.r[2]);
    arc(x, y, 8.8, 8.8, 3.4, 4.7, DARK.r[17]);
    part(() => ell(x, y, 6.2, 6.2, mat(WHITE.r), 0.06));
    ell(x, y, 4.8, 4.8, DARK.r[5]);
    for (let k = 0; k < 8; k++) {
      const a = spin + k * TAU / 8;
      line(x, y, x + Math.cos(a) * 4.7, y + Math.sin(a) * 4.7, STEEL.r[14], 2);
      line(x, y, x + Math.cos(a) * 4.7, y + Math.sin(a) * 4.7, STEEL.r[19]);
    }
    part(() => ell(x, y, 2.1, 2.1, CHROME));
    dot(x - 0.6, y - 0.6, 0.55, W);
  }
  function upper() {
    part(() => poly([[33, 17], [37, 13], [56, 13], [61, 18], [62, 36], [52, 36], [50, 20], [34, 20]], CANVAS, { b: 0.56, g: 0.4, e: 3 }));
    [42, 49].forEach(x => { line(x, 14, x + 1, 19.4, WOOD.r[4], 2); line(x + 0.8, 14, x + 1.8, 19.4, WOOD.r[15]); });
    path([[55, 16], [58, 22], [60, 33]], WOOD.r[4], 2);
    path([[34.4, 18.6], [50, 18.6], [52, 23], [53, 34.6]], WOOD.r[17]);
    part(() => { box(31, 19, 3, 15, BRASS, 0.6); box(46, 19, 2, 15, BRASS, 0.4); box(31, 19, 17, 1.8, BRASS, 0.4); });
    line(36, 30, 41, 22, BLUE.r[18], 3); line(40, 31.4, 44, 25, BLUE.r[14], 2);
    part(() => box(48, 27, 8, 9, SEAT, 3));
    part(() => chain([[35, 32], [36.6, 27.6], [39, 27]], 0.8, 0.8, DARK));
  }
  function body() {
    part(() => poly([[11, 34], [16, 31], [32, 30], [34, 33], [62, 33], [65, 38], [64, 47], [14, 47]], PAINT, { b: 0.46, g: 0.4, e: 3 }));
    part(() => box(12, 31, 21, 14, HOOD, 4.5, { b: 0.58, g: 0.55, e: 3 }));
    for (let x = 20; x < 30; x += 2.4) { line(x, 35, x, 40, PAINT.r[3], 2); line(x + 0.8, 35, x + 0.8, 40, PAINT.r[16]); }
    line(15, 33, 31, 32, PAINT.r[20]);
    line(34, 37, 63.4, 37, GOLD.r[14], 2); line(34, 38.2, 63.4, 38.2, GOLD.r[7]);
    part(() => box(35, 39, 15, 8, PAINT, 1, { b: 0.5, g: 0.4 }));
    line(36, 40.4, 48, 40.4, PAINT.r[15]);
    box(45, 41.4, 3, 1.6, BRASS, 0.4);
    part(() => box(8, 31, 6, 16, CHROME, 2.4, { b: 0.66, g: 0.5 }));
    for (let y = 34; y < 45; y += 1.7) { line(9, y, 12.4, y, STEEL.r[7]); line(9, y + 0.6, 12.4, y + 0.6, STEEL.r[20]); }
    part(() => ell(11, 29.2, 1.9, 1.9, BRASS));
    line(11, 26.6, 11, 28, GOLD.r[11], 2);
  }
  function fenders() {
    [19, 53].forEach(x => {
      part(() => area(x - 14, 38, x + 14, 55, (u, v, px, py) => {
        const q = Math.hypot(u - x, v - 53);
        if (v > 52 || q > 13.8 || q < 10) return 0;
        let l = 0.6 - (u - x) / 42 - (v - 43) / 24;
        if (q > 12.8) l += 0.22; else if (q < 10.8) l -= 0.18;
        return shade(HOOD, l, px, py);
      }));
      arc(x, 53, 12, 12, 3.7, 4.6, PAINT.r[20], 2);
    });
    part(() => box(29, 50, 15, 4, DARK, 0.6, { b: 0.45, g: 0.3 }));
    for (let x = 30; x < 43; x += 2.2) line(x, 50.4, x, 52, STEEL.r[13]);
    part(() => cap(10, 39, 13, 39, 1.5, 1.5, CHROME));
    part(() => ell(9, 37, 4.7, 4.7, BRASS));
    ell(8.4, 37, 3, 3, mat(LEMON.r), 0.18); arc(8.4, 37, 1.9, 1.9, 3.4, 4.8, W, 2);
  }
  function scene(f, ph) {
    const j = f % 4 < 2 ? 0 : 1;
    const dy = PX(j) - PX(0);
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      const x = 61 + t * 0.2, y = 51 - t * 0.55, r = 1.4 + t / 9;
      if (t < 20) part(() => { ell(x, y, r, r, WHITE, -0.02); ell(x + r * 0.7, y - r * 0.4, r * 0.6, r * 0.6, WHITE, 0.1); });
      else { glint(x, y, WHITE.r[14], 2); glint(x + 1.5, y - 1, WHITE.r[11], 1); }
    }
    still("upper", upper, 0, dy);
    still("body", body, 0, dy);
    wheel(19, 53, -ph * 4);
    wheel(53, 53, -ph * 4);
    still("fenders", fenders, 0, dy);
    if (f % 24 < 12) { [[3, 37, 3], [3.4, 33, 1], [3.4, 41, 1]].forEach(q => spark(q[0], q[1] + j, q[2] + 1, LEMON.r[16], LEMON.r[20])); }
    const t = f % 48;
    if (t < 9) spark(16 + t * 4, 34 + j, t < 3 || t > 5 ? 3 : 6, GREEN.r[17], W);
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
return vintage_classic_car_hi;
},
function(){
const evolution_button_hi = (() => {
  // 進化の光ボタン　12fps・48コマ
  const S = 68, N = 48, PAD = 3, ZOOM = 0.98;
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

  const BOWL = mat(PURPLE.r, TX.marble, 0.3), GLD = tx(GOLD, "metal", 0.7);
  function scene(f, ph) {
    const pulse = Math.sin(ph * 4);
    const cx = 34, cy = 34;
    const hues = [RED, ORANGE, GOLD, GREEN, TEAL, BLUE, BLUE, PURPLE, PINK];
    const R = 27 + (pulse > 0.5 ? 1 : 0);
    part(() => area(cx - R, cy - R, cx + R, cy + R, (u, v, x, y) => {
      const q = Math.hypot(u - cx, v - cy);
      if (q > R) return 0;
      const a = (Math.atan2(v - cy, u - cx) / TAU + 3 - f / N * 2) % 1;
      const s = a * 9, k = Math.floor(s) % 9, fr = s - Math.floor(s);
      const tube = (q - (R - 2.6)) / 2.6;
      let l = 0.62 - tube * tube * 0.26 - ((u - cx) + (v - cy)) / 140 + (fr < 0.14 ? 0.14 : 0);
      if (tube > 0.05 && tube < 0.4 && u + v < cx + cy) l += 0.24;
      return shade(hues[k], l, x, y);
    }));
    part(() => ell(cx, cy, 22.4, 22.4, GLD));
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24;
      dot(cx + Math.cos(a) * 20.7, cy + Math.sin(a) * 20.7, 0.65, GOLD.r[6]);
      glint(cx + Math.cos(a) * 20.7 - 0.4, cy + Math.sin(a) * 20.7 - 0.4, GOLD.r[21], 1);
    }
    part(() => ell(cx, cy, 19, 19, BOWL, -0.04));
    for (let arm = 0; arm < 3; arm++) {
      for (let i = 0; i < 44; i++) {
        const q = 3 + i * 0.36;
        const a = arm * TAU / 3 + i * 0.1 - ph * 2;
        const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q;
        const col = i > 30 ? PINK.r[10] : i > 16 ? PURPLE.r[18] : BLUE.r[18];
        dot(x, y, i > 32 ? 0.5 : i > 18 ? 0.85 : 1.15, col);
        if (i < 30) glint(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, i > 16 ? PURPLE.r[13] : BLUE.r[13], 2);
      }
    }
    if (pulse > 0) {
      const r = 5 + pulse * 4;
      area(cx - r, cy - r, cx + r, cy + r, (u, v, x, y) => {
        const q = Math.hypot(u - cx, v - cy) / r;
        if (q > 1 || (q > 0.72 && (x + y) % 2)) return 0;
        return q < 0.35 ? W : q < 0.65 ? PINK.r[19] : PURPLE.r[18];
      });
    }
    const lift = f % 12;
    [0, 1, 2].forEach(k => {
      const y = 19 + k * 9 - (lift < 6 ? lift / 2 : 0) + 2;
      const w = 7 + k * 2;
      const on = Math.floor(f / 4) % 3 === 2 - k;
      part(() => poly([[cx, y - 0.4], [cx + w + 1, y + 7], [cx + w - 2, y + 10.2], [cx, y + 5], [cx - w + 2, y + 10.2], [cx - w - 1, y + 7]], on ? mat(LEMON.r) : GLD, { b: on ? 0.84 : 0.6, g: 0.45, e: 2, k: 0.24 }));
      line(cx - w + 0.6, y + 7, cx - 0.2, y + 1, on ? W : GOLD.r[20], 2);
    });
    arc(cx, cy, 17.2, 17.2, 3.5, 4.3, PINK.r[18], 3);
    arc(cx, cy, 15.8, 15.8, 3.7, 4.1, W, 2);
    dot(cx - 11, cy - 11.6, 1.3, W);
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 5) % 16) / 16;
      const a = k * TAU / 8 + 0.4;
      const q = 27 + t * 9;
      const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q;
      if (x > 2 && x < 65 && y > 2 && y < 65) spark(x, y, t < 0.5 ? 5 : 1, hues[k].r[15], W);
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
return evolution_button_hi;
},
function(){
const white_mausoleum_hi = (() => {
  // 白亜のドーム霊廟　12fps・48コマ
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

  const MARBLE = tx(mat(ramp("4a5078 848cb0 b8c0d8 e0e5f2 f6f8ff ffffff")), "marble"), GILD = tx(GOLD, "metal", 0.7), WATER = mat(ramp("0a1238 17246a 2b4fa8 3b7fd8 64b5f0 bfe8ff"));
  function tower(x, top) {
    part(() => box(x - 2, top + 6, 5, 40 - top - 6, MARBLE, 0.3, { b: 0.66, g: 0.2, e: 0 }));
    line(x - 1.4, top + 7, x - 1.4, 39, MARBLE.r[21], 2); line(x + 1.6, top + 7, x + 1.6, 39, MARBLE.r[8], 2);
    [top + 16, top + 26].forEach(y => { if (y < 36) { part(() => box(x - 3, y, 7, 2, MARBLE, 0.3)); line(x - 2.6, y + 2, x + 3, y + 2, MARBLE.r[7]); } });
    part(() => box(x - 3, top + 5, 7, 2, MARBLE, 0.3));
    part(() => ell(x, top + 3, 2.7, 3.1, MARBLE, 0.1));
    line(x, top - 1.6, x, top + 0.4, GOLD.r[10], 2); dot(x, top - 0.6, 0.7, GOLD.r[16]);
  }
  function arch(x, y, w, h) {
    const outer = [], inner = [];
    for (let k = 0; k <= 8; k++) {
      const a = k / 8, s = a < 0.5 ? a * 2 : (1 - a) * 2;
      outer.push([x - (w + 0.7) + a * (w + 0.7) * 2, y + w + 1 - Math.sin(s * Math.PI / 2) * (w + 1) - (k === 4 ? 1.2 : 0)]);
      inner.push([x - w + 0.5 + a * (w - 0.5) * 2, y + w + 1.4 - Math.sin(s * Math.PI / 2) * w - (k === 4 ? 0.8 : 0)]);
    }
    part(() => poly(outer.concat([[x + w + 0.7, y + h], [x - w - 0.7, y + h]]), MARBLE, { b: 0.45, g: 0.3 }));
    part(() => poly(inner.concat([[x + w - 0.5, y + h], [x - w + 0.5, y + h]]), mat(BLUE.r), { b: 0.14, g: 0.3, e: 2, k: -0.12 }), true);
    for (let k = -1; k <= 1; k++) line(x + k * w * 0.5, y + w, x + k * w * 0.5, y + h - 0.6, BLUE.r[7]);
    line(x - w + 1, y + (w + h) / 2, x + w - 1, y + (w + h) / 2, BLUE.r[7]);
  }
  function palace() {
    tower(15, 16); tower(57, 16);
    part(() => {
      const w = [0.5, 1, 1.5, 3, 5.5, 8, 10, 11.5, 12.5, 13, 13, 12.5, 11.5, 10, 8.5, 8];
      area(22, 4.5, 50, 20.6, (u, v, x, y) => {
        const i = Math.max(0, Math.min(14, Math.floor(v - 5))), t = Math.max(0, Math.min(1, v - 5 - i));
        const h = w[i] + (w[i + 1] - w[i]) * t;
        if (v < 4.6 || v > 20.5 || Math.abs(u - 36) > h) return 0;
        const n = (u - 36) / h;
        let l = 0.68 + 0.26 * Math.sqrt(1 - n * n) - n * 0.34 - Math.max(0, v - 17) * 0.06 - 0.06;
        const rib = Math.asin(n) * 4.2;
        if (rib - Math.floor(rib) < 0.14 && v < 18) l -= 0.15;
        return shade(MARBLE, l, x, y);
      });
    });
    line(29.6, 18.4, 42.4, 18.4, GOLD.r[13]);
    part(() => box(28, 20, 17, 5, MARBLE, 0.3, { b: 0.68, g: 0.4 }));
    for (let x = 30; x < 44; x += 2.6) line(x, 21.4, x, 23.4, MARBLE.r[8], 2);
    part(() => { line(36, 1.2, 36, 5, GOLD.r[10], 2); ell(36, 3.6, 1.3, 1.1, GILD); ell(36, 1.8, 0.9, 0.8, GILD); });
    arc(36, 14.6, 8.4, 8, 3.4, 4.3, W, 3);
    [[23, 21], [49, 21]].forEach(q => {
      part(() => ell(q[0], q[1], 4.1, 4.5, MARBLE, 0.1));
      for (let k = -1; k <= 1; k++) arc(q[0], q[1] + 1, Math.abs(k) * 2.6 + 0.1, 5.2, 3.6, 5.8, MARBLE.r[9]);
      part(() => box(q[0] - 3, q[1] + 2, 7, 3, MARBLE, 0.3));
      line(q[0], q[1] - 6.4, q[0], q[1] - 4.4, GOLD.r[10], 2); dot(q[0], q[1] - 5.8, 0.7, GOLD.r[16]);
    });
    part(() => box(20, 24, 33, 16, MARBLE, 0.3, { b: 0.62, g: 0.3 }));
    part(() => box(28, 23, 17, 17, MARBLE, 0.3, { b: 0.76, g: 0.25 }));
    arch(36, 26, 5, 14);
    line(36, 33.6, 36, 35.6, GOLD.r[14], 2); dot(36, 36, 0.8, GOLD.r[17]); line(34.6, 39.2, 37.4, 39.2, GOLD.r[9], 2);
    [24, 48].forEach(x => { arch(x, 26, 2, 6); arch(x, 33, 2, 6); });
    line(29, 24.2, 43, 24.2, GOLD.r[15], 2);
    for (let x = 21.5; x < 52; x += 2) { if (x < 28 || x > 44) line(x, 25, x, 25, MARBLE.r[9]); }
    tower(7, 11); tower(65, 11);
    part(() => box(4, 40, 65, 5, MARBLE, 0.6, { b: 0.66, g: 0.3 }));
    line(4.4, 40.2, 67.6, 40.2, W);
    for (let x = 7; x < 66; x += 4) { box(x, 42, 2, 2.4, mat(MARBLE.r), 0.8, { b: 0.3, g: 0.3 }); }
  }
  function scene(f, ph) {
    still("palace", palace);
    part(() => box(4, 46, 65, 22, WATER, 2.5, { b: 0.3, g: 0.3 }));
    for (let y = X0(46.6); y <= X0(66.8); y++) {
      const v = U(y), sv = 45 - (v - 46) * 2 + (v > 62 ? 3 : 0);
      const off = Math.round(Math.sin(v * 0.85 + ph * 3) * (0.5 + (v - 46) / 14) * Z);
      const sy = PX(sv);
      for (let x = X0(5.4); x <= X0(66.6); x++) {
        const i = y * SIZE + x;
        if (!main[i]) continue;
        const sx = x + off;
        const c = sv >= 0 && sx >= 0 && sx < SIZE && sy > 0 ? main[sy * SIZE + sx] : 0;
        const band = (y + (f >> 2)) % 7;
        if (!c) { if (band === 0 && noise(x >> 1, y) > 0.55) main[i] = WATER.r[10]; continue; }
        const lum = (((c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255)) / 765);
        let l = 0.1 + lum * 0.78 - (v - 46) / 80;
        if (band === 0) l -= 0.26;
        main[i] = shade(WATER, l, x, y);
      }
    }
    line(5, 46.4, 67, 46.4, WATER.r[19]);
    [[10, 50], [55, 54], [24, 59], [47, 64], [62, 61], [14, 63]].forEach((q, k) => {
      const x = q[0] + 2.5 * Math.sin(ph * 2 + k);
      line(x - 2.6, q[1], x + 2.6, q[1], WATER.r[17]); line(x - 1, q[1], x + 1, q[1], WATER.r[21], 2);
    });
    [[20, 8], [53, 6]].forEach((q, k) => {
      const t = (f + k * 24) % 48;
      if (t < 12) spark(q[0], q[1], t < 3 || t > 8 ? 3 : 6, LEMON.r[18], W);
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
return white_mausoleum_hi;
},
function(){
const peony_botan_hi = (() => {
  // 牡丹の大輪　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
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
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const outer = M("6e1850 a82a6c df4a88 ff7faa ffa9c6 ffd3e2", "soft");
  const inner = M("501040 87205c bc366f ea5e92 ff92b6 ffc4d8", "soft");
  const core = M("3a0a30 6e1850 a82a6c df4a88", "food");
  const leafA = M("0e3226 1f6a3a 349a45 62c653 9ce46a", "soft");
  const gold = M("7a4a12 c07e1c f2ae2c ffd548 fff29a", "soft", 0.3);
  const wingA = M("2a1c4e 4a3180 7250b4 a382da d8c4ff", "soft");
  const wingB = M("17101c 2a1c4e 4a3180 7250b4 a382da", "soft");
  const cx = 33, cy = 31;

  function leaf(x, y, a, len) {
    const c = Math.cos(a), s = Math.sin(a), pt = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    part(() => {
      poly([pt(0, 0), pt(len * 0.22, -6), pt(len * 0.34, -4.4), pt(len * 0.53, -7.8), pt(len * 0.66, -4), pt(len * 0.82, -4), pt(len, 0),
        pt(len * 0.82, 4), pt(len * 0.66, 4), pt(len * 0.53, 7.8), pt(len * 0.34, 4.4), pt(len * 0.22, 6)],
        leafA, 1.4, 0.02);
      clip(() => {
        strand([pt(0, 0), pt(len * 0.5, 0.4), pt(len * 0.92, 0)], "#b0ee72", 1);
        for (const [u, v] of [[0.2, -5], [0.4, -6], [0.6, -3.5], [0.2, 5], [0.4, 6], [0.6, 3.5]]) {
          strand([pt(len * u, 0), pt(len * (u + 0.1), v * 0.5), pt(len * (u + 0.16), v)], "#1f6a3a", 1);
        }
      });
    });
  }
  function petal(a, len, wid, m, base, seed) {
    const c = Math.cos(a), s = Math.sin(a);
    const at = (u, v) => [cx + c * u - s * v, cy + (s * u + c * v) * 0.86];
    const pts = [at(0, 3)];
    for (let i = 0; i <= 12; i++) {
      const v = -1 + i / 6;
      pts.push(at(len * (1 - 0.24 * v * v) - (i % 2 ? 1.3 : 0) - (i === 6 ? 0.6 : 0), wid * v));
    }
    pts.push(at(0, -3));
    part(() => {
      poly(pts, (lx, ly) => {
        const d = Math.hypot(lx - cx, (ly - cy) / 0.86) / len;
        return (lx - cx) * -s + (ly - cy) * c > 0 && d > 0.92 ? outer : m;
      }, 1.5, (lx, ly) => cl((Math.hypot(lx - cx, (ly - cy) / 0.86) / len - 0.74) * 0.75, -0.24, 0.12) - 0.04 + ((seed & 1) ? -0.035 : 0.025));
      clip(() => {
        // 根元の影とふち取りの明るさ、花脈
        for (let k = -2; k <= 2; k++) {
          strand([at(len * 0.34, k * 1.1), at(len * 0.6, k * wid * 0.22), at(len * (0.76 + ((k + seed) & 1) * 0.07), k * wid * 0.32)], m.r[4], 1);
        }
        for (let i = 1; i < pts.length - 2; i++) line(pts[i][0] - c * 0.7, pts[i][1] - s * 0.6, pts[i + 1][0] - c * 0.7, pts[i + 1][1] - s * 0.6, m.r[11], 1);
      });
    }, "#6e1850");
  }
  function flower(o) {
    for (let i = 0; i < 7; i++) petal(i * TAU / 7 - 1.57, 23 + o, 12.5, outer, 0.35, i);
    for (let i = 0; i < 6; i++) petal(i * TAU / 6 - 1.1, 15.8 + o, 9.8, inner, 0.3, i);
    for (let i = 0; i < 5; i++) petal(i * TAU / 5 - 1.57, 9.4 + o * 0.8, 6.8, i % 2 ? inner : outer, 0.2, i);
    const open = o / 2;
    part(() => { ell(cx, cy, 5.8 + open, 4.8 + open * 0.6, core, -0.05); });
    for (let i = 0; i < 14; i++) {
      const a = i * TAU / 14 + 0.3, rr = (i % 2 ? 3.2 : 4.6) + open * 1.5;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.8;
      curve([cx, cy], [(cx + x) / 2, (cy + y) / 2 - 1], [x, y], 0.25, 0.25, "#c07e1c");
      part(() => { ell(x, y, 0.95, 0.95, gold, 0.15); });
    }
    part(() => { ell(cx, cy - 0.3, 1.9, 1.7, gold); });
    dot(cx - 0.6, cy - 1, "#fff29a", 2);
  }

  function scene(t, ph) {
    put(keep("leaves", () => {
      leaf(28, 46, 2.55, 24);
      leaf(40, 46, 0.6, 24);
      leaf(34, 46, 1.6, 17);
    }, 0));
    const open = 0.5 - 0.5 * Math.cos(ph);
    const k = Math.round(open * 6);
    put(keep("f" + k, () => flower(k / 3), 0));

    const near = Math.max(0, Math.sin(ph));
    const bx = 56 - near * 8, by = 10 + near * 6 + Math.sin(ph * 4) * 0.8;
    const w = t % 6 < 3 ? 1 : 0.55;
    part(() => {
      for (const s of [-1, 1]) {
        part(() => { ell(bx + s * 4 * w, by - 2, 4.3 * w, 3.8, wingA); });
        part(() => { ell(bx + s * 3 * w, by + 2.6, 2.9 * w, 2.7, wingB); });
        clip(() => {
          for (const [dx, dy] of [[6, -4.5], [6.8, -1.5], [3.5, 0]]) strand([[bx + s * 0.8, by - 1], [bx + s * dx * w, by + dy]], "#4a3180", 1);
          dot(bx + s * 5.2 * w, by - 3.2, "#eef4ff", 3);
          dot(bx + s * 6.4 * w, by - 1.4, "#d8c4ff", 2);
          dot(bx + s * 3.4 * w, by + 3, "#d8c4ff", 2);
        });
      }
      seg(bx, by - 3, bx, by + 4.2, 0.9, 0.7, M("17101c 2a1c4e 4a3180 7250b4", "fur"));
      ell(bx, by - 3.6, 1.2, 1.2, wingB);
    });
    for (const s of [-1, 1]) {
      curve([bx, by - 4], [bx + s * 0.6, by - 6], [bx + s * 2.2, by - 6.4], 0.22, 0.22, "#2a1c4e");
      dot(bx + s * 2.3, by - 6.4, "#4a3180", 2);
    }
  }

  return run(scene);
})();
return peony_botan_hi;
},
function(){
const katar_dagger_hi = (() => {
  // 握り刃ジャマダハル　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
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
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const steel = M("2f3350 5c6484 8893b6 bcc8e4 eef4ff ffffff", "metal", 0.35);
  const steel2 = M("252a44 3b3f5c 5c6484 8893b6 bcc8e4 eef4ff", "metal", 0.25);
  const gold = M("5a320c 7a4a12 c07e1c f2ae2c ffd548 fff29a", "metal", 0.35);
  const silk = M("4a0a16 6e0f1e a3162a d02432 ec3d3c ff7a62", "cloth");
  const gem = M("3a0610 6e0f1e a3162a d02432 ec3d3c ff9a88", "soft", 0.6);

  function dagger() {
    // 腕に沿う二本の支え棒
    for (const x of [23, 43]) {
      part(() => {
        box(x, 35, 3, 26, steel, 0.6, 1.2);
        line(x + 1, 36, x + 1, 58, x < 34 ? "#ffffff" : "#bcc8e4", 1);
        for (let y = 40; y < 60; y += 6) {
          box(x, y, 3, 2, gold, 0.4, 0.6);
          dot(x + 1, y + 0.6, "#fff29a", 2);
        }
      });
      part(() => { ell(x + 1, 60, 2.7, 2.7, gold); ell(x + 1, 60, 1, 1, gem); dot(x + 0.5, 59.4, "#ffffff", 1); });
    }
    // 握り（組紐巻き）
    for (const y of [46, 54]) {
      part(() => {
        box(26, y, 17, 4, silk, 1.2, 1.8);
        for (let x = 27.5; x < 41; x += 2.6) {
          line(x, y, x + 1.7, y + 3, "#6e0f1e", 1);
          line(x + 1.7, y, x, y + 3, "#a3162a", 1);
          dot(x + 0.9, y + 1.3, "#ff7a62", 1);
        }
        box(25.6, y - 0.4, 2.2, 4.8, gold, 0.6, 0.8);
        box(41.2, y - 0.4, 2.2, 4.8, gold, 0.6, 0.8);
      });
    }
    // 幅広の三角刃
    part(() => {
      poly([[34, 2.6], [37, 8], [40, 14], [43, 22], [46.4, 33], [21.6, 33], [25, 22], [28, 14], [31, 8]], steel, 1.8, 0.02);
      poly([[34, 6], [36.6, 14], [40.6, 30], [34, 27.6], [27.4, 30], [31.4, 14]], (lx) => lx < 34 ? steel : steel2, 0.8, -0.06);
      line(34, 4, 34, 28, "#ffffff", 2);
      line(35, 8, 35, 27, "#5c6484", 1);
      // 鍛え肌の波紋
      for (const s of [-1, 1]) {
        const p = [];
        for (let y = 10; y <= 31; y += 1) p.push([34 + s * ((y - 4) * 0.36 - 0.4 + Math.sin(y * 1.7) * 0.45), y]);
        strand(p, s < 0 ? "#eef4ff" : "#8893b6", 1);
      }
      // 金象嵌の唐草
      curve([34, 29], [26.5, 25], [31, 16.5], 0.55, 0.4, gold);
      curve([34, 29], [41.5, 25], [37, 16.5], 0.55, 0.4, gold);
      curve([31, 16.5], [33.4, 16], [32, 19.6], 0.4, 0.25, gold);
      curve([37, 16.5], [34.6, 16], [36, 19.6], 0.4, 0.25, gold);
      curve([30.4, 26], [26, 27], [27, 29.5], 0.35, 0.25, gold);
      curve([37.6, 26], [42, 27], [41, 29.5], 0.35, 0.25, gold);
      part(() => { ell(34, 22, 2.2, 3.2, gold); ell(34, 22, 1, 1.8, gem); });
      dot(33.5, 21, "#ffffff", 1);
    });
    // 鍔
    part(() => {
      poly([[20.6, 31.6], [47.4, 31.6], [46.2, 39], [21.8, 39]], gold, 1.6, 0.02);
      line(22, 33.2, 46, 33.2, "#fff29a", 1);
      line(22.6, 37.6, 45.4, 37.6, "#7a4a12", 1);
      for (const x of [26, 30, 38, 42]) {
        ell(x, 35.4, 1.3, 1.5, gold, 0.2);
        dot(x, 35.4, "#7a4a12", 2);
      }
      part(() => { ell(34, 35.4, 3.3, 3.3, gold); ell(34, 35.4, 2.2, 2.2, gem); });
      dot(33.2, 34.4, "#ffffff", 2);
    });
  }

  function scene(t) {
    const thrust = t < 8 ? t / 8 : t < 16 ? 1 : t < 26 ? 1 - (t - 16) / 10 : t < 30 ? -0.4 : t < 40 ? -0.4 + (t - 30) * 0.04 : 0;
    const d = thrust * 2;
    put(keep("dagger", () => {
      const up = keep("up", dagger, 0);
      put(up, 0, 0, Math.PI / 4, 34, 34);
    }), d, -d);
    const tx = 34 + 22 + d, ty = 34 - 22 - d;
    if (t >= 7 && t < 17) spark(tx - 1, ty + 2, t < 9 || t > 14 ? 3 : 6, "#ffd548");
    if (t >= 6 && t < 12) {
      line(tx - 19, ty + 1, tx - 12, ty + 8, "#b4ecff", 2);
      line(tx - 8, ty + 16, tx - 2, ty + 22, "#b4ecff", 2);
      line(tx - 15, ty, tx - 12, ty + 3, "#ffffff", 1);
    }
    if (t >= 30 && t < 36) spark(30 + d, 30 - d, 2, "#fff29a");
    if (t >= 38 && t < 46) {
      const u = (t - 38) / 8;
      spark(31 + u * 17 + d, 37 - u * 17 - d, 2.4, "#b4ecff");
    }
  }

  return run(scene);
})();
return katar_dagger_hi;
},
function(){
const tomi_winnower_hi = (() => {
  // 唐箕　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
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
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const wood = M("3f1f1c 6b3422 95512c bd7a3e dea562 f6c88a", "wood");
  const woodV = M("3f1f1c 6b3422 95512c bd7a3e dea562 f6c88a", "woodv");
  const dark = M("241012 3f1f1c 6b3422 95512c bd7a3e", "wood");
  const iron = M("2f3350 3b3f5c 5c6484 8893b6 bcc8e4", "metal", 0.3);
  const knob = M("3a0610 6e0f1e a3162a d02432 ec3d3c ff9a88", "soft", 0.5);
  const rice = M("c07e1c e8b84a ffe27a fff29a fffaf0", "food");
  const tray = M("7a4a12 c07e1c f2ae2c ffd548 fff29a", "weave");

  function nail(x, y) { dot(x, y, "#3b3f5c", 2); dot(x - 0.3, y - 0.3, "#bcc8e4", 1); }

  function frame() {
    part(() => {
      for (const x of [13, 29, 44]) box(x, 43, 4, 18, woodV, 0.5, 1.2, -0.04);
      box(15, 55, 31, 3.4, dark, 0.4, 1, 0.04);
      for (const x of [15, 31, 46]) nail(x, 56.4);
    });
    // 胴の箱
    part(() => {
      box(20, 26, 30, 22, woodV, 0.6, 1.4);
      for (let x = 26; x < 50; x += 6) { line(x, 27, x, 46, "#6b3422", 1); line(x + 0.5, 27, x + 0.5, 46, "#dea562", 1); }
      box(20, 25.6, 30, 3, wood, 0.4, 1, 0.1);
      box(20, 45, 30, 3, dark, 0.4, 1);
      for (let x = 23; x < 50; x += 6) { nail(x, 26.8); nail(x, 46); }
      box(45.6, 29.6, 4.4, 14, "#2a1210", 0.8);
      line(45.2, 30, 45.2, 43, "#dea562", 1);
      line(46, 34, 49, 34, "#6b3422", 1);
      line(46, 39, 49, 39, "#6b3422", 1);
    });
    // 漏斗
    part(() => {
      poly([[18.6, 6], [49.4, 6], [42.4, 25.6], [30, 25.6]], (lx, ly) => lx < 27 + (ly - 6) * 0.3 ? M_A : lx > 43 - (ly - 6) * 0.3 ? M_C : M_B, 1, 0.02);
      for (const [a, b] of [[24, 31], [31, 34], [38, 37.6], [45, 41]]) line(a, 10, b, 25, "#6b3422", 1);
      box(18, 4.6, 32.4, 4, wood, 0.8, 1.2, 0.08);
      box(21, 8.4, 27, 2.6, "#3f1f1c", 0.6);
      for (let i = 0; i < 34; i++) {
        const x = 22.4 + i * 0.73, y = 8.4 + (i * 7 % 5) * 0.42;
        ell(x, y, 0.85, 0.6, rice, i % 3 * 0.06);
      }
      nail(20, 6); nail(48, 6); nail(34, 6);
    });
    // 風胴
    part(() => {
      ell(20, 36, 15.2, 15.2, wood);
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16;
        line(20 + Math.cos(a) * 12.4, 36 + Math.sin(a) * 12.4, 20 + Math.cos(a) * 14.8, 36 + Math.sin(a) * 14.8, "#6b3422", 1);
      }
      part(() => { ell(20, 36, 12, 12, dark, 0.06); });
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.39;
        seg(20, 36, 20 + Math.cos(a) * 11, 36 + Math.sin(a) * 11, 0.7, 0.7, wood, -0.04);
      }
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16 + 0.2;
        nail(20 + Math.cos(a) * 13.6, 36 + Math.sin(a) * 13.6);
      }
      part(() => { ell(20, 36, 4.2, 4.2, iron); });
    });
  }
  const M_A = M("6b3422 95512c bd7a3e dea562 f6c88a ffe0b0", "woodv");
  const M_B = woodV;
  const M_C = M("3f1f1c 6b3422 95512c bd7a3e dea562", "woodv");

  function scene(t, ph) {
    put(keep("frame", frame, 0));
    const a = ph * 2 - 1.2;
    const hx = 20 + Math.cos(a) * 8, hy = 36 + Math.sin(a) * 8;
    part(() => {
      seg(20, 36, hx, hy, 1.5, 1.3, iron);
      part(() => { ell(hx, hy, 2.9, 2.9, knob); });
      dot(hx - 0.9, hy - 1, "#ffc0b0", 2);
    });
    part(() => { ell(20, 36, 1.6, 1.6, iron, 0.12); });
    // 落とし口と受け
    put(keep("spout", () => {
      part(() => { poly([[32, 47], [40, 47], [39, 52], [34, 53.4]], wood, 0.8); line(33, 49, 39, 49, "#3f1f1c", 1); });
      part(() => {
        ell(37, 60.4, 8.6, 3.2, tray);
        ell(37, 59, 6.4, 2.6, rice, 0.04);
        for (let i = 0; i < 22; i++) ell(32 + (i * 37 % 100) / 10, 57.6 + (i * 53 % 30) / 12, 0.7, 0.45, rice, (i % 3) * 0.08);
      });
    }, 0));
    for (let i = 0; i < 9; i++) {
      const u = ((t + i * 4 / 3) % 8) / 8;
      const x = 35.6 + (i % 3) - 0.6 + u * 1.4, y = 52.8 + u * 4.6;
      line(x, y, x + 0.2, y + 0.9, "#fffaf0", 2);
      dot(x + 0.3, y + 1.4, "#ffd548", 1);
    }
    // 横へ吹き飛ぶ籾殻
    for (let i = 0; i < 22; i++) {
      const u = ((t * 2 + i * 48 / 22 * 7) % 48) / 48;
      const x = 51 + u * 11.6, y = 31 + (i * 5) % 11 + Math.sin(u * 6 + i) * 2 - u * 8 + u * u * 14;
      const d = (i + Math.floor(t / 3)) % 2 ? 1 : -1;
      const c = ["#dea562", "#ffd548", "#c07e1c", "#fff29a"][i % 4];
      line(x, y, x + 0.9, y + 0.45 * d, c, 2);
      dot(x + 0.5, y + 0.8, "#95512c", 1);
    }
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24;
      line(51 + u * 7, 33 + k * 4 - u * 2, 54 + u * 8, 32.6 + k * 4 - u * 2.4, "#e2ecfa", 1);
    }
  }

  return run(scene);
})();
return tomi_winnower_hi;
},
function(){
const seat_selection_map_hi = (() => {
  // 座席を選ぶ　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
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
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const panel = M("8893b6 bcc8e4 dbe4f6 eef4ff ffffff", "soft");
  const stage = M("2a1c4e 4a3180 7250b4 a382da d8c4ff", "soft", 0.3);
  const blue = M("18285e 2447a0 2f78d4 55b4f0 b4ecff", "cloth", 0.2);
  const gray = M("2f3350 3b3f5c 5c6484 8893b6 bcc8e4", "cloth");
  const green = M("0e3226 1f6a3a 349a45 62c653 b0ee72", "cloth", 0.3);
  const skin = M("8a4a3c b86a55 e0987a f6c09a ffdcb8 fff0da", "soft");
  const cuff = M("18285e 2447a0 2f78d4 55b4f0", "cloth");

  const pos = (c, r) => [10 + c * 8 + (c > 2 ? 3 : 0), 18 + r * 9 + (c === 0 || c === 5 ? -2 : 0)];
  function seat(x, y, m) {
    part(() => {
      box(x + 0.6, y - 0.2, 4.8, 4.8, m, 1.6, 1.3, 0.04);
      box(x - 0.1, y + 2.6, 1.6, 3.6, m, 0.7, 0.8, -0.08);
      box(x + 4.5, y + 2.6, 1.6, 3.6, m, 0.7, 0.8, -0.14);
      box(x + 0.8, y + 4, 4.4, 2.6, m, 0.8, 1, 0.1);
      line(x + 1.4, y + 0.3, x + 3.6, y + 0.3, m.r[13], 1);
      line(x + 1.2, y + 3.4, x + 4.4, y + 3.4, m.r[2], 1);
    }, "#3b3f5c");
  }
  function board(sel) {
    part(() => {
      box(8, 5, 52, 56, panel, 3, 1.6, 0.04);
      box(10, 56.4, 48, 2.8, "#bcc8e4", 1);
      for (let x = 14; x < 55; x += 4) dot(x, 57.6, "#8893b6", 2);
    });
    part(() => {
      const top = [], bot = [];
      for (let x = 12.6; x <= 55.4; x += 1.4) {
        const k = (x - 34) / 21.4, y = 8.6 + k * k * 6;
        top.push([x, y]); bot.unshift([x, y + 3.6]);
      }
      poly(top.concat(bot), stage, 1.2, 0.05);
      for (let x = 17; x <= 52; x += 5) {
        const k = (x - 34) / 21.4;
        dot(x, 10.4 + k * k * 6, "#ffffff", 2);
      }
    });
    strand(bez([15, 18.4], [34, 12.4], [53, 18.4]), "#bcc8e4", 1);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        const [x, y] = pos(c, r);
        const taken = (c * 7 + r * 5) % 11 === 0 || (c === 4 && r === 3);
        seat(x, y, taken && !(c === sel[0] && r === sel[1]) ? gray : blue);
      }
    }
  }

  function scene(t) {
    const sel = t < 24 ? [3, 1] : [1, 2];
    const u = t % 24;
    put(keep("b" + sel[0], () => board(sel), 0));
    const [sx, sy] = pos(sel[0], sel[1]);
    if (u >= 9) {
      const hop = u < 17 ? Math.sin((u - 9) / 8 * Math.PI) * 4 : 0;
      part(() => {
        box(sx - 0.6, sy - hop - 1.8, 8, 9.4, green, 2.4, 2, 0.06);
        box(sx + 0.4, sy - hop + 4.8, 6, 2.6, green, 1, 1, -0.08);
        const y = sy - hop + 1.8;
        line(sx + 0.8, y + 0.2, sx + 2.8, y + 2.2, "#0e3226", 4);
        line(sx + 2.8, y + 2.2, sx + 6, y - 1.6, "#0e3226", 4);
        line(sx + 0.8, y - 0.1, sx + 2.8, y + 1.9, "#ffffff", 3);
        line(sx + 2.8, y + 1.9, sx + 6, y - 1.9, "#ffffff", 3);
      });
      if (u < 15) for (const [dx, dy] of [[-2, -4], [9, -3], [-3, 5], [4, -6]]) spark(sx + dx, sy + dy, 1.4, "#ffd548", "#fff29a");
    }
    if (u >= 6 && u < 11) {
      const r = 3 + (u - 6) * 1.2;
      for (let i = 0; i < 20; i++) {
        const a = i * TAU / 20;
        dot(sx + 3 + Math.cos(a) * r, sy + 3 + Math.sin(a) * r * 0.8, i % 2 ? "#2f78d4" : "#55b4f0", 2);
      }
    }
    const press = u < 6 ? (6 - u) / 2 : u < 14 ? 0 : Math.min(3, u - 13);
    const fx = sx + 4 + press, fy = sy + 5 + press;
    part(() => {
      // 人差し指を伸ばした手
      part(() => {
        seg(fx + 8, fy + 11, fx + 11, fy + 15, 4, 4.4, skin, -0.04);
        box(fx + 7, fy + 13, 8, 4, cuff, 1.4, 1.2);
      });
      ell(fx + 6, fy + 9, 5.6, 5.2, skin);
      seg(fx + 0.6, fy + 0.6, fx + 4, fy + 7.4, 1.9, 2.6, skin, 0.04);
      for (const [x, y, a, b] of [[6, 5, 7.4, 8], [9, 7, 9.6, 9.6]]) part(() => { seg(fx + x, fy + y, fx + a, fy + b, 1.7, 1.8, skin); });
      part(() => { curve([fx + 5, fy + 12], [fx + 1, fy + 10.6], [fx - 0.2, fy + 6.6], 2, 1.5, skin); });
      line(fx + 2.2, fy + 4.6, fx + 3.8, fy + 4, "#b86a55", 1);
      line(fx + 0.2, fy - 0.2, fx + 1, fy + 1.6, "#fff0da", 3);
    });
  }

  return run(scene);
})();
return seat_selection_map_hi;
},
function(){
const jijimi_hi = (() => {
  // 海鮮チヂミ　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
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
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const plate = M("3b3f5c 5c6484 8893b6 bcc8e4 dfe8fa ffffff", "soft", 0.4);
  const top = M("95430f c8661a e8901f f7ad2c ffc940 ffdf66 fff0a0", "food");
  const crust = M("5a1c10 7a2a14 b4491a e8741f ff9c32", "food");
  const sear = M("7a2a14 a84414 cc661a e8861f", "food");
  const chive = M("0e3226 1f6a3a 349a45 62c653 b0ee72", "soft");
  const chili = M("4a0a16 8a1222 c42030 ec3d3c ff7a62", "soft", 0.4);
  const shrimpM = M("8a2418 c4422c ee6a48 ff9874 ffc4a4 ffe6d0", "soft", 0.35);
  const cx = 33, cy = 41, A0 = -1.3, A1 = -0.3;

  function cake(inSlice) {
    const inA = (x, y) => { const a = Math.atan2((y - cy) / 17, (x - cx) / 24); return (a > A0 && a < A1) === inSlice; };
    const rad = (x, y) => Math.hypot((x - cx) / 24, (y - cy) / 16.5);
    const onTop = (x, y) => {
      const a = Math.atan2((y - cy) / 17, (x - cx) / 24);
      return rad(x, y) <= 1 + 0.03 * Math.sin(a * 11) + 0.018 * Math.sin(a * 29) && inA(x, y);
    };
    part(() => {
      area(cx - 27, cy - 20, cx + 27, cy + 22, (lx, ly, x, y) => {
        if (onTop(lx, ly)) {
          const r = rad(lx, ly);
          const n = vn(x * 0.11 + 9, y * 0.14) - 0.5;
          if (r > 0.86 + n * 0.12) return shade(crust, (lx - cx) / 34, (ly - cy) / 24, 0.8, x, y, (r - 0.86) * -0.6 + 0.06);
          const g = -((lx - cx) / 24 + (ly - cy) / 16) * 0.09;
          if (n > 0.2) return shade(sear, 0, 0, 1, x, y, (0.3 - n) * 0.5 + g);
          return shade(top, 0, 0, 1, x, y, g - n * 0.25 + 0.02);
        }
        for (let k = 1; k <= 6; k++) {
          if (onTop(lx, ly - k * 0.5)) {
            const cut = !inA(lx, ly);
            if (k > 4) return shade(crust, 0, 0.5, 0.8, x, y, -0.18);
            return cut ? shade(top, 0, 0, 1, x, y, -0.12) : shade(crust, (lx - cx) / 30, 0.2, 0.9, x, y, -0.05);
          }
        }
        return 0;
      });
      clip(() => {
        if (!inSlice) for (const a of [A1, 0.55, 1.5, 2.45, 3.45, A0]) {
          const ex = cx + Math.cos(a) * 22.5, ey = cy + Math.sin(a) * 15.5;
          line(cx, cy, ex, ey, "#b4491a", 2);
          line(cx - 0.5, cy - 0.5, ex - 0.5, ey - 0.5, "#ffdf66", 1);
        }
      });
      const bit = (x, y, x2, y2, r) => {
        if (!inA((x + x2) / 2, (y + y2) / 2)) return;
        part(() => {
          curve([x, y], [(x + x2) / 2 + 1, (y + y2) / 2 - 1], [x2, y2], r, r * 0.85, chive);
          line(x, y - 0.3, (x + x2) / 2 + 0.4, (y + y2) / 2 - 0.8, "#b0ee72", 1);
        }, "#1f6a3a");
      };
      bit(14, 37, 23, 33, 1.15); bit(17, 47, 25, 51, 1.1); bit(36, 49, 45, 46, 1.15);
      bit(27, 28, 31, 36, 1.1); bit(45, 40, 52, 44, 1.1); bit(38, 28, 45, 31, 1.15);
      bit(41, 34, 47, 29, 0.9); bit(22, 44, 30, 43, 0.9); bit(28, 52, 35, 55, 0.8); bit(12, 43, 17, 40, 0.8);
      for (const [x, y] of [[19, 41], [34, 53], [47, 37], [39, 33], [28, 48]]) {
        if (!inA(x, y)) continue;
        part(() => { ell(x, y, 2.6, 2, chili); ell(x + 0.2, y, 1.1, 0.8, "#ffb47a"); }, "#7a2a14");
        dot(x, y, "#fff0da", 1); dot(x - 1.4, y - 0.8, "#ffc0b0", 2);
      }
      for (const [x, y, f] of [[24, 39, 1], [37, 44, -1], [42, 32, 1]]) {
        if (!inA(x, y)) continue;
        part(() => {
          curve([x - 4.4 * f, y + 2], [x - f, y - 6], [x + 4 * f, y], 2.5, 1.6, shrimpM);
          for (let k = 1; k < 5; k++) {
            const s = k / 5.4, q = 1 - s;
            const px = q * q * (x - 4.4 * f) + 2 * q * s * (x - f) + s * s * (x + 4 * f);
            const py = q * q * (y + 2) + 2 * q * s * (y - 6) + s * s * y;
            line(px - f * 0.4, py - 1.8, px + f * 0.5, py + 1.6, "#c4422c", 1);
            line(px - f * 0.4 + 0.5, py - 1.8, px + f * 0.5 + 0.5, py + 1.6, "#ffe6d0", 1);
          }
          poly([[x + 3.6 * f, y - 0.6], [x + 6.6 * f, y + 1.4], [x + 5.6 * f, y + 2.2], [x + 5 * f, y + 4], [x + 3.4 * f, y + 1]], chili, 0.8);
          dot(x - 3.8 * f, y + 1, "#251728", 2);
        }, "#8a2418");
      }
    });
  }

  function scene(t, ph) {
    const lift = (0.5 - 0.5 * Math.cos(ph + 2)) * 13;
    put(keep("plate", () => {
      part(() => {
        ell(cx, cy + 4, 28.4, 19.2, plate);
        ell(cx, cy + 3, 25.4, 17.2, plate, -0.1);
        ell(cx, cy + 3.8, 24.4, 16.2, plate, 0.06);
        for (let i = 0; i < 40; i++) {
          const a = i * TAU / 40;
          dot(cx + Math.cos(a) * 27, cy + 3.6 + Math.sin(a) * 18.1, i % 2 ? "#2f78d4" : "#55b4f0", 2);
        }
      });
      put(keep("rest", () => cake(false), 0));
    }, 0));
    put(keep("slice", () => cake(true), 0), 0, -lift);
    if (lift > 5) {
      for (let k = 0; k < 3; k++) {
        const x = 46 + k * 4.4, y = 20 - lift + (t + k * 3) % 8 + k * 2;
        strand([[x, y + 2], [x + 1, y + 1], [x, y - 0.4], [x + 0.8, y - 1.8]], k === 1 ? "#eef4ff" : "#bcc8e4", 2);
      }
    }
    if (t % 24 < 8) spark(15, 34, t % 24 < 4 ? 1.4 : 2.4, "#fff29a");
  }

  return run(scene);
})();
return jijimi_hi;
}
]);
