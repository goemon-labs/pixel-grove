window.pixelBatch("5801-hi",[
function(){
const sand_cat_hi = (() => {
  // 砂漠のスナネコ　12fps・48コマ
  const SZ = 164, S = 72, DX = 0, DY = 2, N = 48, autoLine = true;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 面取りした多角形
  function poly(p, m, o = {}) {
    m = H(m);
    const sx = Math.round(X(p[0][0])) - X(p[0][0]), sy = Math.round(Y(p[0][1])) - Y(p[0][1]);
    const q = p.map(v => [X(v[0]) + sx, Y(v[1]) + sy]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      area += a[0] * b[1] - b[0] * a[1];
      x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
    }
    const dir = area > 0 ? 1 : -1;
    const E = q.map((a, i) => {
      const b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [a[0], a[1], dx, dy, l * l, dy / l * dir, -dx / l * dir];
    });
    const bw = (o.bw === undefined ? 1.6 : o.bw) * Z, t = TX[o.t], bias = o.b || 0;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ox = Math.floor(x0), oy = Math.floor(y0);
    for (let py = oy; py <= y1; py++) {
      const yy = py + 0.5, xs = [];
      for (const e of E) {
        if ((e[1] > yy) !== (e[1] + e[3] > yy)) xs.push(e[0] + e[2] * (yy - e[1]) / e[3]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let px = Math.round(xs[k]); px < Math.round(xs[k + 1]); px++) {
          let v = 0.55 - ((px - x0) / w - 0.5) * 0.2 - ((py - y0) / h - 0.5) * 0.26 + bias;
          if (bw > 0 && typeof m !== "number") {
            let best = 1e9, ne = null;
            for (const e of E) {
              let s = ((px + 0.5 - e[0]) * e[2] + (yy - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const dx = px + 0.5 - e[0] - s * e[2], dy = yy - e[1] - s * e[3], d = dx * dx + dy * dy;
              if (d < best) { best = d; ne = e; }
            }
            const edge = 1 - Math.sqrt(best) / bw;
            if (edge > 0) v -= edge * (ne[5] * 0.5 + ne[6] * 0.65) * 0.4;
          }
          paint(px, py, m, v, px - ox, py - oy, t);
        }
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o = {}) {
    m = H(m);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const a = (r0 + 0.3) * Z, b = (r1 + 0.3) * Z, mr = Math.max(a, b);
    const t = TX[o.t], bias = o.b || 0;
    const ya = Math.floor(Math.min(ay, ay + dy) - mr), yb = Math.max(ay, ay + dy) + mr;
    const xa = Math.floor(Math.min(ax, ax + dx) - mr), xb = Math.max(ax, ax + dx) + mr;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let s = (qx * dx + qy * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ox = qx - s * dx, oy = qy - s * dy, r = a + (b - a) * s, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const v = 0.5 + (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.54 + bias;
        paint(x, y, m, v, s * len, (qx * -dy + qy * dx) / len + mr, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const bez = (a, b, c, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c;
  function curve(x0, y0, x1, y1, x2, y2, c, w = 2) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 12; k++) {
      const nx = bez(x0, x1, x2, k / 12), ny = bez(y0, y1, y2, k / 12);
      line(ax, ay, nx, ny, c, w);
      ax = nx; ay = ny;
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function clip(draw) {
    const was = clipOn;
    clipOn = true;
    draw();
    clipOn = was;
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const FUR = R("a9774a c99a62 e3bd83 f2d7a4 fcebc4"), PALE = R("d9bd95 efdcb8 fff3da fffaee");
  const DARK = R("5a3a2a 7d5436 9c6c43"), SAND = R("a87a45 c4965a dbb374 ebcb8e");
  const PINK = R("c96a72 ee9a98 ffc0b4"), IRIS = R("a85c14 c4781e e8a52c ffd352 fff0a0");
  const LINE = H("#251728");

  const body = bake(() => {
    part(() => {
      ell(34, 47, 13, 11, FUR, { t: "fur" });
      ell(23, 52, 6, 6, FUR, { t: "fur" });
      ell(45, 52, 6, 6, FUR, { t: "fur" });
    });
    for (const s of [-1, 1]) {
      curve(34 + s * 13, 48, 34 + s * 10, 52, 34 + s * 11, 57, DARK[5], 1);
      for (let i = 0; i < 3; i++) curve(34 + s * (13 - i), 43 + i * 3, 34 + s * (10 - i), 43 + i * 3, 34 + s * (9 - i), 45 + i * 3, FUR[3], 1);
    }
    ell(34, 47, 7, 9, PALE, { t: "fur", b: 0.04 });
    for (let i = 0; i < 9; i++) line(30 + i, 39 + (i % 3) * 2, 30 + i + (i < 4 ? -0.6 : 0.6), 41.6 + (i % 3) * 2, PALE[11], 1);
  });

  const sand = bake(() => {
    part(() => {
      ell(34, 59, 27, 4, SAND, { t: "stone", k: 0.6 });
      ell(20, 58, 9, 3, SAND, { t: "stone" });
      ell(49, 58, 10, 3, SAND, { t: "stone" });
    });
    for (let i = 0; i < 3; i++) curve(12 + i * 4, 60.5 + i * 0.6, 24 + i * 8, 58.5 + i, 36 + i * 9, 61, SAND[4], 1);
    for (let i = 0; i < 30; i++) {
      const x = 10 + (i * 29) % 49, y = 58 + (i * 7) % 4;
      glint(x, y, i % 3 ? SAND[11] : SAND[3], 1);
    }
  });

  const head = bake(() => {
    part(() => {
      ell(34, 29, 18, 13, FUR, { t: "fur" });
      poly([[17, 29], [11, 37], [15, 36.5], [13, 39], [22, 38]], FUR, { t: "fur" });
      poly([[51, 29], [57, 37], [53, 36.5], [55, 39], [46, 38]], FUR, { t: "fur" });
    });
    ell(34, 37, 9, 5, PALE, { t: "fur", b: 0.06 });
    for (const s of [-1, 1]) {
      ell(34 + s * 9, 28, 5.5, 3.8, PALE, { t: "soft", k: 0.3, b: 0.08 });
      line(34 + s * 12, 32, 34 + s * 16, 36, DARK[7], 2);
      line(34 + s * 13, 30.5, 34 + s * 17, 32.5, FUR[3], 1);
      curve(34 + s * 3, 18, 34 + s * 4, 20, 34 + s * 3.2, 22, DARK[8]);
      curve(34 + s * 6, 19, 34 + s * 7.5, 20, 34 + s * 7, 21.5, DARK[9], 1);
    }
    curve(34, 17, 33.6, 20, 34, 23, DARK[8]);
  });

  function scene(t, ph) {
    const dig = t >= 8 && t < 26;
    const scoop = dig ? Math.floor((t - 8) / 3) % 2 : 0;
    const twitch = (t >= 30 && t < 32) || (t >= 35 && t < 37) ? 2 : 0;
    const hy = dig ? 1 + scoop : Math.round(Math.sin(ph * 2) * 0.6);
    const sway = 2 * Math.sin(ph * 2);
    part(() => {
      seg(43, 53, 55, 52, 4, 3.5, FUR, { t: "fur" });
      seg(55, 52, 58 + sway, 43, 3.5, 2.8, FUR, { t: "fur" });
      clip(() => {
        seg(52, 48, 55, 56, 1.1, 1.1, DARK, { t: "fur" });
        seg(54.5 + sway * 0.6, 47, 61 + sway * 0.6, 49, 1.3, 1.3, DARK, { t: "fur" });
      });
      ell(58 + sway, 43, 3, 3, DARK, { t: "fur" });
    });
    stamp(body);
    stamp(sand);
    const lift = scoop ? 3 : 0;
    for (const [px, l] of [[28, lift], [40, dig ? 3 - lift : 0]]) {
      part(() => {
        seg(px, 46, px, 55 - l, 3, 3, FUR, { t: "fur" });
        ell(px, 56 - l, 4, 2.6, PALE, { t: "fur" });
      });
      for (let k = -1; k <= 1; k += 2) line(px + k * 1.3, 56.4 - l, px + k * 1.3, 58 - l, DARK[6], 1);
      line(px - 2, 50 - l, px + 1, 50.6 - l, FUR[4], 1);
    }
    for (const s of [-1, 1]) {
      const tw = s > 0 ? twitch : 0;
      part(() => {
        poly([[34 + s * 6, 19 + hy], [34 + s * (27 + tw), 6 + hy + tw], [34 + s * 21, 30 + hy]], FUR, { t: "fur" });
        poly([[34 + s * 11, 19 + hy], [34 + s * (23.5 + tw), 10.5 + hy + tw], [34 + s * 18, 25 + hy]], PINK, { t: "soft" });
        for (let i = 0; i < 4; i++) line(34 + s * (11 + i * 2), 19 + hy + i * 1.6, 34 + s * (15 + i * 2.4), 15.5 + hy + i * 0.8, PALE[11], 1);
        seg(34 + s * (27 + tw), 6 + hy + tw, 34 + s * (23 + tw), 9 + hy + tw, 1, 1, DARK);
      });
    }
    stamp(head, 0, D(hy));
    const blink = t >= 40 && t < 43;
    for (const s of [-1, 1]) {
      const ex = 34 + s * 9, ey = 29 + hy;
      if (blink) curve(ex - 3, ey, ex, ey + 2, ex + 3, ey, LINE);
      else {
        ell(ex, ey, 3.6, 3.8, LINE);
        ell(ex, ey + 0.4, 2.8, 2.9, IRIS, { b: 0.05, k: 0.4 });
        ell(ex, ey + 1.6, 2, 1, IRIS[11]);
        ell(ex, ey + 0.3, 0.7, 2.4, LINE);
        ell(ex - 1.3, ey - 1.3, 0.8, 0.8, "#ffffff");
        ell(ex + 1.4, ey + 1.6, 0.2, 0.2, "#fff4c8");
      }
      curve(ex - s * 3.6, ey - 3.2, ex, ey - 5, ex + s * 4.6, ey - 3, DARK[5], 1);
      for (let i = 0; i < 3; i++) {
        curve(34 + s * 7, 36.5 + hy + i, 34 + s * 14, 34.5 + hy + i * 2, 34 + s * (21 - i), 34 + hy + i * 3.4, "#fffaee", 1);
        glint(34 + s * (5 + i % 2), 36 + hy + i * 1.3, DARK[6], 1);
      }
    }
    poly([[31.6, 33.6 + hy], [36.4, 33.6 + hy], [34, 36.6 + hy]], PINK, { bw: 1 });
    line(34, 36 + hy, 34, 38 + hy, DARK[2]);
    curve(34, 38 + hy, 33, 40.6 + hy, 31, 39 + hy, DARK[2], 1);
    curve(34, 38 + hy, 35, 40.6 + hy, 37, 39 + hy, DARK[2], 1);
    if (dig) {
      for (let k = 0; k < 9; k++) {
        const q = ((t + k * 3) % 9) / 9, s = k % 2 ? 1 : -1;
        const x = 34 + s * (9 + q * (10 + k)), y = 56 - Math.sin(q * Math.PI) * (7 + k);
        glint(x, y, SAND[5], 3); glint(x + 1.2, y, SAND[9], 2); glint(x, y + 1.2, SAND[2], 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return sand_cat_hi;
},
function(){
const galton_board_hi = (() => {
  // 玉が降るゴルトン盤　12fps・48コマ
  const SZ = 164, S = 72, DX = 2, DY = 3, N = 48, autoLine = true;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 面取りした角丸の四角
  function rect(x, y, w, h, m, o = {}) {
    m = H(m);
    const x0 = Math.round(X(x - 0.5)), x1 = Math.round(X(x + w - 0.5));
    const y0 = Math.round(Y(y - 0.5)), y1 = Math.round(Y(y + h - 0.5));
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, mx = x0 + hw, my = y0 + hh;
    const rad = Math.min((o.r === undefined ? 0.6 : o.r) * Z, hw, hh), bw = (o.bw || 1.3) * Z;
    const t = TX[o.t], bias = o.b || 0;
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const ax = px + 0.5 - mx, ay = py + 0.5 - my;
        const qx = Math.abs(ax) - (hw - rad), qy = Math.abs(ay) - (hh - rad);
        let d, nx = 0, ny = 0;
        if (qx > 0 && qy > 0) {
          const l = Math.sqrt(qx * qx + qy * qy);
          d = l - rad; nx = (ax < 0 ? -qx : qx) / l; ny = (ay < 0 ? -qy : qy) / l;
        } else if (qx > qy) { d = qx - rad; nx = ax < 0 ? -1 : 1; }
        else { d = qy - rad; ny = ay < 0 ? -1 : 1; }
        if (d > 0.3) continue;
        const e = Math.max(0, 1 + d / bw);
        const v = 0.54 - ax / (hw || 1) * 0.1 - ay / (hh || 1) * 0.13 - e * (nx * 0.5 + ny * 0.65) * 0.4 + bias;
        paint(px, py, m, v, px - x0, py - y0, t);
      }
    }
  }
  // 面取りした多角形
  function poly(p, m, o = {}) {
    m = H(m);
    const sx = Math.round(X(p[0][0])) - X(p[0][0]), sy = Math.round(Y(p[0][1])) - Y(p[0][1]);
    const q = p.map(v => [X(v[0]) + sx, Y(v[1]) + sy]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      area += a[0] * b[1] - b[0] * a[1];
      x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
    }
    const dir = area > 0 ? 1 : -1;
    const E = q.map((a, i) => {
      const b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [a[0], a[1], dx, dy, l * l, dy / l * dir, -dx / l * dir];
    });
    const bw = (o.bw === undefined ? 1.6 : o.bw) * Z, t = TX[o.t], bias = o.b || 0;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ox = Math.floor(x0), oy = Math.floor(y0);
    for (let py = oy; py <= y1; py++) {
      const yy = py + 0.5, xs = [];
      for (const e of E) {
        if ((e[1] > yy) !== (e[1] + e[3] > yy)) xs.push(e[0] + e[2] * (yy - e[1]) / e[3]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let px = Math.round(xs[k]); px < Math.round(xs[k + 1]); px++) {
          let v = 0.55 - ((px - x0) / w - 0.5) * 0.2 - ((py - y0) / h - 0.5) * 0.26 + bias;
          if (bw > 0 && typeof m !== "number") {
            let best = 1e9, ne = null;
            for (const e of E) {
              let s = ((px + 0.5 - e[0]) * e[2] + (yy - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const dx = px + 0.5 - e[0] - s * e[2], dy = yy - e[1] - s * e[3], d = dx * dx + dy * dy;
              if (d < best) { best = d; ne = e; }
            }
            const edge = 1 - Math.sqrt(best) / bw;
            if (edge > 0) v -= edge * (ne[5] * 0.5 + ne[6] * 0.65) * 0.4;
          }
          paint(px, py, m, v, px - ox, py - oy, t);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function sparkle(x, y, r, c, core = "#ffffff") {
    post.push([Math.round(X(x)), Math.round(Y(y)), H(c), -Math.max(2, Math.round(r * Z)), H(core)]);
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = R("6b3a22 8c4f2a ad6b35 cf8d48 e6ad65"), BACK = R("b8a888 cdbf9f e6dabb f5ecd2");
  const METAL = R("596178 8c96ad c3cbdc ffffff");
  const BALL = [R("9e1f33 d93a3f ff7a5c ffd0b0"), R("175a9c 2a86cc 55bdf0 cdefff"), R("a86a0a e0a11c ffd23e fff5b0")];

  const frame = bake(() => {
    part(() => {
      rect(10, 6, 48, 55, WOOD, { t: "woodv", bw: 2.2, r: 1.5 });
      poly([[13, 2.6], [55, 2.6], [58.4, 6.4], [9.6, 6.4]], WOOD, { t: "wood", b: 0.12 });
    });
    part(() => {
      rect(13, 9, 42, 49, BACK, { t: "cloth", r: 0.3, bw: 0.8, b: 0.08 });
      rect(13, 9, 42, 1.6, BACK[3], { r: 0 });
      rect(13, 9, 1.6, 49, BACK[4], { r: 0 });
    });
    part(() => {
      poly([[15, 9], [31, 9], [32.4, 15], [29.8, 15]], WOOD, { t: "wood", b: 0.14 });
      poly([[53, 9], [37, 9], [35.6, 15], [38.2, 15]], WOOD, { t: "wood" });
    });
    for (let row = 0; row < 5; row++) {
      for (let k = 0; k <= row + 1; k++) {
        const x = 34 + (k - (row + 1) / 2) * 6, y = 19 + row * 5;
        ell(x + 0.7, y + 0.9, 0.8, 0.8, BACK[3]);
        ell(x, y, 0.8, 0.8, METAL, { b: 0.04 });
        glint(x - 0.4, y - 0.4, "#ffffff", 1);
      }
    }
  });

  const front = bake(() => {
    for (let k = 0; k <= 7; k++) rect(13 + k * 6, 42, 1, 16, METAL, { t: "metal", r: 0.4, bw: 0.5 });
    part(() => {
      rect(8, 58, 52, 5, WOOD, { t: "wood", bw: 2, r: 1.2 });
    });
    for (const x of [11, 57]) {
      ell(x, 60.5, 1, 1, METAL);
      line(x - 0.6, 61.1, x + 0.6, 59.9, METAL[2], 1);
    }
    for (const x of [11.4, 56.6]) for (const y of [8, 55]) { ell(x, y, 0.8, 0.8, METAL); }
    line(16, 6.8, 30, 6.8, WOOD[11], 1);
  });

  function ball(x, y, c, r) {
    part(() => { ell(x, y, r, r, BALL[c], { b: 0.03 }); });
    glint(x - 0.6, y - 0.6, "#ffffff", r > 1.5 ? 2 : 1);
  }

  function scene(t, ph) {
    stamp(frame);
    const stock = 9 - Math.floor(t / 6);
    for (let i = 0; i < stock; i++) {
      const x = 27 + (i % 3) * 7 + (i > 5 ? 1 : 0);
      ball(x - Math.floor(i / 3) * 3, 10 + Math.floor(i / 3), i % 3, 1.4);
    }
    const paths = [[1, -1, 1, -1, -1], [-1, 1, 1, -1, 1], [1, 1, -1, 1, -1], [-1, -1, 1, 1, -1], [1, -1, -1, 1, 1], [-1, 1, -1, -1, -1]];
    paths.forEach((path, i) => {
      const q = ((t + i * 8) % 48) / 24;
      if (q >= 1) return;
      const s = q * 6, step = Math.min(5, Math.floor(s)), f = s - step;
      let x = 34;
      for (let k = 0; k < step; k++) x += path[k] * 3;
      const nx = step < 5 ? x + path[step] * 3 * f : x;
      const y = 14 + step * 5 + f * 5 - Math.sin(f * Math.PI) * 2;
      glint(nx - (step < 5 ? path[step] * 1.6 : 0), y - 2.4, BALL[i % 3][9], 2);
      ball(nx, y, i % 3, 1.7);
    });
    const shape = [2, 4, 7, 10, 7, 4, 2];
    const level = t < 40 ? 0.55 + 0.45 * t / 40 : 1 - 0.45 * (t - 40) / 8;
    shape.forEach((h, k) => {
      const x = 14 + k * 6, n = Math.max(1, Math.round(h * level * 1.5)), c = BALL[k % 3];
      for (let y = 0; y < n; y += 2) {
        const yy = 56.6 - y * 1.05, off = (y / 2) % 2 ? 0.3 : -0.3;
        for (let i = 0; i < 2; i++) {
          ell(x + 1.4 + i * 2.2 + off, yy, 0.9, 0.9, c, { b: i ? -0.08 : 0.06 });
          glint(x + 1 + i * 2.2 + off, yy - 0.4, c[11], 1);
        }
      }
    });
    stamp(front);
    if (t % 24 < 6) sparkle(16, 6, 1.5, "#ffe9a8");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return galton_board_hi;
},
function(){
const life_jacket_hi = (() => {
  // 橙の救命胴衣　12fps・48コマ
  const SZ = 164, S = 72, DX = 2, DY = 2, N = 48, autoLine = true;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 面取りした角丸の四角
  function rect(x, y, w, h, m, o = {}) {
    m = H(m);
    const x0 = Math.round(X(x - 0.5)), x1 = Math.round(X(x + w - 0.5));
    const y0 = Math.round(Y(y - 0.5)), y1 = Math.round(Y(y + h - 0.5));
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, mx = x0 + hw, my = y0 + hh;
    const rad = Math.min((o.r === undefined ? 0.6 : o.r) * Z, hw, hh), bw = (o.bw || 1.3) * Z;
    const t = TX[o.t], bias = o.b || 0;
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const ax = px + 0.5 - mx, ay = py + 0.5 - my;
        const qx = Math.abs(ax) - (hw - rad), qy = Math.abs(ay) - (hh - rad);
        let d, nx = 0, ny = 0;
        if (qx > 0 && qy > 0) {
          const l = Math.sqrt(qx * qx + qy * qy);
          d = l - rad; nx = (ax < 0 ? -qx : qx) / l; ny = (ay < 0 ? -qy : qy) / l;
        } else if (qx > qy) { d = qx - rad; nx = ax < 0 ? -1 : 1; }
        else { d = qy - rad; ny = ay < 0 ? -1 : 1; }
        if (d > 0.3) continue;
        const e = Math.max(0, 1 + d / bw);
        const v = 0.54 - ax / (hw || 1) * 0.1 - ay / (hh || 1) * 0.13 - e * (nx * 0.5 + ny * 0.65) * 0.4 + bias;
        paint(px, py, m, v, px - x0, py - y0, t);
      }
    }
  }
  // 面取りした多角形
  function poly(p, m, o = {}) {
    m = H(m);
    const sx = Math.round(X(p[0][0])) - X(p[0][0]), sy = Math.round(Y(p[0][1])) - Y(p[0][1]);
    const q = p.map(v => [X(v[0]) + sx, Y(v[1]) + sy]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      area += a[0] * b[1] - b[0] * a[1];
      x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
    }
    const dir = area > 0 ? 1 : -1;
    const E = q.map((a, i) => {
      const b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [a[0], a[1], dx, dy, l * l, dy / l * dir, -dx / l * dir];
    });
    const bw = (o.bw === undefined ? 1.6 : o.bw) * Z, t = TX[o.t], bias = o.b || 0;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ox = Math.floor(x0), oy = Math.floor(y0);
    for (let py = oy; py <= y1; py++) {
      const yy = py + 0.5, xs = [];
      for (const e of E) {
        if ((e[1] > yy) !== (e[1] + e[3] > yy)) xs.push(e[0] + e[2] * (yy - e[1]) / e[3]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let px = Math.round(xs[k]); px < Math.round(xs[k + 1]); px++) {
          let v = 0.55 - ((px - x0) / w - 0.5) * 0.2 - ((py - y0) / h - 0.5) * 0.26 + bias;
          if (bw > 0 && typeof m !== "number") {
            let best = 1e9, ne = null;
            for (const e of E) {
              let s = ((px + 0.5 - e[0]) * e[2] + (yy - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const dx = px + 0.5 - e[0] - s * e[2], dy = yy - e[1] - s * e[3], d = dx * dx + dy * dy;
              if (d < best) { best = d; ne = e; }
            }
            const edge = 1 - Math.sqrt(best) / bw;
            if (edge > 0) v -= edge * (ne[5] * 0.5 + ne[6] * 0.65) * 0.4;
          }
          paint(px, py, m, v, px - ox, py - oy, t);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const bez = (a, b, c, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c;
  function curve(x0, y0, x1, y1, x2, y2, c, w = 2) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 12; k++) {
      const nx = bez(x0, x1, x2, k / 12), ny = bez(y0, y1, y2, k / 12);
      line(ax, ay, nx, ny, c, w);
      ax = nx; ay = ny;
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function sparkle(x, y, r, c, core = "#ffffff") {
    post.push([Math.round(X(x)), Math.round(Y(y)), H(c), -Math.max(2, Math.round(r * Z)), H(core)]);
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OR = R("9a3410 c9491a ee6a1f ff8c2e ffb259"), INNER = R("5c1c0c 7d2a10 a33a14 c2501c");
  const BLK = R("17131f 2e2a3c 4a465c 6c6884"), SILV = R("8d9bb0 bcc8d8 e6eef8 ffffff");
  const WATER = R("155a8c 1f7db4 35a5d6 7fd3ec d6f6ff"), YEL = R("b07a10 e8ad1c ffd93a fff3a0");
  const LINE = H("#251728");

  const vest = bake(() => {
    part(() => {
      poly([[18, 8], [27, 7], [29, 17], [34, 23], [39, 17], [41, 7], [50, 8], [52, 22], [57, 31], [55, 55], [49, 58], [36, 57], [34, 30], [32, 57], [19, 58], [13, 55], [11, 31], [16, 22]], OR, { t: "cloth", bw: 4 });
    });
    poly([[27, 8], [30, 18], [34, 23], [38, 18], [41, 8], [39, 6], [34, 12], [29, 6]], INNER, { t: "cloth" });
    line(34, 24, 34, 57, LINE, 2);
    for (const x of [13, 37]) {
      for (const y of [32, 44]) {
        curve(x, y, x + 9, y + 1.6, x + 18, y, OR[3], 2);
        curve(x, y + 1.1, x + 9, y + 2.7, x + 18, y + 1.1, OR[11], 2);
        for (let i = 1; i < 18; i += 2) glint(x + i, y - 1.6, OR[11], 1);
      }
    }
    for (const x of [23, 45]) {
      line(x, 34, x, 55, OR[4], 2);
      line(x + 0.9, 34, x + 0.9, 55, OR[10], 1);
    }
    for (const s of [-1, 1]) {
      curve(34 + s * 16, 11, 34 + s * 17, 22, 34 + s * 21, 30, OR[11], 1);
      curve(34 + s * 2.4, 26, 34 + s * 2.6, 40, 34 + s * 2.4, 55, OR[11], 1);
      for (let y = 26; y < 56; y += 2) glint(34 + s * 3.6, y, OR[3], 1);
    }
    for (const x of [18, 42]) {
      part(() => { rect(x, 19, 9, 5, SILV, { t: "brush", r: 0.4 }); });
      for (let i = 1; i < 9; i += 2) line(x + i - 0.5, 19, x + i - 0.5, 23, SILV[5], 1);
    }
    for (const y of [37, 49]) {
      part(() => { rect(12, y, 45, 4, BLK, { t: "cloth", r: 0.8 }); });
      for (let x = 14; x < 56; x += 2) { glint(x, y + 0.2, BLK[10], 1); glint(x, y + 2.8, BLK[10], 1); }
      part(() => { rect(30, y - 1, 9, 6, SILV, { t: "metal", r: 1.2, bw: 1.8 }); });
      rect(32.4, y + 0.4, 4.2, 3.2, BLK[3], { r: 0.4 });
      rect(34, y + 0.4, 1, 3.2, SILV, { r: 0 });
    }
  });

  // 波は16コマ周期。必要になったコマから作る
  const water = [];
  function wave(f) {
    return water[f] || (water[f] = bake(() => {
      part(() => {
        for (let px = Math.round(X(4)); px <= X(63); px++) {
          const x = px / Z - DX;
          const top = Math.round(Y(54 + 1.7 * Math.sin(x * 0.33 + f / 16 * TAU)));
          const end = Math.round(Y(62.6 - Math.pow(Math.abs(x - 33.5) / 30, 4) * 5));
          for (let y = top; y <= end; y++) {
            const d = y - top;
            let v = d < 2 ? 0.95 : d < 4 ? 0.72 : 0.58 - (d - 4) / 40 + tex(2, px + f * 8, y * 3) * 0.6;
            put(px, y, tone(WATER, v, px, y));
          }
        }
      });
    }));
  }

  function scene(t, ph) {
    const by = D(2 * Math.sin(ph * 2)), b = by / Z;
    stamp(vest, 0, by);
    const flash = Math.floor(t / 3) % 16;
    for (const x of [18, 42]) {
      for (let i = 0; i < 3; i++) if (flash - 1 >= i && flash <= i + 8) line(x + flash - i - 0.5, 19 + b, x + flash - i - 3, 22.6 + b, "#ffffff", 2);
    }
    const sw = 1.5 * Math.sin(ph * 2 - 1);
    curve(42, 15 + b, 52 + sw, 22 + b, 47 + sw, 28 + b, BLK[4], 3);
    curve(42, 14.6 + b, 52 + sw, 21.6 + b, 47 + sw, 27.6 + b, BLK[9], 1);
    part(() => {
      ell(47 + sw, 31 + b, 3.4, 3.4, YEL);
      rect(47.6 + sw, 27 + b, 5.4, 3, YEL, { r: 0.8 });
    });
    ell(47 + sw, 31 + b, 1.1, 1.1, BLK[2]);
    glint(45.6 + sw, 29.4 + b, "#ffffff", 3);
    stamp(wave(t % 16));
    for (let k = 0; k < 4; k++) {
      const x = 8 + ((k * 15 + t) % 48), y = 59 + (k % 2) * 2;
      curve(x, y, x + 2, y - 1, x + 4.4, y, WATER[10], 2);
      glint(x + 6, y - 0.4, WATER[12], 1);
    }
    for (let k = 0; k < 8; k++) {
      const x = 7 + k * 8, y = 53.4 + 1.7 * Math.sin(x * 0.33 + ph * 3);
      glint(x + ((t + k * 5) % 6) * 0.5, y, "#ffffff", 2);
    }
    if (t % 16 < 8) sparkle(20, 12 + b, t % 16 < 4 ? 2.2 : 1.2, "#fff0c8");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return life_jacket_hi;
},
function(){
const toast_rack_hi = (() => {
  // 銀のトーストスタンド　12fps・48コマ
  const SZ = 164, S = 68, DX = -1, DY = -2, N = 48, autoLine = true;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 面取りした角丸の四角
  function rect(x, y, w, h, m, o = {}) {
    m = H(m);
    const x0 = Math.round(X(x - 0.5)), x1 = Math.round(X(x + w - 0.5));
    const y0 = Math.round(Y(y - 0.5)), y1 = Math.round(Y(y + h - 0.5));
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, mx = x0 + hw, my = y0 + hh;
    const rad = Math.min((o.r === undefined ? 0.6 : o.r) * Z, hw, hh), bw = (o.bw || 1.3) * Z;
    const t = TX[o.t], bias = o.b || 0;
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const ax = px + 0.5 - mx, ay = py + 0.5 - my;
        const qx = Math.abs(ax) - (hw - rad), qy = Math.abs(ay) - (hh - rad);
        let d, nx = 0, ny = 0;
        if (qx > 0 && qy > 0) {
          const l = Math.sqrt(qx * qx + qy * qy);
          d = l - rad; nx = (ax < 0 ? -qx : qx) / l; ny = (ay < 0 ? -qy : qy) / l;
        } else if (qx > qy) { d = qx - rad; nx = ax < 0 ? -1 : 1; }
        else { d = qy - rad; ny = ay < 0 ? -1 : 1; }
        if (d > 0.3) continue;
        const e = Math.max(0, 1 + d / bw);
        const v = 0.54 - ax / (hw || 1) * 0.1 - ay / (hh || 1) * 0.13 - e * (nx * 0.5 + ny * 0.65) * 0.4 + bias;
        paint(px, py, m, v, px - x0, py - y0, t);
      }
    }
  }
  // 面取りした多角形
  function poly(p, m, o = {}) {
    m = H(m);
    const sx = Math.round(X(p[0][0])) - X(p[0][0]), sy = Math.round(Y(p[0][1])) - Y(p[0][1]);
    const q = p.map(v => [X(v[0]) + sx, Y(v[1]) + sy]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      area += a[0] * b[1] - b[0] * a[1];
      x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
    }
    const dir = area > 0 ? 1 : -1;
    const E = q.map((a, i) => {
      const b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [a[0], a[1], dx, dy, l * l, dy / l * dir, -dx / l * dir];
    });
    const bw = (o.bw === undefined ? 1.6 : o.bw) * Z, t = TX[o.t], bias = o.b || 0;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ox = Math.floor(x0), oy = Math.floor(y0);
    for (let py = oy; py <= y1; py++) {
      const yy = py + 0.5, xs = [];
      for (const e of E) {
        if ((e[1] > yy) !== (e[1] + e[3] > yy)) xs.push(e[0] + e[2] * (yy - e[1]) / e[3]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let px = Math.round(xs[k]); px < Math.round(xs[k + 1]); px++) {
          let v = 0.55 - ((px - x0) / w - 0.5) * 0.2 - ((py - y0) / h - 0.5) * 0.26 + bias;
          if (bw > 0 && typeof m !== "number") {
            let best = 1e9, ne = null;
            for (const e of E) {
              let s = ((px + 0.5 - e[0]) * e[2] + (yy - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const dx = px + 0.5 - e[0] - s * e[2], dy = yy - e[1] - s * e[3], d = dx * dx + dy * dy;
              if (d < best) { best = d; ne = e; }
            }
            const edge = 1 - Math.sqrt(best) / bw;
            if (edge > 0) v -= edge * (ne[5] * 0.5 + ne[6] * 0.65) * 0.4;
          }
          paint(px, py, m, v, px - ox, py - oy, t);
        }
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o = {}) {
    m = H(m);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const a = (r0 + 0.3) * Z, b = (r1 + 0.3) * Z, mr = Math.max(a, b);
    const t = TX[o.t], bias = o.b || 0;
    const ya = Math.floor(Math.min(ay, ay + dy) - mr), yb = Math.max(ay, ay + dy) + mr;
    const xa = Math.floor(Math.min(ax, ax + dx) - mr), xb = Math.max(ax, ax + dx) + mr;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let s = (qx * dx + qy * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ox = qx - s * dx, oy = qy - s * dy, r = a + (b - a) * s, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const v = 0.5 + (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.54 + bias;
        paint(x, y, m, v, s * len, (qx * -dy + qy * dx) / len + mr, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const bez = (a, b, c, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c;
  function tube(x0, y0, x1, y1, x2, y2, r0, r1, m, o) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 9; k++) {
      const nx = bez(x0, x1, x2, k / 9), ny = bez(y0, y1, y2, k / 9);
      seg(ax, ay, nx, ny, r0 + (r1 - r0) * (k - 1) / 9, r0 + (r1 - r0) * k / 9, m, o);
      ax = nx; ay = ny;
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function sparkle(x, y, r, c, core = "#ffffff") {
    post.push([Math.round(X(x)), Math.round(Y(y)), H(c), -Math.max(2, Math.round(r * Z)), H(core)]);
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const CRUST = R("7a3c14 9c5220 bd6d2c d6893c"), CRUMB = R("d99b48 eebb68 f9d68e ffe9b4");
  const METAL = R("4d566e 7d889f b4bfd3 e4ecf8 ffffff"), WOOD = R("6b3a22 8c4f2a ad6b35 cf8d48");

  const board = bake(() => {
    part(() => { ell(34, 58.6, 28.4, 4.4, WOOD, { t: "wood", b: -0.12, k: 0.5 }); });
    part(() => { ell(34, 57.2, 28, 3.6, WOOD, { t: "wood", b: 0.1, k: 0.4 }); });
  });

  function toastAt(x, y) {
    part(() => {
      poly([[x + 2, y + 6], [x, y + 4], [x + 0.6, y + 1.4], [x + 3, y - 0.4], [x + 6, y - 1], [x + 12, y], [x + 15, y + 1.6], [x + 16, y + 3.4], [x + 15, y + 6], [x + 13, y + 7], [x + 9, y + 29], [x - 2, y + 27]], CRUST, { t: "grain", bw: 2.4 });
    });
    poly([[x + 3, y + 6], [x + 1.8, y + 3.6], [x + 3.2, y + 1.8], [x + 6, y + 0.8], [x + 11, y + 1.8], [x + 13.4, y + 3.8], [x + 11, y + 7], [x + 7, y + 27], [x, y + 25.4]], CRUMB, { t: "grain", bw: 1.4 });
    for (const [a, b] of [[6, 6], [9, 10], [4, 14], [7, 18], [3, 21], [8, 4], [5, 24], [7, 13]]) {
      line(x + a - b * 0.04, y + b, x + a + 0.8, y + b + 0.3, CRUMB[3], 2);
      glint(x + a, y + b + 1, CRUMB[12], 1);
    }
    for (let i = 0; i < 4; i++) line(x + 2.4 + i * 0.4, y + 9 + i * 3.6, x + 7 + i * 0.2, y + 6.6 + i * 3.6, CRUMB[2], 1);
  }
  const toasts = [];
  for (let i = 0; i < 4; i++) toasts.push(bake(() => toastAt(11 + i * 11, 22 + (i % 2) * 2)));

  const rack = bake(() => {
    for (let i = 0; i < 4; i++) {
      const x = 9 + i * 15;
      part(() => {
        tube(x, 51, x - 1, 37, x + 3, 37, 0.7, 0.7, METAL, { b: 0.14 });
        tube(x + 3, 37, x + 7, 37, x + 6, 51, 0.7, 0.7, METAL);
      });
      glint(x + 1.4, 39, "#ffffff", 2);
    }
    part(() => { rect(8, 51, 53, 4, METAL, { t: "metal", r: 1.6, bw: 1.8 }); });
    line(10, 51.4, 58, 51.4, METAL[13], 1);
    part(() => { for (const x of [11, 57, 34]) ell(x, x === 34 ? 57 : 56, 2.5, 2.5, METAL, { t: "brush" }); });
    for (const x of [10, 33, 56]) glint(x, 55, "#ffffff", 2);
  });

  function scene(t, ph) {
    let hop = 0;
    if (t < 8) hop = 8 * Math.sin(Math.PI * (0.5 + t / 16));
    else if (t < 11) hop = t === 9 ? 2 : 0;
    else if (t >= 36) hop = 8 * Math.sin(Math.PI * 0.5 * (t - 36) / 12);
    stamp(board);
    for (let i = 0; i < 4; i++) stamp(toasts[i], 0, i === 2 ? -D(hop) : 0);
    stamp(rack);
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48, x = 20 + k * 14, y = 21 - q * 13;
      const len = 7 - q * 4;
      for (let j = 0; j < len; j += 0.45) {
        const sx = x + 2 * Math.sin((y + j) * 0.7 + ph * 2);
        glint(sx, y + j, "#c9c3d6", 2); glint(sx + 0.8, y + j, "#f4f0fa", 2);
      }
    }
    if (t >= 9 && t < 14) { sparkle(27, 22, 2.4, "#ffe48a"); sparkle(48, 20, 1.4, "#ffe48a"); }
    if (t % 24 < 6) sparkle(13, 52, 1.4, "#dff4ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return toast_rack_hi;
},
function(){
const bubble_ward_hi = (() => {
  // 虹色の泡の護り膜　12fps・48コマ
  const SZ = 164, S = 74, DX = 0, DY = 2, N = 48, autoLine = false;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o = {}) {
    m = H(m);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const a = (r0 + 0.3) * Z, b = (r1 + 0.3) * Z, mr = Math.max(a, b);
    const t = TX[o.t], bias = o.b || 0;
    const ya = Math.floor(Math.min(ay, ay + dy) - mr), yb = Math.max(ay, ay + dy) + mr;
    const xa = Math.floor(Math.min(ax, ax + dx) - mr), xb = Math.max(ax, ax + dx) + mr;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let s = (qx * dx + qy * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ox = qx - s * dx, oy = qy - s * dy, r = a + (b - a) * s, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const v = 0.5 + (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.54 + bias;
        paint(x, y, m, v, s * len, (qx * -dy + qy * dx) / len + mr, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const bez = (a, b, c, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c;
  function curve(x0, y0, x1, y1, x2, y2, c, w = 2) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 12; k++) {
      const nx = bez(x0, x1, x2, k / 12), ny = bez(y0, y1, y2, k / 12);
      line(ax, ay, nx, ny, c, w);
      ax = nx; ay = ny;
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function sparkle(x, y, r, c, core = "#ffffff") {
    post.push([Math.round(X(x)), Math.round(Y(y)), H(c), -Math.max(2, Math.round(r * Z)), H(core)]);
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const RAIN = "ff6f91 ff9e5e ffd95e 9be870 52d9c9 5bb0ff 9a85ff e27cf0".split(" ").map(h => H("#" + h));
  const PALE = RAIN.map(c => mix(c, H("#ffffff"), 0.6));
  const OUT = H("#453a78"), DEEP = RAIN.map(c => mix(c, OUT, 0.35));
  const CORE = R("d98a1e f4a828 ffcf3f fff08a"), ORB = R("3a2a5c 6a48a8 b77cff e4ccff");

  // 泡の膜がかかる画素の距離と角度を先に求めておく
  const cx = X(34), cy = Y(34), PI = [], PR = [], PA = [], PS = [], PC = [];
  for (let y = 2; y < SZ - 2; y++) {
    for (let x = 2; x < SZ - 2; x++) {
      const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / Z;
      if (r < 16 || r > 27) continue;
      const a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx);
      PI.push(y * SZ + x); PR.push(r); PA.push(a); PS.push(Math.sin(a * 3)); PC.push(Math.cos(a * 3));
    }
  }

  function scene(t, ph) {
    const hits = [[-2.5, 0], [0.35, 16], [-0.7, 32]];
    const dents = hits.map(([a, start]) => {
      const u = (t - start + 48) % 48;
      let d = 0;
      if (u >= 7 && u < 17) d = 5 * Math.exp(-(u - 7) * 0.22) * Math.cos((u - 7) * 0.8);
      return [a, d, u];
    });
    const breathe = Math.sin(ph * 2) * 0.6, sn = Math.sin(ph), cs = Math.cos(ph);
    for (let k = 0; k < PI.length; k++) {
      const a = PA[k], i = PI[k];
      let rad = 24.5 + breathe;
      for (let j = 0; j < 3; j++) {
        const d = dents[j][1];
        if (!d) continue;
        let da = a - dents[j][0];
        if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
        if (da * da < 0.6) rad -= d * Math.exp(-da * da * 9);
      }
      const e = PR[k] - rad;
      if (e > 1.4 || e < -7) continue;
      const x = i % SZ, y = (i / SZ) | 0;
      if (e <= -4.6 && (x % 3 || y % 3)) continue;
      if (e <= -3 && e > -4.6 && (x & 1 || y & 1)) continue;
      const flow = (a / TAU) * 16 + t / 3 + (PS[k] * cs + PC[k] * sn) * 1.2 + e * 0.22;
      const f = ((flow % 8) + 8) % 8, n = (f | 0), dith = BAYER[((y & 3) << 2) | (x & 3)];
      const c = (n + (f - n > dith ? 1 : 0)) % 8;
      let col = 0;
      if (e > 0.7) col = OUT;
      else if (e > 0.15) col = DEEP[c];
      else if (e > -0.9) col = RAIN[c];
      else if (e > -1.9) col = PALE[c];
      else if (e > -3) { if ((x + y) & 1) col = PALE[(c + 1) % 8]; }
      else if (e > -4.6) { if (Math.sin(a * 2 - ph * 2) > -0.1) col = PALE[(c + 3) % 8]; }
      else if (Math.sin(a * 3 + ph * 2 + e) > 0.55) col = PALE[(c + 5) % 8];
      if (col) put(x, y, col);
    }
    curve(16.6, 31, 17.6, 19, 30, 14.6, "#ffffff", 3);
    curve(18.6, 31, 20.4, 21.6, 29, 17.4, "#e8f8ff", 1);
    curve(18.8, 35, 18.8, 37.4, 20.4, 40.4, "#ffffff", 3);
    curve(50.6, 40, 47, 50, 37.6, 52.6, "#d9f4ff", 2);
    curve(48, 41, 45, 47.6, 39, 50, PALE[5], 1);
    ell(45, 18, 1.4, 1, "#ffffff");

    const pulse = [0, 0, 1, 1, 2, 2, 1, 1][t % 8];
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph / 2, len = 10 + (k % 2 ? 0 : 3) + pulse;
      seg(34 + Math.cos(a) * 9, 34 + Math.sin(a) * 9, 34 + Math.cos(a) * len, 34 + Math.sin(a) * len, 0.5, 0, "#ffc94a");
      line(34 + Math.cos(a) * 9, 34 + Math.sin(a) * 9, 34 + Math.cos(a) * (len - 2), 34 + Math.sin(a) * (len - 2), "#fff08a", 1);
    }
    ell(34, 34, 7.8 + pulse * 0.5, 7.8 + pulse * 0.5, CORE, { k: 0.5, b: -0.1 });
    ell(33.2, 33.2, 5.4, 5.4, CORE, { k: 0.5, b: 0.22 });
    ell(32.2, 32.2, 2.6, 2.6, "#ffffff");
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 - ph, r = 12 + 2 * Math.sin(ph * 4 + k);
      glint(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, "#ffb84a", 2);
    }

    for (const [a, , u] of dents) {
      if (u >= 16) continue;
      const dist = u < 7 ? 31 - u * 0.4 - (u > 4 ? (u - 4) * 0.8 : 0) : 26.5 + (u - 7) * 0.65;
      const x = 34 + Math.cos(a) * dist, y = 34 + Math.sin(a) * dist;
      const tail = u < 7 ? 1 : -1;
      seg(x + Math.cos(a) * 2 * tail, y + Math.sin(a) * 2 * tail, x + Math.cos(a) * 5.6 * tail, y + Math.sin(a) * 5.6 * tail, 0.9, 0, "#8a6ad0");
      part(() => { ell(x, y, 2.4, 2.4, ORB, { b: 0.06 }); }, "#3a2a5c");
      glint(x - 0.8, y - 0.8, "#ffffff", 2);
      if (u >= 7 && u < 11) sparkle(34 + Math.cos(a) * 28, 34 + Math.sin(a) * 28, 2.2, "#ffb6f0");
    }
    if (t % 24 < 8) sparkle(21, 21, t % 24 < 4 ? 3 : 2, "#eaf8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return bubble_ward_hi;
},
function(){
const red_sprite_hi = (() => {
  // 雲上の赤いスプライト放電　12fps・48コマ
  const SZ = 164, S = 70, DX = 0, DY = 2, N = 48, autoLine = true;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o = {}) {
    m = H(m);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const a = (r0 + 0.3) * Z, b = (r1 + 0.3) * Z, mr = Math.max(a, b);
    const t = TX[o.t], bias = o.b || 0;
    const ya = Math.floor(Math.min(ay, ay + dy) - mr), yb = Math.max(ay, ay + dy) + mr;
    const xa = Math.floor(Math.min(ax, ax + dx) - mr), xb = Math.max(ax, ax + dx) + mr;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let s = (qx * dx + qy * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ox = qx - s * dx, oy = qy - s * dy, r = a + (b - a) * s, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const v = 0.5 + (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.54 + bias;
        paint(x, y, m, v, s * len, (qx * -dy + qy * dx) / len + mr, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const bez = (a, b, c, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c;
  function curve(x0, y0, x1, y1, x2, y2, c, w = 2) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 12; k++) {
      const nx = bez(x0, x1, x2, k / 12), ny = bez(y0, y1, y2, k / 12);
      line(ax, ay, nx, ny, c, w);
      ax = nx; ay = ny;
    }
  }
  function tube(x0, y0, x1, y1, x2, y2, r0, r1, m, o) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 9; k++) {
      const nx = bez(x0, x1, x2, k / 9), ny = bez(y0, y1, y2, k / 9);
      seg(ax, ay, nx, ny, r0 + (r1 - r0) * (k - 1) / 9, r0 + (r1 - r0) * k / 9, m, o);
      ax = nx; ay = ny;
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function clip(draw) {
    const was = clipOn;
    clipOn = true;
    draw();
    clipOn = was;
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function sparkle(x, y, r, c, core = "#ffffff") {
    post.push([Math.round(X(x)), Math.round(Y(y)), H(c), -Math.max(2, Math.round(r * Z)), H(core)]);
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const CLOUD = R("1d1b38 2c2a50 403d6c 585586 7a78a8"), LIT = R("39365e 55528a 8c89bc c4c4e8 ffffff");
  const HOT = R("8a1038 c41c46 f03456 ff7080 ffc4c8"), DIM = R("5c0c30 7c1238 a41c44 c83c58 e07080");
  const puffs = [[14, 51, 9, 7], [54, 51, 9, 7], [23, 46, 10, 8], [44, 46, 11, 8], [34, 45, 9, 9]];

  function cloud(C) {
    const puffy = (x, y, rx, ry, seed) => {
      ell(x, y, rx, ry, C, { t: "stone", k: 0.95 });
      for (let i = 0; i < 4; i++) {
        const a = -2.7 + i * 0.75 + (seed % 3) * 0.12;
        ell(x + Math.cos(a) * rx * 0.62, y + Math.sin(a) * ry * 0.62, rx * 0.36, ry * 0.34, C, { b: -0.02, k: 0.7 });
      }
    };
    puffs.forEach(([x, y, rx, ry], i) => part(() => puffy(x, y, rx, ry, i), C[1]));
    part(() => {
      ell(34, 54, 29, 6, C, { t: "stone", k: 0.8 });
      ell(22, 53, 10, 6, C, { t: "stone" });
      ell(46, 54, 12, 6, C, { t: "stone" });
    }, C[2]);
    clip(() => {
      for (let y = 57.4; y < 62; y += 0.5) line(4, y, 64, y, C[y > 59 ? 1 : 3], 1);
    });
    curve(9, 55, 18, 58, 27, 55.6, C[7], 1);
    curve(38, 56.4, 48, 59, 58, 54.6, C[7], 1);
  }
  const darkCloud = bake(() => cloud(CLOUD));
  const litCloud = bake(() => cloud(LIT));

  function scene(t, ph) {
    const on = t < 30;
    const k = t < 4 ? 0.75 + t / 16 : t < 22 ? 1 : (30 - t) / 8;
    const RED = t < 22 ? HOT : DIM;
    if (on) {
      const w = 13 + 5 * k;
      part(() => {
        for (let i = 0; i < 9; i++) {
          const u = (i - 4) / 4, x0 = 34 + u * w * 0.8;
          const len = (26 - Math.abs(u) * 7 + (i % 2) * 4) * (0.45 + 0.55 * k);
          const x1 = 34 + u * (w + 7) + Math.sin(ph * 6 + i) * 1.4;
          const y0 = 18 + Math.abs(u) * 3;
          tube(x0, y0, x0 + u * 2, 30, x1, 20 + len, 1.1, 0.15, RED, { b: i % 2 ? 0.12 : -0.04 });
          curve(x0 - 0.3, y0, x0 + u * 2 - 0.3, 30, x1 - 0.2, 18 + len, RED[10], 1);
          if (i % 2 === 0) {
            curve(x0 + 1.4, y0, x0 + u * 2 + 1.6, 28, x1 + 1.6, 16 + len, RED[8], 1);
            curve(x0 + u * 2, 27, x0 + u * 3, 31, x0 + u * 2 + (u < 0 ? -4 : 4), 34, RED[6], 1);
          } else {
            curve(x0 + u * 1.6, 30, x0 + u * 2 - 1.6, 33, x0 + u * 2 - 2.4, 37, RED[5], 1);
          }
          glint(x1, 21.4 + len, RED[12], 2); glint(x1, 23.6 + len, RED[9], 1);
        }
        ell(34, 16, w, 8 * (0.6 + 0.4 * k), (v, x, y) => {
          const nx = (x - X(34)) / ((w + 0.4) * Z), ny = (y - Y(16)) / ((8 * (0.6 + 0.4 * k) + 0.4) * Z);
          const d = nx * nx + ny * ny;
          const s = 0.92 - d * 0.72 - (ny > 0.35 ? (ny - 0.35) * 0.3 : 0) + (ny < -0.5 && d > 0.55 ? 0.3 : 0) + tex(5, x, y) * 0.35;
          return tone(RED, s, x, y);
        });
        for (let i = -2; i <= 2; i++) {
          tube(34 + i * 4, 11 - (2 - Math.abs(i)) * 1.5, 34 + i * 4.6, 7.5, 34 + i * 5.8, 5 + Math.abs(i) * 2 - (k > 0.9 ? 1 : 0), 0.6, 0.1, RED, { b: 0.06 });
        }
      }, "#4a0a28");
      for (let i = 0; i < 14; i++) {
        const a = i * 0.45 + 3.2;
        if ((i + (t >> 1)) % 3 === 0) glint(34 + Math.cos(a) * (w + 5), 18 + Math.sin(a) * 10, RED[11], 1);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        if ((t + i * 5) % 9 < 4) {
          const x = 20 + i * 6, y = 24 + (i * 7) % 12;
          line(x, y, x + 0.4, y + 2, "#c41c46", 1); glint(x, y + 2.6, "#8a1038", 2);
        }
      }
      sparkle(17, 14, t % 6 < 3 ? 1.4 : 0.6, "#8c89bc"); sparkle(52, 22, t % 8 < 4 ? 1.4 : 0.6, "#8c89bc");
    }
    const bright = (t >= 3 && t < 9) || (t >= 14 && t < 17) || (t >= 40 && t < 42);
    stamp(bright ? litCloud : darkCloud);
    if (bright || t < 3) {
      curve(30, 47, 26.6, 52, 31, 53.6, "#fff4a0", 3);
      curve(30, 47, 26.6, 52, 31, 53.6, "#ffffff", 1);
      line(31, 53.6, 29, 56, "#ffffff", 2); line(29, 56, 30, 57, "#fff4a0", 2); line(30, 57, 28, 59.6, "#fff4a0", 1);
      line(29, 56, 25.6, 56.6, "#fff4a0", 1);
    }
    if (t >= 14 && t < 17) {
      line(47, 52, 44, 56, "#ffffff", 2); line(44, 56, 48, 60, "#fff4a0", 2); line(44, 56, 42, 58, "#fff4a0", 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return red_sprite_hi;
},
function(){
const pet_water_fountain_hi = (() => {
  // ペットの自動給水器　12fps・48コマ
  const SZ = 164, S = 68, DX = -1, DY = -4, N = 48, autoLine = true;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 面取りした角丸の四角
  function rect(x, y, w, h, m, o = {}) {
    m = H(m);
    const x0 = Math.round(X(x - 0.5)), x1 = Math.round(X(x + w - 0.5));
    const y0 = Math.round(Y(y - 0.5)), y1 = Math.round(Y(y + h - 0.5));
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, mx = x0 + hw, my = y0 + hh;
    const rad = Math.min((o.r === undefined ? 0.6 : o.r) * Z, hw, hh), bw = (o.bw || 1.3) * Z;
    const t = TX[o.t], bias = o.b || 0;
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const ax = px + 0.5 - mx, ay = py + 0.5 - my;
        const qx = Math.abs(ax) - (hw - rad), qy = Math.abs(ay) - (hh - rad);
        let d, nx = 0, ny = 0;
        if (qx > 0 && qy > 0) {
          const l = Math.sqrt(qx * qx + qy * qy);
          d = l - rad; nx = (ax < 0 ? -qx : qx) / l; ny = (ay < 0 ? -qy : qy) / l;
        } else if (qx > qy) { d = qx - rad; nx = ax < 0 ? -1 : 1; }
        else { d = qy - rad; ny = ay < 0 ? -1 : 1; }
        if (d > 0.3) continue;
        const e = Math.max(0, 1 + d / bw);
        const v = 0.54 - ax / (hw || 1) * 0.1 - ay / (hh || 1) * 0.13 - e * (nx * 0.5 + ny * 0.65) * 0.4 + bias;
        paint(px, py, m, v, px - x0, py - y0, t);
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o = {}) {
    m = H(m);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const a = (r0 + 0.3) * Z, b = (r1 + 0.3) * Z, mr = Math.max(a, b);
    const t = TX[o.t], bias = o.b || 0;
    const ya = Math.floor(Math.min(ay, ay + dy) - mr), yb = Math.max(ay, ay + dy) + mr;
    const xa = Math.floor(Math.min(ax, ax + dx) - mr), xb = Math.max(ax, ax + dx) + mr;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let s = (qx * dx + qy * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ox = qx - s * dx, oy = qy - s * dy, r = a + (b - a) * s, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const v = 0.5 + (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.54 + bias;
        paint(x, y, m, v, s * len, (qx * -dy + qy * dx) / len + mr, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const bez = (a, b, c, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c;
  function curve(x0, y0, x1, y1, x2, y2, c, w = 2) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 12; k++) {
      const nx = bez(x0, x1, x2, k / 12), ny = bez(y0, y1, y2, k / 12);
      line(ax, ay, nx, ny, c, w);
      ax = nx; ay = ny;
    }
  }
  function tube(x0, y0, x1, y1, x2, y2, r0, r1, m, o) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 9; k++) {
      const nx = bez(x0, x1, x2, k / 9), ny = bez(y0, y1, y2, k / 9);
      seg(ax, ay, nx, ny, r0 + (r1 - r0) * (k - 1) / 9, r0 + (r1 - r0) * k / 9, m, o);
      ax = nx; ay = ny;
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function sparkle(x, y, r, c, core = "#ffffff") {
    post.push([Math.round(X(x)), Math.round(Y(y)), H(c), -Math.max(2, Math.round(r * Z)), H(core)]);
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const BODY = R("7a86a8 a6b4d0 cbd8ec e9f2fc ffffff"), MINT = R("1f6f6c 2e9a90 4ec3b0 8ee0cc c8f6e6");
  const WATER = R("1f76b4 369cd4 63c4ea a5e4f8 e4fbff"), PINK = R("b8456a e56a8c ff94ac ffc4d0");
  const GLOW = R("e05a80 ff7a9a ffb0c4 ffe0e8"), CORE = R("c98a12 ffc634 fff08a");

  const bowl = bake(() => {
    const shade = (v, px, py) => tone(BODY, 0.96 - (px / Z) / 56 - Math.max(0, py / Z - 7) / 34, px, py);
    part(() => {
      ell(34, 50, 28, 11, BODY, { k: 0.8 });
      rect(6, 40, 57, 10, shade, { r: 0, bw: 0.3 });
    });
    curve(7, 48, 34, 60.6, 61, 48, BODY[3], 1);
    curve(7, 47.3, 34, 59.9, 61, 47.3, BODY[13], 1);
    line(10, 45, 10, 52, BODY[13], 2);
    line(12.4, 47, 12.4, 52.6, BODY[12], 1);
    part(() => { ell(34, 40, 28, 11, MINT, { k: 0.7 }); });
    curve(8, 39, 14, 30, 32, 29.6, MINT[12], 2);
    part(() => {
      ell(34, 40, 23, 8, WATER, { k: 0.4, b: -0.02 });
      ell(34, 41, 22, 6, WATER, { k: 0.3, b: -0.2 });
    });
  });

  const paw = glow => bake(() => {
    const P = glow ? GLOW : PINK;
    part(() => {
      ell(34, 56, 4, 3, P, { b: glow ? 0.1 : 0 });
      for (const [x, y] of [[28, 53], [32, 51], [37, 51], [41, 53]]) ell(x, y, 1.6, 1.8, P);
    }, "#8a3a58");
    for (const [x, y] of [[32.4, 54.6], [27.4, 52.2], [31.4, 50.2], [36.4, 50.2], [40.4, 52.2]]) glint(x, y, "#ffffff", 1);
    ell(32.6, 54.8, 1, 0.6, "#ffe0e8");
  });
  const pawA = paw(false), pawB = paw(true);

  const stem = bake(() => {
    part(() => {
      seg(34, 40, 34, 26, 4.5, 3.5, BODY);
      ell(34, 40, 6, 2.5, BODY);
    });
    line(32.4, 27, 31.6, 38, BODY[13], 2);
  });

  function scene(t, ph) {
    stamp(bowl);
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 8) % 24) / 24, rx = 6 + q * 15, ry = 2 + q * 5;
      const n = Math.ceil(rx * Z * 7);
      for (let j = 0; j < n; j++) {
        const a = j / n * TAU;
        if (Math.sin(a * 5 + k) <= -0.4) continue;
        const x = Math.round(X(34 + Math.cos(a) * rx) - 0.5), y = Math.round(Y(40 + Math.sin(a) * ry) - 0.5);
        put(x, y, q < 0.5 ? WATER[12] : WATER[9]);
        if (q < 0.4) put(x, y + 1, WATER[3]);
      }
    }
    for (let k = 0; k < 6; k++) {
      glint(16 + k * 7.4 + Math.sin(ph * 2 + k) * 1.4, 43 + (k % 2) * 2 - (k === 2 || k === 3 ? -2 : 0), WATER[12], 1);
    }
    stamp(stem);
    const jets = [[-1, 18, 13], [1, 18, 13], [-1, 10, 16], [1, 10, 16]];
    jets.forEach(([s, w, h], i) => {
      const end = i < 2 ? 37 : 42;
      part(() => {
        tube(34, 22, 34 + s * w * 0.55, 24 - h, 34 + s * w, end, 0.9, 0.35, WATER, { b: 0.08 });
        curve(34, 21.6, 34 + s * w * 0.55, 23.4 - h, 34 + s * w - s * 0.4, end - 2, WATER[12], 1);
      }, WATER[2]);
      for (let k = 0; k < 3; k++) {
        const q = ((t + k * 4 + i) % 12) / 12;
        const x = bez(34, 34 + s * w * 0.55, 34 + s * w, q), y = bez(22, 24 - h, end, q);
        glint(x, y, WATER[13], 2); glint(x, y + 1, "#ffffff", 2);
      }
      const q = ((t + i * 3) % 12) / 12;
      glint(34 + s * (w + 1 + q * 2.4), end - Math.sin(q * Math.PI) * 3, WATER[11], 2);
    });
    const open = Math.sin(ph * 4) > 0 ? 1 : 0;
    part(() => {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.5;
        part(() => { ell(34 + Math.cos(a) * (5 + open), 23 + Math.sin(a) * 3, 3.6, 2.6, PINK); }, PINK[3]);
        line(34 + Math.cos(a) * 3.4, 23 + Math.sin(a) * 2, 34 + Math.cos(a) * (6.4 + open), 23 + Math.sin(a) * 3.8, PINK[11], 1);
      }
    });
    part(() => { ell(34, 23, 3, 2, CORE, { t: "stone" }); });
    for (let k = 0; k < 3; k++) {
      const y = 18 - ((t + k * 4) % 12) * 0.5;
      glint(34 + (k - 1) * 1.2, y, WATER[8], 2); glint(34 + (k - 1) * 1.2, y - 1, WATER[12], 2);
    }
    const glow = Math.floor(t / 6) % 4;
    stamp(glow === 1 || glow === 2 ? pawB : pawA);
    if (glow === 2) { sparkle(23, 55, 1.4, "#ff94ac"); sparkle(46, 52, 2.2, "#ff94ac"); }
    if (t % 16 < 8) sparkle(12, 38, t % 16 < 4 ? 2.2 : 1.2, "#d8fff4");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return pet_water_fountain_hi;
},
function(){
const locked_diary_hi = (() => {
  // 鍵付きの秘密日記帳　12fps・48コマ
  const SZ = 164, S = 76, DX = 1, DY = 4, N = 48, autoLine = true;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 面取りした角丸の四角
  function rect(x, y, w, h, m, o = {}) {
    m = H(m);
    const x0 = Math.round(X(x - 0.5)), x1 = Math.round(X(x + w - 0.5));
    const y0 = Math.round(Y(y - 0.5)), y1 = Math.round(Y(y + h - 0.5));
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, mx = x0 + hw, my = y0 + hh;
    const rad = Math.min((o.r === undefined ? 0.6 : o.r) * Z, hw, hh), bw = (o.bw || 1.3) * Z;
    const t = TX[o.t], bias = o.b || 0;
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const ax = px + 0.5 - mx, ay = py + 0.5 - my;
        const qx = Math.abs(ax) - (hw - rad), qy = Math.abs(ay) - (hh - rad);
        let d, nx = 0, ny = 0;
        if (qx > 0 && qy > 0) {
          const l = Math.sqrt(qx * qx + qy * qy);
          d = l - rad; nx = (ax < 0 ? -qx : qx) / l; ny = (ay < 0 ? -qy : qy) / l;
        } else if (qx > qy) { d = qx - rad; nx = ax < 0 ? -1 : 1; }
        else { d = qy - rad; ny = ay < 0 ? -1 : 1; }
        if (d > 0.3) continue;
        const e = Math.max(0, 1 + d / bw);
        const v = 0.54 - ax / (hw || 1) * 0.1 - ay / (hh || 1) * 0.13 - e * (nx * 0.5 + ny * 0.65) * 0.4 + bias;
        paint(px, py, m, v, px - x0, py - y0, t);
      }
    }
  }
  // 面取りした多角形
  function poly(p, m, o = {}) {
    m = H(m);
    const sx = Math.round(X(p[0][0])) - X(p[0][0]), sy = Math.round(Y(p[0][1])) - Y(p[0][1]);
    const q = p.map(v => [X(v[0]) + sx, Y(v[1]) + sy]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      area += a[0] * b[1] - b[0] * a[1];
      x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
    }
    const dir = area > 0 ? 1 : -1;
    const E = q.map((a, i) => {
      const b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [a[0], a[1], dx, dy, l * l, dy / l * dir, -dx / l * dir];
    });
    const bw = (o.bw === undefined ? 1.6 : o.bw) * Z, t = TX[o.t], bias = o.b || 0;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ox = Math.floor(x0), oy = Math.floor(y0);
    for (let py = oy; py <= y1; py++) {
      const yy = py + 0.5, xs = [];
      for (const e of E) {
        if ((e[1] > yy) !== (e[1] + e[3] > yy)) xs.push(e[0] + e[2] * (yy - e[1]) / e[3]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let px = Math.round(xs[k]); px < Math.round(xs[k + 1]); px++) {
          let v = 0.55 - ((px - x0) / w - 0.5) * 0.2 - ((py - y0) / h - 0.5) * 0.26 + bias;
          if (bw > 0 && typeof m !== "number") {
            let best = 1e9, ne = null;
            for (const e of E) {
              let s = ((px + 0.5 - e[0]) * e[2] + (yy - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const dx = px + 0.5 - e[0] - s * e[2], dy = yy - e[1] - s * e[3], d = dx * dx + dy * dy;
              if (d < best) { best = d; ne = e; }
            }
            const edge = 1 - Math.sqrt(best) / bw;
            if (edge > 0) v -= edge * (ne[5] * 0.5 + ne[6] * 0.65) * 0.4;
          }
          paint(px, py, m, v, px - ox, py - oy, t);
        }
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o = {}) {
    m = H(m);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const a = (r0 + 0.3) * Z, b = (r1 + 0.3) * Z, mr = Math.max(a, b);
    const t = TX[o.t], bias = o.b || 0;
    const ya = Math.floor(Math.min(ay, ay + dy) - mr), yb = Math.max(ay, ay + dy) + mr;
    const xa = Math.floor(Math.min(ax, ax + dx) - mr), xb = Math.max(ax, ax + dx) + mr;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let s = (qx * dx + qy * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ox = qx - s * dx, oy = qy - s * dy, r = a + (b - a) * s, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const v = 0.5 + (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.54 + bias;
        paint(x, y, m, v, s * len, (qx * -dy + qy * dx) / len + mr, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const bez = (a, b, c, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c;
  function curve(x0, y0, x1, y1, x2, y2, c, w = 2) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 12; k++) {
      const nx = bez(x0, x1, x2, k / 12), ny = bez(y0, y1, y2, k / 12);
      line(ax, ay, nx, ny, c, w);
      ax = nx; ay = ny;
    }
  }
  function tube(x0, y0, x1, y1, x2, y2, r0, r1, m, o) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 9; k++) {
      const nx = bez(x0, x1, x2, k / 9), ny = bez(y0, y1, y2, k / 9);
      seg(ax, ay, nx, ny, r0 + (r1 - r0) * (k - 1) / 9, r0 + (r1 - r0) * k / 9, m, o);
      ax = nx; ay = ny;
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function sparkle(x, y, r, c, core = "#ffffff") {
    post.push([Math.round(X(x)), Math.round(Y(y)), H(c), -Math.max(2, Math.round(r * Z)), H(core)]);
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const PINK = R("9c2c60 c94482 ee64a0 ff8cbc ffb8d6"), GOLD = R("8a5412 c0851c eeb42c ffdc5c fff6ae");
  const PAGE = R("c9b896 e8dcc0 f8f0da fffcf0"), DARKP = R("5e1a44 7a2456 9c3470");
  const LINE = H("#251728");

  const closed = bake(() => {
    part(() => { poly([[13, 12], [50, 9], [54, 13], [54, 55], [18, 59], [13, 54]], PINK, { t: "grain", b: -0.2 }); });
    poly([[17, 54], [50, 51], [53, 54], [53, 56], [19, 58]], PAGE, { t: "brush", bw: 0.6, b: 0.1 });
    for (let i = 0; i < 4; i++) line(20, 54.6 + i * 1.1, 52, 52.6 + i * 1.1, PAGE[i % 2 ? 3 : 5], 1);
    part(() => { poly([[13, 11], [49, 8], [49, 51], [13, 55]], PINK, { t: "grain", bw: 2.6 }); });
    rect(16.6, 12, 2, 40.6, PINK[3], { r: 0 }); rect(18.6, 12, 1, 40.6, PINK[11], { r: 0 });
    for (const y of [17, 31, 45]) line(13.6, y, 16.4, y - 0.2, PINK[12], 1);
    for (let y = 14; y < 50; y += 2.6) glint(47, y, PINK[11], 1);
    for (let x = 22; x < 46; x += 2.6) { glint(x, 14.6 - (x - 22) * 0.083, PINK[11], 1); glint(x, 50 - (x - 22) * 0.11, PINK[11], 1); }
    for (const [x, y, sx, sy] of [[21, 12, 1, 1], [47, 10, -1, 1], [21, 51, 1, -1], [47, 49, -1, -1]]) {
      part(() => { poly([[x, y], [x + sx * 7.6, y], [x, y + sy * 7.6]], GOLD, { t: "metal", bw: 1.2 }); });
      ell(x + sx * 2.2, y + sy * 2.2, 0.8, 0.8, GOLD[12]);
    }
    part(() => {
      ell(30, 24, 3.6, 3.4, PINK, { b: 0.24 }); ell(36, 24, 3.6, 3.4, PINK, { b: 0.24 });
      poly([[26.6, 25.4], [39.4, 25.4], [33, 33.2]], PINK, { b: 0.24, bw: 1 });
    }, PINK[3]);
    ell(29.4, 22.6, 1.3, 1, "#ffffff"); glint(28.6, 24.6, "#ffffff", 2);
    part(() => { poly([[38, 33], [55, 32], [57, 34], [57, 41], [38, 42]], DARKP, { t: "grain" }); });
    for (let x = 40; x < 55; x += 2.4) glint(x, 33.8, DARKP[11], 1);
  });

  function book(by) {
    stamp(closed, 0, D(by));
    part(() => {
      tube(38, 35 + by, 38, 28 + by, 43, 29 + by, 1, 1, GOLD, { b: 0.12 });
      tube(43, 29 + by, 47, 29 + by, 46, 36 + by, 1, 1, GOLD);
    });
    part(() => { rect(36, 35 + by, 13, 11, GOLD, { t: "metal", r: 2, bw: 2 }); });
    rect(37.6, 36.6 + by, 9.8, 7.8, GOLD[8], { t: "metal", r: 1.2, bw: 0.7 });
    for (const [x, y] of [[38.4, 37.4], [46, 37.4], [38.4, 43.2], [46, 43.2]]) glint(x, y + by, GOLD[13], 1);
    ell(42, 39.4 + by, 1.6, 1.6, LINE); rect(41.6, 40 + by, 1.2, 4, LINE, { r: 0 });
    line(37, 36 + by, 40, 36 + by, "#ffffff", 1);
  }
  function key(x, y, turn) {
    const w = Math.max(1.2, Math.abs(Math.cos(turn)) * 4.5);
    part(() => {
      seg(x, y, x + 11, y, 1.2, 1.2, GOLD);
      rect(x + 1.6, y + 1, 2.2, 3.2, GOLD, { r: 0.2 });
      rect(x + 5, y + 1, 2, 2.4, GOLD, { r: 0.2, b: -0.1 });
      ell(x + 14, y, 3.5, w, GOLD);
    });
    if (w > 2.5) { ell(x + 14, y, 1.2, w - 2.3, GOLD[2]); }
    line(x + 0.4, y - 0.6, x + 10, y - 0.6, GOLD[13], 1);
    glint(x + 12.6, y - w + 1.2, "#ffffff", 2);
  }

  let openBook = null;
  const drawOpen = () => bake(() => {
    part(() => { poly([[4, 19], [31, 22], [34, 26], [37, 22], [63, 19], [63, 55], [38, 58], [34, 61], [30, 58], [4, 55]], PINK, { t: "grain", bw: 2.4 }); });
    for (let x = 7; x < 29; x += 2.6) { glint(x, 56.4 + (x - 7) * 0.12, PINK[11], 1); glint(67 - x, 56.4 + (x - 7) * 0.12, PINK[11], 1); }
    part(() => { poly([[7, 16], [22, 16], [33, 23], [33, 56], [22, 51], [7, 51]], PAGE, { t: "grain", b: 0.12 }); });
    part(() => { poly([[61, 16], [46, 16], [35, 23], [35, 56], [46, 51], [61, 51]], PAGE, { t: "grain", b: -0.02 }); });
    for (let i = 0; i < 2; i++) {
      line(7.6, 51.8 + i, 22, 51.8 + i, PAGE[4 - i], 1); line(46, 51.8 + i, 60.4, 51.8 + i, PAGE[4 - i], 1);
    }
    for (let y = 24; y < 48; y += 5) {
      curve(10, y, 20, y - 1, 30, y + 4.4, "#b8a8c8", 1);
      if (y > 30) curve(38, y + 4.4, 48, y - 1, 58, y, "#b8a8c8", 1);
    }
    part(() => {
      ell(46, 25, 2.5, 2.2, PINK); ell(50, 25, 2.5, 2.2, PINK);
      poly([[43.4, 26], [52.6, 26], [48, 31]], PINK, { bw: 0.8 });
    });
    glint(44.6, 23.8, "#ffffff", 2);
    part(() => {
      seg(34, 24, 34, 57, 1, 1, PINK);
      poly([[32, 55], [36, 55], [37.4, 63], [34, 60], [30.6, 63]], PINK, { t: "cloth" });
    });
  });

  function scene(t, ph) {
    const open = t >= 20 && t < 40;
    const by = Math.round(Math.sin(ph * 2) * 1);
    if (!open) {
      book(by);
      if (t < 8) key(52 - t * 0.6 > 46 ? 52 - t : 46, 40 + by, 0);
      else if (t < 20) key(43, 40 + by, (t - 8) / 12 * Math.PI);
      else key(46, 40 + by, 0);
      if (t >= 17 && t < 20) sparkle(42, 34 + by, 3, GOLD[10]);
    } else {
      const u = t - 20;
      stamp(openBook || (openBook = drawOpen()));
      for (let k = 0; k < 7; k++) {
        const q = ((u + k * 3) % 20) / 20, a = -Math.PI * (0.12 + k * 0.125);
        const x = 34 + Math.cos(a) * (8 + q * 22), y = 30 + Math.sin(a) * (6 + q * 20);
        if (q < 0.85) sparkle(x, y, q < 0.5 ? 2.2 : 1.2, k % 2 ? "#ffd83c" : "#ff6cb0", "#fff6c0");
      }
      const sy = 12 - Math.min(3, u * 0.4);
      const star = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.6 : 6;
        star.push([34 + Math.cos(a) * r, sy + Math.sin(a) * r]);
      }
      part(() => { poly(star, GOLD, { t: "metal", bw: 1.4, b: 0.08 }); });
      glint(32.6, sy - 1, "#ffffff", 2);
    }
    if (t < 16 && t % 8 < 4) sparkle(56, 14, 2.2, "#ff8cbc");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return locked_diary_hi;
},
function(){
const street_piano_hi = (() => {
  // 自由に弾ける街角ピアノ　12fps・48コマ
  const SZ = 164, S = 76, DX = 4, DY = 6, N = 48, autoLine = true;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 面取りした角丸の四角
  function rect(x, y, w, h, m, o = {}) {
    m = H(m);
    const x0 = Math.round(X(x - 0.5)), x1 = Math.round(X(x + w - 0.5));
    const y0 = Math.round(Y(y - 0.5)), y1 = Math.round(Y(y + h - 0.5));
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, mx = x0 + hw, my = y0 + hh;
    const rad = Math.min((o.r === undefined ? 0.6 : o.r) * Z, hw, hh), bw = (o.bw || 1.3) * Z;
    const t = TX[o.t], bias = o.b || 0;
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const ax = px + 0.5 - mx, ay = py + 0.5 - my;
        const qx = Math.abs(ax) - (hw - rad), qy = Math.abs(ay) - (hh - rad);
        let d, nx = 0, ny = 0;
        if (qx > 0 && qy > 0) {
          const l = Math.sqrt(qx * qx + qy * qy);
          d = l - rad; nx = (ax < 0 ? -qx : qx) / l; ny = (ay < 0 ? -qy : qy) / l;
        } else if (qx > qy) { d = qx - rad; nx = ax < 0 ? -1 : 1; }
        else { d = qy - rad; ny = ay < 0 ? -1 : 1; }
        if (d > 0.3) continue;
        const e = Math.max(0, 1 + d / bw);
        const v = 0.54 - ax / (hw || 1) * 0.1 - ay / (hh || 1) * 0.13 - e * (nx * 0.5 + ny * 0.65) * 0.4 + bias;
        paint(px, py, m, v, px - x0, py - y0, t);
      }
    }
  }
  // 面取りした多角形
  function poly(p, m, o = {}) {
    m = H(m);
    const sx = Math.round(X(p[0][0])) - X(p[0][0]), sy = Math.round(Y(p[0][1])) - Y(p[0][1]);
    const q = p.map(v => [X(v[0]) + sx, Y(v[1]) + sy]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      area += a[0] * b[1] - b[0] * a[1];
      x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
    }
    const dir = area > 0 ? 1 : -1;
    const E = q.map((a, i) => {
      const b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [a[0], a[1], dx, dy, l * l, dy / l * dir, -dx / l * dir];
    });
    const bw = (o.bw === undefined ? 1.6 : o.bw) * Z, t = TX[o.t], bias = o.b || 0;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ox = Math.floor(x0), oy = Math.floor(y0);
    for (let py = oy; py <= y1; py++) {
      const yy = py + 0.5, xs = [];
      for (const e of E) {
        if ((e[1] > yy) !== (e[1] + e[3] > yy)) xs.push(e[0] + e[2] * (yy - e[1]) / e[3]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let px = Math.round(xs[k]); px < Math.round(xs[k + 1]); px++) {
          let v = 0.55 - ((px - x0) / w - 0.5) * 0.2 - ((py - y0) / h - 0.5) * 0.26 + bias;
          if (bw > 0 && typeof m !== "number") {
            let best = 1e9, ne = null;
            for (const e of E) {
              let s = ((px + 0.5 - e[0]) * e[2] + (yy - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const dx = px + 0.5 - e[0] - s * e[2], dy = yy - e[1] - s * e[3], d = dx * dx + dy * dy;
              if (d < best) { best = d; ne = e; }
            }
            const edge = 1 - Math.sqrt(best) / bw;
            if (edge > 0) v -= edge * (ne[5] * 0.5 + ne[6] * 0.65) * 0.4;
          }
          paint(px, py, m, v, px - ox, py - oy, t);
        }
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o = {}) {
    m = H(m);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const a = (r0 + 0.3) * Z, b = (r1 + 0.3) * Z, mr = Math.max(a, b);
    const t = TX[o.t], bias = o.b || 0;
    const ya = Math.floor(Math.min(ay, ay + dy) - mr), yb = Math.max(ay, ay + dy) + mr;
    const xa = Math.floor(Math.min(ax, ax + dx) - mr), xb = Math.max(ax, ax + dx) + mr;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let s = (qx * dx + qy * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ox = qx - s * dx, oy = qy - s * dy, r = a + (b - a) * s, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const v = 0.5 + (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.54 + bias;
        paint(x, y, m, v, s * len, (qx * -dy + qy * dx) / len + mr, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const bez = (a, b, c, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c;
  function curve(x0, y0, x1, y1, x2, y2, c, w = 2) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 12; k++) {
      const nx = bez(x0, x1, x2, k / 12), ny = bez(y0, y1, y2, k / 12);
      line(ax, ay, nx, ny, c, w);
      ax = nx; ay = ny;
    }
  }
  function tube(x0, y0, x1, y1, x2, y2, r0, r1, m, o) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 9; k++) {
      const nx = bez(x0, x1, x2, k / 9), ny = bez(y0, y1, y2, k / 9);
      seg(ax, ay, nx, ny, r0 + (r1 - r0) * (k - 1) / 9, r0 + (r1 - r0) * k / 9, m, o);
      ax = nx; ay = ny;
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function sparkle(x, y, r, c, core = "#ffffff") {
    post.push([Math.round(X(x)), Math.round(Y(y)), H(c), -Math.max(2, Math.round(r * Z)), H(core)]);
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const BODY = R("14605f 1f8884 30b0a4 58d0bc 96ead4"), WOOD = R("5e3320 84492a a96534 c88447");
  const KEYS = R("b9bfd2 dfe4f0 ffffff"), LINE = H("#251728"), GAP = H("#5a5470");
  const FL = [R("c42c4e f0526c ff8a98"), R("c97a0c ffb428 ffe070"), R("7a3cb8 a462e0 cc9cff"), R("e8e4f4 ffffff ffffff")];
  const NOTE = [R("a81c3c f0526c ff98a8"), R("b06a08 ffb428 ffe070"), R("5c28a0 a462e0 cc9cff"), R("14609c 2a9ce0 80d0ff")];

  function flower(x, y, c) {
    part(() => {
      for (const [a, b] of [[0, -2.4], [2.4, -0.5], [1.5, 2], [-1.5, 2], [-2.4, -0.5]]) ell(x + a, y + b, 1.6, 1.6, c);
    }, BODY[2]);
    ell(x, y, 1.1, 1.1, FL[1], { b: 0.2 });
    glint(x - 0.4, y - 0.4, "#ffffff", 1);
  }

  const piano = bake(() => {
    part(() => {
      poly([[6, 56], [61, 56], [63, 61], [4, 61]], WOOD, { t: "wood", b: 0.08 });
      rect(4, 61, 60, 3, WOOD, { t: "wood", b: -0.2 });
    });
    part(() => { rect(11, 16, 46, 41, BODY, { t: "grain", bw: 2 }); });
    part(() => { rect(8, 13, 52, 5, BODY, { t: "grain", r: 1 }); });
    line(9, 13.2, 59, 13.2, BODY[12], 1);
    part(() => { rect(15, 20, 38, 14, BODY, { r: 1, b: -0.1 }); });
    rect(16, 21, 36, 12, BODY, { t: "woodv", r: 0.6, bw: 1, b: 0.12 });
    flower(22, 26, FL[0]); flower(34, 28, FL[1]); flower(46, 25, FL[2]);
    for (const [x, y] of [[28, 23], [40, 31], [18, 31], [50, 31], [41, 22]]) ell(x + 0.5, y + 0.5, 0.8, 0.8, "#ffffff");
    curve(24, 29, 27, 32, 30, 31, "#2a8c4a", 2); curve(38, 25, 40, 29, 42, 27, "#2a8c4a", 2);
    ell(27, 31.6, 1.3, 0.6, "#4ab868"); ell(41, 28.6, 1.3, 0.6, "#4ab868");
    part(() => { rect(6, 36, 56, 11, WOOD, { t: "wood", r: 1 }); });
    line(7, 36.4, 60, 36.4, WOOD[12], 1);
    part(() => {
      rect(9, 46, 4, 11, WOOD, { t: "woodv", r: 1.4, bw: 2 });
      rect(55, 46, 4, 11, WOOD, { t: "woodv", r: 1.4, bw: 2 });
    });
    for (const x of [11, 57]) { ell(x, 47.6, 1.2, 1.2, WOOD[11]); ell(x, 55.6, 1.2, 1.2, WOOD[2]); }
    flower(21, 51, FL[1]); flower(47, 51, FL[0]); flower(34, 50, FL[3]);
    for (const [x, y, c] of [[27, 49, 2], [40, 53, 2], [16, 54, 0], [52, 49, 1], [28, 54, 1]]) {
      ell(x, y, 1.2, 1.2, FL[c], { b: 0.2 });
    }
    for (const x of [31, 36]) {
      rect(x, 54, 2, 2.4, R("a86a0c e8a818 ffe058"), { r: 0.8 });
      glint(x + 0.4, 54.2, "#ffffff", 1);
    }
  });

  function scene(t, ph) {
    stamp(piano);
    const pressed = [Math.floor(t / 3) * 5 % 13, (Math.floor(t / 4) * 3 + 7) % 13];
    rect(7.6, 38.6, 52.4, 7.6, GAP, { r: 0 });
    for (let i = 0; i < 13; i++) {
      const x = 8 + i * 4, d = pressed.includes(i) ? 1 : 0;
      rect(x, 39 + d, 3.6, 6.4, d ? H("#ffe890") : KEYS[10], { r: 0 });
      line(x, 39.4 + d, x, 44 + d, d ? "#fff8d0" : "#ffffff", 1);
      rect(x, 44.8 + d * 0.4, 3.6, 1.4 - d * 0.4, d ? H("#e0a830") : KEYS[2], { r: 0 });
    }
    for (const i of [0, 1, 3, 4, 5, 7, 8, 10, 11]) {
      rect(10 + i * 4, 38.6, 3, 4.4, LINE, { r: 0.3 });
      line(10.4 + i * 4, 39, 10.4 + i * 4, 41.6, "#5a5470", 1);
    }
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48, c = NOTE[k];
      const x = [14, 27, 43, 53][k] + 2 * Math.sin(q * 9 + k), y = 15 - q * 9;
      part(() => {
        ell(x, y, 2, 1.5, c);
        rect(x + 1, y - 7, 1.4, 7.4, c, { r: 0.2 });
        if (k % 2) {
          tube(x + 2, y - 7, x + 5, y - 5.6, x + 4.4, y - 3, 0.8, 0.3, c);
        } else {
          poly([[x + 1, y - 7.4], [x + 6.4, y - 8], [x + 6.4, y - 6], [x + 1, y - 5.4]], c, { bw: 0.6 });
          rect(x + 5, y - 6.6, 1.4, 5.8, c, { r: 0.2 });
          ell(x + 4, y - 1, 2, 1.5, c);
        }
      });
      glint(x - 0.6, y - 0.6, "#ffffff", 2);
    }
    if (t % 24 < 6) sparkle(56, 19, 1.6, "#d8fff4");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return street_piano_hi;
},
function(){
const chupacabra_hi = (() => {
  // 赤目のチュパカブラ　12fps・48コマ
  const SZ = 164, S = 76, DX = 3, DY = 6, N = 48, autoLine = true;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const Z = SZ / S, TAU = Math.PI * 2;
  const X = x => (x + DX + 0.5) * Z, Y = y => (y + DY + 0.5) * Z;
  const D = n => Math.round(n * Z);
  let g = new Uint32Array(SZ * SZ);
  let bx0 = SZ, by0 = SZ, bx1 = 0, by1 = 0, depth = 0, clipOn = false, baking = false;
  const pool = [], post = [], cache = {};

  function H(h) {
    if (typeof h !== "string") return h;
    let c = cache[h];
    if (!c) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((bb + 0.5) << 16) | ((gg + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗部と明部を足した14段階の色階段
  function R(s) {
    const src = s.split(" ").map(h => H("#" + h));
    const all = [mix(src[0], H("#1c0a34"), 0.3), ...src, mix(src[src.length - 1], H("#fffdf0"), 0.45)];
    const out = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (all.length - 1), k = Math.min(all.length - 2, f | 0);
      out[i] = mix(all[k], all[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16 * 0.7 + 0.15);
  function tone(r, v, x, y) {
    const k = (v * 13 + BAYER[((y & 3) << 2) | (x & 3)]) | 0;
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // 128画素周期のノイズ表（質感用）
  const WH = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    WH[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let o = 8, a = 0.6; o >= 2; o >>= 1, a *= 0.55) {
    const m = 128 / o, L = new Float32Array(m * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) L[j * m + i] = (WH[((j * 31 + o) & 127) * 128 + i] - 0.5) * a;
    for (let y = 0; y < 128; y++) {
      const fy = y / o - ((y / o) | 0), r0 = ((y / o) | 0) * m, r1 = (((y / o) | 0) + 1) % m * m;
      for (let x = 0; x < 128; x++) {
        const xi = (x / o) | 0, xj = (xi + 1) % m, fx = x / o - xi;
        const top = L[r0 + xi] + (L[r0 + xj] - L[r0 + xi]) * fx, bot = L[r1 + xi] + (L[r1 + xj] - L[r1 + xi]) * fx;
        NT[y * 128 + x] += top + (bot - top) * fy;
      }
    }
  }
  const TX = { fur: 1, wood: 2, woodv: 3, cloth: 4, stone: 5, metal: 6, soft: 7, brush: 8, grain: 9 };
  function tex(t, u, w) {
    u |= 0; w |= 0;
    const i = ((w & 127) << 7) | (u & 127), n = NT[i];
    if (t === 1) {
      const uu = (u + n * 8) | 0;
      return (WH[((((w + uu * 5) >> 2) & 127) << 7) | (uu & 127)] - 0.5) * 0.2 + n * 0.1;
    }
    if (t === 2 || t === 3) {
      const a = t === 2 ? u : w, b = t === 2 ? w : u;
      const s = b * 0.21 + NT[(((b * 2) & 127) << 7) | ((a >> 2) & 127)] * 3.2;
      const f = s - Math.floor(s);
      return (f < 0.17 ? -0.13 : f > 0.82 ? 0.06 : 0) + n * 0.12;
    }
    if (t === 4) return (((u + w) & 3) === 0 ? -0.07 : ((u - w) & 3) === 0 ? 0.05 : 0) + n * 0.08;
    if (t === 5) return n * 0.3 + (WH[i] > 0.94 ? -0.17 : WH[i] < 0.05 ? 0.14 : 0);
    if (t === 6) {
      const s = (((u - w) % 30) + 30) % 30;
      return (s < 3 ? 0.2 : s < 5 ? 0.08 : s > 17 && s < 22 ? -0.11 : 0) + n * 0.04;
    }
    if (t === 7) return n * 0.08;
    if (t === 8) return (WH[((w & 127) << 7) | ((u >> 3) & 127)] - 0.5) * 0.14;
    return (WH[i] - 0.5) * 0.12 + n * 0.2;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > SZ - 3 || y > SZ - 3) return;
    const i = y * SZ + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function paint(x, y, m, v, u, w, t) {
    if (typeof m === "number") { put(x, y, m); return; }
    if (t) v += tex(t, u, w);
    const c = typeof m === "function" ? m(v, x, y, u, w) : tone(m, v, x, y);
    if (c) put(x, y, c);
  }
  // 丸み（法線）で陰影をつける楕円
  function ell(cx, cy, rx, ry, m, o = {}) {
    m = H(m);
    const px = Math.round(X(cx)), py = Math.round(Y(cy)), a = (rx + 0.4) * Z, b = (ry + 0.4) * Z;
    const t = TX[o.t], bias = o.b || 0, k = o.k === undefined ? 1 : o.k;
    for (let y = Math.floor(py - b); y <= py + b; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = Math.floor(px - a); x <= px + a; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        let v = 0.5 + (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.56 * k + bias;
        if (d > 0.7 && nx + ny > 0.6) v += 0.09;
        paint(x, y, m, v, x - px, y - py, t);
      }
    }
  }
  // 面取りした多角形
  function poly(p, m, o = {}) {
    m = H(m);
    const sx = Math.round(X(p[0][0])) - X(p[0][0]), sy = Math.round(Y(p[0][1])) - Y(p[0][1]);
    const q = p.map(v => [X(v[0]) + sx, Y(v[1]) + sy]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      area += a[0] * b[1] - b[0] * a[1];
      x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
    }
    const dir = area > 0 ? 1 : -1;
    const E = q.map((a, i) => {
      const b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [a[0], a[1], dx, dy, l * l, dy / l * dir, -dx / l * dir];
    });
    const bw = (o.bw === undefined ? 1.6 : o.bw) * Z, t = TX[o.t], bias = o.b || 0;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ox = Math.floor(x0), oy = Math.floor(y0);
    for (let py = oy; py <= y1; py++) {
      const yy = py + 0.5, xs = [];
      for (const e of E) {
        if ((e[1] > yy) !== (e[1] + e[3] > yy)) xs.push(e[0] + e[2] * (yy - e[1]) / e[3]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let px = Math.round(xs[k]); px < Math.round(xs[k + 1]); px++) {
          let v = 0.55 - ((px - x0) / w - 0.5) * 0.2 - ((py - y0) / h - 0.5) * 0.26 + bias;
          if (bw > 0 && typeof m !== "number") {
            let best = 1e9, ne = null;
            for (const e of E) {
              let s = ((px + 0.5 - e[0]) * e[2] + (yy - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const dx = px + 0.5 - e[0] - s * e[2], dy = yy - e[1] - s * e[3], d = dx * dx + dy * dy;
              if (d < best) { best = d; ne = e; }
            }
            const edge = 1 - Math.sqrt(best) / bw;
            if (edge > 0) v -= edge * (ne[5] * 0.5 + ne[6] * 0.65) * 0.4;
          }
          paint(px, py, m, v, px - ox, py - oy, t);
        }
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o = {}) {
    m = H(m);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const a = (r0 + 0.3) * Z, b = (r1 + 0.3) * Z, mr = Math.max(a, b);
    const t = TX[o.t], bias = o.b || 0;
    const ya = Math.floor(Math.min(ay, ay + dy) - mr), yb = Math.max(ay, ay + dy) + mr;
    const xa = Math.floor(Math.min(ax, ax + dx) - mr), xb = Math.max(ax, ax + dx) + mr;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let s = (qx * dx + qy * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ox = qx - s * dx, oy = qy - s * dy, r = a + (b - a) * s, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const v = 0.5 + (-0.45 * ox / r - 0.55 * oy / r + 0.7 * Math.sqrt(1 - d) - 0.45) * 0.54 + bias;
        paint(x, y, m, v, s * len, (qx * -dy + qy * dx) / len + mr, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    c = H(c);
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n - w / 2), y = Math.round(ay + dy * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const bez = (a, b, c, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c;
  function curve(x0, y0, x1, y1, x2, y2, c, w = 2) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 12; k++) {
      const nx = bez(x0, x1, x2, k / 12), ny = bez(y0, y1, y2, k / 12);
      line(ax, ay, nx, ny, c, w);
      ax = nx; ay = ny;
    }
  }
  function ink(c, k) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.9) << 8) | (22 + (c & 255) * k)) >>> 0;
  }
  // 重ねる部品の境目に細い輪郭線を入れる
  function part(draw, edge) {
    const base = g, sb = [bx0, by0, bx1, by1], was = clipOn;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; depth--;
    const ec = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * SZ + x;
        if (top[i]) base[i] = top[i];
        else if (base[i]) {
          const n = top[i - 1] || top[i + 1] || top[i - SZ] || top[i + SZ];
          if (n) base[i] = ec || ink(n, 0.32);
        }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    bx0 = Math.min(bx0, sb[0]); by0 = Math.min(by0, sb[1]); bx1 = Math.max(bx1, sb[2]); by1 = Math.max(by1, sb[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw, edge) {
    const base = g, was = clipOn, sb = [bx0, by0, bx1, by1], wb = baking;
    const top = pool[depth] || (pool[depth] = new Uint32Array(SZ * SZ));
    depth++;
    g = top; clipOn = false; baking = true; bx0 = by0 = SZ; bx1 = by1 = 0;
    draw();
    g = base; clipOn = was; baking = wb; depth--;
    const i = [], c = [], ei = [], ec = [], e = edge ? H(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const k = y * SZ + x;
        if (top[k]) { i.push(k); c.push(top[k]); continue; }
        const n = top[k - 1] || top[k + 1] || top[k - SZ] || top[k + SZ];
        if (n) { ei.push(k); ec.push(e || ink(n, 0.32)); }
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * SZ + bx0, y * SZ + bx1 + 1);
    [bx0, by0, bx1, by1] = sb;
    return { i: new Int32Array(i), c: new Uint32Array(c), ei: new Int32Array(ei), ec: new Uint32Array(ec) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const off = dy * SZ + dx;
    for (let k = 0; k < L.ei.length; k++) {
      const j = L.ei[k] + off;
      if (g[j]) g[j] = L.ec[k];
    }
    for (let k = 0; k < L.i.length; k++) put(L.i[k] % SZ + dx, ((L.i[k] / SZ) | 0) + dy, L.c[k]);
  }
  function glint(x, y, c, s = 2) {
    const px = Math.round(X(x) - s / 2), py = Math.round(Y(y) - s / 2);
    if (!baking) { post.push([px, py, H(c), s]); return; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(px + i, py + j, H(c));
  }
  function dab(x, y, c, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a > 1 && b > 1 && a < SZ - 2 && b < SZ - 2) data[b * SZ + a] = c;
      }
    }
  }
  function flush() {
    data.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x, c = g[i];
        if (c) { data[i] = c; continue; }
        if (!autoLine) continue;
        let n = g[i - SZ];
        if (n) { data[i] = ink(n, 0.16); continue; }
        n = g[i - 1] || g[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = g[i + SZ];
        if (n) data[i] = ink(n, 0.3);
      }
    }
    for (const p of post) {
      const x = p[0], y = p[1], c = p[2];
      if (p[3] > 0) { dab(x, y, c, p[3], p[3]); continue; }
      const n = -p[3], core = p[4];
      for (let k = 1; k <= n; k++) {
        const col = k <= n / 2 ? core : c, w = k <= n / 3 ? 2 : 1;
        dab(x - 1 - k, y - (w >> 1), col, 1, w); dab(x + k, y - (w >> 1), col, 1, w);
        dab(x - (w >> 1), y - 1 - k, col, w, 1); dab(x - (w >> 1), y + k, col, w, 1);
      }
      for (let k = 1; k <= n / 3; k++) {
        dab(x - 1 - k, y - 1 - k, c, 1, 1); dab(x + k, y - 1 - k, c, 1, 1);
        dab(x - 1 - k, y + k, c, 1, 1); dab(x + k, y + k, c, 1, 1);
      }
      dab(x - 1, y - 1, core, 2, 2);
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = R("33463c 4a6350 678268 87a283 a8bf9c"), BELLY = R("6f8468 94a884 b6c6a0 d2debc");
  const SPINE = R("3a2448 5c386c 86549a b680c4"), CLAW = R("b8ac90 e8dcc0 fffaec");
  const EAR = R("7a3a56 a85670 c87888"), EYE = R("7c0618 b80e24 ee2430 ff6048 ffa080");
  const SH = R("241a30 3a2e48"), LINE = H("#251728");
  // 鱗まじりの皮膚
  const scale = (ramp) => (v, x, y, u, w) => {
    const row = (w / 4) | 0, cu = (u + (row & 1) * 2) & 3, cw = w & 3;
    const rim = cw === 3 && cu !== 1 ? -0.07 : cw === 0 && cu === 1 ? 0.07 : 0;
    return tone(ramp, v + rim + tex(5, u, w) * 0.4, x, y);
  };
  const HIDE = scale(SKIN);

  const spikes = [[14, 22, 6, 18], [12, 31, 5, 30], [14, 41, 7, 42], [54, 22, 61, 18], [56, 31, 63, 30], [54, 41, 60, 42]];
  const back = bake(() => {
    part(() => {
      for (const [bx, by, tx, ty] of spikes) poly([[bx + (bx < 34 ? 6 : -6), by - 4], [tx, ty - 3], [bx + (bx < 34 ? 5 : -5), by + 4]], SPINE, { bw: 2 });
      poly([[27, 13], [34, 4], [41, 13]], SPINE, { bw: 2 });
    });
    for (const [bx, by, tx, ty] of spikes) line(tx, ty - 3, bx + (bx < 34 ? 4 : -4), by - 0.6, SPINE[11], 1);
    line(34, 5, 34, 11, SPINE[11], 1);
  });

  const head = bake(() => {
    for (const s of [-1, 1]) {
      part(() => {
        poly([[34 + s * 9, 17], [34 + s * 25, 6], [34 + s * 17, 25]], HIDE, { bw: 1.4 });
        poly([[34 + s * 13, 17], [34 + s * 21, 11], [34 + s * 16, 21]], EAR, { t: "soft", bw: 1 });
        line(34 + s * 13, 18, 34 + s * 20, 11.6, EAR[2], 1);
      });
    }
    part(() => { ell(34, 24, 18, 13, HIDE); });
    ell(34, 31, 9, 6, BELLY, { t: "stone", k: 0.6 });
    for (let i = 0; i < 4; i++) ell(31 + i * 2, 14.6 + (i % 2), 0.8, 0.8, SKIN[2]);
    for (const s of [-1, 1]) {
      const ex = 34 + s * 8.5;
      ell(ex, 22.4, 7, 6.4, SKIN, { b: -0.2 });
      ell(ex, 22, 6.2, 5.8, LINE);
      curve(34 + s * 17, 28, 34 + s * 13, 33, 34 + s * 8, 34.6, SKIN[2], 1);
    }
    ell(32, 29, 0.6, 0.9, SKIN[1]); ell(36, 29, 0.6, 0.9, SKIN[1]);
  });

  function scene(t, ph) {
    const u = t % 24;
    let jump = 0, squash = 0;
    if (u >= 6 && u < 18) jump = Math.round(5 * Math.sin(Math.PI * (u - 6) / 12));
    else if (u >= 3 && u < 6) squash = 2;
    else if (u >= 18 && u < 21) squash = 21 - u;
    const y = -jump + squash, legs = jump > 0 ? 3 : 0, snarl = u >= 18 || u < 2;
    ell(34, 61, 16 - jump * 0.8, 1.2, SH, { k: 0.3 });
    stamp(back, 0, D(y));
    part(() => {
      seg(53, 45 + y, 59, 51 + y, 3, 2, HIDE);
      seg(59, 51 + y, 62, 46 + y - legs, 2, 0.8, HIDE);
    });
    part(() => { ell(34, 43 + y, 14 + squash * 0.5, 12 - squash * 0.5, HIDE); });
    part(() => { ell(34, 46 + y, 8, 8 - squash * 0.5, BELLY, { t: "stone", k: 0.8 }); });
    for (const [a, w] of [[41, 4.4], [44, 6.2], [48, 5.4], [51, 3.6]]) curve(34 - w, a + y, 34, a + 1.6 + y, 34 + w, a + y, BELLY[2], 1);
    for (const s of [-1, 1]) {
      part(() => {
        ell(34 + s * 15, 48 + y - legs, 7 + squash * 0.5, 7, HIDE);
        seg(34 + s * 17, 51 + y - legs, 34 + s * 15, 57 + y - legs * 1.5, 3, 2.5, HIDE);
        ell(34 + s * 16, 58 + y - legs * 1.5, 6, 2.5, HIDE);
      });
      curve(34 + s * 10, 46 + y - legs, 34 + s * 15, 43 + y - legs, 34 + s * 20, 47 + y - legs, SKIN[10], 1);
      for (let k = -1; k <= 1; k++) {
        const cx = 34 + s * 16 + k * 3.8, cy = 58.6 + y - legs * 1.5;
        poly([[cx - 1.2, cy], [cx + 1.2, cy], [cx + s * 0.6, cy + 3]], CLAW, { bw: 0.6 });
      }
      const hx = 34 + s * 7, hy = (jump > 0 ? 50 : 54) + y - legs;
      part(() => {
        seg(34 + s * 11, 40 + y, hx + s, hy - 4, 3.2, 2.6, HIDE);
        ell(hx, hy - 2, 3.4, 2.8, HIDE);
      });
      for (let k = -1; k <= 1; k++) poly([[hx + k * 2.2 - 0.9, hy - 0.4], [hx + k * 2.2 + 0.9, hy - 0.4], [hx + k * 2.2, hy + 3]], CLAW, { bw: 0.5 });
    }
    stamp(head, 0, D(y));
    const glow = u % 8 < 4;
    for (const s of [-1, 1]) {
      const ex = 34 + s * 8.5, ey = 22 + y;
      ell(ex, ey, 5.2, 4.8, EYE, { k: 0.6 });
      ell(ex - s, ey, glow ? 2.2 : 1.5, glow ? 3.2 : 2.5, "#ff8030");
      ell(ex - s, ey, glow ? 1.4 : 0.9, glow ? 2.4 : 1.9, "#ffc050");
      ell(ex - s, ey, 0.45, 2.4, "#4a0010");
      ell(ex - 2, ey - 2, 0.8, 0.8, "#ffffff");
      glint(ex + 2, ey + 2, "#ffc4b8", 2);
      part(() => { seg(ex + s * 6.4, ey - 8, ex - s * 4.6, ey - 5, 1.4, 1, HIDE); });
      if (glow) { glint(ex + s * 7.4, ey, "#ff4a3a", 2); glint(ex + s * 8.6, ey, "#ff4a3a", 2); }
    }
    const mh = snarl ? 4 : 2;
    part(() => { poly([[26, 32 + y], [42, 32 + y], [39, 33.4 + mh + y], [29, 33.4 + mh + y]], "#4a0c22"); });
    if (snarl) ell(34, 36 + y, 3.2, 1.2, "#e8607c");
    for (const x of [28.6, 39.4]) poly([[x - 1.2, 31.8 + y], [x + 1.2, 31.8 + y], [x, 36 + y]], CLAW, { bw: 0.6 });
    for (const x of [31.6, 33.4, 35.2, 36.8]) poly([[x - 0.7, 31.8 + y], [x + 0.7, 31.8 + y], [x, 33.6 + y]], CLAW, { bw: 0.3 });
    if (snarl) for (const x of [31, 37]) poly([[x - 0.8, 37.4 + y], [x + 0.8, 37.4 + y], [x, 35.2 + y]], CLAW, { bw: 0.3 });
    if (u >= 18 && u < 22) {
      for (const s of [-1, 1]) {
        const d = (u - 18) * 3;
        glint(34 + s * (20 + d), 59, "#b8a0c8", 3); glint(34 + s * (21.4 + d), 58, "#b8a0c8", 2); glint(34 + s * (19 + d), 56.6, "#d8c8e4", 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    post.length = 0;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return chupacabra_hi;
}
]);
