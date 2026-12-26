window.pixelBatch("5821-hi",[
function(){
const pecking_hens_hi = (() => {
  // つつきニワトリの板　12fps・48コマ
  const SZ = 164, S = 76, DX = 2, DY = -3, N = 48, autoLine = true;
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

  const WOOD = R("7a4420 9c5c2c c07c3c dca058 f0c47c");
  const HEN = [R("b89c88 dcc8b4 f4e8d8 fffaf0"), R("8a3c1c b45824 d87c30 f4a448"), R("a87818 d8a420 fcc830 ffe870")];
  const RED = R("a81c28 e03838 ff7060"), BALL = R("8c1c24 c02c30 ec4a40 ff8468 ffc0a0");
  const BEAK = R("c06c08 ffa818 ffd060"), LINE = H("#251728");

  const board = bake(() => {
    part(() => { seg(55, 42, 63, 49, 3.4, 3.4, WOOD, { t: "wood" }); ell(62, 49, 2.8, 2.8, WOOD, { t: "wood" }); });
    part(() => {
      ell(33, 43, 29, 10, WOOD, { t: "wood", b: -0.26, k: 0.5 });
      rect(4, 40, 59, 3, WOOD, { t: "wood", r: 0, bw: 0.3, b: -0.18 });
    });
    part(() => { ell(33, 39, 29, 10, WOOD, { t: "wood", k: 0.35, b: 0.04 }); });
    curve(10, 42, 22, 47, 40, 46, WOOD[5], 1); curve(16, 33, 30, 30, 50, 33, WOOD[5], 1);
    curve(5, 40, 9, 29.6, 33, 29.4, WOOD[12], 2);
    curve(10, 45.4, 33, 52, 56, 45.4, WOOD[10], 1);
    for (const [cx, cy] of [[31, 41], [34, 43], [37, 40], [29, 44], [33, 46], [35, 41.6], [31.6, 44.6], [38, 43]]) {
      ell(cx + 0.5, cy, 0.8, 0.6, "#ffe058"); glint(cx + 1.2, cy + 0.8, "#c88a18", 2);
    }
    for (const [x, y] of [[35, 37], [50, 46], [16, 46]]) ell(x, y, 8, 1.8, WOOD, { b: -0.24, k: 0.2 });
  });

  const hens = [[35, 33, 1, 0], [50, 42, -1, 1], [16, 42, 1, 2]];

  function hen(x, y, d, c, p) {
    const P = HEN[c];
    part(() => {
      poly([[x - d * 4, y - 3], [x - d * 11, y - 11 - p * 3], [x - d * 9.4, y - 7.6 - p * 2], [x - d * 12.4, y - 7 - p], [x - d * 10, y - 4], [x - d * 12, y - 2], [x - d * 5, y + 2]], P, { t: "grain", b: -0.14 });
      line(x - d * 5, y - 3, x - d * 10.4, y - 9.6 - p * 2.6, P[3], 1);
      line(x - d * 5, y - 1, x - d * 11, y - 5.6 - p, P[3], 1);
    });
    part(() => { ell(x - d, y - 2, 7, 5.5, P, { t: "grain" }); });
    part(() => { ell(x - d * 2, y - 2, 4.2, 2.8, P, { b: -0.1 }); });
    for (let i = 0; i < 3; i++) curve(x - d * (5 - i * 1.6), y - 1.6 + i * 0.3, x - d * (4 - i * 1.6), y + 0.8, x - d * (2.4 - i * 1.6), y - 1, P[3], 1);
    const hx = x + d * (5 + p * 4), hy = y - 11 + p * 11;
    part(() => { seg(x + d * 3, y - 3, hx, hy, 2.8, 2.4, P, { t: "grain" }); ell(hx, hy, 3.8, 3.6, P, { t: "grain" }); });
    part(() => { ell(hx - d, hy - 4.4, 1.4, 1.4, RED); ell(hx + d * 0.4, hy - 4.8, 1.2, 1.2, RED); ell(hx + d * 1.6, hy - 3.8, 1, 1, RED); });
    part(() => { poly([[hx + d * 3, hy - 1], [hx + d * 7, hy + 1 + p], [hx + d * 3, hy + 2]], BEAK, { bw: 0.8 }); });
    line(hx + d * 3.2, hy + 0.8, hx + d * 6, hy + 1 + p, BEAK[2], 1);
    ell(hx + d * 1.2, hy - 0.6, 0.9, 1, LINE); glint(hx + d * 1.2 - 0.3, hy - 1.1, "#ffffff", 1);
    ell(hx + d * 2.2, hy + 3, 0.8, 1.2, RED);
    for (const fx of [x - 1, x + 2]) {
      line(fx, y + 3, fx, y + 5.2, "#c87010", 2);
      line(fx, y + 5.2, fx + d * 1.6, y + 5.6, "#c87010", 1);
    }
    if (p > 0.85) sparkle(x + d * 14, y + 4, 1.4, "#ffe058");
  }

  function scene(t, ph) {
    const a = ph * 2;
    const bx = 33 + Math.cos(a) * 11, by = 56 + Math.sin(a) * 3;
    stamp(board);
    for (const x of [14, 33, 52]) line(x, x === 33 ? 52 : 50, bx, by, "#8a6a48", 2);
    hens.forEach(([x, y, d, c], i) => {
      const v = Math.max(0, Math.cos(a - i * Math.PI * 2 / 3));
      hen(x, y, d, c, v > 0.55 ? (v - 0.55) / 0.45 : 0);
    });
    part(() => { ell(bx, by, 6, 6, BALL, { t: "wood" }); });
    ell(bx - 2.2, by - 2.4, 1.4, 1.2, "#ffffff");
    glint(bx + 2.4, by + 2.4, BALL[11], 2);
    rect(bx - 1.6, by - 7, 3.4, 2, WOOD, { r: 0.6 });
    for (let k = 1; k <= 4; k++) glint(33 + Math.cos(a - k * 0.28) * 11, 62.4 + Math.sin(a - k * 0.28), "#c8a888", k < 3 ? 2 : 1);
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
return pecking_hens_hi;
},
function(){
const jai_alai_hi = (() => {
  // 曲がった籠のハイアライ　12fps・48コマ
  const SZ = 164, S = 74, DX = 3, DY = 3, N = 48, autoLine = true;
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

  const WALL = R("1c5444 287058 388c6c 50a880"), SKIN = R("a86844 cc8c60 e8ac7c f8c898");
  const SHIRT = R("b0b8d0 d4dcec f4f8ff ffffff"), RED = R("8c1828 c02834 e84848 ff7c6c");
  const CANE = R("6c3c14 985c1c c4842c e8ac48 ffd478"), FLOOR = R("a87048 cc9460 e8b880");
  const BALL = R("a89c7c d8ccac fffae8 ffffff"), HAIR = R("2c160c 4a2818 6c4026");
  const LINE = H("#251728");

  const court = bake(() => {
    part(() => { poly([[53, 5], [59, 5], [63, 9], [63, 59], [53, 59]], WALL, { t: "stone", bw: 1 }); });
    rect(59, 8, 4, 50, WALL, { t: "stone", b: -0.32, r: 0, bw: 0.4 });
    for (let y = 12; y < 58; y += 7) line(53, y, 58.6, y, WALL[3], 1);
    rect(53, 40, 6, 2, "#f4f8ff"); rect(53, 16, 6, 1, WALL[11]); rect(53, 5, 6, 2, WALL[11]);
    part(() => { rect(3, 60, 61, 3, FLOOR, { t: "wood", r: 0.6 }); });
    for (let x = 12; x < 60; x += 10) line(x, 60, x - 1, 62.6, FLOOR[3], 1);
  });

  function scene(t, ph) {
    const u = t % 16;
    const fly = u < 8 ? u / 8 : (16 - u) / 8;
    const swing = u < 2 ? 1 : u < 4 ? 0.6 : u > 13 ? (u - 13) / 3 * -0.6 : 0;
    stamp(court);
    const lx = Math.round(swing * 2);
    part(() => { seg(17 + lx, 44, 10, 57, 3.6, 2.8, SHIRT, { t: "cloth" }); });
    part(() => { seg(22 + lx, 44, 28, 57, 3.6, 2.8, SHIRT, { t: "cloth" }); });
    line(16 + lx, 47, 11, 55.6, SHIRT[3], 1); line(23 + lx, 47, 27.4, 55.6, SHIRT[3], 1);
    part(() => { ell(9, 59, 4.5, 2.2, SHIRT, { b: 0.1 }); ell(30, 59, 4.5, 2.2, SHIRT, { b: 0.1 }); });
    line(5.4, 60.4, 12.6, 60.4, "#c02834", 2); line(26.4, 60.4, 33.6, 60.4, "#c02834", 2);
    part(() => { seg(17 + lx, 33, 8, 39 - swing * 4, 3, 2.4, SKIN, { t: "soft" }); });
    part(() => { poly([[14 + lx, 28], [25 + lx, 28], [26 + lx, 44], [14 + lx, 44]], RED, { t: "cloth", bw: 2.6 }); });
    rect(14 + lx, 41, 13, 3, SHIRT, { t: "cloth", r: 0.4 });
    rect(19 + lx, 41.2, 3, 2.6, H("#e8ac48"), { r: 0.4 });
    line(16 + lx, 30, 23 + lx, 40, SHIRT[10], 3); line(17.4 + lx, 30, 24.4 + lx, 40, SHIRT[4], 1);
    part(() => { ell(20 + lx, 19, 8, 8, SKIN, { t: "soft", k: 0.8 }); });
    part(() => {
      ell(20 + lx, 13, 9, 4, RED, { t: "cloth" });
      rect(23 + lx, 15, 8, 2.2, RED, { r: 0.8, b: -0.1 });
    });
    ell(20 + lx, 9.6, 1.2, 0.8, RED[11]);
    part(() => { poly([[11 + lx, 17], [14.4 + lx, 17], [13 + lx, 24]], HAIR, { t: "fur", bw: 0.8 }); });
    ell(17.6 + lx, 20.4, 1.4, 1.8, SKIN, { b: -0.14 });
    ell(24 + lx, 20.4, 1.1, 1.6, LINE); glint(23.6 + lx, 19.4, "#ffffff", 2);
    line(22 + lx, 17, 25.6 + lx, 18, HAIR[5], 2);
    curve(27.4 + lx, 19.4, 28.6 + lx, 21.6, 27 + lx, 22.4, SKIN[4], 1);
    line(24 + lx, 24.4, 26 + lx, 24, "#8c3830", 2);
    const sx = 24 + lx, sy = 32;
    const ang = swing > 0 ? -0.35 - swing * 0.75 : -0.35 - swing * 1.2;
    const ex = sx + Math.cos(ang * 0.6 + 0.3) * 9, ey = sy + Math.sin(ang * 0.6 + 0.3) * 9;
    part(() => { seg(sx, sy, ex, ey, 3.2, 2.6, SKIN, { t: "soft" }); });
    part(() => { seg(sx, sy, sx + (ex - sx) * 0.4, sy + (ey - sy) * 0.4, 3.6, 3.4, RED, { t: "cloth" }); });
    const c = Math.cos(ang), s = Math.sin(ang);
    const rot = (a, b) => [ex + a * c - b * s, ey + a * s + b * c];
    part(() => {
      poly([rot(-3, -3), rot(5, -2), rot(11, -3), rot(17, -8), rot(19, -13), rot(21, -7), rot(17, 0), rot(10, 4), rot(1, 3), rot(-3, 2)], CANE, { t: "grain", bw: 1.6 });
    });
    for (let k = 0; k < 7; k++) {
      const p = rot(1.6 + k * 2.5, 2.2 - k * 0.42), q = rot(3.6 + k * 2.5, -2 - k * 1.02);
      line(p[0], p[1], q[0], q[1], CANE[3], 1);
      line(p[0] + 0.5, p[1], q[0] + 0.5, q[1], CANE[11], 1);
    }
    const g1 = rot(-1, -3), g2 = rot(-0.6, 2.6);
    line(g1[0], g1[1], g2[0], g2[1], "#f4f8ff", 3);
    const tip = rot(14, -2);
    const bx = u < 1 || u > 15 ? tip[0] : tip[0] + (50 - tip[0]) * fly;
    const by = u < 8 ? tip[1] + (24 - tip[1]) * fly : 24 + (tip[1] - 24) * (1 - fly) - Math.sin((1 - fly) * Math.PI) * 8;
    const dir = u < 8 ? -1 : 1;
    if (u > 1 && u !== 8) {
      for (let k = 1; k <= 6; k++) {
        const d = dir * (1.6 + k * 1.3), dy = u < 8 ? k * 0.45 : -k * 0.2;
        glint(bx + d, by + dy, k < 4 ? "#e8dcb8" : "#c8b890", k < 3 ? 3 : 2);
      }
    }
    part(() => { ell(bx, by, 2.6, 2.6, BALL, { t: "stone" }); });
    curve(bx - 2, by - 0.6, bx, by + 1, bx + 2, by - 0.6, "#c02834", 1);
    if (u >= 8 && u < 11) {
      for (let k = 0; k < 6; k++) {
        const a = Math.PI * 0.5 + k * Math.PI / 5, d = 4 + (u - 8) * 2;
        line(52 + Math.cos(a) * d, 24 + Math.sin(a) * d, 52 + Math.cos(a) * (d + 2), 24 + Math.sin(a) * (d + 2), k % 2 ? "#ffe058" : "#ffb428", 2);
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
return jai_alai_hi;
},
function(){
const kulfi_hi = (() => {
  // 棒つき濃厚クルフィ　12fps・48コマ
  const SZ = 164, S = 74, DX = 1, DY = 2, N = 48, autoLine = true;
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

  const ICE = R("c89848 e4bc68 f4d688 ffeaac fff8d4"), PIST = R("3c6c1c 5c9428 8cc040 bce468");
  const STICK = R("8c5c30 b88448 dcac6c f4d094"), SAFF = R("b05c14 d87028 f0a040 ffd080");
  const C0 = H("#78b4e4"), C1 = H("#b4e0fc"), C2 = H("#5c9cd0");

  const pop = bake(() => {
    part(() => { seg(27, 48, 20, 61, 3, 3, STICK, { t: "woodv" }); });
    part(() => {
      poly([[38, 5], [41, 6], [46, 16], [50, 29], [50, 42], [44, 50], [34, 52], [23, 48], [20, 43], [24, 30], [30, 16], [35, 7]], (v, px, py, u, w) => {
        const x = px / Z - DX, y = py / Z - DY, mid = 37 - (y - 30) * 0.08;
        let s = 0.8 - (x - mid) / 28 - (y - 28) / 140 + tex(5, u, w) * 0.34;
        if (((x + y * 0.5) % 9 + 9) % 9 < 1) s -= 0.07;
        return tone(ICE, s, px, py);
      }, { bw: 3.4 });
    });
    curve(34, 13, 29, 24, 26, 39, ICE[13], 3); curve(36.4, 12, 34, 18, 32.6, 22, ICE[12], 2);
    curve(40, 17, 45, 30, 45, 40, ICE[4], 2);
    part(() => { ell(34, 48, 13, 3, ICE, { t: "grain", b: -0.04 }); }, ICE[2]);
    curve(23, 46.8, 34, 50.6, 45, 46.8, ICE[12], 1);
    const nuts = [[37, 9, 2], [33, 17, 1], [42, 20, 2], [36, 25, 1], [29, 31, 2], [44, 32, 1], [38, 36, 2], [32, 41, 1], [46, 42, 2], [27, 43, 1], [40, 46, 1], [39, 14, 1]];
    nuts.forEach(([x, y, s], i) => {
      const w = 0.7 + s * 0.5, d = (i % 3 - 1) * 0.5;
      ell(x + 0.9, y + 0.9, w, w * 0.8, ICE[3]);
      poly([[x - w + 0.5, y], [x + 0.5 + d, y - w * 0.8], [x + w + 0.5, y + d], [x + 0.5 - d, y + w * 0.8]], PIST, { bw: 0.7, t: "grain" });
      glint(x, y - 0.4, PIST[12], 1);
    });
    for (const [x, y] of [[31, 23], [40, 29], [25, 38], [35, 33], [43, 25], [33, 45], [41, 40]]) {
      curve(x, y, x + 1, y - 0.8, x + 2.2, y + 0.4, SAFF[5], 2);
      glint(x + 2.4, y + 0.8, SAFF[9], 1);
    }
  });

  function scene(t, ph) {
    const by = Math.round(Math.sin(ph * 2));
    stamp(pop, 0, D(by));
    for (let i = 0; i < 9; i++) {
      if ((t + i * 7) % 24 < 8) glint(27 + (i * 11) % 19, 14 + (i * 17) % 32 + by, "#ffffff", 2);
    }
    const u = t % 48;
    const slide = u < 24 ? u / 24 : 1;
    const dyy = 37 + slide * 8 + by;
    if (u < 30) {
      part(() => { tube(25, 37 + by, 22, 41 + by, 23, dyy, 0.6, 1, ICE, { b: 0.14 }); ell(23, dyy + 1, 1.5 + slide, 2 + slide, ICE, { b: 0.12 }); }, ICE[1]);
      glint(22, dyy, "#ffffff", 3);
    } else {
      curve(25, 37 + by, 22, 41 + by, 23, 45 + by, ICE[10], 2);
      const q = (u - 30) / 12;
      if (q < 1) {
        const y = 47 + q * q * 13;
        part(() => { ell(22, y, 2, 2.4, ICE, { b: 0.12 }); poly([[20, y - 0.6], [22, y - 5], [24, y - 0.6]], ICE, { b: 0.2, bw: 0.6 }); }, ICE[1]);
        glint(21.2, y - 0.8, "#ffffff", 2);
      } else {
        part(() => { ell(22, 61, 4 + (u - 42) * 0.3, 1.2, ICE, { b: 0.14 }); }, ICE[1]);
        glint(20.6, 60.6, "#ffffff", 2);
      }
    }
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      const x = 35 + side * (19 + Math.sin(q * Math.PI) * 3), y = 50 - q * 30;
      const len = 4 + Math.sin(q * Math.PI) * 7;
      for (let j = 0; j < len; j += 0.45) {
        const sx = x + 2.2 * Math.sin((y - j) * 0.55 + k);
        glint(sx, y - j, C0, 2); glint(sx + 0.8, y - j, j % 3 < 2 ? C1 : C2, j > len - 1.4 ? 1 : 2);
      }
    }
    if (t % 24 < 8) sparkle(15, 18, t % 24 < 4 ? 3 : 2, "#8cd0ff");
    if ((t + 12) % 24 < 8) sparkle(53, 13, 2, "#8cd0ff");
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
return kulfi_hi;
},
function(){
const clouded_leopard_hi = (() => {
  // 雲模様のウンピョウ　12fps・48コマ
  const SZ = 164, S = 76, DX = 4, DY = 0, N = 48, autoLine = true;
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

  const FUR = R("8c6030 ac8044 cca45c e4c47c f4dca0"), SPOT = R("5c3820 7c5028 98683a");
  const PALE = R("d0bc98 eadcbc fcf4dc"), BARK = R("4a2c1c 6c4428 8c5c34 ac7c48");
  const LEAF = R("1c5c30 2c8438 50ac44 90d460");
  const INK = H("#3a2420"), LINE = H("#251728");

  // 縁が黒く中が濃い雲形の斑
  function spot(x, y, rx, ry) {
    ell(x, y, rx, ry, INK);
    ell(x - rx * 0.5, y + ry * 0.45, rx * 0.5, ry * 0.45, INK);
    ell(x - 0.8, y - 0.3, rx - 1.1, ry - 1, SPOT, { t: "fur", k: 0.3 });
    curve(x + rx * 0.5, y - ry, x + rx + 1, y - ry * 0.4, x + rx + 0.4, y + ry * 0.5, FUR[11], 1);
  }

  const trunk = bake(() => {
    part(() => {
      seg(4, 47, 63, 44, 4.5, 3.8, BARK, { t: "wood" });
      seg(12, 47, 7, 58, 2.4, 1.2, BARK, { t: "woodv" });
      seg(56, 44, 62, 35, 2, 1, BARK);
    });
    for (const [a, b, c, d] of [[10, 48, 24, 48], [30, 46.6, 40, 46], [48, 46, 58, 45.4], [14, 50, 22, 50.4]]) curve(a, b, (a + c) / 2, b + 1.4, c, d, BARK[2], 1);
    curve(8, 44.6, 13, 43.6, 18, 44, BARK[11], 2);
    ell(5, 47, 2, 3.6, BARK, { b: 0.24 }); ell(5, 47, 0.9, 1.8, BARK[4]);
    for (const [x, y, s] of [[7, 59, 1], [62, 34, -1], [59, 51, 1]]) {
      part(() => { ell(x, y - 1, 3.6, 2.3, LEAF); ell(x + s * 2, y + 2, 2.6, 1.9, LEAF); });
      line(x - 2.4, y - 0.6, x + 2.4, y - 1.6, LEAF[11], 1); line(x + s, y + 2.4, x + s * 3.6, y + 1.6, LEAF[11], 1);
    }
  });

  const bodies = [];
  function torso(br) {
    const id = br ? 1 : 0;
    return bodies[id] || (bodies[id] = bake(() => {
      part(() => { ell(36, 33 - br * 0.5, 18, 11 + br * 0.5, FUR, { t: "fur" }); ell(48, 36, 10, 9, FUR, { t: "fur" }); });
      clip(() => {
        ell(33, 43, 14, 3, PALE, { t: "fur" });
        spot(37, 26 - br, 4.5, 3.5); spot(47, 27 - br, 4.5, 4); spot(55, 35, 3.5, 4.5); spot(40, 35, 4.5, 3.5); spot(49, 41, 4, 3); spot(31, 33, 2.5, 2.5);
        for (const [x, y] of [[43, 31], [52, 29], [33, 25], [45, 40], [56, 42], [34, 39]]) ell(x, y, 1.1, 0.8, INK);
      });
    }));
  }

  const head = bake(() => {
    const hx = 19, hy = 30;
    for (const s of [-1, 1]) {
      part(() => { ell(hx + s * 10, hy - 10, 4.5, 4.5, FUR, { t: "fur" }); });
      ell(hx + s * 10, hy - 10, 2.6, 2.6, INK);
      ell(hx + s * 10, hy - 9.4, 1.2, 1.4, "#d89090");
    }
    part(() => {
      ell(hx, hy, 13.5, 11.5, FUR, { t: "fur" });
      for (const s of [-1, 1]) poly([[hx + s * 11, hy + 1], [hx + s * 16, hy + 7], [hx + s * 12, hy + 6.6], [hx + s * 12.6, hy + 9.4], [hx + s * 7, hy + 9]], FUR, { t: "fur", bw: 0.8 });
    });
    curve(hx - 2, hy - 11, hx - 1.6, hy - 8, hx - 3, hy - 5.4, INK, 2); curve(hx + 2, hy - 11, hx + 1.6, hy - 8, hx + 3, hy - 5.4, INK, 2);
    line(hx, hy - 10, hx, hy - 7.4, INK, 2);
    for (const s of [-1, 1]) {
      curve(hx + s * 13.4, hy + 0.4, hx + s * 11, hy + 1, hx + s * 8, hy + 2, INK, 2);
      curve(hx + s * 12.4, hy + 4, hx + s * 11, hy + 4.2, hx + s * 9, hy + 5, INK, 2);
      ell(hx + s * 7.4, hy - 6, 1.1, 0.9, INK);
      ell(hx + s * 5.5, hy - 1, 3.6, 3.1, PALE, { b: 0.1, k: 0.3 });
    }
    ell(hx, hy + 5, 7, 4.5, PALE, { t: "fur" });
  });

  const fore = bake(() => {
    part(() => { seg(27, 39, 20, 45, 4, 3.5, FUR, { t: "fur" }); ell(19, 45, 4.5, 3, PALE, { t: "fur" }); });
    for (const x of [17, 20]) line(x, 45.4, x, 47.4, INK, 1);
    ell(25, 40.6, 1.6, 1.2, INK); ell(22.6, 42.4, 1, 0.8, INK);
  });
  const rear = bake(() => {
    part(() => { seg(44, 39, 36, 45, 4.5, 3.5, FUR, { t: "fur" }); ell(35, 45, 4.5, 3, PALE, { t: "fur" }); });
    for (const x of [33, 36]) line(x, 45.4, x, 47.4, INK, 1);
    ell(41, 41, 1.6, 1.2, INK); ell(38.6, 43, 1, 0.8, INK);
  });

  function scene(t, ph) {
    const sway = Math.sin(ph * 2);
    const breathe = Math.round(0.6 + 0.6 * Math.sin(ph * 3));
    const yawn = t >= 18 && t < 34 ? Math.min(1, Math.min(t - 17, 34 - t) / 5) : 0;
    stamp(trunk);
    stamp(torso(breathe));
    const tail = q => [53 + Math.sin(q * 2.4) * 6 + sway * 5 * q * q, 37 + q * 23 - q * q];
    part(() => {
      let ax = 53, ay = 37;
      for (let k = 1; k <= 7; k++) {
        const [x, y] = tail(k / 7);
        seg(ax, ay, x, y, 3.8, 3.8, FUR, { t: "fur" });
        ax = x; ay = y;
      }
    });
    clip(() => {
      for (const q of [0.3, 0.5, 0.68, 0.85]) {
        const [x, y] = tail(q);
        curve(x - 4.4, y - 1.4, x, y + 1.4, x + 4.4, y - 0.4, INK, 5);
        line(x - 3, y + 1.8, x + 3, y + 2.2, FUR[3], 1);
      }
      const [x] = tail(1);
      ell(x, 60, 4.2, 3.6, INK);
    });
    stamp(rear);
    const lift = Math.round(yawn * 2), hx = 19, hy = 30 - lift;
    stamp(head, 0, -D(lift));
    for (const s of [-1, 1]) {
      const ex = hx + s * 5.5, ey = hy - 1;
      if (yawn > 0.3 || (t >= 42 && t < 45)) curve(ex - 2.4, ey, ex, ey + 2.4, ex + 2.4, ey, LINE, 2);
      else {
        ell(ex, ey, 2.7, 2.6, LINE);
        ell(ex, ey, 2, 2, "#c88c18");
        ell(ex, ey + 0.4, 1.6, 1.4, "#f4cc40");
        ell(ex, ey, 0.5, 1.8, LINE);
        glint(ex - 1, ey - 1, "#ffffff", 2);
      }
      curve(ex - s * 3, ey - 3, ex, ey - 4.2, ex + s * 3.4, ey - 2.4, INK, 1);
    }
    poly([[hx - 2.4, hy + 2], [hx + 2.4, hy + 2], [hx, hy + 4.4]], "#d46c74");
    line(hx - 1.4, hy + 2.4, hx + 0.6, hy + 2.4, "#f0a0a8", 1);
    line(hx, hy + 3.8, hx, hy + 5, "#8c3c48", 2);
    if (yawn > 0) {
      const mh = 1 + yawn * 3.5;
      part(() => { ell(hx, hy + 6 + yawn * 2, 3 + yawn * 2, mh, "#6c1c34"); });
      ell(hx, hy + 7 + yawn * 3, 2 + yawn, mh * 0.35, "#f0748c");
      if (yawn > 0.5) {
        for (const s of [-1, 1]) {
          poly([[hx + s * 3 - 0.8, hy + 4.6], [hx + s * 3 + 0.8, hy + 4.6], [hx + s * 3, hy + 7.4]], "#ffffff");
          poly([[hx + s * 2 - 0.6, hy + 9.8 + yawn], [hx + s * 2 + 0.6, hy + 9.8 + yawn], [hx + s * 2, hy + 7.8 + yawn]], "#ffffff");
        }
      }
    } else {
      curve(hx - 3, hy + 6, hx - 1, hy + 7.4, hx, hy + 5, INK, 1); curve(hx + 3, hy + 6, hx + 1, hy + 7.4, hx, hy + 5, INK, 1);
    }
    for (const s of [-1, 1]) {
      for (const [a, b] of [[4.4, 5], [5.8, 5.8], [4.6, 6.6]]) glint(hx + s * a, hy + b, INK, 1);
      curve(hx + s * 6, hy + 4, hx + s * 11, hy + 2.2, hx + s * 17, hy + 2, "#fffaf0", 1);
      curve(hx + s * 6, hy + 5.4, hx + s * 11, hy + 5, hx + s * 16.6, hy + 4.8, "#fffaf0", 1);
      curve(hx + s * 6, hy + 6.4, hx + s * 11, hy + 6, hx + s * 15, hy + 7.6, "#fffaf0", 1);
    }
    stamp(fore);
    if (yawn > 0.6) {
      line(35.4, 17, 37.4, 15, "#8ca8e0", 2); line(36.6, 18.4, 39.4, 17.4, "#8ca8e0", 2);
      sparkle(39, 12, 1.4, "#8ca8e0", "#c8dcff");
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
return clouded_leopard_hi;
},
function(){
const weapon_wheel_hi = (() => {
  // 武器の円形選択盤　12fps・48コマ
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

  const BASE = R("23284c 323a68 465088 5c68a8"), HOT = R("b86c08 e89c14 ffc830 ffe880");
  const GOLD = R("8a5412 c0851c eeb42c ffdc5c fff6ae"), STEEL = R("6c7890 a4b0c8 dce4f4 ffffff");
  const WOOD = R("6c3818 985424 c47c38 e4a458"), BOMB = R("14101e 2a2638 46415c 6c6888");
  const ORB = R("5a2cb0 8c54e8 c49cff f4e8ff"), GEM = R("1c5c9c 2a86cc 55bdf0 cdefff");
  const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];

  // 扇形の区画（明暗と石目、金の外縁と鋲）
  function sectorArt(i, on) {
    return bake(() => {
      const [dx, dy] = dirs[i], C = on ? HOT : BASE;
      part(() => {
        for (let py = Math.round(Y(4)); py <= Y(64); py++) {
          for (let px = Math.round(X(4)); px <= X(64); px++) {
            const ax = (px + 0.5) / Z - DX - 0.5 - 34, ay = (py + 0.5) / Z - DY - 0.5 - 34, r = Math.hypot(ax, ay);
            const along = ax * dx + ay * dy, across = Math.abs(ax * dy - ay * dx);
            if (r > 27.4 || r < 6.6 || along - across < 0.8) continue;
            const light = (ax + ay) / 54;
            let col;
            if (r > 24.6) col = tone(GOLD, 0.62 - light * 0.8 + (r > 26.6 ? -0.2 : r > 26 ? 0.2 : r < 25.2 ? -0.24 : 0) + tex(6, px, py) * 0.6, px, py);
            else if (r > 23.6) col = C[1];
            else {
              let v = 0.54 - light * 0.56 + (r > 22.4 ? 0.22 : 0) + tex(5, px, py) * 0.24;
              if (along - across < 1.8) v += ax * dy - ay * dx > 0 ? -0.22 : 0.2;
              if (r > 8.6 && r < 9.4) v += 0.2;
              col = tone(C, v, px, py);
            }
            put(px, py, col);
          }
        }
      });
      for (const a of [-0.55, 0, 0.55]) {
        const b = Math.atan2(dy, dx) + a;
        ell(34 + Math.cos(b) * 26, 34 + Math.sin(b) * 26, 0.9, 0.9, GOLD, { b: 0.16 });
      }
    });
  }

  const icons = [
    // 剣
    (x, y) => {
      part(() => { poly([[x + 6, y - 7], [x + 7, y - 6], [x + 6, y - 3], [x - 1, y + 4], [x - 4, y + 1], [x + 3, y - 6]], STEEL, { t: "metal", bw: 1.4 }); });
      line(x + 5.4, y - 5.4, x - 1.6, y + 1.6, "#ffffff", 1); line(x + 5.8, y - 4.6, x - 1, y + 2.2, STEEL[3], 1);
      part(() => {
        seg(x - 6, y - 1, x + 1, y + 6, 1.3, 1.3, GOLD);
        seg(x - 3, y + 3, x - 6, y + 6, 1.2, 1.2, WOOD, { t: "wood" });
        ell(x - 6, y + 6, 1.6, 1.6, GOLD);
      });
      ell(x - 2.6, y + 2.6, 0.9, 0.9, "#e83c48");
    },
    // 弓と矢
    (x, y) => {
      part(() => { tube(x - 3, y - 8, x + 9, y, x - 3, y + 8, 1.2, 1.2, WOOD, { t: "wood" }); });
      line(x - 3, y - 8, x - 3, y + 8, "#f4f8ff", 1);
      part(() => {
        line(x - 7, y, x + 5, y, STEEL[9], 2);
        poly([[x + 4, y - 2.4], [x + 8.6, y], [x + 4, y + 2.4]], STEEL, { bw: 0.8 });
        for (const s of [-1, 1]) poly([[x - 7.6, y + s * 2.4], [x - 5.4, y + s * 2.4], [x - 4, y], [x - 6.2, y]], "#ff6c60");
      });
      rect(x + 1.6, y - 1.6, 1.6, 3.2, GOLD, { r: 0.4 });
    },
    // 杖
    (x, y) => {
      part(() => { seg(x - 8, y + 4, x + 1, y - 1, 1.4, 1.4, WOOD, { t: "wood" }); });
      part(() => { tube(x, y - 1, x - 1, y - 7, x + 4, y - 7, 0.9, 0.3, GOLD); tube(x + 2, y + 2, x + 9, y + 2, x + 9, y - 4, 0.9, 0.3, GOLD); });
      part(() => { ell(x + 4, y - 2, 4, 4, ORB, { t: "soft" }); });
      curve(x + 2.4, y - 0.4, x + 5.6, y + 0.4, x + 6.4, y - 2.6, ORB[9], 1);
      glint(x + 2.6, y - 3.6, "#ffffff", 3);
    },
    // 爆弾
    (x, y) => {
      part(() => { ell(x - 1, y + 2, 6, 6, BOMB, { t: "soft", b: 0.04 }); });
      ell(x - 3.4, y - 0.6, 1.4, 1.2, "#c8c4e0"); glint(x - 3.8, y - 1.2, "#ffffff", 2);
      part(() => { rect(x + 1, y - 5, 4, 3, STEEL, { t: "metal", r: 0.6 }); });
      curve(x + 3, y - 5.4, x + 4, y - 9, x + 6, y - 8, WOOD[11], 2);
    }
  ];
  const art = [];
  const sectorOf = (i, on) => art[i * 2 + on] || (art[i * 2 + on] = sectorArt(i, on));
  const iconArt = [0, 1, 2, 3].map(i => bake(() => icons[i](34 + dirs[i][0] * 17, 34 + dirs[i][1] * 17)));
  for (let i = 0; i < 4; i++) sectorOf(i, 0);

  const hub = bake(() => {
    part(() => { ell(34, 34, 7.5, 7.5, GOLD, { t: "metal" }); });
    for (let k = 0; k < 8; k++) glint(34 + Math.cos(k * Math.PI / 4) * 6, 34 + Math.sin(k * Math.PI / 4) * 6, GOLD[2], 2);
    part(() => { ell(34, 34, 4.5, 4.5, GEM, { t: "soft" }); });
    curve(31.6, 35.6, 34, 38, 36.6, 35.6, GEM[10], 1);
    glint(32.2, 32, "#ffffff", 3);
  });

  function scene(t) {
    const sel = Math.floor(t / 12) % 4;
    const u = t % 12;
    const pop = u < 1 ? 1 : u < 2 ? 3 : u < 10 ? 2 : 1;
    const sector = i => {
      const on = i === sel ? 1 : 0;
      const [dx, dy] = dirs[i];
      const ox = on ? dx * pop : 0, oy = on ? dy * pop : 0;
      stamp(sectorOf(i, on), D(ox), D(oy));
      stamp(iconArt[i], D(ox), D(oy));
      if (i === 3) sparkle(34 - 17 + 6 + ox, 34 - 8 + oy, t % 4 < 2 ? 2 : 1, "#ff8c18", "#fff6a0");
      if (on && u > 1) sparkle(34 + dx * 22 + ox + dy * 10, 34 + dy * 22 + oy - dx * 10, u % 4 < 2 ? 2 : 1, "#fff09a");
    };
    for (let i = 0; i < 4; i++) if (i !== sel) sector(i);
    sector(sel);
    stamp(hub);
    const [dx, dy] = dirs[sel];
    part(() => { poly([[34 + dx * 10.4, 34 + dy * 10.4], [34 + dx * 6 + dy * 3, 34 + dy * 6 - dx * 3], [34 + dx * 6 - dy * 3, 34 + dy * 6 + dx * 3]], "#fff6ae"); });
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
return weapon_wheel_hi;
},
function(){
const ornate_scabbard_hi = (() => {
  // 宝石を散らした剣の鞘　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const x0 = 47, y0 = 12, x1 = 14, y1 = 56;
  const at = (t, s) => [lerp(x0, x1, t) + 0.8 * s, lerp(y0, y1, t) + 0.6 * s];
  const blue = P(NAVY, (x, y) => {
    const lea = (hs(x >> 1, y >> 1) - 0.5) * 0.12 + (nz(x * 3, y * 3) - 0.5) * 0.14;
    return lea;
  }, 0.02, 1.05);
  const metal = P(BRASS, T.metal, 0.02, 1.1);
  const sheath = bake(() => {
    layer(() => seg(x0, y0, x1, y1, 6, 4.2, blue));
    // 縁取りの金線
    for (const s of [-4.8, 4.8]) {
      const a = at(0.07, s), b = at(0.9, s * 0.74);
      line(a[0], a[1], b[0], b[1], BRASS[s < 0 ? 8 : 12], 1);
    }
    // 唐草の蔓と葉
    for (let k = 0; k <= 260; k++) {
      const t = 0.09 + 0.78 * k / 260, w = 4 * Math.sin(t * 44);
      const p = at(t, w);
      line(p[0], p[1], p[0], p[1], BRASS[w < 0 ? 14 : 11], 2);
      if (k % 26 === 9) {
        for (const d of [-1, 1]) {
          const q = at(t + 0.012 * d, -w * 0.9);
          ell(q[0], q[1], 0.7, 0.5, metal);
          const c = at(t + 0.03 * d, -w * 0.45);
          line(q[0], q[1], c[0], c[1], BRASS[9], 1);
        }
      }
    }
    const band = (t, len, r) => layer(() => {
      const a = at(t, 0), b = at(t + len, 0);
      seg(a[0], a[1], b[0], b[1], r, r, metal);
      for (const u of [0.18, 0.82]) {
        const m = at(t + len * u, -r * 0.92), n = at(t + len * u, r * 0.92);
        line(m[0], m[1], n[0], n[1], BRASS[4], 1);
      }
      for (let s = -r + 1.6; s < r - 0.8; s += 1.8) {
        const c = at(t + len * 0.5, s);
        ell(c[0], c[1], 0.55, 0.55, BRASS[s < 0 ? 15 : 11]);
      }
    });
    band(0.0, 0.07, 6.5);
    band(0.39, 0.06, 6);
    band(0.89, 0.11, 4.6);
    layer(() => { ell(50, 9, 5.5, 4, metal); ell(50.5, 8.5, 2.8, 1.7, BRASS[1]); ell(50.8, 8.9, 2, 1, INK); });
  });
  const GEM = R("3a0618 6e0c28 a81432 dc2c3c ff6c60 ffd0c4");
  const gems = [0.16, 0.29, 0.57, 0.73];
  function scene(f) {
    put(sheath);
    const lit = Math.floor(f / 12) % 4;
    gems.forEach((t, k) => {
      const p = at(t, 0), on = k === lit;
      layer(() => {
        ell(p[0], p[1], 3, 3, metal);
        for (let j = 0; j < 6; j++) {
          const a = j * TAU / 6;
          ell(p[0] + Math.cos(a) * 2.6, p[1] + Math.sin(a) * 2.6, 0.5, 0.5, BRASS[14]);
        }
        layer(() => {
          ell(p[0], p[1], 2.1, 2.1, P(GEM, null, on ? 0.2 : -0.06, 1.1));
          poly([[p[0] - 1.5, p[1] - 0.2], [p[0] - 0.2, p[1] - 1.6], [p[0] + 0.7, p[1] - 0.8], [p[0] - 0.7, p[1] + 0.5]], GEM[on ? 13 : 10], 0);
          ell(p[0] - 0.8, p[1] - 0.9, 0.55, 0.55, WHITE);
          line(p[0] + 0.3, p[1] + 1.4, p[0] + 1.4, p[1] + 0.3, GEM[on ? 14 : 9], 1);
        });
      });
      if (on) spark(p[0] - 1, p[1] - 1, f % 12 > 3 && f % 12 < 9 ? 4 : 2.6, BRASS[14]);
    });
    const sw = Math.sin(f / N * TAU) * 3;
    const k = at(0.42, 1);
    const tx = k[0] + 12 + sw * 0.5, ty = k[1] + 16;
    const cord = P(ORANGE, (x, y) => ((x + y) % 5 < 2 ? -0.18 : 0.06), 0, 1);
    layer(() => {
      seg(k[0], k[1], k[0] + 9, k[1] + 5, 1.4, 1.4, cord);
      seg(k[0] + 9, k[1] + 5, tx, k[1] + 15, 1.4, 1.4, cord);
      seg(k[0], k[1], k[0] + 4 + sw * 0.3, k[1] + 12, 1.1, 1.1, cord);
      ell(k[0] + 4 + sw * 0.3, k[1] + 12.6, 1.6, 1.6, cord);
    });
    layer(() => { ell(k[0], k[1], 3, 3, P(RED, T.cloth, 0, 1)); ell(k[0], k[1], 1.2, 1.2, metal); });
    layer(() => {
      poly([[tx - 2, ty], [tx + 3, ty], [tx + 6 + sw, ty + 13], [tx - 5 + sw, ty + 13]], (lv, lx, ly, x, y) => {
        const h = (ly - ty) / 13, u = (lx - tx - sw * h) / (1 + h * 0.9);
        const s = hs(Math.floor(u * 3.2) + 40, 7);
        return RED[clamp(Math.round(7 + s * 6 - u * 1.2 - (s < 0.25 ? 4 : 0) - (ly > ty + 12 ? 2 : 0)), 0, 15)];
      });
      ell(tx + 0.5, ty, 3, 2.5, metal);
      line(tx - 2, ty + 1.2, tx + 3, ty + 1.2, BRASS[4], 1);
      line(tx - 2, ty + 3.4, tx + 3, ty + 3.4, BRASS[13], 2);
    });
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return ornate_scabbard_hi;
},
function(){
const emergency_stop_hi = (() => {
  // 赤い非常停止ボタン　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const yellow = P(GOLD, T.grain, 0.03, 1);
  const chrome = P(STEEL, T.metal, 0.03, 1.1);
  const box0 = bake(() => {
    layer(() => {
      poly([[13, 35], [54, 35], [60, 47], [7, 47]], P(GOLD, T.soft, 0.14, 0.8));
      line(14, 36, 53, 36, GOLD[15], 1);
    });
    layer(() => {
      rect(7, 47, 54, 14, P(GOLD, T.grain, -0.04, 1));
      line(8, 48, 60, 48, GOLD[14], 2);
      line(9, 59, 59, 59, GOLD[5], 1);
      // 塗装の小傷
      for (let k = 0; k < 26; k++) {
        const x = 9 + (k * 23) % 49, y = 50 + (k * 7) % 9;
        line(x, y, x + 1 + (k % 2), y - 0.4, GOLD[k % 3 ? 5 : 13], 1);
      }
      for (const s of [[12, 51], [55, 51], [12, 57], [55, 57]]) {
        ell(s[0], s[1], 2.3, 2.3, GOLD[3]);
        ell(s[0], s[1], 1.8, 1.8, chrome);
        line(s[0] - 1, s[1] + 0.7, s[0] + 1, s[1] - 0.7, STEEL[1], 2);
      }
    });
    layer(() => rect(19, 51, 30, 6, (lv, lx, ly, x, y) => {
      const s = mod(lx + ly, 8) < 4;
      const v = lv + T.grain(x, y);
      return s ? DARK[v > 0.55 ? 5 : 3] : GOLD[v > 0.55 ? 13 : 11];
    }));
  });
  const collar = bake(() => {
    ell(34, 41, 23, 7.5, P(STEEL, (x, y) => T.metal(x, y) - (y - (41 * Z + O)) * 0.006, 0.02, 1));
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.35;
      ell(34 + Math.cos(a) * 21.8, 41 + Math.sin(a) * 6.9, 0.7, 0.5, STEEL[2]);
    }
  });
  const RING = R("3a0814 6a0e1e 981426 c4222e f04840 ff9878");
  function scene(f) {
    let dy = 0;
    if (f >= 8 && f < 12) dy = Math.round(7 * ease(span(f, 7, 11)));
    else if (f >= 12 && f < 34) dy = 7;
    else if (f === 34) dy = 3;
    else if (f === 35) dy = -2;
    else if (f === 36) dy = -3;
    else if (f === 37) dy = -2;
    else if (f === 38) dy = 1;
    const held = f >= 11 && f < 34;
    put(box0);
    const glow = held && (f % 6 < 3);
    layer(() => {
      put(collar);
      const rc = glow ? 0.34 : held ? 0.16 : -0.14;
      ell(34, 41, 21, 6.5, P(RING, null, rc, 0.7));
      ell(34, 40.7, 18, 4.6, P(DARK, null, -0.05, 0.7));
    });
    layer(() => {
      cyl(27, 28 + dy, 15, 13 - dy, P(STEEL, T.metal, 0, 1.15));
      line(29.5, 29 + dy, 29.5, 40, STEEL[14], 2);
      line(27.5, 39, 41.5, 39, STEEL[5], 1);
    });
    const cy = 21 + dy;
    layer(() => {
      ell(34, cy + 5, 18, 7, P(RED, T.soft, -0.2, 0.8));
      layer(() => {
        ell(34, cy, 18, 11, P(RED, T.soft, 0, 0.95));
        ell(26, cy - 5, 6, 2.8, P(RED, null, 0.82, 0.2));
        ell(24, cy - 5.6, 2.4, 1.1, C("ffd8d0"));
        ell(23, cy - 6, 1, 0.7, WHITE);
        ell(43, cy + 6.5, 4, 1.1, RED[11]);
      });
      // 回す向きを示す矢印
      const turn = f >= 24 && f < 34 ? ease(span(f, 24, 33)) * (TAU / 2) : 0;
      for (let k = 0; k < 2; k++) {
        const b = turn + k * TAU / 2 + 0.3;
        const pts = [];
        for (let a = 0; a <= 1.5; a += 0.1) pts.push([34 + 11 * Math.cos(b + a), cy + 5.5 * Math.sin(b + a)]);
        path(pts.map((q) => [q[0], q[1] + 0.6]), RED[3], 3);
        path(pts, CREAM[13], 3);
        const e = b + 1.5, ex = 34 + 11 * Math.cos(e), ey = cy + 5.5 * Math.sin(e);
        const ux = -11 * Math.sin(e), uy = 5.5 * Math.cos(e), m = Math.hypot(ux, uy);
        const vx = ux / m, vy = uy / m;
        poly([[ex + vx * 2.6, ey + vy * 2.6], [ex - vy * 2, ey + vx * 2], [ex + vy * 2, ey - vx * 2]], CREAM[14], 0);
      }
    });
    if (held) {
      const r = f % 6 < 3 ? 0 : 2;
      for (const [x, y, ux, uy] of [[11, 37, -1, 0], [57, 37, 1, 0], [13, 30, -1, -1], [55, 30, 1, -1]]) {
        for (let k = 0; k < 9; k++) {
          const q = k * 0.45 + r - 2;
          dot(x + ux * q, y + uy * q, RED[k > 6 ? 9 : k > 3 ? 12 : 14], k > 6 ? 2 : 3);
        }
      }
    }
    if (f >= 35 && f < 42) {
      const r = f - 34;
      for (const [x, y, ux] of [[13, 16, -1], [55, 16, 1]]) spark(x + ux * (r >> 1), y - (r >> 1), r < 4 ? 4 : 2.5, GOLD[11]);
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return emergency_stop_hi;
},
function(){
const snowy_bus_stop_hi = (() => {
  // 雪夜の待合小屋　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const snow = P(SNOW, (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.14 + (hs(x, y) > 0.96 ? 0.2 : 0), 0.05, 0.95);
  const wall = P(WOOD, (x, y, lx) => T.woodv(x, y) - (mod(lx - 11, 5) < 0.5 ? 0.28 : mod(lx - 11, 5) < 1 ? -0.1 : 0), -0.05, 0.9);
  const beam = P(WOOD, T.woodv, -0.04, 1.05);
  const plank = P(WOOD, T.wood, 0.08, 1);
  const hut = bake(() => {
    layer(() => ell(34, 56, 28, 6, snow));
    layer(() => {
      rect(11, 24, 32, 30, wall);
      rect(11, 24, 32, 4, P(WOOD, T.wood, -0.28, 0.6), 0);
    });
    // 奥のガラス戸口
    layer(() => {
      rect(17, 30, 20, 13, P(WOOD, T.wood, -0.14, 1));
      rect(18, 31, 18, 11, (lv, lx, ly, x, y) => {
        const v = 0.16 + (ly - 31) * 0.028 + DI[((y & 3) << 2) | (x & 3)] * 2;
        if (ly > 38.6 + Math.sin(lx * 0.5) * 0.7) return SNOW[clamp((2 + (42 - ly)) | 0, 0, 15)];
        return NAVY[clamp((v * 16) | 0, 0, 15)];
      }, 0);
    });
  });
  const front = bake(() => {
    layer(() => { cyl(9, 24, 4, 32, beam); cyl(41, 24, 4, 32, beam); });
    layer(() => {
      rect(16, 50, 3, 6, P(WOOD, T.woodv, -0.2, 1));
      rect(35, 50, 3, 6, P(WOOD, T.woodv, -0.2, 1));
      layer(() => { rect(14, 46, 26, 4, plank); line(14.5, 47.8, 39.5, 47.8, WOOD[2], 1); });
      ell(19, 46, 4, 1.2, snow);
    });
    // 灯りの柱
    layer(() => {
      cyl(54, 22, 3, 34, P(STEEL, T.metal, -0.14, 1.1));
      rect(52, 54, 7, 3, P(STEEL, T.metal, -0.2, 1));
      ell(55.5, 57, 5, 1.5, snow);
    });
  });
  function scene(f) {
    const t = f / N;
    put(hut);
    // 遠くから近づく車の灯り
    const near = f / N;
    const cx = 30 - 4 * near, cy = 36 + 3 * near, gap = 1 + 5 * near;
    for (const sx of [cx - gap, cx + gap]) {
      const r = 0.7 + near * 1.7;
      if (near > 0.3) ell(sx, cy, r * 1.5, r * 1.5, GOLD[near > 0.65 ? 6 : 4]);
      ell(sx, cy, r, r, GOLD[11]);
      ell(sx, cy, r * 0.55, r * 0.55, GOLD[15]);
      if (near > 0.65) {
        line(sx - 4, cy, sx - 2.6, cy, GOLD[13], 1); line(sx + 2.6, cy, sx + 4, cy, GOLD[13], 1);
        line(sx, cy + 2.8, sx, cy + 3.4, GOLD[9], 1);
      }
    }
    line(26.5, 31.3, 26.5, 41.8, WOOD[3], 3);
    line(18.5, 34.5, 22, 31.5, SKYB[7], 1);
    put(front);
    // 雪をのせた屋根
    const thick = 1.5 * Math.sin(t * TAU - 1.2);
    layer(() => {
      poly([[5, 27], [13, 17], [41, 17], [49, 27]], P(RED, (x, y, lx, ly) =>
        (mod(lx + (mod(ly, 4) < 2 ? 0 : 2), 4) < 0.5 ? -0.2 : 0) - (mod(ly, 2) < 0.45 ? 0.14 : 0) + T.grain(x, y), -0.14, 0.9));
      rect(5, 26, 45, 2, P(WOOD, T.wood, -0.1, 1));
    });
    layer(() => {
      poly([[7, 23], [13, 15 - thick], [41, 15 - thick], [47, 23]], snow);
      ell(19, 16 - thick, 8, 4, snow);
      ell(33, 16 - thick, 10, 4.5, snow);
      for (let x = 10; x <= 44; x += 7) ell(x, 23, 4, 2, snow);
    }, { ol: 0 });
    // つらら
    for (const [x, len] of [[9, 3], [15, 2], [22, 4], [29, 2], [37, 3], [46, 3.5]]) {
      poly([[x - 0.7, 27.6], [x + 0.9, 27.6], [x, 28 + len]], SKYB[12], 0);
      line(x - 0.2, 28, x - 0.2, 27.5 + len * 0.6, WHITE, 1);
    }
    // ランタン
    layer(() => {
      rect(51, 15, 9, 9, (lv, lx, ly, x, y) => {
        const d = Math.hypot(lx - 55, (ly - 19.5) * 0.8);
        return GOLD[clamp(Math.round(15.5 - d * 1.7 + DI[((y & 3) << 2) | (x & 3)] * 10), 6, 15)];
      }, 0);
      line(51.5, 15, 51.5, 24, BRASS[3], 2); line(59.5, 15, 59.5, 24, BRASS[3], 2);
      line(55.5, 15, 55.5, 24, BRASS[5], 1);
      poly([[48, 16], [55, 10], [63, 16]], P(DARK, T.metal, 0.05, 1));
      rect(52, 23.5, 7, 2.2, P(DARK, T.metal, 0, 1));
    });
    layer(() => ell(55, 12, 5, 2, snow));
    const fl = f % 16 < 8 ? 0 : 1;
    for (const [x, y] of [[48, 19], [62, 19], [49 - fl, 24], [61 + fl, 24], [55, 28 + fl], [51, 29], [60, 29 - fl]]) dot(x, y, GOLD[11], 2);
    // 大粒の雪
    for (let k = 0; k < 13; k++) {
      const y = 6 + mod(k * 17 + f * (k % 3 === 0 ? 2 : 1), 48);
      const x = 6 + mod(k * 23, 55) + 1.6 * Math.sin(t * TAU + k);
      dot(x, y, WHITE, k % 3 === 0 ? 4 : 3);
      if (k % 2 === 0) {
        dot(x - 0.8, y + 0.4, SKYB[11]); dot(x + 1.6, y + 0.4, SKYB[11]);
        dot(x + 0.4, y - 0.8, SKYB[13]); dot(x + 0.4, y + 1.6, SKYB[9]);
      } else dot(x + 1.3, y + 1.3, SKYB[11], 1);
    }
    for (let k = 0; k < 22; k++) {
      const y = 7 + mod(k * 11 + f, 48), x = 5 + mod(k * 31 + 9, 58) + Math.sin(t * TAU * 2 + k);
      dot(x, y, SNOW[11], 1);
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return snowy_bus_stop_hi;
},
function(){
const rolling_log_hi = (() => {
  // くるくる回る丸太足場　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const water = P(NAVY, (x, y) => (nz(x * 1.5, y * 6) - 0.5) * 0.24, 0.08, 0.7);
  const BARK = R("1e0c0c 3c1c14 60301a 8a4c24 b06c30 d69a50");
  // 樹皮の模様は一周ぶんを先に作っておく
  const TEX = new Float32Array(S * 256);
  for (let x = 0; x < S; x++) {
    const lx = (x + 0.5 - O) / Z;
    const jag = Math.sin(lx * 0.55) * 0.16 + Math.sin(lx * 0.23 + 2) * 0.12 - 0.11;
    for (let k = 0; k < 256; k++) {
      const u = mod((k / 256 * TAU + jag + nz(x * 6, k / 2) * 0.22) / (TAU / 10), 1);
      let s = u < 0.2 ? -0.3 : u < 0.34 ? 0.16 : u > 0.86 ? -0.1 : 0;
      s += (nz(x * 4, k * 1.5) - 0.5) * 0.2 + (hs(x, k >> 1) > 0.93 ? -0.16 : 0);
      TEX[k * S + x] = s;
    }
  }
  const pool0 = bake(() => {
    ell(34, 48, 27, 12, water);
    ell(34, 47, 23, 8, P(NAVY, (x, y) => (nz(x, y * 6) - 0.5) * 0.2, -0.05, 0.6));
  });
  function scene(f) {
    const t = f / N, roll = t * TAU;
    const bob = Math.sin(t * TAU * 2);
    put(pool0);
    for (let k = 0; k < 11; k++) {
      const x = 9 + mod(k * 19 + f, 46), y = 44 + (k * 5) % 14;
      if (Math.pow((x + 2 - 34) / 25, 2) + Math.pow((y - 48) / 11, 2) < 1) {
        line(x, y, x + 3.5, y, NAVY[13], 1); line(x + 2, y + 0.8, x + 4.5, y + 0.8, NAVY[8], 1);
      }
    }
    const cy = 31 + bob, r = 14;
    let row = -1, k = 0, lit = 0;
    layer(() => {
      // 樹皮。溝が回転に合わせて流れる
      rect(16, cy - r, 40, r * 2 + 0.6, (lv, lx, ly, x, y) => {
        if (y !== row) {
          row = y;
          const v = clamp((ly - cy) / r, -1, 1);
          k = (mod(Math.asin(v) - roll, TAU) / TAU * 256) | 0;
          lit = 0.62 - v * 0.3 - Math.max(0, v - 0.6) * 0.6 - Math.max(0, -v - 0.75) * 0.5;
        }
        let s = lit + TEX[k * S + x];
        s += DI[((y & 3) << 2) | (x & 3)];
        return BARK[clamp((s * 16) | 0, 0, 15)];
      }, 0);
      ell(56, cy, 5, 14, P(BARK, T.woodv, -0.1, 0.8));
      const kt = mod(roll + 1, TAU);
      if (Math.cos(kt) > 0.2) {
        const ky = cy + Math.sin(kt) * 11, h = Math.cos(kt);
        ell(40, ky, 3.8, 2.8 * h, BARK[11]);
        ell(40, ky, 2.8, 2 * h, BARK[4]);
        ell(40, ky, 1.4, 1.1 * h, BARK[1]);
      }
      if (Math.cos(roll + 3.6) > 0.3) {
        const my = cy + Math.sin(roll + 3.6) * 11, h = Math.cos(roll + 3.6);
        for (const [a, b, s] of [[27, 0, 3], [24.5, 0.6, 1.8], [30, -0.5, 2]]) {
          ell(a, my + b, s, s * 0.7 * h, P(GREEN, (x, y) => (hs(x, y) - 0.5) * 0.4, 0.05, 1));
        }
      }
    });
    // 年輪の見える切り口
    layer(() => {
      ell(16, cy, 9, 14.5, P(BARK, T.grain, -0.05, 1));
      ell(16, cy, 7.5, 12.5, (lv, lx, ly, x, y) => {
        const dx = (lx - 16) / 7.5, dy = (ly - cy) / 12.5;
        const d = Math.hypot(dx, dy) + (nz(x * 3, y * 3) - 0.5) * 0.06;
        const a = Math.atan2(dy, dx) - roll;
        let s = 0.76 - (mod(d * 5.2 + Math.sin(a * 3) * 0.12, 1) < 0.24 ? 0.24 : 0) - (dx + dy) * 0.1;
        s += Math.sin(a * 23) > 0.9 && d > 0.45 ? -0.07 : 0;
        if (d > 0.9) s -= 0.16;
        if (d < 0.13) s = 0.2;
        s += DI[((y & 3) << 2) | (x & 3)] + T.grain(x, y);
        return CREAM[clamp((s * 16) | 0, 0, 15)];
      });
      for (let k = 0; k < 3; k++) {
        const a = roll + k * TAU / 3;
        line(16 + Math.cos(a) * 1.5, cy + Math.sin(a) * 2.5, 16 + Math.cos(a) * (k ? 4.5 : 7), cy + Math.sin(a) * (k ? 8 : 12), WOOD[4], k ? 1 : 2);
      }
      line(11, cy - 5.5, 12.5, cy - 8.5, CREAM[15], 2);
    });
    // 手前に打ち寄せる水面
    layer(() => {
      let col0 = -1, top = 0, depth = 0;
      rect(9, 40, 50, 14, (lv, lx, ly, x, y) => {
        const w = Math.sin(lx * 0.45 + roll * 2) * 1.3;
        top = 43 + w + bob; depth = 6.4 - w + Math.sin(lx * 0.2) * 0.6;
        const d = ly - top;
        if (d < 0 || d > depth) return 0;
        if (d < 0.6) return WHITE;
        if (d < 1.4) return NAVY[13];
        if (d > 3 && d < 3.5 && mod(lx * 1.7 + f, 9) < 3.4) return NAVY[12];
        if (d > depth - 1.4 && mod(lx * 1.3 - f, 11) < 5) return NAVY[7];
        return NAVY[9];
      }, 0);
    });
    for (let k = 0; k < 10; k++) {
      const p = mod(f + k * 5, 16) / 16;
      const side = k % 2 ? 1 : -1;
      const x = 34 + side * (18 + (k % 5) * 1.2 + p * 4);
      const y = 43 - Math.sin(p * Math.PI) * (7 + (k % 3) * 4);
      dot(x, y, NAVY[12], 3); dot(x, y - 0.6, WHITE, 2);
      if (k % 3 === 0) { dot(x + 1.6, y + 0.6, NAVY[11]); dot(x - side, y + 1.6, NAVY[9], 1); }
    }
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return rolling_log_hi;
},
function(){
const garden_gnome_hi = (() => {
  // 庭の小人の置き物　12fps・48コマ
  const S = 164, N = 48, Z = 2.36, O = (S - 68 * Z) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function C(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の色並びを16段の階調にする
  function R(str) {
    const s = str.split(" ").map((h) => parseInt(h, 16)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (s.length - 1), k = Math.min(s.length - 2, f | 0), t = f - k;
      const m = (sh) => Math.round(((s[k] >> sh) & 255) * (1 - t) + ((s[k + 1] >> sh) & 255) * t);
      out[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return out;
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384), DI = new Float32Array(16);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 1, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    HT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 3, gy = y >> 3, u = (x & 7) / 8, v = (y & 7) / 8;
      const at = (a, b) => HT[(b & 15) * 16 + (a & 15) + 512];
      const a = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * u;
      const b = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * u;
      NT[y * 128 + x] = a + (b - a) * v;
    }
  }
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { DI[i] = (v / 16 - 0.47) * 0.055; });
  const nz = (x, y) => NT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];
  const hs = (x, y) => HT[(((y | 0) & 127) << 7) | ((x | 0) & 127)];

  // 質感（明るさの増減を返す）
  const T = {
    soft: (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.08,
    grain: (x, y) => (hs(x, y) - 0.5) * 0.09,
    wood: (x, y) => {
      const w = mod(y * 0.27 + nz(x * 0.6, y * 2) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 2, y * 9) - 0.5) * 0.1;
    },
    woodv: (x, y) => {
      const w = mod(x * 0.27 + nz(x * 2, y * 0.6) * 2.6, 1);
      return (w < 0.17 ? -0.17 : w < 0.34 ? 0.07 : 0) + (nz(x * 9, y * 2) - 0.5) * 0.1;
    },
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.06 : ((x - y) & 3) === 0 ? 0.035 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.07,
    stone: (x, y) => {
      const h = hs(x, y);
      return (nz(x * 3, y * 3) - 0.5) * 0.2 + (h > 0.94 ? -0.15 : h < 0.04 ? 0.13 : 0);
    },
    metal: (x, y) => (nz(x * 0.7, y * 7) - 0.5) * 0.13,
    fur: (x, y) => (nz(x * 6 + y, y * 2) - 0.5) * 0.34 + (hs(x, y >> 1) - 0.5) * 0.12
  };
  // 塗りの指定（色階調・質感・明るさの底上げ・陰影の強さ）
  const P = (r, t, k, g) => ({ r: r, t: t || null, k: k || 0, g: g === undefined ? 1 : g });

  function col(p, lv, lx, ly, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(lv, lx, ly, x, y);
    let r = p, v = lv;
    if (!(p instanceof Uint32Array)) {
      r = p.r; v = lv * p.g + p.k;
      if (p.t) v += p.t(x, y, lx, ly);
    }
    v += DI[((y & 3) << 2) | (x & 3)];
    const i = (v * 16) | 0;
    return r[i < 0 ? 0 : i > 15 ? 15 : i];
  }

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const base = mk(), TMP = mk(), MK = new Uint8Array(S * S), pool = [], post = [];
  let cur = base, depth = 0, ax = 0, ay = 0, bx = 0, by = 0;

  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 画素範囲を決める（端の2画素は使わない）
  function box(x0, y0, x1, y1) {
    ax = Math.max(3, Math.floor(x0)); ay = Math.max(3, Math.floor(y0));
    bx = Math.min(S - 4, Math.ceil(x1)); by = Math.min(S - 4, Math.ceil(y1));
    if (ax > bx || ay > by) return false;
    grow(cur, ax, ay, bx, by);
    return true;
  }

  // 球面の陰影をつけた楕円
  function ell(cx, cy, rx, ry, p) {
    if (rx <= 0 || ry <= 0) return;
    const X = cx * Z + O, Y = cy * Z + O, RX = rx * Z, RY = ry * Z;
    if (!box(X - RX, Y - RY, X + RX, Y + RY)) return;
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      const ny = (y + 0.5 - Y) / RY;
      for (let x = ax; x <= bx; x++) {
        const nx = (x + 0.5 - X) / RX, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const n = Math.sqrt(1 - q);
        let lv = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.72 + 0.22;
        if (n < 0.55 && nx * 0.6 + ny * 0.8 > 0.5) lv += 0.15;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, A = r0 * Z, B = r1 * Z;
    const M = Math.max(A, B), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    if (!box(Math.min(X0, X1) - M, Math.min(Y0, Y1) - M, Math.max(X0, X1) + M, Math.max(Y0, Y1) + M)) return;
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    const d = cur.d;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const t = clamp(((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L2, 0, 1);
        const ex = x + 0.5 - X0 - t * dx, ey = y + 0.5 - Y0 - t * dy, r = A + (B - A) * t, q = ex * ex + ey * ey;
        if (q > r * r) continue;
        const s = (ex * ux + ey * uy) / (r || 1), n = Math.sqrt(Math.max(0, 1 - q / (r * r)));
        let lv = 0.22 + 0.44 * s + 0.4 * n;
        if (s < -0.78) lv += 0.14;
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
  }
  // 多角形。左上の縁は明るく、右下の縁は暗くして厚みを出す
  function poly(pts, p, bevel) {
    const n = pts.length, X = [], Y = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = pts[i][0] * Z + O, b = pts[i][1] * Z + O;
      X.push(a); Y.push(b);
      if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    }
    if (!box(x0, y0, x1, y1)) return;
    const xs = [];
    for (let y = ay; y <= by; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > c) !== (Y[j] > c)) xs.push((X[j] - X[i]) * (c - Y[i]) / (Y[j] - Y[i]) + X[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(ax, Math.ceil(xs[k] - 0.5)), to = Math.min(bx, Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) MK[y * S + x] = 1;
      }
    }
    const d = cur.d, bv = bevel === undefined ? 1 : bevel;
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!MK[i]) continue;
        let lv = 0.74 - (x - x0) / w * 0.22 - (y - y0) / h * 0.24;
        if (bv) {
          if (!MK[i - S - 1] || !MK[i - S]) lv += 0.24 * bv;
          else if (!MK[i - 2 * S - 2]) lv += 0.12 * bv;
          else if (!MK[i + S + 1] || !MK[i + S]) lv -= 0.24 * bv;
          else if (!MK[i + 2 * S + 2]) lv -= 0.13 * bv;
        }
        const c = col(p, lv, (x + 0.5 - O) / Z, (y + 0.5 - O) / Z, x, y);
        if (c) d[i] = c;
      }
    }
    for (let y = ay; y <= by; y++) MK.fill(0, y * S + ax, y * S + bx + 1);
  }
  function rect(x, y, w, h, p, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, bevel); }
  // 縦向きの円柱
  function cyl(x, y, w, h, p) {
    const X = x * Z + O, Y = y * Z + O, W = w * Z, H = h * Z;
    if (!box(X, Y, X + W, Y + H)) return;
    const d = cur.d;
    for (let py = ay; py <= by; py++) {
      if (py + 0.5 < Y || py + 0.5 > Y + H) continue;
      for (let px = ax; px <= bx; px++) {
        const u = (px + 0.5 - X) / W * 2 - 1;
        if (u < -1 || u > 1) continue;
        let lv = (-0.55 * u + 0.72 * Math.sqrt(1 - u * u)) * 0.74 + 0.2;
        if (u > 0.82) lv += 0.14;
        const c = col(p, lv, (px + 0.5 - O) / Z, (py + 0.5 - O) / Z, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 細い線（wは画素の太さ）
  function line(x0, y0, x1, y1, c, w) {
    const X0 = x0 * Z + O, Y0 = y0 * Z + O, X1 = x1 * Z + O, Y1 = y1 * Z + O, s = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n - s / 2), y = Math.round(Y0 + (Y1 - Y0) * k / n - s / 2);
      if (!box(x, y, x + s - 1, y + s - 1)) continue;
      for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) cur.d[j * S + i] = c;
    }
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }

  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 28) << 16) | ((((c >> 8) & 255) * 0.22 + 10) << 8) | (((c & 255) * 0.26 + 20) | 0)) >>> 0;
  }
  // 層を回転・移動して作業用の層へ写す
  function warp(L, o) {
    const a = o.a || 0, tx = Math.round((o.tx || 0) * Z), ty = Math.round((o.ty || 0) * Z);
    const cx = (o.ox === undefined ? 34 : o.ox) * Z + O, cy = (o.oy === undefined ? 34 : o.oy) * Z + O;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? L.x1 + 1 : L.x0) - cx, py = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(3, Math.floor(x0)), ya = Math.max(3, Math.floor(y0));
    const xb = Math.min(S - 4, Math.ceil(x1)), yb = Math.min(S - 4, Math.ceil(y1));
    if (xa > xb || ya > yb) return TMP;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) TMP.d[y * S + x] = L.d[sy * S + sx];
      }
    }
    grow(TMP, xa, ya, xb, yb);
    return TMP;
  }
  // 層を重ねる。重なる部分には濃い色の境界線を引く
  function put(L, o) {
    if (L.x1 < 0) return;
    const s = o && (o.a || o.tx || o.ty) ? warp(L, o) : L;
    if (s.x1 < 0) return;
    const d = s.d, t = cur.d;
    if (!(o && o.ol === 0)) {
      for (let y = s.y0 - 1; y <= s.y1 + 1; y++) {
        for (let x = s.x0 - 1; x <= s.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i] || !t[i]) continue;
          const n = d[i - 1] || d[i + 1] || d[i - S] || d[i + S];
          if (n) t[i] = ink(n);
        }
      }
    }
    for (let y = s.y0; y <= s.y1; y++) {
      for (let x = s.x0; x <= s.x1; x++) {
        const i = y * S + x;
        if (d[i]) t[i] = d[i];
      }
    }
    grow(cur, s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1);
    if (s === TMP) wipe(TMP);
  }
  function layer(fn, o) {
    const parent = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; fn(); cur = parent; depth--;
    put(L, o);
    wipe(L);
  }
  // 動かない部品は最初に一度だけ描く
  function bake(fn) {
    const L = mk(), p = cur;
    cur = L; fn(); cur = p;
    return L;
  }
  // 輪郭の上に重ねる粒と光
  function dot(x, y, c, s) { post.push([Math.round(x * Z + O), Math.round(y * Z + O), c, s || 2]); }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z), W = C("ffffff");
    post.push([X - 1, Y - 1, W, 3]);
    for (let k = 2; k <= n; k++) {
      const q = k < n * 0.55 ? W : c;
      post.push([X + k, Y, q, 1], [X - k, Y, q, 1], [X, Y + k, q, 1], [X, Y - k, q, 1]);
    }
    for (let k = 2; k <= n * 0.45; k++) post.push([X + k, Y + k, c, 1], [X - k, Y - k, c, 1], [X + k, Y - k, c, 1], [X - k, Y + k, c, 1]);
  }
  function finish() {
    const b = base.d;
    data.fill(0);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const i = y * S + x, c = b[i];
        if (c) { data[i] = c; continue; }
        const n = b[i - S] || b[i - 1] || b[i + 1] || b[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k++) {
      const q = post[k];
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 8 && y >= 8 && x < S - 8 && y < S - 8) data[y * S + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の色階調
  const RED = R("3f0a1c 7c1228 b81f30 e03a39 ff6e56 ffc0a8");
  const GOLD = R("4a2408 8a4c14 c8861e f2b830 ffdf6a fff8c8");
  const BRASS = R("3c2006 6e3a12 a8621a dc9a26 ffcb3d fff09a");
  const WOOD = R("241010 46221a 6e3a22 985830 c08042 e4ac66");
  const NAVY = R("0e1230 182258 243a8c 3264c4 58a0ea a8dcff");
  const SKYB = R("17306a 2458b0 3a86dc 66b4f4 a4dcff e8fbff");
  const GREEN = R("0c2a1c 17482c 27702f 40983a 6cc04a b4e874");
  const STEEL = R("24263a 454a66 6c7492 98a2bc c4ccdc f4f8ff");
  const DARK = R("100a18 1c1628 2c2a40 444660 686c88 9a9eb8");
  const SNOW = R("7482ac 9cacce c2d0e6 dee8f4 f2f7fc ffffff");
  const PAPER = R("8c90ac b4bace d4dae6 e8ecf4 f8fafd ffffff");
  const SKIN = R("6a2e26 a2543c d0805a ee ab80 fcd0a4 ffead0".replace("ee ab80", "eeab80"));
  const CREAM = R("8a6248 b48c68 dcb88a f2d8ac fff0d0 fffdf4");
  const ORANGE = R("5c1e0c 96360e d05c16 f5841f ffae46 ffdc8c");
  const PURPLE = R("24103e 3e1c68 62309c 8c4ed0 bc84f4 e8c8ff");
  const BROWN = R("1c0e0e 34191a 522a20 744028 9a5c34 c48450");
  const WHITE = C("ffffff"), INK = C("1e1020");

  const coat = P(NAVY, T.soft, 0.02, 1);
  const flesh = P(SKIN, T.soft, 0.08, 0.85);
  const boots = P(WOOD, T.grain, -0.12, 1.1);
  const GLAZE = (x, y) => { ell(x, y, 1.1, 0.7, C("eaf6ff")); };
  const lower = bake(() => {
    layer(() => ell(32, 57, 21, 5, P(STEEL, T.stone, -0.1, 0.8)));
    layer(() => { ell(24, 54, 8, 4.5, boots); ell(40, 54, 8, 4.5, boots); GLAZE(20.5, 52); GLAZE(36.5, 52); });
    layer(() => {
      poly([[22, 33], [43, 33], [48, 53], [17, 53]], (lv, lx, ly, x, y) => {
        const u = (lx - 32) / (11 + (ly - 33) * 0.3);
        let v = 0.66 - u * 0.34 - Math.max(0, u - 0.6) * 0.3 + (lv - 0.6) * 0.5 + T.soft(x, y);
        if (Math.abs(u + 0.45) < 0.09 && ly > 36) v += 0.16;
        v += DI[((y & 3) << 2) | (x & 3)];
        return NAVY[clamp((v * 16) | 0, 0, 15)];
      });
      line(32.5, 33, 32.5, 46, NAVY[4], 2);
      for (const y of [37, 41.5]) ell(34, y, 1, 1, P(GOLD, null, 0.1, 1));
      line(19, 51.5, 46, 51.5, NAVY[11], 1);
      rect(19, 47, 28, 3, P(WOOD, T.wood, -0.14, 1));
      rect(29, 46, 6, 5, P(BRASS, T.metal, 0.08, 1));
      rect(30.6, 47.4, 2.8, 2.2, WOOD[3], 0);
    });
    layer(() => seg(22, 36, 17, 45, 4, 3.5, coat));
    layer(() => { ell(17, 46, 3.2, 3.2, flesh); line(15.5, 47, 16, 48.6, SKIN[5], 1); line(17.3, 47.4, 17.6, 49, SKIN[5], 1); });
  });
  const headL = (blink) => bake(() => {
    layer(() => ell(32, 27, 11, 9, flesh));
    layer(() => {
      poly([[20, 27], [24, 31], [32, 29], [40, 31], [44, 27], [43, 37], [37, 43], [32, 48], [27, 43], [21, 37]], (lv, lx, ly, x, y) => {
        const flow = lx * 2.2 + Math.sin(ly * 0.45) * 2 + (lx - 32) * (ly - 30) * 0.06 + nz(x * 2, y) * 2.4;
        let v = 0.8 - (lx - 32) * 0.022 - Math.max(0, ly - 36) * 0.012 + (lv - 0.6) * 0.6;
        const s = mod(flow, 3);
        if (s < 0.75 && ly > 32) v -= 0.3; else if (s > 2.1) v += 0.12;
        v += DI[((y & 3) << 2) | (x & 3)];
        return SNOW[clamp((v * 16) | 0, 0, 15)];
      });
    });
    layer(() => {
      ell(28, 31, 4.8, 2.6, P(SNOW, T.soft, 0.12, 0.85)); ell(36, 31, 4.8, 2.6, P(SNOW, T.soft, 0.02, 0.85));
      line(25, 31.5, 30, 32, SNOW[5], 1); line(34, 32, 39, 31.5, SNOW[5], 1);
    });
    layer(() => { ell(32, 28.5, 3.2, 2.8, P(RED, null, 0.42, 0.55)); GLAZE(31, 27.3); });
    for (const ex of [28, 37]) {
      if (blink) path([[ex - 1.6, 24.2], [ex, 25], [ex + 1.6, 24.2]], INK, 2);
      else { ell(ex, 24.4, 1.3, 1.8, INK); ell(ex - 0.4, 23.7, 0.5, 0.6, WHITE); line(ex, 25.6, ex + 0.3, 25.6, NAVY[9], 1); }
      path([[ex - 2.4, 22], [ex, 20.8], [ex + 2.4, 21.6]], SNOW[13], 3);
    }
    ell(24.8, 28.3, 1.9, 1.1, C("f07c80")); ell(39.4, 28.3, 1.9, 1.1, C("e86a74"));
    layer(() => {
      const hat = P(RED, T.soft, 0, 1);
      poly([[19, 22], [25, 13], [31, 6], [37, 4], [43, 8], [38, 9], [41, 15], [45, 22]], (lv, lx, ly, x, y) => {
        const u = lx - 32 + (ly - 14) * 0.25;
        let v = 0.68 - u * 0.036 + (lv - 0.6) * 0.5 + T.soft(x, y);
        if (Math.abs(u + 1.5 - Math.sin(ly * 0.5)) < 0.8 && ly > 10) v -= 0.14;
        v += DI[((y & 3) << 2) | (x & 3)];
        return RED[clamp((v * 16) | 0, 0, 15)];
      });
      ell(32, 21, 13.5, 2.8, hat);
      line(23, 19.6, 41, 19.6, RED[3], 1);
      path([[24.5, 16.5], [27, 13], [29, 10.5], [32, 7.5]], RED[14], 2);
      ell(31, 8.5, 0.8, 0.8, C("ffe4dc"));
    });
  });
  const heads = [headL(false), headL(true)];
  function scene(f) {
    const t = f / N;
    const tilt = 0.2 * ease(span(f, 6, 14)) - 0.2 * ease(span(f, 28, 36));
    put(lower);
    const blink = f === 40 || f === 41;
    put(heads[blink ? 1 : 0], { a: tilt, ox: 32, oy: 33 });
    layer(() => { seg(42, 36, 49, 39, 4, 3.5, coat); line(47, 36.6, 46, 42, NAVY[13], 2); });
    const glow = 0.5 + 0.5 * Math.sin(t * TAU * 3);
    layer(() => {
      path([[48, 37], [54, 34], [58, 38]], STEEL[6], 3);
      poly([[48, 40], [53, 35], [59, 40]], P(BRASS, T.metal, 0, 1));
      rect(49, 40, 10, 11, (lv, lx, ly, x, y) => {
        const d = Math.hypot(lx - 54, (ly - 45.5) * 0.8);
        return GOLD[clamp(Math.round(11 + glow * 5 - d * (1.8 - glow) + DI[((y & 3) << 2) | (x & 3)] * 10), 5, 15)];
      }, 0);
      for (const x of [49.3, 53.8, 58.7]) line(x, 40, x, 50.5, BRASS[5], 2);
      rect(48, 50, 12, 3, P(BRASS, T.metal, -0.05, 1));
      ell(54, 45.8, 1.5 + glow * 0.6, 2.4 + glow * 0.8, GOLD[14]);
      ell(54, 46.4, 0.9, 1.5, WHITE);
      ell(53.5, 34.2, 1.2, 1.2, BRASS[9]);
    });
    layer(() => { ell(48, 39, 3, 3, flesh); });
    if (glow > 0.55) {
      for (const [x, y] of [[62, 45], [45, 45], [61, 34], [61, 56], [47, 57]]) dot(x, y, GOLD[11], 3);
      spark(60, 32, 3, GOLD[11]);
    }
    if (f >= 16 && f < 28) spark(14, 14 + ((f >> 2) & 1), f % 4 < 2 ? 4 : 2.6, GOLD[11]);
  }

  return function(frame = 0) {
    wipe(base);
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    finish();
    return canvas;
  };
})();
return garden_gnome_hi;
}
]);
