window.pixelBatch("4521-hi",[
function(){
const smart_watch_hi = (() => {
  // スマートウォッチ　12fps・48コマ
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

  fit(0.93);
  const silicone = (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.1;
  const BAND = M("0a1028 101838 1a2756 283a7c 3c54a4 5c78c8 90a8e8", silicone);
  const CASE = M("0c0a12 17131f 2e2a3e 4a465e 76728e b4b0cc e8e4f8", TX.brush(0.08));
  const STEEL = M("3c4258 5a6078 8a92ac c4ccde f4f6ff ffffff", TX.brush(0.1));
  const BADGE = M("8c3804 b85008 f07c10 ffa828 ffd060 fff2b0");
  const body = S(() => {
    layer(() => {
      poly([[25, 4], [47, 4], [50, 20], [22, 20]], BAND, { bw: 1.8, v: 0.66 });
      poly([[22, 52], [50, 52], [47, 68], [25, 68]], BAND, { bw: 1.8, v: 0.5 });
      for (const s of [[28, 5.6, 26, 17], [44, 5.6, 46, 17]]) {
        const [x0, y0, x1, y1] = s;
        for (let k = 0; k < 7; k++) line(x0 + (x1 - x0) * k / 7, y0 + (y1 - y0) * k / 7, x0 + (x1 - x0) * (k + 0.5) / 7, y0 + (y1 - y0) * (k + 0.5) / 7, C("#90a8e8"), 0.18);
      }
      for (const y of [56.4, 60.4, 64.4]) {
        ell(36, y, 1.7, 1.25, C("#0a1028"));
        line(35, y + 1.6, 37, y + 1.6, C("#5c78c8"), 0.2);
      }
      for (const y of [8.6, 11.4]) line(30, y, 42, y, C(y > 9 ? "#3c54a4" : "#101838"), 0.3);
    });
    layer(() => {
      box(57, 25, 5.2, 9.4, STEEL, 1.6, 1.4);
      for (let y = 26.4; y < 34; y += 1.3) line(59, y, 61.6, y, C("#5a6078"), 0.16);
      box(58, 40, 3.2, 8.2, CASE, 1.4, 1.2, 0.74);
    });
    layer(() => {
      box(14, 14, 45.4, 44.4, CASE, 11, 3.2, 0.52);
      path([[17, 30], [17.2, 22], [20, 18], [26, 15.6], [40, 15.4]], 0.45, C("#e8e4f8"));
    });
    box(17, 17, 39.4, 38.4, C("#1c1830"), 8.4, 0.1);
    box(17.8, 17.8, 37.8, 36.8, C("#07060c"), 7.8, 0.1);
    path([[21, 25], [22.6, 21], [26.6, 19], [33, 18.6]], 0.35, C("#4c4868"));
    path([[52, 45], [50.4, 49.6], [46.4, 51.6]], 0.2, C("#2a2840"));
  });
  const RINGS = [[16, "ff3c6c", "4a1428", "ffa0b4", 0], [12, "8cf028", "243c14", "d8ff9c", 1.7], [8, "28d8f8", "0c3448", "b4f4ff", 3.4]].map(r => [r[0], C(r[1]), C(r[2]), C(r[3]), r[4]]);
  const HEART = [C("#ff4c78"), C("#ff8ca4"), C("#c42454")];
  function scene(f, t, ph) {
    put(body);
    for (const [r, on, off, hi, p] of RINGS) {
      const amount = 0.55 + 0.4 * sin(ph - p);
      shape(36 - r - 2, 36 - r - 2, 36 + r + 2, 36 + r + 2, (x, y) => {
        const d = hypot(x - 36, y - 36) - r + 0.25;
        if (d > 1.45 || d < -1.45) return 0;
        const a = ((atan2(x - 36, 36 - y) / TAU) + 1) % 1;
        if (a > amount) return off;
        return d > -0.7 && d < 0 ? hi : on;
      });
      const a = amount * TAU;
      ell(36 + sin(a) * r, 36 - cos(a) * r, 1.6, 1.6, on);
      dot(36 + sin(a) * r - 0.2, 36 - cos(a) * r - 0.2, 0.75, C("#ffffff"));
      dot(36, 36 - r + 0.25, 1.4, on);
    }
    // 中央の心拍
    const beat = f % 12 < 3, k = beat ? 1.16 : 1;
    shape(31, 31, 41, 41, (x, y) => {
      const u = (x - 36) / (3.4 * k), v = -(y - 35.8) / (3.1 * k);
      const q = u * u + v * v - 0.82;
      if (q * q * q - u * u * v * v * v > 0) return 0;
      if (hypot(u + 0.42, v - 0.4) < 0.24) return C("#ffffff");
      return beat ? HEART[1] : u * 0.5 - v * 0.7 > 0.42 ? HEART[2] : HEART[0];
    });
    // 通知の点
    const q = (f % 24) / 24;
    const bounce = abs(sin(q * PI * 2)) * 5 * (1 - q);
    layer(() => {
      ell(55, 17 - bounce, 5.6, 5.6, BADGE, 0.06);
      ell(53.2, 15 - bounce, 1.5, 1.1, C("#ffffff"));
    });
    if (f % 24 < 8) {
      const s = (f % 24) / 3;
      for (const [dx, dy] of [[0.7, -0.7], [1, 0], [0, -1]]) {
        fxl(55 + dx * (8 + s), 17 - bounce + dy * (8 + s), 55 + dx * (10.6 + s), 17 - bounce + dy * (10.6 + s), C("#f89c10"), 2);
      }
    }
  }
  return run(scene);
})();
return smart_watch_hi;
},
function(){
const agate_slice_hi = (() => {
  // 瑪瑙の輪切り　12fps・48コマ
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
  const ORG = R("5c1c04 8a3408 c45410 ee7c18 ffa63c ffcc78 ffe8b4");
  const WHT = R("9c94a4 c4bcc8 e4dee6 f8f4f4 ffffff");
  const BLG = R("28344c 3c4c68 586c8c 7c94b0 a8bed4 d0e2ee ecf6fc");
  const RIM = R("2a1c1a 4a3430 6c4e44 90705c b49478 d4bca0");
  const ROCK = M("2c1c1c 40302c 553c38 7a5a4c 9c7c68", TX.stone(0.22));
  const edge = a => 1 + 0.06 * sin(a * 3 + 1) + 0.04 * sin(a * 5 + 2) + 0.02 * sin(a * 11);
  const info = (x, y, cx, cy) => {
    const nx = (x - cx) / 31, ny = (y - cy) / 27;
    const a = atan2(ny, nx);
    return [a, hypot(nx, ny) / edge(a)];
  };
  // 縞の形は固定。画素ごとの位置と明るさを先に控える
  const cells = [];
  const under = S(() => {
    layer(() => {
      shape(2, 4, 70, 70, (x, y, px, py) => info(x, y, 36, 39)[1] <= 1 ? col(ROCK, 0.72 - (x - 8) / 90, px, py) : 0);
    });
    layer(() => {
      shape(2, 2, 70, 68, (x, y, px, py) => {
        const [a, d] = info(x, y, 36, 34);
        if (d > 1) return 0;
        const w = d + 0.028 * sin(a * 7 + d * 9) + 0.015 * sin(a * 13) + (vn(px * 0.13, py * 0.13) - 0.5) * 0.028;
        let light = 0.62 - (x - 36) / 90 - (y - 34) / 80 + (vn(px * 0.45, py * 0.45) - 0.5) * 0.11 + sin(w * 130) * 0.05;
        if (h2(px, py) > 0.975) light += 0.2;
        const bands = [[0.93, RIM, 0], [0.84, ORG, 0], [0.79, WHT, 0], [0.69, BLG, 0], [0.64, WHT, 0], [0.54, ORG, 0.12], [0.49, ORG, -0.25], [0.4, WHT, -0.1], [0.31, BLG, 0.1], [-9, WHT, -0.35]];
        let b = 0;
        while (w <= bands[b][0]) b++;
        cells.push(py * size + px, w, light + bands[b][2], b, px, py);
        return tone(bands[b][1], light + bands[b][2], px, py);
      });
    });
  });
  const RAMPS = [RIM, ORG, WHT, BLG, WHT, ORG, ORG, WHT, BLG, WHT];
  const gems = S(() => {
    [[31, 33, 5], [39, 31, 5.5], [36, 38, 5], [43, 36, 4], [33, 39, 3.5]].forEach(([x, y, r], i) => {
      layer(() => {
        poly([[x, y - r], [x + r * 0.9, y - r * 0.35], [x + r * 0.9, y + r * 0.4], [x, y + r], [x - r * 0.9, y + r * 0.4], [x - r * 0.9, y - r * 0.35]], M("7c90bc 9ab0d0 c4d8ee e6f2ff ffffff"), { bw: 0.9, v: 0.66 });
        poly([[x, y - r], [x, y], [x - r * 0.9, y - r * 0.35]], C("#ffffff"));
        poly([[x, y], [x + r * 0.9, y + r * 0.4], [x, y + r]], C(i % 2 ? "#a8a0d8" : "#8cb4dc"));
        poly([[x, y], [x + r * 0.9, y - r * 0.35], [x + r * 0.9, y + r * 0.4]], C(i % 2 ? "#c8c0ec" : "#b4d4f0"));
        line(x, y, x - r * 0.9, y + r * 0.4, C("#e6f2ff"), 0.18);
        dot(x - r * 0.3, y - r * 0.35, 0.45, C("#ffffff"));
      });
    });
  });
  function scene(f, t, ph) {
    put(under);
    // 縞を巡る光
    for (let k = 0; k < cells.length; k += 6) {
      const g = (((cells[k + 1] * 2.2 - f / 24) % 1) + 1) % 1;
      if (g < 0.13) fb[cells[k]] = tone(RAMPS[cells[k + 3]], cells[k + 2] + 0.3 * sin(g / 0.13 * PI), cells[k + 4], cells[k + 5]);
    }
    put(gems);
    // 巡る光点
    const a = ph;
    for (let k = 0; k < 18; k++) {
      const b = a - k * 0.045;
      fx(36 + cos(b) * 24.5 * edge(b), 34 + sin(b) * 21 * edge(b), C(k < 7 ? "#ffffff" : "#ffe8b8"), k < 5 ? 3 : k < 11 ? 2 : 1);
    }
    spark(36 + cos(a) * 24.5 * edge(a), 34 + sin(a) * 21 * edge(a), 3, "#ffe8b8");
    const tw = [[30, 31], [41, 29], [37, 41]][floor(f / 16) % 3];
    if (f % 16 < 8) spark(tw[0], tw[1], f % 16 < 4 ? 2 : 1, "#a8d8ff");
  }
  return run(scene);
})();
return agate_slice_hi;
},
function(){
const hand_mirror_hi = (() => {
  // 手鏡　12fps・48コマ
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

  fit(0.94);
  const GOLD = M("46240a 6e3c08 a86a10 da9c20 ffc93c ffe678 fff9c8", TX.grit(0.07));
  const GLASS = R("46689c 5a80b8 7ca8d8 a4ccee c8e6fa e8f8ff ffffff");
  const GEM = M("6c0c28 b82444 ff5a78 ffb0bc ffe4e8");
  const frameArt = S(() => {
    xf(0.7, 36, 36);
    layer(() => {
      seg(36, 47, 36, 65, 3.6, 3, GOLD);
      for (let y = 51; y < 63; y += 2.6) { line(33.4, y, 38.6, y + 1.2, C("#a86a10"), 0.3); line(33.4, y + 0.8, 38.6, y + 2, C("#ffe678"), 0.18); }
      ell(36, 66, 5.3, 4.5, GOLD);
      torus(36, 66, 3, 2.5, 0.3, C("#a86a10"));
      ell(36, 66, 1.5, 1.3, GEM);
      layer(() => { ell(36, 56, 4.9, 2.5, GOLD); });
    });
    layer(() => {
      blob([[36, 47.5, 8.2, 4.1], [31, 47, 3.1, 3.1], [41, 47, 3.1, 3.1]], GOLD, 0, 1.2);
      for (const x of [31, 41]) { torus(x, 47, 1.6, 1.6, 0.3, C("#a86a10")); dot(x, 47, 0.6, C("#fff9c8")); }
    });
    layer(() => {
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU;
        layer(() => { ell(36 + cos(a) * 19, 25 + sin(a) * 21, 3.3, 3.3, GOLD); });
        dot(36 + cos(a) * 19.6, 25 + sin(a) * 21.6, 0.6, C("#fff9c8"));
      }
      ell(36, 25, 19.6, 21.6, GOLD);
      torus(36, 25, 17, 19, 0.7, GOLD);
      for (let k = 0; k < 40; k++) {
        const a = k / 40 * TAU;
        dot(36 + cos(a) * 15.8, 25 + sin(a) * 17.8, 0.45, C(k % 2 ? "#ffe678" : "#6e3c08"));
      }
    });
    for (const [x, y] of [[36, 5], [18.5, 25], [53.5, 25], [36, 45]]) {
      layer(() => {
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * TAU - PI / 2;
          layer(() => { ell(x + cos(a) * 2.7, y + sin(a) * 2.7, 2.1, 2.1, GOLD, 0.08); });
          line(x + cos(a) * 2, y + sin(a) * 2, x + cos(a) * 3.8, y + sin(a) * 3.8, C("#a86a10"), 0.18);
        }
        layer(() => { ell(x, y, 1.9, 1.9, GEM); });
        dot(x - 0.6, y - 0.6, 0.45, C("#ffffff"));
      });
    }
    layer(() => {
      ell(36, 25, 14.6, 16.6, GOLD, -0.06);
      torus(36, 25, 13.8, 15.8, 0.5, GOLD);
      ell(36, 25, 13, 15, C("#46240a"));
    });
    xf();
  });
  // 鏡面の画素と、斜めの光を重ねる位置
  const cells = [];
  G = new Uint32Array(size * size);
  xf(0.7, 36, 36);
  shape(23, 9, 49, 41, (x, y, px, py) => {
    const nx = (x - 36) / 12.2, ny = (y - 25) / 14.2, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    let v = 0.6 - nx * 0.26 - ny * 0.34 + (vn(px * 0.05 + py * 0.03, py * 0.04) - 0.5) * 0.12;
    if (d > 0.84) v -= 0.16 * (nx + ny < 0 ? 1 : -0.8);
    cells.push(py * size + px, (x - 36) + (y - 25) * 0.9, v, px, py);
    return 0;
  });
  xf();
  G = fb;
  function scene(f, t, ph) {
    put(frameArt);
    const sweep = ((f + 6) % 48) * 2 - 24;
    for (let k = 0; k < cells.length; k += 5) {
      const d = cells[k + 1] - sweep;
      let v = cells[k + 2];
      if (abs(d) < 2.6) v = abs(d) < 1.7 ? 1 : 0.86;
      else if (abs(d + 6) < 1.1) v = 0.92;
      else if (abs(d + 9) < 0.5) v += 0.2;
      fb[cells[k]] = tone(GLASS, v, cells[k + 3], cells[k + 4]);
    }
    xf(0.7, 36, 36);
    path([[26.6, 22], [27.8, 18], [31.6, 13.8]], 0.7, C("#ffffff"));
    path([[26.4, 27], [27.2, 25]], 0.45, C("#ffffff"));
    xf();
    // 星のきらめき
    const c = f % 48;
    if (c >= 14 && c < 30) spark(46, 18, c < 18 || c > 25 ? 2 : c % 4 < 2 ? 4 : 3, "#ffc820");
    for (const [x, y, p] of [[13, 17, 0], [18, 8, 9], [61, 50, 18], [55, 60, 30], [12, 34, 38]]) {
      const s = (f + p) % 24;
      if (s < 9) spark(x, y, s < 3 || s > 5 ? 1 : 2, "#f0a010", "#ffe878");
    }
  }
  return run(scene);
})();
return hand_mirror_hi;
},
function(){
const shadow_clone_hi = (() => {
  // 分身の残像　12fps・48コマ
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

  const folds = (x, y) => TX.weave(0.045)(x, y) + (vn(x * 0.2, y * 0.07) - 0.5) * 0.13;
  const CLOTH = M("0c081c 151030 251c4c 37306c 4c4890 6c6cb4 9c9cd8", folds);
  const SKIN = M("8c4c34 c07450 f0ac7c ffd4ac ffead0", TX.soft(0.03));
  const RED = M("520414 8a1024 d02438 ff5a54 ff9c8c", TX.weave(0.07));
  const PLATE = M("444c6c 6a7290 a4acc8 dce2f4 ffffff", TX.brush(0.12));
  const K = C("#1c1030");
  function ninja(x, y, sway) {
    for (const s of [-1, 1]) {
      layer(() => {
        seg(x + s * 4, y + 12, x + s * 10, y + 19, 4.1, 3, CLOTH);
        seg(x + s * 10, y + 19, x + s * 11, y + 25, 3, 2.6, CLOTH);
        ell(x + s * 12.5, y + 27, 4.3, 2.3, CLOTH, -0.08);
        for (let k = 0; k < 3; k++) line(x + s * 8.4 + s * k * 0.5, y + 20.4 + k * 1.7, x + s * 12.6 + s * k * 0.1, y + 19.4 + k * 1.7, C("#c8c0e0"), 0.28);
        line(x + s * 12, y + 25.6, x + s * 12.4, y + 28.6, K, 0.2);
      });
    }
    layer(() => {
      path([[x - 4, y - 7], [x - 14, y - 6 + sway], [x - 21, y - 10 - sway]], 2.6, RED);
      path([[x - 6, y - 6], [x - 13, y - 1 - sway], [x - 19, y + 1 + sway]], 1.8, RED);
      line(x - 6, y - 7.6, x - 14, y - 7 + sway, C("#ff9c8c"), 0.2);
    });
    layer(() => {
      poly([[x - 9, y - 6], [x + 9, y - 6], [x + 7, y + 14], [x - 7, y + 14]], CLOTH, { bw: 2.2, v: 0.6 });
      path([[x - 7.4, y - 4], [x + 2, y + 7.6]], 0.7, C("#8c8cd0"));
      path([[x + 7.4, y - 4], [x + 2.4, y + 3]], 0.45, C("#4c4890"));
      box(x - 7.4, y + 8, 15.4, 3.2, RED, 0.6, 1);
      poly([[x + 2, y + 10], [x + 4.6, y + 10], [x + 5.6, y + 15.6], [x + 3.4, y + 15]], RED, { bw: 0.7 });
    });
    layer(() => {
      ell(x, y - 15, 11.1, 10.6, CLOTH);
      path([[x - 7.6, y - 21], [x - 3, y - 24.4], [x + 2, y - 25]], 0.4, C("#9c9cd8"));
      path([[x - 8, y - 9], [x, y - 6.6], [x + 8, y - 9]], 0.35, C("#151030"));
    });
    box(x - 7, y - 17, 15, 7.2, SKIN, 2.6, 1.4, 0.68);
    line(x - 5.6, y - 16.6, x + 6.4, y - 16.6, C("#c07450"), 0.4);
    for (const s of [-3, 4]) {
      ell(x + s, y - 13.8, 1.2, 1.7, K);
      dot(x + s - 0.4, y - 14.6, 0.5, C("#ffffff"));
      line(x + s - 2.2 * (s < 0 ? -1 : 1), y - 17, x + s + 1.2 * (s < 0 ? -1 : 1), y - 15.8, C("#4a2420"), 0.45);
    }
    layer(() => {
      box(x - 9, y - 22, 19.2, 4.2, PLATE, 1.4, 1.2);
      torus(x + 0.5, y - 20, 1.6, 1.2, 0.35, C("#37306c"));
      line(x + 0.5, y - 20, x + 2.2, y - 19, C("#37306c"), 0.25);
      for (const s of [-7, 8]) dot(x + s, y - 20, 0.55, C("#444c6c"));
    });
    layer(() => {
      for (const s of [-1, 1]) {
        layer(() => {
          seg(x + s * 8, y - 3, x + s * 11, y + 4, 3.1, 2.6, CLOTH, 0.08);
          seg(x + s * 11, y + 4, x + s, y + 3, 2.6, 2.4, CLOTH, 0.08);
        });
        line(x + s * 4, y + 1.2, x + s * 4.4, y + 5, C("#c8c0e0"), 0.3);
      }
    });
    layer(() => {
      ell(x, y + 3, 3.5, 3.1, SKIN);
      seg(x, y - 3, x, y + 1, 1.25, 1.25, SKIN, 0.06);
      for (let k = 0; k < 3; k++) line(x - 2.8, y + 2 + k * 1.3, x + 2.8, y + 2 + k * 1.3, C("#c07450"), 0.15);
    });
  }
  // マフラーの揺れ5通りを先に描いておく
  const pose = sway => { fit(0.89); return S(() => ninja(36, 37, sway)); };
  const poses = [-2, -1, 0, 1, 2].map(pose);
  fit(0.8);
  const ghosts = [-2, -1, 0, 1, 2].map(sway => S(() => ninja(36, 36, sway)));
  fit(1);
  const mask = new Uint8Array(size * size);
  const BLUE = [C("#2c6ce0"), C("#48a0f8"), C("#a8e4ff"), C("#78c4fc")];
  // 分身は市松模様の青い影(透けて見える)
  function clone(s, dx, dy, odd) {
    const ox = round(dx * 0.8 * U), oy = round(dy * 0.8 * U), d = s.d, b = s.b;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * size + x, c = d[i];
        if (!c) continue;
        const X = x + ox, Y = y + oy;
        if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) continue;
        const rim = !d[i - 1] || !d[i + 1] || !d[i - size] || !d[i + size];
        const lum = (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255);
        if (rim) top[Y * size + X] = BLUE[0];
        else if (((X + Y) & 1) === odd) top[Y * size + X] = lum < 210 ? BLUE[1] : lum < 420 ? BLUE[3] : BLUE[2];
      }
    }
  }
  function scene(f, t, ph) {
    const sway = max(-2, min(2, round(sin(ph * 4) * 2)));
    const shake = f % 4 < 2 ? 0 : (floor(f / 4) % 2 ? 1 : -1);
    const open = f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : f < 42 ? 0 : (f - 42) / 6;
    // 地面の影
    fit(1);
    ell(36, 66.2, 19, 1.9, C("#8890b8"));
    ell(36, 66.4, 13, 1.3, C("#4a5078"));
    if (open >= 0.15) {
      clone(ghosts[2 - sway], -17 * open, 1, 0);
      clone(ghosts[2 - sway], 18 * open, 1, 1);
      clone(ghosts[2 - sway], sin(ph * 3) * 6 * open, -10 * open, 0);
    }
    // 本体(分身より手前)
    fit(0.89);
    const body = poses[sway + 2], ox = du(shake);
    put(body, shake, 0);
    for (let y = body.b[1]; y <= body.b[3]; y++) {
      for (let x = body.b[0]; x <= body.b[2]; x++) if (body.d[y * size + x]) top[y * size + x + ox] = 0;
    }
    fit(1);
    if (f >= 32 && f < 46) {
      const q = (f - 32) / 14;
      for (let i = 0; i < 9; i++) {
        const s = i - 4;
        const x = 36 + s * (4 + q * 4), y = 61 - (i % 3) * 4 - q * 12, r = 4.2 * (1 - q) + 0.6;
        puff(x, y, r, "#eceefa", "#a8accc");
        puff(x - r * 0.7, y + r * 0.5, r * 0.6, "#f4f6ff", "#a8accc");
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const q = (t * 3 + i / 4) % 1;
        puff((i < 2 ? 14 : 58) + (i % 2) * 4 + sin(q * TAU) * 2, 64 - q * 6, 2 * (1 - q) + 0.4, "#e6e8f8", "#a8accc");
      }
    }
  }
  return run(scene);
})();
return shadow_clone_hi;
},
function(){
const dog_sled_hi = (() => {
  // 犬ぞり　12fps・48コマ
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

  fit(0.9);
  const WOOD = M("3a1808 5a2a10 884418 b4652a da8c3c f6b45c ffd894", TX.grain(0.12, false));
  const SNOW = [C("#98b4e0"), C("#c0d6f4"), C("#e4f0ff")];
  const fur = TX.fur(0.17, 0.35);
  const COATS = [
    M("22222f 34344a 505068 72728e 9a9ab4 c0c0d8", fur),
    M("542c0c 7a4418 aa6828 d49040 f2b864 ffd89c", fur),
    M("3c445c 586078 808aa4 aab4cc d4dcec f0f4ff", fur)
  ];
  const WHITE = M("9aa2c0 b8c0d8 dce2f0 f8faff ffffff", TX.fur(0.12, 0.6));
  const RUN = M("404a68 5a6480 8c98b4 ccd6ea ffffff", TX.brush(0.1));
  const BAG = M("520614 8a1428 c42a3c ee5058 ff8a80 ffc4b8", TX.weave(0.09));
  const RED = C("#e83848");
  function dog(x, y, coat, p, ph) {
    const run = ph * 3 + p;
    const b = sin(run * 2) * 0.6;
    const leg = (hx, phase, far) => {
      const s = sin(run + phase), up = max(0, cos(run + phase)) * 3;
      layer(() => {
        seg(hx, y + 3, hx - s * 4, y + 10 - up, 2.3, 1.6, coat, far ? -0.2 : 0);
        ell(hx - s * 4 - 1, y + 10.5 - up, 2.3, 1.55, WHITE, far ? -0.22 : 0.04);
        line(hx - s * 4 - 1.8, y + 10.8 - up, hx - s * 4 - 1.8, y + 12 - up, C("#7880a0"), 0.15);
      });
    };
    leg(x - 3, PI, true);
    leg(x + 9, 0, true);
    const w = sin(run) * 2;
    layer(() => {
      seg(x + 10, y - 2 + b, x + 15 + w * 0.5, y - 8 + b, 2.6, 3.2, coat);
      ell(x + 14 + w, y - 10 + b, 3.1, 3.1, WHITE);
      for (let k = 0; k < 4; k++) line(x + 12 + w + k * 1.2, y - 11.4 + b + k * 0.4, x + 11.4 + w + k * 1.4, y - 13.8 + b + abs(k - 1.5), WHITE.r[9], 0.3);
    });
    layer(() => {
      blob([[x + 3, y + b, 10.2, 6.6]], coat, 0, 1);
      blob([[x - 2.4, y + 2.2 + b, 5.6, 4.6]], WHITE);
      for (let k = 0; k < 6; k++) line(x + k * 2.2 - 1, y + 5.8 + b - abs(k - 2.5) * 0.3, x + k * 2.2, y + 7.6 + b - abs(k - 2.5) * 0.4, coat.r[3], 0.35);
    });
    leg(x - 5, 0, false);
    leg(x + 8, PI, false);
    // 引き具
    path([[x - 1, y - 5.4 + b], [x, y + b], [x + 1.4, y + 5 + b]], 0.85, M("8a1420 e83848 ff8a80"));
    path([[x, y - 1 + b], [x + 8, y - 3 + b]], 0.45, RED);
    dot(x + 0.2, y + 0.4 + b, 0.7, C("#ffd050"));
    const e = sin(run) > 0.6 ? 1 : 0;
    layer(() => {
      poly([[x - 6, y - 10 + b], [x - 3 + e, y - 18 + b], [x, y - 8 + b]], coat, { bw: 1.1, v: 0.45 });
      blob([[x - 7, y - 6 + b, 6.6, 6.1]], coat, 0.02, 1);
    });
    layer(() => {
      poly([[x - 12.2, y - 9 + b], [x - 12 + e, y - 17.2 + b], [x - 5.8, y - 10 + b]], coat, { bw: 1.2 });
      poly([[x - 11, y - 10 + b], [x - 11 + e, y - 14.6 + b], [x - 8, y - 10.4 + b]], M("d87884 ffa8b0 ffd0d4"), { bw: 0.6 });
    });
    layer(() => {
      blob([[x - 9, y - 3.5 + b, 5.1, 3.5], [x - 9, y - 4 + b, x - 14, y - 4 + b, 2.7, 2.25]], WHITE, 0.03, 1.4);
    });
    ell(x - 15.2, y - 4.9 + b, 1.55, 1.25, C("#1c1024"));
    dot(x - 15.6, y - 5.3 + b, 0.35, C("#c8c8e0"));
    ell(x - 8.6, y - 8 + b, 1.05, 1.5, C("#1c1024"));
    dot(x - 9, y - 8.7 + b, 0.45, C("#ffffff"));
    dot(x - 8.8, y - 11 + b, 0.7, C("#f8faff"));
    path([[x - 13.6, y - 2.2 + b], [x - 11.6, y - 1 + b], [x - 9.6, y - 1.6 + b]], 0.3, C("#8a1830"));
    if (cos(run) > 0) {
      ell(x - 11.8, y + 0.3 + b, 0.9, 1.4, C("#ff6878"));
      line(x - 11.8, y - 0.4 + b, x - 11.8, y + 0.8 + b, C("#c02840"), 0.15);
    }
  }
  const sled = S(() => {
    layer(() => {
      path([[42, 59], [46, 63], [64, 63], [68, 60], [68.6, 57.4]], 1.3, RUN);
      for (const x of [50, 62]) seg(x, 52, x, 62, 1.1, 1.1, WOOD);
    });
    layer(() => {
      poly([[44, 47], [50, 52], [66, 52], [65, 57], [48, 57], [43, 51]], WOOD, { bw: 1.2 });
      line(46, 51.4, 50, 54.6, C("#5a2a10"), 0.2); line(50, 54.6, 65, 54.6, C("#5a2a10"), 0.25); line(50, 55.4, 65, 55.4, C("#f6b45c"), 0.18);
      seg(65, 52, 68, 36, 1.55, 1.55, WOOD);
      seg(63, 37, 69, 36, 1.25, 1.25, WOOD);
      for (const [x, y] of [[50.4, 53], [61.6, 53], [65.6, 49]]) dot(x, y, 0.5, C("#ffd894"));
    });
    layer(() => {
      box(51, 43, 13.2, 9.4, BAG, 3.4, 2.4, 0.56);
      for (const x of [55, 60]) { line(x, 43.6, x, 51.6, C("#ffd050"), 0.4); dot(x, 47.4, 0.8, C("#8a5a10")); }
      path([[52.4, 45], [57.6, 44], [62.6, 45]], 0.2, C("#ffc4b8"));
    });
  });
  function scene(f, t, ph) {
    const bob = sin(ph * 6) * 0.6;
    path([[22, 25], [36, 32], [56, 42 + bob]], 0.55, M("3a1808 6a3418 b4652a"));
    path([[30, 39], [44, 41], [56, 44 + bob]], 0.4, C("#6a3418"));
    path([[22, 52], [40, 52], [46, 50 + bob]], 0.4, C("#6a3418"));
    put(sled, 0, bob);
    // 三頭の犬(奥から手前)
    layer(() => dog(23, 24, COATS[0], 4.2, ph));
    layer(() => dog(28, 37, COATS[2], 2.1, ph));
    layer(() => dog(20, 50, COATS[1], 0, ph));
    // 雪面と雪煙
    for (let x = 6; x < 68; x += 0.45) {
      if (((x + f * 2) % 13 + 13) % 13 >= 9) continue;
      const y = 65 + sin(x / 5) * 0.7;
      fx(x, y, SNOW[2]); fx(x, y + 0.8, SNOW[1]); fx(x, y + 1.6, SNOW[0]);
    }
    for (let i = 0; i < 8; i++) {
      const q = (t * 4 + i / 8) % 1;
      const x = [34, 62, 40, 64][i % 4] + q * 7, y = 63 - q * (4 + (i % 3) * 5);
      puff(x, y, 2.4 * (1 - q) + 0.3, "#ffffff", "#b4ccf0");
    }
    for (let i = 0; i < 9; i++) {
      const q = (t * 2 + i / 9) % 1;
      const x = 66 - q * 60, y = 7 + ((i * 17) % 31) + q * 9;
      fx(x, y, C("#8cb4ec"), i % 3 ? 2 : 3);
    }
  }
  return run(scene);
})();
return dog_sled_hi;
},
function(){
const save_crystal_hi = (() => {
  // セーブポイントの結晶　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const goldM = M(GOLD, "metal");
  const base = bake(() => {
    part(() => {
      ell(34, 56, 20, 6, M(GOLD, "metal", -0.14));
      rect(14, 52, 41, 5, goldM);
      ell(34, 52, 20, 5, M(GOLD, "soft", 0.04));
    });
    part(() => {
      rect(21, 48, 27, 4, goldM);
      ell(34, 48, 13, 3.6, M(GOLD, "soft", 0.12));
      ell(34, 48, 9.5, 2.5, GOLD[3]);
      ell(34, 48, 8, 2, C("#2fc0b4"));
      ell(34, 48, 4.5, 1.1, C("#b4fbe8"));
    });
    // 台座の彫り模様と宝石
    for (let x = 16; x <= 52; x += 3) {
      const y = 55.2 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 20, 2))) * 4;
      line(x, y, x + 1.2, y + 0.8, GOLD[2], 1);
    }
    path([[15, 54], [24, 56.6], [34, 57.4], [44, 56.6], [53, 54]], GOLD[12], 1);
    for (const x of [19, 34, 49]) {
      const y = x === 34 ? 59.3 : 58.2;
      part(() => { poly([[x - 2.2, y], [x, y - 1.8], [x + 2.2, y], [x, y + 1.8]], RED); });
      glint(x, y, RED[13], 1);
    }
  });
  const faces = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff e8fbff", 18);
  const edgeHi = C("#e8fbff"), edgeMid = C("#8fd8ff"), edgeLo = C("#b4fbe8");
  function ring(cy, rx, front) {
    for (let k = 0; k < 220; k++) {
      const a = k / 220 * TAU, s = Math.sin(a);
      if ((s >= 0) !== front) continue;
      const x = 34 + Math.cos(a) * rx, y = cy + s * 5;
      glint(x, y, front ? edgeLo : C("#2fc0b4"), front ? 2 : 1);
      if (front) glint(x, y + 0.8, C("#2fc0b4"), 1);
      if (k % 27 === 5) glint(x, y - 1, WHITE, 1);
    }
  }
  function scene(f) {
    use(base);
    const bob = 2 * Math.sin(f / 48 * TAU);
    const tp = [34, 6 + bob], bt = [34, 44 + bob], th = f / 48 * Math.PI / 2 + 0.3, v = [];
    for (let k = 0; k < 4; k++) v.push([34 + 16 * Math.cos(th + k * Math.PI / 2), 24 + bob + 4 * Math.sin(th + k * Math.PI / 2)]);
    part(() => {
      for (let k = 0; k < 4; k++) {
        const mid = th + k * Math.PI / 2 + Math.PI / 4;
        if (Math.sin(mid) < 0) continue;
        const p = v[k], q = v[(k + 1) % 4], lit = (1 - Math.cos(mid)) / 2;
        const face = (from, level) => (lx, ly, X, Y) => {
          const d = (ly - from) / 20;
          const streak = Math.sin((lx + ly * 0.7) * 0.75) > 0.86 ? 0.14 : 0;
          return pick(faces, level + lit * 0.34 - d * 0.1 + streak + NZ[Y * S + X] * 0.12, X, Y);
        };
        poly([tp, p, q], face(tp[1], 0.5));
        poly([p, q, bt], face(24 + bob, 0.22));
      }
      for (const p of v) {
        if (p[1] < 24 + bob) { path([tp, p, bt], faces[13], 1, true); continue; }
        line(tp[0], tp[1] + 1, p[0], p[1], edgeHi, 1, true);
        line(p[0], p[1], bt[0], bt[1] - 1, edgeMid, 1, true);
      }
      for (let k = 0; k < 4; k++) {
        const p = v[k], q = v[(k + 1) % 4];
        if (p[1] + q[1] >= 48 + 2 * bob) line(p[0], p[1], q[0], q[1], edgeLo, 2, true);
      }
      // 内部の屈折と反射
      poly([[28.5, 19 + bob], [32, 12 + bob], [30.2, 20 + bob]], edgeHi, true);
      line(27, 23 + bob, 29, 26 + bob, WHITE, 2, true);
      line(36, 30 + bob, 34.5, 37 + bob, edgeMid, 1, true);
    }, 0.5);
    for (let k = 0; k < 2; k++) {
      const t = (f / 48 + k / 2) % 1;
      ring(46 - t * 30, 21 - t * 5, true);
      ring(46 - t * 30, 21 - t * 5, false);
    }
    sparkle(14, 14, f % 24 < 12 ? 2 : 1, BLU[9]);
    sparkle(55, 28, (f + 12) % 24 < 12 ? 3 : 1, BLU[9]);
    sparkle(52, 9, (f + 6) % 24 < 12 ? 1.5 : 0, BLU[12]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return save_crystal_hi;
},
function(){
const tulou_fortress_hi = (() => {
  // 客家の円形土楼　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const cx = 34, rx = 28, ry = 14;
  const clay = R("4a2620 733828 a55a30 c47c40 d0884a e8aa68 ffd9a0", 18);
  const tileR = R("1d1c30 333650 565b78 727894 9aa0ba c8cede", 14);
  const base = bake(() => {
    part(() => {
      scan(cx - rx, 24, cx + rx, 61, (x, y, X, Y) => {
        const nx = (x - cx) / (rx - 0.6);
        if (Math.abs(nx) > 1) return 0;
        const e = Math.sqrt(1 - nx * nx) * (ry - 1);
        if (y > 46 + e || y < 24) return 0;
        const light = 0.78 - Math.pow((nx + 0.35), 2) * 0.33;
        if (y > 43 + e) {
          const stone = ((Math.floor(x / 3.2 + Math.floor((y - e) / 1.6) * 0.5)) & 1) ? 0.45 : 0.62;
          return pick(tileR, stone * light + NZ[Y * S + X] * 0.3, X, Y);
        }
        const layer = Math.sin((y - e) * 1.7) > 0.93 ? -0.12 : 0;
        const crack = HS[Y * S + X] > 0.95 ? -0.16 : 0;
        return pick(clay, light + NZ[Y * S + X] * 0.26 + layer + crack - Math.max(0, 30 - y) * 0.035, X, Y);
      });
    });
    // 正門
    part(() => {
      ell(34, 51, 6.5, 5.5, M(tileR, "stone", 0.08));
      rect(28, 51, 13, 9.4, M(tileR, "stone"));
    });
    part(() => {
      ell(34, 52, 4.2, 4.2, M(WOOD, "woodv", -0.22));
      rect(30, 52, 9, 8.4, M(WOOD, "woodv", -0.2));
      line(34, 48, 34, 60, WOOD[0], 2);
      for (const y of [52, 54.6, 57.2]) for (const x of [31.2, 36.8]) glint(x, y, GOLD[8], 1);
      ell(32.4, 55.6, 0.8, 0.8, GOLD); ell(35.8, 55.6, 0.8, 0.8, GOLD);
    });
    // 瓦の輪屋根
    part(() => {
      scan(cx - rx - 0.6, 8, cx + rx + 0.6, 40, (x, y, X, Y) => {
        const nx = (x - cx) / (rx + 0.4), ny = (y - 23) / (ry + 0.4);
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 1 || d < 0.52) return 0;
        const ang = Math.atan2(ny, nx), light = 0.6 - nx * 0.16 - ny * 0.2;
        const rib = Math.sin(ang * 46);
        if (d > 0.94) return pick(tileR, rib > 0.2 ? light + 0.05 : 0.08, X, Y);
        if (d > 0.77) return pick(tileR, light + rib * 0.22 + (Math.sin(d * 75) > 0.8 ? -0.2 : 0) + NZ[Y * S + X] * 0.12, X, Y);
        if (d > 0.72) return pick(tileR, light + 0.36, X, Y);
        if (d > 0.56) return pick(tileR, light - 0.14 + rib * 0.2 + (Math.sin(d * 75) > 0.8 ? -0.15 : 0), X, Y);
        return pick(tileR, 0.06, X, Y);
      });
    });
    // 中庭の回廊と地面
    part(() => {
      ell(cx, 23, rx * 0.52, ry * 0.52, (x, y, X, Y) => {
        const fx = (x - cx) / 13.6, fy = (y - 26.4) / 5.4;
        if (fx * fx + fy * fy > 1) {
          if (y < 21 && Math.abs(y - 18.4) < 0.45) return WOOD[2];
          return pick(clay, ((x * 0.9) % 3 < 1 ? 0.28 : 0.5) + NZ[Y * S + X] * 0.2, X, Y);
        }
        return pick(clay, 0.82 - (fx * fx + fy * fy) * 0.25 + (Math.sin(x * 2.2) * Math.sin(y * 3.4) > 0.6 ? -0.1 : 0), X, Y);
      });
    }, 0);
    // 祠
    part(() => {
      rect(31, 25, 7, 4.4, M(CREAM, "soft", 0.08));
      poly([[28.6, 25.4], [34, 20.6], [39.4, 25.4]], M(RED, "soft"));
      line(29.5, 24.6, 38.5, 24.6, RED[2], 1);
      line(34, 20.8, 34, 19.6, GOLD[9], 2);
    });
  });
  const glow = R("a55a30 ffcb3d ffe878 fffbd0", 8);
  function lantern(x, y, sw) {
    line(x, y - 4.5, x + sw, y, INK, 1);
    part(() => {
      ell(x + sw, y + 4.2, 3.7, 4.2, M(RED, "soft", 0.04));
      rect(x + sw - 2, y - 0.3, 5, 1.4, GOLD);
      rect(x + sw - 2, y + 7.6, 5, 1.4, GOLD);
    });
    for (const d of [-2, 0, 2]) path([[x + sw + d * 0.5, y + 1], [x + sw + d, y + 4.2], [x + sw + d * 0.5, y + 7.4]], d ? RED[3] : GOLD[7], 1);
    line(x + sw - 1.6, y + 2.6, x + sw - 0.8, y + 3.8, RED[13], 2);
    line(x + sw, y + 9, x + sw * 1.25, y + 12, GOLD[6], 2);
    line(x + sw - 0.8, y + 10, x + sw * 1.25 - 0.8, y + 12, GOLD[3], 1);
  }
  function scene(f) {
    use(base);
    for (let row = 0; row < 2; row++) {
      for (let k = -4; k <= 4; k++) {
        const a = k * 0.29, x = cx + Math.sin(a) * 25, y = 27 + row * 8.4 + Math.cos(a) * 13;
        if (row === 1 && Math.abs(k) < 2) continue;
        const lit = (k + row * 3 + 9 + Math.floor(f / 8)) % 4 !== 0;
        const w = Math.abs(k) > 3 ? 1.6 : 2.6;
        part(() => {
          rect(x - w / 2 - 0.3, y, w + 0.6, 3.8, WOOD[2]);
          rect(x - w / 2 + 0.3, y + 0.7, w - 0.6, 2.4, lit ? glow[4] : WOOD[0]);
          if (lit) { rect(x - w / 2 + 0.3, y + 0.7, w - 0.6, 1, glow[6]); line(x, y + 0.8, x, y + 2.6, WOOD[5], 1); }
          line(x - w / 2 - 0.6, y + 4, x + w / 2 + 0.1, y + 4, clay[16], 1);
        }, 0.4);
      }
    }
    const fire = 0.25 + 0.08 * Math.sin(f / 48 * TAU * 3);
    ell(cx, 28.4, 3 + fire * 4, 1.4 + fire, glow[5], true);
    rect(33, 26.2, 2.6, 2.6, f % 16 < 8 ? GOLD[7] : GOLD[11]);
    const sw = 1.4 * Math.sin(f / 48 * TAU);
    lantern(23, 46, sw);
    lantern(45, 46, sw);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return tulou_fortress_hi;
},
function(){
const mimosa_branch_hi = (() => {
  // ミモザの枝　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const leafA = R("14453a 1f7040 3f8a68 74b088 b4dcc0", 10), leafB = R("1f5a40 3aa04a 74c850 a8dc78 d8f4b0", 10);
  const fluff = R("8a5412 cf8d1e f0b828 ffcb3d ffe878 fff4a0 fffbd0", 14);
  function frond(x0, y0, x1, y1, sway) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy), dx = ux / L, dy = uy / L;
    part(() => {
      for (let k = 2; k < L; k += 2.2) {
        const t = k / L, x = x0 + ux * t + sway * t, y = y0 + uy * t, l = 6.2 * (1 - t * 0.5);
        for (const s of [-1, 1]) {
          const ex = x + (dx - s * dy) * l * 0.75, ey = y + (dy + s * dx) * l * 0.75;
          seg(x, y, ex, ey, 1.05, 0.35, s < 0 ? leafA : leafB);
          line(x, y, ex, ey, s < 0 ? leafA[8] : leafB[8], 1);
        }
      }
      line(x0, y0, x1 + sway, y1, leafA[3], 2);
    }, 0.5);
  }
  function makePuff(r) {
    return bake(() => {
      part(() => {
        for (let k = 0; k < 11; k++) {
          const a = k / 11 * TAU;
          ell(34 + Math.cos(a) * r * 0.78, 34 + Math.sin(a) * r * 0.78, r * 0.34, r * 0.34, fluff);
        }
        ell(34, 34, r * 0.86, r * 0.86, (x, y, X, Y, nx, ny, nz) => {
          const h = h2(X >> 1, Y >> 1);
          return pick(fluff, 0.28 + 0.62 * (-0.42 * nx - 0.52 * ny + 0.72 * nz) + (h - 0.5) * 0.42, X, Y);
        });
      }, 0.5);
      for (let k = 0; k < 6; k++) {
        const a = k * 2.4, d = r * (0.2 + (k % 3) * 0.24);
        glint(34 + Math.cos(a) * d, 34 + Math.sin(a) * d, fluff[13], 1);
        line(34 + Math.cos(a) * d - 0.4, 34 + Math.sin(a) * d + 0.4, 34 + Math.cos(a) * d, 34 + Math.sin(a) * d, fluff[11], 1);
      }
    });
  }
  const list = [
    [32, 14, 3.6], [38, 12, 3], [26, 18, 3], [33, 21, 3.4],
    [50, 26, 3.6], [46, 31, 3.2], [53, 33, 3], [48, 38, 3.4], [52, 45, 2.8],
    [34, 36, 3.8], [28, 40, 3.4], [37, 43, 3], [31, 47, 3.6], [26, 51, 3],
    [33, 54, 3.2], [29, 57, 2.6], [17, 33, 3], [16, 37, 2.6], [50, 51, 2.4]
  ];
  const puffs = {};
  for (const q of list) puffs[q[2]] = puffs[q[2]] || makePuff(q[2]);
  function scene(f) {
    post.length = 0;
    const ph = f / 48 * TAU, s = Math.sin(ph) * 1.6;
    frond(46, 13, 18, 11, s);
    frond(40, 20, 13, 31, s);
    frond(48, 18, 57, 39, s);
    frond(36, 32, 19, 53, s);
    part(() => {
      seg(58, 9, 46, 13, 2.2, 1.8, M(WOOD, "wood"));
      seg(46, 13, 36, 32, 1.8, 1.2, M(WOOD, "woodv", -0.08));
      seg(36, 32, 30, 46, 1.2, 0.7, M(WOOD, "woodv", -0.08));
      path([[57, 8], [46, 12], [37, 29]], WOOD[10], 1);
    });
    list.forEach((q, k) => {
      const w = Math.sin(ph + k * 1.3);
      const x = q[0] + s * q[1] / 50, y = q[1] + w * 0.9;
      line(x, y, x + (x < 40 ? 3 : -3), y - 3.5, leafA[4], 1);
      use(puffs[q[2]], x - 34, y - 34);
    });
    for (let k = 0; k < 14; k++) {
      const t = (f / 48 + k * 0.37) % 1;
      const x = 8 + (k * 23) % 50 + Math.sin(t * TAU + k) * 2;
      const y = 22 + (k * 17) % 26 + t * 14;
      glint(x, y, t < 0.5 ? GOLD[11] : GOLD[7], k % 3 ? 1 : 2);
      if (k % 3 === 0 && t > 0.2 && t < 0.8) { glint(x + 1, y, GOLD[3], 1); glint(x, y + 1, GOLD[3], 1); }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return mimosa_branch_hi;
},
function(){
const blowgun_tube_hi = (() => {
  // 吹き矢の筒　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const bamboo = R("14453a 1f7040 4c9a3c 74c850 a8d860 e0f098"), ux = 0.8, uy = -0.6;
  const base = bake(() => {
    part(() => {
      seg(10, 46, 43, 21, 4.6, 4.6, M(bamboo, "soft"));
      for (let k = -2; k <= 2; k++) line(12 - uy * k * 1.5, 44.5 + ux * k * 1.5, 40 - uy * k * 1.5, 23.3 + ux * k * 1.5, bamboo[k < 0 ? 4 : 9], 1, true);
      for (const t of [0.04, 0.5, 0.96]) {
        const x = 10 + 33 * t, y = 46 - 25 * t, ramp = t === 0.5 ? RED : GOLD;
        seg(x - ux * 2.2, y - uy * 2.2, x + ux * 2.2, y + uy * 2.2, 5.1, 5.1, M(ramp, "metal"));
        for (let k = -2; k <= 2; k++) {
          const ox = x + ux * k * 0.95, oy = y + uy * k * 0.95;
          line(ox + uy * 4.6, oy - ux * 4.6, ox - uy * 4.6, oy + ux * 4.6, ramp[k % 2 ? 3 : 11], 1, true);
        }
      }
      ell(43.8, 19.3, 2.6, 3.4, bamboo[9]);
      ell(44, 19.2, 1.7, 2.3, INK);
      line(15, 39, 21, 34.5, bamboo[13], 2);
    });
  });
  function dart(x, y, dx, dy, ramp) {
    seg(x - dx * 11, y - dy * 11, x, y, 0.75, 0.75, WOOD);
    line(x - dx * 2, y - dy * 2, x + dx * 2.6, y + dy * 2.6, MET[11], 1);
    const bx = x - dx * 11, by = y - dy * 11;
    for (const s of [-1, 1]) {
      poly([[bx + dx * 4.5, by + dy * 4.5], [bx - s * dy * 3.6, by + s * dx * 3.6], [bx - dx * 3, by - dy * 3]], M(ramp, "soft", s < 0 ? 0.08 : -0.22));
      for (let k = 0; k < 3; k++) line(bx + dx * (2 - k * 1.6), by + dy * (2 - k * 1.6), bx - s * dy * 2.6 + dx * (0.6 - k * 1.4), by + s * dx * 2.6 + dy * (0.6 - k * 1.4), ramp[s < 0 ? 11 : 2], 1, true);
    }
    line(bx - dx * 3, by - dy * 3, bx + dx * 4, by + dy * 4, CREAM[9], 1);
  }
  const quiver = bake(() => {
    part(() => { dart(42, 33, -0.25, 0.97, RED); });
    part(() => { dart(49, 32, 0, 1, GRN); });
    for (const x of [42, 49, 55]) line(x, 34, x, 45, WOOD[9], 2);
    part(() => {
      for (const q of [[42, 35, RED], [49, 33, GRN], [55, 37, RED]]) {
        poly([[q[0], q[1]], [q[0] + 4, q[1] + 4], [q[0], q[1] + 9], [q[0] - 4, q[1] + 4]], M(q[2], "soft"));
        line(q[0], q[1] + 1, q[0], q[1] + 9, CREAM[10], 1);
        for (const k of [3, 5]) { line(q[0], q[1] + k + 1, q[0] - 2.4, q[1] + k - 1, q[2][11], 1, true); line(q[0], q[1] + k + 1, q[0] + 2.4, q[1] + k - 1, q[2][2], 1, true); }
      }
    });
    part(() => {
      seg(48.5, 48, 48.5, 57, 9, 9, M(WOOD, "woodv"));
      rect(39, 44, 20, 4.2, M(WOOD, "wood", 0.14));
      for (const x of [43.5, 48.5, 53.5]) line(x, 48, x, 63, WOOD[2], 1, true);
      rect(39.5, 49.5, 18, 2.4, M(RED, "cloth"));
      rect(39.5, 56, 18, 2.4, M(RED, "cloth"));
      line(40, 52.4, 57, 52.4, GOLD[9], 1); line(40, 55.4, 57, 55.4, GOLD[9], 1);
      for (let x = 41; x < 57; x += 2.5) line(x, 49.6, x + 1.6, 51.4, GOLD[7], 1, true);
    });
    part(() => { ell(48, 54, 2.6, 2.6, GOLD); ell(48, 54, 1, 1, RED[4]); });
  });
  function scene(f) {
    const ph = f / 48 * TAU, sw = Math.sin(ph) * 2;
    use(base);
    part(() => {
      line(25, 34, 25 + sw, 45, RED[4], 2);
      line(26.2, 34, 26.2 + sw, 45, RED[8], 2);
      poly([[23 + sw, 47], [28 + sw, 47], [30 + sw * 1.5, 57], [21 + sw * 1.5, 57]], (x, y, X, Y) => pick(RED, 0.55 + Math.sin((x - sw * (y - 40) / 12) * 4) * 0.22 - (y - 50) * 0.015, X, Y));
      ell(25 + sw, 46, 2.5, 2.3, GOLD);
      line(23 + sw, 48.4, 28 + sw, 48.4, GOLD[9], 2);
    });
    use(quiver);
    const t = ((f + 5) % 24) / 24;
    if (t < 0.6) {
      const x = 52 + t * 8, y = 14 - t * 6;
      part(() => {
        seg(x - 6, y + 4.5, x + 3, y - 2, 0.75, 0.75, WOOD);
        line(x + 3, y - 2, x + 5, y - 3.5, MET[11], 1);
        poly([[x - 4, y + 3], [x - 10, y + 3], [x - 7, y + 7]], M(RED, "soft"));
      });
      for (let k = 0; k < 14; k++) {
        glint(x - 10 - k * 0.45, y + 2 + k * 0.24, BLU[12], 1);
        glint(x - 2 - k * 0.45, y + 9 - k * 0.1, BLU[8], 1);
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const r = 3 + (t - 0.6) * 12;
        glint(45 + r * (0.5 + k * 0.3), 18 - r * (0.9 - k * 0.3), BLU[12]);
        glint(45 + r * (0.3 + k * 0.3), 18 - r * (0.6 - k * 0.3), BLU[9], 1);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return blowgun_tube_hi;
},
function(){
const yatate_brush_hi = (() => {
  // 矢立　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const brass = R("4a2a08 8a5412 cf8d1e eab030 ffcb3d ffe878 fffbd0", 18);
  const inkR = R("06040c 171120 2c2240 4a3c60 858ca6", 10);
  const ux = 0.8, uy = -0.6;
  const tube = bake(() => {
    part(() => {
      seg(20, 46, 41, 30, 4.9, 4.9, M(brass, "metal"));
      for (const s of [0.45, 0.55, 0.96]) {
        const x = 20 + 21 * s, y = 46 - 16 * s;
        seg(x - ux, y - uy, x + ux, y + uy, 5.4, 5.4, M(brass, "metal", 0.08));
      }
      ell(41.6, 29.6, 2.4, 3.4, brass[2]);
      ell(41.8, 29.5, 1.5, 2.3, inkR[0]);
      // 唐草の毛彫り
      for (let k = 0; k < 5; k++) {
        const x = 23.5 + k * 2.6, y = 43.4 - k * 2;
        path([[x, y], [x + 1.4, y - 2], [x + 2.6, y - 1.2], [x + 2, y - 0.2]], brass[4], 1, true);
        line(x + 0.4, y + 0.8, x + 1.8, y - 0.8, brass[15], 1, true);
      }
      line(23, 40.5, 37, 30, brass[17], 1);
    });
  });
  const pot = bake(() => {
    part(() => {
      ell(19, 49, 11, 10, M(brass, "metal"));
      ell(18, 55, 3.2, 2.2, brass);
    });
    path([[8.6, 50], [13, 52], [19, 53], [25, 52], [29.5, 50]], brass[3], 2, true);
    path([[9, 48.8], [13, 50.6], [19, 51.4], [25, 50.6], [29, 48.8]], brass[16], 1, true);
    for (let x = 11; x <= 27; x += 4) glint(x, 55 - Math.pow((x - 19) / 8, 2) * 2 + 1, brass[14], 1);
    ell(14, 45.5, 1.4, 2.4, brass[17]);
    part(() => {
      ell(18, 41.5, 9, 3.8, M(brass, "soft", 0.1));
      ell(18, 41.6, 6.7, 2.5, brass[3]);
      ell(18, 41.8, 6, 2, inkR[1]);
      line(14, 41, 17, 40.6, inkR[7], 2);
    });
  });
  function scene(f) {
    const t = f / 48;
    const show = t < 0.3 ? 1 : t < 0.42 ? 1 - (t - 0.3) / 0.12 : t < 0.55 ? 0 : t < 0.7 ? (t - 0.55) / 0.15 : 1;
    const ex = 38 + ux * 13 * show, ey = 33 + uy * 13 * show;
    if (show > 0.05) {
      part(() => {
        seg(34, 36, ex, ey, 2, 2, M(WOOD, "soft", 0.18));
        for (const k of [0.45, 0.6]) line(34 + (ex - 34) * k - 1, 36 + (ey - 36) * k - 1.4, 34 + (ex - 34) * k + 1.2, 36 + (ey - 36) * k + 1.4, WOOD[3], 1);
        seg(ex - ux, ey - uy, ex + ux * 2, ey + uy * 2, 2.8, 2.8, M(RED, "metal"));
        poly([[ex + ux * 2 - 2.2, ey + uy * 2 - 2.6], [ex + 4.6, ey - 5.6], [ex + 7.8, ey - 6.2], [ex + 6, ey - 2.6], [ex + ux * 2 + 2.6, ey + uy * 2 + 2.2]], inkR);
        ell(ex + ux * 4, ey + uy * 4, 2.6, 2.6, inkR);
        line(ex + 2.6, ey - 3.8, ex + 6, ey - 5.4, inkR[7], 1);
        line(ex + 3.4, ey - 2.4, ex + 5.6, ey - 3.6, inkR[5], 1);
      });
    }
    use(tube);
    use(pot);
    const open = t < 0.3 ? 1 : t < 0.42 ? 1 - (t - 0.3) / 0.12 : t < 0.5 ? 0 : t < 0.6 ? (t - 0.5) / 0.1 : 1;
    const a = open * 1.9, lx = 9 + Math.cos(a) * 9, ly = 40 - Math.sin(a) * 9;
    part(() => {
      seg(9, 40, lx + Math.cos(a) * 8, ly - Math.sin(a) * 8, 2.3, 2.3, M(brass, "metal"));
      line(10, 39, lx + Math.cos(a) * 7, ly - Math.sin(a) * 7 - 1, brass[17], 1);
      ell(lx + Math.cos(a) * 9, ly - Math.sin(a) * 9, 2.2, 2.2, brass);
    });
    part(() => { ell(9, 41, 2.1, 2.1, brass); ell(9, 41, 0.8, 0.8, brass[2]); });
    if (t > 0.7 || t < 0.3) {
      const u = ((t + 0.3) % 1) / 0.6, tx = 38 + ux * 13 + 6, ty = 33 + uy * 13 - 5;
      if (u < 0.65) {
        const y = ty + 4 + u * u * 85;
        if (y < 54) {
          part(() => { ell(tx, y, 2, 2.4, inkR); poly([[tx - 1.3, y - 1.4], [tx, y - 4.4], [tx + 1.3, y - 1.4]], inkR[2]); });
          glint(tx - 0.8, y - 0.8, inkR[9]);
        }
      }
      if (u > 0.5) {
        part(() => {
          const w = Math.min(6, 2 + (u - 0.5) * 14);
          ell(tx - 1, 57, w, 2.2, inkR);
          ell(tx + 4.4, 55, 0.8, 0.8, inkR[2]); ell(tx - 8, 56, 0.7, 0.7, inkR[2]); ell(tx + 6, 58.4, 0.5, 0.5, inkR[2]);
        });
        glint(tx - 3, 56.2, inkR[9]); glint(tx - 1.6, 55.8, inkR[7], 1);
      }
    }
    sparkle(30, 53, f % 24 < 8 ? 2 : 0, GOLD[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return yatate_brush_hi;
}
]);
