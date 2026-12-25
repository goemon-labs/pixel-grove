window.pixelBatch("4501-hi",[
function(){
const tandoori_chicken_hi = (() => {
  // タンドリーチキン　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  const MEAT = M("5a100e 871c13 b23218 d84c1c f06e22 ff9634 ffc060 ffe09a", TX.grit(0.085));
  const CHAR = M("230808 3c0e0c 5e170f 8a2812 b0401a", TX.grit(0.14));
  const BONE = M("8e7464 b89e86 dcc6a8 f4e6cc fffcf0", TX.soft(0.07));
  const RIND = M("b07808 d89a10 f4c01c ffdc38 fff088 fffac0", TX.grit(0.07));
  const PULP = M("e8a010 f8c020 ffd838 ffea70 fff6b0");
  const ONI = M("4a1650 6c2470 93369a b95cbc dc92d8 f4c8ee", TX.soft(0.08));
  const drum = (x, y, a, s) => S(() => {
    layer(() => {
      xf(a, x, y);
      blob([[x - 8 * s, y, x - 21.5 * s, y, 3.1 * s, 2.3 * s], [x - 22.2 * s, y - 2.5 * s, 3.2 * s, 3 * s], [x - 22.2 * s, y + 2.5 * s, 3.2 * s, 3 * s]], BONE, 0.04, 1);
      line(x - 20 * s, y + 0.6, x - 12 * s, y + 0.8, C("#c4aa90"), 0.35);
    });
    layer(() => {
      xf(a, x, y);
      blob([[x - 11 * s, y, x - 1 * s, y, 3.8 * s, 9.6 * s], [x + 2 * s, y, 13 * s, 11 * s]], MEAT, 0.02, 3);
      for (const [dx, dy, l] of [[-6, -3, 4], [-1, -6, 5], [3, -1, 6], [8, -3, 4], [0, 5, 4]]) {
        const X = x + dx * s, Y = y + dy * s;
        path([[X - 1.8, Y + l * 0.55], [X - 0.2, Y + 0.6], [X + 1.7, Y - l * 0.4]], 0.75, CHAR);
        line(X - 0.9, Y + l * 0.3, X + 0.6, Y - 0.4, C("#2a0808"), 0.35);
        line(X - 2.4, Y + l * 0.5, X + 0.8, Y - l * 0.42, C("#ff9c38"), 0.18);
      }
      // 照りのつや
      path([[x - 4 * s, y - 7 * s], [x + 1 * s, y - 8.8 * s], [x + 5 * s, y - 7.8 * s]], 0.55, C("#ffd88a"));
      line(x + 7 * s, y - 6.6 * s, x + 8.4 * s, y - 5.4 * s, C("#fff0c4"), 0.4);
      line(x - 2.6 * s, y - 7 * s, x - 0.4 * s, y - 7.8 * s, C("#fff6dc"), 0.3);
      // 香辛料の粒
      for (let i = 0; i < 34; i++) {
        const q = i * 2.4, d = sqrt((i + 0.5) / 34);
        dot(x + 2 * s + cos(q) * 11 * s * d, y + sin(q) * 9.2 * s * d, 0.36, C(["#6e1408", "#ffb040", "#7a1c0c", "#4a6a1c"][i % 4]));
      }
    });
    xf();
  });
  const back = drum(43, 25, -0.62, 0.9), front = drum(37, 41, -0.42, 1.08);
  const lemon = S(() => {
    layer(() => {
      ell(52, 50, 11, 10, RIND);
      ell(52, 50, 8.9, 8.1, C("#fff2b8"));
      ell(52, 50, 8.3, 7.5, C("#fffbe4"));
      for (let k = 0; k < 8; k++) {
        const a0 = k * PI / 4 + 0.3, am = a0 + PI / 8;
        const P = (a, d) => [52 + cos(a) * d, 50 + sin(a) * d * 0.9];
        const tri = [P(am, 1), P(a0 + 0.09, 6.9), P(am, 7.4), P(a0 + PI / 4 - 0.09, 6.9)];
        poly(tri, PULP, { bw: 0.7, v: 0.58, g: 0.5 });
        for (let j = 0; j < 4; j++) {
          const p = P(am + (j % 2 ? 0.13 : -0.13), 2.8 + j * 1.15);
          line(p[0], p[1], p[0] + cos(am) * 0.7, p[1] + sin(am) * 0.6, C(j % 2 ? "#fff6b4" : "#f4b418"), 0.2);
        }
      }
      dot(52, 50, 1, C("#fff6d0"));
      line(45.5, 45.5, 48, 43.2, C("#ffffff"), 0.4);
    });
  });
  const rings = S(() => {
    for (const [x, y, rx] of [[19, 55, 8.2], [29.5, 58, 7.2]]) {
      layer(() => {
        torus(x, y, rx - 1.3, 3.5, 1.5, ONI);
        torus(x, y, rx - 2.7, 2.2, 0.6, C("#fbeaf8"));
        torus(x, y, rx - 4.2, 1.2, 0.5, M("8c3590 c06cc0 ecb0e4"));
        for (let k = 0; k < 9; k++) {
          const a = k * TAU / 9 + 0.2;
          dot(x + cos(a) * (rx - 0.9), y + sin(a) * 4, 0.34, C("#5a1a60"));
        }
      });
    }
    layer(() => {
      poly([[41, 60], [44, 57.6], [45.4, 59], [48.2, 58.4], [47.4, 61], [49, 62.6], [45.4, 63.2], [43, 61.8]], M("1c5a24 2e8030 48a840 80d060"), { bw: 0.9 });
      line(41, 60, 47, 61.6, C("#a8e87c"), 0.2);
    });
  });
  function scene(f, t, ph) {
    put(back);
    put(front);
    put(lemon);
    put(rings);
    // 焼き目がじゅっと光る
    const sp = [[33, 36], [46, 20], [43, 44]][floor(f / 8) % 3];
    if (f % 8 < 6) spark(sp[0], sp[1], f % 8 < 3 ? 2 : 1.3, "#ffd060");
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = 16 + i * 8 + sin(q * TAU + i) * 2, y = 24 - q * 17;
      const r = q < 0.7 ? 1.7 : 1.1;
      puff(x, y, r, "#ffffff", "#c4cde4");
      puff(x + sin(q * TAU * 2 + i) * 1.6, y + 3, r * 0.7, "#ffffff", "#c4cde4");
      if (q < 0.6) puff(x - sin(q * TAU * 2 + i) * 1.2, y + 5.4, 0.55, "#eef2fc", "#c4cde4");
    }
  }
  return run(scene);
})();
return tandoori_chicken_hi;
},
function(){
const maned_wolf_hi = (() => {
  // タテガミオオカミ　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  fit(0.97);
  const FUR = M("6e220e 93350f b84a18 d86420 ee8030 ff9e48 ffc070", TX.fur(0.13, 0.25));
  const FURB = M("93350f b84a18 d86420 ee8030 ff9e48 ffc478", TX.fur(0.15, -0.9));
  const LEG = M("120b14 1f1320 33222f 4c3440 705060 94707a", TX.fur(0.1, 1.45));
  const WHT = M("a89290 cbb8b2 e8dcd4 faf4ea ffffff", TX.fur(0.11, 1.2));
  const body = S(() => {
    layer(() => {
      blob([[31, 32.5, 17, 10], [44, 31, 9, 10.2], [21, 32, 7.5, 8.5]], FUR, 0, 3);
      // 腹の淡い毛と背の影
      for (let i = 0; i < 26; i++) {
        const x = 22 + i * 0.85, y = 39.3 + sin(i * 2.1) * 0.7 - abs(i - 12) * 0.07;
        line(x, y, x - 1, y + 1.6, C(i % 3 ? "#ffb868" : "#ffd094"), 0.2);
      }
      for (let i = 0; i < 24; i++) line(21 + i, 25 + abs(i - 11) * 0.12 + sin(i * 3) * 0.6, 19.6 + i, 26.6 + sin(i) * 0.5, C(i % 2 ? "#93350f" : "#ffb060"), 0.18);
    });
  });
  const neck = S(() => {
    layer(() => {
      blob([[44, 30, 52.5, 19.5, 7.2, 4.8]], FURB);
      // 黒いたてがみ
      const mane = [[35, 26], [39.6, 24], [38.6, 21], [42, 22], [41.4, 17.6], [44.6, 19], [44.4, 14.6], [47.6, 16.4], [48.4, 12], [50.6, 15], [51.4, 20], [46, 24.6], [42, 29.6]];
      poly(mane, LEG, { bw: 1, v: 0.36 });
      for (let i = 0; i < 9; i++) line(37.6 + i * 1.45, 25.8 - i * 1.3, 39 + i * 1.4, 22.2 - i * 1.25, C(i % 2 ? "#705060" : "#4c3440"), 0.2);
      // 喉の白い毛
      blob([[52.4, 22.5, 49.4, 32.6, 2.6, 1.7]], WHT, 0.04);
      for (let i = 0; i < 4; i++) line(49 + i * 0.5, 33.6 - i, 47.6 + i * 0.6, 35.4 - i, C("#e8dcd4"), 0.25);
    });
  });
  const head = S(() => {
    layer(() => {
      blob([[54, 19, 7.2, 6.6], [56, 20.6, 64.6, 22.6, 3.9, 1.8]], FURB, 0.02, 2);
      poly([[57, 22.4], [66, 23], [63.4, 26.2], [58, 26], [55, 25]], LEG, { bw: 0.9, v: 0.44 });
      blob([[55.6, 24.2, 2.9, 1.9], [58, 25, 3, 1.3]], WHT);
      ell(65.6, 22.6, 1.7, 1.55, M("0c070e 1f1320 4c3440 8c7080"));
      dot(65, 21.9, 0.4, C("#d8c4d0"));
      line(61, 24.6, 64.4, 24.2, C("#120b14"), 0.2);
      for (const [x, y] of [[61.4, 23], [62.6, 23.8], [60.4, 23.8]]) dot(x, y, 0.3, C("#c89080"));
      line(48.6, 20, 50.4, 24.4, C("#ffc478"), 0.25);
      line(50, 21.6, 51.2, 25, C("#ffb060"), 0.2);
    });
  });
  const ear = (pts, inner, tip) => S(() => {
    layer(() => {
      poly(pts, FURB, { bw: 1.2 });
      poly(inner, M("b07060 d89c84 f4ccae fff0dc", TX.fur(0.15, 1.3)), { bw: 0.8, v: 0.6 });
      for (let i = 0; i < 3; i++) line(inner[0][0] + 0.6 + i * 0.7, inner[0][1] - 0.6, inner[0][0] + 1.4 + i * 0.5, inner[0][1] - 4 + i, C("#fff6ea"), 0.18);
      poly(tip, LEG, { bw: 0.6, v: 0.45 });
    });
  });
  const earL = ear([[45, 17], [45, 2.6], [53.4, 14]], [[47, 14], [46.6, 6.4], [51, 13]], [[45, 7.4], [45, 2.6], [47.6, 6]]);
  const earR = ear([[52, 15], [59.2, 2.6], [61.4, 16]], [[55, 13.4], [58.6, 6], [59.6, 14.4]], [[56.4, 7.4], [59.2, 2.6], [60.1, 7.8]]);
  function scene(f, t, ph) {
    const bob = sin(ph * 4) * 0.8;
    function leg(x, phase, far) {
      const s = sin(ph * 2 + phase), lift = max(0, cos(ph * 2 + phase)) * 4;
      const kx = x + s * 3, fy = 64 - lift, ex = x + s * 6, k = far ? -0.14 : 0;
      layer(() => {
        seg(x, 38 + bob, kx + 0.5, 50 - lift * 0.5, 3.3, 1.8, far ? LEG : FUR, far ? 0.06 : 0);
        seg(kx + 0.5, 50 - lift * 0.5, ex, fy - 2, 1.85, 1.3, LEG, k);
        blob([[ex, fy - 2, ex, fy - 1, 1.3, 1.6], [ex, fy - 0.8, ex + 2.7, fy - 0.8, 1.5, 1.4]], LEG, k, 1);
        line(ex + 1.4, fy - 0.6, ex + 1.6, fy + 0.4, C("#0c070e"), 0.15);
        line(ex + 2.8, fy - 0.8, ex + 3, fy + 0.2, C("#0c070e"), 0.15);
        if (!far) line(kx - 0.6 + (x - kx) * 0.45, 45 - lift * 0.3, kx - 0.2, 49 - lift * 0.5, C("#d86420"), 0.3);
      });
    }
    leg(27, PI, true);
    leg(47, 0, true);
    // ふさふさの尾
    layer(() => {
      const w = sin(ph * 2) * 2;
      blob([[20, 30.6 + bob, 11, 37 + w + bob * 0.3, 3.2, 4.2]], FUR);
      blob([[11.4, 36.6 + w, 8.2, 46.4 + w, 4.2, 1.2]], WHT);
      for (let i = 0; i < 5; i++) line(9 + i * 1.3, 37.6 + w + abs(i - 2), 7.6 + i * 1.2, 42 + w + (i % 2) * 2, C(i % 2 ? "#faf4ea" : "#ff9e48"), 0.22);
    });
    put(body, 0, bob);
    leg(22, 0, false);
    leg(42, PI, false);
    put(neck, 0, bob);
    const tw = f % 24 > 17 && f % 24 < 21 ? 0.3 : 0;
    tf(earL, -0.25 - tw, 50, 15, 0, bob);
    put(head, 0, bob);
    tf(earR, 0.3 + tw, 57, 15, 0, bob);
    if (f % 32 > 28) path([[54.4, 18 + bob], [56, 19 + bob], [57.8, 18 + bob]], 0.4, C("#251728"));
    else {
      ell(56.1, 17.6 + bob, 1.7, 2, C("#251728"));
      ell(56.4, 17.8 + bob, 1.05, 1.35, M("8a4a0c c87a14 ffb030 ffe080"), 0.1);
      ell(56.6, 17.8 + bob, 0.45, 0.85, C("#1a0c14"));
      dot(55.8, 16.8 + bob, 0.5, C("#ffffff"));
    }
    path([[53.6, 15.6 + bob], [56.4, 14.8 + bob], [58.6, 16 + bob]], 0.35, C("#6e220e"));
  }
  return run(scene);
})();
return maned_wolf_hi;
},
function(){
const nurikabe_hi = (() => {
  // ぬりかべ　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  fit(0.91);
  const W = M("43435a 5c5d76 787993 9597ab b2b4c4 cfd1dc e8e9f0", TX.stone(0.11));
  const MOSS = M("24482c 356336 4c8440 6ca84c 98cc5c c8e884", TX.grit(0.2));
  const wall = S(() => {
    layer(() => {
      box(13, 7, 46, 48, W, 4, 3.2, 0.62);
      // 石積みのすじ
      for (const [x0, y0, x1, y1] of [[13, 19.5, 24, 19], [47, 20.6, 58, 21], [13, 43, 27, 43.4], [44, 44, 58, 43], [30, 12, 42, 12.4], [22, 49.6, 34, 49], [36, 49.2, 50, 50]]) {
        line(x0, y0, x1, y1, C("#66677f"), 0.25);
        line(x0, y0 + 0.75, x1, y1 + 0.75, C("#c6c8d6"), 0.2);
      }
      for (const [x, y] of [[24, 19], [47, 21], [30, 12], [34, 49], [27, 43], [44, 44]]) line(x, y, x + 0.6, y - 5, C("#73748c"), 0.2);
      // ひび
      for (const p of [[[18, 7], [21, 12], [19.6, 15], [23, 20], [22, 23]], [[53, 54.6], [50, 49], [52, 46], [49, 41.6]], [[58, 16], [53, 17], [50, 14.6]], [[21, 12], [25, 13.4]], [[50, 49], [46, 48]]]) {
        path(p, 0.45, C("#43435a"));
        path(p.map(q => [q[0] + 0.8, q[1] + 0.4]), 0.2, C("#dcdde6"));
      }
      // 欠けとくぼみ
      for (const [x, y, r] of [[18, 29, 1.2], [54, 31, 1], [40, 16, 0.9], [20, 46, 1], [51, 11.6, 0.8]]) {
        ell(x, y, r, r * 0.8, C("#5c5d76"));
        line(x - r * 0.5, y + r, x + r, y + r * 0.6, C("#e8e9f0"), 0.2);
      }
    });
    // 苔
    for (const [x, y, rx, ry] of [[50.5, 8, 6, 2.6], [56, 10.4, 4, 2.2], [16.4, 52, 4.2, 2.6], [20.6, 54.2, 4, 1.9]]) {
      layer(() => {
        blob([[x, y, rx, ry], [x - rx * 0.5, y + 0.8, rx * 0.5, ry], [x + rx * 0.45, y + 1, rx * 0.4, ry * 1.2]], MOSS, 0, 1);
        for (let i = 0; i < 9; i++) dot(x + cos(i * 2.4) * rx * 0.7, y + sin(i * 2.4) * ry * 0.7, 0.36, C(i % 3 ? "#356336" : "#c8e884"));
      });
    }
  });
  const face = open => S(() => {
    for (const x of [26, 46]) {
      layer(() => {
        ell(x, 29, 5.6, 4.6, M("b8b4c4 dcd8e4 fffaf2"), 0.2);
        if (open) {
          ell(x, 31, 2.3, 2.3, C("#251728"));
          dot(x - 0.8, 30.2, 0.7, C("#ffffff"));
        }
        box(x - 6, 23.6, 13, open ? 6 : 9, W, 2.6, 1.6, 0.56);
        path([[x - 5.4, 29 + (open ? 0.3 : 3)], [x, 29.8 + (open ? 0 : 3.4)], [x + 5.4, 29 + (open ? 0.3 : 3)]], 0.7, C("#251728"));
      });
      path([[x - 4.6, 36.4], [x, 37.2], [x + 3.4, 36.6]], 0.3, C("#787993"));
    }
    for (const x of [20, 52]) {
      ell(x, 38, 3.2, 1.7, M("b4808e d49aa4 eab4bc"), 0.1);
      for (let i = -1; i < 2; i++) line(x + i * 1.6, 37.4, x + i * 1.6 - 0.7, 38.8, C("#a86a7c"), 0.15);
    }
    layer(() => {
      ell(36, 40.4, 4.2, 2.6, C("#4a2a40"));
      ell(36, 41.6, 2.6, 1.2, M("a44a60 d0687a f0949c"));
    });
  });
  const faceOpen = face(true), faceShut = face(false);
  const arm = s => S(() => {
    const x = s < 0 ? 13 : 58;
    layer(() => {
      blob([[x, 33, x + s * 6, 41, 3.7, 3.1], [x + s * 6.6, 42.4, 3.9, 3.7]], W, -0.04, 1.2);
      for (let i = -1; i < 2; i++) line(x + s * 7 + i * 1.7, 44.2, x + s * 7 + i * 1.7, 45.8, C("#43435a"), 0.25);
    });
  });
  const armL = arm(-1), armR = arm(1);
  const foot = s => S(() => {
    const x = s < 0 ? 24 : 47;
    layer(() => {
      blob([[x, 52, x, 60, 5.2, 4.7], [x + s, 61.5, 7.3, 3.4]], W, -0.06, 1.5);
      for (let i = -1; i < 2; i += 2) line(x + s + i * 2.4, 62.6, x + s + i * 2.6, 64.6, C("#43435a"), 0.25);
    });
  });
  const footL = foot(-1), footR = foot(1);
  function scene(f, t, ph) {
    const c = f % 24;
    const lift = c < 10 ? sin(c / 10 * PI) * 4 : 0;
    const side = floor(f / 24) ? 1 : -1;
    const y = 2 - lift;
    put(footL, 0, side === -1 ? -lift : 0);
    put(footR, 0, side === 1 ? -lift : 0);
    const sw = sin(ph * 2) * 2;
    put(armL, 0, y - sw);
    put(armR, 0, y + sw);
    put(wall, 0, y);
    put(f % 48 > 36 && f % 48 < 44 ? faceShut : faceOpen, 0, y, false);
    // 土ぼこり
    if (c >= 10 && c < 20) {
      const d = (c - 10) / 10, r = 2.8 * (1 - d) + 0.8;
      for (const s of [-1, 1]) {
        const x = 36 + side * 11.5 + s * (6 + d * 9);
        puff(x, 63 - d * 3, r, "#ecd8b4", "#b7936a");
        puff(x + s * 4, 65 - d * 6, r * 0.6, "#f6e6c4", "#c4a478");
        puff(x - s * 2.6, 64 - d * 2, r * 0.5, "#dcc49c", "#a88860");
        fx(x + s * 6, 62 - d * 9, C("#a88860"));
      }
    }
    // 寝息のしるし
    if (f % 48 > 36) {
      const q = (f % 48 - 36) / 12;
      const zx = 60 + q * 3, zy = 14 - q * 7, c2 = C("#5a78d0");
      fxl(zx, zy, zx + 3.4, zy, c2, 2); fxl(zx + 3.4, zy, zx, zy + 3.4, c2, 2); fxl(zx, zy + 3.4, zx + 3.4, zy + 3.4, c2, 2);
    }
  }
  return run(scene);
})();
return nurikabe_hi;
},
function(){
const toji_brewer_hi = (() => {
  // 酒蔵の杜氏　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  fit(0.91);
  const SKIN = M("8c4632 b96a48 da8a62 f4ac80 ffc89c ffdfb8", TX.soft(0.035));
  const INDIGO = M("111740 1a2458 26367a 34499e 4a68be 6c90da", TX.weave(0.07));
  const WHITE = M("8a94b4 a9b4cc c8d2e4 e4eaf4 fafcff", TX.weave(0.04));
  const WOOD = M("41200e 5a2e16 7e4420 a4622a c8883a e8ae58 fcd282", TX.grain(0.1, true));
  const PLANK = M("41200e 5a2e16 82461f ab662c cf8b3e ebb25e", TX.grain(0.12, false));
  const HOOP = M("2a1c14 4a3424 6e5030 94723e bc9854 e4c480", TX.brush(0.12));
  const stool = S(() => {
    layer(() => {
      box(6, 58, 22, 7.6, PLANK, 1, 1.6);
      line(7, 61.6, 27, 61.6, C("#5a2e16"), 0.25);
      for (const x of [9, 24]) dot(x, 60, 0.6, C("#41200e"));
    });
    for (const x of [13, 22]) {
      layer(() => {
        seg(x, 45, x, 55, 3.7, 3, INDIGO);
        line(x - 1, 47, x - 1.4, 53, C("#111740"), 0.2);
        blob([[x, 55.4, x + 2.8, 56.6, 2.8, 2.3]], WHITE, 0.03);
        line(x + 2.4, 54.6, x + 3, 57.6, C("#8a94b4"), 0.2);
        line(x - 2, 58.4, x + 5, 58.4, C("#5a2e16"), 0.5);
      });
    }
  });
  const torso = S(() => {
    layer(() => {
      poly([[10, 27], [24, 27], [27, 46], [8, 46]], WHITE, { bw: 2 });
      path([[9.6, 34], [11.6, 40], [10, 45]], 0.3, C("#a9b4cc"));
    });
    layer(() => {
      poly([[11, 35], [25, 35], [28, 52], [9, 52]], INDIGO, { bw: 1.4 });
      for (const x of [13.4, 18, 23]) path([[x, 38], [x + (x - 18) * 0.25, 45], [x + (x - 18) * 0.35, 51.4]], 0.35, C("#1a2458"));
      seg(10, 36, 26, 36, 1.3, 1.3, M("8a5c14 bc8c24 e8c060 fff0a8", TX.weave(0.15)));
      for (let x = 11; x < 27; x += 2.2) line(x, 49.4, x + 1, 49.4, C("#dce6fa"), 0.2);
      for (const [x, y] of [[18, 42.6], [20.2, 45], [18, 47.2], [15.8, 45]]) dot(x, y, 0.7, C("#c8d6f4"));
      path([[12, 28], [17.4, 35]], 0.9, INDIGO);
      path([[22, 28], [20, 34]], 0.9, INDIGO);
    });
  });
  const head = S(() => {
    layer(() => {
      blob([[18, 18, 9, 9.2], [22, 21.6, 5.4, 4.6]], SKIN, 0.02, 2);
      blob([[11, 20, 3.2, 4.2], [12.4, 15.6, 4, 3]], M("241820 3a2a32 5c4a55 807080", TX.fur(0.18, 1.2)), 0, 1.4);
      blob([[17, 12, 8.6, 4.2]], M("18101a 2c1e28 46303c 6a4a52 8c6a70", TX.fur(0.2, 0.4)));
      ell(13.4, 20.6, 1.8, 2.4, SKIN);
      line(13.2, 19.6, 13.8, 21.6, C("#b96a48"), 0.25);
      // 目・眉・鼻・口
      ell(21.6, 19.4, 0.95, 1.5, C("#251728"));
      dot(21.3, 18.7, 0.4, C("#ffffff"));
      path([[19.6, 16.8], [22, 16], [24.4, 17]], 0.45, C("#46303c"));
      path([[25.6, 19], [27.2, 21.4], [25.6, 22]], 0.3, C("#b96a48"));
      ell(22.8, 22.6, 2.1, 1.1, M("e07860 f08878 ffa894"), 0.1);
      path([[22.4, 24.8], [24, 25.4], [25.6, 24.2]], 0.35, C("#8a3a30"));
      for (let i = 0; i < 9; i++) dot(19 + i * 0.85, 25.8 + sin(i * 2) * 0.6, 0.3, C("#b97858"));
    });
    layer(() => {
      box(8.8, 11.6, 19.4, 4.2, WHITE, 1.6, 1.2, 0.72);
      for (let x = 11; x < 27; x += 3.2) line(x, 12.4, x - 0.8, 15, C("#a9b4cc"), 0.18);
      ell(9.4, 14, 1.8, 2, WHITE);
    });
  });
  const rim = S(() => {
    layer(() => {
      ell(47, 38, 19.2, 6.2, WOOD);
      torus(47, 38, 18, 5.4, 0.8, PLANK);
      ell(47, 38, 16.2, 4.5, M("b8a888 d8cbb0 eee4cc fbf6e6 ffffff", TX.grit(0.09)), 0.1);
    });
  });
  const barrel = S(() => {
    layer(() => {
      shape(28, 38, 66, 64.6, (x, y, px, py) => {
        const u = (x - 47) / 19;
        if (abs(x - 47) > 19.2 - (y - 38) * 0.1) return 0;
        const q = sqrt(max(0, 1 - u * u)), top_ = 38 + 6 * q, bot = 59 + 5 * q;
        if (y < top_ || y > bot) return 0;
        const hoop = y - top_, shade = 0.9 - abs(u + 0.34) * 0.66;
        for (const h0 of [3.6, 14.6]) {
          const d = hoop - h0;
          if (d > -0.5 && d < 0) return WOOD.r[2];
          if (d >= 0 && d < 3.2) return col(HOOP, shade + (d < 0.8 ? 0.22 : d > 2.4 ? -0.22 : 0) + (sin(x * 3.2 + d * 3) > 0.5 ? 0.1 : -0.06), px, py);
          if (d >= 3.2 && d < 4) return WOOD.r[1];
        }
        const stave = (((asinish(u) * 9) % 1) + 1) % 1;
        if (stave < 0.11) return WOOD.r[0];
        return col(WOOD, shade + (stave < 0.24 ? 0.14 : 0), px, py);
      });
      function asinish(u) { return Math.asin(cl(u, -1, 1)); }
      for (const [x, y] of [[36, 49.6], [58, 49.6], [39, 61], [55, 61]]) dot(x, y, 0.55, C("#e4c480"));
    });
  });
  function scene(f, t, ph) {
    const s = sin(ph * 2), c = cos(ph * 2);
    const lean = s * 1.5;
    put(stool);
    put(torso, lean, 0);
    put(head, lean, 0);
    // 鉢巻きの結び目の尾
    layer(() => {
      path([[9.4 + lean, 14], [6.6 + lean, 13 + s * 0.6], [4.4 + lean, 10.6 + s]], 1.2, WHITE);
      path([[9.4 + lean, 15], [6 + lean, 16.4 + c * 0.5], [4 + lean, 18.6 + c]], 1.2, WHITE);
    });
    put(rim);
    const tipx = 47 + c * 8, tipy = 39 + s * 2;
    const hx = 28 + c * 3, hy = 22 + s * 2;
    layer(() => {
      seg(hx - 3, hy - 5, tipx, tipy, 1.4, 1.5, PLANK, 0.05);
      seg(hx - 3.2, hy - 5.2, hx - 2.4, hy - 4.2, 1.7, 1.7, PLANK);
    });
    // かき混ぜる波紋と泡
    torus(tipx, tipy + 0.4, 5.2, 2, 0.45, C("#c8b896"));
    ell(tipx, tipy, 4, 2.2, M("d8cbb0 f2ead4 fffef6 ffffff"), 0.15);
    for (let i = 0; i < 13; i++) {
      const q = (t * 3 + i * 0.37) % 1;
      const x = 33 + (i * 11) % 28, y = 36.6 + (i % 4) * 0.8;
      const r = 0.5 + q * 1.8;
      ell(x, y, r + 0.3, r * 0.8 + 0.3, C("#bcae8c"));
      ell(x, y - 0.15, r, r * 0.8, M("e4d9bc f4eeda fffcf0 ffffff"), 0.1);
      if (r > 1.2) dot(x - r * 0.35, y - r * 0.4, 0.45, C("#ffffff"));
    }
    // 腕
    layer(() => {
      seg(14 + lean, 30, hx - 4, hy + 7, 3.5, 2.7, WHITE);
      seg(hx - 4, hy + 7, hx + 1, hy + 2, 2.1, 1.8, SKIN);
    });
    layer(() => {
      seg(22 + lean, 31, hx - 2, hy + 1, 3.5, 2.7, WHITE);
      line(22.6 + lean, 32.6, hx - 2.4, hy + 3.2, C("#a9b4cc"), 0.25);
      blob([[hx - 1.4, hy - 0.8, 2.9, 2.7], [hx - 0.4, hy - 0.2, hx + 0.8, hy - 1.2, 1.3, 1]], SKIN, 0, 1);
      for (let i = 0; i < 3; i++) line(hx - 2.8 + i * 1.1, hy - 2, hx - 2.2 + i * 1.1, hy + 0.6, C("#b96a48"), 0.15);
    });
    put(barrel);
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = 42 + i * 9 + sin(q * TAU + i * 2) * 2, y = 31 - q * 21;
      puff(x, y, q < 0.6 ? 2 : 1.2, "#ffffff", "#c8d4ea");
      puff(x + sin(q * 9 + i) * 1.7, y + 3.4, q < 0.6 ? 1.2 : 0.7, "#ffffff", "#c8d4ea");
    }
  }
  return run(scene);
})();
return toji_brewer_hi;
},
function(){
const samue_hi = (() => {
  // 作務衣　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  fit(0.91);
  const slub = (x, y) => TX.weave(0.055)(x, y) + (vn(x * 0.11, y * 0.9) - 0.5) * 0.11 + (vn(x * 0.06, y * 0.05) - 0.5) * 0.16;
  const AI = M("0f1638 17204a 22306c 2f438e 4360b0 5c7cc4 84a4da", slub);
  const LINEN = M("a89474 cbb898 e8d8b8 f8eed4", TX.weave(0.09));
  const CORD = M("6e5030 9a7a50 cfae78 f4dca8 fff0cc", TX.weave(0.16));
  const stitch = (x0, y0, x1, y1) => {
    const n = max(1, round(hypot(x1 - x0, y1 - y0) / 1.8));
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 0.55) / n;
      line(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b, C("#a8c0ee"), 0.18);
    }
  };
  const jacket = S(() => {
    layer(() => {
      poly([[23, 9], [31, 7], [41, 7], [49, 9], [50, 42], [36, 44], [22, 42]], AI, { bw: 2.2, v: 0.6 });
      for (const [x0, y0, x1, y1] of [[25, 26, 27.6, 40], [46.6, 14, 45.6, 27], [35, 37, 36, 43]]) {
        path([[x0, y0], [x1, y1]], 0.45, C("#17204a"));
        path([[x0 + 0.9, y0], [x1 + 0.9, y1]], 0.25, C("#5c7cc4"));
      }
      // 刺し子
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const x = 25.4 + i * 1.9, y = 14 + j * 2.6;
        if (j < 2 && i > 1) continue;
        line(x, y, x + 0.8, y, C("#84a4da"), 0.15);
      }
    });
    layer(() => { poly([[29, 7], [36, 22], [43, 7], [40, 7], [36, 16], [32, 7]], LINEN, { bw: 0.8 }); });
    layer(() => {
      poly([[41, 7], [45.4, 9], [30.4, 34.4], [26.8, 31]], AI, { bw: 1.1, v: 0.52 });
      stitch(44, 9.4, 29.6, 33.4); stitch(41.6, 8.4, 27.8, 31.4);
    });
    layer(() => {
      poly([[26.8, 8.2], [31, 6.8], [38.4, 21], [35, 24.4]], AI, { bw: 1.1, v: 0.5 });
      stitch(30.6, 8, 37.4, 21); stitch(28, 8.6, 35.4, 23);
    });
    layer(() => {
      box(39, 29, 8.4, 8.4, AI, 1, 1.2, 0.55);
      line(39.4, 30.8, 46.6, 30.8, C("#e8d8b8"), 0.3);
      stitch(40, 32.4, 40, 36); stitch(46, 32.4, 46, 36); stitch(40, 36, 46, 36);
    });
    stitch(23, 40.4, 36, 42.4); stitch(36, 42.4, 49, 40.4);
  });
  function scene(f, t, ph) {
    const w = sin(ph * 2), w2 = sin(ph * 2 - 1.2);
    // 下衣
    layer(() => {
      poly([[23, 38], [49, 38], [52 + w2, 64], [39 + w2, 65], [36, 48], [33 - w2, 65], [20 - w2, 64]], AI, { bw: 2, v: 0.46 });
      for (const [x0, x1] of [[27, 25 - w2], [45, 47 + w2], [31, 28 - w2], [42, 44 + w2]]) {
        path([[x0, 45], [x1, 60]], 0.45, C("#17204a"));
        path([[x0 + 1, 46], [x1 + 1, 59]], 0.25, C("#4360b0"));
      }
      stitch(20.6 - w2, 61.6, 33 - w2, 62.6); stitch(39.4 + w2, 62.6, 51.6 + w2, 61.6);
    });
    // 袖
    layer(() => {
      poly([[24, 9], [16, 12], [5 - w, 28 + w], [8 - w, 33 + w2], [15 - w, 35 + w2], [25, 25]], AI, { bw: 1.8, v: 0.66 });
      path([[22, 12], [14, 20], [9 - w, 29 + w]], 0.4, C("#22306c"));
      path([[23.4, 17], [17, 25], [13 - w, 32 + w2]], 0.4, C("#22306c"));
      path([[24, 14], [16, 22.6], [11.6 - w, 31 + w]], 0.25, C("#5c7cc4"));
      stitch(6 - w, 27.6 + w, 15 - w, 33.6 + w2);
    });
    layer(() => {
      poly([[48, 9], [56, 12], [67 + w2, 28 - w2], [64 + w2, 33 - w], [57 + w2, 35 - w], [47, 25]], AI, { bw: 1.8, v: 0.5 });
      path([[50, 12], [58, 20], [63 + w2, 29 - w2]], 0.4, C("#17204a"));
      path([[48.6, 17], [55, 25], [59 + w2, 32 - w]], 0.4, C("#17204a"));
      stitch(66 + w2, 27.6 - w2, 57 + w2, 33.6 - w);
    });
    put(jacket);
    // 結び紐
    layer(() => {
      path([[30, 35], [27 + w, 42], [27 + w2 * 2.5, 50]], 1.05, CORD);
      path([[31, 35], [33 + w2, 42], [32 + w * 2.5, 48]], 1.05, CORD);
      for (const [x, y] of [[27 + w2 * 2.5, 50], [32 + w * 2.5, 48]]) {
        dot(x, y + 0.4, 1.5, CORD);
        for (let i = -1; i < 2; i++) line(x + i * 0.6, y + 1.6, x + i * 1.1, y + 3.6, C("#cfae78"), 0.2);
      }
    });
    layer(() => {
      torus(27.6, 33, 2.4, 1.6, 0.9, CORD);
      torus(32.8, 33.2, 2.4, 1.6, 0.9, CORD);
      ell(30.2, 34.2, 1.9, 1.8, CORD);
    });
    // 風の線
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = 4 + q * 9, y = 40 + i * 7;
      if (q < 0.8) {
        const len = 6 - i;
        for (let k = 0; k < len * 2; k++) {
          const X = x + k * 0.5;
          fx(X, y + sin(k / 4 + ph * 2), C(k > len ? "#c8e8fc" : "#70b4e4"), 2);
        }
      }
    }
  }
  return run(scene);
})();
return samue_hi;
},
function(){
const spectroscope_hi = (() => {
  // 分光器　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  fit(0.95);
  const BLK = M("100c17 1c1826 2c2839 45405a 625e7e 8884a6 b8b4d0", TX.grit(0.06));
  const BRASS = M("4a2a08 7a4a10 b4761a e0a42c ffd25a ffe88c fff8d0", TX.brush(0.13));
  const BAND = [["a01830", "ff4a4a", "ff9a90"], ["b45408", "ff9a2a", "ffc878"], ["b89000", "ffe23a", "fff6a0"], ["147c34", "48d860", "a8f4a8"], ["0c6ca8", "30c8f0", "a0ecff"], ["1c34a0", "4a68f0", "98b0ff"], ["5c2090", "a050e0", "d0a0f8"]];
  const BM = BAND.map(b => M(b.join(" "), TX.soft(0.05)));
  const stand = S(() => {
    layer(() => {
      cyl(36, 27, 6, 16, BRASS);
      for (const y of [31, 39]) box(35, y, 8, 2.2, BRASS, 1, 0.8);
      box(27, 41, 24, 4.4, BRASS, 1.4, 1.4);
      line(29, 42.2, 47, 42.2, C("#fff8d0"), 0.2);
      for (const x of [29.6, 48.4]) dot(x, 43.6, 0.7, C("#4a2a08"));
    });
  });
  const tube = S(() => {
    layer(() => {
      xf(0.16, 37, 20);
      cyl(16, 13, 44, 15, BLK, true);
      // 革巻きの縫い目
      for (let x = 25; x < 34; x += 1.8) line(x, 24.4, x + 0.8, 24.4, C("#8884a6"), 0.16);
      for (let x = 41; x < 50; x += 1.8) line(x, 24.4, x + 0.8, 24.4, C("#8884a6"), 0.16);
      line(25, 15.6, 33, 15.6, C("#e0dcf8"), 0.3);
      line(41, 15.6, 49, 15.6, C("#e0dcf8"), 0.3);
      for (const x of [20, 36, 54]) {
        layer(() => {
          cyl(x, 12, 4.4, 17, BRASS, true);
          line(x + 1.2, 13, x + 1.2, 27.4, C("#7a4a10"), 0.18);
          dot(x + 2.8, 24, 0.55, C("#fff8d0"));
        });
      }
      layer(() => {
        cyl(60, 15, 5, 11, BLK, true);
        cyl(64, 13, 3.4, 15, BRASS, true);
        for (let y = 14; y < 27; y += 1.6) line(64.4, y, 66.4, y, C("#7a4a10"), 0.15);
      });
      layer(() => {
        ell(16, 20, 2.8, 7.5, BRASS);
        box(15, 16.6, 2.4, 7.6, C("#201a30"), 0.6, 0.1);
        box(15.6, 17.4, 1.2, 6, C("#fffef0"), 0.4, 0.1);
      });
    });
    xf();
    layer(() => {
      ell(39, 27.4, 4.2, 3.6, BRASS);
      torus(39, 27.4, 2, 1.7, 0.5, C("#7a4a10"));
      line(37.6, 26.2, 40.4, 28.6, C("#fff8d0"), 0.25);
    });
  });
  const panel = S(() => {
    layer(() => {
      box(8, 48, 56, 18.4, BLK, 3, 2);
      for (const [x, y] of [[10.4, 50], [61, 50], [10.4, 63.4], [61, 63.4]]) dot(x, y, 0.6, C("#b8b4d0"));
    });
  });
  function scene(f, t, ph) {
    put(stand);
    put(tube);
    // 白い入射光
    for (let k = 0; k <= 36; k++) {
      const x = 4 + k / 4, y = 9 + (x - 4) * 0.7;
      fx(x, y - 0.8, C("#fff0a0"), 2); fx(x, y + 1.4, C("#f4d860"), 2);
      fx(x, y, C("#fffef4"), 3); fx(x, y + 0.6, C("#ffffff"), 2);
    }
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 + k / 3) % 1;
      spark(4 + q * 9, 9 + q * 7, 1, "#ffe060");
    }
    put(panel);
    // 虹色の帯
    const on = floor(f / 4) % 12;
    for (let i = 0; i < 7; i++) {
      const lit = on === i || on > 7;
      const x = 12 + i * 7;
      layer(() => {
        box(x, 51, 6, 12.4, BM[i], 1.2, 1, lit ? 0.72 : 0.46);
        box(x + 0.9, 52, 1.1, lit ? 9 : 3.4, C(lit ? "#ffffff" : "#ffe8f0"), 0.5, 0.1);
        if (lit) box(x + 2.8, 52, 0.6, 4, C("#ffffff"), 0.2, 0.1);
        for (let y = 54.5; y < 63; y += 2.6) line(x + 2.4, y, x + 4.6, y, BM[i].r[lit ? BM[i].r.length - 2 : 1], 0.15);
      });
      if (on === i) {
        box(x - 1, 49.4, 8, 1.2, C("#ffffff"), 0.4, 0.1);
        box(x - 1, 63.8, 8, 1.2, C("#ffffff"), 0.4, 0.1);
      }
    }
    // 分かれる光
    for (let i = 0; i < 7; i++) {
      for (let k = 0; k < 7; k++) {
        if ((k + i * 2 - floor(f / 2)) % 4 < 2) {
          const a = 1 + k * 0.45, b = a + 0.4;
          fxl(44 + (i - 3) * a * 1.9, 40 + a * 2, 44 + (i - 3) * b * 1.9, 40 + b * 2, C(BAND[i][1]), 2);
        }
      }
    }
    if (f % 8 >= 4) spark(14, 16, 2, "#ffe060");
  }
  return run(scene);
})();
return spectroscope_hi;
},
function(){
const ointment_tube_hi = (() => {
  // 軟膏チューブ　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  const MET = M("5c6078 7c8298 a7aec4 d0d6e4 eef1f8 ffffff", TX.brush(0.09));
  const GRN = M("073828 0e5a44 17805a 24a66e 4cc88a 8ce6b0 c8fadc", TX.soft(0.04));
  const CREAM = M("b4aa80 d8cfa8 efe8c8 fffbe8 ffffff", TX.soft(0.09));
  const tubeArt = sq => S(() => {
    layer(() => {
      xf(0.55, 32, 28);
      poly([[13, 21], [25, 20 + sq], [45, 19], [49, 22], [49, 35], [45, 38], [25, 37 - sq], [13, 36]], MET, { bw: 2.2 });
      for (const [x0, y0, x1, y1] of [[15, 25, 22, 26], [16, 31.6, 23, 30.6], [18, 28.6, 22.6, 28.4]]) {
        line(x0, y0, x1, y1, C("#7c8298"), 0.3);
        line(x0, y0 + 0.8, x1, y1 + 0.8, C("#ffffff"), 0.25);
      }
      shape(24, 19, 40.4, 38, (x, y, px, py) => {
        if (y < 20 + sq * (x < 32 ? 1 - (x - 24) / 16 : 0) || y > 37 - sq * (x < 32 ? 1 - (x - 24) / 16 : 0)) return 0;
        const u = (y - 19) / 19;
        if ((x > 38.2 && x < 39.2)) return C("#8ce6b0");
        return col(GRN, 0.96 - abs(u - 0.28) * 1.3 + (abs(u - 0.2) < 0.05 ? 0.2 : 0), px, py);
      });
      box(29, 23.6, 4.2, 10.6, C("#ffffff"), 0.6, 0.1);
      box(25.8, 26.8, 10.6, 4.2, C("#ffffff"), 0.6, 0.1);
      line(33.4, 31.4, 36, 31.4, C("#b8dcc8"), 0.2);
      line(42, 21, 42, 36, C("#17805a"), 0.3);
      line(43.6, 21, 43.6, 36, C("#8ce6b0"), 0.2);
      layer(() => { cyl(49, 24, 5.2, 10, MET, true); for (let x = 50; x < 54; x += 1.3) line(x, 24.4, x, 32.8, C("#7c8298"), 0.16); });
      layer(() => { cyl(54.2, 26, 3.2, 6, MET, true); ell(57, 28.6, 0.9, 2.4, C("#3c4058")); });
    });
    // 巻かれた後端
    layer(() => {
      xf(0.55, 32, 28);
      blob([[12, 23.4, 12, 33.6, 4.4, 4.4]], MET, 0, 1);
      torus(12, 28.5, 3.4, 7.4, 0.55, C("#7c8298"));
      torus(12.3, 28.5, 2, 4.6, 0.5, C("#7c8298"));
      line(10.6, 24, 10.2, 31, C("#ffffff"), 0.35);
      dot(12.4, 28.6, 0.9, C("#5c6078"));
    });
    xf();
  });
  const tubes = [tubeArt(0), tubeArt(1), tubeArt(2)];
  const cap = S(() => {
    layer(() => {
      poly([[11, 51], [27, 51], [28.2, 63], [9.8, 63]], GRN, { bw: 1.5 });
      cyl(10.4, 52, 18.4, 12, GRN);
      for (let x = 12; x < 28; x += 2.4) {
        line(x, 55, x, 62.6, C("#0e5a44"), 0.3);
        line(x + 0.8, 55, x + 0.8, 62.6, C("#4cc88a"), 0.18);
      }
      ell(19, 51.5, 8.6, 3.1, GRN, 0.14);
      torus(19, 51.5, 6, 2, 0.4, C("#8ce6b0"));
      ell(19, 51.5, 4, 1.4, C("#073828"));
    });
  });
  function scene(f, t, ph) {
    const c = (f + 26) % 48;
    const out = c < 32 ? c / 32 : 1;
    const sq = c < 32 ? round(sin(c / 32 * PI) * 2) : 0;
    put(tubes[max(0, min(2, sq))]);
    // 押し出されるクリーム
    const pts = [[53.5, 41.5], [56.5, 45], [57, 50], [53, 53], [49, 54], [48, 58], [53, 61], [59, 59]];
    const n = out * (pts.length - 1);
    if (n > 0.2) {
      layer(() => {
        let tip = pts[0];
        for (let i = 1; i <= Math.ceil(n); i++) {
          const u = min(1, n - i + 1), a = pts[i - 1], b = pts[i];
          tip = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
          seg(a[0], a[1], tip[0], tip[1], 3, 3, CREAM);
        }
        for (let i = 1; i <= Math.ceil(n); i++) {
          const u = min(1, n - i + 1), a = pts[i - 1], b = pts[i];
          line(a[0] - 0.8, a[1] - 1.2, a[0] + (b[0] - a[0]) * u - 0.8, a[1] + (b[1] - a[1]) * u - 1.2, C("#ffffff"), 0.35);
        }
        dot(tip[0], tip[1], 1.6, CREAM);
      });
    }
    put(cap);
    if (c >= 30 && c < 44) spark(57, 49, c % 6 < 3 ? 2 : 1, "#60c8a0");
    if (f % 24 < 8) spark(34, 14, f % 8 < 4 ? 2 : 1, "#70c0f0");
  }
  return run(scene);
})();
return ointment_tube_hi;
},
function(){
const pancreas_organ_hi = (() => {
  // 膵臓　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  const PAN = M("7c3406 a4520e d27a16 f2a224 ffc440 ffe278 fff4b0", TX.grit(0.09));
  const BEAD = M("b05c0c da8418 f6ac2a ffcc4c ffe888 fff8c4");
  const DUCT = M("1a5438 2e7a50 48a866 7cd08a b8f0b0 e4ffd8", TX.soft(0.05));
  const lobes = [[17, 41, 11, 11], [20, 52, 8, 8], [26, 37, 10, 10], [33, 39, 10, 10], [40, 35, 10, 9.5], [47, 32, 9, 9], [54, 27, 8.5, 8], [60, 23, 6.5, 6], [13, 35, 7, 7], [28, 49, 7, 7]];
  const duct = [[16, 49], [19, 43], [26, 42], [34, 40], [41, 36], [49, 33], [55, 27], [61, 23]];
  const organ = S(() => {
    layer(() => {
      blob(lobes, PAN, 0, 1.2);
      // 小葉の粒
      for (let i = 0; i < 66; i++) {
        const b = lobes[i % lobes.length];
        const a = i * 2.4, d = 0.22 + (i % 7) * 0.11;
        const x = b[0] + cos(a) * b[2] * d, y = b[1] + sin(a) * b[3] * d;
        ell(x + 0.5, y + 0.6, 1.9, 1.55, C("#c46c12"));
        ell(x, y, 1.65, 1.35, BEAD, -0.04 + (x < 36 ? 0.08 : -0.06) + (y < 36 ? 0.06 : -0.05));
        dot(x - 0.55, y - 0.5, 0.33, C("#fff4b0"));
      }
    });
    layer(() => {
      path(duct, 1.8, DUCT);
      for (const [x0, y0, x1, y1] of [[26, 42, 24, 36], [34, 40, 37, 46], [41, 36, 39, 29], [49, 33, 52, 38], [55, 27, 52, 22]]) {
        seg(x0, y0, x1, y1, 1.05, 0.6, DUCT);
        line(x1, y1, x1 + (x1 - x0) * 0.5 - 1, y1 + (y1 - y0) * 0.4, C("#48a866"), 0.3);
      }
      for (let i = 1; i < duct.length; i++) line(duct[i - 1][0] - 0.3, duct[i - 1][1] - 0.8, duct[i][0] - 0.3, duct[i][1] - 0.8, C("#d4ffc8"), 0.18);
    });
    for (const [x, y, rx, ry] of [[14, 33.4, 2.6, 1.3], [24, 31.6, 2.2, 1.1], [39, 28.6, 2.2, 1.2], [53, 22.6, 1.9, 1]]) {
      ell(x, y, rx, ry, C("#fff8d0"));
      dot(x + rx + 0.9, y + 0.6, 0.45, C("#fff8d0"));
    }
  });
  function scene(f, t, ph) {
    const beat = f % 24;
    const p = beat < 3 ? 1.05 : beat < 6 ? 1.02 : 1;
    fit(0.96 * p);
    tf(organ, 0, 36, 36, 0, 0, p, p, false);
    // 管を流れる液
    for (let k = 0; k < 3; k++) {
      const q = (t * 2 + k / 3) % 1;
      const u = (1 - q) * (duct.length - 1), i = min(duct.length - 2, floor(u)), v = u - i;
      const x = duct[i][0] + (duct[i + 1][0] - duct[i][0]) * v, y = duct[i][1] + (duct[i + 1][1] - duct[i][1]) * v;
      ell(x, y, 1.45, 1.45, M("b8f0b0 e8ffd0 ffffff"), 0.15);
    }
    // 流れ出る滴
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k / 2) % 1;
      const x = 16 - q * 5, y = 52 + q * q * 13, r = q < 0.3 ? 1.2 : 2;
      layer(() => {
        blob([[x, y - r * 1.5, x, y, 0.3, r]], M("2e7a50 48a866 7cd08a b8f0b0 e4ffd8"), 0.08, 1);
        dot(x - r * 0.35, y - r * 0.3, 0.5, C("#ffffff"));
      });
    }
    if (beat < 8) spark(59, 13, beat < 4 ? 2 : 1, "#f0a820");
  }
  return run(scene);
})();
return pancreas_organ_hi;
},
function(){
const water_slide_hi = (() => {
  // ウォータースライダー　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  fit(0.89, 0, 1);
  const YEL = M("8a5004 c27a08 eaa612 ffd022 ffe85a fff8b0", TX.soft(0.04));
  const BLU = M("0c2668 14389a 1e58c8 2c80ea 52aaff a0d8ff", TX.soft(0.04));
  const WAT = M("1470ac 1c88c8 2cb4e4 66d8f4 b4f2ff ffffff", TX.soft(0.12));
  const POLE = M("454e68 6a7490 98a4c0 ccd6ea f0f4ff", TX.brush(0.07));
  const course = [[14, 13], [24, 11], [36, 14], [50, 17], [57, 23], [52, 30], [38, 31], [24, 33], [16, 39], [20, 46], [30, 49], [42, 50], [50, 56]];
  const at = q => {
    const u = q * (course.length - 1), i = min(course.length - 2, floor(u)), v = u - i;
    const a = course[i], b = course[i + 1];
    return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];
  };
  const slide = S(() => {
    for (const [x, y] of [[12, 14], [55, 26], [18, 40]]) {
      layer(() => {
        cyl(x, y, 4.2, 61 - y, POLE);
        for (let j = y + 8; j < 56; j += 9) { box(x - 0.6, j, 5.4, 1.6, POLE, 0.5, 0.6); }
      });
    }
    layer(() => {
      ell(38, 58, 28, 8, BLU);
      torus(38, 57, 26, 6.6, 0.8, M("5c80b8 98bce0 d8ecff ffffff"));
      ell(38, 56.5, 24.6, 5.5, WAT, -0.12);
      for (let i = 0; i < 24; i++) line(14 + i * 2, 63.2 + sin(i / 23 * PI) * 1.8, 14.8 + i * 2, 63.2 + sin(i / 23 * PI) * 1.8, C("#52aaff"), 0.3);
    });
    for (let i = 0; i < course.length - 1; i++) {
      const a = course[i], b = course[i + 1], m = i % 2 ? BLU : YEL;
      const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy), nx = -dy / l, ny = dx / l;
      const s = ny < 0 ? -1 : 1;
      layer(() => {
        seg(a[0], a[1], b[0], b[1], 5, 5, m);
        line(a[0] + nx * s * 3.6, a[1] + ny * s * 3.6, b[0] + nx * s * 3.6, b[1] + ny * s * 3.6, m.r[2], 0.45);
        line(a[0] - nx * s * 3.6, a[1] - ny * s * 3.6, b[0] - nx * s * 3.6, b[1] - ny * s * 3.6, m.r[m.r.length - 1], 0.3);
      });
    }
    for (let i = 1; i < course.length - 1; i++) dot(course[i][0], course[i][1] + 2.6, 0.55, C("#fff8d8"));
  });
  function scene(f, t, ph) {
    put(slide);
    // 水面の揺れ
    for (let i = 0; i < 6; i++) {
      const x = 16 + i * 8 + sin(ph * 2 + i) * 2, y = 55.6 + (i % 2) * 3.2;
      line(x, y, x + 3.6, y, C("#d8faff"), 0.3);
    }
    // 流れる水
    for (let k = 0; k < 90; k++) {
      const q = k / 90;
      const [x, y] = at(q);
      const m = ((k - f * 1.5) % 9 + 9) % 9;
      ell(x, y - 1.6, 1.3, 1, WAT.r[m < 3 ? 15 : m < 6 ? 10 : 7]);
      if (m < 1.5) dot(x - 0.3, y - 2, 0.4, C("#ffffff"));
    }
    // 浮き輪と子ども
    const q = ((f + 14) % 48) / 36;
    if (q <= 1) {
      const [x, y] = at(q);
      layer(() => {
        ell(x, y - 8, 4.3, 4.1, M("a85c38 c07448 e8a070 ffcca0 ffe4c4"), 0.06);
        blob([[x, y - 10.6, 4.5, 2.3], [x - 3.4, y - 9, 1.5, 2.2]], M("3a1a0e 6a3420 94522c c07840", TX.fur(0.18, 0.5)), 0, 1);
        ell(x - 1.6, y - 8, 0.65, 0.9, C("#251728"));
        ell(x + 1.8, y - 8, 0.65, 0.9, C("#251728"));
        path([[x - 0.9, y - 6], [x + 0.2, y - 5.4], [x + 1.2, y - 6]], 0.3, C("#8a3028"));
        dot(x - 2.8, y - 6.6, 0.7, C("#ff9480"));
        dot(x + 3, y - 6.6, 0.7, C("#ff9480"));
      });
      layer(() => {
        torus(x, y - 2.4, 5.2, 2.4, 2, M("6e0c20 a01830 d82c44 ff5468 ff98a0 ffd0d4"));
        for (const s of [-1, 1]) seg(x + s * 3.4, y - 3, x + s * 5.6, y - 2.6, 1.3, 1.3, M("a8b0cc d8deee ffffff"), 0.1);
        for (const s of [-1, 1]) dot(x + s * 2.6, y - 4.4, 1.3, M("c07448 e8a070 ffcca0"));
      });
    }
    // 水しぶき
    const s = (f + 14) % 48;
    const big = s >= 34 ? (s - 34) / 14 : -1;
    for (let k = 0; k < 13; k++) {
      const a = PI + (k + 0.5) / 13 * PI;
      const q2 = big >= 0 ? big : (t * 4 + k / 13) % 1;
      const d = big >= 0 ? 5 + q2 * 13 : 3 + q2 * 6;
      const x = 51 + cos(a) * d, y = 57 + sin(a) * d * 0.9 + q2 * q2 * (big >= 0 ? 8 : 4);
      const r = big >= 0 ? (2.2 * (1 - q2) + 0.4) * (k % 2 ? 0.65 : 1) : 0.7;
      puff(x, y, r, "#f4fdff", "#60d0f4");
      if (big >= 0 && k % 2) fx(51 + cos(a) * d * 0.7, 57 + sin(a) * d * 0.7, C("#b4f2ff"));
    }
  }
  return run(scene);
})();
return water_slide_hi;
},
function(){
const massage_chair_hi = (() => {
  // マッサージチェア　12fps・48コマ
  const size = 164, U = size / 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, atan2, PI } = Math;
  const TAU = PI * 2;
  let G = fb, BB = [size, size, -1, -1];

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const C = h => { const n = parseInt(h.replace("#", ""), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 色の並び(暗→明)を細かい段階に補間する
  function R(s) {
    const a = s.split(" ").map(C), n = (a.length - 1) * 3 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = min(a.length - 2, (i / 3) | 0);
      out[i] = mix(a[k], a[k + 1], i / 3 - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y, d = 0.7) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 材質: 色の段階と表面の凹凸(明るさの増減)
  const M = (s, t, d) => ({ r: typeof s === "string" ? R(s) : s, t, d });
  const TX = {
    grain: (a, vert) => (x, y) => {
      const u = vert ? x : y, w = vert ? y : x;
      return a * (sin(u * 1.25 + vn(w * 0.05, u * 0.13) * 7) * 0.7 + (vn(w * 0.3, u * 0.9) - 0.5) * 0.8);
    },
    weave: a => (x, y) => a * ((((x + y) & 3) < 2 ? 0.55 : -0.55) + ((x & 1) && (y & 1) ? 0.6 : 0) + (h2(x, y) - 0.5) * 0.5),
    fur: (a, ang) => {
      const c = cos(ang), s = sin(ang);
      return (x, y) => {
        const u = x * c + y * s, v = y * c - x * s;
        return a * ((vn(u * 0.2, v * 0.85) - 0.5) * 2.2 + (h2(x, y) - 0.5) * 0.35);
      };
    },
    stone: a => (x, y) => {
      const h = h2(x, y);
      return a * ((vn(x * 0.1, y * 0.1) - 0.5) * 1.5 + (vn(x * 0.34, y * 0.34) - 0.5) + (h > 0.95 ? -0.9 : h < 0.04 ? 0.8 : 0));
    },
    brush: a => (x, y) => a * ((vn(x * 0.08, y * 1.6) - 0.5) * 1.8),
    grit: a => (x, y) => a * ((vn(x * 0.28, y * 0.28) - 0.5) * 1.4 + (h2(x, y) - 0.5) * 0.6),
    soft: a => (x, y) => a * (vn(x * 0.09, y * 0.09) - 0.5) * 2
  };
  const col = (m, v, x, y, lx, ly) => (typeof m === "number" ? m : tone(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d));
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2);

  // 座標: 72マスの設計座標を拡大して描く
  let Z = 1, DX = 0, DY = 0, CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0;
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) { CA = cos(a); SA = sin(a); OX = ox; OY = oy; MX = tx; MY = ty; }
  const scx = X => (36.5 + (X - 36) * Z + DX) * U;
  const scy = Y => (36.5 + (Y - 36) * Z + DY) * U;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(scx(OX + MX + dx * CA - dy * SA) - 0.5), round(scy(OY + MY + dx * SA + dy * CA) - 0.5)];
  }
  function grow(b, x0, y0, x1, y1) {
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - OX, qy = (k & 2 ? y1 : y0) - OY;
      const X = scx(OX + MX + qx * CA - qy * SA), Y = scy(OY + MY + qx * SA + qy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    a = max(1, floor(a) - 1); b = max(1, floor(b) - 1); c = min(size - 2, Math.ceil(c) + 1); d = min(size - 2, Math.ceil(d) + 1);
    if (a > c || b > d) return;
    grow(BB, a, b, c, d);
    for (let y = b; y <= d; y++) {
      const wy = ((y + 0.5) / U - 36.5 - DY) / Z + 36 - OY - MY;
      for (let x = a; x <= c; x++) {
        const wx = ((x + 0.5) / U - 36.5 - DX) / Z + 36 - OX - MX;
        const lx = OX + wx * CA + wy * SA, ly = OY - wx * SA + wy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v) G[y * size + x] = v;
      }
    }
  }
  // 楕円(球面陰影)
  function ell(cx, cy, rx, ry, m, bias = 0) {
    rx += 0.25; ry += 0.25;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形(縁の面取り付き)
  function poly(p, m, o = {}) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = o.bw === undefined ? 1.3 : o.bw, base = o.v === undefined ? 0.62 : o.v, gr = o.g === undefined ? 0.34 : o.g;
    const ed = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l = hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, l * l, sg * dy / l, -sg * dx / l];
    });
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bi = 0;
      for (let i = 0; i < ed.length; i++) {
        const s = ed[i], x0 = s[0], y0 = s[1], y1 = y0 + s[3];
        if ((y0 > ly) !== (y1 > ly) && lx < s[2] * (ly - y0) / s[3] + x0) inside = !inside;
        const t = cl(((lx - x0) * s[2] + (ly - y0) * s[3]) / (s[4] || 1));
        const d = hypot(lx - x0 - s[2] * t, ly - y0 - s[3] * t);
        if (d < best) { best = d; bi = i; }
      }
      if (!inside) return 0;
      let v = base + gr * (0.5 - (0.45 * (lx - a) / (e - a || 1) + 0.55 * (ly - b) / (f - b || 1)));
      if (best < bw) v += (-0.45 * ed[bi][5] - 0.6 * ed[bi][6]) * 0.34 * (1 - best / bw * 0.5);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の板(面取り付き)
  function box(x0, y0, w, h, m, r = 1, bw = 1.4, base = 0.6) {
    const ax = x0 - 0.5, ay = y0 - 0.5, hw = w / 2, hh = h / 2, cx = ax + hw, cy = ay + hh;
    const rr = min(r + 0.3, hw, hh);
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = abs(px) - (hw - rr), qy = abs(py) - (hh - rr);
      const ox = max(qx, 0), oy = max(qy, 0), out = hypot(ox, oy);
      const d = out + min(max(qx, qy), 0) - rr;
      if (d > 0) return 0;
      let v = base + 0.2 * (0.5 - ((lx - ax) / w * 0.45 + (ly - ay) / h * 0.55));
      if (d > -bw) {
        let nx, ny;
        if (out > 0) { nx = ox / out; ny = oy / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
        if (px < 0) nx = -nx; if (py < 0) ny = -ny;
        v += (-0.45 * nx - 0.6 * ny) * 0.42 * (1 + d / bw * 0.6);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 円柱。flat=true で横向き
  function cyl(x0, y0, w, h, m, flat) {
    const ax = x0 - 0.5, ay = y0 - 0.5;
    shape(ax, ay, ax + w, ay + h, (lx, ly, x, y) => {
      const u = flat ? (ly - ay) / h : (lx - ax) / w;
      let v = 0.98 - abs(u - 0.32) * 1.3;
      if (abs(u - 0.26) < 0.06) v += 0.18;
      if (u > 0.9) v += 0.14;
      return col(m, v, x, y, lx, ly);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    r0 += 0.25; r1 += 0.25;
    const mr = max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - mr, min(y0, y1) - mr, max(x0, x1) + mr, max(y0, y1) + mr, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const dx = lx - x0 - t * ax, dy = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return 0;
      return col(m, lt(dx / r, dy / r, sqrt(1 - d2 / (r * r))) + bias, x, y, lx, ly);
    });
  }
  // 丸みをなめらかに融合した塊。部品は [x0,y0,x1,y1,r0,r1] の棒か [cx,cy,rx,ry] の楕円
  function blob(parts, m, bias = 0, k = 2.2) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of parts) {
      const el = p.length === 4, rx = el ? p[2] : max(p[4], p[5]), ry = el ? p[3] : rx;
      const x1 = el ? p[0] : p[2], y1 = el ? p[1] : p[3];
      a = min(a, p[0] - rx, x1 - rx); e = max(e, p[0] + rx, x1 + rx);
      b = min(b, p[1] - ry, y1 - ry); f = max(f, p[1] + ry, y1 + ry);
    }
    const height = (x, y) => {
      let h = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let v = 0;
        if (p.length === 4) {
          const nx = (x - p[0]) / p[2], ny = (y - p[1]) / p[3], d = nx * nx + ny * ny;
          if (d < 1) v = min(p[2], p[3]) * sqrt(1 - d);
        } else {
          const ax = p[2] - p[0], ay = p[3] - p[1];
          const t = cl(((x - p[0]) * ax + (y - p[1]) * ay) / (ax * ax + ay * ay || 1));
          const dx = x - p[0] - t * ax, dy = y - p[1] - t * ay, r = p[4] + (p[5] - p[4]) * t, d = r * r - dx * dx - dy * dy;
          if (d > 0) v = sqrt(d);
        }
        if (v > 0) {
          if (h > 0) { const q = max(k - abs(h - v), 0); h = max(h, v) + q * q / (4 * k); }
          else h = v;
        }
      }
      return h;
    };
    shape(a, b, e, f, (lx, ly, x, y) => {
      const h = height(lx, ly);
      if (h <= 0) return 0;
      const l = height(lx - 0.45, ly), r = height(lx + 0.45, ly), u = height(lx, ly - 0.45), d = height(lx, ly + 0.45);
      const gx = cl((r - l) / 0.9, -2.5, 2.5), gy = cl((d - u) / 0.9, -2.5, 2.5), n = sqrt(gx * gx + gy * gy + 1);
      return col(m, lt(-gx / n, -gy / n, 1 / n) + bias, x, y, lx, ly);
    });
  }
  const path = (p, r, m, bias) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, m, bias); };
  const line = (x0, y0, x1, y1, c, r = 0.2) => seg(x0, y0, x1, y1, r - 0.1, r - 0.1, c);
  const dot = (x, y, r, c) => ell(x, y, r - 0.25, r - 0.25, c);
  // 輪(立体の管)
  function torus(cx, cy, rx, ry, th, m, a0 = -9, a1 = 9) {
    shape(cx - rx - th, cy - ry - th, cx + rx + th, cy + ry + th, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = hypot(nx, ny) || 1e-6;
      const s = (e - 1) * ((rx + ry) / 2) / th;
      if (abs(s) > 1) return 0;
      const a = atan2(ny, nx);
      if (a < a0 || a > a1) return 0;
      return col(m, lt(nx / e * s, ny / e * s, sqrt(1 - s * s)), x, y, lx, ly);
    });
  }

  const ink = (c, k = 0.26) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);
  function comp(src, b, ox, oy, outline) {
    const x0 = max(1, b[0] - 1), y0 = max(1, b[1] - 1), x1 = min(size - 2, b[2] + 1), y1 = min(size - 2, b[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > size - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx > size - 2) continue;
        const i = y * size + x, j = ty * size + tx, c = src[i];
        if (c) G[j] = c;
        else if (outline && G[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - size] || src[i + size];
          if (n) G[j] = ink(n);
        }
      }
    }
    if (x0 <= x1 && y0 <= y1) grow(BB, max(1, x0 + ox), max(1, y0 + oy), min(size - 2, x1 + ox), min(size - 2, y1 + oy));
  }
  // 静止部品を作る
  function S(fn) {
    const g = G, bb = BB;
    G = new Uint32Array(size * size); BB = [size, size, -1, -1];
    fn();
    const s = { d: G, b: BB };
    G = g; BB = bb;
    return s;
  }
  const pool = [];
  let depth = 0;
  // その場で描く部品(輪郭線付きで重ねる)
  function layer(fn, outline = true) {
    const g = G, bb = BB;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    depth++;
    G = buf; BB = [size, size, -1, -1];
    fn();
    const tb = BB;
    G = g; BB = bb; depth--;
    if (tb[2] < 0) return;
    comp(buf, tb, 0, 0, outline);
    for (let y = tb[1]; y <= tb[3]; y++) buf.fill(0, y * size + tb[0], y * size + tb[2] + 1);
  }
  const du = v => round(v * Z * U);
  const put = (s, dx = 0, dy = 0, outline = true) => comp(s.d, s.b, du(dx), du(dy), outline);
  // 回転と伸縮(中心cx,cy)
  const work = new Uint32Array(size * size);
  function tf(s, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1, outline = true) {
    const px = scx(cx), py = scy(cy), tx = dx * Z * U, ty = dy * Z * U, ca = cos(a), sa = sin(a), b = s.b;
    const nb = [size, size, -1, -1];
    for (let k = 0; k < 4; k++) {
      const qx = ((k & 1 ? b[2] + 1 : b[0]) - px) * kx, qy = ((k & 2 ? b[3] + 1 : b[1]) - py) * ky;
      const X = px + tx + qx * ca - qy * sa, Y = py + ty + qx * sa + qy * ca;
      grow(nb, max(1, floor(X) - 1), max(1, floor(Y) - 1), min(size - 2, Math.ceil(X) + 1), min(size - 2, Math.ceil(Y) + 1));
    }
    for (let y = nb[1]; y <= nb[3]; y++) {
      for (let x = nb[0]; x <= nb[2]; x++) {
        const rx = x + 0.5 - px - tx, ry = y + 0.5 - py - ty;
        const sx = floor(px + (rx * ca + ry * sa) / kx), sy = floor(py + (ry * ca - rx * sa) / ky);
        if (sx >= b[0] && sx <= b[2] && sy >= b[1] && sy <= b[3]) work[y * size + x] = s.d[sy * size + sx];
      }
    }
    comp(work, nb, 0, 0, outline);
    for (let y = nb[1]; y <= nb[3]; y++) work.fill(0, y * size + nb[0], y * size + nb[2] + 1);
  }

  // ここから下は輪郭を付けない効果
  function raw(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) top[y * size + x] = c; }
  function fx(x, y, c, w = 2) {
    const p = world(x, y), o = (w - 1) >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(p[0] + i - o, p[1] + j - o, c);
  }
  function fxl(x0, y0, x1, y1, c, w = 2) {
    const a = world(x0, y0), b = world(x1, y1), n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) || 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a[0] + (b[0] - a[0]) * k / n), y = round(a[1] + (b[1] - a[1]) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) raw(x + i, y + j, c);
    }
  }
  function spark(x, y, r, c1, c2 = "#ffffff") {
    const p = world(x, y), a = C(c1), b = C(c2), L = round(r * 2.6) + 1;
    for (let k = 0; k <= L; k++) {
      const c = k <= L * 0.55 ? b : a;
      raw(p[0] + k, p[1], c); raw(p[0] - k, p[1], c); raw(p[0], p[1] + k, c); raw(p[0], p[1] - k, c);
    }
    const q = max(1, (L / 3) | 0);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = abs(i) + abs(j);
      if (d <= q) raw(p[0] + i, p[1] + j, b); else if (abs(i) === abs(j)) raw(p[0] + i, p[1] + j, a);
    }
  }
  // ふわっとした煙や泡(3段階の陰影と薄い縁)
  function puff(x, y, r, c, c2) {
    const p = world(x, y), rad = r * Z * U + 0.4, a = C(c), b = C(c2 || c), m = mix(a, b, 0.5), e = mix(b, C("#4a5478"), 0.3);
    const n = Math.ceil(rad);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = hypot(i, j) / rad;
      if (d > 1) continue;
      const s = (i + j) / rad;
      raw(p[0] + i, p[1] + j, d > 1 - 1.2 / rad && s > -0.3 ? e : s > 0.55 ? b : s > 0.05 ? m : a);
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = top[i] || fb[i];
        if (!c) {
          let n = fb[i - size];
          if (n) c = ink(n, 0.18);
          else {
            n = fb[i - 1] || fb[i + 1] || fb[i + size];
            if (n) c = ink(n, 0.24);
          }
        }
        data[i] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function run(scene) {
    const z = Z, dx = DX, dy = DY;
    return function(frame = 0) {
      const f = ((floor(frame) % N) + N) % N;
      fb.fill(0); top.fill(0);
      G = fb; BB = [size, size, -1, -1];
      fit(z, dx, dy); xf();
      scene(f, f / N, f / N * TAU);
      finish();
      return canvas;
    };
  }

  fit(0.95);
  const creases = (x, y) => TX.grit(0.06)(x, y) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.09;
  const LTH = M("0b0810 120e1a 221d30 38324c 565070 827ca0 b4aed0", creases);
  const WHT = M("78809c 9aa2ba c4ccde e6eaf4 fafbff ffffff", TX.soft(0.03));
  const GLOW = M("14307c 2a5ac8 3c8cf0 70c0ff c8f0ff ffffff");
  const stitch = (p) => {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = max(1, round(hypot(x1 - x0, y1 - y0) / 1.7));
      for (let k = 0; k < n; k++) line(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, x0 + (x1 - x0) * (k + 0.5) / n, y0 + (y1 - y0) * (k + 0.5) / n, C("#827ca0"), 0.15);
    }
  };
  const chair = S(() => {
    layer(() => {
      poly([[20, 6], [46, 6], [54, 14], [53, 46], [14, 46], [13, 14]], WHT, { bw: 3 });
      path([[16.4, 16], [17.4, 40]], 0.35, C("#9aa2ba"));
      path([[50.6, 16], [49.6, 40]], 0.35, C("#9aa2ba"));
      for (const x of [17, 50]) for (let y = 19; y < 27; y += 2) dot(x + (x < 30 ? 0.6 : -0.6), y, 0.5, C("#7c84a0"));
    });
    layer(() => {
      box(21, 9, 25, 34, LTH, 6, 3, 0.5);
      stitch([[23.6, 14], [23.6, 38]]); stitch([[43, 14], [43, 38]]);
      line(33.5, 19, 33.5, 40, C("#0b0810"), 0.35);
      line(34.4, 19, 34.4, 40, C("#565070"), 0.18);
    });
    layer(() => {
      box(25, 6, 17, 11.4, LTH, 4.4, 2.6, 0.62);
      stitch([[28, 14.4], [39, 14.4]]);
      line(28, 8.4, 37, 8.4, C("#b4aed0"), 0.3);
    });
  });
  const seat = S(() => {
    layer(() => {
      box(18, 40, 31, 10.4, LTH, 3.4, 2.4, 0.58);
      stitch([[21, 47.4], [46, 47.4]]);
      line(22, 41.6, 36, 41.6, C("#b4aed0"), 0.25);
    });
    layer(() => { box(19, 49, 29, 17, WHT, 4, 2.4); });
  });
  const legPad = sq => S(() => {
    for (const x of [22 + sq, 34]) {
      layer(() => {
        const w = 11 - sq;
        box(x, 50, w, 14, LTH, 3.4, 2, 0.52);
        line(x + 1.6, 55, x + w - 2.6, 55, C("#0b0810"), 0.3);
        line(x + 1.6, 55.9, x + w - 2.6, 55.9, C("#565070"), 0.18);
        stitch([[x + 2, 52], [x + w - 3, 52]]); stitch([[x + 2, 61.4], [x + w - 3, 61.4]]);
      });
    }
  });
  const pads = [legPad(0), legPad(1), legPad(2)];
  const arms = S(() => {
    for (const [x, s] of [[7, 1], [48, -1]]) {
      layer(() => {
        box(x, 31, 13.4, 26, WHT, 5.4, 3.4);
        path([[x + 6.5 + s * 2.4, 42], [x + 6.5 + s * 2.4, 52]], 0.5, C("#9aa2ba"));
        line(x + 3, 55, x + 10, 55, C("#9aa2ba"), 0.3);
      });
      layer(() => {
        box(x + 2, 30, 9.4, 9, LTH, 4, 2.4, 0.62);
        line(x + 4, 32, x + 8.4, 32, C("#b4aed0"), 0.25);
      });
    }
    layer(() => {
      box(52, 40.6, 5.4, 7.6, M("14203c 1e2c4c 2a3a60 40548a"), 1.2, 0.8);
    });
  });
  function scene(f, t, ph) {
    const sq = round((sin(ph * 2) + 1) * 1.2);
    put(chair);
    // もみ玉の波
    for (let i = 0; i < 4; i++) {
      const y = 21 + i * 6;
      const w = sin(ph * 3 - i * 1.3);
      const r = 2 + (w + 1) * 0.9;
      for (const x of [28, 39]) {
        layer(() => {
          ell(x, y, r, r * 0.85, w > 0.3 ? GLOW : LTH, w > 0.3 ? (w - 0.5) * 0.2 : 0.04);
          if (w > 0.3) {
            torus(x, y, r * 0.55, r * 0.46, 0.35, C("#a8e4ff"));
            dot(x - r * 0.35, y - r * 0.35, 0.5, C("#ffffff"));
          }
        }, false);
        torus(x, y, r + 0.6, r * 0.85 + 0.6, 0.35, C(w > 0.3 ? "#2a5ac8" : "#120e1a"), 0.2, 2.9);
      }
    }
    put(seat);
    put(pads[max(0, min(2, sq))]);
    put(arms);
    box(53, 42, 2, 2, C(f % 16 < 8 ? "#50ff90" : "#287050"), 0.6, 0.1);
    box(55.2, 42, 1.4, 2, C("#ffcc40"), 0.5, 0.1);
    box(53, 45, 3.4, 1.2, C("#5870a8"), 0.3, 0.1);
    // 効きを示す波線
    for (let k = 0; k < 2; k++) {
      const q = (t * 3 + k / 2) % 1;
      if (q > 0.8) continue;
      for (const s of [-1, 1]) {
        const x = 33.5 + s * (25 + q * 5), y = 16 + k * 3;
        for (let j = 0; j < 14; j++) fx(x + s * sin(j / 13 * PI * 3) * 0.7, y + j * 0.5, C(j < 5 ? "#ffd070" : "#f89420"), 2);
      }
    }
  }
  return run(scene);
})();
return massage_chair_hi;
}
]);
