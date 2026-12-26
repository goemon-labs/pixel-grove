window.pixelBatch("5351-hi",[
function(){
const papel_picado_hi = (() => {
  // 切り抜き紙の万国旗風飾り　12fps・48コマ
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

  const sag = x => 11 + 5 * Math.sin((x - 4) / 62 * Math.PI);
  const FW = Math.round(17 * Z), FH = Math.round(36 * Z);
  const oval = (u, v, cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), x = u - cx, y = v - cy;
    return Math.hypot((x * c + y * s) / rx, (y * c - x * s) / ry) < 1;
  };
  const flower = (u, v) => {
    const x = u - 8.5, y = v - 16, r = Math.hypot(x, y);
    if (r < 1.1) return true;
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 - Math.PI / 2;
      if (oval(x, y, Math.cos(a) * 4.3, Math.sin(a) * 4.3, 2.5, 1.45, a)) return !(Math.abs(x * Math.sin(a) - y * Math.cos(a)) < 0.25);
      const b = a + TAU / 12;
      if (Math.hypot(x - Math.cos(b) * 6.4, y - Math.sin(b) * 6.4) < 0.85) return true;
    }
    return false;
  };
  const bird = (u, v) => {
    if (Math.hypot(u - 11.4, v - 12.6) < 0.55) return false;
    if (oval(u, v, 7.6, 17.4, 4.6, 3.1, -0.35)) return !(oval(u, v, 7, 17, 3.4, 1.5, -0.55) && !oval(u, v, 7, 17.2, 2.7, 0.9, -0.55));
    if (Math.hypot(u - 11.2, v - 13.4) < 2.5) return true;
    if (u > 13.2 && u < 15.6 && Math.abs(v - 13.6) < (15.6 - u) * 0.45) return true;
    if (u > 1.8 && u < 4.8 && v > 18.4 && v < 23 && Math.abs(v - 18.4 - (4.8 - u) * 1.1) < 1.3) return true;
    return oval(u, v, 6, 22.6, 0.55, 1.9, 0.2) || oval(u, v, 9, 22.4, 0.55, 1.9, -0.2);
  };
  function makeFlag(motif) {
    const m = new Uint8Array(FW * FH);
    const hole = (u, v) => {
      if (motif(u, v)) return true;
      if (Math.hypot((u + 0.2) % 2.9 - 1.45, v - 4.6) < 0.8) return true;
      if (Math.abs((u + 0.2) % 3.4 - 1.7) + Math.abs(v - 28.6) * 0.8 < 1.35) return true;
      if (u < 3.4 || u > 13.6) return Math.abs((u < 9 ? u - 1.9 : u - 15.1)) + Math.abs(v % 4.2 - 2.1) * 0.7 < 0.85 && v > 7 && v < 26;
      return Math.hypot(Math.abs(u - 8.5) - 4.6, Math.abs(v - 16) - 8.6) < 1.1;
    };
    for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) {
      const u = (i + 0.5) / Z, v = (j + 0.5) / Z;
      if (v > 31.6 + 3.6 * Math.abs(Math.sin(u / 17 * Math.PI * 3))) continue;
      if (v > 31 && Math.hypot(u % 5.667 - 2.83, v - 32.6) < 0.75) continue;
      if (!hole(u, v)) m[j * FW + i] = 1;
    }
    for (let j = 1; j < FH - 1; j++) for (let i = 1; i < FW - 1; i++) {
      const k = j * FW + i;
      if (m[k] === 1 && (!m[k - 1] || !m[k - FW])) m[k] = 2;
      else if (m[k] === 1 && (!m[k + 1] || !m[k + FW])) m[k] = 3;
    }
    return m;
  }
  const FLAGS = [
    { x: 6, m: makeFlag(flower), ramp: R("5c0f45 a81f63 e63b87 ff79ae ffc4da"), glow: C("#fff0f7"), ph: 0 },
    { x: 26.5, m: makeFlag(bird), ramp: R("0a3a5c 14709c 22a7cf 6bd5ea c4f4ff"), glow: C("#f0fdff"), ph: 1.6 },
    { x: 47, m: makeFlag(flower), ramp: R("8a4a06 d68a0c ffbe18 ffdf55 fff6b8"), glow: C("#fffbe6"), ph: 3.2 }
  ];
  const ROPE = R("4a2a1c 8a5c3a c99a62 f0d4a0", 8);
  const rope = sprite(() => part(() => {
    for (let x = 4.5; x < 65; x += 0.9) cap(x, sag(x), x + 0.9, sag(x + 0.9), 0.9, 0.9, (v, lx, ly, sx, sy) => pick(ROPE, v + ((sx + sy) % 4 < 2 ? 0.16 : -0.14), sx, sy));
  }));
  const BALL = R("4a2216 8a4a24 c98a4a f4cc8a fff0c8");
  const knots = sprite(() => {
    for (const x of [4.5, 65.5]) {
      part(() => ell(x, sag(x), 2.7, 2.7, BALL));
      part(() => cap(x, sag(x) + 2.6, x + (x < 35 ? -0.6 : 0.6), sag(x) + 9, 0.7, 1.5, R("8c1c34 d0283c ff7a6a", 6)));
    }
  });
  function flag(F, t) {
    const x0 = px(F.x), y0 = py(sag(F.x + 8.5) + 0.6);
    const sway = 3 * Math.sin(t * 2 - F.ph);
    part(() => {
      for (let j = 0; j < FH; j++) {
        const q = j / FH, v = j / Z;
        const dx = Math.round((sway * q * q * 1.2 + Math.sin(v / 6 - t * 3 + F.ph) * q) * Z);
        const dy = Math.round((sag(F.x + 8.5) - sag(F.x + 8.5)) * Z);
        for (let i = 0; i < FW; i++) {
          const k = F.m[j * FW + i];
          if (!k) continue;
          const u = i / Z, x = x0 + i + dx, y = y0 + j + dy;
          const fold = Math.sin(u / 2.7 + v / 8 - t * 2 + F.ph);
          let s = 0.5 + fold * 0.24 - (i / FW - 0.5) * 0.16 + (h2(i, j) - 0.5) * 0.09;
          if (j < 6) s += j < 2 ? 0.28 : -0.1;
          if (k === 2) s += 0.3;
          if (k === 3) s -= 0.2;
          const glint = k === 2 && Math.sin(t * 3 - (u + v) / 4 - F.ph) > 0.8;
          put(x, y, glint ? F.glow : pick(F.ramp, s, x, y));
        }
      }
    });
    for (let u = 2; u <= 15; u += 6.5) part(() => ell(F.x + u + 0.4, sag(F.x + u) + 0.3, 1.1, 1.5, ROPE));
  }
  function scene(f) {
    const t = f * TAU / 48;
    stamp(rope);
    for (const F of FLAGS) flag(F, t);
    stamp(knots);
    const pts = [[14, 31], [53, 27], [36, 41], [20, 45], [60, 42], [31, 24]];
    const k = Math.floor(f / 4) % 6, a = f % 4;
    if (a < 3) spark(pts[k][0], pts[k][1], a === 1 ? 7 : 4, C("#fff6c2"));
    for (let i = 0; i < 7; i++) {
      const p = ((f + i * 7) % 48) / 48;
      const x = 8 + i * 9 + Math.sin(p * TAU + i) * 3, y = 52 + p * 13;
      const c = FLAGS[i % 3].ramp[9 - (i % 2) * 2], w = Math.floor((f + i * 3) / 4) % 2;
      part(() => box(x, y, w ? 1.9 : 1, w ? 1 : 1.9, c, 0.3, 0));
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
return papel_picado_hi;
},
function(){
const moai_statue_hi = (() => {
  // 海を見つめるモアイ像　12fps・48コマ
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

  const STONE = R("24242f 3f3f4e 5d5f6c 7e828b a0a4a6 c3c6c0 e0e2d6", 18);
  const MOSS = R("34462e 56704a 8a9a68 b4be8c", 8);
  const stone = base => (v, lx, ly, x, y) => {
    let s = base + (v - 0.76) * 0.9 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.2 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.12;
    const n = h2(x, y);
    if (n < 0.05) s -= 0.2; else if (n > 0.95) s += 0.16;
    if (vn(x * 0.16 + 9, y * 0.16) > 0.74) s -= 0.08;
    if (vn(x * 0.07 + 3, y * 0.07 + 8) > 0.7 && (ly < 13 || ly > 46) && n > 0.3) return pick(MOSS, s, x, y);
    return pick(STONE, s, x, y);
  };
  function crack(pts) {
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], STONE[2]);
      line(pts[i - 1][0] + 0.45, pts[i - 1][1] + 0.45, pts[i][0] + 0.45, pts[i][1] + 0.45, STONE[14]);
    }
  }
  const statue = sprite(() => {
    part(() => poly([[13, 62], [14, 58], [18, 47], [24, 44], [47, 47], [53, 54], [55, 62]], (v, lx, ly, x, y) => stone(lx < 23 ? 0.66 : lx > 44 ? 0.36 : 0.52)(v, lx, ly, x, y), 3));
    part(() => {
      poly([[22, 8], [27, 5], [45, 5], [50, 9], [52, 19], [47, 21], [48, 30], [46, 40], [49, 44], [46, 46], [49, 49], [45, 52], [45, 56], [38, 58], [26, 54], [21, 40], [20, 20]],
        (v, lx, ly, x, y) => stone(lx < 25 ? 0.68 : lx < 36 ? 0.55 : lx < 42 ? 0.66 : 0.54)(v, lx, ly, x, y), 3);
      poly([[24, 6], [46, 6], [49, 10], [23, 10]], stone(0.68), 1.2);
      poly([[29, 16.5], [52, 16.5], [52.5, 20.5], [31, 20.5]], stone(0.76), 1.6);
      poly([[30, 20.5], [47, 20.5], [47, 29], [43, 30.5], [33, 28]], (v, lx, ly, x, y) => pick(STONE, 0.04 + (ly - 20.5) * 0.028, x, y), 0);
      poly([[43, 20.5], [47, 21], [52, 36], [55, 39.5], [53, 41.5], [45, 40.5], [43, 37]], (v, lx, ly, x, y) => stone(lx < 45.6 ? 0.82 : 0.56)(v, lx, ly, x, y), 1.8);
      poly([[45, 40.5], [53.5, 41.5], [45, 43]], STONE[2], 0);
      ell(46.5, 39.5, 1.6, 1.1, STONE[5]);
      line(37.5, 43.5, 48, 42.5, STONE[15], 2);
      line(38, 45, 48.5, 44.5, STONE[1], 2);
      line(39, 46.5, 47, 46.3, STONE[5]);
      line(39, 48.2, 48, 48, STONE[14], 2);
      line(38, 52.5, 45.5, 52.5, STONE[4], 2);
      line(39, 54, 45, 54, STONE[13]);
      crack([[29, 32], [31, 35], [33, 36.5], [34, 40], [37, 43]]);
      crack([[28, 10], [29.5, 13], [28.5, 15], [30, 16]]);
      crack([[30, 49], [33, 51], [32.5, 54]]);
      line(22, 10, 24, 6, STONE[16]);
    });
    part(() => {
      poly([[25, 18], [29.5, 19], [30.5, 41], [27, 45.5], [23, 42], [22, 21]], stone(0.66), 2);
      line(25.5, 22, 26.5, 38, STONE[5], 2);
      line(26.5, 22, 27.6, 36, STONE[13]);
      line(23.4, 21, 24.4, 40, STONE[15]);
      ell(26.6, 41, 1.7, 2.4, stone(0.5));
    });
  });
  const shade = { x: statue.x, y: statue.y, w: statue.w, h: statue.h, d: statue.d.map(c => mix(c, C("#171a3a"), 0.36)) };
  const eye = sprite(() => part(() => {
    ell(39, 24.2, 4.7, 3, R("8a90a8 b9bfd0 dfe5ee ffffff ffffff", 9));
    ell(40.2, 24.2, 2, 2.5, R("141c30 31405a 5a7090", 6));
    dot(39.4, 23.2, 0xffffffff, 2);
  }, C("#31323f")));
  const GRASS = R("1d3a2c 35703a 4d9a3e 6cb33f 8fd14f c3ea6b", 12);
  const grassBase = sprite(() => part(() => poly([[5, 60], [13, 58], [24, 59], [40, 58], [57, 59], [65, 61], [62, 65], [8, 65]], (v, lx, ly, x, y) => {
    const s = (64 - ly) / 7 + (vn(x * 0.4, y * 0.25) - 0.5) * 0.5 + (h2(x, y) - 0.5) * 0.25;
    return pick(GRASS, s, x, y);
  }, 1)));
  function scene(f) {
    const t = f * TAU / 48;
    const cloud = -18 + f * 2.2;
    for (let j = 0; j < statue.h; j++) {
      const y = statue.y + j, ly = (y - OY) / Z;
      for (let i = 0; i < statue.w; i++) {
        const k = j * statue.w + i;
        if (!statue.d[k]) continue;
        const x = statue.x + i, lx = (x - OX) / Z;
        const d = Math.hypot((lx - cloud) / 11, (ly - 26 - 0.3 * (lx - 34)) / 30);
        put(x, y, d < 1 + BAYER[(y & 3) * 4 + (x & 3)] * 0.3 + 0.05 ? shade.d[k] : statue.d[k]);
      }
    }
    stamp(eye);
    const blink = f % 24;
    if (blink < 6) spark(38, 23, blink < 2 || blink > 3 ? 4 : 8, C("#c8f4ff"));
    stamp(grassBase);
    part(() => {
      for (let i = 0; i < 18; i++) {
        const x = 7.5 + i * 3.1 + (i % 2), base = 61 + (i % 3) * 0.7;
        const lean = Math.sin(t * 2 - i * 0.36) * 1.4, top = base - 4 - ((i * 5) % 4) * 1.1;
        cap(x, base, x - 1.6 + lean, top + 1.4, 0.8, 0.25, GRASS[5]);
        cap(x + 0.6, base, x + 0.8 + lean, top, 0.85, 0.25, (v, lx, ly, sx, sy) => GRASS[ly < top + 2 ? 11 : 9]);
        cap(x + 1.2, base, x + 2.8 + lean, top + 2, 0.8, 0.25, GRASS[7]);
      }
    }, C("#24442c"));
    for (const [x, y, c] of [[12, 62, "#fff4a0"], [52, 63, "#ffffff"], [33, 62.5, "#fff4a0"], [58, 61.5, "#ffc4de"]]) {
      const q = C(c);
      part(() => { dot(x, y, C("#e89a20"), 2); dot(x - 0.9, y, q, 2); dot(x + 0.9, y, q, 2); dot(x, y - 0.9, q, 2); dot(x, y + 0.9, q, 2); }, C("#24442c"));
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
return moai_statue_hi;
},
function(){
const terracotta_warrior_hi = (() => {
  // 兵士の陶像　12fps・48コマ
  const Z = 2.22, SHIFT = 0;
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

  const CLAY = R("2a1c20 4a3430 6e5248 917364 b29686 d3bba8 eeddc8", 18);
  const RED = R("4a1c18 6a342c 8c4a38 b86a4c", 8);
  const clay = (base, amt = 0.85) => (v, lx, ly, x, y) => {
    let s = base + (v - 0.74) * amt + (vn(x * 0.12, y * 0.12) - 0.5) * 0.14 + (h2(x, y) - 0.5) * 0.1;
    if (h2(x + 71, y) > 0.985) s -= 0.22;
    return pick(CLAY, s, x, y);
  };
  const arm = (pts, r) => { for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r[i - 1], r[i], clay(0.56, 0.95)); };
  const lower = sprite(() => {
    part(() => {
      for (const [a, b, c, d] of [[26, 33, 32, 26], [37, 44, 44, 38]]) {
        const mid = (a + b) / 2;
        poly([[a, 49], [b, 49], [c, 59], [d, 59]], (v, lx, ly, x, y) => clay(0.66 - (lx - a) * 0.05, 0.6)(v, lx, ly, x, y), 2);
        for (const yy of [53, 55.8]) { line(mid - 3, yy, mid + 3, yy + 0.4, CLAY[3], 2); line(mid - 3, yy - 0.8, mid + 3, yy - 0.4, CLAY[13]); }
        line(mid - 0.5, 56.5, mid + 1.6, 58.6, CLAY[5]);
      }
    });
    part(() => {
      poly([[24, 59], [32, 59], [33, 64.5], [20, 64.5], [21, 61]], clay(0.6, 1.4), 2);
      poly([[38, 59], [46, 59], [49, 61], [50, 64.5], [37, 64.5]], clay(0.52, 1.4), 2);
      line(21, 63, 32.5, 63, CLAY[4]); line(38, 63, 49, 63, CLAY[3]);
      for (const x of [23, 27, 40, 44]) line(x, 60.5, x + 2, 59.5, CLAY[14]);
    });
    part(() => {
      poly([[24, 41], [46, 41], [49.5, 52], [20.5, 52]], (v, lx, ly, x, y) => {
        const fold = Math.sin((lx - 35) / (ly - 30) * 17);
        return clay(0.6 - (lx - 35) / 80 + fold * 0.14, 0.7)(v, lx, ly, x, y);
      }, 1.4);
      line(21.6, 50, 48.4, 50, CLAY[14]); line(21.4, 50.8, 48.6, 50.8, CLAY[4]);
    });
  });
  const plateAt = (i) => [25.7 + (i % 4) * 4.75, 25.6 + (i >> 2) * 4.75];
  function plate(x, y, ramp, base) {
    part(() => {
      box(x, y, 4.3, 4.3, (v, lx, ly, sx, sy) => pick(ramp, base + (v - 0.74) * 1.3 + (h2(sx, sy) - 0.5) * 0.09 - (ly - y - 2) * 0.03, sx, sy), 0.8, 1.2);
      for (const [a, b] of [[1.2, 1.3], [3.1, 1.3], [2.15, 3]]) { dot(x + a, y + b, ramp[2], 2); dot(x + a - 0.3, y + b - 0.3, ramp[16]); }
    }, CLAY[2]);
  }
  const upper = sprite(() => {
    part(() => poly([[23, 25], [31, 22], [39, 22], [47, 25], [45, 44], [39, 47], [31, 47], [25, 44]], clay(0.34), 2.5));
    for (let i = 0; i < 16; i++) { const [x, y] = plateAt(i); plate(x, y, CLAY, x < 35 ? 0.62 : 0.5); }
    part(() => {
      box(24.6, 44.6, 20.8, 2.6, (v, lx, ly, x, y) => pick(RED, v - 0.25 + ((x + (y >> 1)) % 5 === 0 ? -0.2 : 0), x, y), 1, 1);
      ell(35, 45.9, 1.7, 1.7, CLAY);
    });
    part(() => arm([[21, 30], [17, 40], [22, 46]], [4, 3.5, 2.8]));
    part(() => arm([[49, 30], [53, 40], [52, 46]], [4, 3.5, 2.8]));
    for (const [x, y] of [[22.8, 47], [52, 49]]) part(() => {
      ell(x, y, 3.1, 3.2, clay(0.66));
      for (let k = -1; k <= 1; k++) line(x + k * 1.3, y, x + k * 1.3 + 0.2, y + 2.4, CLAY[4]);
      line(x - 2.2, y - 0.8, x + 1.8, y - 0.8, CLAY[13]);
    });
    for (const [x0, s] of [[17, 0], [43, 1]]) part(() => {
      poly([[x0 + 1, 24], [x0 + 9, 24], [x0 + 11 - s, 33], [x0 - 1 + s, 33]], (v, lx, ly, x, y) => {
        const row = (ly - 24) % 3, cx = (lx - x0 + ((ly - 24) / 3 & 1) * 2) % 4;
        let b = (s ? 0.52 : 0.64) + 0.14 - row * 0.09;
        if (row < 0.55) b = 0.82; else if (row > 2.45 || cx < 0.5) b = 0.24;
        return clay(b, 0.6)(v, lx, ly, x, y);
      }, 1.4);
      dot(x0 + 3, 25.5, CLAY[16], 2); dot(x0 + 7, 25.5, CLAY[16], 2);
    });
    part(() => { box(31, 19.5, 8, 4.5, clay(0.42), 1, 1); line(31, 23, 39, 23, RED[5], 2); });
    part(() => {
      ell(35, 14, 8, 8.5, clay(0.68, 1.0));
      ell(27.2, 15, 1.6, 2.6, clay(0.56)); ell(42.8, 15, 1.6, 2.6, clay(0.42));
      dot(27.3, 15.2, CLAY[4], 2); dot(42.7, 15.2, CLAY[3], 2);
    });
    part(() => poly([[26.8, 13], [27, 9], [31, 5.8], [39, 5.8], [43, 9], [43.2, 13], [40, 10], [30, 10]], (v, lx, ly, x, y) => {
      const s = Math.sin((lx - 35) / (ly - 1) * 26);
      return clay(0.36 + s * 0.15, 0.8)(v, lx, ly, x, y);
    }, 1.2));
    part(() => {
      ell(40, 5.2, 4.2, 3.2, (v, lx, ly, x, y) => clay(0.34 + Math.sin(Math.atan2(ly - 6, lx - 40) * 9) * 0.13, 0.9)(v, lx, ly, x, y));
      line(36, 7.4, 43.4, 7.4, RED[6], 2);
    });
    line(29.6, 12.3, 33.4, 11.7, CLAY[2], 2); line(36.6, 11.7, 40.4, 12.3, CLAY[2], 2);
    for (const x of [31, 37]) {
      line(x, 13.6, x + 2, 13.6, CLAY[1]); box(x + 0.4, 14, 1.5, 1.7, C("#251728"), 0.3, 0); dot(x + 0.7, 14.4, CLAY[17]);
      line(x, 16.3, x + 2, 16.3, CLAY[13]);
    }
    line(35, 14, 34.7, 17, CLAY[15], 2); line(34, 17.6, 36.2, 17.6, CLAY[3], 2);
    cap(34.6, 18.8, 30.8, 20, 0.9, 0.3, CLAY[2]); cap(35.4, 18.8, 39.2, 20, 0.9, 0.3, CLAY[2]);
    line(33.4, 20.4, 36.6, 20.4, RED[5], 2); line(34, 21.4, 36, 21.4, CLAY[14]);
  });
  const DUST = [C("#eddcb8"), C("#d8c09a"), C("#a88a6c")];
  function scene(f) {
    const t = f * TAU / 48;
    const by = Math.sin(t * 2) > 0.5 ? 2 : 0;
    const on = Math.floor(f / 2) % 24;
    stamp(lower);
    stamp(upper, 0, by);
    if (on < 16) {
      const [x, y] = plateAt(on);
      plate(x, y + by / Z, CLAY, 0.94);
      spark(x + 1, y + 1 + by / Z, 4, C("#fff6de"));
    } else {
      const x0 = on % 2 ? 43 : 17;
      part(() => box(x0 + 2.6, 27.5 + by / Z, 4.8, 2.4, CLAY[17], 0.8, 0), CLAY[12]);
      spark(x0 + 5, 28.6 + by / Z, 6, C("#fff6de"));
    }
    for (let i = 0; i < 30; i++) {
      const p = ((f + i * 11) % 24) / 24, side = i % 2 ? 1 : -1;
      const x = 35 + side * (15 + (i % 4) * 2 + p * 9 + (i % 3) * 0.7), y = 64 - p * (6 + (i % 5) * 2);
      const c = DUST[p < 0.35 ? 0 : p < 0.7 ? 1 : 2];
      if (p < 0.5 && i < 14) part(() => ell(x, y, 1.6 - p, 1.3 - p * 0.8, c), DUST[2]);
      else dot(x, y, c, p < 0.7 ? 2 : 1);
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
return terracotta_warrior_hi;
},
function(){
const xmas_stocking_hi = (() => {
  // 暖炉の贈り物靴下　12fps・48コマ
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

  const RED = R("3e0618 6d1027 a4172f d0292f ee4a38 ff7b59 ffb090", 18);
  const WHITE = R("7a82a8 a9b4cf d5ddec f4f6fb ffffff", 14);
  const FUR = R("4a2416 6b3d25 9a5f33 c4854a e3ac6b f8d296", 16);
  const GREEN = R("12382c 2b6a45 39874e 56a85e 8ed080", 10);
  const GOLD = R("6a3c08 c98c22 f0bd3c ffe27a fff8c8", 9);
  const K = C("#251728");
  const fur = base => (v, lx, ly, x, y) => pick(FUR, base + (v - 0.6) * 0.85 + (vn(x * 0.55, y * 0.28) - 0.5) * 0.24 + (h2(x, y) - 0.5) * 0.1, x, y);
  const fluff = (v, lx, ly, x, y) => pick(WHITE, v * 0.75 + 0.22 - (lx - 35) / 90 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.45, x, y);
  const cane = sprite(() => part(() => {
    const pts = [[44, 31], [44, 11], [45, 8], [48, 5.8], [52, 5.8], [55, 9], [55, 14.5]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      cap(a[0], a[1], b[0], b[1], 2.7, 2.7, (v, lx, ly, x, y) => {
        const s = (((lx + ly) % 6) + 6) % 6;
        return s < 2.6 ? pick(RED, v * 0.8, x, y) : s > 4 && s < 4.6 ? pick(RED, v * 0.8 + 0.1, x, y) : pick(WHITE, v * 0.9 + 0.12, x, y);
      });
    }
    line(42.8, 12, 42.8, 28, 0xffffffff);
  }));
  const bear = sprite(() => {
    part(() => {
      for (const [x, k] of [[22, 0.56], [39, 0.46]]) { ell(x, 11, 4.6, 4.6, fur(k)); ell(x, 11.3, 2.3, 2.3, R("8a4a48 c98574 f0b9a0 ffd8c8", 8)); }
    });
    part(() => {
      ell(30.5, 20, 11.2, 10.2, fur(0.6));
      ell(30.5, 24, 5.6, 4.1, (v, lx, ly, x, y) => pick(R("a87a58 d9b184 f4d9ac fff0d0 fffae8", 10), v * 0.9 + 0.1 + (h2(x, y) - 0.5) * 0.14, x, y));
      part(() => { ell(30.5, 22, 2.4, 1.7, R("120a18 251728 4a3450 8c7590", 8)); }, null);
      dot(29.7, 21.3, C("#d8c8e0"), 2);
      line(30.5, 23.6, 30.5, 25.4, K);
      line(30.5, 25.6, 28.4, 26.4, K); line(30.5, 25.6, 32.8, 26, K); line(33, 25.8, 33.4, 24.9, K);
      for (const [x, k] of [[23.2, 0], [34.8, 1]]) { line(x + 0.4, 15.2 + k * 0.2, x + 3, 15 + k * 0.4, FUR[2], 2); }
      for (const x of [23.6, 37.4]) ell(x, 23.2, 2, 1.2, C("#ef8478"));
      for (let k = 0; k < 3; k++) { line(22.6 + k * 1.2, 22.6, 22 + k * 1.2, 23.8, C("#ffb4a4")); line(36.6 + k * 1.2, 22.6, 36 + k * 1.2, 23.8, C("#ffb4a4")); }
    });
  });
  function eyes(dy, blink) {
    for (const ex of [24.2, 35]) {
      if (blink) line(ex, 19 + dy, ex + 2.6, 19 + dy, K, 2);
      else part(() => { ell(ex + 1.3, 18.8 + dy, 1.6, 2.1, K); dot(ex + 0.7, 17.8 + dy, 0xffffffff, 2); dot(ex + 1.8, 19.9 + dy, C("#a890c0")); }, null);
    }
  }
  const leg = [[21, 30], [50, 30], [49, 47], [48, 57], [43, 63], [34, 65.5], [18, 65.5], [11, 62], [9, 57], [11, 52], [17, 49], [23, 47], [22, 39]];
  const sock = sprite(() => {
    part(() => {
      const knit = (v, lx, ly, x, y) => {
        const row = y % 5, col = (x + (row < 3 ? row : 5 - row)) % 5;
        let s = 0.62 - (lx - 30) / 52 - (ly - 50) / 100 + (v - 0.76) * 0.7;
        s += col === 0 ? -0.12 : col === 2 ? 0.07 : 0;
        return pick(RED, s + (h2(x, y) - 0.5) * 0.06, x, y);
      };
      poly(leg, knit, 4);
      const patch = (v, lx, ly, x, y) => pick(GREEN, v - 0.18 + ((x + y) % 4 === 0 ? -0.2 : (x - y) % 4 === 0 ? 0.12 : 0), x, y);
      poly([[11, 55], [16, 52], [20.5, 56], [20, 65], [13, 63.5], [9, 58]], patch, 2.5);
      poly([[49.5, 49], [42, 50], [39, 55], [41, 63.5], [46, 61], [49, 55]], patch, 2.5);
      for (const [x0, y0, x1, y1] of [[20.4, 56, 20, 64.6], [39.2, 55, 41, 62.8]]) {
        for (let k = 0; k < 5; k++) {
          const x = x0 + (x1 - x0) * k / 4.4, y = y0 + (y1 - y0) * k / 4.4;
          line(x - 1.3, y - 0.3, x + 1.3, y + 0.9, GOLD[6], 2);
        }
      }
    });
    part(() => {
      for (let x = 21; x <= 50; x += 3.2) { ell(x, 30.5, 2.8, 2.8, fluff); ell(x + 1.2, 37, 2.8, 2.5, fluff); }
      box(19.4, 30, 33, 7.6, fluff, 3, 2);
    });
    for (const x of [25, 35, 45]) part(() => {
      ell(x - 1.4, 33.6, 1.5, 0.9, GREEN); ell(x + 1.6, 33.4, 1.5, 0.9, GREEN);
      ell(x, 33.8, 1, 1, RED); dot(x - 0.3, 33.4, RED[15]);
    }, C("#7a82a8"));
  });
  const bell = sprite(() => part(() => {
    cap(49, 29, 55.5, 27, 1.2, 1.2, GOLD); cap(55.5, 27, 55.5, 34, 1, 1, GOLD);
    ell(55.5, 35.5, 2.3, 2.3, GOLD); line(54, 36.4, 57, 36.4, GOLD[0]);
  }));
  const paws = sprite(() => {
    for (const [x, y] of [[20.4, 26], [41.6, 27]]) part(() => {
      ell(x, y, 3.3, 2.8, fur(0.64));
      for (let k = -1; k <= 1; k++) line(x + k * 1.4, y + 0.6, x + k * 1.4, y + 2.4, FUR[1]);
    });
  });
  function flake(x, y, on) {
    const c = on ? 0xffffffff : C("#f0d4e0");
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      line(x, y, x + ca * 3.4, y + sa * 3.4, c);
      line(x + ca * 2.1, y + sa * 2.1, x + ca * 2.1 + Math.cos(a + 0.9) * 1.1, y + sa * 2.1 + Math.sin(a + 0.9) * 1.1, c);
      line(x + ca * 2.1, y + sa * 2.1, x + ca * 2.1 + Math.cos(a - 0.9) * 1.1, y + sa * 2.1 + Math.sin(a - 0.9) * 1.1, c);
    }
    dot(x, y, c, 3);
    if (on) spark(x, y, 4, C("#ffd9a0"));
  }
  function scene(f) {
    const t = f * TAU / 48;
    const bob = Math.round((2.5 * Math.sin(t * 2) - 0.5) * Z);
    stamp(cane, Math.round(Math.sin(t * 2 - 1) * Z), 0);
    stamp(bear, 0, bob);
    eyes(bob / Z, f % 24 >= 20 && f % 24 < 22);
    stamp(sock);
    const s = Math.floor(f / 8) % 3;
    flake(35, 45, s === 0); flake(28, 56, s === 1); flake(44, 41, s === 2);
    for (const [x, y] of [[27, 40], [44, 50], [33, 52], [28, 43], [40, 57], [23, 59]]) dot(x, y, C("#ffd9a0"), 2);
    stamp(bell);
    stamp(paws, 0, bob);
    const sp = [[12, 16], [61, 43], [10, 37], [62, 22]];
    const k = Math.floor(f / 6) % 4, a = f % 6;
    if (a < 4) spark(sp[k][0], sp[k][1], a === 1 || a === 2 ? 7 : 3, C("#ffe27a"));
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
return xmas_stocking_hi;
},
function(){
const sarangi_hi = (() => {
  // 弓弾きサーランギ　12fps・48コマ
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

  const WOOD = R("2a0e14 4b1f22 76301f a44a22 c96d2c e89a47 ffc878", 18);
  const SKIN = R("8a6444 c9a477 e6c896 f7e3b4 fff2d2", 12);
  const GOLD = R("6a3c08 b8771c f0bd3c ffe27a fff8c8", 9);
  const BONE = R("5a4030 8a6a4a d8b47c fff0c8", 10);
  const grain = base => (v, lx, ly, x, y) => {
    const g = Math.sin(lx * 2.1 + vn(lx * 0.25, ly * 0.09) * 9);
    let s = base - (lx - 34) / 52 + (v - 0.76) * 0.9 + (g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (h2(x, y) - 0.5) * 0.05;
    return pick(WOOD, s, x, y);
  };
  const body = sprite(() => {
    part(() => {
      poly([[28, 5], [40, 5], [42.5, 8], [42.5, 24], [25.5, 24], [25.5, 8]], grain(0.64), 2.5);
      box(30, 8.5, 8, 13, (v, lx, ly, x, y) => pick(WOOD, 0.08 + (lx - 30) * 0.02, x, y), 2, 0);
      line(29, 6, 39, 6, WOOD[15], 2);
      for (let y = 10; y < 20; y += 2.4) line(30.5, y, 37.5, y, WOOD[5]);
    });
    part(() => { ell(34, 4.8, 3.4, 2, GOLD); dot(34, 4.4, GOLD[8], 2); });
    for (let i = 0; i < 4; i++) {
      const y = 8 + i * 4;
      for (const [a, b, e, yy] of [[26, 22.5, 21, y], [42, 45.5, 47, y + 2]]) part(() => {
        cap(a, yy, b, yy, 0.9, 0.9, WOOD);
        ell(e, yy, 2.4, 1.7, BONE); dot(e, yy, BONE[1], 2);
      });
    }
    part(() => {
      const shape = [[22, 22], [47, 22], [50, 27], [50, 33], [45, 38], [45, 43], [52, 48], [52, 62], [49, 65.5], [20, 65.5], [17, 62], [17, 48], [24, 43], [24, 38], [19, 33], [19, 27]];
      poly(shape, grain(0.66), 3.2);
      poly([[30, 24], [39, 24], [38, 44], [31, 44]], (v, lx, ly, x, y) => pick(WOOD, lx < 33 ? 0.14 : 0.05, x, y), 0);
      for (let y = 26; y < 43; y += 2.2) for (const x of [31.8, 36.8]) { dot(x, y, BONE[8], 2); dot(x, y + 0.6, BONE[2]); }
      for (const [x, y] of [[21.5, 28], [47.5, 28], [20, 52], [20, 58]]) { ell(x, y, 1.1, 1.1, BONE); }
      line(30, 24, 31, 44, WOOD[12]); line(39, 24, 38, 44, WOOD[1]);
    });
    part(() => {
      poly([[22, 47], [47, 47], [48, 61], [21, 61]], (v, lx, ly, x, y) => pick(SKIN, 0.95 - (lx - 22) / 36 - (ly - 47) / 60 + (vn(x * 0.25, y * 0.25) - 0.5) * 0.22 + (h2(x, y) - 0.5) * 0.08, x, y), 2);
      box(20.6, 45.6, 28.8, 2.3, GOLD, 0.6, 1);
      for (let x = 23; x < 48; x += 2.6) { dot(x, 46.6, C("#7a3a20"), 2); }
      for (let x = 23; x < 47; x += 3) { dot(x, 59.6, GOLD[2], 2); dot(x + 1.5, 49, GOLD[3]); }
    });
    part(() => {
      poly([[27.5, 55], [41.5, 55], [40, 58], [29, 58]], BONE, 1.2);
      box(29.6, 57.6, 2.4, 2.6, BONE, 0.4, 0.8); box(37, 57.6, 2.4, 2.6, BONE, 0.4, 0.8);
    });
    line(34.5, 58, 34.5, 65, C("#d9d2e6"));
  });
  const bowSp = sprite(() => part(() => {
    for (let i = 0; i < 46; i++) {
      const q = i / 46, q2 = (i + 1) / 46;
      const x = 11 + i, y = 56 - q * 14 - 2 - Math.sin(q * Math.PI) * 6;
      cap(x, y + 0.8, x + 1, 56 - q2 * 14 - 1.2 - Math.sin(q2 * Math.PI) * 6, 1.15, 1.15, WOOD);
    }
    for (let k = 0; k < 3; k++) line(11, 57 + k * 0.45, 57, 43 + k * 0.45, C(k === 1 ? "#d9d2e6" : "#ffffff"));
    box(9, 53.6, 4.2, 5.4, GOLD, 1.2, 1.4);
    box(55.6, 39.6, 4.2, 5.4, (v, lx, ly, x, y) => pick(WOOD, v * 0.4, x, y), 1.2, 1.4);
    dot(57.6, 42, GOLD[6], 2);
    for (let x = 17; x < 24; x += 1.6) line(x, 56 - (x - 11) * 0.304 - 2 - Math.sin((x - 11) / 46 * Math.PI) * 6 - 0.4, x, 56 - (x - 11) * 0.304 - Math.sin((x - 11) / 46 * Math.PI) * 6, GOLD[5]);
  }));
  function note(x, y, c) {
    part(() => {
      ell(x, y, 2.2, 1.7, c);
      cap(x + 1.8, y, x + 1.8, y - 7, 0.55, 0.55, c);
      cap(x + 1.8, y - 7, x + 4.6, y - 4.4, 0.8, 0.4, c);
    });
  }
  const NY = R("a86c08 ffb020 ffd44a fff6b0", 8), NB = R("1f6a8c 3fb4d4 7fd8e8 d8faff", 8);
  function scene(f) {
    const t = f * TAU / 48;
    const bow = 6 * Math.sin(t * 2);
    const moving = Math.abs(Math.cos(t * 2)) > 0.3;
    stamp(body);
    const flip = f % 2 ? 1 : -1;
    const wave = y => y > 24 && y < 55 ? Math.sin((y - 24) / 31 * Math.PI) : 0;
    [31, 33, 35, 37].forEach((x, i) => {
      const c = C(i === 1 || i === 2 ? "#fff6c8" : "#d9d2e6");
      const ph = flip * (i % 2 ? -1 : 1);
      let prev = null;
      for (let y = 9; y <= 62; y += 1.5) {
        const X = x + (moving ? wave(y) * ph * 0.9 : 0);
        if (prev) { line(prev, y - 1.5, X, y, c); if (moving && wave(y) > 0.6 && i % 3 === 0) dot(x - ph * 0.9 * wave(y), y, C("#a99cbc")); }
        prev = X;
      }
    });
    for (let y = 27; y < 55; y += 1.6) { dot(28.6, y, C("#a99cbc")); dot(40.4, y + 0.8, C("#a99cbc")); }
    stamp(bowSp, Math.round(bow * Z), 0);
    if (moving) {
      const k = f % 8;
      note(10, 34 - k, NY);
      note(56, 26 - (k + 4) % 8, NB);
    } else {
      spark(10, 30, 4, NY[5]); spark(58, 22, 4, NB[5]);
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
return sarangi_hi;
},
function(){
const claves_hi = (() => {
  // 拍子を刻むクラベス　12fps・48コマ
  const Z = 2.3, SHIFT = 1;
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

  const ROSE = R("2a0a12 4a1620 7b2420 ab3d22 d2622c f29a52 ffc58a", 18);
  const SKIN = R("7a3a38 a85a48 d88a64 f5b488 ffd6ae ffeccc", 16);
  const BLUE = R("0c2a4c 1d4f86 2d78b8 57a8e0 a8dcff", 10), ORANGE = R("5a3008 a96510 e0981c ffc93c ffeaa0", 10);
  const skin = (v, lx, ly, x, y) => pick(SKIN, v * 0.88 + 0.08 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08, x, y);
  function stick(x0, y0, x1, y1) {
    return sprite(() => part(() => {
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      let nx = -dy / len, ny = dx / len;
      if (ny > 0) { nx = -nx; ny = -ny; }
      cap(x0, y0, x1, y1, 3.6, 3.6, (v, lx, ly, x, y, t, s) => {
        const g = Math.sin(s * 9 + vn(t * 9, s * 2) * 5);
        const gloss = Math.abs((lx - x0) * nx + (ly - y0) * ny - 1.7) < 0.45 && t > 0.06 && t < 0.62;
        return gloss ? ROSE[t < 0.4 ? 17 : 15] : pick(ROSE, v * 0.9 - 0.02 + (g > 0.8 ? -0.18 : g < -0.85 ? 0.08 : 0), x, y);
      });
      ell(x1, y1, 2.9, 2.9, (v, lx, ly, x, y) => {
        const r = Math.hypot(lx - x1, ly - y1);
        return pick(ROSE, v * 0.6 + 0.34 + (r % 1.1 < 0.4 ? -0.2 : 0.05), x, y);
      });
    }));
  }
  function hand(x, y, s, sleeve) {
    return sprite(() => {
      part(() => {
        cap(x - s * 4, y + 4, x - s * 6, y + 7, 4.8, 5.1, (v, lx, ly, px_, py_, t) => pick(sleeve, v + ((t * 8 | 0) % 2 ? -0.09 : 0.03), px_, py_));
      });
      part(() => { cap(x - s * 5, y + 5, x - s * 1, y + 1, 4.5, 5, skin); ell(x, y, 5.6, 5.1, skin); });
      for (let i = 0; i < 3; i++) part(() => {
        cap(x + s * (i * 2.6 - 3), y + i * 1.2 - 1, x + s * (i * 2.6 - 1), y + i * 1.2 + 4, 1.65, 1.6, skin);
        ell(x + s * (i * 2.6 - 0.9), y + i * 1.2 + 4, 0.8, 0.9, SKIN[14]);
      }, SKIN[0]);
      part(() => { cap(x - s * 3, y - 4, x + s * 3, y - 3, 1.95, 1.7, skin); ell(x + s * 3, y - 3.2, 0.9, 0.8, SKIN[15]); }, SKIN[0]);
    });
  }
  const stickA = stick(17, 52, 48, 25), stickB = stick(53, 52, 22, 25);
  const handA = hand(20, 50, 1, BLUE), handB = hand(50, 50, -1, ORANGE);
  const LIFT = [0, 0, 1, 2, 4, 6, 8, 9, 10, 11, 11, 11, 11, 11, 11, 10, 10, 10, 11, 12, 11, 8, 4, 1];
  const STAR = [R("a85a08 ffb020 ffd93d fff29a ffffff", 8), R("a82860 e8508c ff8fc0 ffc4de ffffff", 8)];
  function star(x, y, r, ramp) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - Math.PI / 2, q = i % 2 ? r * 0.44 : r;
      pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    part(() => { poly(pts, (v, lx, ly, sx, sy) => pick(ramp, 1.05 - Math.hypot(lx - x, ly - y) / r * 0.7, sx, sy), 0); });
  }
  function scene(f) {
    const k = f % 24, lift = LIFT[k];
    const a = Math.round(lift * 0.3 * Z), b = Math.round(lift * Z);
    stamp(stickA, -a, a);
    stamp(stickB, a, -b);
    stamp(handA, -a, a);
    stamp(handB, a, -b);
    if (k < 6) {
      const r = 5 + k * 2.4, cx = 35, cy = 36;
      for (let i = 0; i < 6; i++) {
        const an = -Math.PI / 2 + (i - 2.5) * 0.85;
        const x = cx + Math.cos(an) * r * 1.6, y = cy - 6 + Math.sin(an) * r * 1.25;
        star(x, y, k < 4 ? 3.6 : 2.4, STAR[i % 2]);
        line(cx + Math.cos(an) * r * 0.9, cy - 6 + Math.sin(an) * r * 0.7, cx + Math.cos(an) * r * 1.15, cy - 6 + Math.sin(an) * r * 0.9, STAR[i % 2][3], 2);
      }
      if (k < 3) spark(cx, cy, 13 - k * 3, C("#fff29a"));
    } else {
      const q = (f % 12) / 12;
      spark(12, 20 - q * 4, 4, C("#ffd93d"));
      spark(60, 26 - q * 4, 4, C("#ff8fc0"));
      star(9, 33 - q * 3, 1.8, STAR[0]);
      star(61, 14 + q * 2, 1.8, STAR[1]);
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
return claves_hi;
},
function(){
const ocean_drum_hi = (() => {
  // 波音のオーシャンドラム　12fps・48コマ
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

  const WOOD = R("34160e 5a2a1c 8a4423 b8652b dd8c3a f6b85c ffdc98", 18);
  const SEA = R("14507c 1f78a8 2f98c4 4fb4d4 7fd4e4 bfeaf2 eafcff", 16);
  const BRASS = R("6a3c08 b8771c f0bd3c ffe27a fff8c8", 9);
  const inEll = (x, y, rx, ry, cx = 35, cy = 31) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const rimWood = (base) => (v, lx, ly, x, y) => {
    const g = Math.sin((Math.hypot((lx - 35) / 31, (ly - 31) / 21) * 38) + vn(lx * 0.18, ly * 0.3) * 6);
    return pick(WOOD, base + (v - 0.7) * 0.6 + (g > 0.82 ? -0.14 : g < -0.9 ? 0.08 : 0) + (h2(x, y) - 0.5) * 0.05, x, y);
  };
  const side = sprite(() => part(() => {
    area(2, 2, 68, 68, (x, y, sx, sy) => {
      if (!(inEll(x, y, 31, 21, 35, 40) || (y >= 31 && y <= 40 && x >= 4 && x <= 66)) || inEll(x, y, 31, 21)) return 0;
      const nx = (x - 35) / 31;
      let s = 0.62 - nx * 0.3 - nx * nx * 0.18 + (vn(x * 0.7, y * 0.12) - 0.5) * 0.24;
      if ((x + 40) % 11 < 0.45) s -= 0.28;
      const edge = 31 + 21 * Math.sqrt(Math.max(0, 1 - nx * nx));
      if (y - edge < 1.4) s += 0.14;
      if (y - edge > 7) s -= 0.16;
      return pick(WOOD, s, sx, sy);
    });
    for (let x = 10; x < 66; x += 7.2) {
      const y = 36 + 21 * Math.sqrt(1 - ((x - 35) / 31) ** 2);
      ell(x, y, 1.3, 1.3, BRASS);
    }
    for (let a = 0.18; a < Math.PI - 0.1; a += 0.14) {
      line(35 + Math.cos(a) * 30.8, 33.6 + Math.sin(a) * 21, 35 + Math.cos(a + 0.07) * 30.8, 33.6 + Math.sin(a + 0.07) * 21, BRASS[2], 2);
    }
  }));
  const rim = sprite(() => part(() => {
    area(2, 2, 68, 62, (x, y, sx, sy) => {
      if (!inEll(x, y, 31, 21) || inEll(x, y, 26.5, 17)) return 0;
      const d = Math.hypot((x - 35) / 31, (y - 31) / 21), bevel = Math.sin((d - 0.83) / 0.17 * Math.PI);
      const nx = (x - 35) / 31, ny = (y - 31) / 21;
      return rimWood(0.66 - nx * 0.22 - ny * 0.2 + bevel * 0.14)(0.7, x, y, sx, sy);
    });
    area(8, 12, 62, 50, (x, y) => inEll(x, y, 26.5, 17) && !inEll(x, y, 25.5, 16) ? WOOD[y < 31 ? 1 : 12] : 0);
  }));
  const beads = [0, 1, 2].map(k => sprite(() => part(() => {
    ell(35, 31, 1.55, 1.55, R(["181c34 2a3050 59678c 9aa8d0 ffffff", "181c34 2a3050 7c88b0 c0cae8 ffffff", "0c1024 1e2440 46527a 7c88b0 dce4ff"][k], 9));
    dot(34.4, 30.4, 0xffffffff);
  }, C("#10182c"))));
  function scene(f) {
    const t = f * TAU / 48;
    const tilt = 5 * Math.sin(t);
    const shift = x => Math.round(tilt * ((x + 0.5 - OX) / Z - 35) / 31 * Z);
    stampCols(side, shift);
    part(() => {
      const wt = t * 2;
      for (let x = Math.ceil(OX + 9 * Z); x < OX + 61 * Z; x++) {
        const lx = (x + 0.5 - OX) / Z, q = (lx - 35) / 25.6, half = 16 * Math.sqrt(Math.max(0, 1 - q * q));
        const sh = shift(x), surf = 34 + 2 * Math.sin(lx / 6 + wt) - tilt * q * 0.8;
        for (let y = Math.round(OY + (31 - half) * Z) + sh, end = Math.round(OY + (31 + half) * Z) + sh; y <= end; y++) {
          const ly = (y - sh + 0.5 - OY) / Z;
          const w = Math.sin(lx / 3.4 + ly / 1.9 - wt + Math.sin(lx / 7 + ly / 5) * 1.6);
          let s;
          if (ly > surf) {
            s = 0.55 - (ly - surf) * 0.028 + (w > 0.75 ? 0.2 : w < -0.8 ? -0.1 : 0);
            if (ly - surf < 0.9) s = 0.92;
          } else s = 0.82 - (ly - 16) * 0.008 + (w > 0.9 ? 0.18 : 0);
          if (Math.abs(q * q + ((ly - 31) / 16) ** 2 - 0.9) < 0.1 && ly < 31) s -= 0.2;
          put(x, y, pick(SEA, s, x, y));
        }
      }
    }, null);
    stampCols(rim, shift);
    const slosh = -Math.sin(t);
    const dots = [];
    for (let i = 0; i < 54; i++) {
      const a = (i * 2.39996) % TAU, r = Math.sqrt((i + 0.5) / 54);
      const x = 35 + slosh * 8 + Math.cos(a) * r * (19.5 - 4 * Math.abs(slosh)) + Math.sin(t * 3 + i) * 0.6;
      let y = 34 + Math.sin(a) * r * 11 + Math.sin(x / 5 - t * 3) * 2.2 * Math.abs(Math.cos(t)) - Math.cos(a) * r * slosh * 2;
      const nx = (x - 35) / 24, ny = (y - 31) / 14.5, d = Math.hypot(nx, ny);
      if (d > 1) y = 31 + ny / d * 14.5;
      dots.push([x, y, i % 3]);
    }
    dots.sort((a, b) => a[1] - b[1]);
    for (const [x, y, k] of dots) stamp(beads[k], Math.round((x - 35) * Z), Math.round((y - 31 + tilt * (x - 35) / 31) * Z));
    const sh = x => tilt * (x - 35) / 31;
    line(15, 25 + sh(15), 25, 18.5 + sh(25), 0xffffffff, 2);
    line(19, 27 + sh(19), 24, 23.5 + sh(24), 0xffffffff);
    line(28, 17 + sh(28), 33, 16 + sh(33), SEA[15]);
    line(52, 41 + sh(52), 57, 36 + sh(57), SEA[14], 2);
    for (const [x, y] of [[12, 34], [58, 28], [35, 49]]) spark(x, y + sh(x), 2, BRASS[6]);
    const dir = Math.cos(t) > 0 ? -1 : 1;
    if (Math.abs(Math.cos(t)) > 0.55) {
      for (let k = 0; k < 3; k++) {
        const x = 35 + dir * (17 + k * 5.5), y = 6.5 + k * 1.6;
        part(() => {
          let prev = null;
          for (let i = 0; i <= 8; i++) {
            const X = x - 3.6 + i * 0.9, Y = y - Math.sin(i / 8 * Math.PI) * 2.2;
            if (prev) cap(prev[0], prev[1], X, Y, 0.55, 0.55, SEA[i < 4 ? 8 : 5]);
            prev = [X, Y];
          }
        });
      }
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
return ocean_drum_hi;
},
function(){
const reed_organ_hi = (() => {
  // 足踏みオルガン　12fps・48コマ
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

  const AMB = R("2a100c 4a2016 7a3618 a85420 d07a2c eea348 ffcc7a", 18);
  const BRASS = R("6a3c08 b8771c f0bd3c ffe27a fff8c8", 9);
  const IVORY = R("8a7a5c a8936c d8c9a8 f2ead6 fffaf0 ffffff", 12);
  const EBONY = R("140c1a 2a1c30 4a3858 8a7a9c", 8);
  const VELVET = R("2e0c1a 5e1b2e 8c2f3a b85058", 8);
  const wood = (base, horiz = true) => (v, lx, ly, x, y) => {
    const g = horiz ? Math.sin(ly * 3.1 + vn(lx * 0.12, ly * 0.4) * 8) : Math.sin(lx * 3.1 + vn(lx * 0.4, ly * 0.12) * 8);
    return pick(AMB, base + (v - 0.76) * 0.95 - (lx - 35) / 150 + (g > 0.8 ? -0.13 : g < -0.92 ? 0.08 : 0) + (h2(x, y) - 0.5) * 0.04, x, y);
  };
  const upper = sprite(() => {
    part(() => {
      poly([[14, 13], [18, 9], [28, 8], [35, 4.5], [42, 8], [52, 9], [56, 13]], wood(0.6), 1.8);
      box(10, 13, 51, 3.4, wood(0.72), 0.8, 1.2);
      box(29.5, 7.6, 12, 3.8, wood(0.3), 1.6, 1);
      for (const x of [32, 35.5, 39]) ell(x, 9.5, 1, 1, BRASS);
      for (const [x, s] of [[20, 1], [50, -1]]) for (let a = 0; a < 5.4; a += 0.3) {
        const r = 2.4 - a * 0.36;
        dot(x + Math.cos(a) * r * s, 10.8 - Math.sin(a) * r * 0.7, AMB[14], 2);
      }
    });
    part(() => { ell(35.5, 4.6, 1.6, 1.6, BRASS); });
    part(() => {
      box(11, 17, 49, 11.6, wood(0.56), 0.6, 1.6);
      box(12.6, 18.4, 45.8, 8.4, wood(0.4), 1, 0.8);
    });
  });
  const lower = sprite(() => {
    part(() => {
      box(7, 40, 57, 3.2, wood(0.74), 0.6, 1.2);
      box(10, 43, 51, 19.4, wood(0.56, false), 0.4, 1.8);
      box(8, 62, 8.4, 4.2, wood(0.46), 1, 1.2); box(54.6, 62, 8.4, 4.2, wood(0.46), 1, 1.2);
      for (const x of [11.6, 34.2, 57]) { box(x, 44, 2.4, 17, wood(0.68, false), 1, 1); ell(x + 1.2, 45.4, 0.8, 0.8, BRASS); }
    });
    for (const x0 of [15, 39]) part(() => {
      box(x0, 45, 17, 10.4, AMB[2], 2.4, 0);
      box(x0 + 0.8, 45.8, 15.4, 8.8, (v, lx, ly, x, y) => {
        const a = (x + y) % 8, b = (x - y + 800) % 8;
        return a === 0 || b === 0 ? VELVET[6] : a === 4 && b === 4 ? BRASS[6] : pick(VELVET, 0.42 - (ly - 46) * 0.03, x, y);
      }, 2, 0);
      for (let x = x0 + 2; x < x0 + 16; x += 1.6) dot(x, 45.4, BRASS[x % 3 < 1.5 ? 6 : 3]);
    });
  });
  const keybed = sprite(() => part(() => {
    box(6, 29, 59, 10.4, AMB[1], 0.4, 0);
    box(4.8, 28.8, 2.6, 11.4, wood(0.7, false), 0.8, 1); box(63.6, 28.8, 2.6, 11.4, wood(0.4, false), 0.8, 1);
  }));
  const knob = [false, true].map(pulled => sprite(() => part(() => {
    const y = pulled ? 0.8 : 0;
    ell(35, 22, 3.3, 3.3, AMB[1]);
    ell(35, 22 + y, 2.6, 2.6, R("8a809c bcb4c8 e8e2ee ffffff", 9));
    ell(35, 22 + y, 1.1, 1.1, pulled ? R("6d1027 d0292f ff7b59", 6) : R("2a100c 4a2016 8a5030", 5));
    dot(33.8, 20.8 + y, 0xffffffff);
  })));
  const pedal = sprite(() => part(() => {
    poly([[22, 57], [32, 57], [34, 65], [20, 65]], (v, lx, ly, x, y) => {
      const rib = (lx - 20) % 2.6;
      return pick(AMB, ly < 59 ? 0.82 - (ly - 57) * 0.08 : rib < 0.7 ? 0.14 : rib < 1.5 ? 0.62 : 0.46, x, y);
    }, 1);
    line(21, 64.2, 33, 64.2, BRASS[4], 2);
  }));
  const NP = R("a82860 e8508c ff8fc0 ffd0e4", 8), NB = R("1f6a8c 3fb4d4 7fd8e8 d8faff", 8);
  const note = (x, y, c) => part(() => {
    ell(x, y, 2.1, 1.6, c);
    cap(x + 1.7, y, x + 1.7, y - 5.6, 0.55, 0.55, c);
    cap(x + 1.7, y - 5.6, x + 4.2, y - 3.2, 0.8, 0.4, c);
  });
  const DOWN = [[1, 4], [2, 6], [0, 5], [3, 7], [1, 6], [4, 8], [2, 5], [0, 4]];
  function scene(f) {
    const beat = Math.floor(f / 6) % 8, left = Math.floor(f / 6) % 2 === 0;
    stamp(upper);
    for (let i = 0; i < 6; i++) stamp(knob[(i + beat) % 5 === 0 ? 1 : 0], Math.round((16 + i * 8 - 35) * Z), 0);
    stamp(keybed);
    part(() => {
      const down = DOWN[beat];
      for (let i = 0; i < 11; i++) {
        const x = 7.8 + i * 5.05, d = down.includes(i), dy = d ? 1.2 : 0;
        box(x, 30 + dy, 4.7, 8.6, (v, lx, ly, sx, sy) => pick(IVORY, (d ? 0.52 : 0.82) + (v - 0.76) * 0.7 + (ly > 36.6 + dy ? -0.2 : 0) + (ly < 31 + dy ? -0.22 : 0), sx, sy), 0.7, 0.9);
      }
      for (let i = 0; i < 10; i++) {
        if (i % 7 === 2 || i % 7 === 6) continue;
        const x = 10.9 + i * 5.05;
        box(x, 29.8, 3.2, 5.6, (v, lx, ly, sx, sy) => pick(EBONY, lx < x + 1 ? 0.7 : ly > 34 ? 0.5 : 0.2, sx, sy), 0.5, 0);
      }
    }, IVORY[0]);
    stamp(lower);
    for (const [x, on] of [[27, left], [45, !left]]) stamp(pedal, Math.round((x - 27) * Z), on ? 6 : 0);
    const k = f % 24;
    note(8 - Math.sin(k / 4), 14 - k * 0.35, NP);
    note(60 + Math.sin(k / 4), 14 - ((k + 12) % 24) * 0.35, NB);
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
return reed_organ_hi;
},
function(){
const transform_robot_hi = (() => {
  // 変形する車ロボ玩具　12fps・48コマ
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

  const BLUE = R("0a1644 132a6b 1d47a8 2b6fe0 4f9cff 9fd2ff e0f4ff", 16);
  const SIL = R("333a54 59607a 8e97b0 c3cbdc eef2fa ffffff", 14);
  const RD = R("4a0c1c 8c1c2c d0292f ff6a48 ffb498", 12);
  const TIRE = R("0c0e18 171a2a 2d3144 4c5268 767e98", 10);
  const YEL = R("8a5008 f0a81c ffd93d fff29a ffffff", 8);
  const GLASS = R("1a5a8c 3fa8d8 8fe4ff d8f8ff", 8);
  function block(r, ramp, deco) {
    const [x, y, w, h] = r;
    part(() => {
      box(x, y, w, h, (v, lx, ly, sx, sy) => {
        let s = 0.56 + (v - 0.72) * 1.05 - (ly - y - h / 2) / h * 0.2 - (lx - x - w / 2) / w * 0.08;
        const gl = lx - x + (ly - y) * 0.9;
        if (ramp === BLUE && gl > w * 0.38 && gl < w * 0.38 + 1.3) s += 0.16;
        return pick(ramp, s, sx, sy);
      }, 1.2, 1.3);
      if (w > 7 && h > 7) for (const [a, b] of [[1.6, 1.6], [w - 1.6, 1.6], [1.6, h - 1.6], [w - 1.6, h - 1.6]]) {
        dot(x + a, y + b, ramp[2], 2); dot(x + a - 0.3, y + b - 0.3, ramp[ramp.length - 2]);
      }
      if (deco) deco(x, y, w, h);
    });
  }
  const wheelSp = sprite(() => part(() => {
    ell(35, 35, 5.6, 5.6, (v, lx, ly, x, y) => {
      const d = Math.hypot(lx - 35, ly - 35), a = Math.atan2(ly - 35, lx - 35);
      return pick(TIRE, v * 0.8 + (d > 4.4 && Math.sin(a * 14) > 0.3 ? -0.2 : 0), x, y);
    });
    ell(35, 35, 3.1, 3.1, SIL);
    ell(35, 35, 2.2, 2.2, SIL[3]);
  }));
  function wheel(x, y, a) {
    stamp(wheelSp, Math.round((x - 35) * Z), Math.round((y - 35) * Z));
    for (let k = 0; k < 4; k++) {
      const b = a + k * TAU / 4;
      line(x, y, x + Math.cos(b) * 2.6, y + Math.sin(b) * 2.6, SIL[10], 2);
    }
    ell(x, y, 1, 1, YEL);
  }
  function scene(f) {
    let p = 1;
    if (f >= 18 && f < 26) p = 1 - (f - 17) / 8;
    else if (f >= 26 && f < 38) p = 0;
    else if (f >= 38) p = (f - 37) / 11;
    p = Math.round(p * 12) / 12;
    const L = (a, b) => a.map((v, i) => v + (b[i] - v) * p);
    const moving = p > 0 && p < 1;
    const hover = p === 1 && f % 24 < 12 ? 1 : 0;
    const pose = p === 1 && f % 24 >= 6 && f % 24 < 18;
    const wheels = () => {
      const a = f * TAU / 24;
      wheel(...L([18, 50], [17, 22 + hover]), a);
      wheel(...L([52, 50], [53, 22 + hover]), a);
    };
    if (p >= 0.5) wheels();
    const leg = (x, y, w, h) => {
      line(x + 1.4, y + h * 0.45, x + w - 1.6, y + h * 0.45, BLUE[2], 2);
      box(x + 2, y + h - 6.4, w - 4, 2.6, SIL, 0.6, 0.9);
      line(x + 2.4, y + 2, x + 2.4, y + h * 0.35, BLUE[13]);
    };
    block(L([19, 38, 16, 11], [23, 46, 10, 17]), BLUE, leg);
    block(L([35, 38, 16, 11], [37, 46, 10, 17]), BLUE, leg);
    const foot = (x, y, w, h) => { line(x + 1.5, y + h - 1.4, x + w - 1.5, y + h - 1.4, RD[1], 2); dot(x + 2.4, y + 1.4, RD[11], 2); };
    block(L([20, 46, 14, 4], [19, 60, 14, 6]), RD, foot);
    block(L([36, 46, 14, 4], [37, 60, 14, 6]), RD, foot);
    block(L([29, 34, 12, 10], [28, 9 + hover, 14, 13]), BLUE, (x, y, w, h) => {
      box(x + 3, y + 4, w - 6, h - 4.6, SIL, 1.2, 1);
      box(x + 2.6, y + 5.4, w - 5.2, 2.6, BLUE[1], 0.6, 0);
      for (const a of [x + 3.8, x + w - 5.8]) { box(a, y + 6, 2, 1.3, C("#7ffcff"), 0.3, 0); dot(a + 0.4, y + 6.3, 0xffffffff); }
      line(x + 5, y + h - 3, x + w - 5, y + h - 3, SIL[3]); line(x + 5.6, y + h - 1.8, x + w - 5.6, y + h - 1.8, SIL[2]);
      box(x + w / 2 - 1.2, y - 0.4, 2.4, 3.8, YEL, 0.8, 0.8);
    });
    if (p > 0.5) part(() => {
      cap(29.4, 11 + hover, 25, 4.6 + hover, 1.3, 0.35, YEL);
      cap(40.6, 11 + hover, 45, 4.6 + hover, 1.3, 0.35, YEL);
    });
    block(L([22, 30, 26, 15], [23, 23 + hover, 24, 18]), BLUE, (x, y, w, h) => {
      if (p < 0.5) {
        box(x + 2, y + 2, w - 4, 7.4, (v, lx, ly, sx, sy) => pick(GLASS, 0.85 - (ly - y - 2) / 10, sx, sy), 2, 0);
        box(x + w / 2 - 0.9, y + 2, 1.8, 7.4, BLUE, 0.3, 0.6);
        for (const a of [x + 4, x + 15]) { line(a, y + 7.6, a + 4.6, y + 3, 0xffffffff, 2); line(a + 2.4, y + 8, a + 5.4, y + 5, GLASS[7]); }
        line(x + 2, y + 11.4, x + w - 2, y + 11.4, BLUE[1], 2);
        for (const a of [x + 3, x + w - 6]) box(a, y + 12, 3, 1.6, YEL, 0.6, 0.6);
      } else {
        for (const a of [x + 2.6, x + w - 10]) {
          box(a, y + 2.8, 7.4, 6.4, (v, lx, ly, sx, sy) => pick(GLASS, 0.95 - (ly - y - 3) / 8 - (lx - a) / 30, sx, sy), 1.2, 0);
          line(a + 1, y + 6, a + 3.6, y + 3.6, 0xffffffff);
        }
        for (let j = 0; j < 3; j++) box(x + 6, y + 11 + j * 2, w - 12, 1.1, SIL[10 - j * 2], 0.3, 0);
        box(x + w / 2 - 2.2, y + 2.8, 4.4, 4.4, YEL, 1.6, 1.4);
        dot(x + w / 2 - 0.6, y + 4.2, 0xffffffff, 2);
      }
    });
    block(L([24, 45, 22, 5], [27, 41 + hover, 16, 6]), RD, (x, y, w) => { box(x + w / 2 - 2.2, y + 1, 4.4, 2.6, YEL, 0.8, 0.8); });
    block(L([8, 39, 12, 10], [9, 27 + hover, 9, 16]), BLUE, (x, y, w, h) => {
      if (p < 0.5) box(x + 1, y + 3, 4.4, 3.4, RD, 1, 1);
      else { box(x + 1, y + h - 4.6, w - 2, 3.2, SIL, 0.6, 0.8); line(x + 2, y + 7, x + w - 2, y + 7, BLUE[2], 2); }
    });
    block(L([50, 39, 12, 10], pose ? [53, 10, 9, 16] : [52, 27 + hover, 9, 16]), BLUE, (x, y, w) => {
      if (p < 0.5) box(x + w - 5.4, y + 3, 4.4, 3.4, YEL, 1, 1);
      else { box(x + 1, y + (pose ? 1.4 : 11.4), w - 2, 3.2, SIL, 0.6, 0.8); line(x + 2, y + 7, x + w - 2, y + 7, BLUE[2], 2); }
    });
    if (pose) block([46.5, 24, 9.5, 7], BLUE);
    for (const [a, b] of [[[9, 47, 5, 3], [10, 42, 7, 6]], [[56, 47, 5, 3], pose ? [54, 5, 7, 6] : [53, 42, 7, 6]]]) {
      block(L(a, b), SIL, (x, y, w, h) => { if (p > 0.5) for (const k of [2.3, 4.5]) line(x + k, y + 2.6, x + k, y + h - 1, SIL[2]); });
    }
    if (p < 0.5) wheels();
    if (moving) {
      const s = f % 2 ? 8 : 5;
      spark(13, 18, s, YEL[5]); spark(58, 34, 13 - s, GLASS[5]); spark(33, 58, s, 0xffffffff, YEL[6]);
      line(5, 30, 10, 33, YEL[5], 2); line(65, 20, 60, 24, YEL[5], 2);
      line(6, 40, 10, 40, GLASS[5]); line(60, 14, 65, 11, GLASS[5]);
    }
    if (pose) spark(64, 6, f % 6 < 3 ? 8 : 5, YEL[6]);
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
return transform_robot_hi;
},
function(){
const stacking_cups_hi = (() => {
  // 入れ子の積みコップ　12fps・48コマ
  const Z = 2.2, SHIFT = -1;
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

  const CUPS = [
    R("520a20 8c1c34 c8283c ef4a48 ff8d78 ffcabc", 16),
    R("6a2c04 a8500c e07a14 ffa02a ffcb6a fff0c0", 16),
    R("6a4a02 a88408 e0b510 ffda2e fff08a fffbd8", 16),
    R("0c3c1e 1f6b35 2f9a44 52c454 9ce884 dcffc8", 16),
    R("0c2450 1b4a8c 2670c4 3f9cee 8fd0ff d8f2ff", 16)
  ];
  const W = [38, 33, 28, 23, 18], H = [12, 11, 10, 9, 9];
  const BASE = 65;
  const tower = [];
  for (let i = 0, top = BASE; i < 5; i++) { top -= H[i] - 1; tower.push(top); }
  const nest = [BASE - 11, BASE - 14, BASE - 17, BASE - 20, BASE - 23];
  const cups = CUPS.map((r, i) => sprite(() => part(() => {
    const y = tower[i], h = H[i], w = W[i];
    area(35 - w / 2, y, 35 + w / 2, y + h, (lx, ly, x, sy) => {
      const j = ly - y, hw = w / 2 - (h - j) * 0.28, q = (lx - 35) / hw;
      if (Math.abs(q) > 1 || j < 0 || j > h) return 0;
      const nz = Math.sqrt(1 - q * q * 0.92);
      let s = lit(q * 0.95, 0, nz) * 0.86 + 0.04 + (h2(x, sy) - 0.5) * 0.04;
      if (q > 0.86) s += 0.12;
      if (Math.abs(q + 0.52) < 0.065 && j > 2.4 && j < h - 2.6) s = 0.97;
      if (j < 1) s += 0.22;
      else if (j < 1.8) s -= 0.22;
      if (j > h - 1.1) s -= 0.2;
      else if (j > h - 2.6) s += 0.18;
      return pick(r, s, x, sy);
    });
    const sx = 35, sy = y + h / 2 - 0.2;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 - Math.PI / 2, q = k % 2 ? 1.25 : 2.9;
      pts.push([sx + Math.cos(a) * q, sy + Math.sin(a) * q]);
    }
    poly(pts, C("#fff6e0"), 0);
    for (const d of [-w / 4 - 1, w / 4 + 1]) { ell(35 + d, sy, 0.95, 0.95, C("#fff6e0")); }
  })));
  const YB = R("8a5008 c98a0c f5b81c ffd93d fff29a fffbdc", 16);
  const bird = [false, true].map(flap => sprite(() => {
    const by = 30;
    part(() => {
      ell(35, by, 6.6, 5.6, (v, lx, ly, x, y) => pick(YB, v * 0.9 + 0.08 + (vn(x * 0.6, y * 0.35) - 0.5) * 0.24, x, y));
      poly([[30, by - 1], [23.6, by - 4.4], [25, by - 0.6], [24, by + 0.4], [26.4, by + 2.4]], YB, 1);
      ell(37, by - 4, 4.6, 4.1, YB);
      ell(36.6, by - 6.6, 1.4, 1, YB[13]);
    });
    part(() => {
      ell(37.4, by - 4.6, 1.1, 1.25, C("#251728"));
      dot(37, by - 5.2, 0xffffffff);
    }, null);
    part(() => { poly([[40.6, by - 5.4], [46.4, by - 3.2], [40.8, by - 1.8]], R("a84008 f07818 ffa848 ffd090", 8), 1); line(41, by - 3.4, 45, by - 3.2, C("#a84008")); });
    ell(38.6, by - 1.8, 1.3, 0.85, C("#ff8f80"));
    part(() => {
      if (flap) {
        poly([[32, by], [26.4, by - 8.6], [30, by - 6.6], [31, by - 8], [34, by - 5], [37.4, by - 2]], YB, 1);
        line(29, by - 6, 33, by - 1.6, YB[3]);
      } else {
        ell(32, by + 1, 4.3, 2.8, (v, lx, ly, x, y) => pick(YB, v * 0.8 - 0.02, x, y));
        line(29, by + 1, 33.6, by + 2.4, YB[2]); line(29, by - 0.2, 33, by + 0.4, YB[12]);
      }
    }, C("#8a5412"));
  }));
  const comb = sprite(() => part(() => { cap(36.6, 22, 35.4, 19.6, 0.7, 0.6, C("#f07818")); cap(37.4, 22, 38.4, 19.8, 0.7, 0.6, C("#ffa02a")); }));
  function scene(f) {
    const prog = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      if (f >= 16 && f < 32) prog[i] = cl((f - 16 - (4 - i)) / 7);
      else if (f >= 32 && f < 38) prog[i] = 1;
      else if (f >= 38) prog[i] = 1 - cl((f - 38 - i) / 6);
    }
    const cupY = i => tower[i] + (nest[i] - tower[i]) * prog[i] * prog[i];
    const cup = i => stamp(cups[i], Math.round(Math.sin(prog[i] * Math.PI) * (i % 2 ? 7 : -7) * Z), Math.round((cupY(i) - tower[i]) * Z));
    for (let i = 4; i > 0; i--) if (prog[i] > 0.98) cup(i);
    cup(0);
    for (let i = 1; i < 5; i++) if (prog[i] <= 0.98) cup(i);
    const hop = f < 16 ? Math.abs(Math.sin(f * Math.PI / 8)) * 4 : 0;
    let by = cupY(4) - 6 - hop;
    if (f >= 16 && f < 30) by -= Math.sin((f - 16) / 14 * Math.PI) * 7;
    const flap = f % 4 < 2 && (hop > 1 || (f >= 16 && f < 30) || f >= 38);
    const dy = Math.round((by - 30) * Z);
    if (f < 16) stamp(comb, 0, dy - 1);
    stamp(bird[flap ? 1 : 0], 0, dy);
    if (f >= 30 && f < 36) { spark(12, 40, 6, YB[10]); spark(58, 36, 8, C("#ff8fc0")); spark(16, 54, 4, C("#7fd8e8")); }
    else {
      const k = Math.floor(f / 8) % 3;
      const p = [[14, 24], [57, 18], [60, 44]][k];
      if (f % 8 < 4) spark(p[0], p[1], f % 8 === 1 || f % 8 === 2 ? 6 : 3, YB[12]);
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
return stacking_cups_hi;
}
]);
