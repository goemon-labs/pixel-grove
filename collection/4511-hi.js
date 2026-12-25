window.pixelBatch("4511-hi",[
function(){
const zaisu_hi = (() => {
  // 座椅子　12fps・48コマ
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
  const knit = (x, y) => TX.weave(0.075)(x, y) + (vn(x * 0.3, y * 0.3) - 0.5) * 0.07;
  const NAVY = M("0c1030 141a44 1f2a62 2e3e86 4458ac 6478cc 90a4e8 b8c8f8", knit);
  const TATAMI = M("465618 5c6e24 86963a aab450 ccd270 e6e89a f6f8c0", (x, y) => {
    const u = y - x * 0.0, w = x + y * 0.5;
    return (((floor((w) / 2) + floor(u / 1)) & 1) ? 0.07 : -0.05) + (vn(w * 0.9, u * 0.15) - 0.5) * 0.16;
  });
  const HERI = M("22160e 3a2a1c 5e4428 86643a ac8a54 d4b47c", TX.weave(0.14));
  const base = S(() => {
    layer(() => {
      poly([[6, 50], [42, 66], [42, 70.4], [6, 54.4]], HERI, { v: 0.5, bw: 0.8 });
      poly([[42, 66], [68, 49], [68, 53.4], [42, 70.4]], HERI, { v: 0.32, bw: 0.8 });
      poly([[6, 50], [33, 36], [68, 49], [42, 66]], TATAMI, { bw: 0.8, v: 0.66 });
      for (let k = 1; k < 18; k++) line(6 + k * 1.5, 50 - k * 0.775, 42 + k * 1.45, 66 - k * 0.95, C(k % 2 ? "#86963a" : "#e6e89a"), 0.14);
      for (const [a, b] of [[[7, 50], [42, 65.4]], [[33, 36.8], [67, 49.2]]]) {
        seg(a[0], a[1], b[0], b[1], 1.3, 1.3, HERI);
        for (let k = 1; k < 16; k++) dot(a[0] + (b[0] - a[0]) * k / 16, a[1] + (b[1] - a[1]) * k / 16, 0.34, C(k % 2 ? "#d4b47c" : "#22160e"));
      }
    });
  });
  const stitch = (x0, y0, x1, y1, c) => {
    const n = max(1, round(hypot(x1 - x0, y1 - y0) / 1.7));
    for (let k = 0; k < n; k++) line(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, x0 + (x1 - x0) * (k + 0.5) / n, y0 + (y1 - y0) * (k + 0.5) / n, C(c), 0.16);
  };
  const seat = S(() => {
    layer(() => {
      poly([[14, 46], [39, 57], [39, 62.4], [15, 52]], NAVY, { v: 0.46, bw: 1.6 });
      poly([[39, 57], [57, 46], [57, 51.4], [39, 62.4]], NAVY, { v: 0.28, bw: 1.6 });
      poly([[14, 46], [30, 36], [57, 46], [39, 57]], NAVY, { v: 0.66, bw: 1.8 });
      line(14.6, 46.4, 38.8, 56.8, C("#b8c8f8"), 0.25);
      stitch(18, 46.2, 38, 54.8, "#90a4e8"); stitch(38, 54.8, 53.6, 45.8, "#6478cc");
      for (const [x, y] of [[29, 44], [40, 48], [34, 50.4]]) {
        ell(x, y, 1.7, 1.2, C("#141a44"));
        dot(x, y - 0.2, 0.6, C("#6478cc"));
        for (let i = 0; i < 4; i++) line(x + cos(i * 1.57 + 0.5) * 2, y + sin(i * 1.57 + 0.5) * 1.4, x + cos(i * 1.57 + 0.5) * 3.6, y + sin(i * 1.57 + 0.5) * 2.4, C("#2e3e86"), 0.2);
      }
    });
  });
  const hinge = S(() => {
    layer(() => {
      ell(54, 46, 3.1, 3.1, M("2a2e40 4a4e62 767c92 aab0c4 dce0ee ffffff", TX.brush(0.1)));
      torus(54, 46, 1.6, 1.6, 0.35, C("#4a4e62"));
      line(53.2, 45.2, 54.8, 46.8, C("#2a2e40"), 0.25);
    });
  });
  function scene(f, t, ph) {
    put(base);
    const c = (f + 8) % 48;
    let r = 0;
    if (c >= 16 && c < 22) r = (c - 16) / 6;
    else if (c >= 22 && c < 34) r = 1;
    else if (c >= 34 && c < 42) r = 1 - (c - 34) / 8;
    if (c === 22 || c === 23) r = 0.9;
    const bx = 11 * r, by = 16 * r;
    layer(() => {
      poly([[29, 41], [53, 49], [59 + bx, 18 + by], [56 + bx, 12 + by], [39 + bx, 7 + by], [34 + bx, 10 + by]], NAVY, { v: 0.58, bw: 2.4 });
      for (const [k, x0, y0, x1, y1] of [[0.9, 36, 14, 55, 20], [0.6, 34, 23, 54, 30], [0.3, 32, 32, 53, 39]]) {
        line(x0 + bx * k, y0 + by * k, x1 + bx * k, y1 + by * k, C("#141a44"), 0.4);
        line(x0 + bx * k, y0 + 0.9 + by * k, x1 + bx * k, y1 + 0.9 + by * k, C("#6478cc"), 0.22);
      }
      stitch(36.6 + bx, 10 + by, 55 + bx, 15.4 + by, "#90a4e8");
      stitch(35 + bx * 0.9, 13 + by * 0.9, 31.6 + bx * 0.1, 38 + by * 0.1, "#90a4e8");
    });
    put(seat);
    put(hinge);
    // かたんの効果線
    if (c >= 22 && c < 28) {
      const d = (c - 22) / 2;
      fxl(64 + d, 34, 67 + d, 31, C("#f09010"), 2);
      fxl(65 + d, 39.4, 69 + d, 39.4, C("#f09010"), 2);
      fxl(63 + d, 29, 64.4 + d, 25.6, C("#ffc040"), 2);
    }
    if (c < 12) spark(14, 24, c % 6 < 3 ? 2 : 1, "#f0a820");
  }
  return run(scene);
})();
return zaisu_hi;
},
function(){
const thai_tea_hi = (() => {
  // タイティー　12fps・48コマ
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

  fit(0.92);
  const TEA = M("7c2804 a43c08 cc5610 ee741a ff932c ffb254 ffd08a", TX.soft(0.07));
  const MILK = M("dcb488 f0d4b0 fbead0 fff8ea ffffff", TX.soft(0.05));
  const STRAW = M("0a5030 147a4a 22a866 48d488 a0f4c4 e0ffec");
  const WOOD = M("3a2014 5a3a26 86592e b48040 dcab5c f6d288", TX.grain(0.11, false));
  const half = y => 17 - (y - 14) * 0.1;
  const coaster = S(() => {
    layer(() => {
      ell(36, 63.4, 21.4, 4.8, WOOD);
      torus(36, 63, 18, 3.6, 0.45, C("#86592e"));
    });
    layer(() => {
      seg(42, 34, 49, 6, 2.2, 2.2, STRAW);
      seg(49, 6, 57, 5, 2.2, 2.2, STRAW);
    });
  });
  const front = S(() => {
    layer(() => {
      ell(36, 14, 17.2, 4.6, MILK, 0.04);
    });
    layer(() => { seg(44, 14, 49, 6, 2, 2, STRAW); line(43.4, 12.6, 47.8, 6.4, C("#e0ffec"), 0.3); });
  });
  function scene(f, t, ph) {
    put(coaster);
    layer(() => {
      shape(18, 13, 54, 64.6, (x, y, px, py) => {
        const h = half(y), u = (x - 36) / h;
        const bot = 60 + 4 * sqrt(max(0, 1 - u * u));
        if (abs(u) > 1 || y > bot || y < 14) return 0;
        if (y < 17) return C(abs(u) > 0.7 ? "#a8d4ec" : "#dcf2fc");
        if (y > bot - 3) return C(y > bot - 1 ? "#6c9cc0" : abs(u) > 0.6 ? "#8ab8d8" : ((floor(u * 7) & 1) ? "#d8f0fa" : "#b4dcf0"));
        if (abs(x - 36) > h - 1.4) return C(u < 0 ? "#e8f8ff" : "#8cb8d8");
        const milkEdge = 26 + sin(u * 4 + ph * 2) * 4 + sin(u * 9 - ph) * 2;
        const s = max(0, sin(u * 7 + 1.3)), s2 = s * s;
        const edge = max(milkEdge, 26 + 14 * s2 * s2 * s2 + 3 * sin(ph * 2 + u * 3));
        const wisp = vn(x * 0.35 + sin(y * 0.3 + ph) * 1.2, y * 0.16) - 0.5;
        if (y < edge) return col(MILK, 0.92 - abs(u + 0.35) * 0.55 + wisp * 0.2, px, py);
        if (y < edge + 1.4) return TEA.r[TEA.r.length - 2];
        if (y < edge + 3.2) return TEA.r[TEA.r.length - 5];
        return col(TEA, 0.9 - abs(u + 0.35) * 0.6 - (y - 30) / 110 + wisp * 0.22 + (abs(u - 0.62) < 0.08 ? 0.18 : 0), px, py);
      });
      // 底の厚み
      line(23, 58.6, 30, 60.4, C("#e8f8ff"), 0.3);
    });
    // 白い渦
    for (let k = 0; k < 80; k++) {
      const q = k / 80, a = q * TAU * 2.2 + ph * 2, rad = 12 * (1 - q * 0.75);
      const x = 36 + cos(a) * rad, y = 38 + q * 8 + sin(a) * rad * 0.34;
      if (k % 18 < 14) ell(x, y, 1.45 - q * 0.9, 1.15 - q * 0.6, C(q < 0.35 ? "#fbead0" : q < 0.7 ? "#ffdcae" : "#ffc478"));
    }
    // 氷
    const ice = [[28, 22, 0], [42, 24, 2], [31, 50, 4], [43, 45, 1]];
    for (const [x, y, p] of ice) {
      const yy = y + sin(ph * 2 + p) * 1.6;
      const cold = y < 30;
      layer(() => {
        xf(sin(ph + p) * 0.25 + p * 0.2, x, yy);
        box(x - 4, yy - 4, 9, 9, M(cold ? "90bcdc b8d8ee d8eefa f0faff ffffff" : "c06820 e08a34 f8a84c ffc878 ffe4b4 fff4dc", TX.soft(0.18)), 2, 2.2, 0.6);
        line(x - 2.6, yy - 2.6, x + 1.4, yy - 2.8, C("#ffffff"), 0.35);
        line(x - 2.8, yy - 2.4, x - 2.8, yy + 0.8, C("#ffffff"), 0.2);
        line(x - 0.6, yy + 2.4, x + 2.6, yy - 0.6, C(cold ? "#b8d8ee" : "#ffd8a0"), 0.2);
      });
      xf();
    }
    put(front);
    for (let k = 0; k < 44; k++) {
      const q = k / 44, a = q * TAU * 2 + ph * 2;
      dot(36 + cos(a) * 13.4 * (1 - q * 0.8), 14 + sin(a) * 3.1 * (1 - q * 0.8), 0.5 - q * 0.15, C(q < 0.5 ? "#f0a250" : "#f8bc70"));
    }
    // ガラスの反射と水滴
    for (let y = 20; y < 54; y += 0.5) {
      if (y % 17 <= 2) continue;
      const x = 22.6 + (y - 14) * 0.09;
      fx(x, y, C("#ffffff"), 2);
      if (y < 40) fx(x + 1.8, y, C("#ffe8c8"), 1);
    }
    for (let i = 0; i < 3; i++) {
      const q = (t + i / 3) % 1;
      const x = [47.6, 27.4, 49.6][i], y = 28 + i * 7 + q * 14;
      fx(x, y - 1.2, C("#ffd8a0"), 1); fx(x, y - 0.6, C("#e8f8ff"), 2); fx(x, y, C("#ffffff"), 3); fx(x + 0.6, y + 0.6, C("#8accf0"), 2);
    }
    for (const [x, y] of [[24.6, 40], [45, 33], [42, 55], [29, 33], [47, 40]]) { fx(x, y, C("#fff4e0"), 2); fx(x + 0.4, y + 0.6, C("#c05410"), 1); }
    if (f % 24 < 8) spark(14, 20, f % 8 < 4 ? 2 : 1, "#f89020");
  }
  return run(scene);
})();
return thai_tea_hi;
},
function(){
const tsunami_tower_hi = (() => {
  // 津波避難タワー　12fps・48コマ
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

  fit(0.88, 0, 1);
  const STEEL = M("183c66 2a5688 4480b4 70aed8 aad6f0 e4f6ff", TX.brush(0.08));
  const DECK = M("3e4c6c 5a6a8a 8c9ab8 c2cce0 eef2fa ffffff", TX.grit(0.06));
  const RED = M("5c0614 8a1020 c41c2c f03c3c ff7a66 ffc0a8");
  const LAMP = M("8a1020 c41c2c f03c3c ff7a66 ffc0a8 fff0e0");
  const GROUND = M("3c3a44 56545e 77747e 9c98a0 c0bcc0 dcd8da", TX.stone(0.16));
  const bolt = (x, y) => { dot(x, y, 0.6, C("#183c66")); dot(x - 0.2, y - 0.25, 0.3, C("#e4f6ff")); };
  const tower = S(() => {
    layer(() => {
      box(7, 63, 56, 5.4, GROUND, 1.4, 1.4);
      line(18, 64, 19.4, 67, C("#56545e"), 0.2); line(45, 64, 44, 67, C("#56545e"), 0.2);
    });
    layer(() => {
      for (const x of [23, 41]) seg(x, 28, x, 60, 1.1, 1.1, STEEL, -0.14);
      for (let y = 30; y < 58; y += 13) {
        seg(16, y, 48, y + 12, 0.65, 0.65, STEEL, 0.06);
        seg(48, y, 16, y + 12, 0.65, 0.65, STEEL, -0.04);
        bolt(32, y + 6);
      }
    });
    for (const [a, b] of [[17, 13], [47, 51]]) layer(() => {
      seg(a, 28, b, 63, 2.1, 2.4, STEEL);
      line(a - 0.8, 29, b - 0.9, 62, C("#aad6f0"), 0.2);
      box(b - 3.2, 62, 7, 2.6, DECK, 0.6, 0.8);
    });
    for (const y of [42, 55]) layer(() => {
      box(14, y, 37, 3, STEEL, 0.6, 1, 0.62);
      const k = (y - 28) / 35 * 4;
      bolt(17 - k, y + 1); bolt(47 + k, y + 1);
    });
    layer(() => {
      for (let i = 0; i < 12; i++) layer(() => {
        box(47 + i * 1.7, 29 + i * 3, 6.4, 3, DECK, 0.3, 0.9);
      });
    });
    layer(() => {
      seg(52, 22, 70, 55, 0.85, 0.85, RED, 0.08);
      for (const [x, y] of [[53, 24], [61, 39], [69, 54]]) seg(x, y, x, y + 7, 0.65, 0.65, RED);
    });
    layer(() => {
      box(9, 26, 47, 6.2, DECK, 1, 1.4);
      for (let x = 12; x < 54; x += 4) {
        poly([[x, 31.4], [x + 1.6, 28.4], [x + 3.2, 28.4], [x + 1.6, 31.4]], C("#f03c3c"), { bw: 0 });
      }
      line(10, 27, 54, 27, C("#ffffff"), 0.22);
    });
    layer(() => {
      box(9, 17, 47, 2.2, STEEL, 0.6, 0.8, 0.72);
      for (let x = 10; x < 56; x += 5) box(x, 18, 2, 8.2, STEEL, 0.4, 0.8, 0.6);
    });
    for (const [x, c] of [[19, "a84c08 e07410 ff9c32 ffc070"], [27, "146c38 26984c 48c870 90ecac"]]) {
      layer(() => {
        ell(x, 19, 3.1, 3.1, M("a05c3c c07850 f0b080 ffd8b0"));
        ell(x, 17, 3.2, 1.8, M("2c1a12 4a2c1c 70462c", TX.fur(0.2, 0.4)));
        box(x - 3, 22, 7, 4.4, M(c, TX.weave(0.06)), 1.2, 1.2);
        dot(x - 1.1, 19.4, 0.55, C("#251728")); dot(x + 1.3, 19.4, 0.55, C("#251728"));
        line(x - 0.5, 20.9, x + 0.6, 20.9, C("#8a3a28"), 0.18);
      });
    }
    layer(() => { seg(13, 2, 13, 25, 0.85, 0.85, DECK, 0.06); dot(13, 1.6, 1.2, M("8a5a08 d8a018 ffd850 fff4b0")); });
  });
  function scene(f, t, ph) {
    put(tower);
    // 回転灯
    const on = f % 12 < 6;
    layer(() => {
      box(37, 15, 11, 3.2, DECK, 0.6, 0.8);
      ell(42, 12.6, 5, 5.6, LAMP, on ? 0.12 : -0.3);
      torus(42, 13.6, 4.4, 1.2, 0.35, C(on ? "#ffc0a8" : "#8a1020"), 0.1, 3.04);
      box(36, 15, 13, 3.2, DECK, 0.8, 1);
    });
    const beam = floor(f / 3) % 4;
    box(39 + beam * 1.8, 9.6, 1.2, 4, C(on ? "#fff4ec" : "#f03c3c"), 0.5, 0.1);
    dot(40, 9.6, 0.6, C("#ffffff"));
    if (on) {
      for (const [dx, dy] of [[-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0]]) {
        fxl(42 + dx * 7.6, 13 + dy * 7.6, 42 + dx * 9.4, 13 + dy * 9.4, C("#ffc828"), 2);
        fxl(42 + dx * 9.8, 13 + dy * 9.8, 42 + dx * 11.2, 13 + dy * 11.2, C("#ff5a40"), 2);
      }
    }
    // 旗
    layer(() => {
      shape(13.6, 0, 30, 16, (x, y, px, py) => {
        const u = x - 14, w = sin(u / 3 - ph * 3) * 1.6 * min(1, max(0, u) / 6);
        if (u > 15 || y < 3 + w || y > 13 + w) return 0;
        const red = (u < 7.5) === (y < 8 + w);
        const v = 0.66 + cos(u / 3 - ph * 3) * 0.28 + ((px + py) & 2 ? 0.03 : -0.03);
        return col(red ? RED : M_WHITE, v, px, py);
      });
    });
    // 波
    for (let x = 4; x < 68; x += 0.45) {
      if (x >= 15 && x <= 56) continue;
      const y = 65.6 + sin(x / 4 - ph * 2) * 1.4;
      fx(x, y - 0.5, C("#ffffff"), 2);
      fx(x, y + 0.4, C("#8ad8f8"), 2); fx(x, y + 1.2, C("#48b4ec"), 2); fx(x, y + 2, C("#2478c8"), 2);
      if (sin(x * 2.3 + ph * 4) > 0.9) fx(x, y - 1.8, C("#8ad8f8"), 2);
    }
  }
  const M_WHITE = M("8a96b4 ccd6ea eef2fa ffffff");
  return run(scene);
})();
return tsunami_tower_hi;
},
function(){
const flower_bouquet_hi = (() => {
  // 花束ブーケ　12fps・48コマ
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

  fit(0.92);
  const veins = (x, y) => (vn(x * 0.45, y * 0.45) - 0.5) * 0.12;
  const PINK = M("7c1848 a82860 d84a80 ff74a4 ffa4c4 ffd4e4 fff0f6", veins);
  const WHITE = M("8c8cb8 b4b4d4 dcdcf0 f6f6ff ffffff", veins);
  const YEL = M("985c04 c4820a eeaa14 ffd02c ffe868 fff8b4", veins);
  const CORE = M("6c3404 a85a10 d88418 f4aa30 ffd068", TX.grit(0.25));
  const YCORE = M("c4820a eeaa14 ffd02c ffe868 fff8b4", TX.grit(0.25));
  const PCORE = M("7c1848 a82860 d84a80 ff74a4 ffd4e4", TX.grit(0.25));
  const LEAF = M("0c3c20 175a30 24803c 38a84a 64cc5c a8ec7c", TX.soft(0.08));
  const PAPER = M("a48860 c4a888 e0c8a8 f4e4c8 fff6e4", TX.grit(0.07));
  const RIB = M("580414 8a0c24 bc1830 e83044 ff6a6c ffb0a8 ffe0dc");
  function flower(x, y, r, m, core, open, a0) {
    const s = r * (0.72 + 0.28 * open);
    layer(() => {
      for (let k = 0; k < 5; k++) {
        const a = a0 + k * TAU / 5;
        layer(() => {
          blob([[x + cos(a) * s * 0.18, y + sin(a) * s * 0.18, x + cos(a) * s * 0.66, y + sin(a) * s * 0.66, s * 0.2, s * 0.53]], m, 0.06, 1);
        });
        line(x + cos(a) * s * 0.36, y + sin(a) * s * 0.36, x + cos(a) * s * 0.82, y + sin(a) * s * 0.82, m.r[max(1, m.r.length - 8)], 0.18);
      }
      layer(() => { ell(x, y, s * 0.34, s * 0.34, core); });
      for (let k = 0; k < 7; k++) dot(x + cos(k * 0.9 + a0) * s * 0.42, y + sin(k * 0.9 + a0) * s * 0.42, 0.34, core.r[core.r.length - 1 - (k % 2) * 4]);
    });
    dot(x - s * 0.12, y - s * 0.14, 0.5, C("#ffffff"));
  }
  function leaf(x, y, a, l) {
    layer(() => {
      const X = x + cos(a) * l, Y = y + sin(a) * l;
      const nx = -sin(a) * l * 0.28, ny = cos(a) * l * 0.28;
      const at = (q, k) => [x + (X - x) * q + nx * k, y + (Y - y) * q + ny * k];
      poly([[x, y], at(0.28, 0.82), at(0.6, 0.86), [X, Y], at(0.6, -0.86), at(0.28, -0.82)], LEAF, { bw: 1.2, v: 0.6, g: 0.4 });
      line(x, y, X, Y, C("#175a30"), 0.3);
      for (let i = 1; i < 4; i++) for (const k of [-0.6, 0.6]) {
        const p = at(i * 0.22, 0), q = at(i * 0.22 + 0.16, k);
        line(p[0], p[1], q[0], q[1], C(k < 0 ? "#64cc5c" : "#24803c"), 0.16);
      }
    });
  }
  const wrap = S(() => {
    layer(() => {
      poly([[13, 35], [22, 40], [30, 36], [37, 43], [36, 66], [30, 63]], PAPER, { v: 0.52, bw: 1.2 });
      line(15, 37, 31, 61, C("#c4a888"), 0.3);
    });
    layer(() => {
      poly([[59, 35], [50, 40], [44, 36], [34, 43], [34, 64], [43, 66]], PAPER, { v: 0.62, bw: 1.2 });
      line(57, 37, 42, 62, C("#c4a888"), 0.3);
    });
    layer(() => {
      poly([[20, 40], [36, 46], [52, 40], [42, 60], [31, 60]], PAPER, { v: 0.7, bw: 1.4 });
      path([[27, 45], [31, 52], [33, 57]], 0.3, C("#c4a888"));
      path([[46, 45], [42, 51], [40, 56]], 0.3, C("#c4a888"));
      for (let i = 0; i < 6; i++) dot(27 + i * 3.6, 45 + sin(i / 5 * PI) * 2, 0.5, C("#e8a8b8"));
    });
  });
  // 葉と花は姿勢ごとに一度だけ描いて使い回す
  const leaves = [[20, 30, PI + 0.2, 15], [52, 30, -0.2, 15], [22, 20, PI + 0.9, 14], [50, 20, -0.9, 14], [36, 18, -PI / 2, 13], [20, 38, PI - 0.35, 13], [52, 38, 0.35, 13]];
  const leafArt = [-1, 0, 1].map(k => S(() => { for (const [x, y, a, l] of leaves) leaf(x, y, a + k * 0.04 * sin(x), l); }));
  const blooms = [[26, 19, 9, WHITE, YCORE, 0.3], [46, 19, 9.5, PINK, YCORE, 1], [18, 30, 8.5, YEL, CORE, 0], [54, 30, 8.5, WHITE, YCORE, 0.7], [36, 14, 8, YEL, CORE, -PI / 2], [29, 32, 10, PINK, YCORE, 0.5], [45, 32, 9.5, YEL, CORE, 1.2], [37, 25, 8, WHITE, PCORE, 0]];
  const bloomArt = blooms.map(([x, y, r, m, core, a0]) => [0, 0.5, 1].map(o => S(() => flower(x, y, r, m, core, o, a0))));
  function scene(f, t, ph) {
    put(leafArt[round(sin(ph * 2)) + 1]);
    const op = i => cl(0.5 + sin(ph - i * TAU / 7) * 1.2);
    [0, 1, 2, 3, 4, 5, 6, 2].forEach((p, i) => put(bloomArt[i][round(op(p) * 2)]));
    put(wrap);
    // リボン
    const w = sin(ph * 2);
    layer(() => {
      for (const s of [[[36, 55], [29 + w, 61], [27 + w * 1.6, 67]], [[36, 55], [44 - w, 60], [47 - w * 1.6, 66]]]) {
        path(s, 1.7, RIB);
        line(s[0][0], s[0][1], s[1][0] - 0.4, s[1][1] - 0.4, C("#ffb0a8"), 0.2);
      }
    });
    layer(() => {
      for (const x of [29, 43]) {
        layer(() => {
          ell(x, 52, 7, 4.6, RIB);
          ell(x, 52, 3.2, 1.7, C("#580414"));
          path([[x - 4.6, 50], [x - 1, 48.8], [x + 3.6, 49.6]], 0.35, C("#ffb0a8"));
        });
      }
    });
    layer(() => {
      box(32, 50, 8.4, 8.4, RIB, 3, 2.4, 0.56);
      line(33.6, 52, 37, 51.4, C("#ffe0dc"), 0.3);
    });
    // 舞う花びら
    for (let i = 0; i < 5; i++) {
      const q = (t + i / 5) % 1;
      const x = [9, 62, 12, 60, 66][i] + sin(q * TAU * 2 + i) * 3, y = 6 + q * 55;
      const m = [PINK, PINK, YEL, WHITE, PINK][i];
      const a = q * TAU * 2 + i;
      layer(() => {
        blob([[x, y, x + cos(a) * 2.2, y + sin(a) * 1.6, 0.5, 1.4]], m, 0.1, 1);
      });
    }
  }
  return run(scene);
})();
return flower_bouquet_hi;
},
function(){
const numbering_stamp_hi = (() => {
  // ナンバリングスタンプ　12fps・48コマ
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

  fit(0.89);
  const SIL = M("303850 4c546c 737c96 a0a9c0 ccd4e4 eef2fa ffffff", TX.brush(0.11));
  const BLK = M("0c0a12 17131f 2a2638 47425c 6e688a a8a2c4 dcd8f0", TX.grit(0.05));
  const PAPER = M("b4a884 cfc4a4 e8dfc4 faf4e0 fffdf2", TX.grit(0.07));
  const RUB = M("40040e 6a0c1c a8182c d8344a ff6c74", TX.grit(0.12));
  const paper = S(() => {
    layer(() => {
      poly([[7, 58], [20, 52], [66, 56], [55, 68], [8, 66]], PAPER, { v: 0.74, bw: 0.9 });
      for (const [a, b] of [[[11, 60], [30, 61]], [[11, 63.4], [26, 64]], [[48, 55.6], [60, 57]]]) line(a[0], a[1], b[0], b[1], C("#b8c4dc"), 0.22);
    });
  });
  const prints = S(() => {
    for (const [x, y] of [[44, 60], [50, 60], [56, 60]]) {
      box(x, y - 2.4, 5, 7.4, C("#d42038"), 1.4, 0.1);
      box(x + 1.2, y - 0.8, 2.6, 4.2, C("#faf4e0"), 0.8, 0.1);
      box(x + 1.2, y + 0.8, 2.6 - ((x / 2) & 1) * 1.4, 0.9, C("#d42038"), 0.2, 0.1);
      dot(x + 0.6, y + 3.6, 0.3, C("#ff7080"));
    }
  });
  const grip = S(() => {
    layer(() => {
      ell(29, 12, 11.2, 8.2, BLK);
      cyl(25, 17, 9, 9, BLK);
      layer(() => { box(22, 24, 15.4, 4.2, SIL, 1.2, 1); });
      torus(29, 12, 8.4, 5.6, 0.3, C("#6e688a"), -3, -0.4);
      ell(25, 8, 3.2, 1.6, C("#cbc6e4"));
      dot(30, 6.6, 0.6, C("#ffffff"));
    });
  });
  const frameArt = S(() => {
    layer(() => {
      cyl(27, 27, 5.2, 8, SIL);
      layer(() => { box(12, 31, 36, 6.4, SIL, 2, 2, 0.66); });
      layer(() => { box(12, 35, 5.2, 20, SIL, 1.2, 1.4); });
      layer(() => { box(43, 35, 5.2, 20, SIL, 1.2, 1.4); });
      line(15, 32.4, 40, 32.4, C("#ffffff"), 0.25);
      for (const x of [15, 44]) { dot(x, 34, 1, C("#4c546c")); line(x - 0.6, 33.4, x + 0.6, 34.6, C("#eef2fa"), 0.2); }
    });
  });
  const roller = S(() => {
    layer(() => { cyl(17, 39, 26.4, 13.2, SIL, true); });
  });
  const ends = S(() => {
    for (const x of [14.4, 45.4]) {
      layer(() => {
        ell(x, 45, 2.8, 2.8, BLK);
        torus(x, 45, 1.6, 1.6, 0.3, C("#6e688a"));
        dot(x - 0.9, 44.1, 0.55, C("#ffffff"));
      });
    }
    layer(() => { box(17, 54, 26.4, 4.4, RUB, 0.6, 1.2, 0.56); for (let x = 19; x < 43; x += 3) line(x, 57.2, x + 1.2, 57.2, C("#40040e"), 0.35); });
  });
  function scene(f, t, ph) {
    const c = (f + 40) % 48;
    let d = 0;
    if (c < 6) d = c * 2;
    else if (c < 16) d = 12;
    else if (c < 22) d = 12 - (c - 16) * 2;
    const step = floor(((f + 40) % 48 >= 8 ? f + 40 : f - 8) / 8) % 6;
    const turn = c >= 8 && c < 14 ? c - 8 : 0;
    put(paper);
    if (c >= 6) put(prints, 0, 0, false);
    const y = d - 4;
    put(grip, 0, y);
    put(frameArt, 0, y);
    put(roller, 0, y);
    // 数字輪の目盛り(刻みだけで文字は入れない)
    for (let w = 0; w < 4; w++) {
      const x = 18 + w * 6;
      box(x, 39 + y, 1.2, 13.2, C("#303850"), 0.2, 0.1);
      box(x + 1.3, 39.6 + y, 0.5, 12, C("#eef2fa"), 0.2, 0.1);
      const off = (step * 3 + w * 2 + (w === 3 ? turn : 0)) % 6;
      for (let k = -1; k < 3; k++) {
        const yy = 40 + y + k * 6 + off;
        if (yy >= 40 + y && yy <= 49 + y) {
          box(x + 2, yy, 3.2, 2.2, C("#2a2638"), 0.7, 0.1);
          box(x + 2 + ((k + w) & 1) * 1.8, yy + 1, 1.2, 1, C("#ccd4e4"), 0.3, 0.1);
          line(x + 2.2, yy + 2.6, x + 4.8, yy + 2.6, C("#ffffff"), 0.15);
        }
      }
    }
    put(ends, 0, y);
    // 回転の矢印
    if (turn > 0 || (c >= 14 && c < 20)) {
      for (let k = 0; k < 24; k++) {
        const a = -1 + k * 0.09;
        fx(50 + cos(a) * 8, 45 + y + sin(a) * 8, C(k < 10 ? "#ffc040" : "#f07800"), 2);
      }
      fxl(53, 52 + y, 55.6, 53.4 + y, C("#f07800"), 2); fxl(56.4, 49.6 + y, 55.6, 53.4 + y, C("#f07800"), 2);
    }
    if (c >= 6 && c < 12) {
      for (const [x, dx] of [[11, -1], [49, 1]]) {
        for (let k = 0; k < 3; k++) {
          const o = c - 6 + k * 1.6;
          fxl(x + dx * o, 56 - k * 2, x + dx * (o + 1.6), 55.4 - k * 2.4, C("#f8a810"), 2);
        }
      }
    }
    if (c >= 22 && c < 36) spark(56, 20, c % 6 < 3 ? 3 : 2, "#f8b020");
  }
  return run(scene);
})();
return numbering_stamp_hi;
},
function(){
const desert_bazaar_hi = (() => {
  // 砂漠の市場通り　12fps・48コマ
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

  fit(0.96);
  const mud = (x, y) => (vn(x * 0.08, y * 0.08) - 0.5) * 0.16 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.12 + (h2(x, y) > 0.95 ? -0.2 : 0);
  const WALL = M("5c2e1c 7a4428 a4603a c88450 e2a868 f4ca88 ffe4ac", mud);
  const FAR = M("a4603a c88450 e2a868 f4ca88 ffe4ac", mud);
  const DOME = M("14505c 2a7a8a 3ca8b0 78d8d4 c0f4ec", TX.grit(0.07));
  const ROAD = M("84502c a86a40 c48a58 dcaa74 eec890", TX.stone(0.13));
  const BURLAP = M("503418 7a5430 a47c48 ccaa70 eccc94", TX.weave(0.14));
  const SPICE = [M("5c0c08 8a1a10 c4321a ee5428 ff8a48 ffbc80", TX.grit(0.22)), M("784a02 a86a04 d89808 ffc418 ffe468 fff8b0", TX.grit(0.2)), M("2c180a 4a2a14 74441e a0662c c89048 ecbc70", TX.grit(0.22)), M("243c10 3a5a1c 5a8428 86b43c b8dc64 e4f8a0", TX.grit(0.22))];
  const BRASS = M("40280a 6a4410 b07c1c eab83c ffe890");
  const hex4 = s => s.split(" ").map(C);
  function awning(x, y, w, a, b, ph, p) {
    layer(() => {
      shape(x - 0.4, y - 2.6, x + w - 0.6, y + 10, (lx, ly, px, py) => {
        const u = lx - x, sag = sin(u / 4 - ph * 2 + p) * 1.2 * (u / w);
        const tp = y + sag, i = floor((u + 0.4) / 4), m = (u + 0.4) / 4 - i;
        const bot = tp + 6 + 2.2 * sqrt(max(0, 1 - (m * 2 - 1) * (m * 2 - 1)));
        if (ly < tp || ly > bot) return 0;
        const c = i % 2 ? b : a;
        const k = ly < tp + 1.4 ? 3 : ly > tp + 4.8 ? (ly > bot - 0.8 ? 0 : 1) : 2;
        const dk = m < 0.12 || m > 0.9 ? -1 : 0;
        return c[max(0, k + dk - (((px + py) & 3) === 0 ? 1 : 0))];
      });
    });
  }
  function lamp(x, y, f, p, ph) {
    const s = sin(ph * 2 + p) * 1.2, on = (floor(f / 4) + p) % 3;
    line(x, y - 7, x + s, y, C("#251728"), 0.35);
    layer(() => {
      box(x + s - 2.4, y - 0.4, 5.6, 2.4, BRASS, 0.8, 0.8);
      ell(x + s, y + 5, 3.7, 4.1, on ? M("c05808 e07010 ffa820 ffd848 fff8b0 ffffff") : M("7c2c08 b04c10 d87018 f89c2c ffc860"), on ? 0.16 : 0);
      for (const dx of [-1.8, 0, 1.8]) path([[x + s, y + 1.2], [x + s + dx * 1.4, y + 5], [x + s, y + 9]], 0.18, C("#8a5a18"));
      box(x + s - 1.4, y + 8.8, 3.2, 2.2, BRASS, 0.6, 0.7);
    });
    dot(x + s - 1.4, y + 3.4, 0.6, C("#ffffff"));
    if (on) {
      for (const [dx, dy] of [[-5.4, 5], [5.4, 5], [-4.2, 0.8], [4.2, 9.2]]) {
        fxl(x + s + dx, y + dy, x + s + dx * 1.16, y + 5 + (dy - 5) * 1.16, C("#fff2a0"), 2);
      }
    }
  }
  const SKY = R("f8b868 f8c878 fcd894 ffe8b4 fff2cc");
  const town = S(() => {
    layer(() => {
      shape(8, 5, 64, 66, (x, y, px, py) => {
        const dx = (x - 36) / 28;
        if (y < 30 && dx * dx + ((y - 30) / 25) * ((y - 30) / 25) > 1) return 0;
        return tone(SKY, (y - 5) / 30, px, py, 1);
      });
      for (const [x, y, w] of [[17, 17, 7], [46, 23, 9], [24, 25, 4]]) { line(x, y, x + w, y, C("#fff2d0"), 0.6); line(x + 1.6, y + 1.2, x + w - 1, y + 1.2, C("#ffe8b4"), 0.35); }
    });
    ell(43, 15, 4.2, 4.2, C("#fff8d8"));
    torus(43, 15, 5.2, 5.2, 0.35, C("#ffeec0"));
    layer(() => {
      box(27, 27, 19, 24, FAR, 1, 1.6, 0.56);
      layer(() => { ell(36, 26.6, 7.2, 6.2, DOME); box(27, 27, 19, 2.4, FAR, 0.5, 0.8, 0.7); });
      line(36, 16.6, 36, 21, C("#ffd850"), 0.4); dot(36, 16.6, 0.8, C("#ffd850"));
      box(34, 38, 5, 11, C("#5a2c20"), 2.4, 0.1);
      box(35, 39.4, 1.4, 9, C("#784030"), 0.6, 0.1);
      for (const x of [29, 41]) { box(x, 32, 3.2, 4.4, C("#5a2c20"), 1.4, 0.1); line(x - 0.4, 36.6, x + 3, 36.6, C("#ffe4ac"), 0.3); }
    });
    layer(() => {
      poly([[27, 48], [45, 48], [64, 66], [8, 66]], ROAD, { bw: 0.8, v: 0.62 });
      for (let i = 0; i < 30; i++) {
        const x = 14 + (i * 13) % 43, y = 52 + (i * 7) % 14;
        ell(x, y, 1.4, 0.6, C(i % 2 ? "#a86a40" : "#eec890"));
      }
    });
    layer(() => {
      poly([[4, 13], [20, 17], [23, 54], [4, 66]], WALL, { bw: 1.6, v: 0.66 });
      for (let i = 0; i < 12; i++) box(5 + (i * 7) % 11, 17 + (i * 11) % 40, 4.4, 1.2, C("#8a5030"), 0.5, 0.1);
      box(8, 25, 6.4, 9.4, C("#4a2420"), 2.8, 0.1);
      line(11.1, 26, 11.1, 33.6, C("#7a4428"), 0.25);
      box(7, 34, 8.4, 2, FAR, 0.5, 0.8, 0.8);
      line(4.4, 13.4, 19.6, 17.4, C("#ffe4ac"), 0.35);
    });
    layer(() => {
      poly([[67, 11], [52, 16], [49, 54], [67, 66]], WALL, { bw: 1.6, v: 0.46 });
      for (let i = 0; i < 12; i++) box(54 + (i * 5) % 10, 17 + (i * 13) % 40, 4.4, 1.2, C("#6c3822"), 0.5, 0.1);
      box(57, 24, 6.4, 9.4, C("#3c1c1c"), 2.8, 0.1);
      line(60.1, 25, 60.1, 32.6, C("#5c2e1c"), 0.25);
      box(56, 33, 8.4, 2, FAR, 0.5, 0.8, 0.6);
      line(52.4, 16.2, 66.6, 11.4, C("#f4ca88"), 0.35);
    });
  });
  const goods = S(() => {
    for (const [x, y, k] of [[12, 59, 0], [23, 61, 1], [50, 61, 3], [61, 59, 2]]) {
      layer(() => {
        poly([[x - 6.2, y], [x - 2, y - 7.4], [x, y - 10], [x + 2, y - 7.4], [x + 6.2, y]], SPICE[k], { bw: 1.8, v: 0.62, g: 0.55 });
        ell(x, y, 6.5, 2.4, SPICE[k]);
      });
      layer(() => {
        poly([[x - 7, y], [x + 7, y], [x + 5.2, y + 7.2], [x - 5.2, y + 7.2]], BURLAP, { bw: 1.6 });
        torus(x, y, 6.6, 1.6, 0.7, BURLAP, 0, 3.15);
        line(x - 5, y + 4, x + 5, y + 4, C("#7a5430"), 0.3);
      });
      dot(x - 1.2, y - 6.4, 0.55, C("#fff0c0"));
    }
  });
  const clothA = [hex4("5c0818 8a1428 cc2840 f45c64"), hex4("0a3450 14547a 1c86b4 44bce0"), hex4("40184c 6a2a7a 9c44ac cc74d8")];
  const clothB = [hex4("a07c40 c89c60 f4d898 fff4d0"), hex4("a07c40 c89c60 f4d898 fff4d0"), hex4("8c4006 c4640c f49018 ffc04c")];
  function scene(f, t, ph) {
    put(town);
    awning(5, 36, 22, clothA[0], clothB[0], ph, 0);
    awning(45, 34, 22, clothA[1], clothB[1], ph, 2);
    awning(20, 17, 33, clothA[2], clothB[2], ph, 4);
    put(goods);
    lamp(26, 30, f, 0, ph);
    lamp(47, 28, f, 1, ph);
    for (let i = 0; i < 6; i++) {
      const q = (t + i / 6) % 1;
      fx(20 + q * 30 + i * 3, 46 + sin(q * TAU + i) * 5, C(i % 2 ? "#fff0b8" : "#ffffff"), 2);
    }
  }
  return run(scene);
})();
return desert_bazaar_hi;
},
function(){
const sumo_dohyo_hi = (() => {
  // 相撲の土俵　12fps・48コマ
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
  const CLAY = M("5c3014 7a4420 a46430 c4863c dca85c f0cc88 fce4ac", TX.stone(0.1));
  const STRAW = M("603c08 8a5c14 bc8c24 e4ba44 fcdc74 fff0ac", (x, y) => (vn(x * 0.9, y * 0.3) - 0.5) * 0.3);
  const ROOF = M("0c201c 1c3a34 2a5a4a 3e8064 62a884 94cca4 c8ecd0", TX.grit(0.07));
  const WOOD = M("3c1c0a 6a3418 98542a c47c40 e8a860 ffd094", TX.grain(0.12, false));
  const PURPLE = M("2c0c48 4a1870 6c28a0 9048c8 b474e4 d8a8f8", TX.weave(0.06));
  const COL = [M("06381c 0e6434 18a050 50d878 a8f4b8", TX.brush(0.12)), M("540810 9a1020 e02434 ff6a60 ffb0a4", TX.brush(0.12)), M("7c84a4 a8aec4 e4e8f4 ffffff", TX.brush(0.08)), M("08060c 141018 2c2838 5a546c 8c86a4", TX.brush(0.1))];
  const ring = S(() => {
    layer(() => {
      poly([[11, 48], [61, 48], [68, 64], [4, 64]], CLAY, { bw: 0.9, v: 0.68 });
      layer(() => { box(4, 62, 65, 6.2, CLAY, 1.2, 1.4, 0.42); });
      for (let i = 0; i < 60; i++) dot(10 + (i * 17) % 52 + (i % 3) * 0.4, 50 + (i * 7) % 11, 0.4, C(i % 2 ? "#a46430" : "#fce4ac"));
    });
    layer(() => {
      shape(11, 44, 61, 65, (x, y, px, py) => {
        const dx = (x - 36) / 23, dy = (y - 54.5) / 8, d = hypot(dx, dy);
        if (d > 1.05 || d < 0.75) return 0;
        const a = atan2(dy, dx) * 14 / PI;
        const m = a - floor(a);
        if (m < 0.1) return STRAW.r[0];
        const u = (d - 0.9) / 0.15;
        return col(STRAW, 0.82 - u * u * 0.5 - (u > 0 ? u * 0.18 : -u * 0.04) - abs(m - 0.5) * 0.28, px, py);
      });
    });
    for (const x of [30, 41]) layer(() => { box(x, 52.6, 2.2, 5.4, M("b8bcd0 dce0ec ffffff"), 0.4, 0.6, 0.8); });
  });
  const roof = S(() => {
    for (const x of [19, 53]) { line(x, 2, x, 10, C("#8890a8"), 0.35); dot(x, 2.4, 0.7, C("#c0c6dc")); }
    layer(() => {
      poly([[8, 22], [24, 8], [48, 8], [64, 22]], ROOF, { bw: 1.4, v: 0.62 });
      for (let x = 14; x < 62; x += 4) {
        line(x, 21.4, 36 + (x - 36) * 0.5, 9.4, C("#1c3a34"), 0.3);
        line(x + 0.9, 21.4, 36.9 + (x - 36) * 0.5, 9.4, C("#62a884"), 0.16);
      }
    });
    layer(() => {
      layer(() => { box(21, 5, 31, 4.2, WOOD, 1, 1.2); });
      for (const x of [22, 50]) layer(() => { seg(x, 6.4, x < 36 ? 16 : 56, 2, 1.3, 1.1, STRAW); });
      for (const x of [29, 36, 43]) layer(() => { cyl(x - 2, 2, 5, 3.2, WOOD, true); });
      line(8.6, 22, 63.4, 22, C("#ffd094"), 0.2);
    });
    layer(() => {
      box(8, 21, 57, 4.2, WOOD, 0.6, 1.2);
      for (const x of [9.6, 63]) dot(x, 23, 1.2, M("8a5c14 e4ba44 fff0ac"));
    });
    layer(() => {
      box(11, 25, 51, 6.2, PURPLE, 0.4, 1, 0.58);
      for (let x = 13; x < 61; x += 4.6) line(x, 25.4, x, 30.8, C("#4a1870"), 0.2);
      for (let x = 17; x < 60; x += 9) {
        for (let k = 0; k < 5; k++) dot(x + cos(k * TAU / 5 - PI / 2) * 1.3, 27.8 + sin(k * TAU / 5 - PI / 2) * 1.3, 0.8, C("#ffffff"));
        dot(x, 27.8, 0.55, C("#e4ba44"));
      }
    });
  });
  function scene(f, t, ph) {
    put(ring);
    put(roof);
    for (let i = 0; i < 4; i++) {
      const x = [11, 22, 50, 61][i], len = i === 1 || i === 2 ? 30 : 35;
      const s = sin(ph * 2 + i * 1.3) * 2.2;
      const m = COL[i];
      layer(() => {
        seg(x, 24, x + s * 0.5, len, 0.85, 0.85, m);
        layer(() => { poly([[x + s * 0.5 - 2.2, len + 3], [x + s * 0.5 + 2.2, len + 3], [x + s + 4.2, len + 13], [x + s + 2, len + 12.2], [x + s, len + 13.6], [x + s - 2, len + 12.2], [x + s - 4.2, len + 13]], m, { bw: 1 }); });
        layer(() => { ell(x + s * 0.5, len + 2, 3.1, 3.1, m, 0.04); });
        for (let k = -2; k <= 2; k++) line(x + s * 0.5 + k * 0.7, len + 5, x + s + k * 1.5, len + 12.4, m.r[k < 0 ? m.r.length - 3 : 2], 0.2);
      });
      box(x + s * 0.5 - 2.4, len + 3.4, 5.8, 1.3, C("#ffd040"), 0.4, 0.1);
      dot(x + s * 0.5 - 1, len + 0.8, 0.55, C("#ffffff"));
    }
    // 舞う塩
    for (let i = 0; i < 46; i++) {
      const q = (t * 2 + i * 0.0217) % 1;
      const x = 36 + (i - 23) * (0.37 + q * 0.56) + sin(i * 5) * 3;
      const y = 50 - sin(q * PI) * (10 + (i * 7) % 11) + q * 7;
      fx(x, y, C("#ffffff"), i % 3 ? 2 : 3);
      fx(x + 0.6, y + 0.8, C("#a8b4d4"), 1);
    }
  }
  return run(scene);
})();
return sumo_dohyo_hi;
},
function(){
const rainbow_bridge_hi = (() => {
  // 虹の架け橋　12fps・48コマ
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

  fit(0.89);
  const BANDS = [["a8142c", "d8283c", "ff4a54", "ff9a94"], ["a84a04", "e06c10", "ff9424", "ffc470"], ["a87c00", "dca808", "ffd61c", "fff27c"], ["0c6c30", "1e9a48", "38cc58", "90f08c"], ["085c90", "1488c8", "28b8f0", "88e4ff"], ["182c84", "2c48b8", "4470e8", "8cacff"], ["44187c", "6c30a8", "9a4cd8", "c890f4"]].map(b => R(b.join(" ")));
  const CLOUD = M("7c90c8 9cb0dc c4d4f4 e4eeff ffffff", TX.soft(0.1));
  // 帯の形は固定なので、画素ごとの番号と角度を先に控える
  const cells = [];
  G = new Uint32Array(size * size);
  shape(2, 14, 70, 54, (x, y, px, py) => {
    const dx = x - 36, dy = (y - 52) * 1.05, d = hypot(dx, dy);
    if (y > 53 || d > 33.2 || d <= 12.2) return 0;
    const i = floor((33.2 - d) / 3);
    if (i > 6) return 0;
    const e = (33.2 - d) - i * 3;
    cells.push(py * size + px, i, atan2(dy, dx) / PI, e, px, py);
    return 0;
  });
  G = fb;
  const clouds = [[15, 1], [57, -1]].map(([cx]) => S(() => {
    const y = 53;
    layer(() => {
      blob([[cx - 6.4, y + 2, 6.6, 6], [cx + 6.4, y + 2, 6.6, 6], [cx, y - 2, 8.6, 8], [cx, y + 5, 11.2, 5.5]], CLOUD, 0.1, 2.4);
      path([[cx - 6, y - 4], [cx - 3.6, y - 7], [cx, y - 8.4]], 0.5, C("#ffffff"));
      path([[cx + 7, y - 2.4], [cx + 10, y - 1], [cx + 11, y + 2]], 0.3, C("#e4eeff"));
    });
    // 眠る顔
    for (const s of [-1, 1]) {
      path([[cx + s * 1.8, y + 0.6], [cx + s * 3, y + 1.5], [cx + s * 4.2, y + 0.6]], 0.32, C("#4a5488"));
      ell(cx + s * 5.4, y + 3, 1.5, 0.8, C("#ffaac4"));
    }
    ell(cx, y + 3.2, 0.9, 0.8, C("#4a5488"));
  }));
  function scene(f, t, ph) {
    const bob = sin(ph);
    layer(() => {
      for (let k = 0; k < cells.length; k += 6) {
        const i = cells[k + 1], a = cells[k + 2], e = cells[k + 3], px = cells[k + 4], py = cells[k + 5];
        const m = (((a * 9 - f / 8 + i * 0.12) % 3) + 3) % 3;
        let v = e > 2.3 ? 0.24 : e > 1.5 ? 0.44 : e > 0.6 ? 0.64 : 0.8;
        if (m < 0.6) v += 0.26 * sin(m / 0.6 * PI);
        G[cells[k]] = tone(BANDS[i], v, px, py, 0.9);
      }
      BB = [14, 14, 150, 130];
    });
    put(clouds[0], 0, bob);
    put(clouds[1], 0, -bob);
    // 光の粒
    for (const [x, y, p] of [[9, 26, 0], [22, 13, 5], [36, 10, 9], [52, 14, 2], [63, 28, 7], [36, 47, 11], [28, 57, 3], [46, 58, 13]]) {
      const c = (f + p) % 16;
      const yy = y - c / 4;
      if (c < 3) spark(x, yy, 1, "#f0a818");
      else if (c < 7) spark(x, yy, 2, "#f89c10", "#ffe878");
      else if (c < 9) fx(x, yy, C("#f8a018"), 3);
    }
  }
  return run(scene);
})();
return rainbow_bridge_hi;
},
function(){
const gamelan_gong_hi = (() => {
  // ガムランの鐘　12fps・48コマ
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
  const RED = M("380610 5a0c18 8a1422 bc2430 e0443c ff7a60 ffb498", TX.grain(0.07, false));
  const GOLD = M("4c2c04 7a4a0a b47a14 e4ac28 ffd64c fff4a0 fffce0", TX.grit(0.08));
  const hammer = (x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.24 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.14;
  const BRZ = M("301606 50280c 7c4414 ac6a20 d49434 f0c060 ffe8a0 fff8dc", hammer);
  const HIT = M("b47a14 e4ac28 ffd64c fff4a0 ffffff");
  const carve = (x, y, s) => {
    path([[x - 4 * s, y], [x - 2 * s, y - 1.6], [x, y], [x - 1.4 * s, y + 1]], 0.5, GOLD);
    path([[x, y], [x + 2.4 * s, y + 1.2], [x + 4 * s, y - 0.4]], 0.45, GOLD);
  };
  function gong(x, y, r, hit) {
    layer(() => {
      ell(x, y, r, r, BRZ, -0.04);
      torus(x, y, r - 0.9, r - 0.9, 0.9, BRZ);
      ell(x, y, r * 0.7, r * 0.7, BRZ, -0.2);
      ell(x, y, r * 0.6, r * 0.6, BRZ, 0.02);
      torus(x, y, r * 0.44, r * 0.44, 0.3, BRZ.r[7]);
      ell(x, y, r * 0.3, r * 0.3, hit ? HIT : BRZ, 0.06);
      dot(x - r * 0.12, y - r * 0.13, 0.9, C(hit ? "#ffffff" : "#fff8dc"));
      for (let k = 0; k < 16; k++) {
        const a = k * TAU / 16;
        dot(x + cos(a) * r * 0.78, y + sin(a) * r * 0.78, 0.4, C(k > 7 && k < 15 ? "#ffe8a0" : "#50280c"));
      }
      path([[x - r * 0.72, y - r * 0.2], [x - r * 0.56, y - r * 0.54], [x - r * 0.22, y - r * 0.74]], 0.4, C("#fff8dc"));
    });
  }
  const frameArt = S(() => {
    for (const x of [12, 56]) layer(() => {
      cyl(x, 9, 5.2, 45, RED);
      for (const y of [20, 42]) box(x - 1, y, 7.2, 3, GOLD, 0.8, 0.9);
    });
    layer(() => {
      poly([[6, 9], [14, 10], [24, 6], [36, 3], [48, 6], [58, 10], [67, 9], [62, 16], [11, 16]], RED, { bw: 1.6 });
      path([[8, 10.4], [15, 11.4], [24.4, 7.6], [36, 4.8], [48, 7.6], [58, 11.4], [65, 10.4]], 0.45, GOLD);
      seg(14, 13.4, 59, 13.4, 1.1, 1.1, GOLD);
      for (let x = 16; x < 59; x += 3) dot(x, 13.4, 0.45, C("#7a4a0a"));
      for (const [x, y, r] of [[36, 8.4, 4], [8, 10, 3], [65, 10, 3]]) {
        ell(x, y, r, r, GOLD);
        torus(x, y, r * 0.66, r * 0.66, 0.28, C("#7a4a0a"));
      }
      ell(36, 8.4, 1.4, 1.4, M("8a1422 e0443c ffb498"));
      carve(26, 9.6, -1); carve(46, 9.6, 1);
    });
    for (const x of [30, 42]) {
      seg(x, 14, x, 21, 0.55, 0.55, GOLD);
      dot(x, 15.4, 0.8, GOLD);
    }
  });
  const stand = S(() => {
    layer(() => {
      box(4, 52, 65.4, 9.2, RED, 2, 1.8, 0.56);
      for (const x of [6, 60]) box(x, 60, 7.2, 8, RED, 1.2, 1.4, 0.44);
      line(7, 54.6, 66, 54.6, C("#ffd64c"), 0.35);
      line(7, 55.6, 66, 55.6, C("#7a4a0a"), 0.2);
      for (let x = 16; x < 60; x += 8) {
        layer(() => { poly([[x, 56.4], [x + 3.2, 59], [x, 62], [x - 3.2, 59]], GOLD, { bw: 1 }); });
        ell(x, 59.2, 1, 1, M("8a1422 e0443c ffb498"));
        carve(x + 4, 58.4, 0.55);
      }
    });
  });
  const gongs = [false, true].map(h => S(() => gong(36, 28, 13, h)));
  const kettles = [false, true].map(hit => S(() => {
    layer(() => {
      const x = 16, y = 48;
      cyl(x - 9, y, 19, 6.2, BRZ);
      ell(x, y, 9.2, 4.7, BRZ, 0.04);
      torus(x, y, 7.6, 3.7, 0.3, BRZ.r[5]);
      ell(x, y - 0.5, 5.7, 2.7, BRZ, -0.16);
      ell(x, y - 2, 2.9, 2.7, hit ? HIT : BRZ, 0.1);
      dot(x - 1, y - 3, 0.6, C("#ffffff"));
      for (let k = -7; k <= 7; k += 3.5) dot(x + k, y + 4.6 + cos(k / 9) * 0.8, 0.4, C("#ffe8a0"));
    });
  }));
  function ringFx(x, y, r, c, w) {
    for (let k = 0; k < 96; k++) {
      if (k % 12 >= 9) continue;
      const a = k / 96 * TAU;
      fx(x + cos(a) * r, y + sin(a) * r * 0.9, c, w);
    }
  }
  function scene(f, t, ph) {
    const beat = floor(f / 8) % 3, c = f % 8;
    const big = f % 48 < 8;
    put(frameArt);
    put(gongs[big ? 1 : 0]);
    put(stand);
    for (let i = 0; i < 3; i++) {
      const hit = beat === i && c < 4;
      put(kettles[hit ? 1 : 0], i * 20, hit && c < 2 ? 1 : 0);
    }
    // 撥
    for (let i = 0; i < 3; i++) {
      const x = 16 + i * 20;
      const up = beat === i ? [0, 0, 2, 5, 7, 8, 9, 9][c] : (beat + 1) % 3 === i ? [9, 9, 9, 9, 9, 8, 6, 3][c] : 9;
      layer(() => {
        seg(x + 2, 44 - up, x + 8, 36 - up, 0.85, 0.85, GOLD);
        for (let k = 0; k < 3; k++) line(x + 5.6 + k * 0.8, 39.2 - up - k * 1.05, x + 6.8 + k * 0.8, 40 - up - k * 1.05, C("#8a1422"), 0.35);
        ell(x + 1, 44 - up, 2.7, 2.5, M("7c7c90 9a9aac d4d4e4 ffffff", TX.weave(0.1)));
      });
      if (beat === i && c < 6) ringFx(x, 46, 6 + c * 1.5, C(c < 3 ? "#ffd430" : "#f09c18"), 2);
    }
    if (big) ringFx(36, 28, 14 + (f % 8) * 1.4, C("#f8b820"), 2);
  }
  return run(scene);
})();
return gamelan_gong_hi;
},
function(){
const beach_ball_hi = (() => {
  // ビーチボール　12fps・48コマ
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
  const COL = [R("5c0612 8a1020 cc1c30 f43c44 ff8478 ffc0b8"), R("8890b4 a8b0cc d8deee f8faff ffffff"), R("0c2874 14389c 1c5cd4 3488f4 7cc0ff c0e4ff"), R("845404 b87808 e8a810 ffd424 fff084 fffcd0")];
  function scene(f, t, ph) {
    const u = (f % 24) / 24;
    const h = 4 * u * (1 - u);
    const near = u < 0.09 || u > 0.91;
    const rx = near ? 24 : h > 0.5 ? 21.5 : 22, ry = near ? 19.5 : h > 0.5 ? 22.5 : 22;
    const cy = 63 - ry - h * 17 + (near ? 0 : -1);
    const spin = f / 48 * TAU;
    // 影
    const sw = 20 - h * 10;
    ell(36, 65, sw, 2.7, C(h > 0.5 ? "#a4aec8" : "#7a84a4"));
    ell(36, 64.7, sw * 0.76, 1.9, C(h > 0.5 ? "#8c96b4" : "#5c6688"));
    ell(36, 64.5, sw * 0.5, 1.1, C(h > 0.5 ? "#707a9c" : "#444c6c"));
    const ct = cos(0.38), st = sin(0.38), c5 = cos(0.55), s5 = sin(0.55);
    layer(() => {
      shape(36 - rx - 0.3, cy - ry - 0.3, 36 + rx + 0.3, cy + ry + 0.3, (x, y, px, py) => {
        const nx = (x - 36) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        const d = nx * nx + ny * ny;
        if (d > 1) return 0;
        const nz = sqrt(1 - d);
        const a = nx * ct + ny * st, b = -nx * st + ny * ct;
        const yy = b * c5 - nz * s5, zz = b * s5 + nz * c5;
        const lon = atan2(a, zz) + spin;
        const q = (((lon % TAU) + TAU) % TAU) / TAU * 8;
        let k = floor(q) % 4;
        const cap = yy < -0.93;
        if (cap) k = 1;
        let v = lt(nx, ny, nz) * 0.92 + 0.04;
        const edge = min(q % 1, 1 - q % 1) * sqrt(max(0, 1 - yy * yy));
        if (!cap && edge < 0.05) v -= 0.2;
        else if (!cap && edge < 0.1) v += 0.1;
        if (yy < -0.91 && yy >= -0.93) v -= 0.3;
        if (nx * 0.6 + ny * 0.8 > 0.8) v += 0.14;
        v += (h2(px, py) - 0.5) * 0.04;
        return tone(COL[k], v, px, py);
      });
    }, true);
    // つや
    const gx = 36 - rx * 0.42, gy = cy - ry * 0.45;
    ell(gx, gy, 3.6, 2.5, C("#ffffff"));
    ell(gx + 4.4, gy - 2.6, 1.3, 0.9, C("#ffffff"));
    dot(36 - rx * 0.62, cy - ry * 0.16, 0.9, C("#ffffff"));
    path([[36 - rx * 0.76, cy + ry * 0.06], [36 - rx * 0.7, cy + ry * 0.26]], 0.3, C("#ffffff"));
    // 弾みの効果
    if (near) {
      for (const s of [-1, 1]) {
        fxl(36 + s * 25.6, 61, 36 + s * 30, 57.6, C("#f89c10"), 3);
        fxl(36 + s * 26.6, 64.2, 36 + s * 31, 64.2, C("#f89c10"), 3);
      }
    } else if (u < 0.35) {
      for (const x of [22, 36, 50]) fxl(x, cy + ry + 4, x, cy + ry + (x === 36 ? 8 : 6.6), C("#6890d8"), 2);
    }
  }
  return run(scene);
})();
return beach_ball_hi;
}
]);
