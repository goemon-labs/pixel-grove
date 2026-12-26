window.pixelBatch("5361-hi",[
function(){
const ski_moguls_hi = (() => {
  // こぶ斜面のモーグル　12fps・48コマ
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

  const SNOW = R("6a86c0 8fa9dc b4cdf0 dceafd f4faff ffffff", 18);
  const PANT = R("0e1230 1c2246 2e3870 4656a0 6c80c8", 12);
  const JK = R("540a20 9c1830 d02432 f04a3c ff8466 ffc0a8", 16);
  const HEL = R("0a1a48 132a6b 1d47a8 2b6fe0 4f9cff 9fd2ff e8f8ff", 16);
  const SKI = R("0c5c60 189088 2bb8b0 3fd8c8 a0fff0", 10);
  const YEL = R("8a5008 f0a81c ffd93d fff29a", 8);
  const SKIN = R("b06a50 e09c78 ffd1a8 ffe8cc", 8);
  const POLE = C("#59607a"), DARK = R("120c18 2a1c30 4a3a54 786a88", 8);
  const cloth = (ramp, base = 0) => (v, lx, ly, x, y, t) => pick(ramp, v * 0.92 + base + (Math.sin(t * 17) > 0.86 ? -0.14 : 0) + (h2(x, y) - 0.5) * 0.04, x, y);
  function scene(f) {
    const scroll = f * 2;
    const air = f >= 32;
    const bumpAt = x => 3.6 * Math.cos((x + scroll) * TAU / 16);
    const surfF = x => 49 + (x - 35) * 0.28 - bumpAt(x);
    part(() => {
      for (let x = px(4); x <= px(66); x++) {
        const lx = (x + 0.5 - OX) / Z;
        const top = py(surfF(lx)), slope = bumpAt(lx + 2) - bumpAt(lx);
        const bottom = py(Math.min(68, 64 + (lx - 4) / 10));
        const sx = x + Math.round(scroll * Z);
        for (let y = top; y <= bottom; y++) {
          const d = (y - top) / Z, ly = (y - OY) / Z;
          let s = 0.7 - d * 0.014 + slope * 0.06 * Math.max(0, 1 - d / 9);
          s += (vn(sx * 0.08, y * 0.14) - 0.5) * 0.2;
          if (d < 0.9) s = 1;
          else if (d < 2) s += 0.2;
          const wave = Math.sin(d * 1.5 + Math.sin((lx + scroll) * TAU / 32) * 2);
          if (d > 6 && wave > 0.9) s -= 0.16;
          if (ly > (bottom - OY) / Z - 2.4) s -= 0.24;
          if (h2(sx % 211, y) > 0.985 && d > 2) s = 1;
          put(x, y, pick(SNOW, s, x, y));
        }
      }
    }, C("#3a4a80"));
    const surf = x => surfF(x);
    const bend = air ? 0 : 3 + 3 * Math.cos((35 + scroll) * TAU / 16);
    const u = (f - 32) / 16;
    const lift = air ? Math.sin(u * Math.PI) * 6 : 0;
    const foot = surf(35) - lift - 3;
    const spread = air ? Math.sin(u * Math.PI) : 0;
    const hipX = 33, hipY = foot - 12 + bend, shX = 36, shY = hipY - 9;
    const skis = [];
    if (spread > 0.25) {
      const a = spread;
      skis.push([35 - 11 * a - 9, foot - 9 * a, 35 - 11 * a + 9, foot + 3 * a]);
      skis.push([35 + 11 * a - 9, foot, 35 + 11 * a + 9, foot - 12 * a]);
    } else skis.push([22, foot - 1, 48, foot + 4], [25, foot + 1, 51, foot + 6]);
    const feet = spread > 0.25 ? [[35 - 11 * spread, foot - 4 * spread], [35 + 11 * spread, foot - 4 * spread]] : [[34, foot], [38, foot + 2]];
    function pole(x0, y0, x1, y1) {
      line(x0, y0, x1, y1, POLE, 2);
      const gx = x0 + (x1 - x0) * 0.86, gy = y0 + (y1 - y0) * 0.86;
      part(() => ell(gx, gy, 2.2, 1, YEL));
    }
    part(() => {
      cap(shX - 3, shY + 3, shX - 10, shY + 8, 1.9, 1.7, cloth(JK, -0.14));
      ell(shX - 10.4, shY + 8.4, 1.8, 1.8, DARK);
    });
    pole(shX - 10, shY + 8, shX - 17 - spread * 3, shY + 17 - spread * 6);
    feet.forEach(([fx, fy], i) => part(() => {
      const kx = spread > 0.25 ? (hipX + fx) / 2 + (i ? 3 : -3) : hipX + 4 + bend * 0.7 + i * 2;
      const ky = spread > 0.25 ? (hipY + fy) / 2 : (hipY + fy) / 2 + 1;
      cap(hipX + i * 2, hipY, kx, ky, 3.1, 2.7, cloth(PANT, i ? 0.06 : -0.08));
      cap(kx, ky, fx, fy - 2, 2.7, 2.2, cloth(PANT, i ? 0.06 : -0.08));
      line(kx - 1.6, ky - 1.4, kx + 1.8, ky + 0.8, PANT[10]);
      box(fx - 2.4, fy - 3.4, 5.2, 3.6, R("59607a 8e97b0 eef2fa ffffff", 8), 1.2, 1.2);
      line(fx - 2, fy - 1.8, fx + 2, fy - 1.8, POLE);
    }));
    skis.forEach(([x0, y0, x1, y1], i) => part(() => {
      cap(x0, y0, x1, y1, 1.5, 1.5, (v, lx, ly, x, y, t) => t < 0.14 || t > 0.86 ? pick(YEL, v, x, y) : pick(SKI, v * 0.8 + (i ? -0.04 : 0.14) + (Math.abs(t - 0.3) < 0.03 ? 0.3 : 0), x, y));
      cap(x1, y1, x1 + 2.4, y1 - 2.4, 1.1, 0.6, YEL);
      line(x0 + (x1 - x0) * 0.18, y0 + (y1 - y0) * 0.18 - 0.6, x0 + (x1 - x0) * 0.6, y0 + (y1 - y0) * 0.6 - 0.6, SKI[9]);
    }));
    part(() => {
      cap(hipX + 1, hipY - 1, shX, shY + 2, 4.5, 5.6, (v, lx, ly, x, y, t, s) => {
        if (t > 0.5 && t < 0.64) return pick(YEL, v, x, y);
        if (t > 0.64 && t < 0.7) return pick(HEL, v * 0.9, x, y);
        return pick(JK, v * 0.9 + (Math.sin(t * 20 + s * 4) > 0.88 ? -0.16 : 0), x, y);
      });
      line(hipX - 2.4, hipY - 0.6, hipX + 4, hipY + 0.6, DARK[2], 2);
    });
    const hx = shX + 2, hy = shY - 6;
    part(() => {
      ell(hx, hy, 6.1, 6.1, HEL);
      line(hx - 4.6, hy - 1.6, hx - 1.6, hy - 5.4, 0xffffffff, 2);
      box(hx - 1, hy + 0.8, 7, 4.6, SKIN, 1.8, 1.4);
      box(hx - 1.4, hy - 1.6, 8.4, 3.4, DARK, 1.2, 0.8);
      box(hx + 0.6, hy - 1, 5.6, 2.2, (v, lx, ly, x, y) => pick(R("c8501c ff9a2a ffd060 fff29a", 8), 0.9 - (ly - hy + 1) / 3 - (lx - hx) / 20, x, y), 0.8, 0);
      dot(hx + 1.6, hy - 0.6, 0xffffffff, 2);
      line(hx + 3, hy + 4.2, hx + 4.8, hy + 4, C("#b0533c"));
      for (let k = 0; k < 3; k++) dot(hx - 4 + k * 1.4, hy + 2.6, HEL[2], 2);
    });
    part(() => {
      cap(shX + 3, shY + 3, shX + 10, shY + 7 - spread * 7, 2.1, 1.9, cloth(JK, 0.06));
      ell(shX + 11, shY + 8 - spread * 8, 2.1, 2.1, DARK);
    });
    pole(shX + 11, shY + 8 - spread * 8, shX + 6 + spread * 13, shY + 20 - spread * 17);
    if (!air || u > 0.9) {
      for (let i = 0; i < 22; i++) {
        const q = ((f + i * 5) % 8) / 8;
        const x = 24 - q * 14 - (i % 7), y = surf(26) - 2 - Math.sin(q * Math.PI) * (2 + i % 5 * 1.8);
        if (q < 0.4 && i < 9) part(() => ell(x, y, 1.7 - q * 1.4, 1.5 - q * 1.2, SNOW), SNOW[2]);
        else { dot(x, y, SNOW[17], q < 0.7 ? 2 : 1); dot(x + 0.5, y + 0.5, SNOW[5]); }
      }
    } else if (u > 0.3 && u < 0.7) {
      spark(10, 22, 8, YEL[5]); spark(61, 14, 6, C("#7fd8e8"));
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
return ski_moguls_hi;
},
function(){
const muay_thai_headband_hi = (() => {
  // ムエタイの輪冠と腕飾り　12fps・48コマ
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

  const THREAD = [
    R("4a0814 8c1c2c d0292f ff6a58 ffb0a0", 12),
    R("7a7494 b8b0c8 e4e0ee f8f6ff ffffff", 12),
    R("081a44 14336e 2257b8 4f8cf0 a8d0ff", 12),
    R("6a3c04 b8770c f5b81c ffe45a fffac0", 12)
  ];
  const GOLD = THREAD[3];
  // ねじって巻いた糸の輪
  function ring(cx, cy, rx, ry, r, cols, front) {
    area(cx - rx - r, cy - ry - r, cx + rx + r, cy + ry + r, (lx, ly, x, y) => {
      const a = Math.atan2((ly - cy) / ry, (lx - cx) / rx);
      if ((Math.sin(a) >= 0) !== front) return 0;
      const ox = lx - cx - Math.cos(a) * rx, oy = ly - cy - Math.sin(a) * ry, d = Math.hypot(ox, oy);
      if (d > r) return 0;
      const turn = (a + Math.PI) / TAU, side = (ox * Math.cos(a) + oy * Math.sin(a)) / r;
      const seg = Math.floor(turn * 12 + side * 0.22);
      const c = cols[((seg % cols.length) + cols.length) % cols.length];
      const twist = (turn * 84 + side * 2.2) % 1;
      const s = lit(ox / r, oy / r, Math.sqrt(1 - d * d / (r * r))) * 0.9 + (twist < 0.28 ? -0.2 : twist > 0.6 ? 0.1 : 0) + (front ? 0 : -0.14);
      return pick(c, s, x, y);
    });
  }
  const crown = sprite(() => {
    part(() => ring(32, 24, 22, 10, 3.4, THREAD, false));
    part(() => {
      ring(32, 24, 22, 10, 3.8, THREAD, true);
      for (let i = 3; i < 36; i += 6) {
        const a = i / 72 * TAU, x = 32 + Math.cos(a) * 22, y = 24 + Math.sin(a) * 10;
        cap(x - 1.1, y - 3.2, x + 1.1, y + 3.2, 1, 1, GOLD);
      }
    });
    part(() => {
      ell(52, 23, 3.7, 4.2, (v, lx, ly, x, y) => pick(GOLD, v * 0.9 + (Math.sin((ly - 23) * 4) > 0.6 ? -0.18 : 0.06), x, y));
    });
  });
  const bands = [THREAD[0], THREAD[2]].map((c, i) => {
    const cx = i ? 47 : 19, cols = [c, c, GOLD];
    return sprite(() => {
      part(() => ring(cx, 52, 10, 4.5, 2.5, cols, false));
      part(() => ring(cx, 52, 10, 4.5, 2.9, cols, true));
    });
  });
  function tassel(x, y, sway, col, len) {
    part(() => {
      for (let k = -5; k <= 5; k++) {
        const c = col[k < -2 ? 9 : k > 2 ? 4 : 7 - (k & 1) * 2];
        const ex = x + k * 0.74 + sway, ey = y + len - Math.abs(k) * 0.36 - (k & 1) * 0.7;
        const mx = x + k * 0.55 + sway * 0.3;
        line(x, y + 1, mx, y + len * 0.5, c, 2);
        line(mx, y + len * 0.5, ex, ey, c, 2);
      }
    });
    part(() => {
      ell(x, y + 1, 2.5, 2.1, GOLD);
      line(x - 2, y + 2, x + 2, y + 2, THREAD[0][6], 2);
    });
  }
  function scene(f) {
    const t = f * TAU / 48;
    const bob = 3 * Math.sin(t * 2);
    const cy = 24 + bob, sw = Math.sin(t * 2 - 1.2) * 2.5;
    for (let i = 0; i < 2; i++) {
      const flick = 0.65 + 0.35 * Math.sin(t * 4 + i * 2);
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI + (k + 0.5) / 9 * Math.PI + i * 0.17;
        const r0 = 27 + i * 3, r1 = r0 + 3 * flick;
        if (i === 0 && k % 2 === Math.floor(f / 6) % 2) {
          part(() => cap(34 + Math.cos(a) * r0, cy + 3 + Math.sin(a) * r0 * 0.68, 34 + Math.cos(a) * r1, cy + 3 + Math.sin(a) * r1 * 0.68, 0.8, 0.3, GOLD[9]), GOLD[2]);
        }
      }
    }
    part(() => {
      cap(50, cy - 2, 58, cy + 5, 3, 2.4, (v, lx, ly, x, y, a, s) => pick(THREAD[0], v + ((a * 7 + s) % 1 < 0.3 ? -0.22 : 0.02), x, y));
      cap(58, cy + 5, 62 + sw * 0.4, cy + 14, 2.4, 2, (v, lx, ly, x, y, a, s) => pick(THREAD[2], v + ((a * 7 + s + 8) % 1 < 0.3 ? -0.22 : 0.02), x, y));
      cap(56.4, cy + 2.4, 59.6, cy + 5.8, 1.1, 1.1, GOLD);
    });
    tassel(62 + sw * 0.4, cy + 15, sw, THREAD[0], 10);
    stamp(crown, 0, Math.round(bob * Z));
    [[19, THREAD[0], 1.5, 0], [47, THREAD[2], 3.5, 1]].forEach(([cx, col, phase, i]) => {
      const d = Math.sin(t * 2 + phase);
      stamp(bands[i], 0, Math.round(d * Z));
      tassel(cx + (cx < 35 ? -9 : 9), 54 + d, Math.sin(t * 2 + phase - 1) * 2, col, 11);
    });
    const k = Math.floor(f / 4) % 4;
    const p = [[9, 12], [58, 8], [33, 44], [14, 36]][k];
    spark(p[0], p[1], f % 4 === 1 || f % 4 === 2 ? 8 : 3, GOLD[9]);
    for (const [x, y, ph] of [[24, cy - 12, 0], [44, cy + 11, 2], [33, 58, 4]]) if (Math.sin(t * 4 + ph) > 0.5) spark(x, y, 3, GOLD[10]);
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
return muay_thai_headband_hi;
},
function(){
const breakdance_hi = (() => {
  // ブレイクダンスの背回り　12fps・24コマ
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

  const PANT = R("101a40 1c2a5a 2b4696 3f6ad0 6f9cf0 bcd4ff", 16);
  const PANT2 = R("0a1028 141c3e 1f3068 2b4696 4a68b8", 12);
  const SHIRT = R("5a2c04 a85c08 e0901c ffb830 ffdc70 fff4c0", 16);
  const SKIN = R("6a2c2c a85a48 d88a64 f5b488 ffd6ae ffeccc", 14);
  const SHOE = R("6a6488 b8b0c8 e8e4f0 ffffff", 10);
  const CAP = R("4a0814 8c1c2c d0292f f04a3c ff8466 ffc0a8", 14);
  const cloth = ramp => (v, lx, ly, x, y, t, s) => pick(ramp, v * 0.9 + 0.02 + (Math.sin(t * 15 + s * 2.6) > 0.84 ? -0.15 : 0) + (h2(x, y) - 0.5) * 0.04, x, y);
  const floor = sprite(() => {
    part(() => {
      ell(35, 62, 26.5, 4.2, (v, lx, ly, x, y) => {
        const d = Math.hypot((lx - 35) / 26.5, (ly - 62) / 4.2);
        return pick(R("4a466a 6c688c 8a86a8 aca8c8", 10), d * 0.8 + (h2(x, y) - 0.5) * 0.1 + (ly - 62) * 0.04, x, y);
      });
    }, null);
    for (let x = 16; x < 56; x += 5) line(x, 63.5, x + 2.5, 63.5, C("#aca8c8"));
  });
  function scene(f) {
    const a = f * TAU / 24;
    const c = Math.cos(a), s = Math.sin(a);
    stamp(floor);
    const hip = [35 + 2 * s, 41 + c], sh = [35 + 10 * c, 52 + 3 * s], head = [35 + 18 * c, 52 + 4 * s];
    const spread = 22 + 2 * Math.cos(2 * a);
    const footA = [35 - spread, 21 + 9 * s], footB = [35 + spread, 21 - 9 * s];
    const leg = (foot, front, dir) => part(() => {
      const kx = (hip[0] + foot[0]) / 2 + dir, ky = (hip[1] + foot[1]) / 2 - 1;
      const r = front ? PANT : PANT2;
      cap(hip[0], hip[1], kx, ky, 4.7, 3.9, cloth(r));
      cap(kx, ky, foot[0], foot[1], 3.9, 2.9, cloth(r));
      const tx = foot[0] - kx, ty = foot[1] - ky, n = Math.hypot(tx, ty), ux = tx / n, uy = ty / n;
      line(hip[0] - uy * 2, hip[1] + ux * 2, kx - uy * 1.8, ky + ux * 1.8, r[r.length - 2]);
      line(kx - uy * 1.8, ky + ux * 1.8, foot[0] - uy * 1.6, foot[1] + ux * 1.6, r[r.length - 2]);
      cap(foot[0] - ux * 1.4, foot[1] - uy * 1.4, foot[0] + ux * 0.2, foot[1] + uy * 0.2, 3, 3, r);
      const toe = [foot[0] + ux * 4 - uy * 3 * dir, foot[1] + uy * 4 + ux * 3 * dir];
      part(() => {
        cap(foot[0] + ux, foot[1] + uy, toe[0], toe[1], 3.3, 2.7, SHOE);
        line(foot[0] + ux, foot[1] + uy, (foot[0] + toe[0]) / 2 + ux, (foot[1] + toe[1]) / 2 + uy, CAP[6], 2);
        cap(foot[0] + ux * 3, foot[1] + uy * 3, toe[0] + ux * 1.6, toe[1] + uy * 1.6, 0.9, 0.9, SHOE[1]);
      });
    });
    const arm = dir => part(() => {
      const hx = sh[0] - 9 * s * dir, hy = Math.min(62, sh[1] + 7 + 2 * c * dir);
      const ex = (sh[0] + hx) / 2 - 2 * dir, ey = (sh[1] + hy) / 2;
      cap(sh[0], sh[1], ex, ey, 2.9, 2.5, cloth(SHIRT));
      cap(ex, ey, hx, hy, 2.2, 1.9, SKIN);
      ell(hx, hy, 2.5, 2.1, SKIN);
      line(hx - 1.4, hy + 0.6, hx + 1.4, hy + 0.6, SKIN[2]);
      cap(ex - (ex - sh[0]) * 0.1, ey - (ey - sh[1]) * 0.1, ex, ey, 2.6, 2.6, CAP);
    });
    for (let k = 0; k < 2; k++) {
      const foot = k ? footB : footA;
      let prev = null;
      for (let j = 3; j < 24; j++) {
        const b = a + k * Math.PI - j * 0.085;
        const x = 35 - Math.cos(k ? b + Math.PI : b) * 27 * (k ? -1 : 1);
        const y = 14 + (k ? -9 : 9) * Math.sin(b - k * Math.PI);
        if (prev) {
          line(prev[0], prev[1], x, y, C(j < 9 ? "#1f8fd0" : j < 16 ? "#59c8f0" : "#a8e4ff"), j < 9 ? 3 : j < 16 ? 2 : 1);
          if (j < 10) line(prev[0], prev[1] + 0.9, x, y + 0.9, C("#d8f4ff"));
        }
        prev = [x, y];
      }
      for (let j = 0; j < 10; j++) dot(foot[0] - 3.4 + j * 0.76, foot[1] + 9 - Math.abs(j - 4.5) * 0.45, C(j % 3 ? "#59c8f0" : "#a8e4ff"), 2);
    }
    const aFront = s > 0;
    if (s < 0) arm(1);
    leg(aFront ? footB : footA, false, aFront ? 1 : -1);
    const headBehind = s < -0.3;
    const drawHead = () => {
      const [x, y] = head;
      part(() => {
        ell(x, y, 7.1, 6.6, SKIN);
        if (s > -0.3) {
          const fx = x - c;
          for (const e of [-2.8, 2.4]) { box(fx + e - 0.2, y + 0.8, 1.7, 2.1, C("#251728"), 0.6, 0); dot(fx + e + 0.2, y + 1.2, 0xffffffff); }
          line(fx - 1.2, y + 4.2, fx + 1.2, y + 4.4, C("#8c3a38"), 2);
          ell(fx - 4.2, y + 3, 1.3, 0.8, C("#f08a80")); ell(fx + 4.2, y + 3, 1.3, 0.8, C("#f08a80"));
        }
      });
      part(() => {
        ell(x, y - 3, 7.6, 4.6, (v, lx, ly, sx, sy) => pick(CAP, v + (Math.abs(Math.abs(lx - x) - 3) < 0.35 ? -0.22 : 0), sx, sy));
        box(x - 7.2, y - 2.2, 14.6, 2.3, CAP, 1, 1);
        const bx = c >= 0 ? 1 : -1;
        cap(x + bx * 5, y - 0.8, x + bx * 10.4, y - 0.6, 1.5, 1, CAP);
        ell(x, y - 7, 1.1, 0.8, SHOE);
      });
    };
    if (headBehind) drawHead();
    part(() => {
      cap(hip[0], hip[1] + 2, sh[0], sh[1], 5.6, 7.1, cloth(SHIRT));
      ell(hip[0], hip[1], 6.1, 5.1, PANT);
      const mx = (hip[0] + sh[0]) / 2, my = (hip[1] + sh[1]) / 2;
      cap(hip[0] - 3.6, hip[1] + 3.2, hip[0] + 3.6, hip[1] + 3.2, 0.9, 0.9, SHOE);
      line(mx - 2.4, my + 1, mx + 2.4, my + 1, C("#fff6c8"), 2);
      line(mx - 1.6, my + 3, mx + 1.6, my + 3, C("#fff6c8"));
    });
    leg(aFront ? footA : footB, true, aFront ? -1 : 1);
    if (!headBehind) drawHead();
    if (s >= 0) arm(1);
    arm(-1);
    if (f % 12 < 6) { spark(10, 46, f % 12 < 3 ? 6 : 3, C("#ffd93d")); spark(61, 40, f % 12 < 3 ? 3 : 6, C("#ffd93d")); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    out.fill(0);
    T = screen;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return breakdance_hi;
},
function(){
const horse_racing_hi = (() => {
  // 競走馬と騎手　12fps・48コマ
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

  const HORSE = R("2a0c10 4a1c18 7a2e1c a84a20 cc6e2a ec9a48 ffc878", 18);
  const FAR = R("1c0a10 3a1618 5a2218 7a2e1c 98401e", 12);
  const MANE = R("140810 24101a 3e1a1e 63302a 8c4c38", 10);
  const HOOF = R("140c18 241824 3c2c38 5a4652 8a7480", 10);
  const WHITE = R("8a90a8 c3cbdc eef2fa ffffff", 10);
  const PINK = R("7a1448 d8327a ff6fa8 ffb0d0", 10), TEAL = R("0c5470 1f9cc0 4fd0e0 a0f0f8", 10);
  const YEL = R("a86c08 ffcb3d ffe27a fff6c0", 8), CAPR = R("4a0814 8c1c2c d0292f ff6a58", 8);
  const SKIN = R("9a5440 d88a64 ffd1a8 ffe8cc", 8);
  const INK = C("#251728");
  const coat = (ramp, base = 0) => (v, lx, ly, x, y) => pick(ramp, v * 0.92 + base + (vn(x * 0.45 + y * 0.1, y * 0.16) - 0.5) * 0.14, x, y);
  function horse(f) {
    const t = f * TAU / 12;
    const bob = 1.6 * Math.sin(t);
    const leg = (hx, hy, phase, hind, ramp, base) => part(() => {
      const s = Math.sin(t + phase), c = Math.cos(t + phase);
      const a1 = s * 0.85 + (hind ? -0.1 : 0.15);
      const kx = hx + Math.sin(a1) * 11, ky = hy + Math.cos(a1) * 10;
      const bend = Math.max(0, c) * 1.3;
      const a2 = hind ? a1 + 0.45 - bend * 0.2 - Math.max(0, -s) * 0.3 : a1 - bend;
      const fx = kx + Math.sin(a2) * 10, fy = ky + Math.cos(a2) * 9;
      cap(hx, hy, kx, ky, 4.1, 1.9, coat(ramp, base));
      cap(kx, ky, fx, fy, 1.75, 1.45, coat(ramp, base));
      ell(kx, ky, 2.1, 2.1, coat(ramp, base));
      if (hind) cap(fx - Math.sin(a2) * 3, fy - Math.cos(a2) * 3, fx, fy, 1.6, 1.7, WHITE);
      cap(fx, fy, fx + Math.sin(a2) * 2, fy + Math.cos(a2) * 2, 2.1, 2.5, HOOF);
    });
    part(() => {
      for (let k = 0; k < 9; k++) {
        const w = Math.sin(t - k * 0.35) * 2.5;
        const y0 = 33 + bob + k * 0.4, y1 = 33 + bob + k * 1.15 + w * 0.5;
        cap(16, y0, 11, y1, 2, 1.6, MANE[3 + (k % 3)]);
        cap(11, y1, 6 + k * 0.45, 35 + bob + k * 1.7 + w, 1.5, 0.4, MANE[2 + (k % 4)]);
        if (k % 3 === 1) line(15, y0, 11, y1, MANE[9]);
      }
    });
    leg(22, 43 + bob, 2.4, true, FAR, 0);
    leg(45, 43 + bob, 5.3, false, FAR, 0);
    part(() => {
      ell(25, 39 + bob, 12.2, 10.2, coat(HORSE));
      ell(41, 40 + bob, 11.2, 9.7, coat(HORSE, -0.02));
      cap(25, 38 + bob, 42, 39 + bob, 8.6, 8.6, coat(HORSE, 0.02));
      for (let a = 0; a < 2.3; a += 0.09) dot(25 - Math.sin(a) * 7, 36 + bob + a * 4.4, HORSE[4]);
      for (let a = 0; a < 2; a += 0.09) dot(40 + Math.sin(a) * 6, 37 + bob + a * 4.6, HORSE[4]);
      for (let x = 24; x < 42; x += 1) dot(x, 46.6 + bob + Math.sin((x - 24) / 6) * 1.2, HORSE[13]);
    });
    const hb = 1.5 * Math.sin(t + 1);
    part(() => {
      cap(44, 37 + bob, 55, 25 + hb, 7.6, 4.6, coat(HORSE));
      poly([[53, 21 + hb], [59, 20 + hb], [69, 31 + hb], [68, 35 + hb], [64, 36 + hb], [57, 30 + hb], [52, 29 + hb]], coat(HORSE, 0.02), 3);
      poly([[52.6, 22 + hb], [53, 14 + hb], [58.4, 20.6 + hb]], coat(HORSE, -0.1), 1.2);
      line(54, 17 + hb, 55.6, 20.4 + hb, MANE[2], 2);
      cap(57.6, 21.6 + hb, 66.6, 31 + hb, 0.9, 1.2, WHITE);
      ell(66.4, 33.4 + hb, 2.6, 2.1, coat(FAR, 0.04));
      ell(59.2, 26 + hb, 1.6, 1.5, INK); dot(58.6, 25.4 + hb, 0xffffffff, 2);
      line(57.6, 24 + hb, 60.8, 24.4 + hb, HORSE[2]);
      ell(67.2, 33 + hb, 0.8, 0.9, MANE[0]);
      line(64.6, 35.2 + hb, 67.6, 35 + hb, MANE[1]);
      line(59.4, 30.4 + hb, 65, 27.4 + hb, INK, 2); line(59.4, 30.4 + hb, 55, 23 + hb, INK);
      ell(61, 30 + hb, 1, 1, YEL);
    });
    part(() => {
      for (let k = 0; k < 10; k++) {
        const x = 54 - k * 1.6, y = 20 + k * 1.9 + hb * (1 - k / 10) + bob * (k / 10);
        cap(x, y, x - 6, y - 1 + Math.sin(t - k * 0.6) * 2, 1.6, 0.4, MANE[3 + (k % 3) * 2]);
      }
      cap(55, 19.4 + hb, 60.4, 21.6 + hb, 1.5, 0.8, MANE);
    });
    leg(21, 44 + bob, 3.1, true, HORSE, -0.08);
    leg(45, 44 + bob, 0, false, HORSE, -0.02);
    const jb = 1.2 * Math.sin(t - 1.2) + bob;
    part(() => {
      box(29, 30 + bob, 14.4, 9.2, WHITE, 2, 1.4);
      line(30, 37.4 + bob, 42, 37.4 + bob, CAPR[5], 2);
      box(33.6, 31.8 + bob, 4.8, 5, CAPR, 0.8, 0.8);
      line(36, 32.8 + bob, 36, 35.8 + bob, 0xffffffff, 2);
    });
    part(() => {
      cap(29, 24 + jb, 40, 29 + jb, 3.3, 2.8, WHITE);
      cap(40, 29 + jb, 36, 37 + jb, 2.4, 2, HOOF);
      line(39.6, 30 + jb, 36.4, 36 + jb, HOOF[9]);
      line(34.6, 38.2 + jb, 39.4, 38.2 + jb, YEL[5], 2);
    });
    part(() => {
      cap(29, 23 + jb, 41, 17 + jb, 5.1, 5.1, (v, lx, ly, x, y, u, s) => {
        const stripe = Math.floor((u * 13 + s * 4) / 3.4 + 8) % 2 === 0;
        return pick(stripe ? TEAL : PINK, v * 0.95 + 0.04, x, y);
      });
    });
    part(() => {
      ell(46, 12 + jb, 5.1, 5.1, YEL);
      ell(46, 10 + jb, 5.6, 3.7, CAPR);
      line(43, 8.4 + jb, 46, 7.2 + jb, CAPR[7], 2);
      box(45, 12.6 + jb, 7, 4.4, SKIN, 1.6, 1.2);
      box(48.6, 13 + jb, 1.3, 2, INK, 0.4, 0); dot(49, 13.4 + jb, 0xffffffff);
      line(48.6, 15.8 + jb, 50.6, 15.6 + jb, SKIN[0]);
      line(47.6, 12.2 + jb, 52, 12.2 + jb, INK, 2);
    });
    part(() => {
      cap(39, 19 + jb, 47, 23 + jb, 2.7, 2, TEAL);
      cap(47, 23 + jb, 52, 25 + jb, 1.6, 1.6, SKIN);
      ell(52.4, 25.2 + jb, 1.7, 1.7, SKIN);
    });
    line(52, 25 + jb, 62, 31 + hb, INK);
    line(51, 26 + jb, 56, 33 + hb, INK);
  }
  const poses = [];
  function scene(f) {
    const g = f % 12;
    stamp(poses[g] || (poses[g] = sprite(() => horse(g))));
    for (let i = 0; i < 20; i++) {
      const p = ((f + i * 5) % 12) / 12;
      const x = 27 - p * 16 - (i % 4) * 2 - (i % 3) * 0.6, y = 65 - Math.sin(p * Math.PI) * (3 + (i % 5) * 2);
      const col = C(i % 3 === 0 ? "#6e4628" : i % 3 === 1 ? "#a8703c" : "#d0a064");
      if (p < 0.55 && i < 10) part(() => box(x, y, 1.9, 1.6, col, 0.6, 0), C("#3a2418"));
      else dot(x, y, col, p < 0.7 ? 2 : 1);
    }
    for (let i = 0; i < 6; i++) {
      const x = 62 - ((f * 3 + i * 10) % 56);
      line(x, 68, x + 4.5, 68, C("#8a6a4a"), 2); line(x + 1, 68.8, x + 5.5, 68.8, C("#5a3c28"));
    }
    const a = f % 12 < 6;
    for (const [x0, y, x1, c] of a ? [[6, 20, 16, "#7fb0e0"], [9, 25, 20, "#a8ccee"], [4, 29, 9, "#a8ccee"]] : [[5, 18, 13, "#a8ccee"], [8, 27, 17, "#7fb0e0"], [3, 23, 8, "#a8ccee"]]) {
      line(x0, y, x1, y, C(c), 2); dot(x0 - 1.6, y, C(c));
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
return horse_racing_hi;
},
function(){
const granite_block_hi = (() => {
  // 御影石の切り石　12fps・48コマ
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

  const GR = R("26243a 3c3a50 5a586e 76748a 96949e b0aebc c9c9d2 dedce6 f4f4f8 ffffff", 24);
  const FELD = R("4a3440 6c5260 8c747e b89a9e e4d4d8", 12);
  const BLACK = R("12101c 221e30 34324a 4a4858", 8);
  // 長石・石英・黒雲母の粒
  function grain(x, y, s) {
    const i = Math.floor((x + vn(x * 0.3, y * 0.3) * 3) / 2.4), j = Math.floor((y + vn(x * 0.3 + 5, y * 0.3) * 3) / 2.4);
    const n = h2(i, j), m = h2(x, y);
    if (n < 0.13) return pick(BLACK, s * 0.8 + (m - 0.5) * 0.3, x, y);
    if (n < 0.28) return pick(FELD, s + (m - 0.5) * 0.2, x, y);
    if (n < 0.44) return pick(GR, s + 0.17 + (m - 0.5) * 0.12, x, y);
    if (n < 0.58) return pick(GR, s - 0.14, x, y);
    return pick(GR, s + (m - 0.5) * 0.16, x, y);
  }
  const stone = (base, dx, dy) => (v, lx, ly, x, y) => grain(x, y, base + (v - 0.76) * 0.5 - (lx - 35) * dx - (ly - 35) * dy);
  const block = sprite(() => {
    part(() => {
      poly([[5, 24], [22, 9], [66, 11], [49, 27]], stone(0.76, 0.003, 0.002), 1.4);
    });
    part(() => poly([[5, 25], [48, 28], [48, 62], [6, 58]], stone(0.52, 0.002, 0.004), 1.6));
    part(() => {
      poly([[50, 28], [57, 22], [61, 22], [66, 13], [68, 25], [65, 33], [68, 42], [64, 49], [66, 55], [58, 56], [55, 61], [49, 63]], stone(0.34, 0.001, 0.002), 1);
      const facet = (pts, base) => poly(pts, (v, lx, ly, x, y) => grain(x, y, base + (vn(x * 0.14, y * 0.14) - 0.5) * 0.3 - (ly - pts[0][1]) * 0.006), 0.6);
      facet([[50, 29], [59, 25], [57, 39], [50, 44]], 0.5);
      facet([[59, 25], [66, 16], [66, 30], [57, 39]], 0.25);
      facet([[50, 45], [60, 41], [55, 53], [50, 52]], 0.2);
      facet([[60, 41], [66, 43], [63, 50], [55, 54]], 0.46);
      facet([[57, 39], [66, 31], [65, 33], [68, 41], [60, 41]], 0.37);
      line(50, 44, 57, 39, GR[17], 2); line(57, 39, 59, 25, GR[17]); line(57, 39, 66, 31, GR[1], 2);
      line(60, 41, 55, 53, GR[2], 2); line(50, 53, 57, 58, GR[14]); line(59, 25, 66, 16, GR[15]);
    });
    line(6, 25, 48, 28, GR[21], 2);
    line(48, 29, 48, 61, GR[17], 2);
    line(49, 27, 65, 12, GR[19], 2);
    line(6, 24, 22, 9.6, GR[20]);
    for (let x = 9; x < 46; x += 6.2) line(x, 58.2 + x * 0.09, x + 0.8, 55 + (x % 4), GR[5]);
  });
  const bright = { x: block.x, y: block.y, w: block.w, h: block.h, d: block.d.map(c => c ? mix(c, 0xffffffff, 0.42) : 0) };
  const pebbles = sprite(() => {
    part(() => ell(9, 64, 3.6, 2.6, stone(0.5, 0, 0)));
    part(() => ell(60, 65, 4.1, 2.7, stone(0.48, 0, 0)));
    part(() => ell(66, 62, 2.1, 1.7, stone(0.38, 0, 0)));
    for (const [x, y] of [[14, 66], [18, 65.4], [53, 66], [33, 64]]) part(() => ell(x, y, 0.8, 0.6, GR[10]));
  });
  function scene(f) {
    const sweep = -10 + f * 2.3;
    for (let j = 0; j < block.h; j++) {
      const y = block.y + j, ly = (y - OY) / Z;
      for (let i = 0; i < block.w; i++) {
        const k = j * block.w + i, c = block.d[k];
        if (!c) continue;
        const x = block.x + i, lx = (x - OX) / Z, d = lx + ly * 0.8 - sweep - 12;
        const polished = lx < 48.4 || ly < 28 - (lx - 48) * 0.9;
        const on = polished && ((d > 0 && d < 7) || (d > 10 && d < 13)) && (c & 255) > 40;
        const soft = polished && ((d > -1.2 && d <= 0) || (d >= 7 && d < 8.2)) && (x + y) % 2 === 0 && (c & 255) > 40;
        put(x, y, on || soft ? bright.d[k] : c);
      }
    }
    for (const [x, y, p] of [[18, 16, 0], [40, 40, 16], [15, 48, 32]]) {
      const k = (f + p) % 48;
      if (k < 9) spark(x + k / 3, y, k < 3 || k > 5 ? 5 : 9, C("#fff6c8"));
    }
    stamp(pebbles);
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
return granite_block_hi;
},
function(){
const labradorite_hi = (() => {
  // 虹光る曹灰長石　12fps・48コマ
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

  const DARK = R("10121e 1c1e2c 2c3040 404656 596072 7b8496 a8b0c4", 18);
  const HUES = [R("10404c 14505c 1c8a90 2fc8b8 a0fff0 eafffc", 14), R("102a5a 14386e 1e62b8 3aa0f0 b4e4ff f0faff", 14), R("163c2c 1f5a36 2f9c58 7ee06a e8ffb0 fcffe8", 14), R("503a0e 6e5212 b8861c f0c83c fff6b0 fffce8", 14)];
  const outline = [[18, 9], [32, 5], [49, 8], [61, 18], [66, 33], [62, 50], [52, 62], [35, 66], [18, 61], [8, 49], [5, 33], [9, 18]];
  const stone = sprite(() => {
    part(() => poly(outline, (v, lx, ly, x, y) => {
      const nx = (lx - 35) / 31, ny = (ly - 35) / 31, d = Math.min(1, nx * nx + ny * ny);
      const vein = Math.sin(lx * 0.35 + ly * 0.18 + Math.sin(ly * 0.3) * 2 + vn(lx * 0.2, ly * 0.2) * 3);
      let s = -0.3 * nx - 0.42 * ny + 0.45 * Math.sqrt(1 - d) + 0.04 + (v - 0.76) * 0.5;
      s += (vein > 0.9 ? 0.16 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.16 + (h2(x, y) > 0.985 ? 0.3 : 0);
      return pick(DARK, s, x, y);
    }, 3.2));
  });
  // 画素ごとの劈開方向の値をあらかじめ計算する
  const N = stone.w * stone.h, U = new Float32Array(N), V = new Float32Array(N), EDGE = new Float32Array(N), FL = new Float32Array(N);
  const cells = [];
  for (let j = 0; j < stone.h; j++) for (let i = 0; i < stone.w; i++) {
    const k = j * stone.w + i, c = stone.d[k];
    if (!c || (c & 255) < 24) continue;
    const x = (stone.x + i + 0.5 - OX) / Z, y = (stone.y + j + 0.5 - OY) / Z;
    U[k] = x * 0.8 - y * 0.6; V[k] = x * 0.6 + y * 0.8;
    EDGE[k] = Math.sin(V[k] * 0.9 + U[k] * 0.15) * 0.14 + (vn(U[k] * 1.4, V[k] * 0.22) - 0.5) * 0.5;
    FL[k] = Math.sin(U[k] * 1.9 + Math.sin(V[k] * 0.5) * 2) * 0.1 + (vn(U[k] * 0.9, V[k] * 0.3) - 0.5) * 0.24 + (((U[k] * 0.55 % 1) + 1) % 1 < 0.16 ? -0.17 : 0);
    cells.push(k);
  }
  const ZONES = [[28, 27, 23, 10.5, 0, 0], [44, 45, 19, 9.5, 2.4, 1], [48, 22, 11, 6.5, 4.2, 2], [22, 49, 12.5, 6.5, 3.5, 3]];
  function scene(f) {
    const t = f * TAU / 48;
    stamp(stone);
    const sw = Math.floor((f + 6) / 24) % 2;
    const zs = ZONES.map(([px0, py0, rx, ry, ph, h]) => ({
      cx: px0 + Math.cos(t + ph) * 3, cy: py0 + Math.sin(t + ph) * 2, rx, ry,
      power: 0.55 + 0.45 * Math.sin(t + ph), ramp: HUES[h === 0 ? sw : h === 1 ? 1 - sw : h]
    }));
    for (const k of cells) {
      const i = k % stone.w, j = k / stone.w | 0, x = stone.x + i, y = stone.y + j;
      const lx = (x + 0.5 - OX) / Z, ly = (y + 0.5 - OY) / Z;
      for (const z of zs) {
        if (z.power < 0.15) continue;
        const ox = lx - z.cx, oy = ly - z.cy;
        const a = (ox * 0.77 - oy * 0.64) / z.rx, b = (ox * 0.64 + oy * 0.77) / z.ry;
        const q = 1 - Math.sqrt(a * a + b * b) + EDGE[k];
        if (q <= 0) continue;
        const lv = q * 0.95 + z.power * 0.55 + FL[k] - 0.28;
        if (lv < 0.22) { if (((x + y) & 1) === 0) { put(x, y, z.ramp[1]); break; } continue; }
        put(x, y, pick(z.ramp, (lv - 0.2) * 0.95, x, y));
        break;
      }
    }
    line(19, 11.4, 30, 7.4, C("#c8d0e0"), 2); line(11, 21, 17, 12.6, C("#c8d0e0"), 2); line(8, 31, 10, 23, C("#96a0b4"), 2);
    line(14, 22, 18, 16, 0xffffffff, 2); dot(20.4, 13.8, 0xffffffff, 2); dot(12.8, 25, 0xffffffff, 2);
    line(52, 59, 60.4, 49, DARK[11], 2); line(36, 64, 47, 61.6, DARK[9]);
    for (const [x, y, p] of [[26, 24, 0], [46, 46, 20], [50, 20, 34]]) {
      const k = (f + p) % 48;
      if (k < 12) spark(x, y, k < 3 || k > 8 ? 5 : 10, C("#c8fff6"));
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
return labradorite_hi;
},
function(){
const zoukin_hi = (() => {
  // 絞った雑巾とバケツの端　12fps・48コマ
  const Z = 2.2, SHIFT = -3;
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

  const SKIN = R("6a2c2c a85a48 d88a64 f5b488 ffd6ae ffeccc", 16);
  const CL = R("6a6c90 8a8cae b8bcd8 dfe3f2 f8f9ff ffffff", 18);
  const SLV = R("0c2a44 1f4a6e 2f74a4 59a8d8 b0dcf4", 10);
  const TIN = R("1c2c40 2c4058 4a6884 6e94ae a8cce0 e4f4ff", 16);
  const WATER = R("1c5a90 2f7fb4 4aa4d4 86ccec c8f0ff ffffff", 12);
  const BLUE = C("#3a5aa8"), BLUE2 = C("#6a8ad0"), REDS = C("#d0292f");
  const rimBack = sprite(() => part(() => {
    poly([[6, 60], [12, 65], [24, 67], [46, 67], [58, 65], [64, 60], [62, 68.4], [8, 68.4]], (v, lx, ly, x, y) => pick(TIN, 0.9 - (lx - 6) / 66 + (Math.sin(lx * 1.6) > 0.8 ? -0.1 : 0), x, y), 1.4);
    ell(35, 60, 29.4, 7.2, (v, lx, ly, x, y) => pick(TIN, 0.74 - (lx - 35) / 90 - (ly - 60) / 26, x, y));
    ell(35, 59.6, 26.6, 5.4, TIN[3]);
  }));
  function hand(x, y, s) {
    return sprite(() => {
      part(() => { cap(x - s * 3, y + 1, x - s * 6, y + 3, 4.5, 4.7, (v, lx, ly, a, b, t) => pick(SLV, v + (Math.sin(t * 16) > 0.7 ? -0.14 : 0), a, b)); });
      part(() => { ell(x, y, 5.6, 6.1, SKIN); cap(x - s * 5, y + 1, x, y, 3.9, 5.1, SKIN); });
      for (let i = 0; i < 4; i++) part(() => {
        cap(x - 1 + s, y - 4.5 + i * 3, x + s * 5.2, y - 4 + i * 3, 1.55, 1.55, SKIN);
        ell(x + s * 5.2, y - 4 + i * 3, 0.85, 0.85, SKIN[13]);
        line(x + s * 1.6, y - 5 + i * 3, x + s * 1.6, y - 3.4 + i * 3, SKIN[5]);
      }, SKIN[0]);
      part(() => { cap(x - s * 3, y - 5, x + s * 2, y - 7, 2.1, 1.65, SKIN); ell(x + s * 2.2, y - 7.2, 1, 0.9, SKIN[14]); }, SKIN[0]);
    });
  }
  const handL = hand(16, 29, 1), handR = hand(54, 29, -1);
  function scene(f) {
    const t = f * TAU / 48;
    const flat = f >= 30 && f < 46;
    stamp(rimBack);
    part(() => {
      ell(35, 59.6, 25.6, 4.8, (v, lx, ly, x, y) => {
        const r = Math.hypot(lx - 35, (ly - 59) * 3.4);
        const w = Math.sin(r / 1.9 - t * 4) * (r < 24 ? 1 : 0.4);
        let s = 0.3 + (ly - 59) / 16 + (w > 0.8 ? 0.34 : w < -0.85 ? -0.14 : 0) + (Math.sin(lx / 3 + ly - t * 3) > 0.9 ? 0.24 : 0);
        return pick(WATER, s, x, y);
      });
    }, null);
    if (!flat) {
      const tw = f < 30 ? f * 0.9 : 0;
      const rot = f < 30 ? 2 * Math.sin(t * 4) : 0;
      part(() => {
        area(12, 14, 58, 44, (x, y, sx, sy) => {
          const q = (x - 12) / 46;
          const mid = 29 + Math.sin(q * Math.PI) * 4 + rot * (1 - 2 * q);
          const hw = 8.2 - Math.sin(q * Math.PI) * 2 + Math.sin(x / 2.6 + tw * 0.7) * 1.2;
          const d = (y - mid) / hw;
          if (Math.abs(d) > 1) return 0;
          const twist = (((x * 0.9 + (y - mid) * 1.3 + tw * 2) % 11) + 11) % 11;
          let s = 0.72 - d * 0.36 + Math.sqrt(1 - d * d) * 0.14 - (Math.abs(d) > 0.86 ? 0.16 : 0);
          if (twist < 1.1) s -= 0.46; else if (twist < 2.8) s -= 0.24; else if (twist < 5) s += 0.14;
          s += ((sx + sy) & 2 ? 0.035 : -0.035);
          if (twist > 4 && twist < 9.6) {
            const p = (x * 0.9 + tw * 2 + (y - mid) * 1.3) | 0, r = y - mid + 30;
            if (((r % 3.4) < 0.6 && sx % 6 < 4) || (p % 11 === 7 && sy % 6 < 3)) return twist > 8 ? BLUE2 : BLUE;
          }
          return pick(CL, s, sx, sy);
        });
      });
      stamp(handL, 0, Math.round(rot * Z));
      stamp(handR, 0, Math.round(-rot * Z));
      for (let i = 0; i < 9; i++) {
        const p = ((f + i * 7) % 16) / 16;
        const x = 24 + (i * 11) % 24, y = 40 + p * p * 18;
        part(() => {
          ell(x, y + 1, 1.45, 1.7, WATER[4]);
          cap(x, y - 1.6, x, y + 0.6, 0.3, 1.1, WATER[4]);
          dot(x - 0.4, y + 0.6, WATER[11], 2);
        }, WATER[0]);
      }
      if (f % 8 < 4) for (const [x0, y0, x1, y1] of [[26, 15, 23.6, 10], [35, 14, 35, 8.6], [44, 15, 46.4, 10]]) part(() => cap(x0, y0, x1, y1, 0.8, 0.35, WATER[5]), WATER[1]);
    } else {
      const k = f - 30;
      const snap = [3, -2, 1, -1][k] || 0;
      part(() => {
        area(13, 12, 57, 51, (x, y, sx, sy) => {
          const wave = Math.sin((x - 13) / 44 * Math.PI) * (snap + Math.sin(x / 5 - k) * 0.7);
          const v = y - 17 - wave;
          if (v < 0 || v > 28 || x < 14 || x > 56) return 0;
          const u = x - 14;
          let s = 0.92 - u / 80 - v / 90 + Math.cos(x / 5 - k) * 0.13 + ((sx + sy) & 2 ? 0.035 : -0.035);
          if (u < 1.8 || u > 40.2 || v < 1.8 || v > 26.2) return pick(CL, s - 0.26 + ((u + v) % 1.6 < 0.5 ? -0.14 : 0), sx, sy);
          const hz = Math.abs(v % 7 - 3.5) < 0.3 && u % 2.6 < 1.7, vt = Math.abs(u % 7 - 3.5) < 0.3 && v % 2.6 < 1.7;
          if (hz || vt) return BLUE;
          const du = Math.abs(u % 7 - 3.5), dv = Math.abs((v + 3.5) % 7 - 3.5);
          if (du + dv < 1.1) return ((u / 7) | 0) % 2 ? REDS : BLUE2;
          if (Math.abs(du + Math.abs(v % 7 - 3.5) - 3.5) < 0.28 && (sx & 3) < 2) return BLUE2;
          return pick(CL, s, sx, sy);
        });
      });
      stamp(handL, 0, Math.round(-4 * Z));
      stamp(handR, 0, Math.round(-4 * Z));
      if (k < 8) {
        spark(12, 10, k < 4 ? 8 : 5, C("#ffd93d")); spark(58, 9, k < 4 ? 5 : 8, C("#ffd93d"));
        for (let i = 0; i < 8; i++) {
          const x = 17 + i * 5.2, y = 47 + k * 1.3 + (i % 2) * 3;
          part(() => { ell(x, y + 0.8, 0.9, 1.1, WATER[5]); dot(x, y - 0.6, WATER[7]); }, WATER[0]);
        }
      } else spark(49, 22, k % 4 < 2 ? 8 : 5, C("#fff29a"));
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
return zoukin_hi;
},
function(){
const sleep_mask_hi = (() => {
  // 安眠アイマスク　12fps・48コマ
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

  const NAVY = R("080c26 131a44 1f2a66 2e3d8c 4556b0 6c7ed4 a0b0f0", 18);
  const TRIM = R("3c3070 7c68b8 b4a0e8 e4d8ff", 10);
  const STRAP = R("2a3068 5560a8 8a94d8 c0c8f4", 10);
  const THREAD = R("a890c8 d8c8f8 fff6d8 ffffff", 8);
  const MOON = R("b89848 e8d490 fff6c0 ffffff", 10);
  const cy = 43;
  const lobes = (x, y, m) => {
    const a = ((x - 20) / (17 - m)) ** 2 + ((y - cy) / (14 - m)) ** 2;
    const b = ((x - 50) / (17 - m)) ** 2 + ((y - cy) / (14 - m)) ** 2;
    const bridge = x > 24 && x < 46 && y > cy - 11 + m && y < cy + 6 - m - Math.max(0, 5 - Math.abs(x - 35) * 0.8);
    return a <= 1 || b <= 1 || bridge;
  };
  const mask = sprite(() => {
    part(() => {
      let prev = null;
      for (let i = 0; i <= 36; i++) {
        const a = Math.PI + i / 36 * Math.PI;
        const p = [35 + Math.cos(a) * 29, cy - 2 + Math.sin(a) * 22];
        if (prev) cap(prev[0], prev[1], p[0], p[1], 1.7, 1.7, (v, lx, ly, x, y) => pick(STRAP, v * 0.9 + (((x + y) % 4) < 2 ? 0.1 : -0.12), x, y));
        prev = p;
      }
      for (const x of [6.2, 63.8]) box(x - 2, cy - 6, 4, 4.6, TRIM, 1.2, 1.2);
    });
    part(() => {
      area(2, cy - 15, 68, cy + 15, (x, y, sx, sy) => {
        if (!lobes(x, y, 0)) return 0;
        const lx = x < 35 ? 20 : 50, nx = (x - lx) / 17, ny = (y - cy) / 14, d = Math.min(1, nx * nx + ny * ny);
        if (!lobes(x, y, 1.8)) {
          const a = Math.atan2(ny, nx);
          return pick(TRIM, 0.62 - ny * 0.3 - nx * 0.1 + (Math.sin(a * 46) > 0.4 ? -0.2 : 0.06), sx, sy);
        }
        if (!lobes(x, y, 3.2) && lobes(x, y, 2.6) && Math.sin(Math.atan2(ny, nx) * 34) > -0.2) return TRIM[7];
        const sheen = Math.sin((x * 0.7 + y) * 0.42);
        return pick(NAVY, -0.3 * nx - 0.46 * ny + 0.56 * Math.sqrt(1 - d) + 0.04 + (sheen > 0.86 ? 0.09 : 0) + (((sx * 2 + sy) % 5) === 0 ? -0.07 : 0), sx, sy);
      });
    });
    for (const ex of [20, 50]) {
      const lid = x => cy + 1 + 3.5 * (1 - (x / 7) ** 2);
      for (let x = -7; x < 7; x += 0.5) {
        line(ex + x, lid(x), ex + x + 0.5, lid(x + 0.5), THREAD[5], 3);
        line(ex + x, lid(x) - 0.7, ex + x + 0.5, lid(x + 0.5) - 0.7, THREAD[x % 1.5 === 0 ? 2 : 3]);
      }
      for (const x of [-6, -3, 0, 3, 6]) line(ex + x, lid(x) + 0.8, ex + x + Math.sign(x) * 2, lid(x) + 4.2, THREAD[5], 2);
      for (const x of [-8.6, 8.6]) ell(ex + x, cy + 4.2, 2, 1.1, C("#e878a8"));
      for (const [x, y] of [[-8, -6], [7, -7], [0, -9]]) { dot(ex + x, cy + y, THREAD[1]); dot(ex + x - 0.6, cy + y, TRIM[5]); dot(ex + x + 0.6, cy + y, TRIM[5]); }
    }
  });
  const moon = sprite(() => part(() => {
    area(29, cy - 12, 41, cy, (x, y, sx, sy) => {
      const mx = 35, my = cy - 6;
      if (Math.hypot(x - mx, y - my) > 5.5 || Math.hypot(x - mx - 3.1, y - my + 2.1) < 4.5) return 0;
      return pick(MOON, 0.78 - (x - mx) / 14 - (y - my) / 12 + (h2(sx, sy) > 0.88 ? -0.28 : 0), sx, sy);
    });
  }));
  const ringR = R("3c7cc8 6cb8f0 b8ecff ffffff", 8);
  function scene(f) {
    const t = f * TAU / 48;
    const bob = 1.5 * Math.sin(t), bp = Math.round(bob * Z);
    stamp(mask, 0, bp);
    stamp(moon, Math.round(2 * Math.sin(t) * Z), bp);
    for (const [x, y, p] of [[12, -5, 0], [22, -9, 12], [47, -8, 24], [58, -4, 36]]) {
      const on = Math.sin(t * 2 + p) > 0.3;
      if (on) spark(x, cy + y + bob, 4, C("#8c9ae8"));
      else dot(x, cy + y + bob, C("#8c9ae8"), 2);
    }
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const r = 2 + p * 3.5, x = 42 + p * 18 + Math.sin(p * TAU) * 3, y = 30 - p * 21;
      part(() => {
        area(x - r, y - r, x + r, y + r, (a, b, sx, sy) => {
          const d = Math.hypot(a - x, b - y);
          return d <= r && d > r - 1.3 ? pick(ringR, 0.45 - (b - y) / r * 0.4 - (a - x) / r * 0.15, sx, sy) : 0;
        });
        dot(x - r * 0.4, y - r * 0.4, 0xffffffff, 2);
      }, C("#38407c"));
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
return sleep_mask_hi;
},
function(){
const pedometer_hi = (() => {
  // 腰につける歩数計　12fps・48コマ
  const Z = 2.2, SHIFT = 1;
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

  const BODY = R("0a2c3a 1a5c6e 24889a 36b4bc 62d8d4 b0f4ea eafffc", 20);
  const MET = R("333a54 59607a 8e97b0 c3cbdc eef2fa ffffff", 14);
  const OR = R("8a3a0c e0601c ff8a3c ffb86a ffe0b0", 10);
  const LCD = R("6a9058 8cb474 bfe49c d8f4b8 f0fce0", 10);
  const GOLD = R("5a3408 8a5412 cf8d1e ffcb3d fff09a ffffff", 12);
  const FACE = R("101c30 24384e 4a6a84 7fa0b8", 10);
  const INK = C("#1f3a2c"), FADE = C("#5a7a54"), LINE = C("#132a3c");
  const body = sprite(() => {
    part(() => {
      box(27, 2, 17, 12, (v, lx, ly, x, y) => pick(MET, 0.9 - (lx - 27) / 24 + (ly % 2 < 0.6 ? -0.12 : 0.04), x, y), 2, 1.6);
      box(31, 5, 9, 4.4, MET[1], 1.4, 0);
      line(31, 9.6, 40, 9.6, MET[11]);
    });
    part(() => ell(35, 38, 28, 29, (v, lx, ly, x, y) => {
      const d = Math.hypot((lx - 35) / 28, (ly - 38) / 29);
      let s = v * 0.9 - 0.02;
      if (d > 0.86 && d < 0.9) s -= 0.24;
      if (d > 0.9 && d < 0.93) s += 0.16;
      return pick(BODY, s + (h2(x, y) - 0.5) * 0.03, x, y);
    }));
    part(() => { box(60, 30, 5.2, 7.4, OR, 1.4, 1.4); for (let y = 32; y < 36.5; y += 1.4) line(61, y, 64, y, OR[1]); });
    part(() => {
      box(16.6, 16.6, 37.8, 23.8, MET, 3, 2);
      box(18.6, 18.6, 33.8, 19.8, LCD[0], 1.6, 0);
      box(19.4, 19.4, 32.2, 18.2, (v, lx, ly, x, y) => {
        const g = lx + ly;
        let s = 0.55 - (ly - 19) / 90 + ((g > 45 && g < 52) || (g > 55 && g < 57) ? 0.22 : 0);
        if (ly < 21 || lx < 20.6) s -= 0.3;
        return pick(LCD, s + ((x & 1) && (y & 1) ? -0.05 : 0), x, y);
      }, 1.2, 0);
    }, LINE);
    part(() => {
      ell(35, 53, 14.2, 10.7, MET);
      ell(35, 53, 12.2, 9, (v, lx, ly, x, y) => pick(FACE, (lx - 35) + (ly - 53) < -9 ? 0.6 : 0.3 - (ly - 53) / 40, x, y));
    }, LINE);
    line(12, 30, 14, 24, BODY[19], 2); line(14, 23, 19.4, 16, BODY[19], 2); dot(11, 33.6, 0xffffffff, 2);
    for (const [x, y] of [[13, 50], [57, 50], [13.6, 21], [56.4, 21]]) { ell(x, y, 1.5, 1.5, MET); line(x - 0.8, y - 0.8, x + 0.8, y + 0.8, MET[1]); }
  });
  const BOOT = [".###..", "#####.", "#####.", "#####.", ".###..", "......", ".###..", ".###.."];
  function print(x0, y0, c) {
    BOOT.forEach((row, j) => {
      for (let i = 0; i < 6; i++) if (row[i] === "#") box(x0 + i, y0 + j, 1.05, 1.05, c, 0.25, 0);
    });
    line(x0 + 1.4, y0 + 1.6, x0 + 3.4, y0 + 1.6, LCD[6]);
    line(x0 + 1.4, y0 + 3, x0 + 3.4, y0 + 3, LCD[6]);
  }
  const bob = sprite(() => part(() => {
    ell(35, 56, 3.7, 3.7, GOLD);
    ell(35, 56, 1.8, 1.8, (v, lx, ly, x, y) => pick(GOLD, 0.9 - v * 0.7, x, y));
    dot(33.8, 54.6, 0xffffffff, 2);
  }, LINE));
  function scene(f) {
    const steps = Math.floor(f / 6), step = steps % 2;
    const swing = Math.sin(f * TAU / 12);
    stamp(body);
    print(22, 22 - (step ? 0 : 1), step ? FADE : INK);
    print(29, 22 - (step ? 1 : 0), step ? INK : FADE);
    for (let i = 0; i < 4; i++) {
      const h = 2 + ((i + steps) % 4) * 2;
      box(38 + i * 3, 30 - h, 2.2, h, INK, 0.3, 0);
      line(38.4 + i * 3, 30.6 - h, 38.4 + i * 3, 29.4, FADE);
    }
    line(37.4, 30.6, 50, 30.6, INK);
    for (let i = 0; i < 8; i++) {
      const on = i <= steps % 8;
      box(21 + i * 3.8, 32, 3.1, 4.2, on ? C(i > 5 ? "#e0601c" : "#2a6a3a") : LCD[2], 0.6, 0);
      if (on) line(21.6 + i * 3.8, 32.7, 23.2 + i * 3.8, 32.7, C(i > 5 ? "#ff9a5c" : "#5aa064"));
      dot(22.4 + i * 3.8, 37, INK);
    }
    const a = swing * 0.75;
    const bx = 35 + Math.sin(a) * 9, by = 47 + Math.cos(a) * 9;
    for (let i = -5; i <= 5; i++) dot(35 + Math.sin(i * 0.16) * 13, 47 + Math.cos(i * 0.16) * 13, FACE[i % 5 === 0 ? 9 : 6], 2);
    part(() => cap(35, 47, bx, by, 0.9, 0.9, MET), LINE);
    stamp(bob, Math.round((bx - 35) * Z), Math.round((by - 56) * Z));
    part(() => { ell(35, 46.4, 2.1, 2.1, MET); dot(35, 46.4, MET[1], 2); }, LINE);
    if (Math.abs(swing) > 0.85) {
      const s = swing > 0 ? 1 : -1;
      line(35 + s * 16, 52, 35 + s * 18, 56, C("#fff29a"), 2);
      line(35 + s * 18, 49, 35 + s * 21.4, 51, C("#fff29a"), 2);
    }
    for (let i = 0; i < 2; i++) if ((steps + i) % 2) spark(i ? 64 : 6, i ? 16 : 56, f % 6 < 3 ? 8 : 5, GOLD[7]);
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
return pedometer_hi;
},
function(){
const gravity_orb_hi = (() => {
  // 吸い込む重力球　12fps・48コマ
  const Z = 2.25, SHIFT = 0;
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

  const ROCK = R("241a28 4c3c48 776270 a8929a dcccc8 f8ece4", 14);
  const LEAF = R("123820 2f7a38 56b447 a4e45c e4ffb0", 12);
  const CORE = R("05020c 130828 27104a 4a1a7c 6c28a8 9a48d8", 14);
  const AURA = [C("#e47cff"), C("#b450e8"), C("#8c34c8"), C("#5c2498")];
  const debris = [0, 1].map(kind => [1, 0.75, 0.45].map(size => [0, 1, 2, 3].map(rot => sprite(() => part(() => {
    const x = 35, y = 35, a = rot * TAU / 4 + 0.5;
    if (kind) {
      const u = Math.cos(a), v = Math.sin(a);
      cap(x - u * 3.2 * size, y - v * 3.2 * size, x, y, 0.6, 3.1 * size, LEAF);
      cap(x, y, x + u * 3.2 * size, y + v * 3.2 * size, 3.1 * size, 0.5, LEAF);
      line(x - u * 4.4 * size, y - v * 4.4 * size, x + u * 2.4 * size, y + v * 2.4 * size, LEAF[10]);
      for (const k of [-1, 1]) line(x, y, x + Math.cos(a + k * 0.9) * 2.2 * size, y + Math.sin(a + k * 0.9) * 2.2 * size, LEAF[8]);
    } else {
      const pts = [];
      for (let i = 0; i < 7; i++) {
        const b = a + i * TAU / 7, r = 3.7 * size * (0.78 + h2(i, 3) * 0.34);
        pts.push([x + Math.cos(b) * r, y + Math.sin(b) * r * 0.9]);
      }
      poly(pts, (w, lx, ly, sx, sy) => pick(ROCK, w * 0.9 - 0.06 - (lx - x) / 22 - (ly - y) / 18 + (h2(sx, sy) - 0.5) * 0.2, sx, sy), 2 * size);
    }
  })))));
  const glint = sprite(() => {
    line(27, 28, 30.4, 24.8, C("#e0b8ff"), 2); line(30.6, 24.6, 33.6, 23.4, C("#b080e8"));
    dot(26, 31.4, C("#b080e8"), 2); dot(28.6, 27.6, 0xffffffff, 2);
  });
  function scene(f) {
    const t = f * TAU / 48;
    const cx = 35, cy = 35, pulse = Math.sin(t * 4);
    const ring = front => {
      for (let i = 0; i < 420; i++) {
        const a = i / 420 * TAU;
        if ((Math.sin(a) >= 0) !== front) continue;
        const warp = 1 + 0.07 * Math.sin(a * 3 + t * 4);
        const ex = Math.cos(a) * 27 * warp, ey = Math.sin(a) * 9 * warp;
        const x = cx + ex * 0.939 + ey * 0.343, y = cy - ex * 0.343 + ey * 0.939;
        const k = (((i / 420 - f / 24) % 0.5) + 0.5) % 0.5 * 2;
        const col = C(k > 0.85 ? "#ffffff" : k > 0.68 ? "#ffd0fa" : k > 0.5 ? "#ff9cf0" : k > 0.3 ? "#c45cf0" : k > 0.14 ? "#9048d8" : "#6c38b8");
        dot(x, y, col, k > 0.7 ? 4 : k > 0.4 ? 3 : 2);
        if (k > 0.3 && i % 2 === 0) dot(x + Math.sin(a) * 1.3, y - Math.cos(a) * 1.3, AURA[2]);
      }
    };
    for (let i = 0; i < 80; i++) {
      const p = (i / 80 + f / 48) % 1;
      const a = i % 4 * TAU / 4 + p * 4.5 + i * 0.015;
      const r = 31 - p * 17;
      dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95, p > 0.6 ? C("#d884ff") : C("#7a4ac0"), p > 0.45 ? 2 : 1);
    }
    area(cx - 19, cy - 19, cx + 19, cy + 19, (x, y, sx, sy) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > 17.4 + pulse || d < 13) return 0;
      const wob = Math.sin(Math.atan2(y - cy, x - cx) * 5 - t * 4 + d);
      if (d > 16 + pulse * 0.6) return ((sx + sy) & 1) && wob > -0.2 ? AURA[2] : 0;
      if (d > 15) return AURA[wob > 0.3 ? 0 : 1];
      if (d > 14) return AURA[wob > 0 ? 1 : 2];
      return AURA[3];
    });
    ring(false);
    part(() => {
      ell(cx, cy, 13.6, 13.6, (v, x, y, sx, sy) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d < 3.6) return CORE[0];
        const swirl = Math.sin(Math.atan2(dy, dx) * 2 + d * 0.7 - t * 4);
        const fine = Math.sin(Math.atan2(dy, dx) * 5 + d * 1.5 - t * 8);
        let s = 0.14 + Math.max(0, swirl) * 0.34 + (fine > 0.8 && d > 6 ? 0.17 : 0) + (d > 11.4 ? 0.3 : 0) - (d < 6 ? (6 - d) * 0.09 : 0);
        return pick(CORE, s, sx, sy);
      });
      stamp(glint);
    });
    ring(true);
    for (let i = 0; i < 9; i++) {
      const p = (i * 0.444 + f / 48) % 1;
      const a = i * TAU / 9 * 4 + p * p * 4;
      const r = 29 * (1 - p * p * 0.93);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (p > 0.93) { spark(x, y, 6, AURA[0]); continue; }
      const size = p < 0.55 ? 0 : p < 0.8 ? 1 : 2;
      const sp = debris[i % 2][size][(i + Math.floor(p * 10)) % 4];
      if (p > 0.3) for (let k = 1; k < 4; k++) dot(cx + Math.cos(a - k * 0.07) * (r + k * 0.9), cy + Math.sin(a - k * 0.07) * (r + k * 0.9), AURA[k], 2);
      stamp(sp, Math.round((x - 35) * Z), Math.round((y - 35) * Z));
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
return gravity_orb_hi;
}
]);
