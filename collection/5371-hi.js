window.pixelBatch("5371-hi",[
function(){
const flower_footsteps_hi = (() => {
  // 足跡に咲く花道　12fps・48コマ
  const Z = 2.14, SHIFT = -1;
  const S = 164, OX = (S - 70 * Z) / 2, OY = OX + SHIFT, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return pack(r + 0.5 | 0, g + 0.5 | 0, u + 0.5 | 0);
  }
  // 暗→明の色指定を多段階の階調にする
  function R(s, n = 13) {
    const src = s.split(" ").map(h => C("#" + h)), ramp = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      ramp[i] = mix(src[k], src[k + 1], f - k);
    }
    return ramp;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)] * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lit(nx, ny, nz) { return cl((-0.46 * nx - 0.56 * ny + 0.69 * nz) * 0.7 + 0.27); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const screen = { d: out, x0: S, y0: S, x1: -1, y1: -1 };
  const pool = [];
  let T = screen;
  function put(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function col(m, v, lx, ly, x, y, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, lx, ly, x, y, a, b) : pick(m, v, x, y);
  }
  // 以下の図形はすべて設計座標（0〜70）で指定する
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(S - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(S - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)), lx, ly, x, y, nx, ny);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
      const ox = lx - x0 - dx * t, oy = ly - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return 0;
      const side = ((lx - x0) * -dy + (ly - y0) * dx) / len;
      return col(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), lx, ly, x, y, t, side < 0 ? -Math.sqrt(d) : Math.sqrt(d));
    });
  }
  // 面取りつき多角形
  function poly(p, m, bev = 2) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length;
    let turn = 0;
    for (let i = 0; i < n; i++) turn += p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1];
    const E = p.map((q, i) => {
      const r = p[(i + 1) % n], ex = r[0] - q[0], ey = r[1] - q[1], l = Math.hypot(ex, ey) || 1, s = turn > 0 ? 1 : -1;
      return [q[0], q[1], ex, ey, ex * ex + ey * ey || 1, ey / l * s, -ex / l * s, r[1]];
    });
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > ly) !== (e[7] > ly) && lx < e[0] + e[2] * (ly - e[1]) / e[3]) inside = !inside;
        const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
        const ox = lx - e[0] - e[2] * t, oy = ly - e[1] - e[3] * t, q = ox * ox + oy * oy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best), k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit(bx * k, by * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const ax = Math.abs(lx - cx) - (hw - r), ay = Math.abs(ly - cy) - (hh - r);
      const ox = ax > 0 ? ax : 0, oy = ay > 0 ? ay : 0, o = Math.sqrt(ox * ox + oy * oy);
      const dist = r - o - Math.min(Math.max(ax, ay), 0);
      if (dist < 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o; ny = oy / o; } else if (ax > ay) nx = 1; else ny = 1;
      const k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit((lx < cx ? -nx : nx) * k, (ly < cy ? -ny : ny) * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  const px = lx => Math.round(OX + lx * Z), py = ly => Math.round(OY + ly * Z);
  // 画素単位の線。w は太さ（画素）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), h = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x - h + k, y - h + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) { line(lx, ly, lx, ly, c, w); }
  function spark(lx, ly, r, c, c2 = 0xffffffff) {
    const x = px(lx), y = py(ly);
    for (let k = 1; k <= r; k++) {
      const q = k > r / 2 ? c : c2;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { put(x - k, y - k, c); put(x + k, y - k, c); put(x - k, y + k, c); put(x + k, y + k, c); }
    put(x, y, c2);
  }
  function ink(c) { return pack(14 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.19 | 0, 22 + ((c >> 16) & 255) * 0.25 | 0); }
  // 層を重ねる。edge: undefined=周囲色を沈めた縁取り / 色 / null=縁なし
  function merge(L, edge) {
    const base = T, s = L.d;
    if (L.x1 < 0) return;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(S - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(S - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        if (s[i]) base.d[i] = s[i];
        else if (edge !== null) {
          const n = s[i - S] || s[i - 1] || s[i + 1] || s[i + S];
          if (n) base.d[i] = edge === undefined ? ink(n) : edge;
        }
      }
    }
    if (x0 < base.x0) base.x0 = x0;
    if (x1 > base.x1) base.x1 = x1;
    if (y0 < base.y0) base.y0 = y0;
    if (y1 > base.y1) base.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function part(fn, edge) {
    const base = T, L = pool.pop() || newLayer();
    T = L; fn(); T = base;
    merge(L, edge);
    wipe(L);
    pool.push(L);
  }
  // 動かない（または形の変わらない）部品は一度だけ描いて使い回す
  function sprite(fn) {
    const base = T, L = newLayer();
    T = L; fn(); T = base;
    const w = Math.max(0, L.x1 - L.x0 + 1), h = Math.max(0, L.y1 - L.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = L.d[(L.y0 + j) * S + L.x0 + i];
    return { x: L.x0, y: L.y0, w, h, d };
  }
  function stamp(p, dx = 0, dy = 0) {
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
      const c = p.d[j * p.w + i];
      if (c) put(p.x + i + dx, p.y + j + dy, c);
    }
  }
  // 行ごと・列ごとにずらして重ねる（布や水のなびき）
  function stampRows(p, shift, dy = 0) {
    for (let j = 0; j < p.h; j++) {
      const dx = shift(p.y + j);
      for (let i = 0; i < p.w; i++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  function stampCols(p, shift, dx = 0) {
    for (let i = 0; i < p.w; i++) {
      const dy = shift(p.x + i);
      for (let j = 0; j < p.h; j++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  // 設計座標(cx,cy)を支点に回転し、画素(dx,dy)ずらして重ねる
  function stampRot(p, a, cx, cy, dx = 0, dy = 0) {
    const ox = OX + cx * Z, oy = OY + cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = p.x + (k & 1 ? p.w : 0) - ox, v = p.y + (k & 2 ? p.h : 0) - oy;
      const x = ox + dx + u * ca - v * sa, y = oy + dy + u * sa + v * ca;
      ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y);
    }
    for (let y = Math.floor(ay); y <= by; y++) for (let x = Math.floor(ax); x <= bx; x++) {
      const u = x + 0.5 - ox - dx, v = y + 0.5 - oy - dy;
      const i = Math.floor(ox + u * ca + v * sa) - p.x, j = Math.floor(oy - u * sa + v * ca) - p.y;
      if (i >= 0 && j >= 0 && i < p.w && j < p.h && p.d[j * p.w + i]) put(x, y, p.d[j * p.w + i]);
    }
  }

  const STEPS = [[27, 61, -0.1], [45, 51, 0.25], [36, 38, -0.35], [47, 25, 0.15], [30, 17, -0.6], [19, 29, -0.95]];
  const FLOWERS = [[15, 57, 0], [57, 54, 1], [21, 42, 2], [58, 30, 3], [41, 12, 4], [12, 20, 5]];
  const PET = [
    R("781c50 c8387c ff6fa8 ffb0d0 ffe4f0", 12), R("8a5408 c88a0c ffc93c ffe98a fff8d0", 12), R("402888 6a48c8 9c78f0 cdb4ff f0e8ff", 12),
    R("8a84a8 c8c0dc eeeaf8 ffffff ffffff", 12), R("8a2414 d0482c ff7a4c ffb090 ffe4d4", 12), R("14488c 2874c8 4aa4f0 a0d8ff e8f8ff", 12)
  ];
  const LEAF = R("143a22 2f7a38 56b447 a4e45c e0ffa8", 10);
  const HEART = R("8a4a08 c87a0c ffc020 fff080 fffcd8", 10), HEART2 = R("5a240c 8a3c14 c8641c f0983c ffc880", 10);
  const GLOW = [R("fff0a0 fff8c0 ffffff", 6), R("f0b830 ffe060 fff8c0", 6), R("d88020 f0a830 ffe060", 6)];
  const SIZES = [0.35, 0.7, 1.15, 1, 0.75, 0.45];
  const bloom = FLOWERS.map(([, , i]) => SIZES.map(size => sprite(() => {
    const x = 35, y = 30, col = PET[i];
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2 + i * 0.4, ca = Math.cos(a), sa = Math.sin(a);
        part(() => {
          ell(x + ca * 4.3 * size, y + sa * 4.3 * size, 3.4 * size, 3.4 * size, (v, lx, ly, sx, sy) => {
            const d = Math.hypot(lx - x, ly - y) / (7.7 * size);
            return pick(col, v * 0.55 + d * 0.62 - 0.15, sx, sy);
          });
          line(x + ca * 2.4 * size, y + sa * 2.4 * size, x + ca * 5 * size, y + sa * 5 * size, col[4]);
        }, col[1]);
      }
    });
    part(() => {
      ell(x, y, 2.5 * size, 2.5 * size, (v, lx, ly, sx, sy) => pick(i === 1 ? HEART2 : HEART, v + ((sx + sy) % 4 < 2 ? 0.1 : -0.14), sx, sy));
    }, i === 1 ? HEART2[0] : C("#8a4a18"));
  })));
  function scene(f) {
    STEPS.forEach(([x, y, a], i) => {
      const age = (f - i * 8 + 48) % 48;
      if (age >= 30) return;
      const c = Math.cos(a), s = Math.sin(a);
      const pal = GLOW[age < 4 ? 0 : age < 16 ? 1 : 2];
      const oval = (ox, oy, rx, ry) => {
        const wx = x + ox * c - oy * s, wy = y + ox * s + oy * c;
        area(wx - 6, wy - 6, wx + 6, wy + 6, (p, q, sx, sy) => {
          const u = (p - wx) * c + (q - wy) * s, v = -(p - wx) * s + (q - wy) * c;
          const d = Math.hypot(u / rx, v / ry);
          if (d > 1) return 0;
          if (age >= 23 && ((sx >> 1) + (sy >> 1)) % 2 === 0) return 0;
          return pick(pal, 1.05 - d * d * 0.9 - (u + v) * 0.03, sx, sy);
        });
      };
      part(() => { oval(0, -2.5, 3.9, 4.9); oval(0, 5, 2.9, 2.9); }, age < 23 ? C("#b8741c") : null);
      for (let k = 0; k < 8; k++) {
        const b = k * TAU / 8 + i, r = 7.4 + Math.sin(f * 0.8 + k) * 0.8;
        if (age < 18 && (k + (f >> 1)) % 3 === 0) dot(x + Math.cos(b) * r * 0.85, y + Math.sin(b) * r, C("#ffd040"), 2);
      }
      if (age < 8) spark(x + 6, y - 6, age < 4 ? 8 : 5, C("#ffd93d"));
    });
    FLOWERS.forEach(([x, y, i]) => {
      const age = (f - i * 8 - 5 + 96) % 48;
      if (age >= 40) return;
      const k = age < 2 ? 0 : age < 4 ? 1 : age < 6 ? 2 : age < 32 ? 3 : age < 36 ? 4 : 5;
      const size = SIZES[k], sway = Math.sin(f * TAU / 24 + i);
      part(() => {
        cap(x, y + 1, x + 1.4, y + 2 + 6.4 * size, 0.8, 0.8, LEAF);
        for (const [y0, dx, dy] of [[6, -5.4, 4], [7, 6.6, 5]]) {
          cap(x + 0.6, y + y0 * size, x + dx * 0.55 * size, y + (y0 + dy) / 2 * size - 0.4, 0.5, 1.9 * size, LEAF);
          cap(x + dx * 0.55 * size, y + (y0 + dy) / 2 * size - 0.4, x + dx * size, y + dy * size, 1.9 * size, 0.3, LEAF);
          line(x + 0.6, y + y0 * size, x + dx * 0.85 * size, y + dy * size + 0.1, LEAF[8]);
        }
      }, C("#24442c"));
      stamp(bloom[i][k], Math.round((x + sway - 35) * Z), Math.round((y - 30) * Z));
    });
    for (let i = 0; i < 18; i++) {
      const p = ((f + i * 13) % 48) / 48;
      if (p > 0.85) continue;
      const src = FLOWERS[i % 6], col = PET[i % 6];
      const x = src[0] + Math.sin(p * TAU + i) * 4 + p * 6 * (i % 2 ? 1 : -1), y = src[1] - 3 - p * 9;
      if (p < 0.55) {
        const a = p * 14 + i;
        part(() => cap(x, y, x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 1, 0.5, col[7 + (i % 3) * 2]), col[2]);
      } else dot(x, y, col[7], 2);
    }
    for (const [x, y, ph] of [[35, 50, 0], [52, 41, 3], [9, 38, 6], [49, 63, 9]]) {
      const k = (f + ph * 4) % 24;
      if (k < 8) spark(x, y, k < 2 || k > 5 ? 3 : 6, C("#ffd93d"), C("#fff8c0"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);
    T = screen;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flower_footsteps_hi;
},
function(){
const paver_machine_hi = (() => {
  // 舗装を敷く仕上げ機　12fps・48コマ
  const Z = 2.2, SHIFT = -2;
  const S = 164, OX = (S - 70 * Z) / 2, OY = OX + SHIFT, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return pack(r + 0.5 | 0, g + 0.5 | 0, u + 0.5 | 0);
  }
  // 暗→明の色指定を多段階の階調にする
  function R(s, n = 13) {
    const src = s.split(" ").map(h => C("#" + h)), ramp = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      ramp[i] = mix(src[k], src[k + 1], f - k);
    }
    return ramp;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)] * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lit(nx, ny, nz) { return cl((-0.46 * nx - 0.56 * ny + 0.69 * nz) * 0.7 + 0.27); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const screen = { d: out, x0: S, y0: S, x1: -1, y1: -1 };
  const pool = [];
  let T = screen;
  function put(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function col(m, v, lx, ly, x, y, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, lx, ly, x, y, a, b) : pick(m, v, x, y);
  }
  // 以下の図形はすべて設計座標（0〜70）で指定する
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(S - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(S - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)), lx, ly, x, y, nx, ny);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
      const ox = lx - x0 - dx * t, oy = ly - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return 0;
      const side = ((lx - x0) * -dy + (ly - y0) * dx) / len;
      return col(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), lx, ly, x, y, t, side < 0 ? -Math.sqrt(d) : Math.sqrt(d));
    });
  }
  // 面取りつき多角形
  function poly(p, m, bev = 2) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length;
    let turn = 0;
    for (let i = 0; i < n; i++) turn += p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1];
    const E = p.map((q, i) => {
      const r = p[(i + 1) % n], ex = r[0] - q[0], ey = r[1] - q[1], l = Math.hypot(ex, ey) || 1, s = turn > 0 ? 1 : -1;
      return [q[0], q[1], ex, ey, ex * ex + ey * ey || 1, ey / l * s, -ex / l * s, r[1]];
    });
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > ly) !== (e[7] > ly) && lx < e[0] + e[2] * (ly - e[1]) / e[3]) inside = !inside;
        const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
        const ox = lx - e[0] - e[2] * t, oy = ly - e[1] - e[3] * t, q = ox * ox + oy * oy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best), k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit(bx * k, by * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const ax = Math.abs(lx - cx) - (hw - r), ay = Math.abs(ly - cy) - (hh - r);
      const ox = ax > 0 ? ax : 0, oy = ay > 0 ? ay : 0, o = Math.sqrt(ox * ox + oy * oy);
      const dist = r - o - Math.min(Math.max(ax, ay), 0);
      if (dist < 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o; ny = oy / o; } else if (ax > ay) nx = 1; else ny = 1;
      const k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit((lx < cx ? -nx : nx) * k, (ly < cy ? -ny : ny) * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  const px = lx => Math.round(OX + lx * Z), py = ly => Math.round(OY + ly * Z);
  // 画素単位の線。w は太さ（画素）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), h = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x - h + k, y - h + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) { line(lx, ly, lx, ly, c, w); }
  function spark(lx, ly, r, c, c2 = 0xffffffff) {
    const x = px(lx), y = py(ly);
    for (let k = 1; k <= r; k++) {
      const q = k > r / 2 ? c : c2;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { put(x - k, y - k, c); put(x + k, y - k, c); put(x - k, y + k, c); put(x + k, y + k, c); }
    put(x, y, c2);
  }
  function ink(c) { return pack(14 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.19 | 0, 22 + ((c >> 16) & 255) * 0.25 | 0); }
  // 層を重ねる。edge: undefined=周囲色を沈めた縁取り / 色 / null=縁なし
  function merge(L, edge) {
    const base = T, s = L.d;
    if (L.x1 < 0) return;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(S - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(S - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        if (s[i]) base.d[i] = s[i];
        else if (edge !== null) {
          const n = s[i - S] || s[i - 1] || s[i + 1] || s[i + S];
          if (n) base.d[i] = edge === undefined ? ink(n) : edge;
        }
      }
    }
    if (x0 < base.x0) base.x0 = x0;
    if (x1 > base.x1) base.x1 = x1;
    if (y0 < base.y0) base.y0 = y0;
    if (y1 > base.y1) base.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function part(fn, edge) {
    const base = T, L = pool.pop() || newLayer();
    T = L; fn(); T = base;
    merge(L, edge);
    wipe(L);
    pool.push(L);
  }
  // 動かない（または形の変わらない）部品は一度だけ描いて使い回す
  function sprite(fn) {
    const base = T, L = newLayer();
    T = L; fn(); T = base;
    const w = Math.max(0, L.x1 - L.x0 + 1), h = Math.max(0, L.y1 - L.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = L.d[(L.y0 + j) * S + L.x0 + i];
    return { x: L.x0, y: L.y0, w, h, d };
  }
  function stamp(p, dx = 0, dy = 0) {
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
      const c = p.d[j * p.w + i];
      if (c) put(p.x + i + dx, p.y + j + dy, c);
    }
  }
  // 行ごと・列ごとにずらして重ねる（布や水のなびき）
  function stampRows(p, shift, dy = 0) {
    for (let j = 0; j < p.h; j++) {
      const dx = shift(p.y + j);
      for (let i = 0; i < p.w; i++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  function stampCols(p, shift, dx = 0) {
    for (let i = 0; i < p.w; i++) {
      const dy = shift(p.x + i);
      for (let j = 0; j < p.h; j++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  // 設計座標(cx,cy)を支点に回転し、画素(dx,dy)ずらして重ねる
  function stampRot(p, a, cx, cy, dx = 0, dy = 0) {
    const ox = OX + cx * Z, oy = OY + cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = p.x + (k & 1 ? p.w : 0) - ox, v = p.y + (k & 2 ? p.h : 0) - oy;
      const x = ox + dx + u * ca - v * sa, y = oy + dy + u * sa + v * ca;
      ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y);
    }
    for (let y = Math.floor(ay); y <= by; y++) for (let x = Math.floor(ax); x <= bx; x++) {
      const u = x + 0.5 - ox - dx, v = y + 0.5 - oy - dy;
      const i = Math.floor(ox + u * ca + v * sa) - p.x, j = Math.floor(oy - u * sa + v * ca) - p.y;
      if (i >= 0 && j >= 0 && i < p.w && j < p.h && p.d[j * p.w + i]) put(x, y, p.d[j * p.w + i]);
    }
  }

  const YL = R("5a3404 8a5a08 c98a0c f5b81c ffd93d fff29a fffbd8", 18);
  const ASPH = R("100e18 1c1a28 2a2838 34324a 4c4a62 6a687e 8e8ca6 b4b2c8", 16);
  const SOIL = R("5a4430 8a7658 a89274 d0c0a0 ece0c4", 12);
  const STEEL = R("2d3144 59607a 8e97b0 c3cbdc eef2fa ffffff", 14);
  const DARK = R("0c0e18 171a2a 2d3144 4c5268 767e98", 10);
  const RED = R("5a0c18 8c1c2c ff6a48 ffd0b0", 8);
  const SKIN = R("9a5440 d88a64 f5b488 ffd6ae", 8), GRN = R("10402c 1c6440 2e8a5a 54b47c", 8);
  const paint = (base = 0.55) => (v, lx, ly, x, y) => pick(YL, base + (v - 0.76) * 1.25 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.1 - (ly - 42) / 140 + (h2(x, y) > 0.988 ? -0.24 : 0), x, y);
  const rivets = list => { for (const [x, y] of list) { dot(x, y, YL[3], 2); dot(x - 0.3, y - 0.3, YL[17]); } };
  const rear = sprite(() => {
    part(() => {
      box(17, 48, 9, 9, STEEL[3], 0.8, 1.4);
      box(17, 48, 9, 2.6, paint(0.7), 0.5, 0.8);
      poly([[13, 54], [27, 54], [29, 59.4], [13, 59.4]], (v, lx, ly, x, y) => pick(STEEL, ly < 55 ? 0.92 : ly > 57.6 ? 0.22 : 0.56 + (Math.sin(lx * 3) > 0.7 ? -0.14 : 0), x, y), 1);
      cap(24, 46, 18, 50.4, 0.9, 0.9, STEEL);
      cap(25.4, 47.4, 19.4, 51.8, 0.7, 0.7, STEEL[3]);
    });
    part(() => {
      poly([[46, 40], [51, 30], [67, 33], [64, 50], [48, 52]], (v, lx, ly, x, y) => paint(ly < 37 + (lx - 51) * 0.18 ? 0.7 : ly > 47 ? 0.36 : 0.54)(v, lx, ly, x, y), 2.2);
      line(51, 31, 66.4, 34, YL[17], 2);
      for (const x of [55.6, 60.4]) { line(x, 36 + (x - 55) * 0.2, x - 1, 50, YL[4], 2); line(x + 0.8, 36 + (x - 55) * 0.2, x - 0.2, 50, YL[14]); }
      rivets([[50, 39], [63, 37.6], [62, 47], [50, 49]]);
    });
  });
  const load = sprite(() => part(() => {
    for (const [x, y] of [[52, 31], [55, 31.4], [58, 32.4], [61, 32.6], [64, 33.6], [53.6, 30], [59.6, 31], [56.6, 29.8]]) {
      ell(x, y - 0.6, 2.7, 2.4, (v, lx, ly, sx, sy) => pick(ASPH, v * 0.5 + (h2(sx, sy) - 0.6) * 0.4, sx, sy));
    }
  }));
  const main = sprite(() => {
    part(() => {
      box(23, 36, 25, 14.2, paint(0.56), 1.4, 2);
      box(27, 39.6, 12.4, 6.8, DARK[4], 1, 0);
      for (let x = 28.2; x < 39; x += 1.9) { line(x, 40.6, x, 45.2, DARK[0], 2); line(x + 0.8, 40.6, x + 0.8, 45.2, DARK[8]); }
      for (let x = 23.2; x < 47.6; x += 0.45) {
        const stripe = ((x + 47) % 6) < 3;
        for (let y = 47.2; y < 49.8; y += 0.45) dot(x, y, ((x + y + 47) % 5) < 2.5 ? C("#251728") : YL[stripe ? 13 : 12]);
      }
      ell(43, 41.4, 2.3, 2.3, STEEL);
      ell(43, 41.4, 1.6, 1.6, RED);
      rivets([[24.6, 38], [46.4, 38], [46.4, 45]]);
    });
    part(() => {
      box(29, 16.6, 2.2, 20, STEEL, 0.8, 1); box(45, 18, 2.2, 18.6, STEEL, 0.8, 1);
    });
    part(() => { box(25, 13, 25.4, 5.2, paint(0.66), 1.6, 1.8); rivets([[27, 15.6], [48.4, 15.6]]); });
    part(() => {
      box(32, 26, 6.6, 10.4, GRN, 1.8, 1.6);
      box(33, 30, 7, 3.2, R("c06808 ffb020 ffd860", 6), 0.8, 0.8);
      line(33, 33.6, 40, 33.6, C("#fff29a"), 2);
      ell(35.2, 23, 3.7, 3.7, SKIN);
      box(37, 23, 1.2, 1.8, C("#251728"), 0.4, 0);
      line(36.6, 25.6, 38.2, 25.4, SKIN[0]);
      ell(35.2, 20.8, 4.3, 2.9, paint(0.7));
      box(33.6, 21.6, 8.6, 1.3, YL, 0.5, 0.5);
      cap(36.6, 29.4, 42, 32, 1.3, 1.1, GRN);
      ell(42.4, 32.2, 1.3, 1.3, SKIN);
      cap(42.4, 30, 44.2, 36, 0.8, 0.8, DARK);
      ell(42.4, 30, 1.2, 1.2, DARK);
    });
  });
  const lamps = [false, true].map(on => sprite(() => part(() => {
    box(44.4, 11.4, 3.4, 2, DARK, 0.4, 0.5);
    ell(46, 9.8, 3.1, 3.1, on ? R("c85808 f07818 ffa02a ffd860 fff29a ffffff", 10) : R("5a2408 8a3c14 b85a18 e0802a f0a860", 10));
    dot(44.8, 8.6, on ? 0xffffffff : C("#ffd0a0"), 2);
  })));
  const track = sprite(() => part(() => cap(32, 55, 59, 55, 6.7, 6.7, (v, lx, ly, x, y) => pick(DARK, v * 0.75 + (h2(x, y) - 0.5) * 0.1, x, y))));
  function scene(f) {
    const shake = f % 4 < 2 ? 0 : 1;
    part(() => {
      area(2, 54.6, 25, 61.6, (x, y, sx, sy) => {
        if (x > 22 + (y - 55) * 0.5) return 0;
        const n = h2(sx, sy);
        let s = y < 55.8 ? 0.6 : y > 59 ? 0.08 : 0.22 - (y - 56) * 0.02;
        s += n > 0.93 ? 0.34 : n < 0.1 ? -0.14 : (vn(sx * 0.4, sy * 0.4) - 0.5) * 0.2;
        return pick(ASPH, s, sx, sy);
      });
    });
    part(() => {
      area(3, 62, 66, 66.4, (x, y, sx, sy) => {
        const u = sx + f * 3, n = h2(u % 144, sy);
        return pick(SOIL, y < 62.8 ? 0.86 : 0.5 - (y - 63) * 0.08 + (n > 0.9 ? 0.34 : n < 0.12 ? -0.3 : 0), sx, sy);
      });
    });
    stamp(rear, 0, shake);
    stamp(load, 0, shake);
    stamp(main);
    const on = f % 12 < 6;
    stamp(lamps[on ? 1 : 0]);
    if (on) for (const [x0, y0, x1, y1] of [[51, 8, 54.4, 5.8], [51.4, 11.6, 55, 12.8], [40.6, 8, 37.6, 5.8], [46, 5, 46, 2.4]]) line(x0, y0, x1, y1, C("#ffb020"), 2);
    stamp(track);
    part(() => {
      const a = f * TAU / 12;
      for (let x = 33; x <= 59.1; x += 8.6) {
        ell(x, 55, 3.5, 3.5, STEEL);
        ell(x, 55, 2.3, 2.3, STEEL[3]);
        for (let k = 0; k < 3; k++) line(x, 55, x + Math.cos(a + k * TAU / 3) * 2.3, 55 + Math.sin(a + k * TAU / 3) * 2.3, STEEL[10], 2);
        ell(x, 55, 0.9, 0.9, DARK[3]);
      }
      for (let x = 27 + ((48 - f) % 4) * 0.8; x <= 64; x += 3.2) {
        box(x, 48.2, 1.7, 1.6, STEEL[6], 0.3, 0); box(x, 60.4, 1.7, 1.6, STEEL[4], 0.3, 0);
      }
    }, null);
    for (let i = 0; i < 5; i++) {
      const p = ((f + i * 9.6) % 24) / 24;
      if (p >= 0.9) continue;
      const x = 7 + i * 3.6 + Math.sin(p * TAU + i) * 1.5, y = 51 - p * 25;
      const r = 1.6 + Math.sin(p * Math.PI) * 2.5;
      const steam = (v, lx, ly, sx, sy) => p > 0.66 && ((sx + sy) & 1) ? 0 : pick(R_STEAM, v * 0.7 + 0.34, sx, sy);
      part(() => { ell(x, y, r, r * 0.85, steam); ell(x + r * 0.7, y + 0.6, r * 0.6, r * 0.55, steam); }, p < 0.6 ? C("#7a7e9c") : null);
    }
  }
  const R_STEAM = R("9ca0bc b4b8d0 dfe3f2 ffffff", 10);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);
    T = screen;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paver_machine_hi;
},
function(){
const tiller_hi = (() => {
  // 歩行型の耕運機　12fps・48コマ
  const Z = 2.2, SHIFT = 0;
  const S = 164, OX = (S - 70 * Z) / 2, OY = OX + SHIFT, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return pack(r + 0.5 | 0, g + 0.5 | 0, u + 0.5 | 0);
  }
  // 暗→明の色指定を多段階の階調にする
  function R(s, n = 13) {
    const src = s.split(" ").map(h => C("#" + h)), ramp = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      ramp[i] = mix(src[k], src[k + 1], f - k);
    }
    return ramp;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)] * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lit(nx, ny, nz) { return cl((-0.46 * nx - 0.56 * ny + 0.69 * nz) * 0.7 + 0.27); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const screen = { d: out, x0: S, y0: S, x1: -1, y1: -1 };
  const pool = [];
  let T = screen;
  function put(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function col(m, v, lx, ly, x, y, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, lx, ly, x, y, a, b) : pick(m, v, x, y);
  }
  // 以下の図形はすべて設計座標（0〜70）で指定する
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(S - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(S - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)), lx, ly, x, y, nx, ny);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
      const ox = lx - x0 - dx * t, oy = ly - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return 0;
      const side = ((lx - x0) * -dy + (ly - y0) * dx) / len;
      return col(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), lx, ly, x, y, t, side < 0 ? -Math.sqrt(d) : Math.sqrt(d));
    });
  }
  // 面取りつき多角形
  function poly(p, m, bev = 2) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length;
    let turn = 0;
    for (let i = 0; i < n; i++) turn += p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1];
    const E = p.map((q, i) => {
      const r = p[(i + 1) % n], ex = r[0] - q[0], ey = r[1] - q[1], l = Math.hypot(ex, ey) || 1, s = turn > 0 ? 1 : -1;
      return [q[0], q[1], ex, ey, ex * ex + ey * ey || 1, ey / l * s, -ex / l * s, r[1]];
    });
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > ly) !== (e[7] > ly) && lx < e[0] + e[2] * (ly - e[1]) / e[3]) inside = !inside;
        const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
        const ox = lx - e[0] - e[2] * t, oy = ly - e[1] - e[3] * t, q = ox * ox + oy * oy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best), k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit(bx * k, by * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const ax = Math.abs(lx - cx) - (hw - r), ay = Math.abs(ly - cy) - (hh - r);
      const ox = ax > 0 ? ax : 0, oy = ay > 0 ? ay : 0, o = Math.sqrt(ox * ox + oy * oy);
      const dist = r - o - Math.min(Math.max(ax, ay), 0);
      if (dist < 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o; ny = oy / o; } else if (ax > ay) nx = 1; else ny = 1;
      const k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit((lx < cx ? -nx : nx) * k, (ly < cy ? -ny : ny) * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  const px = lx => Math.round(OX + lx * Z), py = ly => Math.round(OY + ly * Z);
  // 画素単位の線。w は太さ（画素）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), h = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x - h + k, y - h + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) { line(lx, ly, lx, ly, c, w); }
  function spark(lx, ly, r, c, c2 = 0xffffffff) {
    const x = px(lx), y = py(ly);
    for (let k = 1; k <= r; k++) {
      const q = k > r / 2 ? c : c2;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { put(x - k, y - k, c); put(x + k, y - k, c); put(x - k, y + k, c); put(x + k, y + k, c); }
    put(x, y, c2);
  }
  function ink(c) { return pack(14 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.19 | 0, 22 + ((c >> 16) & 255) * 0.25 | 0); }
  // 層を重ねる。edge: undefined=周囲色を沈めた縁取り / 色 / null=縁なし
  function merge(L, edge) {
    const base = T, s = L.d;
    if (L.x1 < 0) return;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(S - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(S - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        if (s[i]) base.d[i] = s[i];
        else if (edge !== null) {
          const n = s[i - S] || s[i - 1] || s[i + 1] || s[i + S];
          if (n) base.d[i] = edge === undefined ? ink(n) : edge;
        }
      }
    }
    if (x0 < base.x0) base.x0 = x0;
    if (x1 > base.x1) base.x1 = x1;
    if (y0 < base.y0) base.y0 = y0;
    if (y1 > base.y1) base.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function part(fn, edge) {
    const base = T, L = pool.pop() || newLayer();
    T = L; fn(); T = base;
    merge(L, edge);
    wipe(L);
    pool.push(L);
  }
  // 動かない（または形の変わらない）部品は一度だけ描いて使い回す
  function sprite(fn) {
    const base = T, L = newLayer();
    T = L; fn(); T = base;
    const w = Math.max(0, L.x1 - L.x0 + 1), h = Math.max(0, L.y1 - L.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = L.d[(L.y0 + j) * S + L.x0 + i];
    return { x: L.x0, y: L.y0, w, h, d };
  }
  function stamp(p, dx = 0, dy = 0) {
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
      const c = p.d[j * p.w + i];
      if (c) put(p.x + i + dx, p.y + j + dy, c);
    }
  }
  // 行ごと・列ごとにずらして重ねる（布や水のなびき）
  function stampRows(p, shift, dy = 0) {
    for (let j = 0; j < p.h; j++) {
      const dx = shift(p.y + j);
      for (let i = 0; i < p.w; i++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  function stampCols(p, shift, dx = 0) {
    for (let i = 0; i < p.w; i++) {
      const dy = shift(p.x + i);
      for (let j = 0; j < p.h; j++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  // 設計座標(cx,cy)を支点に回転し、画素(dx,dy)ずらして重ねる
  function stampRot(p, a, cx, cy, dx = 0, dy = 0) {
    const ox = OX + cx * Z, oy = OY + cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = p.x + (k & 1 ? p.w : 0) - ox, v = p.y + (k & 2 ? p.h : 0) - oy;
      const x = ox + dx + u * ca - v * sa, y = oy + dy + u * sa + v * ca;
      ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y);
    }
    for (let y = Math.floor(ay); y <= by; y++) for (let x = Math.floor(ax); x <= bx; x++) {
      const u = x + 0.5 - ox - dx, v = y + 0.5 - oy - dy;
      const i = Math.floor(ox + u * ca + v * sa) - p.x, j = Math.floor(oy - u * sa + v * ca) - p.y;
      if (i >= 0 && j >= 0 && i < p.w && j < p.h && p.d[j * p.w + i]) put(x, y, p.d[j * p.w + i]);
    }
  }

  const RD = R("3c0818 6d1027 a4172f d0292f ee4a38 ff8466 ffd0c0", 18);
  const STEEL = R("20243a 3c4258 6a728c a4acc4 e4e8f4 ffffff", 14);
  const BLK = R("0c0a14 14121e 2a2838 4c4a62 767490", 10);
  const DIRT = R("1c0c10 341a14 4c2818 6e3c24 9a6038 c08450", 14);
  const DRY = R("6a4428 8a5c38 a8743f d0a064 ecc890", 12);
  const LEAF = R("1f5a30 56b447 a4e45c", 6);
  const panel = (ramp, base) => (v, lx, ly, x, y) => pick(ramp, base + (v - 0.76) * 1.2 + (h2(x, y) - 0.5) * 0.04, x, y);
  const frame = sprite(() => {
    part(() => {
      cap(34, 36, 14, 18, 1.7, 1.7, STEEL);
      cap(14, 18, 7, 18, 1.7, 1.7, STEEL);
      cap(10.4, 18, 5.6, 18, 2.7, 2.7, (v, lx, ly, x, y, t) => pick(BLK, v * 0.8 + ((t * 7 | 0) % 2 ? -0.16 : 0.08), x, y));
      cap(32, 43, 18, 24, 1.3, 1.3, STEEL);
      line(9, 15, 14, 15, STEEL[7], 2); line(14, 15, 19, 22, BLK[3], 2);
      ell(9, 14.6, 1.2, 1.2, RD);
      for (const [x, y] of [[14, 18], [18, 24], [33, 36]]) { ell(x, y, 1.3, 1.3, STEEL); dot(x, y, STEEL[2], 2); }
    });
  });
  const engine = sprite(() => {
    part(() => {
      poly([[28, 47], [29, 43], [37, 40], [49, 41], [53, 49], [50, 50.4], [45, 45], [34, 45]], panel(RD, 0.54), 1.6);
      line(30, 43.6, 37, 41, RD[13]); line(37, 41, 48, 41.8, RD[13]);
    });
    part(() => {
      box(34, 30, 19, 12, STEEL[5], 1, 1);
      for (let y = 30.6; y < 41.6; y += 2.2) box(33.4, y, 19.6, 1.3, (v, lx, ly, x, sy) => pick(STEEL, lx < 39 ? 0.8 : 0.56 - (lx - 40) / 60, x, sy), 0.4, 0);
      ell(49, 36, 5.7, 5.7, panel(RD, 0.54));
      ell(49, 36, 3.9, 3.9, RD[4]);
      ell(49, 36, 2.4, 2.4, STEEL);
    });
    part(() => {
      poly([[33, 29.4], [34, 22], [38, 19], [49, 19], [53, 23], [53, 29.4]], (v, lx, ly, x, y) => panel(RD, 0.72 - (ly - 19) / 26 - (lx - 33) / 90)(v, lx, ly, x, y), 2.4);
      line(37, 21, 45, 20.8, RD[17], 2); line(46.6, 21, 48.4, 22.2, RD[15]);
      box(36, 25, 12.4, 2.4, R("b0a890 fff6e0 ffffff", 6), 0.6, 0.6);
      for (let x = 37.4; x < 47; x += 2.4) line(x, 25.8, x + 1, 25.8, RD[4], 2);
      for (const x of [35, 50.6]) { dot(x, 28, RD[3], 2); dot(x - 0.3, 27.7, RD[15]); }
      box(40, 15, 6.4, 4.4, BLK, 1, 1.2); line(40.4, 15.6, 45.8, 15.6, BLK[9]);
    });
    part(() => {
      box(55, 24, 5, 13.4, (v, lx, ly, x, y) => pick(STEEL, (ly % 3 < 1 ? 0.14 : lx < 57 ? 0.66 : 0.42) + (v - 0.76), x, y), 1.4, 1.4);
      box(52, 32, 4, 3, STEEL[5], 0.5, 0.8);
      box(56, 19.6, 3, 4.6, BLK, 0.8, 1);
    });
  });
  const rotor = sprite(() => part(() => {
    for (let k = 0; k < 6; k++) {
      const b = k * TAU / 6;
      const mx = 40 + Math.cos(b) * 8, my = 53 + Math.sin(b) * 8;
      const ex = 40 + Math.cos(b + 0.6) * 12.2, ey = 53 + Math.sin(b + 0.6) * 12.2;
      cap(40, 53, mx, my, 1.8, 1.5, STEEL);
      cap(mx, my, ex, ey, 1.5, 0.4, STEEL);
    }
    ell(40, 53, 3.8, 3.8, STEEL);
    ell(40, 53, 1.5, 1.5, R("8a5008 f0bd3c fff0a0", 6));
  }));
  function scene(f) {
    const shake = f % 4 < 2 ? 0 : 1;
    part(() => {
      for (let x = px(3); x <= px(67); x++) {
        const lx = (x + 0.5 - OX) / Z, tilled = lx < 40;
        const top = tilled ? 57 - Math.abs(Math.sin((lx + f) * Math.PI / 12)) * 4 : 58 - (lx > 52 && (lx % 6) < 2 ? 1 : 0);
        const u = tilled ? x + Math.round(f * Z) : x;
        for (let y = py(top), end = py(66.4); y <= end; y++) {
          const d = (y - OY) / Z - top, n = vn(u * 0.28, y * 0.28), m = h2(u % 211, y);
          if (tilled) put(x, y, pick(DIRT, (d < 1 ? 0.62 : 0.34 - d * 0.03) + (n - 0.5) * 0.7 + (m > 0.95 ? 0.24 : 0), x, y));
          else put(x, y, pick(DRY, (d < 1 ? 0.84 : 0.55 - d * 0.035) + (n - 0.5) * 0.36 + (m > 0.94 ? 0.3 : m < 0.08 ? -0.3 : 0), x, y));
        }
      }
    });
    for (let x = 56; x <= 66; x += 5) part(() => {
      cap(x, 57.6, x - 2.4, 52, 1, 0.3, LEAF); cap(x, 57.6, x + 2.2, 52.6, 1, 0.3, LEAF); cap(x, 57.6, x + 0.2, 53.6, 0.6, 0.3, LEAF);
    }, C("#24442c"));
    stamp(frame, 0, shake);
    stampRot(rotor, f * TAU / 12, 40, 53);
    stamp(engine, 0, shake);
    const b = f * TAU / 8, dy = shake / Z;
    line(49, 36 + dy, 49 + Math.cos(b) * 3.6, 36 + dy + Math.sin(b) * 3.6, C("#fff29a"), 2);
    dot(49, 36 + dy, STEEL[1], 2);
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 8) % 24) / 24;
      const r = 1.2 + p * 2.6;
      if (p < 0.85) part(() => {
        const smoke = (v, lx, ly, x, y) => p > 0.6 && ((x + y) & 1) ? 0 : pick(SMOKE, v * 0.75 + 0.25, x, y);
        ell(58 + p * 6, 17 - p * 11 + dy, r, r, smoke);
        ell(58 + p * 6 - r * 0.6, 17 - p * 11 + dy + r * 0.3, r * 0.6, r * 0.6, smoke);
      }, p < 0.6 ? C("#6a6e8c") : null);
    }
    for (let i = 0; i < 24; i++) {
      const p = ((f + i * 7) % 12) / 12;
      const x = 30 - p * (8 + (i % 5) * 4) - (i % 3) * 0.7, y = 57 - Math.sin(p * Math.PI) * (5 + (i % 4) * 3.5) - (i % 7) * 0.3;
      if (i < 14) {
        const w = i % 3 ? 2 : 2.8;
        part(() => poly([[x, y + 0.4], [x + w * 0.6, y - 0.3], [x + w, y + 1], [x + w * 0.5, y + 2.1], [x + 0.1, y + 1.7]], DIRT[i % 2 ? 6 : 8], 0), C("#2a1418"));
        dot(x + 0.5, y + 0.4, DIRT[12], 2);
      } else dot(x, y, DIRT[5 + i % 6], 2);
    }
  }
  const SMOKE = R("8a8ea8 a8acc4 d0d4e4 f4f6ff", 10);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);
    T = screen;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tiller_hi;
},
function(){
const mars_helicopter_hi = (() => {
  // 火星探査の小型回転翼機　12fps・48コマ
  const Z = 2.2, SHIFT = -2;
  const S = 164, OX = (S - 70 * Z) / 2, OY = OX + SHIFT, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return pack(r + 0.5 | 0, g + 0.5 | 0, u + 0.5 | 0);
  }
  // 暗→明の色指定を多段階の階調にする
  function R(s, n = 13) {
    const src = s.split(" ").map(h => C("#" + h)), ramp = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      ramp[i] = mix(src[k], src[k + 1], f - k);
    }
    return ramp;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)] * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lit(nx, ny, nz) { return cl((-0.46 * nx - 0.56 * ny + 0.69 * nz) * 0.7 + 0.27); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const screen = { d: out, x0: S, y0: S, x1: -1, y1: -1 };
  const pool = [];
  let T = screen;
  function put(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function col(m, v, lx, ly, x, y, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, lx, ly, x, y, a, b) : pick(m, v, x, y);
  }
  // 以下の図形はすべて設計座標（0〜70）で指定する
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(S - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(S - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)), lx, ly, x, y, nx, ny);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
      const ox = lx - x0 - dx * t, oy = ly - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return 0;
      const side = ((lx - x0) * -dy + (ly - y0) * dx) / len;
      return col(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), lx, ly, x, y, t, side < 0 ? -Math.sqrt(d) : Math.sqrt(d));
    });
  }
  // 面取りつき多角形
  function poly(p, m, bev = 2) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length;
    let turn = 0;
    for (let i = 0; i < n; i++) turn += p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1];
    const E = p.map((q, i) => {
      const r = p[(i + 1) % n], ex = r[0] - q[0], ey = r[1] - q[1], l = Math.hypot(ex, ey) || 1, s = turn > 0 ? 1 : -1;
      return [q[0], q[1], ex, ey, ex * ex + ey * ey || 1, ey / l * s, -ex / l * s, r[1]];
    });
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > ly) !== (e[7] > ly) && lx < e[0] + e[2] * (ly - e[1]) / e[3]) inside = !inside;
        const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
        const ox = lx - e[0] - e[2] * t, oy = ly - e[1] - e[3] * t, q = ox * ox + oy * oy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best), k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit(bx * k, by * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const ax = Math.abs(lx - cx) - (hw - r), ay = Math.abs(ly - cy) - (hh - r);
      const ox = ax > 0 ? ax : 0, oy = ay > 0 ? ay : 0, o = Math.sqrt(ox * ox + oy * oy);
      const dist = r - o - Math.min(Math.max(ax, ay), 0);
      if (dist < 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o; ny = oy / o; } else if (ax > ay) nx = 1; else ny = 1;
      const k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit((lx < cx ? -nx : nx) * k, (ly < cy ? -ny : ny) * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  const px = lx => Math.round(OX + lx * Z), py = ly => Math.round(OY + ly * Z);
  // 画素単位の線。w は太さ（画素）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), h = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x - h + k, y - h + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) { line(lx, ly, lx, ly, c, w); }
  function spark(lx, ly, r, c, c2 = 0xffffffff) {
    const x = px(lx), y = py(ly);
    for (let k = 1; k <= r; k++) {
      const q = k > r / 2 ? c : c2;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { put(x - k, y - k, c); put(x + k, y - k, c); put(x - k, y + k, c); put(x + k, y + k, c); }
    put(x, y, c2);
  }
  function ink(c) { return pack(14 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.19 | 0, 22 + ((c >> 16) & 255) * 0.25 | 0); }
  // 層を重ねる。edge: undefined=周囲色を沈めた縁取り / 色 / null=縁なし
  function merge(L, edge) {
    const base = T, s = L.d;
    if (L.x1 < 0) return;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(S - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(S - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        if (s[i]) base.d[i] = s[i];
        else if (edge !== null) {
          const n = s[i - S] || s[i - 1] || s[i + 1] || s[i + S];
          if (n) base.d[i] = edge === undefined ? ink(n) : edge;
        }
      }
    }
    if (x0 < base.x0) base.x0 = x0;
    if (x1 > base.x1) base.x1 = x1;
    if (y0 < base.y0) base.y0 = y0;
    if (y1 > base.y1) base.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function part(fn, edge) {
    const base = T, L = pool.pop() || newLayer();
    T = L; fn(); T = base;
    merge(L, edge);
    wipe(L);
    pool.push(L);
  }
  // 動かない（または形の変わらない）部品は一度だけ描いて使い回す
  function sprite(fn) {
    const base = T, L = newLayer();
    T = L; fn(); T = base;
    const w = Math.max(0, L.x1 - L.x0 + 1), h = Math.max(0, L.y1 - L.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = L.d[(L.y0 + j) * S + L.x0 + i];
    return { x: L.x0, y: L.y0, w, h, d };
  }
  function stamp(p, dx = 0, dy = 0) {
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
      const c = p.d[j * p.w + i];
      if (c) put(p.x + i + dx, p.y + j + dy, c);
    }
  }
  // 行ごと・列ごとにずらして重ねる（布や水のなびき）
  function stampRows(p, shift, dy = 0) {
    for (let j = 0; j < p.h; j++) {
      const dx = shift(p.y + j);
      for (let i = 0; i < p.w; i++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  function stampCols(p, shift, dx = 0) {
    for (let i = 0; i < p.w; i++) {
      const dy = shift(p.x + i);
      for (let j = 0; j < p.h; j++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  // 設計座標(cx,cy)を支点に回転し、画素(dx,dy)ずらして重ねる
  function stampRot(p, a, cx, cy, dx = 0, dy = 0) {
    const ox = OX + cx * Z, oy = OY + cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = p.x + (k & 1 ? p.w : 0) - ox, v = p.y + (k & 2 ? p.h : 0) - oy;
      const x = ox + dx + u * ca - v * sa, y = oy + dy + u * sa + v * ca;
      ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y);
    }
    for (let y = Math.floor(ay); y <= by; y++) for (let x = Math.floor(ax); x <= bx; x++) {
      const u = x + 0.5 - ox - dx, v = y + 0.5 - oy - dy;
      const i = Math.floor(ox + u * ca + v * sa) - p.x, j = Math.floor(oy - u * sa + v * ca) - p.y;
      if (i >= 0 && j >= 0 && i < p.w && j < p.h && p.d[j * p.w + i]) put(x, y, p.d[j * p.w + i]);
    }
  }

  const METAL = R("20243a 3c4258 6a728c a4acc4 e4e8f4 ffffff", 14);
  const BLADE = R("14121e 2a2838 4c4a62 8a88a4 b8b6d0", 10);
  const SAND = R("3c1014 5a2420 7c2c24 b04428 d8643a f0a060 ffc890", 18);
  const GOLD = R("5a3404 a06c10 c98a0c e8a81c ffd93d fff29a fffbd8", 16);
  const PANEL = R("0c1844 1c3474 2e58b0 5a90e0 a0d8ff", 12);
  const ground = sprite(() => {
    part(() => poly([[3, 62], [9, 59], [22, 61], [36, 59], [50, 61], [61, 58], [67, 61], [67, 68], [3, 68]], (v, lx, ly, x, y) => {
      const n = h2(x, y);
      let s = 0.62 - (ly - 60) * 0.052 + (vn(x * 0.09, y * 0.24) - 0.5) * 0.4 + (Math.sin(lx * 0.7 + ly * 2.4) > 0.86 ? 0.12 : 0);
      s += n > 0.95 ? 0.26 : n < 0.06 ? -0.24 : 0;
      return pick(SAND, s, x, y);
    }, 1.4));
    part(() => {
      for (const [x, y, rx, ry] of [[10, 61, 4.1, 3.1], [60, 62, 5.1, 3.5], [52, 65.4, 2.6, 2.1], [18, 65, 1.6, 1.2]]) {
        part(() => ell(x, y, rx, ry, (v, lx, ly, sx, sy) => pick(SAND, v * 0.62 - 0.04 + (vn(sx * 0.3, sy * 0.3) - 0.5) * 0.36, sx, sy)));
      }
    });
  });
  const craft = sprite(() => {
    part(() => {
      for (const [x0, y0, x1, y1] of [[30, 42, 16, 55], [40, 42, 54, 55], [32, 42, 24, 58], [38, 42, 46, 58]]) {
        cap(x0, y0, x1, y1, 1.15, 0.9, METAL);
        cap(x0 + (x1 - x0) * 0.52, y0 + (y1 - y0) * 0.52, x0 + (x1 - x0) * 0.62, y0 + (y1 - y0) * 0.62, 1.5, 1.5, METAL);
        box(x1 - 1.8, y1 - 0.2, 3.8, 2.2, METAL, 0.8, 0.8);
      }
    });
    part(() => {
      box(34, 11, 3.2, 25, (v, lx, ly, x, y) => pick(METAL, lx < 35 ? 0.86 : lx > 36.2 ? 0.26 : 0.52, x, y), 0.4, 0);
      for (const y of [15, 24, 33]) box(33.4, y, 4.4, 1.4, METAL, 0.4, 0.6);
    });
  });
  const hull = sprite(() => {
    part(() => {
      box(26, 35, 19, 13.4, (v, lx, ly, x, y) => {
        const crinkle = vn(x * 0.2 + y * 0.1, y * 0.2) - 0.5;
        let s = 0.62 + (v - 0.76) * 0.9 + crinkle * 0.62 - (lx - 34) / 46;
        if (ly < 37) s = 0.92 - (lx - 26) / 90;
        return pick(GOLD, s, x, y);
      }, 1.2, 1.4);
      line(26.6, 37.2, 44.4, 37.2, GOLD[2]); line(40.6, 37.6, 40.6, 47.6, GOLD[2]);
      for (let x = 28; x < 44; x += 3.4) dot(x, 46.8, GOLD[2], 2);
      ell(33, 42.4, 4.2, 4.2, METAL);
      ell(33, 42.4, 2.9, 2.9, METAL[1]);
      ell(33, 42.4, 2.2, 2.2, R("060c18 132a3c 24486a 5a90c0", 8));
      dot(31.8, 41.2, C("#8fe4ff"), 2); dot(34, 43.4, C("#3a78a8"));
      box(41.2, 39.2, 2.8, 2.4, METAL[1], 0.6, 0);
    });
    part(() => { cap(28, 48, 26.6, 50.6, 0.6, 0.6, METAL); ell(26.4, 50.8, 1, 1, METAL); });
  });
  const solar = sprite(() => part(() => {
    poly([[24, 6], [49.4, 6], [45, 12.4], [19.6, 12.4]], (v, lx, ly, x, y) => {
      const u = lx + (ly - 6) * 0.69;
      if (((u - 24) % 4.2) < 0.45 || Math.abs(ly - 9.1) < 0.3) return PANEL[9];
      const g = Math.sin((lx + ly * 1.4) * 0.3);
      return pick(PANEL, 0.46 - (ly - 6) / 20 + (g > 0.84 ? 0.3 : 0) + ((x * 3 + y) % 7 === 0 ? 0.07 : 0), x, y);
    }, 0);
    line(24, 6, 49.4, 6, C("#e4e8f4"), 2); line(19.8, 12.4, 45, 12.4, C("#6a728c"), 2);
  }));
  function scene(f) {
    const t = f * TAU / 48;
    const y = 3 * Math.sin(t * 2), yp = Math.round(y * Z);
    stamp(ground);
    part(() => ell(35, 62.4, 13 - y, 2, (v, lx, ly, x, sy) => (x + sy) & 1 ? SAND[3] : SAND[4]), null);
    stamp(craft, 0, yp);
    const rotor = (cy, dir) => {
      const c = Math.cos(f * TAU / 16 * dir + (dir > 0 ? 0 : 1.2));
      const len = 8 + Math.abs(c) * 23;
      if (Math.abs(c) < 0.75) {
        for (let x = -29; x <= 29; x += 1) {
          if (Math.abs(x) > len + 2 && Math.abs(x) % 3 !== 2) dot(35 + x, cy + y + Math.abs(x) / 20 - 0.8, C(Math.abs(x) % 6 < 3 ? "#c89c94" : "#e4c0b0"));
        }
      }
      part(() => {
        for (const s of [-1, 1]) {
          cap(35 + s * 3, cy + y, 35 + s * len * 0.6, cy + y - s * 0.6, 1, 2.3, BLADE);
          cap(35 + s * len * 0.6, cy + y - s * 0.6, 35 + s * len, cy + y, 2.3, 0.6, BLADE);
          line(35 + s * 4, cy + y - 0.5, 35 + s * len * 0.62, cy + y - s * 0.6 - 1.2, BLADE[9]);
          line(35 + s * (len - 2.4), cy + y, 35 + s * (len - 0.6), cy + y, C("#ffb020"), 2);
        }
      });
      part(() => { ell(35, cy + y, 3.2, 2.2, METAL); dot(34.2, cy + y - 0.6, 0xffffffff, 2); });
    };
    rotor(29, -1);
    rotor(19, 1);
    stamp(solar, 0, yp);
    stamp(hull, 0, yp);
    const blink = C(f % 12 < 6 ? "#5cff7a" : "#1f5a36");
    line(41.8, 40.4 + y, 43.4, 40.4 + y, blink, 3);
    for (let i = 0; i < 46; i++) {
      const p = ((f + i * 5) % 16) / 16;
      const s = i % 2 ? 1 : -1;
      const x = 35 + s * (7 + p * (18 + (i % 4) * 3) + (i % 3)), yy = 60 - Math.sin(p * Math.PI * 0.8) * (2 + (i % 5) * 2.4) + (i % 7) * 0.4;
      const col = SAND[[14, 11, 8][i % 3]];
      if (i < 10 && p < 0.55) part(() => ell(x, yy, 1.9 - p * 2, 1.5 - p * 1.6, col), SAND[5]);
      else dot(x, yy, col, p < 0.6 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);
    T = screen;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mars_helicopter_hi;
},
function(){
const party_status_frames_hi = (() => {
  // 仲間の状態一覧枠　12fps・48コマ
  const Z = 2.2, SHIFT = 0;
  const S = 164, OX = (S - 70 * Z) / 2, OY = OX + SHIFT, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return pack(r + 0.5 | 0, g + 0.5 | 0, u + 0.5 | 0);
  }
  // 暗→明の色指定を多段階の階調にする
  function R(s, n = 13) {
    const src = s.split(" ").map(h => C("#" + h)), ramp = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      ramp[i] = mix(src[k], src[k + 1], f - k);
    }
    return ramp;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)] * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lit(nx, ny, nz) { return cl((-0.46 * nx - 0.56 * ny + 0.69 * nz) * 0.7 + 0.27); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const screen = { d: out, x0: S, y0: S, x1: -1, y1: -1 };
  const pool = [];
  let T = screen;
  function put(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function col(m, v, lx, ly, x, y, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, lx, ly, x, y, a, b) : pick(m, v, x, y);
  }
  // 以下の図形はすべて設計座標（0〜70）で指定する
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * Z)), xb = Math.min(S - 2, Math.ceil(OX + x1 * Z));
    const ya = Math.max(1, Math.floor(OY + y0 * Z)), yb = Math.min(S - 2, Math.ceil(OY + y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z, ly, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)), lx, ly, x, y, nx, ny);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
      const ox = lx - x0 - dx * t, oy = ly - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return 0;
      const side = ((lx - x0) * -dy + (ly - y0) * dx) / len;
      return col(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), lx, ly, x, y, t, side < 0 ? -Math.sqrt(d) : Math.sqrt(d));
    });
  }
  // 面取りつき多角形
  function poly(p, m, bev = 2) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length;
    let turn = 0;
    for (let i = 0; i < n; i++) turn += p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1];
    const E = p.map((q, i) => {
      const r = p[(i + 1) % n], ex = r[0] - q[0], ey = r[1] - q[1], l = Math.hypot(ex, ey) || 1, s = turn > 0 ? 1 : -1;
      return [q[0], q[1], ex, ey, ex * ex + ey * ey || 1, ey / l * s, -ex / l * s, r[1]];
    });
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > ly) !== (e[7] > ly) && lx < e[0] + e[2] * (ly - e[1]) / e[3]) inside = !inside;
        const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
        const ox = lx - e[0] - e[2] * t, oy = ly - e[1] - e[3] * t, q = ox * ox + oy * oy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best), k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit(bx * k, by * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const ax = Math.abs(lx - cx) - (hw - r), ay = Math.abs(ly - cy) - (hh - r);
      const ox = ax > 0 ? ax : 0, oy = ay > 0 ? ay : 0, o = Math.sqrt(ox * ox + oy * oy);
      const dist = r - o - Math.min(Math.max(ax, ay), 0);
      if (dist < 0) return 0;
      let nx = 0, ny = 0;
      if (o > 0) { nx = ox / o; ny = oy / o; } else if (ax > ay) nx = 1; else ny = 1;
      const k = bev > 0 ? cl(1 - dist / bev) * 0.85 : 0;
      return col(m, lit((lx < cx ? -nx : nx) * k, (ly < cy ? -ny : ny) * k, Math.sqrt(1 - k * k)), lx, ly, x, y, dist, 0);
    });
  }
  const px = lx => Math.round(OX + lx * Z), py = ly => Math.round(OY + ly * Z);
  // 画素単位の線。w は太さ（画素）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), h = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x - h + k, y - h + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) { line(lx, ly, lx, ly, c, w); }
  function spark(lx, ly, r, c, c2 = 0xffffffff) {
    const x = px(lx), y = py(ly);
    for (let k = 1; k <= r; k++) {
      const q = k > r / 2 ? c : c2;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { put(x - k, y - k, c); put(x + k, y - k, c); put(x - k, y + k, c); put(x + k, y + k, c); }
    put(x, y, c2);
  }
  function ink(c) { return pack(14 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.19 | 0, 22 + ((c >> 16) & 255) * 0.25 | 0); }
  // 層を重ねる。edge: undefined=周囲色を沈めた縁取り / 色 / null=縁なし
  function merge(L, edge) {
    const base = T, s = L.d;
    if (L.x1 < 0) return;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(S - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(S - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        if (s[i]) base.d[i] = s[i];
        else if (edge !== null) {
          const n = s[i - S] || s[i - 1] || s[i + 1] || s[i + S];
          if (n) base.d[i] = edge === undefined ? ink(n) : edge;
        }
      }
    }
    if (x0 < base.x0) base.x0 = x0;
    if (x1 > base.x1) base.x1 = x1;
    if (y0 < base.y0) base.y0 = y0;
    if (y1 > base.y1) base.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function part(fn, edge) {
    const base = T, L = pool.pop() || newLayer();
    T = L; fn(); T = base;
    merge(L, edge);
    wipe(L);
    pool.push(L);
  }
  // 動かない（または形の変わらない）部品は一度だけ描いて使い回す
  function sprite(fn) {
    const base = T, L = newLayer();
    T = L; fn(); T = base;
    const w = Math.max(0, L.x1 - L.x0 + 1), h = Math.max(0, L.y1 - L.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = L.d[(L.y0 + j) * S + L.x0 + i];
    return { x: L.x0, y: L.y0, w, h, d };
  }
  function stamp(p, dx = 0, dy = 0) {
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
      const c = p.d[j * p.w + i];
      if (c) put(p.x + i + dx, p.y + j + dy, c);
    }
  }
  // 行ごと・列ごとにずらして重ねる（布や水のなびき）
  function stampRows(p, shift, dy = 0) {
    for (let j = 0; j < p.h; j++) {
      const dx = shift(p.y + j);
      for (let i = 0; i < p.w; i++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  function stampCols(p, shift, dx = 0) {
    for (let i = 0; i < p.w; i++) {
      const dy = shift(p.x + i);
      for (let j = 0; j < p.h; j++) {
        const c = p.d[j * p.w + i];
        if (c) put(p.x + i + dx, p.y + j + dy, c);
      }
    }
  }
  // 設計座標(cx,cy)を支点に回転し、画素(dx,dy)ずらして重ねる
  function stampRot(p, a, cx, cy, dx = 0, dy = 0) {
    const ox = OX + cx * Z, oy = OY + cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = p.x + (k & 1 ? p.w : 0) - ox, v = p.y + (k & 2 ? p.h : 0) - oy;
      const x = ox + dx + u * ca - v * sa, y = oy + dy + u * sa + v * ca;
      ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y);
    }
    for (let y = Math.floor(ay); y <= by; y++) for (let x = Math.floor(ax); x <= bx; x++) {
      const u = x + 0.5 - ox - dx, v = y + 0.5 - oy - dy;
      const i = Math.floor(ox + u * ca + v * sa) - p.x, j = Math.floor(oy - u * sa + v * ca) - p.y;
      if (i >= 0 && j >= 0 && i < p.w && j < p.h && p.d[j * p.w + i]) put(x, y, p.d[j * p.w + i]);
    }
  }

  const GOLD = R("5a3404 8a5410 b8771c f0bd3c ffe27a fff8c8", 16);
  const SILVER = R("2d3144 59607a 8e97b0 c3cbdc eef2fa ffffff", 14);
  const SKIN = R("8a4438 b8705a d88a64 f5b488 ffd6ae ffeccc", 14);
  const PURPLE = R("2a1048 5a2c80 8448b0 b478e0 e0bcff", 10);
  const BLOND = R("8a5a10 c8a028 f0cc48 ffe890 fffad0", 12);
  const HAIR = R("7a2c0c c8601c f08a3c ffc070", 8);
  const RED = R("6a0c18 d0292f ff6a58 ffc0a8", 8);
  const INK = C("#251728"), BLUSH = C("#f08a80"), MOUTH = C("#b0433c");
  const BG = [R("18285c 24408c 3a62c0 5c88e0", 10), R("3a1858 5a2c80 8448b0 a868d0", 10), R("0c4038 1f6b5c 2f9c80 54c4a4", 10)];
  const HURT = R("6a0c18 a4172f d0292f ff6a58", 10), HEAL = R("1c6440 2f9a58 6cd884 c0ffc8", 10);
  const ROWS = [3, 25, 47];
  const frameSp = (i, bg) => sprite(() => {
    const y = ROWS[i];
    part(() => {
      box(3, y, 20, 20, (v, lx, ly, x, sy) => pick(GOLD, v * 0.95 - (ly - y) / 80, x, sy), 1.6, 1.8);
      box(4.8, y + 1.8, 16.4, 16.4, GOLD[1], 0.8, 0);
      box(5.4, y + 2.4, 15.2, 15.2, (v, lx, ly, x, sy) => {
        const d = Math.hypot(lx - 13, ly - y - 8);
        return pick(bg, 0.86 - d / 13 + (Math.sin(Math.atan2(ly - y - 10, lx - 13) * 12) > 0.6 && d > 6 ? 0.14 : 0), x, sy);
      }, 0.6, 0);
      for (const [a, b] of [[4, 1], [22, 1], [4, 19], [22, 19]]) { ell(a, y + b, 1.2, 1.2, GOLD); dot(a, y + b, RED[4]); }
    });
  });
  function eyes(hy, iris) {
    for (const x of [10, 15.2]) {
      box(x, hy - 0.1, 1.9, 2.4, INK, 0.6, 0);
      dot(x + 0.5, hy + 0.5, 0xffffffff, 2);
      dot(x + 1.3, hy + 1.6, C(iris));
      line(x - 0.2, hy - 1.2, x + 2, hy - 1.3, SKIN[1]);
    }
  }
  const face = (i, hurt) => sprite(() => {
    const y = ROWS[i], hy = y + 11;
    part(() => {
      part(() => cap(8.4, y + 17.4, 17.6, y + 17.4, 1.6, 1.6, i === 0 ? SILVER : i === 1 ? PURPLE : R("14503c 2f9c58 7ee0a0", 6)), null);
      if (i === 0) {
        ell(13, hy - 2, 7.2, 7.2, SILVER);
        box(8.6, hy - 1.2, 8.8, 6.4, SKIN, 2.4, 1.6);
        box(7.6, hy - 2.6, 10.8, 1.6, SILVER, 0.5, 0.6);
        box(12.2, hy - 1.2, 1.6, 3.2, SILVER, 0.4, 0.6);
        cap(13, y + 2.6, 16.6, y + 2, 0.9, 1.3, RED); cap(16.6, y + 2, 18.6, y + 4, 1.3, 0.4, RED);
        for (const a of [7.6, 9.4, 16.6, 18.4]) dot(a, hy - 1.8, SILVER[2], 2);
        eyes(hy + 0.4, "#5c88e0");
      } else if (i === 1) {
        box(6, hy - 1, 2.6, 7, HAIR, 1, 1); box(17.6, hy - 1, 2.6, 7, HAIR, 1, 1);
        ell(13, hy + 1, 6.1, 5.6, SKIN);
        poly([[7.6, hy - 2], [18.4, hy - 2], [18, hy - 0.2], [15, hy - 1.4], [12.6, hy - 0.4], [10, hy - 1.4], [8, hy - 0.2]], HAIR, 0.8);
        poly([[5, hy - 2.2], [11, hy - 3], [13, y + 1], [17, hy - 3], [21, hy - 2.2], [18, hy - 4.2], [8, hy - 4.2]], PURPLE, 1.6);
        poly([[8.4, hy - 4], [13, y + 1], [17.6, hy - 4]], (v, lx, ly, x, sy) => pick(PURPLE, v - (lx > 13 ? 0.24 : 0), x, sy), 1.2);
        box(7, hy - 3.4, 12.6, 1.7, GOLD, 0.4, 0.6);
        dot(13, hy - 6, GOLD[13], 2); dot(13, hy - 7, GOLD[13], 2); dot(12.2, hy - 6, GOLD[13], 2); dot(13.8, hy - 6, GOLD[13], 2);
        if (hurt) {
          for (const [x0, x1] of [[9.4, 11.4], [16.6, 14.6]]) { line(x0, hy, x1, hy + 1.1, INK, 2); line(x1, hy + 1.1, x0, hy + 2.2, INK, 2); }
          ell(17.6, hy - 0.6, 0.7, 1.1, C("#8fd0ff"));
        } else eyes(hy + 0.2, "#b478e0");
      } else {
        ell(13, hy - 1, 7.6, 7.6, (v, lx, ly, x, sy) => pick(BLOND, v * 0.85 + (Math.sin(Math.atan2(ly - hy + 5, lx - 13) * 14) > 0.5 ? -0.16 : 0.08), x, sy));
        ell(13, hy + 1, 5.6, 5.1, SKIN);
        poly([[7, hy - 1], [9, hy - 5], [17, hy - 5], [19, hy - 1], [15, hy - 3], [13, hy - 1], [11, hy - 3]], BLOND, 1);
        line(8.6, hy - 4.8, 17.4, hy - 4.8, GOLD[6], 2);
        ell(13, hy - 5, 1, 1, C("#5ce0ff")); dot(12.6, hy - 5.3, 0xffffffff);
        eyes(hy + 0.2, "#54c4a4");
      }
      if (hurt) { box(11.8, hy + 3.4, 2.6, 2, C("#8c2a30"), 0.8, 0); line(12.4, hy + 4.8, 13.8, hy + 4.8, BLUSH); }
      else { line(11.8, hy + 4, 13, hy + 4.5, MOUTH, 2); line(13, hy + 4.5, 14.4, hy + 3.9, MOUTH, 2); }
      ell(9.4, hy + 3, 1.2, 0.8, BLUSH); ell(16.8, hy + 3, 1.2, 0.8, BLUSH);
    });
  });
  const plates = [0, 1, 2].map(i => frameSp(i, BG[i]));
  const hurtPlate = frameSp(1, HURT), healPlate = frameSp(1, HEAL);
  const faces = [face(0, false), face(1, false), face(2, false)], ouch = face(1, true);
  const barBack = [false, true].map(flash => sprite(() => {
    part(() => {
      box(25, 10, 43, 10.4, flash ? RED[5] : (v, lx, ly, x, y) => pick(SILVER, v * 0.95 - (ly - 10) / 34, x, y), 1.4, 1.4);
      box(26.6, 11.6, 39.8, 7.2, C("#2a1c30"), 0.6, 0);
    });
    for (const x of [26, 67]) { dot(x, 15.2, SILVER[1], 2); }
  }));
  const ICON = [R("1f6a8c 59c8f0 d8f8ff", 6), R("a86c08 ffc93c fff0a0", 6), R("a82860 ff8fc0 ffdcec", 6), R("2d3144 59607a 8e97b0", 6)];
  const top = [0, 1, 2].map(i => sprite(() => {
    const y = ROWS[i];
    part(() => {
      box(26, y + 1.6, 26 - i * 4, 3.6, SILVER[13], 1.2, 0);
      let x = 27.4;
      for (let k = 0; k < 9 - i * 2; k++) { const w = 1.2 + h2(k, i) * 1.2; if (x + w > 50 - i * 4) break; box(x, y + 2.6, w, 1.5, SILVER[2 + (k % 2)], 0.3, 0); x += w + 0.6; }
    });
    for (let k = 0; k < 3; k++) {
      const ramp = ICON[(k + i) % 3 === 2 ? 3 : k];
      part(() => { box(54.8 + k * 4.2, y + 1.6, 3.6, 3.6, ramp, 1, 1.2); dot(55.9 + k * 4.2, y + 2.7, ramp[5], 2); });
    }
  }));
  const BAR = [R("218a34 52d444 c4ff8a f0ffd0", 10), R("8c1020 d0292f ff7a5c ffc0b0", 10), R("b81828 ff4a38 ffb0a0 ffffff", 10)];
  function scene(f) {
    let hp = 1, hurt = false, heal = false;
    if (f >= 10 && f < 18) { hp = 1 - (f - 9) / 8 * 0.78; hurt = true; }
    else if (f >= 18 && f < 30) { hp = 0.22; hurt = true; }
    else if (f >= 30 && f < 40) { hp = 0.22 + (f - 29) / 10 * 0.78; heal = true; }
    const flash = hurt && f % 6 < 3;
    ROWS.forEach((y, i) => {
      const sel = i === 1;
      stamp(sel && flash ? hurtPlate : sel && heal ? healPlate : plates[i]);
      stamp(sel && hurt ? ouch : faces[i], sel && hurt && f % 4 < 2 ? 2 : 0, 0);
      const dy = Math.round((y - 3) * Z);
      stamp(barBack[sel && flash ? 1 : 0], 0, dy);
      const v = sel ? hp : [0.92, 1, 0.78][i];
      const ramp = BAR[sel && hurt ? (flash ? 2 : 1) : 0];
      const w = Math.max(1, 39 * v);
      area(27, y + 9, 27 + w, y + 15.2, (lx, ly, x, sy) => {
        if (lx < 27 || lx > 27 + w || ly < y + 9 || ly > y + 15) return 0;
        const k = ly - y - 9;
        let s = k < 1.4 ? 0.8 : k < 4 ? 0.48 : 0.18;
        if (k > 0.5 && k < 1.1) s = 1;
        if ((((lx + ly - f) % 8) + 8) % 8 < 1.2) s += 0.16;
        if (lx > 25.8 + w) s += 0.24;
        return pick(ramp, s, x, sy);
      });
      for (let x = 34; x < 66; x += 8) line(x, y + 13.2, x, y + 14.8, C("#2a1c30"), 2);
      stamp(top[i]);
    });
    if (heal || (f >= 40 && f < 43)) {
      for (let i = 0; i < 9; i++) {
        const p = ((f + i * 3) % 10) / 10;
        const x = 7 + i * 7.4, y = 45 - p * 18 - (i % 3) * 2, r = i % 2 ? 2 : 1.3;
        part(() => {
          box(x - 0.45, y - r, 0.9, r * 2, C("#c0ffc8"), 0.2, 0); box(x - r, y - 0.45, r * 2, 0.9, C("#7cff8a"), 0.2, 0);
        }, C("#1f6b35"));
      }
      spark(20, 30, f % 4 < 2 ? 8 : 5, C("#7cff8a"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);
    T = screen;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return party_status_frames_hi;
},
function(){
const recipe_card_hi = (() => {
  // 調理レシピの札　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const k = (f + 40) % N;
    part(() => {
      poly([[9, 10], [20, 10.6], [33, 9.6], [46, 10.6], [57, 10], [56, 17], [56.6, 24], [58, 34], [56, 46], [57.4, 52], [57, 57], [44, 56.4], [33, 57.4], [20, 56.4], [9, 57], [10, 50], [10, 44], [8, 33], [10, 21], [8.8, 15]], sl(TAN, 1.6), "paper", false, 0.06);
      for (const [x, y, r] of [[13, 41, 3], [52, 30, 2.4], [47, 53, 3.4]]) area(x - r, y - r, x + r, y + r, (i, j, X, Y) => {
        const d = Math.hypot(i - x, j - y) / r;
        return d < 1 && d > 0.72 && wn(X, Y) > 0.35 ? at5(TAN, 2) : 0;
      }, true);
      curve([[12, 14], [12.5, 33], [12, 53]], at5(TAN, 2), 0.2, true);
      curve([[54, 14], [53.5, 33], [54, 53]], at5(TAN, 2), 0.2, true);
    }, 0, "card");
    for (const y of [8, 58]) {
      part(() => {
        seg(9, y, 57, y, 3.2, 3.2, BRN, "wood");
        for (const x of [14, 52]) { seg(x, y - 3, x, y + 3, 1, 1, GOLD, "metal", true); }
      }, 0, "rod" + y);
      for (const x of [8, 58]) part(() => {
        ell(x, y, 3.2, 3.8, GOLD, "metal");
        ell(x, y, 1.5, 1.8, sl(GOLD, 1, 3));
        dot(x - 1.2, y - 1.6, 0.6, W);
      }, 0, "knob" + x + y);
    }
    const icons = [
      (x, y) => {
        part(() => { ell(x, y, 4.4, 5.6, sl(WHT, 0.6), "soft"); }, 0, "egg" + y);
        ell(x - 1.6, y - 2.6, 1.2, 1.8, W);
        for (const [a, b] of [[1, 2], [2.4, -0.4], [-0.6, 3.6]]) dot(x + a, y + b, 0.3, at5(TAN, 2), true);
      },
      (x, y) => {
        part(() => { ell(x, y + 1, 5.6, 4.9, RED, "soft"); curve([[x - 2.4, y - 2], [x - 3.2, y + 2], [x - 2, y + 4.4]], at5(RED, 1), 0.2, true); }, 0, "tom" + y);
        part(() => {
          poly([[x - 4.4, y - 4], [x - 1.6, y - 3], [x, y - 1], [x + 1.6, y - 3], [x + 4.4, y - 4], [x + 1.4, y - 4.6], [x + 0.6, y - 7], [x - 0.8, y - 6.6], [x - 1.2, y - 4.6]], GRN, "leaf");
        }, 0, "calyx" + y);
        ell(x - 2.6, y - 1, 1.3, 0.9, at5(RED, 4)); dot(x - 3, y - 1.2, 0.4, W);
      },
      (x, y) => {
        part(() => {
          poly([[x - 5, y + 6], [x - 0.5, y - 4], [x + 2, y - 4], [x + 4, y - 1.6]], sl(ORG, 0.6), "soft");
          for (const [a, b] of [[-2.6, 2], [-0.6, -0.6], [0.4, 1.4], [-1.4, 3.6]]) line(x + a, y + b, x + a + 1.8, y + b + 0.8, at5(ORG, 1), 0.2, true);
        }, 0, "car" + y);
        part(() => {
          seg(x + 1, y - 3, x + 2, y - 7.4, 1.2, 0.7, GRN, "leaf"); seg(x + 1.6, y - 3, x + 6, y - 5.6, 1.3, 0.7, sl(GRN, 1), "leaf");
          seg(x + 1.4, y - 3.4, x + 4.6, y - 7, 1, 0.6, sl(GRN, 0.5), "leaf");
        }, 0, "top" + y);
      }
    ];
    icons.forEach((draw, n) => {
      const x = 18 + n * 15, on = k >= n * 8 && k < n * 8 + 8;
      part(() => {
        ell(x, 22, 7.3, 7.9, on ? sl(GOLD, 2) : sl(BRN, 1, 3), "metal");
        ell(x, 22, 6, 6.6, on ? sl(GOLD, 3.4) : sl(TAN, 2.6), "paper");
        ell(x, 22.6, 5, 5.4, on ? hex("#fff8d0") : at5(TAN, 4));
      }, on ? at5(GOLD, 1) : at5(BRN, 1), "frame" + n + on);
      draw(x, on ? 21 : 22);
      if (on) {
        spark(x + 6, 15.5, 2.6, at5(GOLD, 3), W);
        spark(x - 6.4, 27, 1.4, at5(GOLD, 3), at5(GOLD, 4));
      }
    });
    part(() => {
      poly([[30, 31.6], [36, 31.6], [36, 35], [40.6, 35], [33, 41.4], [25.4, 35], [30, 35]], k >= 24 ? sl(RED, 1) : sl(TAN, 0, 2.4), "soft");
      line(31, 32.6, 31, 35.6, k >= 24 ? at5(RED, 4) : at5(TAN, 3), 0.35);
    }, 0, "arrow" + (k >= 24));
    part(() => { ell(33, 51.4, 17.5, 4.2, sl(TAN, 0.6, 2.8), "paper"); }, 0, "mat");
    if (k < 24) {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU + f / N * TAU / 8;
        seg(33 + Math.cos(a) * 11.5, 49 + Math.sin(a) * 6, 33 + Math.cos(a + 0.18) * 11.5, 49 + Math.sin(a + 0.18) * 6, 0.65, 0.65, at5(BRN, 3));
      }
      ell(33, 49, 5, 2.2, at5(TAN, 2)); dot(33, 49, 1, at5(TAN, 4));
    } else {
      const s = k === 24 ? 0.45 : k === 25 ? 0.8 : k === 26 ? 1.18 : k === 27 ? 1.08 : 1;
      part(() => {
        ell(33, 50, 16 * s, 5.2 * s, sl(WHT, 0.4), "soft");
        ell(33, 49.6, 12.4 * s, 3.4 * s, at5(WHT, 2));
        ell(33, 49.8, 11 * s, 2.8 * s, at5(WHT, 3));
      }, 0, "plate" + s);
      part(() => {
        ell(33, 47, 10.4 * s, 5.6 * s, sl(GOLD, 1), "soft");
        for (let i = 0; i < 26; i++) {
          const q = i * 2.4, d = Math.sqrt((i + 0.5) / 26) * 0.82;
          dot(33 + Math.cos(q) * 10 * s * d, 47 + Math.sin(q) * 5 * s * d, i % 3 ? 0.45 : 0.7, at5(GOLD, i % 2 ? 4 : 1), true);
        }
      }, 0, "rice" + s);
      if (s >= 1) {
        part(() => { path(bez([24, 46], [31, 39], [35, 52], [42, 46], 16), 1.2, 1.2, RED); }, 0, "ketchup");
        for (const [x, y, x2, y2] of [[34, 43, 38.6, 40.4], [34, 43, 30, 41.6]]) part(() => {
          poly([[x, y], [(x + x2) / 2, Math.min(y, y2) - 2], [x2, y2], [(x + x2) / 2, Math.max(y, y2) + 0.6]], GRN, "leaf");
          line(x, y, x2, y2, at5(GRN, 4), 0.2, true);
        });
        dot(27, 46, 0.7, W); dot(28.4, 45, 0.35, W);
      }
      if (k < 36) {
        const r = 12 + (k - 24);
        for (let i = 0; i < 7; i++) {
          const a = Math.PI + i * Math.PI / 6;
          spark(33 + Math.cos(a) * Math.min(r + 4, 23), 49 + Math.sin(a) * Math.min(r, 17) * 0.8, k < 30 ? 2.2 : 1.1, at5(GOLD, 2), at5(GOLD, 4));
        }
      }
    }
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return recipe_card_hi;
},
function(){
const qte_prompt_hi = (() => {
  // 瞬発入力の丸ボタン　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function ring(cx, cy, r0, r1, c, t) {
    const solid = typeof c === "number";
    area(cx - r1, cy - r1, cx + r1, cy + r1, (x, y, X, Y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > r1 || d < r0) return 0;
      if (solid) return c;
      const u = (d - r0) / (r1 - r0) * 2 - 1, l = -((x - cx) * 0.55 + (y - cy) * 0.83) / (d || 1);
      return pick(c, 0.52 + 0.3 * l + 0.24 * u * l - 0.14 * u * u + (t ? tex(t, X - 82, Y - 82) : 0), X, Y);
    });
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.46 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
    for (let i = 0; i < 10; i += 2) line(x, y, x + (p[i][0] - x) * 0.7, y + (p[i][1] - y) * 0.7, W, 0.18, true);
  }
  function scene(f) {
    const k = (f + 14) % N, hit = k >= 32, h = k - 32, down = hit && h < 5 ? 2 : 0;
    part(() => { ring(33, 33, 0, 21.2, GRY, "metal"); }, 0, "r0");
    part(() => { ring(33, 33, 17.4, 18.8, sl(GRY, 0, 3), "metal"); }, 0, "r1");
    part(() => { ring(33, 33, 0, 17.6, DRK, "soft"); }, 0, "r2");
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2, x = 33 + Math.cos(a) * 20, y = 33 + Math.sin(a) * 20;
      part(() => { ell(x, y, 1.2, 1.2, hit ? sl(GOLD, 2) : sl(GRY, 2), "metal"); }, 0, "riv" + i + hit);
    }
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + 0.13;
      line(33 + Math.cos(a) * 19.4, 33 + Math.sin(a) * 19.4, 33 + Math.cos(a) * 20.4, 33 + Math.sin(a) * 20.4, at5(GRY, 0), 0.18);
    }
    const col = hit ? GOLD : BLUE, d = down;
    part(() => {
      part(() => { ell(33, 34, 16.2, 15.6, sl(col, 0, 2)); });
    part(() => { ell(33, 32 + d, 16, 15, col, "soft"); });
    ring(33, 32 + d, 12.4, 13.8, col.subarray(hit ? 14 : 8), "metal");
    ring(33, 32 + d, 11.7, 12.4, at5(col, 1));
    part(() => {
      poly([[36.4, 20.6 + d], [25.4, 34.4 + d], [31.8, 34 + d], [28.6, 44.6 + d], [41.6, 28.8 + d], [35, 29 + d], [39.6, 20.6 + d]], hit ? sl(WHT, 2.4) : sl(GOLD, 1.6), "metal");
      curve([[36.2, 22 + d], [28, 32.6 + d], [33.2, 32.4 + d], [31.6, 39 + d]], W, 0.28, true);
    }, at5(col, 0));
    curve(bez([21.6, 30 + d], [22, 25 + d], [25, 22.4 + d], [29, 21 + d], 8), at5(col, 4), 0.85);
    ell(21.8, 33.4 + d, 0.8, 1.2, W);
    curve(bez([39, 43.4 + d], [42.4, 41.4 + d], [44.6, 38 + d], [45, 34 + d], 8), col[14], 0.4);
    }, 0, "face" + hit + d);
    if (!hit) {
      const r = 28.5 - 11 * (k / 32);
      const rc = k > 26 ? sl(GOLD, 1) : sl(ORG, 1);
      part(() => { ring(33, 33, r - 1.3, r + 1, rc, "metal"); });
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + k * 0.05;
        dot(33 + Math.cos(a) * (r - 0.1), 33 + Math.sin(a) * (r - 0.1), 0.55, at5(GOLD, 4));
      }
    } else {
      if (h < 8) {
        const r = 19 + h * 1.5;
        part(() => { ring(33, 33, r - (h < 4 ? 2.2 : 0.8), r, h < 4 ? sl(GOLD, 2) : sl(GOLD, 1, 3)); }, at5(GOLD, 0));
      }
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + i * TAU / 6 + 0.45, r = 17 + Math.min(h, 9) * 1.1;
        const x = 33 + Math.cos(a) * r, y = 33 + Math.sin(a) * r;
        if (h < 11) part(() => { star(x, y, h < 7 ? 4.6 : 3, h * 0.2, sl(GOLD, 1.6)); });
        else spark(x, y, h < 14 ? 2 : 1, at5(GOLD, 2), at5(GOLD, 4));
        if (h < 9) {
          const b = a + 0.5;
          spark(33 + Math.cos(b) * (r + 2), 33 + Math.sin(b) * (r + 2), 0.8, at5(GOLD, 3), W);
        }
      }
    }
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return qte_prompt_hi;
},
function(){
const siheyuan_hi = (() => {
  // 中庭を囲む四合院　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    // 瓦屋根。vert は縦の瓦列
    function roof(p, step, vert) {
      part(() => {
        poly(p, sl(GRY, 0.4, 3.4), "stone");
        let lo = 99, hi = 0, to = 99, bo = 0;
        for (const q of p) { lo = Math.min(lo, q[0]); hi = Math.max(hi, q[0]); to = Math.min(to, q[1]); bo = Math.max(bo, q[1]); }
        if (vert) {
          for (let v = lo + 1; v < hi; v += step) {
            line(v, to, v, bo, at5(GRY, 0), 0.3, true);
            line(v + 0.8, to, v + 0.8, bo, at5(GRY, 3), 0.18, true);
          }
          for (let y = to + 3; y < bo - 1; y += 3) line(lo, y, hi, y, at5(GRY, 1), 0.18, true);
          for (let v = lo + 2; v < hi - 1; v += step) dot(v + 0.4, bo - 0.6, 0.7, at5(GRY, 3), true);
        } else {
          for (let v = to + 1; v < bo; v += step) {
            line(lo, v, hi, v, at5(GRY, 0), 0.3, true);
            line(lo, v + 0.8, hi, v + 0.8, at5(GRY, 3), 0.18, true);
          }
        }
      }, 0, "roof" + p[0] + p[1]);
    }
    function ridge(x0, x1, y, lift) {
      part(() => {
        seg(x0, y, x1, y, 1.3, 1.3, GRY, "stone");
        curve([[x0, y], [x0 - 2, y - lift * 0.3], [x0 - 3.6, y - lift]], at5(GRY, 3), 0.6);
        curve([[x1, y], [x1 + 2, y - lift * 0.3], [x1 + 3.6, y - lift]], at5(GRY, 2), 0.6);
      }, 0, "ridge" + y);
    }
    // 中庭の石畳
    part(() => {
      rect(14, 20, 39, 32, sl(TAN, 1.4), "stone");
      for (let y = 25; y < 52; y += 4) {
        line(14, y, 52, y, at5(TAN, 1), 0.18, true);
        for (let x = 16 + (y % 8) / 2; x < 52; x += 6) line(x, y, x, y + 4, at5(TAN, 1), 0.18, true);
      }
    }, 0, "yard");
    // 正房
    part(() => {
      rect(14, 14, 39, 11, sl(WHT, 0.2, 3), "soft");
      for (const x of [17, 23, 41, 47]) {
        rect(x - 0.3, 16.6, 3.8, 5.8, at5(BRN, 1));
        rect(x + 0.2, 17.2, 2.8, 4.4, sl(GOLD, 2), "paper");
        line(x + 1.2, 16.8, x + 1.2, 21.4, at5(BRN, 2), 0.2); line(x, 19, x + 2.6, 19, at5(BRN, 2), 0.2);
      }
      rect(29, 17, 9, 8, sl(RED, 0.4, 3), "woodv"); line(33, 17, 33, 24.6, at5(RED, 0), 0.3);
      dot(32, 21, 0.5, at5(GOLD, 3)); dot(34.2, 21, 0.5, at5(GOLD, 3));
      rect(14, 24, 39, 1, sl(GRY, 1), "stone");
    }, 0, "hall");
    roof([[18, 6], [48, 6], [55, 16], [11, 16]], 2.6, true);
    ridge(18, 48, 6, 2.4);
    // 東西の廂房
    for (const m of [1, -1]) {
      const X = x => 33 + (x - 33) * m;
      part(() => {
        poly([[X(13), 23], [X(18.4), 25], [X(18.4), 45], [X(13), 48]], sl(WHT, 0.4, 3), "soft");
        for (const y of [28, 37]) {
          seg(X(16), y, X(16), y + 4.4, 1.2, 1.2, RED, "woodv");
          dot(X(16.4), y + 2.4, 0.3, at5(GOLD, 3));
        }
      }, 0, "wing" + m);
      roof([[X(7), 18], [X(13.4), 21], [X(14.4), 49], [X(5), 49]], 2.6, false);
      part(() => { seg(X(9), 20, X(8), 47, 1.1, 1.1, GRY, "stone"); }, 0, "wr" + m);
    }
    // 中庭の大木
    ell(36, 43.4, 10, 2.6, at5(TAN, 1), 0, true);
    part(() => {
      seg(34, 43.4, 33, 33, 2.3, 1.5, BRN, "woodv"); seg(33, 37, 28, 32, 1.2, 0.8, BRN, "woodv");
      seg(33.4, 36, 39, 31.6, 1.1, 0.7, BRN, "woodv"); seg(34, 43, 31.4, 44, 1, 0.4, BRN); seg(34.4, 43, 37.4, 44, 1, 0.4, BRN);
    }, 0, "trunk");
    [[27, 32, 5.6, 0], [40, 31, 5.6, 1], [33, 28, 7.2, 2], [34, 34.4, 4.6, 3]].forEach((l, n) => {
      const dx = Math.sin(a + l[3]) * 0.9;
      part(() => {
        const cx = l[0] + dx, cy = l[1], r = l[2];
        ell(cx, cy, r, r * 0.82, sl(GRN, 0.3), "leaf");
        for (let i = 0; i < 16; i++) {
          const q = i * 2.4 + n, d = Math.sqrt((i + 0.5) / 16) * 0.95;
          const x = cx + Math.cos(q) * r * d + Math.sin(a * 2 + i) * 0.35, y = cy + Math.sin(q) * r * 0.82 * d;
          ell(x, y, 1.5, 0.9, at5(GRN, y < cy - 1 && x < cx + 1 ? 4 : y > cy + 1.5 ? 1 : i % 3 ? 3 : 2));
        }
      }, at5(GRN, 0));
    });
    // 南の倒座と門
    part(() => {
      rect(6, 52, 55, 8, sl(GRY, 1.4), "stone");
      for (let y = 54; y < 60; y += 2) {
        line(6, y, 60, y, at5(GRY, 1), 0.18, true);
        for (let x = 8 + (y % 4) * 1.5; x < 59; x += 6) line(x, y, x, y + 2, at5(GRY, 1), 0.18, true);
      }
      for (const x of [11, 51]) {
        rect(x - 0.3, 53.6, 5.6, 3.8, at5(BRN, 0));
        rect(x + 0.2, 54.2, 4.6, 2.6, sl(GOLD, 2.4), "paper");
        line(x + 2.5, 54, x + 2.5, 56.6, at5(BRN, 1), 0.2);
      }
    }, 0, "south");
    roof([[7, 48], [59, 48], [62, 53], [4, 53]], 2.6, true);
    part(() => {
      rect(25, 49, 17, 11, sl(RED, 0, 2.4), "woodv");
      rect(28, 51, 11, 9, sl(RED, 1, 3.4), "woodv");
      line(33, 51, 33, 59.6, at5(RED, 0), 0.3);
      for (const x of [30, 32, 35, 37]) for (const y of [53, 55.4, 57.8]) dot(x, y, 0.36, at5(GOLD, 2));
      dot(31.6, 55.6, 0.75, at5(GOLD, 3)); dot(34.6, 55.6, 0.75, at5(GOLD, 3));
      rect(24, 60, 19, 2, sl(GRY, 2), "stone");
    }, 0, "gate");
    roof([[27, 43], [39, 43], [45, 50], [21, 50]], 2.6, true);
    ridge(27, 39, 43, 2.4);
    // 提灯
    for (const [x, ph] of [[20, 0], [47, 1.2]]) {
      const dx = Math.sin(a * 2 + ph) * 1.6;
      line(x, 49.6, x + dx, 52, K, 0.22);
      part(() => {
        ell(x + dx, 55, 3.3, 3.3, RED, "soft");
        for (const o of [-1.7, 0, 1.7]) curve([[x + dx + o * 0.5, 52.4], [x + dx + o, 55], [x + dx + o * 0.5, 57.6]], at5(RED, 1), 0.18, true);
        rect(x + dx - 1.2, 51.6, 3.4, 1.2, sl(GOLD, 1), "metal"); rect(x + dx - 1.2, 57.8, 3.4, 1.2, sl(GOLD, 1), "metal");
        ell(x + dx - 1, 54.2, 0.9, 1.2, at5(GOLD, 3));
      });
      line(x + dx, 59, x + dx * 1.5, 61.4, at5(GOLD, 1), 0.3);
    }
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return siheyuan_hi;
},
function(){
const opera_shell_house_hi = (() => {
  // 貝殻屋根の歌劇場　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const sweep = -10 + (f / N) * 90;
    const light = sl(WHT, 0.2), L1 = hex("#fffbe0"), L2 = hex("#fff2a8");
    function shell(bx0, bx1, tipx, tipy, by) {
      const left = bez([bx0, by], [bx0 + 2, (by + tipy) / 2], [(bx0 + tipx) / 2, tipy + 3], [tipx, tipy], 16);
      const right = bez([tipx, tipy], [tipx + (bx1 - tipx) * 0.45, tipy + (by - tipy) * 0.3], [bx1, by - (by - tipy) * 0.35], [bx1, by], 16);
      part(() => {
        poly(left.concat(right), light, "soft", false, 0.03);
        for (let i = 1; i < 6; i++) {
          const bx = bx0 + (bx1 - bx0) * i / 6;
          const rib = bez([bx, by], [bx, (by + tipy) / 2], [(bx + tipx) / 2, tipy + 5], [tipx, tipy], 12);
          curve(rib, at5(WHT, 1), 0.2, true);
          curve(rib.map(q => [q[0] - 0.55, q[1]]), at5(WHT, 4), 0.18, true);
        }
        for (let t = 1; t < 4; t++) {
          const y = tipy + (by - tipy) * t / 4;
          curve(bez([bx0, y + 4], [(bx0 + tipx) / 2, y], [(bx1 + tipx) / 2, y], [bx1, y + 4], 12), at5(WHT, 2), 0.18, true);
        }
        curve(right, at5(WHT, 0), 0.55, true);
      }, hex("#46406a"), "shell" + bx0);
      // 屋根をすべる光
      const s = kept.get("shell" + bx0), d = G.d;
      for (let k = 0; k < s.pi.length; k++) {
        const i = s.pi[k], X = i % S, Y = (i / S) | 0, v = (X + Y * 0.5) / Z - 0.75 - sweep;
        if (v < 0 || v >= 5) continue;
        if (v >= 1.4 && v < 3.2) d[i] = L2;
        else if (v >= 0.6 && v < 4.2 || ((X + Y) & 1)) d[i] = L1;
      }
    }
    shell(31, 57, 50, 13, 45);
    shell(21, 49, 40, 8, 45);
    shell(12, 39, 29, 14, 45);
    shell(6, 25, 16, 26, 45);
    shell(42, 60, 56, 28, 45);
    part(() => {
      rect(6, 43.6, 55, 4.4, sl(TAN, 1.2), "stone");
      rect(8, 48, 51, 4, sl(BRN, 1.4, 3.4), "stone");
      line(6, 43.6, 60, 43.6, at5(TAN, 4), 0.25);
    }, 0, "deck");
    for (let i = 0; i < 9; i++) {
      const on = (f + i * 5) % N > 6, x = 10 + i * 6;
      part(() => {
        rect(x - 0.2, 44.4, 2.6, 3, on ? sl(GOLD, 2.4) : sl(BRN, 0.4, 2));
      }, at5(BRN, 1), "lamp" + i + on);
      if (on) { dot(x + 0.4, 45, 0.45, W); if ((f + i * 11) % N < 5) spark(x + 1, 45.6, 1.6, at5(GOLD, 3), W); }
    }
    part(() => { poly([[5, 50.6], [61, 50.6], [59, 57], [52, 60.4], [14, 60.4], [7, 57]], sl(BLUE, 0.6, 3), "soft", false, -0.05); }, 0, "sea");
      for (let r = 0; r < 4; r++) {
        const p = [];
        for (let x = 4; x <= 62; x += 1) p.push([x, 52 + r * 2.4 + Math.sin(x * 0.42 + (r % 2 ? -a : a) * 2 + r * 2) * 0.9]);
        for (let i = r % 3; i < p.length - 4; i += 7) {
          curve(p.slice(i, i + 5), at5(BLUE, r ? 3 : 4), 0.3, true);
          if (!r) dot(p[i + 2][0], p[i + 2][1] - 0.4, 0.4, W, true);
        }
      }
    for (let i = 0; i < 4; i++) {
      const x = 18 + i * 10 + Math.sin(a * 2 + i) * 1.4;
      line(x - 1, 54 + (i % 2) * 3, x + 1.6, 54 + (i % 2) * 3, at5(GOLD, 3), 0.22, true);
      line(x - 0.4, 55.2 + (i % 2) * 3, x + 1, 55.2 + (i % 2) * 3, at5(GOLD, 2), 0.18, true);
    }
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return opera_shell_house_hi;
},
function(){
const anemone_bloom_hi = (() => {
  // 風のアネモネ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const s1 = Math.sin(a) * 2.4, s2 = Math.sin(a - 1.1) * 2;
    const A = [24 + s1, 22 + Math.abs(s1) * 0.3], B = [46 + s2, 36];
    function stem(p, r0, r1) {
      part(() => {
        path(p, r0, r1, GRN, "leaf");
        for (let i = 1; i < p.length - 1; i++) dot(p[i][0] - r0 - 0.1, p[i][1], 0.25, at5(GRN, 4));
      });
    }
    stem(bez([31, 61], [30, 46], [24, 36], [A[0], A[1] + 6], 18), 1.5, 1.2);
    stem(bez([33, 61], [38, 52], [45, 48], [B[0], B[1] + 5], 14), 1.4, 1.05);
    for (const [x, y, x2, y2] of [[31, 57, 10, 50], [32, 58, 55, 53], [30, 54, 16, 41]]) {
      part(() => {
        seg(x, y, x2, y2, 1.3, 0.7, GRN, "leaf");
        for (let i = 1; i <= 3; i++) {
          const t = 0.3 + i * 0.2, mx = x + (x2 - x) * t, my = y + (y2 - y) * t, sd = x2 < x ? -1 : 1;
          for (const [ex, ey] of [[mx + sd * 4.4, my - 5 + (i === 3 ? 2 : 0)], [mx + sd * 4.4, my + 3.4]]) {
            seg(mx, my, ex, ey, 1.7, 0.35, sl(GRN, 0.8), "leaf");
            seg((mx + ex) / 2, (my + ey) / 2, ex - sd * 0.2, (my + ey) / 2 - 1.6, 0.8, 0.25, sl(GRN, 1.2));
            line(mx, my, ex, ey, at5(GRN, 4), 0.18, true);
          }
        }
      }, at5(GRN, 0), "lv" + x2);
    }
    function bloom(c, R, col, tilt, vein, ink, id) {
      // 花は基準位置で一度描き、ゆれは位置ずらしで表す
      const step = Math.round(tilt * 40), cx = id ? 46 : 24, cy = id ? 36 : 22, mx = c[0] - cx, my = c[1] - cy;
      part(() => {
      tilt = step / 40;
      for (const i of [4, 3, 5, 2, 6, 1, 0]) {
        const q = Math.PI / 2 + i * TAU / 7 + tilt;
        const x = cx + Math.cos(q) * R * 0.52, y = cy + Math.sin(q) * R * 0.4;
        part(() => {
          ell(x, y, R * 0.53, R * 0.47, col, "soft");
          for (let v = -2; v <= 2; v++) {
            const qq = q + v * 0.17, l = 1.5 - Math.abs(v) * 0.14;
            const ex = cx + Math.cos(qq) * R * 0.52 * l, ey = cy + Math.sin(qq) * R * 0.4 * l;
            line(cx + (ex - cx) * 0.45, cy + (ey - cy) * 0.45, ex, ey, vein, 0.18, true);
          }
          curve([[x + Math.cos(q - 0.9) * R * 0.4, y + Math.sin(q - 0.9) * R * 0.34], [cx + (x - cx) * 1.86, cy + (y - cy) * 1.86], [x + Math.cos(q + 0.9) * R * 0.4, y + Math.sin(q + 0.9) * R * 0.34]], col[20], 0.25, true);
        }, ink);
      }
      ell(cx, cy, R * 0.4, R * 0.34, W, 0, true);
      ell(cx, cy, R * 0.34, R * 0.29, at5(WHT, 2), 0, true);
      part(() => { ell(cx, cy, R * 0.26, R * 0.22, sl(PUR, 0, 2.6), "stone"); }, at5(PUR, 0));
      for (let i = 0; i < 18; i++) {
        const q = i * TAU / 18 + tilt, d = i % 2 ? 0.34 : 0.43;
        const x = cx + Math.cos(q) * R * d, y = cy + Math.sin(q) * R * d * 0.85;
        line(cx + Math.cos(q) * R * 0.22, cy + Math.sin(q) * R * 0.19, x, y, at5(PUR, 1), 0.18);
        dot(x, y, 0.55, at5(PUR, i % 3 ? 0 : 2));
      }
      dot(cx - 1.2, cy - 1.6, 0.8, at5(PUR, 4)); dot(cx - 1.6, cy - 2, 0.35, W);
      }, ink, "bl" + id + step, mx, my);
    }
    bloom(A, 17, RED, s1 * 0.05, at5(RED, 1), at5(RED, 0), 0);
    bloom(B, 13.5, ramp("c04a78 eaa4c0 f4e4f0 fffafc fffefd"), s2 * 0.06 + 0.4, at5(PINK, 3), at5(PINK, 1), 1);
    const t = f / N, x = 37 + t * 20 + Math.sin(a * 2) * 3, y = 14 + t * 38, q = a * 2;
    if (t < 0.92) part(() => {
      seg(x - Math.cos(q) * 2.6, y - Math.sin(q) * 2.1, x + Math.cos(q) * 2.6, y + Math.sin(q) * 2.1, 2.5, 1.1, sl(RED, 0.6), "soft");
      line(x - Math.cos(q) * 2, y - Math.sin(q) * 1.6, x + Math.cos(q) * 1.6, y + Math.sin(q) * 1.3, at5(RED, 1), 0.18, true);
    });
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return anemone_bloom_hi;
}
]);
