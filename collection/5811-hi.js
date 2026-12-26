window.pixelBatch("5811-hi",[
function(){
const midwife_hi = (() => {
  // 赤子を抱く助産師　12fps・48コマ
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

  const ROSE = R("b46078 d8849a f2a8b8 ffc8d2 ffe4e8"), SKIN = R("c9825e e8a87c f8c8a0 ffe0c0");
  const HAIR = R("2e1a1c 4a2a24 6c3e2e 8e5a3c"), CLOTH = R("aab4d0 cfd8ea eef3fc ffffff");
  const BABY = R("d88c70 f4b094 ffcab0 ffe2cc"), LINE = H("#251728");

  const gown = bake(() => {
    part(() => { poly([[24, 33], [43, 33], [47, 43], [52, 59], [15, 59], [20, 43]], ROSE, { t: "cloth", bw: 4 }); });
    for (const [a, b, c] of [[27, 25, 24], [40, 42, 44], [34, 34.6, 34], [30, 29, 29], [37, 38.4, 39]]) {
      curve(a, 48, b, 53, c, 58.4, ROSE[3], 2);
      curve(a + 0.8, 48, b + 0.8, 53, c + 0.8, 58.4, ROSE[11], 1);
    }
    for (let x = 17; x < 51; x += 2.4) glint(x, 57.6, ROSE[12], 1);
    part(() => { ell(26, 60, 5, 2.5, HAIR, { t: "grain" }); ell(42, 60, 5, 2.5, HAIR, { t: "grain" }); });
  });

  const head = bake(() => {
    part(() => { ell(34, 7, 7, 4.5, HAIR, { t: "fur" }); });
    curve(29, 7, 34, 2.8, 39, 6, HAIR[9], 1);
    part(() => { ell(33, 20, 14, 13, HAIR, { t: "fur" }); });
    part(() => { ell(33, 22, 11.5, 11, SKIN, { t: "soft", k: 0.7, b: 0.06 }); });
    part(() => {
      poly([[20, 21], [21, 13], [28, 8], [38, 8], [45, 13], [46, 21], [42, 15], [35, 14], [32, 17], [30, 14], [24, 17]], HAIR, { t: "fur", bw: 2 });
    }, HAIR[2]);
    curve(25, 12, 29, 8.6, 35, 10, HAIR[11], 1);
    curve(37, 10, 42, 12, 44, 16, HAIR[9], 1);
    curve(21, 19, 19, 25, 22, 29, HAIR[4], 1);
    part(() => { rect(28.6, 8.4, 10, 2.6, ROSE, { t: "cloth", r: 1, b: 0.1 }); });
    for (const s of [-1, 1]) {
      const ex = 33 + s * 5;
      curve(ex - 2.2, 23, ex, 20.6, ex + 2.2, 23, LINE, 2);
      line(ex + s * 2.2, 23, ex + s * 3.2, 23.6, LINE, 1);
      ell(ex + s * 2, 26.6, 2, 1.2, "#ff9c96");
      for (let i = 0; i < 3; i++) glint(ex + s * 2 - 1 + i, 26.6, "#ffc0b4", 1);
      curve(ex - 2.4, 19.4, ex, 18.2, ex + 2.4, 19.4, HAIR[4], 1);
    }
    curve(31, 28, 33, 30.6, 35, 28, "#a8404a", 2);
    curve(32, 25.4, 33, 26.2, 34, 25.4, SKIN[4], 1);
    part(() => { poly([[28, 33], [33, 37], [38, 33]], CLOTH, { t: "cloth" }); });
  });

  function scene(t, ph) {
    const rock = Math.round(2.2 * Math.sin(ph * 2));
    const tilt = Math.round(Math.sin(ph * 2));
    const bx = 34 + rock, by = 43 + Math.abs(tilt) - 1;
    stamp(gown);
    stamp(head, D(Math.round(rock * 0.5)), 0);
    part(() => { seg(23, 36, 18, 46 + tilt, 4.5, 4, ROSE, { t: "cloth" }); });
    part(() => { seg(45, 36, 50, 45 - tilt, 4.5, 4, ROSE, { t: "cloth" }); });
    part(() => {
      ell(bx + 2, by + 3 - tilt, 16, 7.5, CLOTH, { t: "cloth" });
      poly([[bx + 12, by - 2], [bx + 21, by + 3], [bx + 15, by + 8]], CLOTH, { t: "cloth" });
    });
    curve(bx - 4, by - 2 - tilt, bx + 4, by + 8, bx + 15, by, CLOTH[3], 2);
    curve(bx - 1, by + 9 - tilt, bx + 7, by + 4, bx + 17, by + 6, CLOTH[3], 2);
    curve(bx + 2, by - 3 - tilt, bx + 9, by + 2, bx + 16, by - 1, CLOTH[5], 1);
    for (let i = 0; i < 7; i++) glint(bx - 1 + i * 2.6, by + 7.6 - tilt - i * 0.3, "#f2a8b8", 2);
    part(() => { ell(bx - 11, by - 1 + tilt, 8, 7.5, CLOTH, { t: "cloth" }); });
    const fy = by - 1 + tilt;
    part(() => { ell(bx - 10, fy, 5.5, 5.5, BABY, { t: "soft", k: 0.7, b: 0.06 }); });
    curve(bx - 13.4, fy - 1, bx - 12, fy, bx - 10.8, fy - 1, LINE, 1);
    curve(bx - 9.2, fy - 1, bx - 8, fy, bx - 6.6, fy - 1, LINE, 1);
    ell(bx - 10, fy + 2.2, 0.8, 0.6, "#b8485a");
    ell(bx - 13, fy + 1, 1, 0.7, "#ff9c96"); ell(bx - 7, fy + 1, 1, 0.7, "#ff9c96");
    curve(bx - 12, fy - 4.6, bx - 9.4, fy - 6.8, bx - 8.4, fy - 4.6, HAIR[5], 1);
    curve(bx - 18, fy - 2, bx - 14, fy - 10, bx - 5, fy - 5, CLOTH[4], 1);
    const wave = [0, 1, 2, 3, 2, 1][Math.floor(t / 4) % 6];
    const hx = bx - 1 + wave / 2, hy = by - 4 - wave;
    part(() => {
      seg(bx - 2, by + 1, hx, hy, 1.6, 1.6, BABY);
      ell(hx, hy, 2, 2, BABY);
      for (let k = -1; k <= 1; k++) seg(hx, hy, hx + k * 1.6, hy - 2.4 + Math.abs(k) * 0.6, 0.6, 0.5, BABY);
    });
    part(() => { seg(18, 46 + tilt, bx - 6, by + 8, 3.6, 3, ROSE, { t: "cloth" }); ell(bx - 4, by + 8, 3.5, 2.8, SKIN); });
    part(() => { seg(50, 45 - tilt, bx + 10, by + 8 - tilt, 3.6, 3, ROSE, { t: "cloth" }); ell(bx + 8, by + 9 - tilt, 3.5, 2.8, SKIN); });
    for (let k = -1; k <= 1; k++) {
      line(bx - 3.4, by + 8 + k * 1.3, bx - 1, by + 8.3 + k * 1.3, SKIN[3], 1);
      line(bx + 5.2, by + 9.2 - tilt + k * 1.3, bx + 7.4, by + 9 - tilt + k * 1.3, SKIN[3], 1);
    }
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const x = [11, 55, 50][k] + 2 * Math.sin(q * 7), y = 36 - q * 24;
      part(() => {
        ell(x - 1, y - 0.6, 1.1, 1.1, "#ff7c9c"); ell(x + 1, y - 0.6, 1.1, 1.1, "#ff7c9c");
        poly([[x - 2.4, y - 0.2], [x + 2.4, y - 0.2], [x, y + 2.8]], "#ff7c9c");
      }, "#a83c60");
      glint(x - 1, y - 0.8, "#ffd0dc", 2);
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
return midwife_hi;
},
function(){
const toyama_medicine_box_hi = (() => {
  // 置き薬の柳行李　12fps・48コマ
  const SZ = 164, S = 74, DX = 0, DY = 5, N = 48, autoLine = true;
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

  const CANE = R("6e431c 946029 bb8438 d9a851 efca78");
  const PAPER = [R("a81e30 dc3a40 ff6c60"), R("1c5c9c 2e86c8 5cb4ee"), R("b87c0c f0ac18 ffd852"), R("2a7840 3ca458 6cd07c"), R("c8c0b0 ece6d8 fffcf2")];
  const BAND = R("3c2450 5a3870 7c54a0"), GOLD = R("a86a0c e8a818 ffe058");

  // 藤編みの網代模様
  function weave(x0, y0, w, h) {
    part(() => {
      rect(x0, y0, w, h, (v, px, py, u, q) => {
        const col = (u / 6) | 0, row = (q / 4) | 0, over = (col + row) & 1;
        const along = over ? u % 6 : q % 4, across = over ? q % 4 : u % 6;
        const round = over ? [0.06, 0.14, 0.02, -0.2][across] : [-0.16, 0.06, 0.12, 0.04, -0.04, -0.22][across];
        return tone(CANE, v - 0.04 + round + (along === 0 ? -0.1 : 0) + tex(5, u, q) * 0.25, px, py);
      }, { r: 0.8, bw: 2.2 });
    });
    part(() => { rect(x0 - 1, y0, w + 2, 2.2, CANE, { t: "wood", r: 1, b: 0.2 }); }, CANE[2]);
    for (let x = x0 + 1; x < x0 + w; x += 3.4) line(x, y0 + 0.2, x + 0.8, y0 + 1.6, CANE[3], 1);
  }

  const lower = bake(() => {
    weave(9, 49, 44, 13);
    weave(9, 37, 44, 12);
    part(() => { poly([[53, 38], [57, 34], [57, 58], [53, 61]], CANE, { t: "woodv", b: -0.32 }); });
  });
  const lid = bake(() => {
    weave(9, 26, 44, 11);
    part(() => { poly([[53, 27], [57, 23], [57, 33], [53, 36]], CANE, { t: "woodv", b: -0.32 }); });
    part(() => { poly([[13, 21], [56, 21], [53, 26], [9, 26]], CANE, { t: "wood", b: 0.22, bw: 1 }); });
    for (let x = 13; x < 54; x += 3.2) line(x + 2, 21.6, x, 25.4, CANE[5], 1);
    part(() => { rect(24, 21, 6, 16, BAND, { t: "cloth" }); });
    for (let y = 22; y < 36; y += 2) { glint(25, y, BAND[11], 1); glint(28.6, y, BAND[11], 1); }
  });
  const straps = bake(() => {
    for (const y of [40, 52]) {
      part(() => { rect(24, y, 6, 8, BAND, { t: "cloth" }); });
      for (let k = 1; k < 8; k += 2) { glint(25, y + k, BAND[11], 1); glint(28.6, y + k, BAND[11], 1); }
    }
    part(() => { rect(23, 46, 8, 4, GOLD, { t: "metal", r: 1.2 }); });
    ell(27, 48, 1.2, 1.2, GOLD[2]);
  });

  const rim = bake(() => {
    part(() => { rect(10, 37, 42, 3, CANE, { t: "wood", r: 0.8, b: 0.1 }); });
  });

  function scene(t, ph) {
    const u = (t + 18) % 48;
    const lift = u < 8 ? 0 : u < 14 ? Math.round((u - 8) * 1.7) : u < 36 ? 10 : u < 42 ? Math.round((42 - u) * 1.7) : 0;
    stamp(lower);
    // 開いた段の中に紙薬袋をのぞかせる
    if (lift > 1) {
      part(() => { rect(11, 39 - lift, 40, lift - 1, "#4a2a18", { r: 0 }); });
      const list = [[11, 0, 0], [19, -3, 1], [27, 0, 2], [35, -2, 3], [43, 0, 4]];
      for (const [x, dy, c] of list) {
        const top = Math.max(37 - lift + 3 + dy * 0.6, 27);
        part(() => { rect(x, top, 8, 38 - top, PAPER[c], { t: "grain", r: 0.4, bw: 1 }); });
        if (38 - top > 4) {
          rect(x + 1.6, top + 1.4, 5, Math.min(5.6, 36.6 - top), c === 4 ? PAPER[0] : H("#fff6e0"), { r: 0.6, bw: 0.4 });
          ell(x + 4, top + 3.4, 1.4, 1.2, c === 4 ? H("#fff6e0") : PAPER[c]);
        }
      }
    }
    stamp(rim);
    stamp(lid, 0, -D(lift));
    stamp(straps);
    const q = (t % 16) / 16;
    const bh = Math.sin(q * Math.PI) * 9, sq = q < 0.1 || q > 0.9 ? 1.5 : 0;
    const bx = 56, by = 17 - bh + sq, cx = X(bx), cy = Y(by), a = (7 + sq) * Z, b = (7 - sq) * Z;
    part(() => {
      ell(bx, by, 7 + sq, 7 - sq, (v, x, y) => {
        const nx = (x - cx) / a, ny = (y - cy) / b, nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
        const k = Math.floor((Math.atan(nx / nz) + 1.6 + ph) / 0.8) % 4;
        const c = [PAPER[0], PAPER[4], PAPER[1], PAPER[2]][(k + 4) % 4];
        return tone(c, v + 0.04 + tex(9, x - cx, y - cy) * 0.4, x, y);
      });
    });
    curve(bx - 4.6, by - 1, bx - 4, by - 4.4, bx - 1, by - 5, "#ffffff", 2);
    rect(bx - 1.6, by - 7.6 + sq, 4, 1.6, GOLD, { r: 0.6 });
    if (lift >= 8) { if (t % 8 < 4) sparkle(16, 16, 2.2, "#ffd852"); else sparkle(38, 12, 2.2, "#ff8a7a"); }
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
return toyama_medicine_box_hi;
},
function(){
const soot_brush_hi = (() => {
  // 煙突すす払いブラシ　12fps・48コマ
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

  const ROD = R("6e4420 9a6a30 c49248 e8bc6c"), BR = R("120e1a 241e2e 3a3248 5c5270 8a7ea0");
  const SOOT = R("2a2634 433d50 5e576e 7e7690"), GRIP = R("8a2a1c b84428 e46a3c"), GOLD = R("6a4410 a8741c e0ac38 ffd870");

  function scene(t, ph) {
    const by = Math.round(7 * Math.sin(ph * 2));
    const cx = 37 + Math.round(2 * Math.sin(ph * 2 - 1)), cy = 25 + by;
    const rot = ph * 2;
    const midx = 17 + Math.round(by * -0.6), midy = 44 + Math.round(by * 0.4);
    part(() => { tube(8, 61, midx, midy, cx, cy, 1.6, 1.6, ROD, { t: "wood" }); });
    for (const q of [0.3, 0.55]) {
      const x = bez(8, midx, cx, q), y = bez(61, midy, cy, q);
      ell(x, y, 2, 2, ROD, { b: -0.2 });
    }
    part(() => { seg(7, 62, 11, 56, 2.8, 2.8, GRIP, { t: "grain" }); });
    for (let i = 0; i < 4; i++) line(5.4 + i * 1.1, 59.6 - i * 1.6, 9 + i * 1.1, 62 - i * 1.6, GRIP[2], 1);
    part(() => {
      for (let i = 0; i < 22; i++) {
        const a = rot + i * Math.PI / 11, len = 17 + (i % 2) * 2;
        for (let j = -1; j <= 1; j++) {
          const b = a + j * 0.07, l = len - Math.abs(j) * 1.6;
          curve(cx + Math.cos(b) * 8, cy + Math.sin(b) * 8, cx + Math.cos(a - 0.06) * (l - 3), cy + Math.sin(a - 0.06) * (l - 3), cx + Math.cos(a - 0.2) * l, cy + Math.sin(a - 0.2) * l, BR[(i + j + 3) % 3 === 0 ? 7 : j === 0 ? 5 : 2], j === 0 ? 2 : 1);
        }
        glint(cx + Math.cos(a - 0.2) * len, cy + Math.sin(a - 0.2) * len, BR[10], 1);
      }
      ell(cx, cy, 12, 12, BR, { t: "stone" });
    });
    for (let i = 0; i < 26; i++) {
      const a = rot + i * Math.PI / 13, r0 = 4 + (i % 3);
      curve(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a - 0.12) * 9, cy + Math.sin(a - 0.12) * 9, cx + Math.cos(a - 0.34) * 12.4, cy + Math.sin(a - 0.34) * 12.4, BR[i % 2 ? 2 : 8], 1);
    }
    curve(cx - 10, cy - 3, cx - 8, cy - 10, cx - 1, cy - 11, BR[11], 2);
    curve(cx - 12.6, cy - 4, cx - 11, cy - 11, cx - 3, cy - 14, BR[9], 1);
    part(() => { ell(cx, cy, 3.4, 3.4, GOLD, { t: "metal" }); });
    ell(cx, cy, 1.2, 1.2, GOLD[2]);
    glint(cx - 1.4, cy - 1.4, "#fff6c0", 2);
    const puffs = [[45, 0, 1], [30, 12, 0.8], [52, 24, 0.9], [39, 36, 1.1]];
    for (const [x, off, s] of puffs) {
      const q = ((t + off) % 48) / 48, r = (2 + Math.sin(q * Math.PI) * 3.5) * s;
      const x0 = x + Math.round(3 * Math.sin(q * 5)), y0 = 40 + q * 16;
      part(() => {
        ell(x0, y0, r, r * 0.8, SOOT, { t: "stone" });
        ell(x0 + r * 0.9, y0 + 1, r * 0.7, r * 0.6, SOOT, { t: "stone" });
        ell(x0 - r * 0.8, y0 + 1, r * 0.6, r * 0.5, SOOT, { t: "stone" });
        ell(x0 + r * 0.2, y0 - r * 0.45, r * 0.55, r * 0.5, SOOT, { t: "stone", b: 0.1 });
      }, "#1a1624");
    }
    for (let k = 0; k < 18; k++) {
      const q = ((t * 2 + k * 11) % 48) / 48;
      const x = 24 + (k * 13) % 34 + Math.sin(q * 6 + k), y = 30 + q * 30;
      glint(x, y, SOOT[k % 2 ? 3 : 6], k % 3 === 0 ? 3 : 2);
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
return soot_brush_hi;
},
function(){
const mosaic_tiles_hi = (() => {
  // 色とりどりのモザイク片　12fps・48コマ
  const SZ = 164, S = 70, DX = 1, DY = 1, N = 48, autoLine = true;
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

  const TEAL = R("0e5a66 14868c 26b4ae 7ee6d8"), GOLD = R("8a5a0c c88a14 f4bc2c ffee90");
  const WHITE = R("9ea4bc ccd2e4 f0f3fc ffffff"), BLUE = R("123a78 1e5ab0 3a86da 90c4ff");
  const sets = { t: TEAL, g: GOLD, w: WHITE, b: BLUE };
  const art = ["..twt..", ".twwwt.", "twwgwwt", "wwgggww", "twwgwwt", "btwwwtb", ".btwtb."];
  const LINE = H("#251728");

  // 釉薬のむらと面取りのあるタイル1枚
  function makeTile(c, seed) {
    return bake(() => {
      part(() => {
        rect(0, 0, 5, 5, (v, x, y, u, w) => tone(c, v + 0.04 + tex(5, u + seed * 23, w + seed * 41) * 0.55, x, y), { r: 0.7, bw: 1.1 });
      });
      line(0.2, 0, 3, 0, c[13], 1);
      glint(0.6, 0.6, "#ffffff", 2);
      glint(2.8 - (seed % 2), 2.6 + (seed % 3) * 0.4, c[11], 1);
    });
  }
  const tiles = {};
  const kind = (c, seed) => {
    const id = c + seed % 3;
    return tiles[id] || (tiles[id] = makeTile(sets[c], seed % 3));
  };
  const put5 = (x, y, c, seed) => stamp(kind(c, seed), Math.round(X(x)) - Math.round(X(0)), Math.round(Y(y)) - Math.round(Y(0)));

  const cells = [];
  art.forEach((row, j) => {
    for (let i = 0; i < 7; i++) if (row[i] !== ".") cells.push([i, j, row[i]]);
  });
  const heap = [[5, 57], [11, 58], [17, 56], [23, 58], [29, 57], [35, 58], [41, 56], [47, 58], [53, 57], [58, 58], [9, 53], [20, 52], [32, 53], [44, 52], [52, 53], [15, 50], [38, 50], [27, 49]];
  const cols = ["t", "g", "w", "b", "t", "w"];
  const pile = bake(() => {
    heap.forEach(([x, y], i) => put5(x, y - (i % 3 === 0 ? 1 : 0), cols[(i * 5 + 1) % 6], i));
  });

  function scene(t, ph) {
    stamp(pile);
    const n = cells.length, flying = [];
    cells.forEach(([i, j, c], k) => {
      const order = (k * 17) % n;
      let p = 1;
      if (t >= 30 && t < 36) p = 1 - Math.max(0, Math.min(1, (t - 30 - order / n * 2) / 4));
      else if (t >= 36) p = Math.max(0, Math.min(1, (t - 36 - order / n * 7) / 5));
      const tx = 14 + i * 6, ty = 4 + j * 6, h = heap[order % heap.length];
      if (p >= 1) put5(tx, ty, c, k);
      else if (p > 0) flying.push([h[0] + (tx - h[0]) * p, h[1] + (ty - h[1]) * p - Math.sin(p * Math.PI) * 4, c, k]);
    });
    for (const [x, y, c, k] of flying) put5(x, y, c, k);
    if (t < 30) {
      // 斜めに走る光
      const d = (t * 4) % 120 - 10, x0 = Math.round(X(8 + d));
      for (let y = Math.round(Y(4)); y < Y(45); y++) {
        const x = x0 - (y - Math.round(Y(4)));
        for (let w = 0; w < 6; w++) {
          const i = y * SZ + x + w;
          if (x + w > X(13) && x + w < X(55) && g[i] && g[i] !== LINE && (w < 4 || (y & 1))) g[i] = mix(g[i], H("#fffce0"), w > 0 && w < 3 ? 0.75 : 0.45);
        }
      }
      if (t % 12 < 6) sparkle(12, 9, t % 12 < 3 ? 3 : 2, "#ffd84a");
      else sparkle(56, 36, t % 12 < 9 ? 3 : 2, "#4ad8d0");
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
return mosaic_tiles_hi;
},
function(){
const straddle_carrier_hi = (() => {
  // 港の門形荷役車　12fps・48コマ
  const SZ = 164, S = 74, DX = 2, DY = 4, N = 48, autoLine = true;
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

  const YEL = R("a86a08 d8920c fcbc1c ffdc50 fff098"), BLUE = R("153870 1f54a0 2e78cc 56a4ee 9ad0ff");
  const STEEL = R("3a4258 5e6880 8c96ac c0c8da"), TIRE = R("14101c 2a2636 454054");
  const LINE = H("#251728");

  function wheelAt(x, y, r) {
    part(() => { ell(x, y, r, r, TIRE, { t: "grain" }); });
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      line(x + Math.cos(a) * (r - 0.6), y + Math.sin(a) * (r - 0.6), x + Math.cos(a) * r, y + Math.sin(a) * r, TIRE[1], 1);
    }
    ell(x, y, r - 1.6, r - 1.6, STEEL, { b: 0.04 });
    ell(x, y, r - 2.8, r - 2.8, STEEL[3]);
  }
  function hub(x, y, r, a) {
    for (let k = 0; k < 4; k++) {
      const b = a + k * Math.PI / 2;
      glint(x + Math.cos(b) * (r - 2.1), y + Math.sin(b) * (r - 2.1), k % 2 ? STEEL[12] : LINE, 2);
    }
    ell(x, y, 0.6, 0.6, LINE);
  }

  const back = bake(() => {
    part(() => {
      rect(18, 14, 4, 38, YEL, { b: -0.36, r: 0.4 });
      rect(48, 14, 4, 38, YEL, { b: -0.36, r: 0.4 });
      rect(17, 11, 36, 4, YEL, { b: -0.22 });
    });
    wheelAt(21, 53, 3.5); wheelAt(50, 53, 3.5);
  });

  const box = bake(() => {
    part(() => { rect(13, 32, 43, 19, BLUE, { t: "grain", r: 0.6, bw: 1.6 }); });
    for (let x = 17; x < 53; x += 5) {
      rect(x, 35, 2.4, 13, BLUE[4], { r: 0.4 });
      line(x + 2.4, 35, x + 2.4, 47.4, BLUE[11], 2);
      line(x - 0.6, 35, x - 0.6, 47.4, BLUE[3], 1);
    }
    rect(13, 32, 43, 2, BLUE, { b: 0.24, r: 0.3 }); rect(13, 49, 43, 2, BLUE, { b: -0.3, r: 0.3 });
    for (const x of [13, 54]) {
      rect(x, 32, 2.2, 19, BLUE, { b: -0.24, r: 0.3 });
      for (const y of [32.6, 49]) rect(x - 0.2, y, 2.4, 2, STEEL, { r: 0.3 });
    }
    part(() => { rect(30, 38, 11, 7, "#f0f4fc"); }, BLUE[2]);
    rect(31.6, 39.4, 7.6, 1.2, BLUE[5], { r: 0 }); rect(31.6, 41.6, 5.4, 1, H("#e8602c"), { r: 0 });
    for (let x = 31.6; x < 39.6; x += 0.9) line(x, 43.4, x, 44.2, LINE, 1);
    for (const [x, y] of [[20, 50], [45, 49.6], [50, 36]]) glint(x, y, "#a85c34", 2);
  });

  const frame = bake(() => {
    for (const x of [8, 55]) {
      part(() => { rect(x, 12, 5, 43, YEL, { t: "grain", r: 0.8, bw: 1.6 }); });
      line(x + 0.6, 15, x + 0.6, 45, YEL[12], 1);
      for (let y = 46; y < 54.4; y += 0.45) {
        for (let i = 0; i < 5; i += 0.45) if ((y + i) % 3.4 < 1.7) glint(x + i - 0.2, y, LINE, 1);
      }
      for (const y of [18, 28, 38]) { ell(x + 2, y, 0.7, 0.7, YEL[3]); glint(x + 1.6, y - 0.4, YEL[13], 1); }
    }
    part(() => { rect(6, 7, 56, 7, YEL, { t: "grain", r: 1, bw: 1.8 }); });
    line(7, 7.4, 61, 7.4, YEL[13], 1);
    for (let x = 12; x < 40; x += 7) { line(x, 9, x + 3, 12, YEL[3], 2); line(x + 3, 12, x + 6, 9, YEL[3], 2); line(x + 0.6, 8.8, x + 3.4, 11.4, YEL[11], 1); }
    part(() => { rect(45, 4, 14, 12, YEL, { r: 1.4, bw: 2 }); });
    part(() => { rect(47, 6, 10, 6.4, "#3a6ca8"); }, YEL[1]);
    rect(47, 6, 10, 2.4, H("#9ad8f8"), { r: 0 });
    line(48, 11.4, 52, 6.4, "#e0f8ff", 2); line(50.6, 11.4, 54.6, 6.4, "#9ad8f8", 1);
    rect(46, 14, 12, 0.8, YEL[3], { r: 0 });
    part(() => { rect(14, 5, 5, 2, STEEL); });
    for (const x of [5, 47]) {
      part(() => { rect(x, 53, 16, 4, YEL, { t: "grain", r: 1.2 }); });
      wheelAt(x + 4, 59, 4); wheelAt(x + 12, 59, 4);
    }
  });

  function scene(t, ph) {
    const lift = Math.round(5 * Math.sin(ph));
    const blink = Math.floor(t / 3) % 2 === 0;
    const cy = 32 + lift;
    stamp(back);
    hub(21, 53, 3.5, ph * 6); hub(50, 53, 3.5, ph * 6);
    for (const x of [22, 46]) {
      line(x, 14, x, cy - 3, STEEL[3], 2); line(x + 1, 14, x + 1, cy - 3, STEEL[10], 2);
      for (let y = 16; y < cy - 4; y += 2.4) glint(x + 0.5, y, STEEL[1], 2);
    }
    part(() => {
      rect(14, cy - 4, 41, 3, STEEL, { t: "metal", r: 0.6 });
      rect(14, cy - 3, 3, 5, STEEL, { b: -0.1 }); rect(52, cy - 3, 3, 5, STEEL, { b: -0.1 });
    });
    stamp(box, 0, D(lift));
    stamp(frame);
    for (const x of [5, 47]) { hub(x + 4, 59, 4, ph * 6); hub(x + 12, 59, 4, ph * 6); }
    ell(16.2, 4, 2.2, 2.2, H(blink ? "#ff9a1c" : "#b85408"));
    rect(14, 4, 5, 2, H(blink ? "#ffb838" : "#d06810"), { r: 0.4 });
    if (blink) {
      glint(15.2, 3.2, "#fff6c0", 3);
      for (const [a, b] of [[-4, 0], [-5, 0], [-3, -2], [4, 0], [5, 0], [3, -2]]) line(16.2 + a, 4 + b, 16.2 + a * 1.14, 4 + b * 1.1, "#ff9a1c", 2);
    } else glint(15.2, 3.2, "#f0a050", 2);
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
return straddle_carrier_hi;
},
function(){
const roundhouse_shed_hi = (() => {
  // 扇形の機関車庫　12fps・48コマ
  const SZ = 164, S = 76, DX = 2, DY = 5, N = 48, autoLine = true;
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

  const BRICK = R("6c2a22 8e3a2a b25036 d06c46 e89060"), ROOF = R("23304a 34486a 4c6690 6e8cb4");
  const STONE = R("7c7488 a8a0b0 d4ced8 f2eef4"), SMOKE = R("b8bcd0 dce0ee ffffff");
  const LOCO = [R("14121e 282638 42405a 686688"), R("5a1020 8a1c2c bc2c38 e05050"), R("0e3a30 16584a 22806a 40a88c")];
  const LINE = H("#251728");

  const bricks = shade => (v, px, py, u, w) => {
    const row = (w / 6) | 0, cu = u + (row & 1) * 6, col = (cu / 12) | 0, iw = w % 6, iu = cu % 12;
    if (iw === 5 || iu === 0) return tone(BRICK, 0.14 + shade, px, py);
    const h = WH[(row * 37 + col * 11) & 16383];
    const bev = iw === 0 ? 0.12 : iw === 4 ? -0.08 : 0;
    return tone(BRICK, 0.54 + shade + (h - 0.5) * 0.3 + bev + tex(5, u, w) * 0.3, px, py);
  };
  const tiles = (v, px, py, u, w) => {
    const row = (w / 4) | 0, cu = (u + (row & 1) * 3) % 6;
    return tone(ROOF, v + (w % 4 === 3 ? -0.18 : w % 4 === 0 ? 0.1 : 0) - (cu === 0 ? 0.14 : 0), px, py);
  };
  const doors = [[13, 42, 6, 1], [34, 41, 10, 0], [54, 42, 6, 2]];

  const shed = bake(() => {
    part(() => { poly([[4, 30], [21, 22], [21, 56], [4, 52]], bricks(0.04), { bw: 0 }); });
    part(() => { poly([[63, 30], [46, 22], [46, 56], [63, 52]], bricks(-0.16), { bw: 0 }); });
    part(() => { rect(21, 22, 26, 34, bricks(0), { r: 0.3 }); });
    part(() => { poly([[2, 28], [21, 17], [21, 23], [3, 32]], tiles); });
    part(() => { poly([[65, 28], [46, 17], [46, 23], [64, 32]], tiles, { b: -0.14 }); });
    part(() => { poly([[19, 18], [25, 12], [43, 12], [49, 18], [49, 23], [19, 23]], tiles); });
    line(25, 12.2, 43, 12.2, ROOF[12], 2); line(19, 22.6, 49, 22.6, ROOF[2], 2);
    for (const x of [8, 56]) {
      part(() => { rect(x, 17, 4, 9, bricks(0.02)); });
      part(() => { rect(x - 1, 16, 6, 2, STONE, { t: "stone", r: 0.4 }); });
    }
    part(() => { rect(32, 6, 5, 8, bricks(0.02)); });
    part(() => { rect(31, 5, 7, 2, STONE, { t: "stone", r: 0.4 }); });
    part(() => { ell(34, 18, 3.4, 3.4, STONE, { b: 0.14 }); });
    for (let i = 0; i < 12; i++) glint(34 + Math.cos(i * Math.PI / 6) * 2.6, 18 + Math.sin(i * Math.PI / 6) * 2.6, STONE[2], 1);
    line(34, 18, 34, 16, LINE, 1); line(34, 18, 35.6, 18.4, LINE, 1);
    doors.forEach(([cx, top, w, c], i) => {
      part(() => {
        ell(cx, top - 3, w + 2, w + 1, STONE, { t: "stone", k: 0.5 });
        rect(cx - w - 2, top - 3, w * 2 + 5, 19, STONE, { t: "stone", r: 0.3 });
      });
      for (let j = 1; j < 8; j++) {
        const a = Math.PI + j * Math.PI / 8;
        line(cx + Math.cos(a) * (w + 0.4), top - 3 + Math.sin(a) * (w - 0.4), cx + Math.cos(a) * (w + 2), top - 3 + Math.sin(a) * (w + 1), STONE[3], 1);
      }
      for (let y = top; y < top + 14; y += 4) { line(cx - w - 2, y, cx - w, y, STONE[3], 1); line(cx + w, y, cx + w + 2, y, STONE[3], 1); }
      part(() => {
        ell(cx, top - 3, w, w - 1, "#1a1226");
        rect(cx - w, top - 3, w * 2 + 1, 19, "#1a1226");
      });
      const L = LOCO[c], r = w - (i === 1 ? 2 : 1), ly = top + 4;
      part(() => { rect(cx - 2, ly - r - 3, 5, 4, L, { r: 0.6 }); });
      part(() => { rect(cx - 2.6, ly - r - 4, 6.2, 1.6, L, { r: 0.6, b: 0.16 }); });
      part(() => { rect(cx - r, ly + r - 3, r * 2 + 1, 4, LOCO[1], { t: "brush", r: 0.6 }); });
      part(() => { ell(cx, ly, r, r, L, { b: 0.02 }); });
      part(() => { ell(cx, ly, r - 1.6, r - 1.6, L, { t: "metal", b: -0.04 }); });
      for (let j = 0; j < (i === 1 ? 12 : 8); j++) {
        const a = j * Math.PI * 2 / (i === 1 ? 12 : 8);
        glint(cx + Math.cos(a) * (r - 0.7), ly + Math.sin(a) * (r - 0.7), i === 1 ? "#ffd870" : L[11], i === 1 ? 2 : 1);
      }
      for (const s of [-1, 1]) {
        ell(cx + s * (r - 1), ly + r - 1, 1.1, 1.1, STONE);
        line(cx + s * (r - 1), top + 12, cx + s * (r + 1), top + 14, STONE[9], 2);
      }
    });
    part(() => { rect(3, 56, 62, 3, STONE, { t: "stone", r: 0.6 }); });
    for (let x = 9; x < 62; x += 8) line(x, 56, x, 58.4, STONE[3], 1);
    for (const cx of [13, 34, 54]) {
      for (let k = 0; k < 3; k++) rect(cx - 4.6 - k * 1.2, 59.2 + k * 1.7, 10 + k * 2.4, 0.9, H("#8a5a30"), { r: 0 });
      line(cx - 4, 58.6, cx - 7, 63.4, "#8c96ac", 2); line(cx + 4, 58.6, cx + 7, 63.4, "#8c96ac", 2);
    }
  });

  function scene(t, ph) {
    stamp(shed);
    const lit = Math.floor(t / 12) % 4;
    doors.forEach(([cx, top, w], i) => {
      const r = w - (i === 1 ? 2 : 1), ly = top + 4, on = lit === i || lit === 3;
      const ry = ly - (i === 1 ? 1 : 0), rl = i === 1 ? 3 : 2;
      part(() => { ell(cx, ry, rl, rl, on ? "#e89c1c" : "#605878"); });
      ell(cx, ry, rl - 0.7, rl - 0.7, on ? "#ffe45a" : "#8a8098");
      ell(cx - 0.6, ry - 0.6, rl * 0.36, rl * 0.36, on ? "#ffffff" : "#c8c0d4");
      if (on) {
        const rr = i === 1 ? 5.2 : 4.2;
        for (let k = 0; k < 8; k++) {
          const a = k * 0.785 + ph * 2;
          line(cx + Math.cos(a) * (rr - 0.6), ry + Math.sin(a) * (rr - 0.6), cx + Math.cos(a) * (rr + 0.4), ry + Math.sin(a) * (rr + 0.4), k % 2 ? "#ffd23c" : "#fff2a0", 2);
        }
      }
    });
    for (const [x, y, off] of [[34, 5, 0], [10, 15, 8], [58, 15, 16]]) {
      const q = ((t + off) % 24) / 24, r = 2 + q * 2.5;
      const sx = x + q * 6, sy = y - q * 2 + 1;
      part(() => {
        ell(sx, sy, r, r * 0.8, SMOKE, { t: "soft" });
        ell(sx - r, sy + 1, r * 0.6, r * 0.5, SMOKE, { t: "soft" });
        ell(sx + r * 0.3, sy - r * 0.35, r * 0.55, r * 0.45, SMOKE, { b: 0.1 });
      });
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
return roundhouse_shed_hi;
},
function(){
const cat_whiskers_hi = (() => {
  // ぴんと伸びる猫ひげ　12fps・48コマ
  const SZ = 164, S = 76, DX = 3, DY = 5, N = 48, autoLine = true;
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

  const FUR = R("a85a20 cc7a2c ee9c40 ffba62 ffd692"), WHITE = R("c8b4b0 e8dcd6 fbf5ee ffffff");
  const PINK = R("b84864 e06c80 ff96a0 ffc4c8"), IRIS = R("4a7a1c 7cb028 b0dc40 e4ff80");
  const LINE = H("#251728");

  const face = bake(() => {
    part(() => {
      ell(34, 30, 22, 22, FUR, { t: "fur" });
      poly([[16, 20], [19, 5], [30, 12]], FUR, { t: "fur" });
      poly([[52, 20], [49, 5], [38, 12]], FUR, { t: "fur" });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) poly([[34 + s * 20, 33 + i * 5], [34 + s * (25 - i * 1.6), 37 + i * 5.4], [34 + s * 18, 39 + i * 4]], FUR, { t: "fur", bw: 0.8 });
    });
    for (const s of [-1, 1]) {
      poly([[34 + s * 15, 16], [34 + s * 14, 9], [34 + s * 8, 13]], PINK, { t: "soft" });
      for (let i = 0; i < 4; i++) line(34 + s * (13 - i), 15 - i * 0.6, 34 + s * (15 - i * 1.1), 10.6 + i * 0.6, WHITE[9], 1);
      for (let i = 0; i < 3; i++) curve(34 + s * 21, 25 + i * 4.6, 34 + s * 17, 25 + i * 4.8, 34 + s * (14 - i), 28 + i * 4.6, FUR[3], 2);
    }
    curve(34, 9, 33.4, 13, 34, 18, FUR[2], 3); curve(28, 10, 29.6, 13, 29, 16.4, FUR[2], 2); curve(40, 10, 38.4, 13, 39, 16.4, FUR[2], 2);
    part(() => { poly([[29, 18], [39, 18], [42, 34], [26, 34]], WHITE, { t: "fur", bw: 3 }); }, FUR[5]);
    part(() => { ell(34, 49, 9, 8, WHITE, { t: "fur" }); });
  });

  const muzzle = bake(() => {
    for (const s of [-1, 1]) part(() => { ell(34 + s * 9, 42, 11, 9, WHITE, { t: "fur", b: 0.04 }); }, "#8a5a50");
    ell(34.5, 49, 3.6, 1.6, WHITE[9]);
    for (const s of [-1, 1]) {
      for (const [a, b] of [[7, -3], [12, -2], [9, 1], [14, 2], [7, 4], [12, 5]]) {
        ell(34 + s * a, 42 + b, 0.55, 0.55, "#7a4a48");
        glint(34 + s * a - 0.3, 42 + b - 0.9, WHITE[13], 1);
      }
    }
  });

  const nose = bake(() => {
    part(() => { poly([[28, 31], [40, 31], [41, 34], [36, 39], [32, 39], [27, 34]], PINK, { t: "grain", bw: 2.4 }); });
    line(30, 32.2, 33.4, 32.2, PINK[13], 2);
    for (const s of [-1, 1]) curve(34 + s * 5, 34.4, 34 + s * 2.6, 34, 34 + s * 2.4, 36, PINK[1], 3);
  });

  function scene(t, ph) {
    const tw = t % 12 < 3 && t % 24 < 15 ? 1 : 0;
    stamp(face);
    for (const s of [-1, 1]) {
      const ex = 34 + s * 11, ey = 22;
      if (t >= 36 && t < 39) curve(ex - 4.4, ey - 0.4, ex, ey + 1.8, ex + 4.4, ey - 0.4, LINE, 3);
      else {
        part(() => { ell(ex, ey, 4.5, 4, IRIS, { k: 0.5 }); });
        ell(ex, ey + 1.4, 3, 1.8, IRIS[11]);
        ell(ex, ey, 1.3 + (t % 48 > 20 && t % 48 < 32 ? 1 : 0), 3.4, LINE);
        ell(ex - 1.4, ey - 1.4, 1, 1, "#ffffff");
        glint(ex + 1.6, ey + 1.8, "#f4ffd0", 2);
      }
      curve(ex - s * 5, ey - 4.4, ex, ey - 6.8, ex + s * 6, ey - 3, FUR[2], 2);
    }
    stamp(muzzle, 0, -D(tw));
    stamp(nose, 0, -D(tw));
    line(34, 39 - tw, 34, 45, "#8a4a50", 2);
    curve(34, 45, 31, 49, 27, 46, "#8a4a50", 2); curve(34, 45, 37, 49, 41, 46, "#8a4a50", 2);
    for (const s of [-1, 1]) {
      [[39, 29], [44, 43], [49, 57]].forEach(([y0, y1], i) => {
        const bend = 2.5 * Math.sin(ph * 3 - i * 1.4);
        const cy = y0 - 5 + i * 2 + bend * 0.3;
        part(() => {
          tube(34 + s * 10, y0 - tw, 34 + s * 22, cy, 34 + s * 31, y1 + bend, 0.75, 0.15, WHITE, { b: 0.2 });
        }, "#6a4048");
        curve(34 + s * 12, y0 + 1.8 - tw, 34 + s * 20, cy + 2.6, 34 + s * 26, y1 + 2.6 + bend, "#d8c8c4", 1);
      });
      part(() => {
        tube(34 + s * 10, 17, 34 + s * 14, 8, 34 + s * 22, 8 + Math.round(Math.sin(ph * 2)), 0.6, 0.1, WHITE, { b: 0.2 });
      }, "#4a2c38");
    }
    if (t % 24 < 6) sparkle(60, 24, 2.2, "#ffd692");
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
return cat_whiskers_hi;
},
function(){
const snow_angel_hi = (() => {
  // 雪の上の天使の跡　12fps・48コマ
  const SZ = 164, S = 74, DX = 2, DY = 3, N = 48, autoLine = true;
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

  const SNOW = R("a8bcdc c8d8f0 e4eefc f6faff ffffff"), DENT = R("6484bc 86a4d4 a8c0e6");
  const RED = R("8c1428 bc2030 e43c3c ff6c58 ffa488"), SKIN = R("d8906c f4b890 ffd4b0 ffe8d0");
  const NAVY = R("1c2450 2e3a74 46589c"), BOOT = R("5a3420 84502c ac703c");
  const MITT = R("14705c 20a078 4cd0a0"), BELT = R("c88a10 ffc828 fff080"), POM = R("c8d4ec eef4ff ffffff");
  const LINE = H("#251728");

  const field = bake(() => {
    const snow = (v, px, py, u, w) => {
      const nx = (px - X(34)) / (29 * Z), ny = (py - Y(34)) / (28 * Z), d = nx * nx + ny * ny;
      const edge = d > 0.66 ? (d - 0.66) * (nx + ny) * 0.9 : 0;
      return tone(SNOW, 0.8 - edge + tex(5, px, py) * 0.16, px, py);
    };
    part(() => {
      ell(34, 34, 29, 28, snow);
      for (const [x, y, rx, ry] of [[14, 48, 10, 9], [54, 17, 10, 9], [52, 52, 10, 9], [14, 18, 9, 9]]) ell(x, y, rx, ry, SNOW, { k: 0.45, b: 0.22, t: "soft" });
    }, "#6c84b4");
    for (let i = 0; i < 60; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 60) * 25;
      glint(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, i % 3 ? SNOW[13] : SNOW[4], 1 + (i % 7 === 0 ? 1 : 0));
    }
  });

  const torso = bake(() => {
    part(() => { poly([[27, 27], [41, 27], [45, 45], [23, 45]], RED, { t: "cloth", bw: 3 }); });
    line(34, 31, 34, 44, RED[2], 2); line(34.8, 31, 34.8, 44, RED[11], 1);
    part(() => { rect(24, 43, 21, 2.4, "#fff4dc"); });
    for (let x = 24.6; x < 45; x += 1.6) line(x, 43.2, x, 44.8, "#d8c8a8", 1);
    for (const s of [-1, 1]) curve(34 + s * 8, 36, 34 + s * 6, 38, 34 + s * 4, 38, RED[3], 2);
    for (const y of [34, 39]) { ell(32, y, 0.9, 0.9, BELT, { b: 0.1 }); glint(31.6, y - 0.4, "#ffffff", 1); }
  });

  const head = bake(() => {
    part(() => { ell(34, 19, 11, 10.5, RED, { t: "cloth" }); });
    part(() => { ell(34, 20, 8, 8, "#fff4dc"); });
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24;
      ell(34 + Math.cos(a) * 7.6, 20 + Math.sin(a) * 7.6, 1.2, 1.2, POM, { b: 0.04 });
    }
    part(() => { ell(34, 21, 6.5, 6.5, SKIN, { t: "soft", k: 0.6, b: 0.08 }); });
    poly([[28, 18], [34, 15], [40, 18], [36, 18.4], [34.6, 17], [33, 18], [31, 19.4]], "#6c3c24");
    curve(29.4, 17.4, 32, 15.6, 35, 15.8, "#a86c44", 1);
    ell(29.8, 24.2, 1.4, 0.9, "#ff8c88"); ell(38.4, 24.2, 1.4, 0.9, "#ff8c88");
    part(() => { rect(26, 28, 17, 3.2, BELT, { t: "cloth", r: 1.4 }); });
    for (let x = 27; x < 43; x += 2) line(x, 28.6, x + 0.8, 30.2, BELT[3], 1);
    part(() => { ell(34, 8, 3.2, 3.2, POM, { t: "stone" }); });
  });

  // 雪の天使の跡（開き具合ごとに作って使い回す）
  const trails = [];
  function trail(k) {
    if (trails[k]) return trails[k];
    const made = k / 8;
    return (trails[k] = bake(() => {
      for (const s of [-1, 1]) {
        for (let y = Math.round(Y(8)); y <= Y(46); y++) {
          for (let x = Math.round(X(4)); x <= X(63); x++) {
            const dx = (x / Z - DX - 34) * s, dy = y / Z - DY - 29, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
            if (dx <= 5 || r > 27 || r < 9) continue;
            const lo = 0.6 - 1.55 * made;
            if (a < lo || a > 0.6) continue;
            let v = 0.62 + Math.sin(a * 24) * 0.14 + tex(5, x, y) * 0.3;
            if (r > 24.5) v = 0.2; else if (r > 23.6) v = 0.95;
            if (a - lo < 0.07) v = 0.25;
            put(x, y, tone(DENT, v, x, y));
          }
        }
      }
      poly([[34, 37], [42 + 10 * made, 61], [26 - 10 * made, 61]], DENT, { t: "stone", bw: 2 });
      curve(26 - 10 * made, 60, 34, 63, 42 + 10 * made, 60, DENT[3], 3);
      for (const s of [-1, 0, 1]) curve(34 + s, 42, 34 + s * 5, 50, 34 + s * (6 + 6 * made), 60, DENT[11], 1);
    }));
  }

  function scene(t, ph) {
    const sw = 0.5 - 0.5 * Math.cos(ph * 3);
    const u = (t + 18) % 48;
    const made = u < 16 ? u / 16 : 1;
    const fade = u >= 42;
    stamp(field);
    if (!fade) stamp(trail(Math.round(made * 8)));
    const armA = 0.55 - 1.3 * sw, legA = 0.12 + 0.36 * sw;
    for (const s of [-1, 1]) {
      part(() => { seg(34 + s * 4, 43, 34 + s * (4 + Math.sin(legA) * 15), 43 + Math.cos(legA) * 13, 3.6, 3.2, NAVY, { t: "cloth" }); });
      const fx = 34 + s * (4 + Math.sin(legA) * 16), fy = 43 + Math.cos(legA) * 14;
      part(() => { ell(fx, fy, 3.8, 3.4, BOOT, { t: "grain" }); });
      line(fx - 1.6, fy - 1, fx + 1.6, fy - 1, BOOT[11], 1); line(fx - 1.4, fy + 0.6, fx + 1.4, fy + 0.6, BOOT[11], 1);
      const hx = 34 + s * (7 + Math.cos(armA) * 17), hy = 31 + Math.sin(armA) * 17;
      const c = Math.cos(armA), n = Math.sin(armA);
      part(() => { seg(34 + s * 6, 31, hx - s * c * 3, hy - n * 3, 3.8, 3.2, RED, { t: "cloth" }); });
      part(() => {
        seg(hx - s * c * 3, hy - n * 3, hx - s * c * 2, hy - n * 2, 3.4, 3.4, "#fff4dc");
        ell(hx, hy, 3, 3, MITT, { t: "cloth" });
        ell(hx - s * 1, hy - 2.4, 1.3, 1.3, MITT);
      });
    }
    stamp(torso);
    stamp(head);
    for (const s of [-1, 1]) {
      const ex = 34 + s * 3.5;
      if (sw > 0.55) curve(ex - 1.4, 21.8, ex, 19.8, ex + 1.4, 21.8, LINE, 2);
      else { ell(ex, 21.6, 1, 1.3, LINE); glint(ex - 0.4, 21, "#ffffff", 1); }
    }
    curve(32.6, 24.8, 34, 27, 35.4, 24.8, "#a83848", 2);
    for (let k = 0; k < (fade ? 18 : 7); k++) {
      const x = 8 + (k * 17) % 53, y = 6 + ((k * 23 + t) % 48);
      glint(x, y, "#8cacdc", 2);
      if (k % 3 === 0) { glint(x + 1, y, "#ffffff", 2); glint(x, y + 1, "#8cacdc", 2); }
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
return snow_angel_hi;
},
function(){
const loft_bed_hi = (() => {
  // はしご付きロフトベッド　12fps・48コマ
  const SZ = 164, S = 72, DX = 1, DY = 5, N = 48, autoLine = true;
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

  const WOOD = R("a87c5c c8a07c e4c49c f4dcb8 fff0d6"), BLUE = R("2c4a8c 3e68b4 5a8cd8 84b0f0 b8d4ff");
  const SHADE = R("c8601c f08c28 ffb844 ffe078"), MATT = R("c4cce0 e4eaf6 ffffff"), PILLOW = R("d8a8b8 f4ccd8 ffe8ee");
  const SKIN = R("d8906c f4b890 ffd4b0"), HAIR = R("4a2a1c 6c3e28 94603c");
  const LINE = H("#251728");

  const under = bake(() => {
    part(() => {
      rect(10, 8, 3, 50, WOOD, { t: "woodv", b: -0.22 });
      rect(55, 8, 3, 50, WOOD, { t: "woodv", b: -0.22 });
    });
    part(() => {
      rect(17, 46, 25, 3, WOOD, { t: "wood" });
      rect(19, 49, 2, 11, WOOD, { t: "woodv", b: -0.16 });
      rect(38, 49, 2, 11, WOOD, { t: "woodv", b: -0.16 });
    });
    part(() => { rect(32, 43, 8, 3, "#e05860"); });
    part(() => { rect(33, 40, 7, 3, "#48a870"); });
    line(33.4, 40.4, 39, 40.4, "#7cd0a0", 1); line(32.4, 43.4, 39, 43.4, "#ff8c90", 1);
    for (const y of [41.6, 44.6]) line(34, y, 39.4, y, "#fff6e0", 1);
    part(() => { rect(29, 53, 10, 3, BLUE, { t: "cloth", r: 1.2 }); rect(30, 56, 2, 5, WOOD, { t: "woodv" }); rect(36, 56, 2, 5, WOOD, { t: "woodv" }); });
  });

  const lamp = bake(() => {
    part(() => { poly([[22, 35], [30, 35], [33, 41], [19, 41]], SHADE, { t: "cloth", bw: 2 }); });
    for (const x of [23.6, 26, 28.4]) line(x, 35.6, x + (x - 26) * 0.55, 40, SHADE[9], 1);
    rect(21, 40.4, 11, 1.2, H("#fff6b0"), { r: 0 });
  });

  const bed = bake(() => {
    part(() => { rect(7, 27, 54, 7, WOOD, { t: "wood", r: 1, bw: 2 }); });
    line(8, 27.2, 59, 27.2, WOOD[13], 2); line(12, 31, 40, 31, WOOD[5], 1);
    part(() => { rect(10, 20, 48, 7, MATT, { t: "cloth", r: 2, bw: 2 }); });
    part(() => { ell(17, 18, 8, 4.5, PILLOW, { t: "cloth" }); });
    part(() => { ell(19, 15, 6, 5.5, SKIN, { t: "soft", k: 0.7 }); });
    part(() => {
      ell(19, 12, 7, 4, HAIR, { t: "fur" });
      ell(14, 15, 3, 5, HAIR, { t: "fur" });
    });
    curve(14, 11, 18, 8.4, 24, 11, HAIR[10], 1);
    curve(17.4, 15.8, 19, 17, 20.6, 15.8, LINE, 1); curve(21.6, 15.8, 23, 17, 24.4, 15.8, LINE, 1);
    ell(17.6, 18, 1.1, 0.7, "#ff9490"); ell(23.2, 18, 1.1, 0.7, "#ff9490");
    curve(21, 19, 22, 19.8, 23, 19, "#a84850", 1);
  });

  const quilts = [];
  function quilt(br) {
    return quilts[br] || (quilts[br] = bake(() => {
      part(() => {
        poly([[24, 20 - br], [31, 16 - br], [43, 15 - br], [53, 18 - br], [59, 22], [59, 30], [24, 30], [22, 24]], BLUE, { t: "cloth", bw: 3.4 });
      });
      curve(31, 29, 32, 21 - br, 40, 17 - br, BLUE[3], 2);
      curve(46, 29, 45, 22 - br, 52, 20 - br, BLUE[3], 2);
      for (let x = 25; x < 58; x += 2.2) glint(x, 28.4, BLUE[12], 1);
      part(() => { poly([[23, 20 - br], [29, 17 - br], [29, 23 - br], [23, 25]], "#f6f8ff"); });
      line(25, 20.6 - br, 27, 23.4 - br, "#d8e0f4", 1);
      for (const [x, y] of [[34, 20], [43, 19], [51, 23], [38, 26], [47, 27]]) {
        const yy = y - (y < 25 ? br : 0);
        const star = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.8 : 2;
          star.push([x + Math.cos(a) * r, yy + Math.sin(a) * r]);
        }
        poly(star, "#ffd040");
        glint(x, yy, "#fff4a0", 2);
      }
    }));
  }

  const front = bake(() => {
    for (const x of [7, 57]) {
      part(() => { rect(x, 6, 5, 55, WOOD, { t: "woodv", r: 1.4, bw: 2 }); });
      part(() => { ell(x + 2, 6, 2.8, 2.8, WOOD, { t: "wood" }); });
    }
    part(() => {
      rect(12, 22, 30, 2, WOOD, { t: "wood" });
      rect(20, 24, 2, 4, WOOD, { t: "woodv" }); rect(30, 24, 2, 4, WOOD, { t: "woodv" });
    });
    part(() => { rect(12, 30, 45, 3, WOOD, { t: "wood" }); });
    part(() => {
      rect(43, 24, 3, 37, WOOD, { t: "woodv", r: 1 });
      rect(52, 24, 3, 37, WOOD, { t: "woodv", r: 1 });
    });
    for (let y = 36; y < 58; y += 7) {
      part(() => { rect(45, y, 8, 3, WOOD, { t: "wood", b: -0.06 }); });
      glint(45.4, y + 1.2, WOOD[2], 2); glint(52, y + 1.2, WOOD[2], 2);
    }
    for (const x of [9, 59]) for (const y of [29, 56]) { ell(x + 0.4, y, 0.8, 0.8, WOOD[3]); glint(x, y - 0.4, WOOD[13], 1); }
  });

  function scene(t, ph) {
    const br = Math.round(1.3 + 1.3 * Math.sin(ph * 2));
    const flick = [0, 0, 1, 0, 1, 1, 0, 0][t % 8];
    stamp(under);
    // 灯りのこぼれる光
    for (let k = 0; k < 22; k++) {
      const x = 16 + (k * 7) % 21, y = 42.6 + (k * 5) % 4 * 0.8 + flick * 0.6;
      if (x < 24 || x > 28) glint(x, y, k % 3 ? "#ffe078" : "#fff4b8", k % 4 ? 1 : 2);
    }
    part(() => { rect(25, 41 - flick, 2, 4 + flick, WOOD, { t: "woodv", b: -0.2 }); ell(26, 45, 4, 1.5, "#8a92aa"); });
    stamp(lamp, 0, -D(flick * 0.6));
    stamp(bed);
    stamp(quilt(br));
    stamp(front);
    const u = (t % 24) / 24;
    const zx = 27 + u * 8, zy = 10 - u * 5;
    const n = u > 0.5 ? 4 : 3;
    part(() => {
      line(zx, zy - n, zx + n, zy - n, "#8c74e8", 3);
      line(zx + n, zy - n, zx, zy, "#8c74e8", 3);
      line(zx, zy, zx + n, zy, "#8c74e8", 3);
    }, "#3c2c78");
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
return loft_bed_hi;
},
function(){
const dandelion_coffee_hi = (() => {
  // たんぽぽの根の珈琲　12fps・48コマ
  const SZ = 164, S = 74, DX = 4, DY = 1, N = 48, autoLine = true;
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

  const CER = R("8a6448 ac8460 cca880 e4c8a0 f6e4c4"), GLAZE = R("2c5a5c 3c7c78 56a094 84c4b0");
  const COF = R("2a120c 45200e 623018 8c4c24 c08048"), LEAF = R("1c5c28 2c8434 4cac40 84d05c");
  const YEL = R("c87c08 f0a810 ffd420 ffee60 fffab0"), ROOT = R("6c4428 94643c bc8c58 dcb47c");
  const WOOD = R("5e3a24 845230 a86c3c c88c50");

  const still = bake(() => {
    part(() => { ell(30, 59, 24, 4, WOOD, { t: "wood", k: 0.6 }); });
    part(() => { tube(44, 31, 58, 30, 53.6, 41, 2, 2, CER); tube(53.6, 41, 51, 50, 42, 49, 2, 2, CER, { b: -0.1 }); });
    part(() => {
      poly([[13, 27], [46, 27], [45, 52], [40, 58], [19, 58], [14, 52]], (v, px, py) => {
        const x = px / Z - DX, y = py / Z - DY;
        const s = 0.9 - Math.abs(x - 22) / 30 + (x > 43 ? (x - 43) * 0.05 : 0);
        const wave = y - (43.4 + Math.sin(x * 0.9) * 0.9);
        if (wave > 1.6) return tone(GLAZE, s + tex(5, px, py) * 0.3, px, py);
        if (wave > 0) return tone(CER, s - 0.22, px, py);
        const speck = WH[((py * 127 + px) & 16383)] > 0.955;
        return tone(CER, s + tex(7, px, py) * 0.6 - (speck ? 0.3 : 0), px, py);
      });
    });
    for (let x = 16; x < 45; x += 6) { ell(x, 48.4, 1.4, 1.4, CER, { b: 0.24 }); line(x + 2.4, 52, x + 3.6, 54, GLAZE[10], 1); }
    part(() => { ell(29.5, 27, 16.5, 5, CER, { k: 0.5, b: 0.14 }); });
    part(() => { ell(29.5, 27.5, 13.5, 3.5, COF, { k: 0.3 }); });
    ell(31, 28.5, 11, 2.2, COF, { k: 0.3, b: -0.18 });
    curve(19, 27, 22, 25, 30, 25, COF[9], 2);
    line(16.6, 32, 16.6, 41, "#fff8e8", 3); line(18.6, 33, 18.6, 35, "#fff8e8", 2);
    part(() => { poly([[44, 57], [53, 49], [52, 55], [61, 54], [54, 60], [58, 62], [46, 61]], LEAF, { t: "grain", bw: 1.4 }); });
    curve(45, 59, 51, 57, 58, 54.6, LEAF[2], 2); line(49, 58, 52, 52, LEAF[3], 1); line(50, 58.4, 56, 61, LEAF[3], 1);
    part(() => {
      seg(5, 55, 14, 60, 3, 1.8, ROOT, { t: "wood" });
      seg(14, 60, 25, 61, 1.8, 0.7, ROOT, { t: "wood" });
      seg(10, 58, 9, 63, 1, 0.5, ROOT);
      seg(16, 60, 20, 57, 1, 0.4, ROOT);
    });
    for (const [x, y] of [[7, 54.6], [11, 56.8], [15, 59]]) curve(x, y, x + 1.6, y + 1, x + 1.2, y + 3.4, ROOT[3], 1);
    curve(5, 57, 3, 60, 5, 62, ROOT[5], 1); curve(22, 61, 24, 63, 27, 62.4, ROOT[5], 1);
  });

  function scene(t, ph) {
    stamp(still);
    glint(23 + (t % 12 < 6 ? 0 : 1), 28, COF[12], 3); glint(36, 26, COF[11], 2); glint(34.6, 25.6, COF[10], 2);
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48, a = k * 2 + q * TAU;
      glint(30 + Math.cos(a) * 8, 27.6 + Math.sin(a) * 2, COF[9], 2);
    }
    const sway = Math.round(Math.sin(ph * 2));
    part(() => { tube(50, 58, 58, 52, 54 + sway, 45, 1, 0.7, LEAF); });
    const fx = 53 + sway, fy = 43;
    part(() => {
      for (let i = 0; i < 18; i++) {
        const a = i * Math.PI / 9;
        seg(fx, fy, fx + Math.cos(a) * 9, fy + Math.sin(a) * 7, 1, 0.4, YEL, { b: -0.04 });
      }
    });
    part(() => {
      for (let i = 0; i < 14; i++) {
        const a = i * TAU / 14 + 0.22;
        seg(fx, fy - 0.4, fx + Math.cos(a) * 6.4, fy - 0.4 + Math.sin(a) * 4.8, 0.9, 0.4, YEL, { b: 0.14 });
      }
      ell(fx, fy - 0.6, 3.8, 2.9, YEL, { t: "stone" });
    }, YEL[2]);
    for (let i = 0; i < 9; i++) { const a = i * 0.7; glint(fx + Math.cos(a) * 2.2, fy - 0.6 + Math.sin(a) * 1.6, YEL[2], 2); }
    glint(fx - 1.2, fy - 2, YEL[13], 2);
    for (let k = 0; k < 3; k++) {
      const x = 21 + k * 8;
      for (let y = 22; y > 7; y -= 0.45) {
        const s = x + 2.2 * Math.sin(y * 0.45 + ph * 2 + k * 2);
        if ((y * 2 + t + k * 9) % 24 < 15 && y > 9 + (k % 2) * 3) { glint(s, y, "#b8a8b4", 2); glint(s + 0.9, y, "#eee4ec", 2); }
      }
    }
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const x = 46 - q * 30 + Math.sin(q * 9 + k) * 5 + k * 3, y = 34 - q * 26;
      for (const [a, b] of [[-3, -1], [3, -1], [0, -4], [-1.6, -3], [1.6, -3], [-2.8, -2.8], [2.8, -2.8]]) {
        line(x, y - 0.4, x + a * 0.8, y - 0.4 + b * 0.8, "#c8d0e8", 1);
        glint(x + a, y + b, "#98a8d0", 2);
      }
      glint(x, y - 0.6, "#ffffff", 3);
      line(x, y, x + 0.4, y + 2.4, "#8c6c48", 2);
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
return dandelion_coffee_hi;
}
]);
