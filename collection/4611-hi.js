window.pixelBatch("4611-hi",[
function(){
const pina_colada_hi = (() => {
  // ピニャコラーダ　12fps・48コマ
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

  const CHROME = mat(STEEL.r, null, 0.9), DRINK = mat(ramp("8a5412 cf8d1e ffc46a ffe470 fff0a0 fffbe0")), FOAM = tx(CREAM, "stone");
  const PINE = tx(LEMON, "peel"), RIND = tx(GOLD, "stone"), LEAF = tx(GREEN, "leaf"), CHERRY = mat(RED.r, TX.peel, 1);
  const PROFILE = [[20, 14], [25, 13], [30, 9.5], [34, 9], [39, 12], [44, 11], [49, 5]];
  function half(y) {
    for (let i = 0; i < PROFILE.length - 1; i++) {
      if (y <= PROFILE[i + 1][0]) {
        const t = Math.max(0, (y - PROFILE[i][0]) / (PROFILE[i + 1][0] - PROFILE[i][0]));
        return PROFILE[i][1] + (PROFILE[i + 1][1] - PROFILE[i][1]) * (1 - Math.cos(t * Math.PI)) / 2;
      }
    }
    return 5;
  }
  function stem() {
    part(() => ell(31, 60, 14, 3.8, CHROME));
    arc(31, 59.6, 10, 2, 0.4, 2.7, STEEL.r[8]); arc(31, 59.4, 9, 1.8, 3.6, 5.8, W);
    part(() => box(29, 50, 5, 10, CHROME, 0.6, { b: 0.62, g: 0.8 }));
    line(30, 51, 30, 59, W, 2);
    part(() => ell(31, 51, 4.2, 2.6, CHROME));
    part(() => cap(33, 30, 36, 5, 1.8, 1.8, tx(RED, "peel", 0.6)));
    for (let y = 8; y < 19; y += 3.4) line(35 - (y - 8) / 8, y, 37 - (y - 8) / 8, y - 1.4, W, 2);
    ell(36, 5, 1.6, 0.8, RED.r[3]);
  }
  function scene(f, ph) {
    still("stem", stem);
    part(() => area(16, 19.5, 46, 49.4, (u, v, x, y) => {
      const h = half(v);
      if (v < 20 || v > 49.4 || Math.abs(u - 31) > h) return 0;
      const n = (u - 31) / h;
      if (v < 23) return n > 0.8 || n < -0.9 ? STEEL.r[15] : STEEL.r[19];
      const wave = 27 + Math.sin(u * 0.8 + ph * 2) + Math.sin(u * 1.9 - ph * 2) * 0.35;
      let l = 0.66 - n * 0.34 - Math.pow(Math.abs(n), 6) * 0.25 + Math.sin(u * 0.5 + v * 0.45) * 0.05;
      if (v < wave) return shade(FOAM, 0.8 - n * 0.2 - (wave - v < 0.6 ? 0.16 : 0), x, y);
      if (v < wave + 0.7) l += 0.22;
      return shade(DRINK, l, x, y);
    }));
    for (let y = 23; y < 46; y += 0.45) {
      const h = half(y);
      if (y % 17 < 13) { glint(31 - h + 2, y, W, 2); if (y % 17 > 3 && y % 17 < 9) glint(31 - h + 3.4, y, CREAM.r[19], 1); }
      if (y > 36) glint(31 + h - 1.8, y, LEMON.r[19], 1);
    }
    [[36, 42, 0], [27, 45, 13], [33, 36, 25], [39, 38, 37], [30, 40, 6], [35, 46, 30]].forEach(b => {
      const t = (f + b[2]) % 48;
      const x = b[0] + Math.sin(t * 0.4), y = b[1] - t / 4;
      if (y > half(30) + 20) { arc(x, y, 0.8, 0.8, 0, TAU, CREAM.r[20]); glint(x - 0.4, y - 0.4, W, 1); }
    });
    part(() => ell(31, 20, 14.6, 2.6, mat(STEEL.r, null, 0.4), 0.16), true);
    ell(31, 20, 12.2, 1.5, FOAM, 0.08);
    for (let x = 21; x < 42; x += 2.6) ell(x, 20 + Math.sin(x * 2.1) * 0.4, 1.3, 0.8, FOAM, 0.16);
    part(() => poly([[7, 9], [25, 19], [15, 30]], RIND, { b: 0.54, g: 0.45 }));
    part(() => poly([[9, 11], [24, 18.8], [15, 27]], PINE, { b: 0.68, g: 0.35 }), true);
    for (let k = 0; k < 7; k++) line(10, 12 + k * 2.2, 22, 18.4 + k * 0.4, LEMON.r[10]);
    [[13, 16], [16, 20], [19, 19], [14, 22], [12, 13], [17, 16], [15, 25]].forEach(q => { ell(q[0], q[1], 0.7, 0.9, GOLD.r[9]); glint(q[0] - 0.5, q[1] - 0.7, LEMON.r[21], 1); });
    for (let k = 0; k < 8; k++) line(7 + k * 0.95, 10.5 + k * 2.4, 8.4 + k * 0.95, 9.6 + k * 2.4, GOLD.r[5], 2);
    part(() => {
      cap(8, 9, 6, 3.6, 1.6, 0.5, LEAF); cap(8, 9, 12.6, 3.8, 1.6, 0.5, LEAF); cap(8, 9, 3.6, 10.4, 1.4, 0.5, LEAF); cap(8, 9, 9, 3, 1.4, 0.4, LEAF);
    });
    part(() => ell(25, 17, 4.1, 4, CHERRY));
    dot(23.4, 15.4, 0.9, W); dot(26.8, 19, 0.5, PINK.r[14]);
    path([[25.6, 13.6], [27.4, 10], [29, 8.4], [31.4, 8]], GREEN.r[8], 3); path([[25.6, 13.6], [27.4, 10], [29, 8.4]], GREEN.r[16]);
    part(() => cap(42, 22, 51, 17, 0.8, 0.8, WOOD));
    const cx = 51, cy = 16;
    const hues = [PINK, GOLD, TEAL];
    part(() => area(38, 6, 64, 20, (u, v, x, y) => {
      const nx = (u - cx) / 13, ny = (v - cy) / 10;
      if (ny > 0 && v > cy + 1 + Math.abs(Math.sin((u - cx) * 0.75 + ph * 3))) return 0;
      if (nx * nx + ny * ny > 1) return 0;
      const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.05, 1 - ny * ny)))));
      const s = (lon + ph * 2) / (Math.PI / 4), k = Math.floor(s), fr = s - k;
      let l = 0.62 - nx * 0.3 - ny * 0.45;
      if (fr < 0.09) l += 0.25; else if (fr > 0.88) l -= 0.2;
      if (v > cy - 0.2) l -= 0.1;
      return shade(hues[((k % 3) + 3) % 3], l, x, y);
    }));
    part(() => ell(cx, 5.8, 1.6, 1.6, RED, 0.1));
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
return pina_colada_hi;
},
function(){
const pedestrian_overpass_hi = (() => {
  // 歩道橋　12fps・48コマ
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

  const AQUA = tx(TEAL, "metal", 0.3), ROAD = mat(DARK.r, TX.stone), CONC = tx(STEEL, "stone", 0);
  function car(x, y, dir, m) {
    if (x < 8 || x > 59) return;
    part(() => {
      box(x - 4, y - 4, 9, 5.4, m, 2.4, { b: 0.66, g: 0.4 });
      box(x - 7, y, 15, 6, m, 2.4, { b: 0.58, g: 0.5 });
    });
    box(x - 2.8, y - 2.8, 3.2, 2.8, mat(BLUE.r), 0.8, { b: 0.78, g: 0.6 });
    box(x + 1.2, y - 2.8, 2.8, 2.8, mat(BLUE.r), 0.8, { b: 0.6, g: 0.6 });
    line(x - 6, y + 1, x + 6, y + 1, m.r[18]);
    line(x, y + 1.6, x, y + 4.6, m.r[5]);
    [-4, 4].forEach(d => { part(() => ell(x + d, y + 6, 2.3, 2.3, DARK)); dot(x + d, y + 6, 0.95, STEEL.r[17]); });
    ell(x + dir * 7, y + 2, 0.9, 1.3, LEMON.r[20]); ell(x - dir * 7, y + 2, 0.8, 1.3, RED.r[13]);
  }
  function base() {
    part(() => box(4, 52, 60, 11, ROAD, 2.5, { b: 0.28, g: 0.2 }));
    line(5, 53, 62, 53, DARK.r[15], 2); line(5, 62, 62, 62, DARK.r[3]);
    part(() => { box(21, 30, 5, 29, AQUA, 0.3, { b: 0.42, g: 0.3 }); box(42, 30, 5, 29, AQUA, 0.3, { b: 0.42, g: 0.3 }); });
    [22, 43].forEach(x => { line(x, 31, x, 58, TEAL.r[16], 2); for (let y = 36; y < 58; y += 7) line(x - 1, y, x + 3.4, y, TEAL.r[4]); });
    part(() => { box(19, 58, 9, 4, CONC, 0.6); box(40, 58, 9, 4, CONC, 0.6); });
    [-1, 1].forEach(s => {
      const X = x => s < 0 ? x : 67 - x;
      part(() => poly([[X(17), 24], [X(17), 32], [X(9), 60], [X(3), 60], [X(3), 54]], AQUA, { b: s < 0 ? 0.46 : 0.36, g: 0.25 }));
      for (let k = 0; k < 9; k++) {
        const x = 15.4 - k * 1.4, y = 28.6 + k * 3.45;
        line(X(x - 2.2), y, X(x + 1), y, TEAL.r[19], 2);
        line(X(x - 2.2), y + 1.1, X(x + 1), y + 1.1, TEAL.r[4], 2);
      }
      line(X(4), 45, X(16), 14, TEAL.r[17], 3); line(X(4), 46, X(16), 15, TEAL.r[7], 2);
      for (let k = 0; k <= 6; k++) {
        const x = 4 + k * 2, y = 45 - k * 5.17;
        line(X(x), y, X(x), y + 9.6, k % 2 ? TEAL.r[11] : TEAL.r[15], 2);
      }
    });
  }
  function deck() {
    part(() => box(15, 24, 38, 8, AQUA, 0.6, { b: 0.55, g: 0.35 }));
    line(15.6, 24.4, 51.6, 24.4, TEAL.r[20], 2); line(16, 27, 51, 27, TEAL.r[17]); line(16, 27.8, 51, 27.8, TEAL.r[5]);
    for (let x = 17; x < 52; x += 4) { dot(x, 30, 0.6, TEAL.r[4]); dot(x - 0.25, 29.7, 0.35, TEAL.r[20]); dot(x, 25.6, 0.4, TEAL.r[6]); }
    part(() => {
      box(15, 14, 38, 3, AQUA, 0.6, { b: 0.72, g: 0.3 });
      for (let x = 17; x <= 51; x += 3.4) box(x, 16.4, 1.6, 7.8, AQUA, 0.2, { b: 0.6, g: 0.4, e: 1 });
    });
    part(() => box(28, 18, 12, 6, tx(BLUE, "peel", 0.5), 1.2));
    box(28.3, 18.3, 10.4, 4.4, mat(BLUE.r), 0.8, { b: 0.45, g: 0.2, e: 1 });
    line(30, 21, 37, 21, W, 3); line(37.4, 21, 35.4, 19.4, W, 2); line(37.4, 21, 35.4, 22.6, W, 2);
  }
  function scene(f, ph) {
    still("base", base);
    for (let x = 7; x < 61; x += 0.5) if ((x + f) % 12 < 6) glint(x, 57, WHITE.r[17], 2);
    const a = 70 - ((f * 2) % 96), b = -4 + ((f * 2 + 40) % 96);
    [[a, 46, -1, tx(RED, "peel", 0.7), RED.r[13], ORANGE.r[18]], [b, 51, 1, tx(GOLD, "peel", 0.7), GOLD.r[14], LEMON.r[21]]].forEach(q => {
      car(q[0], q[1], q[2], q[3]);
      for (let k = 0; k < 22; k += 0.5) {
        const x = q[0] - q[2] * (9 + k);
        if (x > 4 && x < 63) {
          if (k < 15) { glint(x, q[1] + 2, k < 6 ? q[5] : q[4], k < 9 ? 2 : 1); if (k < 8) glint(x, q[1] + 1, W, 1); }
          if ((k | 0) % 2 === 0) glint(x, q[1] + 4, q[4], 1);
        }
      }
    });
    still("deck", deck);
    [15, 52].forEach(x => {
      part(() => box(x, 8, 2, 7, STEEL, 0.3));
      part(() => ell(x + 0.5, 7, 2.7, 2.7, mat(LEMON.r), 0.14));
      dot(x - 0.2, 6.2, 0.7, W);
      line(x - 1.4, 4.4, x + 2.4, 4.4, STEEL.r[6], 3);
      if (f % 24 < 12) { spark(x - 4, 7, 2, LEMON.r[17], LEMON.r[21]); spark(x + 5, 7, 2, LEMON.r[17], LEMON.r[21]); spark(x + 0.5, 2, 2, LEMON.r[17], LEMON.r[21]); }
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
return pedestrian_overpass_hi;
},
function(){
const hawaiian_lei_hi = (() => {
  // 花のレイ　12fps・48コマ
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

  const LEAF = tx(GREEN, "leaf"), PW = tx(CREAM, "skin"), PY = tx(LEMON, "skin");
  function flower(x, y, r, spin, yellow) {
    const m = yellow ? PY : PW;
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = spin + k * TAU / 5;
        part(() => {
          ell(x + Math.cos(a) * r * 0.54, y + Math.sin(a) * r * 0.54, r * 0.54, r * 0.54, m, yellow ? 0.04 : 0.12);
        }, true);
      }
    });
    for (let k = 0; k < 5; k++) {
      const a = spin + k * TAU / 5;
      line(x + Math.cos(a) * r * 0.28, y + Math.sin(a) * r * 0.28, x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, yellow ? LEMON.r[9] : CREAM.r[9]);
      [-0.22, 0.22].forEach(d => line(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a + d) * r * 0.66, y + Math.sin(a + d) * r * 0.66, yellow ? GOLD.r[11] : CREAM.r[12]));
    }
    ell(x, y, r * 0.36, r * 0.36, yellow ? ORANGE : GOLD, 0.05);
    for (let k = 0; k < 5; k++) {
      const a = spin + k * TAU / 5 + 0.6;
      dot(x + Math.cos(a) * r * 0.22, y + Math.sin(a) * r * 0.22, 0.5, yellow ? LEMON.r[19] : ORANGE.r[9]);
    }
    glint(x - 0.5, y - 0.6, W, 2);
  }
  function scene(f, ph) {
    const sway = Math.sin(ph);
    const items = [];
    for (let k = 0; k < 13; k++) {
      const a = k * TAU / 13 - Math.PI / 2;
      const low = (1 + Math.sin(a)) / 2;
      const x = 34 + Math.cos(a) * 22 + sway * 2.4 * low;
      const y = 33 + Math.sin(a) * 23 + Math.sin(ph * 2 + k) * 0.6;
      items.push([x, y, a, k, low]);
    }
    items.forEach(q => {
      const a = q[2] + TAU / 26;
      const x = 34 + Math.cos(a) * 22 + sway * 2.4 * (1 + Math.sin(a)) / 2;
      const y = 33 + Math.sin(a) * 23;
      [-1, 1].forEach(s => {
        const ex = x + Math.cos(a) * s * 7 - Math.sin(a) * 2, ey = y + Math.sin(a) * s * 7 + Math.cos(a) * 2;
        const dx = ex - x, dy = ey - y, l = Math.hypot(dx, dy), nx = -dy / l * 3, ny = dx / l * 3;
        part(() => poly([[x, y], [x + dx * 0.35 + nx, y + dy * 0.35 + ny], [x + dx * 0.72 + nx * 0.65, y + dy * 0.72 + ny * 0.65], [ex + dx * 0.1, ey + dy * 0.1], [x + dx * 0.72 - nx * 0.65, y + dy * 0.72 - ny * 0.65], [x + dx * 0.35 - nx, y + dy * 0.35 - ny]], LEAF, { b: 0.52, g: 0.5 }));
        line(x, y, ex, ey, GREEN.r[16]);
        [0.3, 0.55].forEach(t => {
          line(x + dx * t, y + dy * t, x + dx * (t + 0.2) + nx * 0.6, y + dy * (t + 0.2) + ny * 0.6, GREEN.r[5]);
          line(x + dx * t, y + dy * t, x + dx * (t + 0.2) - nx * 0.6, y + dy * (t + 0.2) - ny * 0.6, GREEN.r[5]);
        });
      });
    });
    items.sort((p, q) => p[1] - q[1]);
    items.forEach(q => flower(q[0], q[1], 6.2 + q[4] * 1.2, q[2] + q[3] + sway * 0.25, q[3] % 2 === 1));
    [[24, 30, 0, CREAM], [42, 26, 17, LEMON], [34, 38, 32, PINK]].forEach(q => {
      const t = (f + q[2]) % 48;
      const x = q[0] + 4 * Math.sin(t * 0.25), y = q[1] + t * 0.55;
      if (y > 50) return;
      const flat = t % 12 < 6;
      part(() => ell(x, y, flat ? 2.5 : 1.5, flat ? 1.5 : 2.5, q[3], 0.14));
      line(x - (flat ? 1.4 : 0), y - (flat ? 0 : 1.4), x + (flat ? 1.4 : 0), y + (flat ? 0 : 1.4), q[3].r[9]);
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
return hawaiian_lei_hi;
},
function(){
const learning_clock_hi = (() => {
  // 学習用の時計模型　12fps・48コマ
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

  const YEL = tx(LEMON, "peel", 0.7), RIM = mat(GOLD.r, null, 0.6), REDP = tx(RED, "peel", 0.8), BLUEP = tx(BLUE, "peel", 0.8);
  const DIAL = tx(CREAM, "skin"), KNOB = tx(RED, "skin", 0.6);
  function legs() {
    part(() => { cap(18, 55, 11, 63, 3, 3, BLUEP); cap(46, 55, 53, 63, 3, 3, BLUEP); });
    part(() => { ell(11, 63, 3.6, 2.4, DARK); ell(53, 63, 3.6, 2.4, DARK); });
    part(() => box(55, 29, 6, 9, STEEL, 0.5));
  }
  function shell() {
    part(() => ell(32, 33, 27, 27, YEL));
    arc(32, 33, 25.4, 25.4, 0.2, 2.2, GOLD.r[9], 2);
    arc(32, 33, 25, 25, 3.5, 4.4, LEMON.r[21], 3);
    arc(32, 33, 25, 25, 4.6, 4.9, W, 2);
    part(() => ell(32, 33, 23, 23, RIM, -0.06));
    part(() => ell(32, 33, 21.4, 21.4, mat(CREAM.r), 0.14), true);
    [[32, 8.6], [32, 57.4], [7.6, 33]].forEach(q => { dot(q[0], q[1], 1.2, GOLD.r[8]); dot(q[0] - 0.3, q[1] - 0.3, 0.5, W); });
  }
  function scene(f, ph) {
    const day = f < 24;
    still("legs", legs);
    const ka = ph * 4;
    part(() => ell(60, 33, 3.6, 8, KNOB));
    for (let k = 0; k < 10; k++) {
      const a = ka / 2 + k * TAU / 10;
      if (Math.cos(a) > 0) { const y = 33 + Math.sin(a) * 6.6; line(58, y, 62.4, y, RED.r[4], 2); line(58, y + 0.6, 62.4, y + 0.6, RED.r[17]); }
    }
    still("shell", shell);
    area(10, 11, 54, 55, (u, v, x, y) => {
      const d = Math.hypot(u - 32, v - 33);
      if (d > 21) return 0;
      if (d > 19.6) return shade(DIAL, 0.66 - (u + v - 65) / 90, x, y);
      if (d < 14) return 0;
      if (day) return shade(BLUE, 0.86 - (v - 14) / 130 + (d > 18.8 ? -0.1 : 0), x, y);
      return shade(BLUE, 0.3 - (v - 14) / 220 + (grain(x, y) > 0.975 ? 0.55 : 0), x, y);
    });
    ell(32, 33, 14.3, 14.3, day ? BLUE.r[12] : BLUE.r[3]);
    ell(32, 33, 13.7, 13.7, DIAL, 0.14);
    for (let k = 0; k < 60; k++) {
      const a = k * TAU / 60;
      line(32 + Math.sin(a) * 12.4, 33 - Math.cos(a) * 12.4, 32 + Math.sin(a) * (k % 5 ? 12.9 : 13.4), 33 - Math.cos(a) * (k % 5 ? 12.9 : 13.4), k % 5 ? CREAM.r[9] : DARK.r[9]);
    }
    if (day) {
      const sx = 32, sy = 41;
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + ph;
        line(sx + Math.cos(a) * 4.4, sy + Math.sin(a) * 4.4, sx + Math.cos(a) * 6.2, sy + Math.sin(a) * 6.2, ORANGE.r[12], 2);
      }
      part(() => ell(sx, sy, 3.7, 3.7, ORANGE, 0.22), true);
      ell(sx - 0.4, sy - 0.4, 2.3, 2.3, LEMON, 0.18);
    } else {
      ell(32, 41, 5.8, 5.8, mat(BLUE.r), -0.2);
      part(() => area(27, 36, 37, 46, (u, v, x, y) => {
        if (Math.hypot(u - 32, v - 41) > 4.6 || Math.hypot(u - 34.4, v - 39.4) < 3.6) return 0;
        return shade(LEMON, 0.82 - (u - 28) / 20, x, y);
      }), true);
      [[25.6, 40], [39, 38], [38, 45], [27, 46]].forEach((q, k) => { if ((f + k * 3) % 8 < 4) spark(q[0], q[1], 3, GOLD.r[13], LEMON.r[20]); else glint(q[0], q[1], GOLD.r[11], 2); });
    }
    const hues = [RED, ORANGE, GOLD, GREEN, TEAL, BLUE, BLUE, PURPLE, PINK];
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12;
      const x = 32 + Math.sin(a) * 17, y = 33 - Math.cos(a) * 17;
      const m = day ? hues[k % 9] : LEMON;
      const r = k % 3 === 0 ? 1.8 : 1.3;
      part(() => box(x - r + 0.5, y - r + 0.5, r * 2, r * 2, m, 0.8, { b: 0.66, g: 0.5, e: 1 }));
    }
    const ha = ph + 5.3, ma = ph * 2 + 1.1;
    const hand = (a, len, w, m) => {
      const s = Math.sin(a), c = -Math.cos(a);
      part(() => poly([[32 + c * w, 33 - s * w], [32 + s * (len - 3) + c * w * 0.6, 33 + c * (len - 3) - s * w * 0.6], [32 + s * (len - 3) + c * w * 1.3, 33 + c * (len - 3) - s * w * 1.3], [32 + s * (len + 1), 33 + c * (len + 1)], [32 + s * (len - 3) - c * w * 1.3, 33 + c * (len - 3) + s * w * 1.3], [32 + s * (len - 3) - c * w * 0.6, 33 + c * (len - 3) + s * w * 0.6], [32 - c * w, 33 + s * w]], m, { b: 0.56, g: 0.45, e: 1 }));
      line(32 + s * 2, 33 + c * 2, 32 + s * (len - 3), 33 + c * (len - 3), m.r[17]);
    };
    hand(ha, 10, 2.1, REDP);
    hand(ma, 16, 1.4, BLUEP);
    part(() => ell(32, 33, 3.1, 3.1, tx(GOLD, "peel", 1)));
    dot(32, 33, 1, GOLD.r[6]); dot(31, 32, 0.6, W);
    [[11, 20], [50, 52]].forEach((q, k) => {
      const t = (f + k * 12) % 24;
      if (t < 9) spark(q[0], q[1], t < 3 || t > 5 ? 3 : 5, LEMON.r[19], W);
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
return learning_clock_hi;
},
function(){
const moon_earthrise_hi = (() => {
  // 月面から昇る地球　12fps・48コマ
  const S = 72, N = 48, PAD = 1, ZOOM = 1;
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

  const SKY = mat(ramp("07050f 100c20 1a1636 242654 303e7a 3f5aa0")), MOON = mat(ramp("23253a 3b3f55 565c74 7c839c a7adc2 d2d7e6 f4f6ff"), TX.stone);
  const LAND = tx(GREEN, "stone"), SEA = mat(ramp("0b1440 17276a 2450a8 2f7ad6 55a8f0 a8dcff")), CLOUD = tx(WHITE, "skin");
  const inFrame = (x, y) => x >= 3.5 && x <= 67.5 && y >= 3.5 && y <= 67.5 && Math.min(x - 3.5, 67.5 - x) + Math.min(y - 3.5, 67.5 - y) >= 4;
  const top = x => 50 + 3 * Math.sin(x * 0.11 + 0.6) + 1.3 * Math.sin(x * 0.37) + 0.35 * Math.sin(x * 1.7);
  function sky() {
    area(3, 3, 68, 68, (u, v, x, y) => {
      if (!inFrame(u, v)) return 0;
      let l = 0.04 + Math.max(0, v - 14) / 70;
      const neb = (noise(x, y) + noise(x >> 1, y >> 1) - 1) + Math.sin((u + v * 1.6) * 0.09) * 0.5;
      if (neb > 0.55) l += (neb - 0.55) * 0.34;
      return shade(SKY, l, x, y);
    });
    for (let k = 0; k < 90; k++) {
      const x = 6 + grain(k, 21) * 60, y = 6 + grain(k, 33) * 42;
      line(x, y, x, y, k % 3 ? STEEL.r[9] : STEEL.r[13]);
    }
  }
  function ground() {
    area(3, 40, 68, 68, (u, v, x, y) => {
      if (!inFrame(u, v) || v < top(u)) return 0;
      const d = v - top(u);
      if (d < 0.5) return MOON.r[21];
      let l = 0.74 - d * 0.022 - (u - 34) / 200 + Math.sin(u * 0.3 + Math.sin(v * 0.5) * 2) * 0.05 + (noise(x >> 1, y >> 1) - 0.5) * 0.18;
      if (d < 2) l += 0.12;
      return shade(MOON, l, x, y);
    });
    [[15, 58, 6, 2.6], [47, 61, 9, 3.4], [33, 55, 3, 1.4], [60, 55, 3.5, 1.6], [28, 64, 3, 1.4], [8, 65, 2.4, 1], [40, 53.5, 1.6, 0.7], [56, 65.5, 2, 0.9]].forEach(q => {
      const cx = q[0], cy = q[1], rx = q[2], ry = q[3];
      area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1.4, (u, v, x, y) => {
        if (!inFrame(u, v)) return 0;
        const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.5) return 0;
        if (d > 1) return ny > 0.2 ? shade(MOON, 0.86 - nx * 0.1, x, y) : ny < -0.5 ? shade(MOON, 0.66, x, y) : 0;
        return shade(MOON, 0.32 + ny * 0.24 + nx * 0.12, x, y);
      });
    });
    [[10, 52], [56, 62], [40, 58], [22, 62], [52, 55], [20, 54.5], [36, 66], [63, 60]].forEach((q, k) => {
      const r = 0.8 + (k % 3) * 0.35;
      ell(q[0] + 1, q[1] + 0.7, r * 1.3, r * 0.5, MOON.r[4]);
      part(() => ell(q[0], q[1], r, r * 0.85, MOON, 0.1));
    });
  }
  function scene(f, ph) {
    still("sky", sky);
    for (let k = 0; k < 42; k++) {
      const x = 6 + (k * 37 + 11) % 60, y = 6 + (k * 23 + 7) % 44;
      const t = (f + k * 7) % 24;
      if (t < 5) continue;
      const col = k % 7 === 0 ? LEMON.r[18] : k % 3 === 0 ? STEEL.r[15] : STEEL.r[19];
      if (k % 9 === 0 && t > 10 && t < 18) spark(x, y, 4, STEEL.r[12], W);
      else glint(x, y, col, k % 4 === 0 ? 2 : 1);
    }
    const cx = 39, cy = 31, R = 18;
    area(cx - R - 2.2, cy - R - 2.2, cx + R + 2.2, cy + R + 2.2, (u, v, x, y) => {
      const d = Math.hypot(u - cx, v - cy);
      if (d > R + 2) return 0;
      const side = (u - cx) + (v - cy);
      if (d > R) {
        if (d > R + 0.9 && (((x + y) & 1) || side > 4)) return 0;
        return side < 4 ? SEA.r[d > R + 0.9 ? 16 : 19] : SEA.r[7];
      }
      const nx = (u - cx) / R, ny = (v - cy) / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const lt = -0.5 * nx - 0.45 * ny + 0.72 * nz;
      const lon = Math.atan2(nx, nz), lat = Math.asin(Math.max(-1, Math.min(1, ny)));
      const rough = (noise(x, y) - 0.5) * 0.5;
      const land = Math.sin(lon * 3.1 + 1) * Math.sin(lat * 4.2 + lon) + 0.5 * Math.sin(lon * 6 + lat * 7) + rough * 0.7;
      const q = lon + ph;
      const cloud = Math.sin(q * 2 + lat * 7) + Math.sin(q * 5 - lat * 11) * 0.6 + Math.sin(q * 3 + lat * 3) * 0.3 + Math.sin(q * 9 + lat * 17) * 0.18;
      const base = 0.14 + Math.max(0, lt) * 0.72;
      if (cloud > 0.95) return shade(CLOUD, base + 0.22 + Math.min(0.1, cloud - 0.95), x, y);
      if (cloud > 0.72 && (x + y) % 2 === 0) return shade(CLOUD, base + 0.06, x, y);
      if (Math.abs(lat) > 1.15) return shade(CLOUD, base + 0.16, x, y);
      if (land > 0.45) {
        if (land < 0.56) return shade(GOLD, base * 0.8, x, y);
        return shade(LAND, base + rough * 0.3, x, y);
      }
      if (land > 0.3) return shade(TEAL, base + 0.04, x, y);
      return shade(SEA, base + 0.06 + (nz < 0.35 && side < 0 ? 0.25 : 0), x, y);
    });
    still("ground", ground);
    const t = f % 48;
    if (t < 10) for (let k = 0; k < 14; k++) {
      const x = 14 + t * 2 - k * 0.55, y = 8 + t - k * 0.27;
      glint(x, y, k < 2 ? W : k < 6 ? BLUE.r[18] : BLUE.r[12], k < 3 ? 3 : k < 8 ? 2 : 1);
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
return moon_earthrise_hi;
},
function(){
const diving_board_hi = (() => {
  // 飛び込み台　12fps・48コマ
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

  const POOL = mat(BLUE.r), WHT = tx(WHITE, "metal"), BOARD = tx(ORANGE, "cloth"), BODY = tx(SKIN, "skin"), SUIT = tx(RED, "cloth"), CAPM = tx(BLUE, "peel", 0.8);
  function diver(cx, cy, a, tuck, up) {
    const P = (x, y) => rot(cx + x * 1.2, cy + y * 1.2, cx, cy, a);
    const hd = P(0.6, -7.5), sh = P(0, -3.5), hip = P(0, 2);
    const knee = P(tuck * 5, 6 - tuck * 4), foot = P(tuck * 1, 10 - tuck * 5);
    const elb = P(up ? -3 : -2 + tuck * 5, up ? -8 : tuck);
    const hand = P(up ? -2 : -1 + tuck * 6, up ? -12.5 : 4);
    part(() => { chain([hip, knee, foot], 3, 1.7, BODY); const toe = P(tuck * 1 + 1.8, 10.4 - tuck * 5); cap(foot[0], foot[1], toe[0], toe[1], 1.6, 0.9, BODY); });
    part(() => cap(sh[0], sh[1], hip[0], hip[1], 4.2, 3.4, SUIT));
    const s0 = P(1.6, -3), s1 = P(1.4, 2.4);
    line(s0[0], s0[1], s1[0], s1[1], WHITE.r[18], 2);
    part(() => ell(hd[0], hd[1], 4.4, 4.4, BODY));
    const c1 = P(0.2, -9.6);
    part(() => ell(c1[0], c1[1], 4.1, 2.7, CAPM));
    const eye = P(2.4, -7), mouth = P(3, -5.2), ear = P(-1.4, -6.6);
    line(eye[0], eye[1], eye[0], eye[1] - 0.7, K, 2);
    dot(mouth[0], mouth[1], 0.55, RED.r[8]);
    dot(ear[0], ear[1], 0.8, SKIN.r[8]);
    part(() => chain([sh, elb, hand], 2.1, 1.4, BODY), true);
    part(() => ell(hand[0], hand[1], 1.5, 1.5, BODY));
  }
  function tower() {
    part(() => { box(6, 32, 4, 25, WHT, 0.4, { b: 0.66, g: 0.5 }); box(17, 32, 4, 25, WHT, 0.4, { b: 0.6, g: 0.5 }); });
    for (let y = 37; y < 56; y += 6) { line(10, y, 16.4, y, WHITE.r[17], 3); line(10, y + 1, 16.4, y + 1, WHITE.r[4], 2); }
    line(10, 56, 16, 33, WHITE.r[7], 2);
    part(() => box(4, 29, 23, 5, WHT, 1.2, { b: 0.74, g: 0.4 }));
    line(5, 32, 25.6, 32, BLUE.r[13], 2);
    [7, 11.5, 16, 20.5].forEach(x => dot(x, 30.4, 0.55, STEEL.r[7]));
    part(() => { box(5, 20, 2, 10, STEEL, 0.4); box(14, 20, 2, 10, STEEL, 0.4); box(4, 19, 14, 2, CAPM, 0.6); });
    line(6, 24.5, 15, 24.5, STEEL.r[15], 2);
    part(() => { box(5, 55, 6, 2.4, STEEL, 0.6); box(16, 55, 6, 2.4, STEEL, 0.6); });
  }
  function scene(f, ph) {
    part(() => box(4, 56, 63, 10, POOL, 3, { b: 0.46, g: 0.4, e: 2 }));
    for (let x = 6; x < 65; x += 0.45) {
      const y = 57 + Math.sin(x * 0.5 + ph * 3) * 0.8;
      glint(x, y, BLUE.r[19], 2);
      glint(x, y + 1.2, BLUE.r[14], 1);
      if ((x + f / 3) % 11 < 4) glint(x, 61 + Math.sin(x * 0.9 + ph * 3) * 0.4, BLUE.r[16], 2);
      if ((x + 5 - f / 4 + 48) % 13 < 3) glint(x, 63.4, BLUE.r[7], 2);
      if ((x * 1.0 + f / 6) % 17 < 2.4) glint(x, 59.4, BLUE.r[13], 1);
    }
    still("tower", tower);
    let bend = 0;
    if (f < 12) bend = [0, 1, 2, 3, 1, -1, -2, 0, 2, 4, 2, -1][f];
    else if (f < 20) bend = 2 * Math.cos((f - 12) * 1.6) * (20 - f) / 8;
    part(() => chain([[18, 28], [24.5, 28 + bend * 0.15], [31, 28 + bend * 0.4], [38, 28 + bend * 0.68], [45, 28 + bend]], 1.9, 1.6, BOARD));
    path([[18, 26.7], [31, 26.8 + bend * 0.4], [45, 26.9 + bend]], ORANGE.r[20]);
    if (f < 12) {
      diver(39, 15 + Math.max(0, bend), 0, bend > 1 ? 0.3 : 0, f >= 7);
    } else if (f < 32) {
      const t = (f - 12) / 20;
      const x = 39 + 15 * Math.min(1, t * 2.2), y = 15 - 24 * t + 64 * t * t;
      const tuck = t > 0.18 && t < 0.72 ? 1 : t > 0.1 && t < 0.82 ? 0.5 : 0;
      diver(x, Math.max(15, y), t * Math.PI * 3, tuck, true);
    } else if (f >= 40) {
      const rise = Math.min(6, f - 39);
      part(() => ell(56, 60 - rise, 4.4, 4.4, BODY));
      part(() => ell(56, 57.5 - rise, 4.1, 2.7, CAPM));
      dot(54.4, 60 - rise, 0.6, K); dot(57.6, 60 - rise, 0.6, K);
      arc(56, 61.4 - rise, 1.6, 1, 0.3, 2.8, RED.r[8]);
      line(50, 61, 62, 61, BLUE.r[19], 2); line(52, 62.4, 60, 62.4, BLUE.r[14]);
    }
    if (f >= 31 && f < 44) {
      const t = f - 31;
      if (t < 6) part(() => {
        ell(56, 56, 7 - t * 0.5, 5 - t * 0.7, BLUE, 0.3);
        for (let k = -3; k <= 3; k++) cap(56 + k * 1.8, 56, 56 + k * 2.6, 51 + Math.abs(k) * 1.1 + t * 0.7, 1.2, 0.4, BLUE, 0.34);
      }, true);
      for (let k = 0; k < 34; k++) {
        const vx = (k % 16 - 7.5) * 0.14 + (k > 15 ? 0.05 : 0), vy = -2.8 + (k * 5 % 7) * 0.24 + (k > 15 ? 0.8 : 0);
        const x = 56 + vx * t * 0.8, y = 55 + vy * t + 0.24 * t * t;
        if (y < 57 && x < 65) { glint(x, y, k % 2 ? W : BLUE.r[18], k % 3 ? 2 : 3); glint(x, y + 1, BLUE.r[13], 1); }
      }
      arc(56, 58, 4 + t * 0.4, 1 + t * 0.25, 0, TAU, t < 8 ? W : BLUE.r[18], 2);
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
return diving_board_hi;
},
function(){
const monolith_rock_hi = (() => {
  // 赤い一枚岩　12fps・48コマ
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

  const ROCKM = mat(ramp("3c0b14 6e1a18 a8381a d0561c ee7a24 ffa23c ffcc70"), TX.stone), SOIL = mat(ramp("3f140c 6e2a10 a8481a c8682a e0903c f4b864"), TX.stone);
  const CL = tx(WHITE, "skin");
  const prof = [[7, 54], [9, 43], [13, 33], [19, 27], [26, 25], [33, 22], [41, 23], [48, 21], [55, 26], [60, 33], [63, 43], [65, 54]];
  function topAt(x) {
    for (let i = 0; i < prof.length - 1; i++) {
      if (x <= prof[i + 1][0]) return prof[i][1] + (prof[i + 1][1] - prof[i][1]) * (x - prof[i][0]) / (prof[i + 1][0] - prof[i][0]);
    }
    return 54;
  }
  function land() {
    part(() => ell(36, 57, 30.5, 9, SOIL));
    for (let k = 0; k < 90; k++) {
      const x = 10 + grain(k, 41) * 52, y = 53 + grain(k, 57) * 11;
      if (Math.pow((x - 36) / 29, 2) + Math.pow((y - 57) / 8, 2) < 1) line(x, y, x + 0.6, y, k % 3 ? SOIL.r[6] : SOIL.r[19], k % 7 ? 1 : 2);
    }
  }
  function scene(f, ph) {
    const sun = Math.cos(ph);
    [[16, 14, 0], [52, 9, 3]].forEach(c => {
      const x = c[0] + 3 * Math.sin(ph + c[2]);
      tox = PX(x) - PX(0);
      part(() => {
        ell(x - 5, c[1] + 1.4, 4.2, 2.3, CL, 0.14); ell(x + 5, c[1] + 1, 4.8, 2.7, CL, 0.14); ell(x, c[1], 6.2, 3.5, CL, 0.18); ell(x + 1, c[1] - 1.4, 3.4, 2.6, CL, 0.2);
      });
      tox = 0;
    });
    still("land", land);
    ell(36 - sun * 7, 55.5, 24, 2.4, SOIL.r[3]);
    part(() => area(7, 18, 65, 55, (u, v, x, y) => {
      const rim = topAt(u) + (noise(x, 7) - 0.5) * 0.9;
      if (u < 7 || u > 65 || v < rim || v > 54.4) return 0;
      const nx = (u - 36) / 30, d = (v - rim) / (55 - rim);
      const groove = Math.sin(u * 0.85 + Math.sin(v * 0.13) * 2.2 + Math.sin(u * 0.23) * 3 + (noise(x, y) - 0.5) * 1.4);
      let l = 0.56 + nx * sun * 0.46 - d * 0.26 + (1 - d) * 0.12;
      if (groove > 0.72) l -= 0.2; else if (groove > 0.55) l -= 0.08; else if (groove < -0.8) l += 0.12;
      const layer = Math.sin(v * 1.35 + Math.sin(u * 0.2) * 1.6);
      if (layer > 0.93) l -= 0.09; else if (layer < -0.95) l += 0.07;
      if (v - rim < 1) l += 0.24;
      if (v > 52.4) l -= 0.14;
      return shade(ROCKM, l, x, y);
    }));
    [[16, 41, 4], [30, 34, 3], [49, 38, 5], [39, 46, 3], [56, 47, 2.4], [23, 49, 2]].forEach(q => {
      const lip = sun * (q[0] - 36) > 0 ? ROCKM.r[20] : ROCKM.r[14];
      arc(q[0], q[1], q[2], 2.4, 3.3, 6.1, ROCKM.r[3], 2);
      arc(q[0], q[1] - 1, q[2], 2.4, 3.6, 5.8, lip);
    });
    path([[34, 23.5], [33, 29], [35, 33], [34, 40]], ROCKM.r[3], 2); path([[52, 24], [54, 30], [53, 34]], ROCKM.r[3]);
    [[9, 58], [17, 61], [28, 58], [39, 62], [50, 59], [60, 60], [33, 63], [23, 55.6], [58, 55.4]].forEach((q, k) => {
      const w = Math.sin(ph * 3 + k * 1.3);
      for (let j = -3; j <= 3; j++) {
        const tall = 6 - Math.abs(j) * 0.7 - (j & 1);
        path([[q[0] + j * 0.4, q[1]], [q[0] + j * 0.8 + w * 0.3, q[1] - tall * 0.65], [q[0] + j * 1.35 + w, q[1] - tall]], j % 2 ? GOLD.r[6] : GOLD.r[13]);
      }
      line(q[0] - 1.4, q[1], q[0] + 1.4, q[1], GOLD.r[4], 2);
      glint(q[0] + w, q[1] - 5.4, LEMON.r[19], 1);
    });
    [[21, 57], [45, 56], [55, 63], [13, 55], [47, 64]].forEach((q, k) => {
      ell(q[0] + 0.8, q[1] + 0.8, 1.8, 0.7, SOIL.r[4]);
      part(() => ell(q[0], q[1], 1.3 + (k % 2) * 0.4, 1, ROCKM, 0.08));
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
return monolith_rock_hi;
},
function(){
const jaw_harp_hi = (() => {
  // 口琴　12fps・48コマ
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

  const SILVER = tx(STEEL, "metal", 0.8), REED = mat(STEEL.r, null, 1), BRASS = tx(GOLD, "metal", 0.9);
  function harp() {
    part(() => {
      chain([[24, 29], [34, 32], [56, 33]], 3, 2.4, SILVER);
      chain([[24, 47], [34, 44], [56, 43]], 3, 2.4, SILVER);
      area(3, 20, 31, 56, (u, v, x, y) => {
        const nx = (u - 17) / 14, ny = (v - 38) / 17, q = Math.sqrt(nx * nx + ny * ny);
        if (q > 1 || q < 0.56 || (u > 25 && Math.abs(v - 38) < 7)) return 0;
        const tube = (q - 0.78) / 0.22, a = Math.atan2(ny, nx);
        let l = 0.6 + 0.24 * Math.cos(a + 2.2) - tube * tube * 0.34;
        if (tube < -0.1 && tube > -0.55) l += 0.2;
        if (tube > 0.45 && tube < 0.7 && Math.cos(a - 0.8) > 0.5) l += 0.22;
        return shade(SILVER, l, x, y);
      });
    });
    arc(17, 38, 11, 13.5, 3.4, 4.5, W, 2); arc(17, 38, 12.4, 15.2, 0.3, 1.1, STEEL.r[18]);
    path([[30, 30], [40, 31], [54, 32]], W, 2); path([[30, 44.6], [40, 43], [54, 42]], STEEL.r[19]);
    path([[30, 33.6], [54, 34.8]], STEEL.r[5]); path([[30, 41], [54, 41]], STEEL.r[5]);
    for (let x = 36; x < 54; x += 3) { dot(x, 32.8 + (x - 36) * 0.03, 0.4, STEEL.r[6]); dot(x, 43.4 - (x - 36) * 0.02, 0.4, STEEL.r[6]); }
    for (let a = 2.4; a < 4; a += 0.28) dot(17 + Math.cos(a) * 10.9, 38 + Math.sin(a) * 13.2, 0.65, STEEL.r[8]);
  }
  function scene(f, ph) {
    const t = f % 24;
    const amp = t < 2 ? 5 : 5 * Math.max(0.3, 1 - t / 24);
    const vib = amp * (f % 2 ? 1 : -1) * (f % 4 < 2 ? 1 : 0.6);
    still("harp", harp);
    if (amp > 2.5) {
      for (let x = 30; x < 57; x += 0.7) {
        const k = (x - 28) / 28;
        glint(x, 38 - vib * k, STEEL.r[14], 1);
        if (PX(x) % 3 === 0) glint(x, 38 - vib * k * 0.5, STEEL.r[17], 1);
      }
    }
    part(() => chain([[9, 38], [28, 38], [42, 38 + vib * 0.4], [56, 38 + vib], [61, 34 + vib], [61, 23 + vib]], 1.8, 1.35, REED));
    path([[10, 37.2], [28, 37.2], [42, 37.2 + vib * 0.4], [55, 37.2 + vib]], W);
    part(() => ell(61, 22 + vib, 3.1, 3.1, BRASS));
    dot(60, 21 + vib, 0.7, W);
    part(() => ell(9, 38, 2.8, 2.8, BRASS));
    arc(9, 38, 1.4, 1.4, 0, TAU, GOLD.r[6]); dot(8.3, 37.3, 0.5, W);
    part(() => box(31, 36.2, 6, 3.6, BRASS, 1));
    [0, 1, 2].forEach(k => {
      const d = ((f + k * 8) % 24) / 24;
      const i = d < 0.4 ? 8 : d < 0.75 ? 12 : 15;
      const r = 7 + d * 12;
      [[-1.95, -1.15], [1.15, 1.95]].forEach(a => {
        const cy = a[0] < 0 ? 28 : 48;
        arc(37, cy, r * 1.35, r, a[0], a[1], BLUE.r[i], d < 0.6 ? 3 : 2);
        if (d < 0.6) arc(37, cy, r * 1.35, r - 1.4, a[0] + 0.1, a[1] - 0.1, BLUE.r[16]);
      });
    });
    if (t < 12) spark(54, 12, t < 4 ? 7 : 4, LEMON.r[18], W);
    spark(14, 25, t % 12 < 6 ? 2 : 4, STEEL.r[14], W);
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
return jaw_harp_hi;
},
function(){
const baby_crib_mobile_hi = (() => {
  // ベビーメリー　12fps・48コマ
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

  const ARM = tx(WOOD, "wood", 0.3), STARM = tx(LEMON, "cloth"), ELE = tx(STEEL, "knit", 0), EAR = tx(PINK, "cloth"), CLD = tx(mat(ramp("2b4fa8 64b5f0 bfe8ff e4f6ff ffffff")), "cloth"), MOONM = tx(PINK, "knit"), SHADE = tx(PINK, "cloth");
  function stitch(pts, c) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6));
      for (let k = 0; k < n; k++) line(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[0] + (b[0] - a[0]) * (k + 0.5) / n, a[1] + (b[1] - a[1]) * (k + 0.5) / n, c);
    }
  }
  function eye(x, y) { ell(x, y, 0.7, 0.9, K); glint(x - 0.4, y - 0.6, W, 1); }
  function star(x, y) {
    const p = [], q = [];
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 - Math.PI / 2, r = k % 2 ? 3.9 : 8.2;
      p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      q.push([x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74]);
    }
    part(() => poly(p, STARM, { b: 0.66, g: 0.45 }));
    stitch(q.concat([q[0]]), GOLD.r[9]);
    eye(x - 1.9, y); eye(x + 1.9, y);
    arc(x, y + 1.4, 1.3, 1, 0.3, 2.8, GOLD.r[3], 2);
    ell(x - 3.2, y + 1.7, 0.9, 0.6, PINK.r[13]); ell(x + 3.2, y + 1.7, 0.9, 0.6, PINK.r[13]);
  }
  function elephant(x, y) {
    part(() => ell(x + 1, y + 1, 7, 5.6, ELE));
    part(() => { box(x - 3, y + 4, 3, 5, ELE, 1.2); box(x + 4, y + 4, 3, 5, ELE, 1.2); });
    [x - 2, x + 5].forEach(a => line(a - 0.6, y + 8.2, a + 0.6, y + 8.2, PINK.r[17], 2));
    path([[x + 7.6, y], [x + 9, y + 2], [x + 8.6, y + 3.4]], STEEL.r[8], 2);
    part(() => ell(x - 4, y - 1, 4.8, 4.8, ELE));
    part(() => chain([[x - 7, y], [x - 9, y + 4], [x - 7, y + 7]], 1.9, 1.1, ELE), true);
    part(() => ell(x - 1, y - 1, 2.9, 3.9, ELE));
    ell(x - 1, y - 0.8, 1.8, 2.8, EAR, 0.1);
    eye(x - 5.8, y - 1.6);
    stitch([[x - 1, y + 4.4], [x + 3, y + 5.6], [x + 6.4, y + 3]], STEEL.r[7]);
  }
  function cloud(x, y) {
    part(() => { ell(x - 4, y + 2, 4.7, 4.1, CLD, 0.12); ell(x + 4, y + 2, 4.7, 4.1, CLD, 0.1); box(x - 4, y + 2, 9, 4.4, CLD, 1.5, { b: 0.62, g: 0.3, e: 0 }); ell(x, y - 1, 5.6, 5.2, CLD, 0.16); });
    eye(x - 2.6, y + 1); eye(x + 2.6, y + 1);
    arc(x, y + 2.4, 1.4, 1.1, 0.3, 2.8, PINK.r[7], 2);
    ell(x - 4.8, y + 3, 1.1, 0.7, PINK.r[15]); ell(x + 4.8, y + 3, 1.1, 0.7, PINK.r[15]);
    stitch([[x - 6.4, y + 4.6], [x + 6.4, y + 4.6]], BLUE.r[10]);
  }
  function moon(x, y) {
    part(() => area(x - 7.4, y - 7.4, x + 7.4, y + 7.4, (u, v, px, py) => {
      if (Math.hypot(u - x, v - y) > 7.3 || Math.hypot(u - x - 4, v - y + 2) <= 5.5) return 0;
      return shade(MOONM, 0.66 - (u - x) / 16 - (v - y) / 16, px, py);
    }));
    arc(x - 0.2, y + 0.4, 5.8, 5.8, 1.0, 3.9, PINK.r[19]);
    arc(x - 4, y - 0.2, 1.1, 0.8, 0.2, 2.9, K, 2); ell(x - 2.4, y + 1.8, 1, 0.7, PINK.r[8]);
    arc(x - 2.4, y + 3.6, 0.9, 0.7, 0.3, 2.8, PINK.r[5]);
  }
  function stand() {
    part(() => chain([[7, 62], [6, 30], [9, 14], [19, 6], [34, 7]], 2.7, 2.2, ARM));
    path([[5.6, 58], [4.8, 30], [8, 14.4], [18.6, 5]], WOOD.r[18]);
    part(() => box(3, 59, 12, 6, ARM, 2));
    line(4, 60, 13, 60, WOOD.r[18]);
    part(() => box(33, 7, 3, 9, STEEL, 0.6));
    part(() => ell(34, 7, 2.4, 2.4, tx(GOLD, "metal", 0.8)));
  }
  function scene(f, ph) {
    still("stand", stand);
    const items = [star, elephant, cloud, moon].map((fn, k) => {
      const a = ph + k * TAU / 4;
      return { fn, x: 36 + Math.cos(a) * 20, y: 38 + Math.sin(a) * 6 + (k % 2) * 4, z: Math.sin(a), hx: 36 + Math.cos(a) * 16, hy: 19 + Math.sin(a) * 4 };
    });
    items.sort((a, b) => a.z - b.z);
    const hub = () => {
      part(() => ell(34, 19, 17, 5.2, SHADE));
      ell(34, 17.4, 13, 2.5, SHADE, 0.2);
      for (let k = -6; k <= 6; k++) line(34 + k * 1.2, 15.4, 34 + k * 2.6, 22.6 - k * k * 0.07, PINK.r[11]);
      for (let k = 0; k < 8; k++) {
        const a = ph + k * TAU / 8;
        if (Math.sin(a) > -0.1) part(() => ell(34 + Math.cos(a) * 15, 20.4 + Math.sin(a) * 3.2, 1.6, 1.6, k % 2 ? GOLD : TEAL, 0.1));
      }
      part(() => ell(34, 15, 3.1, 3.1, tx(GOLD, "metal", 0.9)));
      dot(33, 14, 0.7, W);
    };
    let drawn = false;
    items.forEach(it => {
      if (!drawn && it.z >= 0) { hub(); drawn = true; }
      line(it.hx, it.hy + (it.z >= 0 ? 4 : 0), it.x, it.y - 6, STEEL.r[12]);
      dot((it.hx + it.x) / 2, (it.hy + (it.z >= 0 ? 4 : 0) + it.y - 6) / 2, 0.7, it.z >= 0 ? GOLD.r[14] : TEAL.r[13]);
      tox = PX(it.x) - PX(0); toy = PX(it.y) - PX(0);
      it.fn(it.x, it.y);
      tox = 0; toy = 0;
    });
    if (!drawn) hub();
    [[18, 0, BLUE], [46, 16, PINK], [32, 32, GREEN]].forEach(q => {
      const t = (f + q[1]) % 48;
      const x = q[0] + 3 * Math.sin(t * 0.3), y = 49 + t / 4;
      if (t > 44) return;
      part(() => {
        ell(x, y + 3, 2.2, 1.7, q[2], 0.08);
        line(x + 1.8, y + 2.6, x + 1.8, y - 2.4, q[2].r[9], 3);
        path([[x + 2, y - 2.4], [x + 4.2, y - 0.8], [x + 4.4, y + 0.8]], q[2].r[12], 3);
      });
      glint(x - 1, y + 2, W, 2);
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
return baby_crib_mobile_hi;
},
function(){
const metal_detector_hi = (() => {
  // 金属探知機　12fps・48コマ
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

  const DIRT = tx(WOOD, "stone", 0), TURF = tx(GREEN, "leaf"), POLE = tx(STEEL, "metal", 0.7), GRIP = tx(DARK, "knit", 0.2), CASE = tx(GOLD, "peel", 0.6), DISC = tx(STEEL, "metal", 0.4), ORE = tx(GOLD, "stone", 0.9);
  function ground() {
    part(() => box(3, 56, 62, 10, DIRT, 4, { b: 0.5, g: 0.35 }));
    part(() => box(3, 52, 62, 6, TURF, 2.5, { b: 0.58, g: 0.3 }));
    for (let k = 0; k < 60; k++) {
      const x = 6 + grain(k, 71) * 56, y = 58.6 + grain(k, 83) * 6;
      if (k % 4) line(x, y, x + 0.5, y, k % 2 ? WOOD.r[5] : WOOD.r[17], k % 5 ? 1 : 2);
      else part(() => ell(x, y, 1.1, 0.8, tx(STEEL, "stone", 0), -0.08));
    }
    for (let x = 5; x < 64; x += 2.3) {
      const h = 2 + grain(x | 0, 5) * 1.8;
      line(x, 53, x - 1, 53 - h, GREEN.r[14], 2); line(x + 0.6, 53, x + 1.6, 53.6 - h, GREEN.r[9]);
      line(x, 58, x + grain(x | 0, 9) - 0.5, 59.2, GREEN.r[6], 2);
    }
    ell(31, 61, 8.2, 4.5, WOOD.r[2]);
  }
  function scene(f, ph) {
    const s = Math.sin(ph);
    const hx = 31 + s * 16;
    const hit = Math.abs(hx - 31) < 9;
    still("ground", ground);
    part(() => ell(31, 61, 5.6, 3.5, ORE));
    line(29, 61, 33, 61, GOLD.r[6], 2); arc(31, 61, 4, 2.3, 3.5, 5, GOLD.r[19]);
    if (hit) {
      for (let k = 0; k < 3; k++) {
        const d = ((f * 2 + k * 8) % 24) / 24;
        const rx = 12 + d * 18;
        arc(31, 54, rx, 2 + d * 5, 0, TAU, d < 0.5 ? RED.r[14] : RED.r[18], d < 0.5 ? 3 : 2);
        arc(31, 54, rx - 1.2, 1.4 + d * 4.6, 0, TAU, d < 0.5 ? RED.r[9] : RED.r[15]);
      }
    }
    const gx = 46 + s * 5, gy = 14;
    path([[gx - 1.4, gy + 3], [(gx + hx) / 2 - 3.6, 29], [hx - 2.4, 43]], DARK.r[4], 3);
    part(() => chain([[gx, gy], [hx, 45]], 1.9, 1.9, POLE));
    line(gx - 0.8, gy, hx - 0.8, 45, W);
    part(() => cap(gx + (hx - gx) * 0.42, gy + 31 * 0.42, gx + (hx - gx) * 0.58, gy + 31 * 0.58, 2.7, 2.7, GRIP));
    part(() => chain([[gx, gy], [gx + 1, 8], [gx + 8, 6], [gx + 12, 8]], 2.7, 2.7, GRIP));
    part(() => box(gx + 7, 9, 10, 5, tx(ORANGE, "cloth"), 2));
    line(gx + 8.4, 11.4, gx + 15, 11.4, ORANGE.r[8]);
    part(() => box(hx - 2, 42, 5, 5, DARK, 0.8));
    part(() => ell(hx, 48, 13, 4.5, DISC));
    ell(hx, 47.5, 10.2, 2.7, DARK.r[2]);
    ell(hx, 47.5, 8.2, 1.7, mat(ORANGE.r), 0.06);
    for (let k = -3; k <= 3; k++) line(hx + k * 2.2, 46.4 + Math.abs(k) * 0.2, hx + k * 2.2, 48.6 - Math.abs(k) * 0.2, ORANGE.r[5]);
    arc(hx, 48, 12.4, 3.5, 3.5, 5.3, W, 2); arc(hx, 48, 11.6, 3.8, 0.4, 2.7, STEEL.r[8]);
    const bx = gx - 7;
    part(() => box(bx, 12, 16, 14, CASE, 2.4, { b: 0.62, g: 0.4, e: 3 }));
    box(bx + 1.6, 13.6, 12.8, 7.8, DARK, 1, { b: 0.2, g: 0.2 });
    box(bx + 2.4, 14.4, 11.2, 6.2, mat(TEAL.r), 0.6, { b: 0.18, g: 0.15, e: 0 });
    const level = hit ? 5 - Math.floor(Math.abs(hx - 31) / 3) : 1 + (f % 8 < 4 ? 1 : 0);
    for (let k = 0; k < 5; k++) box(bx + 3.4 + k * 2, 19 - k, 1.5, 1 + k, mat(k < level ? (hit ? RED.r : TEAL.r) : TEAL.r), 0.2, { b: k < level ? 0.74 : 0.3, g: 0.2, e: 0 });
    part(() => { ell(bx + 4.6, 23.4, 1.4, 1.4, DARK, 0.1); ell(bx + 10.8, 23.4, 1.4, 1.4, RED, hit && f % 4 < 2 ? 0.3 : -0.2); });
    line(bx + 1, 13, bx + 6, 13, LEMON.r[21]);
    if (hit && f % 4 < 2) {
      spark(bx - 2, 11, 6, RED.r[15], LEMON.r[20]);
      line(bx - 5, 17, bx - 2.6, 17, RED.r[12], 2); line(bx - 4.4, 22, bx - 2, 21, RED.r[12], 2);
      spark(31, 60, 6, LEMON.r[18], W);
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
return metal_detector_hi;
}
]);
