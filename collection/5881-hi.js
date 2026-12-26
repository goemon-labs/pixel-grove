window.pixelBatch("5881-hi",[
function(){
const sfogliatella_hi = (() => {
  const S = 76;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const crust = ramp("3a1408 6e2e10 9c5018 c47a2c e8a44a f8cc7a ffe8b0");
  const cream = ramp("a98c70 d8c4a4 f2e6c8 fff8e4 ffffff");
  const ax = 34, ay = 62;
  function shell(side) {
    const edge = s => [[ax + s * 5, 59], [ax + s * 13, 51], [ax + s * 24, 40], [ax + s * 27, 29], [ax + s * 23, 20], [ax + s * 13, 13], [ax, 11]];
    const pts = [[ax, ay], ...edge(side || -1)];
    if (!side) pts.push(...edge(1).reverse().slice(1));
    else pts.push([ax + side * 2, 22], [ax - side, 30], [ax + side * 2, 39], [ax - side, 48]);
    return layer(() => {
      part(() => {
        poly(pts, (lx, ly, x, y, ed, nx, ny) => {
          const u = lx - ax, v = ay + 3 - ly;
          const r = Math.sqrt(u * u + v * v), a = Math.atan2(u, v);
          const rr = r + Math.sin(a * 16) * 1.1 + (vn(a * 14, r * 0.3) - 0.5) * 1.6;
          const band = ((rr / 4.6) % 1 + 1) % 1, id = Math.floor(rr / 4.6);
          // 重なった薄い層
          let val = 0.45 + band * 0.34 + (h2(id, 7) - 0.5) * 0.1;
          if (band < 0.16) val = 0.2 + band;
          else if (band > 0.84) val += 0.12;
          val += (vn(a * 34, r * 0.55) - 0.5) * 0.24;
          val -= (u * 0.6 - v * 0.2 > 7 ? 0.1 : 0) + (r < 18 ? (18 - r) * 0.012 : 0);
          val += (bev(ed, nx, ny, 3) - 0.68) * 0.75;
          // 粉砂糖
          const top = cl((31 - ly) / 18, 0, 1);
          const s = vn(x * 0.33, y * 0.33) * 0.55 + h2(x, y) * 0.45;
          if (s > 1 - top * 0.52) return cream[s > 1 - top * 0.3 ? 23 : 17];
          return pick(crust, val, x, y);
        });
      });
      for (const s of side ? [side] : [-1, 1]) {
        curve([[ax + s * 8, 53], [ax + s * 17, 43], [ax + s * 21, 34]], crust[6], 1);
        curve([[ax + s * 4, 50], [ax + s * 10, 38], [ax + s * 11, 27]], crust[8], 1);
        curve([[ax + s * 20.5, 46], [ax + s * 24.5, 36], [ax + s * 23.5, 27]], crust[9], 1);
      }
    });
  }
  const whole = shell(0), halfL = shell(-1), halfR = shell(1);
  function scene(f) {
    const open = f < 12 ? 0 : f < 18 ? ease(f, 12, 18) : f < 38 ? 1 : 1 - ease(f, 38, 46);
    const gap = 5 * open;
    const squash = f >= 6 && f < 12 ? 2 : 0;
    if (gap > 0.4) {
      part(() => {
        poly([[34, 58], [34 - gap - 3, 48], [34 - gap - 2, 28], [34, 15], [34 + gap + 2, 28], [34 + gap + 3, 48]], (lx, ly, x, y) => pick(cream, 0.4 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.3, x, y));
        for (const [x, y, r] of [[34, 22, 3], [33, 30, 4], [35, 36, 3.6], [36, 43, 4.2], [33, 50, 3.4]]) {
          ell(x, y, r, r, (nx, ny, nz, lx, ly, px, py) => pick(cream, lt(nx, ny, nz) * 0.9 + 0.12 + (vn(px * 0.3, py * 0.3) - 0.5) * 0.14, px, py));
          curve([[x - r * 0.6, y + 0.6], [x, y + 1.3], [x + r * 0.5, y + 0.2]], cream[6], 1);
        }
        for (const [x, y] of [[32, 26], [37, 34], [31, 44]]) { ell(x, y, 1, 0.8, GOLD[17]); }
      });
      put(halfL, Math.round(-gap * Z), 0);
      put(halfR, Math.round(gap * Z), 0);
    } else put(whole, 0, squash);
    if (f >= 14 && f < 28) {
      const t = f - 14;
      for (let k = 0; k < 8; k++) {
        const s = k % 2 ? 1 : -1;
        const x = 34 + s * (4 + t * (0.55 + k * 0.17)), y = 18 - t * (1.4 - k * 0.12) + t * t * 0.14;
        if (y < 66) { dot(x, y, crust[15], 3); dot(x + 1, y + 0.6, crust[8], 2); }
      }
    }
    if (f >= 18 && f < 36) spark(34, 26, f % 6 < 3 ? 4 : 1.6, GOLD[18]);
    if (f < 12 || f >= 46) spark(12, 18, f % 8 < 4 ? 2.6 : 1.3, GOLD[18]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return sfogliatella_hi;
},
function(){
const mitochondrion_hi = (() => {
  const S = 68;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  function bean(x, y, rx, ry) {
    const u = x - 34, v = y - 35 + u * 0.18;
    const nx = u / rx, ny = (v - 6 * Math.max(0, 1 - nx * nx * 2.2) * (v > 0 ? 0.8 : 0.35)) / ry;
    return nx * nx + ny * ny;
  }
  const matrix = ramp("b8722c d89a48 efbc66 f8d492 ffe8b4 fff6da");
  const body = layer(() => {
    part(() => {
      area(2, 6, 65, 62, (lx, ly, x, y) => {
        const d = bean(lx, ly, 28, 19);
        if (d > 1) return 0;
        const gx = bean(lx + 0.5, ly, 28, 19) - d, gy = bean(lx, ly + 0.5, 28, 19) - d;
        const g = Math.sqrt(gx * gx + gy * gy) || 1;
        const k = cl((Math.sqrt(d) - 0.55) / 0.45, 0, 1);
        let v = lt(gx / g * k, gy / g * k, Math.sqrt(1 - k * k * 0.9)) * 0.82 + 0.04;
        v += (vn(x * 0.22, y * 0.22) - 0.5) * 0.14;
        if (h2(x, y) > 0.94 && d > 0.7) v += 0.14;
        return pick(ORANGE, v, x, y);
      });
    });
    part(() => {
      area(2, 6, 65, 62, (lx, ly, x, y) => {
        const d = bean(lx, ly, 23, 14);
        if (d >= 1) return 0;
        let v = 0.72 - (d > 0.78 && (lx - 34) * 0.3 + (ly - 35) < 0 ? 0.3 : 0) + (vn(x * 0.14 + 4, y * 0.14) - 0.5) * 0.26;
        if (h2(x >> 1, y >> 1) > 0.96) v -= 0.22;
        return pick(matrix, v, x, y);
      });
    });
    curve([[10, 36], [13, 27], [20, 21], [30, 18.5]], ORANGE[21], 2);
    for (const [x, y] of [[13, 33], [20, 27], [13, 41], [53, 28]]) { ell(x + 0.5, y, 1.2, 0.9, ORANGE[20]); }
  });
  function scene(f) {
    const ph = f * TAU / N;
    put(body);
    const inside = (x, y) => bean(x, y, 23.6, 14.6) < 1;
    for (let k = 0; k < 6; k++) {
      const x = 17 + k * 7, top = k % 2 === 0;
      const base = 35 - (x - 34) * 0.18;
      const y0 = base + (top ? -15 : 17), y1 = base + (top ? 3 : -3);
      const pts = [];
      for (let s = 0; s <= 8; s++) {
        const t = s / 8;
        pts.push([x + Math.sin(t * 5 + ph * 3 + k) * 2.4 * t, y0 + (y1 - y0) * t]);
      }
      part(() => {
        for (let s = 1; s < pts.length; s++) {
          cap(pts[s - 1][0], pts[s - 1][1], pts[s][0], pts[s][1], 2.3, 2.3, (nx, ny, nz, t, q, lx, ly, px, py) =>
            inside(lx, ly) ? pick(ORANGE, lt(nx, ny, nz) * 0.72 + 0.2, px, py) : 0);
        }
      });
      for (let s = 1; s < pts.length; s++) {
        const a = pts[s - 1], b = pts[s];
        if (inside(a[0], a[1]) && inside(b[0], b[1])) line(a[0], a[1], b[0], b[1], ORANGE[7], 2);
      }
    }
    const src = [[18, 22, -0.6, -1], [34, 18, 0, -1], [50, 18, 0.6, -0.8], [22, 50, -0.6, 0.7], [44, 45, 0.3, 1], [56, 32, 1, -0.1]];
    src.forEach(([x, y, vx, vy], k) => {
      const t = (f + k * 8) % 24;
      if (t > 17) return;
      const d = 14 * Math.sin(Math.min(1, t / 17) * Math.PI / 2);
      const X = x + vx * d * 0.6, Y = y + vy * d * 0.7;
      const r = t < 4 ? 1.6 : t < 13 ? 2.4 : 1.1;
      part(() => { ell(X, Y, r, r, (nx, ny, nz, lx, ly, px, py) => pick(GOLD, lt(nx, ny, nz) * 0.6 + 0.42, px, py)); });
      dot(X - r * 0.35, Y - r * 0.4, WHITE, 2);
      if (t >= 4 && t < 9) {
        for (const [ox, oy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) line(X + ox * 0.82, Y + oy * 0.82, X + ox * 1.1, Y + oy * 1.1, GOLD[16], 2);
      }
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return mitochondrion_hi;
},
function(){
const judge_wig_hi = (() => {
  const S = 68;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const hair = ramp("6d617f 948aa8 b8aec4 d5cbd2 efe7dd fffaf2 ffffff");
  const stand = layer(() => {
    part(() => {
      ell(34, 60, 17, 3.8, (nx, ny, nz, lx, ly, x, y, d) => pick(WOOD, 0.56 - nx * 0.24 - ny * 0.16 + Math.sin(Math.sqrt(d) * 16 + vn(lx * 0.4, ly) * 4) * 0.1, x, y));
      rbox(30, 45, 9, 15, 2, (lx, ly, x, y) => {
        const u = (lx - 34.5) / 4.5;
        return pick(WOOD, 0.6 - u * 0.28 - u * u * 0.2 + (vn(lx * 2.2, ly * 0.22) - 0.5) * 0.3 + Math.exp(-(u + 0.4) * (u + 0.4) * 20) * 0.22, x, y);
      });
      ell(34.5, 54, 5.6, 1.5, WOOD);
    });
  });
  function curlLayer(r) {
    const x = 34, y = 34;
    return layer(() => {
      part(() => {
        ell(x, y, r, r, (nx, ny, nz, lx, ly, px, py, d) => {
          const rad = Math.sqrt(d), a = Math.atan2(ny, nx);
          const sp = ((rad * 2.3 - a / TAU) % 1 + 1) % 1;
          let v = lt(nx, ny, nz) * 0.66 + 0.3 + (sp - 0.5) * 0.2;
          if (sp < 0.2 && rad < 0.9) v -= 0.3;
          v += Math.sin(a * 17 + rad * 9) * 0.045;
          if (rad < 0.18) v -= 0.22;
          return pick(hair, v, px, py);
        });
      });
    });
  }
  const c5 = curlLayer(5.1), c4 = curlLayer(4.1), c38 = curlLayer(3.9), c36 = curlLayer(3.7);
  const curl = (L, x, y) => put(L, Math.round((x - 34) * Z), Math.round((y - 34) * Z));
  const strands = (lx, ly, x, y, v, cy) => {
    const u = (lx - 34) / (1 + (ly - cy + 16) * 0.035);
    return pick(hair, v + Math.sin(u * 2.3 + vn(u * 0.4, ly * 0.14) * 5) * 0.09 + (vn(u * 2.5, ly * 0.2) - 0.5) * 0.14, x, y);
  };
  const backLayer = layer(() => {
    part(() => {
      ell(34, 25, 17.2, 16.2, (nx, ny, nz, lx, ly, x, y) => strands(lx, ly, x, y, lt(nx, ny, nz) * 0.56 + 0.3, 25));
      poly([[17, 25], [51, 25], [55, 45], [13, 45]], (lx, ly, x, y) => strands(lx, ly, x, y, 0.56 - (lx - 34) * 0.008 - (ly - 25) * 0.006, 25));
    });
    part(() => { ell(34, 36, 9.5, 12, (nx, ny, nz, lx, ly, x, y) => pick(WOOD, lt(nx, ny, nz) * 0.7 + 0.08 + (vn(lx * 1.3, ly * 0.2) - 0.5) * 0.2 - (ly < 30 ? 0.24 : 0), x, y)); });
    curve([[30.6, 33], [29.8, 37], [30.2, 42]], WOOD[21], 2);
  });
  const crown = layer(() => {
    part(() => {
      ell(34, 19, 15.2, 11.2, (nx, ny, nz, lx, ly, x, y) => strands(lx, ly, x, y, lt(nx, ny, nz) * 0.6 + 0.36, 19));
      for (let k = 24; k <= 44; k += 5) curve([[k, 11], [k - 1.2 + (k > 34 ? 2.6 : 0), 16], [k - 2 + (k > 34 ? 4 : 0), 22]], hair[8], 1);
    });
    curve([[34, 8.6], [34, 12]], hair[4], 1);
  });
  function scene(f) {
    const ph = f * TAU / 24;
    const b = k => 1.4 * Math.sin(ph - k * 0.9);
    put(stand);
    put(backLayer, 0, Math.round(b(0) * Z));
    for (let k = 0; k < 3; k++) {
      curl(c5, 17 - k, 29 + k * 8 + b(k + 1));
      curl(c5, 51 + k, 29 + k * 8 + b(k + 1));
    }
    for (let k = 0; k < 3; k++) {
      curl(c4, 22 - k, 34 + k * 8 + b(k + 2));
      curl(c4, 46 + k, 34 + k * 8 + b(k + 2));
    }
    put(crown, 0, Math.round(b(0) * Z));
    for (let k = 0; k < 5; k++) curl(c38, 22 + k * 6, 24 + Math.abs(k - 2) * 0.8 + b(1 + (k % 2)));
    for (let k = 0; k < 4; k++) curl(c36, 25 + k * 6, 13 + b(k % 2) + (k === 0 || k === 3 ? 2 : 0));
    if (f % 24 < 8) spark(9, 14, f % 4 < 2 ? 3.4 : 1.4, GOLD[18]);
    else if (f % 24 >= 12 && f % 24 < 20) spark(59, 18, f % 4 < 2 ? 3.4 : 1.4, GOLD[18]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return judge_wig_hi;
},
function(){
const agarwood_hi = (() => {
  const S = 68;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const bark = ramp("1e0e0c 3a1c14 5a2c1c 7c4226 9c5c32 c08248 e0ac6c");
  const resin = ramp("08060c 140c14 241420 3c2430 6a4650");
  const block_ = layer(() => {
    part(() => {
      poly([[8, 50], [12, 42], [19, 43], [23, 36], [33, 39], [40, 34], [47, 40], [56, 41], [60, 50], [53, 53], [55, 59], [44, 62], [33, 59], [22, 62], [17, 56]], (lx, ly, x, y, ed, nx, ny) => {
        const top = ly < 46 + Math.sin(lx * 0.4) * 2 + (vn(lx * 0.7, 3) - 0.5) * 2;
        const warp = vn(lx * 0.12, ly * 0.2) * 7;
        const grain = Math.sin((ly + Math.sin(lx * 0.25) * 3 + warp) * 2.3);
        let v = top ? 0.7 - (lx - 34) * 0.004 : 0.45 - (lx - 34) * 0.006 - (ly - 52) * 0.006;
        v += grain * 0.09 + (vn(x * 0.09, y * 0.55) - 0.5) * 0.26;
        const facet = Math.floor((lx + vn(ly * 0.3, 1) * 5) / 7.5);
        if (!top) v += (h2(facet, 5) - 0.5) * 0.2;
        v += (bev(ed, nx, ny, 2.2) - 0.68) * 0.65;
        if (h2(x, y) > 0.965) v -= 0.22;
        // 黒い樹脂の筋
        const s = vn(lx * 0.11 + 9, ly * 0.36 + Math.sin(lx * 0.2) * 1.4);
        if (s > 0.64) return pick(resin, 0.34 + (s - 0.64) * 0.8 + (h2(x >> 1, y >> 1) > 0.85 ? 0.3 : 0), x, y);
        if (s > 0.6) v -= 0.2;
        return pick(bark, v, x, y);
      });
      const vein = (pts, w) => {
        for (let i = 1; i < pts.length; i++) {
          cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, w * 0.8, resin);
          line(pts[i - 1][0], pts[i - 1][1] + w, pts[i][0], pts[i][1] + w, bark[18], 1);
        }
      };
      vein([[11, 51], [20, 49], [27, 52], [37, 49], [47, 53], [57, 49]], 1.3);
      vein([[24, 38], [28, 43], [36, 44], [41, 39]], 0.85);
      vein([[16, 56], [25, 57], [32, 55]], 0.75);
      vein([[39, 57], [46, 56], [52, 58]], 0.75);
      vein([[29, 49], [32, 46], [39, 46]], 0.55);
      curve([[45, 45], [51, 45], [55, 47]], bark[5], 1);
      curve([[13, 45], [18, 44.6]], bark[22], 1);
      curve([[24, 40], [30, 41]], bark[22], 1);
      curve([[42, 37], [46, 41]], bark[21], 1);
    });
    for (const [x, y] of [[18, 49], [34, 51], [48, 52], [30, 43]]) { ell(x, y, 0.8, 0.6, resin[20]); }
  });
  function scene(f) {
    const ph = f * TAU / N;
    put(block_);
    const wisp = (x0, y0, h, k, amp) => {
      for (let s = 0; s <= h; s += 0.5) {
        const t = s / h;
        const x = x0 + Math.sin(s * 0.28 - ph * 2 + k) * amp * t + t * 2;
        const y = y0 - s;
        const gapv = (s - f + 48 + k * 7) % 24;
        if (gapv < 3 && s > 8) continue;
        dot(x, y, PURPLE[t < 0.35 ? 14 : 18], t < 0.3 ? 3 : t < 0.75 ? 2 : 1);
        if (t < 0.75) dot(x + 0.9, y, PURPLE[t < 0.35 ? 9 : 13], 2);
        if (s > 4 && t < 0.55) dot(x - 0.7, y, PURPLE[20], 1);
      }
    };
    wisp(22, 36, 24, 0, 4);
    wisp(35, 33, 27, 2.2, 5);
    wisp(48, 36, 22, 4.1, 4);
    if (f % 16 < 8) spark(20, 48.5, f % 4 < 2 ? 2.6 : 1.5, PURPLE[18]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return agarwood_hi;
},
function(){
const squid_boat_hi = (() => {
  const S = 68;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const masts = layer(() => {
    part(() => {
      rbox(13, 13, 2.2, 32, 0.8, STEEL, 1);
      rbox(52, 13, 2.2, 32, 0.8, STEEL, 1);
      rbox(32, 7, 3.2, 36, 1, STEEL, 1.4);
      for (let y = 10; y < 34; y += 4) line(32.3, y, 34.8, y + 1.5, STEEL[7], 1);
    });
  });
  const cabin = layer(() => {
    part(() => {
      rbox(36, 33, 14, 12, 0.6, (lx, ly, x, y) => pick(PALE, 0.86 - (lx - 36) * 0.03 - (Math.floor(ly * 0.9) % 2 ? 0.05 : 0) + (h2(x, y) - 0.5) * 0.05, x, y));
      rbox(35, 30.6, 16, 3.6, 1, RED, 1.4);
      for (const [x, r] of [[39, 17], [44.4, 14]]) {
        rbox(x - 0.5, 35.6, 4, 5, 0.6, STEEL, 0.8);
        rbox(x, 36, 3, 4, 0.4, (lx, ly, px, py) => pick(BLUE, r / 23 + 0.1 - (ly - 36) * 0.07 + (lx - x + ly - 36 < 2 ? 0.2 : 0), px, py));
      }
    });
  });
  const hull = layer(() => {
    part(() => {
      poly([[5, 43], [15, 45], [58, 44], [63, 42], [56, 55], [15, 55]], (lx, ly, x, y, ed) => {
        const u = (lx - 34) / 29, shade = -u * 0.1 - (lx < 24 ? -0.1 : 0);
        if (ly < 46) return pick(PALE, 0.88 + shade - (ly > 45.3 ? 0.2 : 0), x, y);
        if (ly < 48) return pick(PALE, 0.62 + shade + (ed < 0.6 ? 0.2 : 0), x, y);
        const rust = vn(lx * 0.8, ly * 0.2);
        if (ly < 51) return pick(BLUE, 0.56 + shade - (ly - 48) * 0.05 + (rust - 0.5) * 0.18 - (x % 13 === 0 ? 0.14 : 0), x, y);
        if (ly < 52) return WHITE;
        if (rust > 0.74 && ly < 53.6) return pick(ORANGE, 0.4, x, y);
        return pick(RED, 0.52 + shade - (ly - 52) * 0.07 + (rust - 0.5) * 0.2, x, y);
      });
      curve([[6, 43.6], [15, 45.4], [58, 44.4], [62, 42.8]], PALE[23], 1);
      for (let x = 30; x < 58; x += 5) { ell(x, 49.4, 0.8, 0.8, STEEL[22]); }
    });
  });
  const lampOn = layer(() => {
    part(() => {
      rbox(32.6, 30.2, 2.8, 2, 0.4, STEEL, 0.7);
      ell(34, 35, 3.1, 3.5, (nx, ny, nz, lx, ly, x, y, d) => pick(GOLD, 0.98 - d * 0.42 - ny * 0.04, x, y));
      ell(33.2, 33.8, 1, 1.2, WHITE);
      curve([[33.4, 36.4], [34, 35], [34.6, 36.4]], ORANGE[16], 1);
    });
  });
  const lampDim = layer(() => {
    part(() => {
      rbox(32.6, 30.2, 2.8, 2, 0.4, STEEL, 0.7);
      ell(34, 35, 3.1, 3.5, (nx, ny, nz, lx, ly, x, y, d) => pick(GOLD, 0.72 - d * 0.4 - ny * 0.08, x, y));
      ell(33, 33.7, 0.7, 0.9, WHITE);
    });
  });
  function scene(f) {
    const ph = f * TAU / 24;
    const bob = Math.sin(ph), by = Math.round(bob * Z);
    part(() => {
      rbox(5, 53.5, 58, 9, 3, (lx, ly, x, y) => {
        const w = Math.sin(lx * 0.5 - ph * 2 + ly * 1.7 + Math.sin(lx * 0.21 + ph));
        let v = 0.3 - (ly - 54) * 0.018 + w * 0.09;
        if (w > 0.85) v += ly < 57 ? 0.34 : 0.18;
        return pick(BLUE, v, x, y, 0.08);
      });
    });
    for (let k = 0; k < 7; k++) {
      const x = 10 + k * 8;
      const y = 58 + (k % 2) * 2;
      const l = 1.6 + ((f + k * 5) % 8 < 4 ? 1.4 : 0);
      line(x, y, x + l, y, GOLD[(f + k * 3) % 12 < 6 ? 15 : 20], 1);
      line(x + 0.6, y + 1, x + l + 0.6, y + 1, GOLD[11], 1);
    }
    put(masts, 0, by);
    put(cabin, 0, by);
    put(hull, 0, by);
    const a = f * TAU / 12, cy = 39 + bob;
    part(() => {
      ell(23, cy, 6.2, 6.2, (nx, ny, nz, lx, ly, x, y, d) => d > 0.5 ? pick(STEEL, lt(nx, ny, 0.6) + 0.06, x, y) : pick(STEEL, 0.2 + (h2(x, y) - 0.5) * 0.08, x, y));
      for (let k = 0; k < 3; k++) {
        const t = a + k * TAU / 3;
        cap(23, cy, 23 + Math.cos(t) * 5, cy + Math.sin(t) * 5, 0.8, 0.7, STEEL);
      }
      ell(23, cy, 1.7, 1.7, GOLD);
    });
    curve([[29, cy], [30, cy + 5], [31, 54]], STEEL[19], 1);
    for (const [y0, n, x0, step] of [[15, 6, 10, 9.5], [25, 5, 14, 9.8]]) {
      line(x0 - 1, y0 + bob - 2, x0 + (n - 1) * step + 1, y0 + bob - 2, STEEL[6], 1);
      for (let k = 0; k < n; k++) {
        const x = x0 + k * step, y = y0 + bob + 1;
        const on = (k + Math.floor(f / 4) + (y0 > 20 ? 1 : 0)) % 3;
        line(x, y - 3, x, y - 1.6, STEEL[9], 1);
        put(on ? lampOn : lampDim, Math.round((x - 34) * Z), Math.round((y + 1 - 35) * Z));
        if (!on) {
          for (const [ox, oy] of [[-5, 0], [5, 0], [0, 6.2], [-4, 4.4], [4, 4.4]]) {
            line(x + ox * 0.86, y + 1 + oy * 0.86, x + ox * 1.08, y + 1 + oy * 1.08, GOLD[18], 1);
          }
        }
      }
    }
    const w = f % 8 < 4 ? 0 : -1;
    part(() => {
      poly([[35, 7 + bob], [40, 7.6 + bob + w * 0.3], [44.4 + w, 9 + bob], [40, 10 + bob - w * 0.3], [35, 11.2 + bob]], (lx, ly, x, y) => pick(RED, 0.68 - (ly - 7 - bob) * 0.07 + Math.sin(lx * 1.3 + f * TAU / 8) * 0.14, x, y));
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return squid_boat_hi;
},
function(){
const drive_in_theater_hi = (() => {
  const S = 76;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const gravel = ramp("14101c 2b2438 3a3f55 505872 6a7290");
  const scenery = layer(() => {
    part(() => {
      for (const x of [12, 52]) {
        rbox(x, 32, 4.4, 13, 0.5, (lx, ly, px, py) => pick(WOOD, 0.48 - (lx - x - 2) * 0.09 + (vn(lx * 2, ly * 0.3) - 0.5) * 0.3, px, py));
      }
    });
    part(() => {
      ell(34, 51, 30.5, 11.2, (nx, ny, nz, lx, ly, x, y) => {
        let v = 0.5 + ny * 0.12 - nx * 0.06 + (vn(x * 0.4, y * 0.55) - 0.5) * 0.4;
        const s = h2(x, y);
        if (s > 0.93) v += 0.28; else if (s < 0.06) v -= 0.22;
        if (Math.abs(ly - 49 - Math.abs(lx - 34) * 0.08) < 0.35 && x % 7 < 4) v += 0.2;
        return pick(gravel, v, x, y);
      });
    });
    part(() => {
      rbox(6, 6, 56, 30, 1.2, PALE, 1.6);
      rbox(8.4, 8.4, 51.2, 25.2, 0.5, PALE[8]);
    });
    for (const x of [8, 60]) for (const y of [8, 34]) ell(x, y, 0.7, 0.7, STEEL[9]);
  });
  function carLayer(x, y, r) {
    return layer(() => {
      part(() => {
        ell(x, y - 3.6, 6.8, 5.4, r);
        rbox(x - 4.4, y - 7.2, 9.4, 4.6, 1.8, (lx, ly, px, py) => pick(BLUE, 0.2 + (lx - x + (ly - y + 7) * 1.4 < -0.5 ? 0.38 : 0) - (ly - y + 7) * 0.02, px, py));
        line(x + 0.3, y - 7, x + 0.3, y - 3, r[7], 1);
        rbox(x - 9.4, y - 2.2, 19.6, 7.4, 2.6, (lx, ly, px, py, ed, nx, ny) => pick(r, bev(ed, nx, ny, 2.6) * 0.92 - (ly > y + 3 ? 0.16 : 0), px, py));
        rbox(x - 8.4, y + 4.6, 4.2, 3.2, 1, DARK, 1);
        rbox(x + 4.6, y + 4.6, 4.2, 3.2, 1, DARK, 1);
        rbox(x - 2.4, y + 0.8, 5.2, 3, 0.5, PALE, 0.8);
        line(x - 1.4, y + 2.2, x + 1.6, y + 2.2, STEEL[7], 1);
        rbox(x - 9.4, y + 3.4, 19.6, 1.4, 0.5, STEEL, 0.6);
      });
    });
  }
  const car1 = carLayer(16, 49, RED), car2 = carLayer(52, 49, BLUE), car3 = carLayer(34, 56, GOLD);
  const projector = layer(() => {
    part(() => {
      rbox(31, 51.6, 7.4, 4.6, 1, STEEL, 1.2);
      ell(34.5, 52.4, 2, 1.4, GOLD[22]);
    });
  });
  const skyR = ramp("c2501c f07a24 ffa53c ffcb3d fff09a fffbe0");
  function picture(reel, lx, ly, x, y) {
    if (reel === 0) {
      const d = (lx - 34) * (lx - 34) + (ly - 23) * (ly - 23);
      const sea = 26 + Math.sin(lx * 0.2) * 2;
      if (ly > sea) return pick(PURPLE, 0.34 + (ly - sea < 0.8 ? 0.34 : 0) + Math.sin(ly * 4 + lx * 0.5) * 0.08 + (Math.abs(lx - 34) < 5 && y % 3 === 0 ? 0.35 : 0), x, y);
      if (d < 52) return pick(skyR, 0.95 - d * 0.006, x, y);
      return pick(skyR, (ly - 10) / 26 + (d < 90 ? 0.14 : 0), x, y, 0.1);
    }
    if (reel === 1) {
      const ridge = 25 - Math.abs(((lx + 4) % 20) - 10) * 0.8 + (vn(lx * 0.8, 2) - 0.5) * 1.2;
      if (ly > ridge) return pick(GREEN, 0.62 - (ly - ridge) * 0.05 + (((lx + 4) % 20) < 10 ? -0.14 : 0.1) + (h2(x, y) - 0.5) * 0.12, x, y);
      const s = (lx - 46) * (lx - 46) + (ly - 16) * (ly - 16);
      if (s < 16) return pick(GOLD, 1 - s * 0.014, x, y);
      const cloud = vn(lx * 0.18, ly * 0.45);
      if (cloud > 0.66) return pick(PALE, 0.7 + cloud * 0.3, x, y);
      return pick(BLUE, 0.46 + (ly - 10) * 0.024, x, y, 0.1);
    }
    if (reel === 2) {
      const u = lx - 34, v = ly - 21;
      const dome = u * u / 20 + (v + 4) * (v + 4) / 12;
      if (u * u / 90 + v * v / 16 < 1) {
        if (v > -0.4 && v < 1.6 && (lx + 30) % 4.4 < 1.8) return pick(GOLD, 0.8, x, y);
        return pick(STEEL, 0.7 - v * 0.09 - u * 0.012, x, y);
      }
      if (dome < 1) return pick(BLUE, 0.95 - dome * 0.34 + u * -0.02, x, y);
      if (ly > 25 && Math.abs(u) < (ly - 24) * 0.8) return pick(GREEN, 0.7, x, y);
      if (h2(x >> 1, y >> 1) > 0.93) return WHITE;
      return pick(PURPLE, 0.06 + (ly - 10) * 0.012 + (vn(lx * 0.12, ly * 0.2) - 0.5) * 0.24, x, y, 0.1);
    }
    if (ly > 26) return pick(BLUE, 0.6 + Math.sin(ly * 3 + lx * 0.6) * 0.14, x, y);
    if (Math.abs(lx - 34) < (ly - 12) * 0.9 && ly > 13) {
      const snow = ly < 17 + (vn(lx * 1.2, 5) - 0.5) * 3;
      if (snow) return pick(PALE, lx < 34 ? 0.96 : 0.66, x, y);
      return pick(WOOD, (lx < 34 ? 0.66 : 0.42) + (vn(lx * 0.9, ly * 0.4) - 0.5) * 0.3, x, y);
    }
    return pick(BLUE, 0.66 + (ly - 10) * 0.018, x, y, 0.1);
  }
  function scene(f) {
    const reel = Math.floor(f / 12) % 4;
    put(scenery);
    const flick = f % 6 === 0;
    area(10, 10, 58, 32, (lx, ly, x, y) => picture(reel, lx, ly, x, y));
    if (flick) for (let y = 11; y < 32; y += 3) for (let x = 11 + (y % 4); x < 57; x += 5) dot(x, y, PALE[22], 1);
    const tone = reel === 1 ? BLUE[21] : reel === 2 ? PURPLE[19] : GOLD[19];
    area(9, 37, 59, 56, (lx, ly, x, y) => {
      const t = (ly - 36) / 20;
      const x0 = 10 + 22 * t, x1 = 58 - 21 * t;
      if (lx < x0 || lx > x1) return 0;
      if (lx - x0 < 0.55 || x1 - lx < 0.55) return tone;
      const ray = vn((lx - 34.5) / (x1 - x0) * 16 + 20, f * 0.5);
      const d = B4[(y & 3) * 4 + (x & 3)];
      return d < (ray > 0.6 ? 5 : 2) + t * 3 && (y + Math.floor(f / 2)) % 2 ? tone : 0;
    });
    put(car1);
    put(car2);
    put(projector);
    put(car3);
    const tail = RED[f % 24 < 12 ? 21 : 15];
    for (const [x, y] of [[16, 49], [52, 49], [34, 56]]) {
      for (const ox of [-7.8, 5.2]) {
        rbox(x + ox, y + 0.6, 3, 2.4, 0.6, tail);
        dot(x + ox + 0.8, y + 1.2, ORANGE[22], 1);
      }
    }
    spark(8, 4, f % 16 < 8 ? 2.4 : 1.2, GOLD[18]);
    spark(60, 41, (f + 8) % 16 < 8 ? 2.4 : 1.2, GOLD[18]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return drive_in_theater_hi;
},
function(){
const plaster_saw_hi = (() => {
  const S = 76;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const plaster = ramp("6d617f a99bb0 c8bcc4 ded5d4 efe7dd fffaf2 ffffff");
  function halfLayer(side, open) {
    const x0 = side < 0 ? 10 : 34, x1 = side < 0 ? 34.4 : 58;
    return layer(() => {
      part(() => {
        rbox(x0, 40, x1 - x0, 18, 0.5, (lx, ly, x, y) => {
          const v = ly - 40;
          let val = v < 5 ? 0.78 + v * 0.04 : 0.98 - (v - 5) * 0.045;
          // 包帯の巻き目と布目
          const wrap = ((lx + v * 0.55 + vn(lx * 0.3, ly * 0.3) * 1.4) % 6 + 6) % 6;
          if (v > 2 && v < 16 && wrap < 0.55) val -= 0.16; else if (wrap < 1.2) val += 0.05;
          val += ((x + y) % 3 === 0 ? -0.04 : 0) + (vn(x * 0.45, y * 0.45) - 0.5) * 0.1;
          if (v > 16.4) val -= 0.14;
          return pick(plaster, val, x, y);
        });
        const ex = side < 0 ? 10 : 58;
        ell(ex, 49, 4.6, 9, (nx, ny, nz, lx, ly, x, y, d) => pick(plaster, d > 0.6 ? 0.82 - ny * 0.2 + (h2(x, y) - 0.5) * 0.2 : 0.4, x, y));
        ell(ex, 49, 2.8, 6.2, (nx, ny, nz, lx, ly, x, y, d) => pick(SKIN, 0.7 - nx * 0.14 - ny * 0.16 - d * 0.16, x, y));
        if (open) {
          const cx = side < 0 ? 33.4 : 34.6;
          ell(cx, 49, 3.6, 9, (nx, ny, nz, lx, ly, x, y) => pick(plaster, 0.76 - ny * 0.2 + (vn(x * 0.8, y * 0.8) - 0.5) * 0.4, x, y));
          ell(cx, 49, 2.2, 6.6, (nx, ny, nz, lx, ly, x, y, d) => pick(SKIN, 0.68 - ny * 0.18 - d * 0.12, x, y));
          ell(cx - 0.3, 47.4, 0.9, 3, SKIN[19]);
        }
      });
      if (side > 0) curve([[41, 46], [43, 44.6], [45, 46], [47, 44.6], [49, 46]], BLUE[13], 1);
      else { curve([[18, 51], [20, 49.6], [21.4, 52], [24, 50.6]], RED[13], 1); curve([[25, 45], [27, 45]], RED[13], 1); }
    });
  }
  const halves = [halfLayer(-1, false), halfLayer(1, false), halfLayer(-1, true), halfLayer(1, true)];
  const saw = layer(() => {
    part(() => {
      cap(50, 14, 59, 8, 5.6, 5.6, (nx, ny, nz, t, s, lx, ly, x, y) => pick(BLUE, lt(nx, ny, nz) * 0.9 + (((t * 9) | 0) % 2 ? -0.08 : 0.04), x, y));
      cap(41, 21, 51, 13, 5.1, 5.6, (nx, ny, nz, t, s, lx, ly, x, y) => pick(STEEL, lt(nx, ny, nz) + (Math.abs(s + 0.35) < 0.14 ? 0.18 : 0) + (vn(t * 2, s * 20) - 0.5) * 0.08, x, y));
      for (let k = 0; k < 3; k++) line(51 + k * 3, 9 - k * 2, 54 + k * 3, 15 - k * 2, BLUE[5], 2);
      ell(45, 16.6, 1.6, 1.6, RED);
    });
    part(() => { cap(35, 26, 41, 21, 2.7, 4.1, STEEL); });
    part(() => {
      area(24.5, 29.5, 41.5, 39, (lx, ly, x, y) => {
        const dx = lx - 33, dy = ly - 30, r = Math.sqrt(dx * dx + dy * dy);
        if (dy < 0 || r > 8.4) return 0;
        const a = Math.atan2(dy, dx);
        let v = 0.66 - dx * 0.02 + Math.cos(a * 2 - 2.4) * 0.16 + Math.sin(r * 4.6) * 0.07;
        if (r > 7.4) v += 0.14;
        if (r < 3.8) v -= 0.18;
        return pick(STEEL, v, x, y);
      });
    });
    part(() => {
      ell(33, 29, 2.8, 2.8, STEEL);
      ell(33, 29, 1, 1, STEEL[5]);
    });
  });
  function scene(f) {
    const cut = f < 26 ? ease(f, 2, 26) : 1;
    const split = f < 28 ? 0 : f < 42 ? ease(f, 28, 34) : 1 - ease(f, 42, 47);
    const gap = 5 * split, open = gap > 0.5;
    const ox = Math.round(gap * Z), oy = Math.round(split * 2 * Z);
    put(halves[open ? 2 : 0], -ox, oy);
    put(halves[open ? 3 : 1], ox, oy);
    const depth = 17.6 * cut;
    if (!open) {
      for (let y = 40; y < 40 + depth; y += 0.4) {
        const x = 33.6 + (Math.floor(y / 2) % 2) * 0.6 + (vn(y, 7) - 0.5) * 0.5;
        line(x, y, x, y + 0.3, INK, 2);
        dot(x + 0.9, y, PALE[7], 1);
      }
    }
    const sawing = f < 26;
    const vib = sawing ? (f % 2 ? 1 : -1) : 0;
    const by = f < 26 ? 31 + Math.round(6 * cut) : f < 44 ? 31 + Math.round(6 - 9 * ease(f, 26, 30)) : 31 - Math.round(3 * (1 - ease(f, 44, 47)));
    const bx = 33 + vib * 0.5;
    put(saw, Math.round((bx - 33) * Z), Math.round((by - 31) * Z));
    for (let k = 0; k < 11; k++) {
      const a = 0.2 + k * 0.27 + (sawing && f % 2 ? 0.13 : 0);
      const c = Math.cos(a), s = Math.sin(a);
      line(bx + c * 7.6, by - 1 + s * 7.6, bx + c * 8.9, by - 1 + s * 8.9, STEEL[k % 2 ? 9 : 17], 2);
    }
    if (sawing) {
      for (let k = 0; k < 9; k++) {
        const t = (f + k * 3) % 8, s = k % 2 ? 1 : -1;
        dot(33 + s * (3 + t * 1.6), 39 - t * 0.9 + t * t * 0.12 + (k % 3), k % 3 ? PALE[20] : GOLD[16], t < 4 ? 3 : 2);
      }
      for (const s of [-1, 1]) {
        line(bx + s * 12, by + 1 + vib, bx + s * 12, by + 4 + vib, BLUE[18], 2);
        line(bx + s * 14.6, by + 2 - vib, bx + s * 14.6, by + 4 - vib, BLUE[21], 1);
      }
    }
    if (f >= 30 && f < 40) spark(34, 36, f % 4 < 2 ? 4 : 2.4, GOLD[18]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return plaster_saw_hi;
},
function(){
const haptic_glove_hi = (() => {
  const S = 76;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const leather = ramp("0c0814 17111f 2b2438 3a3350 504868 6e6690 9890b8");
  function skinGlove(x0, y0, x1, y1, r0, r1) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.86 + (vn(x * 0.6, y * 0.6) - 0.5) * 0.14;
      if ((Math.abs(t - 0.36) < 0.025 || Math.abs(t - 0.66) < 0.025) && nz > 0.4) v -= 0.22;
      if (Math.abs(Math.abs(s) - 0.62) < 0.08 && (x + y) % 4 < 2) v += 0.2;
      return pick(leather, v, x, y);
    });
  }
  const wrist = layer(() => {
    part(() => {
      cap(34, 52, 34, 59, 9, 9, (nx, ny, nz, t, s, lx, ly, x, y) => pick(leather, lt(nx, ny, nz) * 0.7 + (((lx * 1.3) | 0) % 2 ? 0.1 : -0.04), x, y));
    });
  });
  const palm = layer(() => {
    part(() => {
      poly([[20, 36], [27, 32], [42, 32], [48, 36], [46, 50], [42, 55], [26, 55], [21, 49]], (lx, ly, x, y, ed, nx, ny) => {
        let v = bev(ed, nx, ny, 5) * 0.82 - 0.04 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.16;
        if (ed > 1.1 && ed < 1.6 && (x + y) % 4 < 2) v += 0.22;
        if ((x % 3 === 0) && (y % 3 === 0) && lx > 27 && lx < 42 && ly > 37 && ly < 47) v -= 0.14;
        return pick(leather, v, x, y);
      });
    });
    curve([[26, 36.5], [34, 35.4], [43, 36.8]], leather[7], 2);
  });
  const cuff = layer(() => {
    part(() => {
      rbox(24, 54, 21, 7, 2, (lx, ly, x, y, ed, nx, ny) => pick(STEEL, bev(ed, nx, ny, 2) * 0.72 - (ly > 59 ? 0.1 : 0) + (vn(x * 0.2, y * 1.6) - 0.5) * 0.1, x, y));
      rbox(27, 47.6, 14, 5.4, 1.2, DARK, 1.4);
    });
    for (const x of [25.8, 43.2]) ell(x, 57.5, 0.9, 0.9, STEEL[21]);
  });
  function scene(f) {
    const grip = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const fingers = [[24, 37, 17, 17], [30, 34, 27, 10], [37, 34, 38, 9], [43, 36, 48, 13]];
    const tips = fingers.map(([bx, by, tx, ty]) => [bx + (tx - bx) * (1 - 0.3 * grip), by + (ty - by) * (1 - 0.42 * grip)]);
    put(wrist);
    const thx = 11 + 7 * grip, thy = 38 - 3 * grip;
    part(() => { skinGlove(27, 47, thx, thy, 6, 4.4); });
    fingers.forEach(([bx, by], k) => {
      part(() => { skinGlove(bx, by + 4, tips[k][0], tips[k][1], 3.9, 3.6); });
    });
    put(palm);
    const pulse = Math.floor(f / 2) % 6;
    fingers.forEach(([bx, by], k) => {
      const [tx, ty] = tips[k];
      const pts = [[tx, ty + 3], [(tx + bx) / 2 + 1, (ty + by) / 2 + 2], [bx, by + 3], [30 + k * 3, 48]];
      curve(pts, BLUE[10], 2);
      curve(pts, BLUE[18], 1);
      rbox((tx + bx) / 2, (ty + by) / 2 + 3.6, 2.4, 2.4, 0.5, STEEL, 0.8);
      const s = Math.min(2, pulse % 3), a = pts[s], b = pts[s + 1], u = (f % 4) / 4;
      dot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, BLUE[22], 2);
    });
    curve([[thx + 2, thy + 1], [20, 45], [28, 50]], BLUE[10], 2);
    curve([[thx + 2, thy + 1], [20, 45], [28, 50]], BLUE[18], 1);
    put(cuff);
    for (let k = 0; k < 4; k++) {
      const on = Math.floor(f / 3) % 4 === k;
      rbox(28.6 + k * 3, 49.2, 2, 2.2, 0.4, BLUE[on ? 22 : 9]);
    }
    line(29, 58, 39, 58, BLUE[f % 12 < 6 ? 18 : 13], 2);
    const all = [[thx, thy], ...tips];
    const lit = f < 40 ? Math.floor(f / 4) % 5 : -1;
    all.forEach(([x, y], k) => {
      const on = k === lit || (f >= 22 && f < 38 && f % 4 < 2);
      part(() => {
        ell(x, y, 3.1, 3.1, STEEL);
        ell(x, y, 2, 2, (nx, ny, nz, lx, ly, px, py, d) => on ? pick(BLUE, 1.06 - d * 0.36, px, py) : pick(BLUE, 0.4 - ny * 0.2 - nx * 0.1, px, py));
      });
      dot(x - 0.6, y - 0.7, on ? WHITE : BLUE[19], 2);
      if (on) {
        const r = 5.6 + (f % 4);
        const base = k === 0 ? Math.PI : -Math.PI / 2 + (k - 2.5) * 0.3;
        for (let a = base - 0.7; a <= base + 0.7; a += 0.07) {
          dot(x + Math.cos(a) * r, y + Math.sin(a) * r, BLUE[f % 4 < 2 ? 18 : 22], 2);
          if (Math.abs(a - base) < 0.4) dot(x + Math.cos(a) * (r - 1.8), y + Math.sin(a) * (r - 1.8), BLUE[15], 1);
        }
      }
    });
    if (f >= 22 && f < 38) {
      const o = f % 4 < 2 ? 0 : 1;
      for (const s of [-1, 1]) {
        curve([[34 + s * (20 + o), 40], [34 + s * (23 + o), 44], [34 + s * (20 + o), 48], [34 + s * (23 + o), 52]], BLUE[15], 2);
        for (let y = 40; y <= 52; y += 4) dot(34 + s * (20 + o), y, BLUE[22], 2);
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return haptic_glove_hi;
},
function(){
const western_town_hi = (() => {
  const S = 68;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const dusk = ramp("3c2058 6e0f1e a3162a d02432 ec3d3c f07a24 ffa53c ffcb3d");
  const sand = ramp("8a5430 b07844 d09a58 e8bc74 f8d492 ffe8bc");
  const backdrop = layer(() => {
    part(() => {
      rbox(5, 9, 58, 52, 3, (lx, ly, x, y) => {
        const c = vn(lx * 0.09 + 3, ly * 0.42);
        let v = (ly - 9) / 32 + (c > 0.62 ? 0.12 : 0);
        return pick(dusk, v, x, y, 0.13);
      });
    });
    ell(34, 35, 9.4, 9.4, (nx, ny, nz, lx, ly, x, y, d) => ly > 33.4 && (y % 5 === 0) ? dusk[21] : pick(GOLD, 1.02 - d * 0.14 - (ny + 1) * 0.1, x, y));
    part(() => {
      poly([[18, 41], [22, 35], [27, 35], [30, 41], [38, 41], [41, 37], [45, 37], [49, 41]], (lx, ly, x, y) => pick(RED, 0.24 + (vn(lx * 1.6, ly * 0.4) - 0.5) * 0.24 - (ly % 2 < 0.5 ? 0.08 : 0), x, y));
    });
    area(5, 41, 63, 61, (lx, ly, x, y) => {
      const d = Math.abs(lx - 34) - (ly - 41) * 1.1;
      let v = (d < 3 ? 0.76 : 0.52) + (ly - 41) * 0.006 + (vn(x * 0.09, y * 0.3) - 0.5) * 0.3;
      const s = h2(x, y);
      if (s > 0.95) v += 0.22; else if (s < 0.05) v -= 0.3;
      if (ly < 42) v -= 0.3;
      return pick(sand, v, x, y);
    });
    curve([[31, 44], [27, 51], [22, 60]], sand[7], 2);
    curve([[37, 44], [41, 51], [46, 60]], sand[7], 2);
  });
  function house(x, w, top, r, base, stepL) {
    return layer(() => {
      const planks = (lx, ly, px, py) => {
        const row = (ly - top + 40) / 3.4, k = Math.floor(row), t = row - k;
        let v = base + (h2(k, x) - 0.5) * 0.16 + (vn(lx * 0.4 + k * 7, ly * 2.4) - 0.5) * 0.22;
        if (t > 0.76) v -= 0.3; else if (t < 0.2) v += 0.14;
        return pick(r, v - (lx - x) / w * 0.1, px, py);
      };
      part(() => {
        rbox(x, top, w, 50 - top, 0.3, planks);
        rbox(x + (stepL ? 0 : 4), top - 5, w - 4, 6, 0.3, planks);
        rbox(x + (stepL ? 0 : 4) - 0.5, top - 5.6, w - 3, 1.6, 0.4, r[19]);
        rbox(x - 0.5, top - 0.2, w + 1, 1.8, 0.4, r[18]);
      });
      rbox(x + 3, top - 3.4, w - 10 + (stepL ? 0 : 2), 2.4, 0.4, (lx, ly, px, py) => pick(WOOD, 0.24 + (h2(px >> 1, py) - 0.5) * 0.1, px, py));
      for (let k = x + 4; k < x + w - 8; k += 2) line(k, top - 2.6, k + 1, top - 2.2, GOLD[13], 1);
      part(() => {
        rbox(x - 1, top + 12, w + 2, 3, 0.3, (lx, ly, px, py) => pick(WOOD, (lx % 3 < 0.7 ? 0.14 : 0.42) + (ly < top + 13 ? 0.2 : 0), px, py));
      });
      for (const k of [x + 1, x + w - 2]) rbox(k - 0.6, top + 15, 1.5, 50 - top - 15, 0.3, WOOD, 0.6);
      rbox(x + 5, 40, w - 10, 10, 0.3, (lx, ly, px, py) => pick(DARK, 0.12 + (ly - 40) * 0.015, px, py));
      for (const wx of [x + 2, x + w - 6.6]) rbox(wx - 0.4, top + 3.6, 5.4, 6.8, 0.4, WOOD, 0.8);
    });
  }
  const houseL = house(7, 17, 24, WOOD, 0.62, true), houseR = house(45, 17, 21, SKIN, 0.52, false);
  const porch = layer(() => {
    part(() => {
      for (const x of [6, 43]) rbox(x, 50, 20, 2.4, 0.4, (lx, ly, px, py) => pick(WOOD, (ly < 51 ? 0.6 : 0.3) - (lx % 4 < 0.5 ? 0.2 : 0), px, py));
    });
  });
  function scene(f) {
    put(backdrop);
    put(houseL);
    put(houseR);
    for (const [x, w, top] of [[7, 17, 24], [45, 17, 21]]) {
      const glow = f % 24 < 12 ? 0.68 : 0.82;
      for (const wx of [x + 2, x + w - 6.6]) {
        rbox(wx, top + 4, 4.6, 6, 0.3, (lx, ly, px, py) => pick(GOLD, glow - (ly - top - 4) * 0.04 + (lx - wx + ly - top - 4 < 2.6 ? 0.2 : 0), px, py));
        line(wx + 2.3, top + 4, wx + 2.3, top + 10, WOOD[5], 1);
        line(wx, top + 7, wx + 4.6, top + 7, WOOD[5], 1);
      }
      const sw = f % 24 < 12 ? Math.abs(Math.sin(f * Math.PI / 6)) * 2 : 0;
      const half = (w - 10) / 2;
      for (const [dx0, base] of [[x + 5, 0.6], [x + 5 + half + sw + 0.3, 0.42]]) {
        part(() => {
          rbox(dx0, 42.6, half - sw - 0.3, 5.8, 0.8, (lx, ly, px, py) => pick(WOOD, base + (ly % 1.4 < 0.5 ? -0.22 : 0.08), px, py));
        });
      }
    }
    put(porch);
    const t = f / N;
    const tx = 17 + 34 * t, hop = Math.abs(Math.sin(t * Math.PI * 3)) * 5;
    const ty = 53 - hop;
    ell(tx, 59.2, 5 - hop * 0.4, 1, sand[5]);
    const a = f * TAU / 12;
    part(() => {
      ell(tx, ty, 6.2, 6.2, (nx, ny, nz, lx, ly, x, y, d) => {
        const c = Math.cos(a), s = Math.sin(a), u = nx * c + ny * s, v = ny * c - nx * s;
        const tw = Math.abs(vn(u * 4 + 9, v * 4 + 9) - 0.5);
        if (d > 0.72 && tw > 0.13) return 0;
        return pick(WOOD, 0.44 - (nx + ny) * 0.16 + (tw < 0.05 ? 0.24 : tw > 0.2 ? -0.18 : 0), x, y);
      });
      for (let k = 0; k < 7; k++) {
        const u = a + k * TAU / 7;
        curve([[tx + Math.cos(u) * 5.6, ty + Math.sin(u) * 5.6], [tx + Math.cos(u + 1.5) * 3.4, ty + Math.sin(u + 1.5) * 3.4], [tx + Math.cos(u + 3) * 5.2, ty + Math.sin(u + 3) * 5.2]], WOOD[k % 2 ? 17 : 7], 1);
      }
    });
    for (let k = 0; k < 14; k++) {
      const x = 7 + (k * 13 + f * 54 / N * (1 + (k % 2))) % 54;
      const y = 47 + (k * 5) % 12 + Math.sin(f * TAU / 16 + k);
      dot(x, y, sand[21], k % 3 ? 2 : 1); dot(x + 1, y + 0.2, PALE[21], 1);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return western_town_hi;
},
function(){
const honey_floor_hi = (() => {
  const S = 68;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const honey = ramp("6e3406 a85a0a d8860e f4a81c ffc83a ffe468 fff6b0 ffffff");
  const comb = ramp("5a2e0a 8a4c12 b8741c e0a030 f4c458 fce08c fff2bc");
  const slab = layer(() => {
    part(() => {
      poly([[6, 33], [19, 49], [49, 49], [62, 33], [62, 41], [49, 57], [19, 57], [6, 41]], (lx, ly, x, y) => {
        let v = lx < 19 ? 0.4 : lx < 49 ? 0.29 : 0.17;
        v += (vn(x * 0.12, y * 0.5) - 0.5) * 0.14 - (Math.sin(ly * 2.1 + vn(lx * 0.3, 1) * 3) > 0.7 ? 0.08 : 0);
        return pick(comb, v, x, y);
      });
      line(19, 49.5, 19, 56.6, comb[2], 2); line(49, 49.5, 49, 56.6, comb[2], 2);
      curve([[6.6, 34], [19, 49.4], [49, 49.4], [61.4, 34]], comb[18], 2);
    });
    part(() => {
      poly([[6, 33], [19, 19], [49, 19], [62, 33], [49, 49], [19, 49]], (lx, ly, x, y) => {
        // 六角の巣房
        const hx = lx / 6.4, hy = ly / 3.7;
        const ci = Math.round(hx / 1.5);
        let best = 9, second = 9, bu = 0, bvv = 0;
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
          const k = ci + i, px = k * 1.5, py = Math.round((hy - (k & 1)) / 2 + j) * 2 + (k & 1);
          const du = (hx - px) * 1, dv = (hy - py) * 0.866;
          const d = du * du + dv * dv;
          if (d < best) { second = best; best = d; bu = du; bvv = dv; } else if (d < second) second = d;
        }
        const wall = Math.sqrt(second) - Math.sqrt(best);
        let v;
        if (wall < 0.16) v = 0.34;
        else if (wall < 0.34) v = 0.86 - (bu + bvv < 0 ? 0.3 : 0);
        else v = 0.64 + (bu + bvv) * 0.22;
        return pick(comb, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
      });
    });
  });
  const pools = [];
  function poolLayer(ph) {
    const wob = k => Math.sin(ph + k) * 1.2;
    const pool = [[13, 32], [18, 25 + wob(0)], [23, 23.4], [28, 24], [35, 21 + wob(1)], [41, 23.6], [47, 23], [52, 29 + wob(2)], [58, 33], [50, 38], [52, 46], [43, 49], [38, 46.4], [33, 45 + wob(3)], [23, 48], [19, 41], [11, 37]];
    return layer(() => {
      part(() => {
        poly(pool, (lx, ly, x, y, ed, nx, ny) => {
          const l = (lx - 34) * 0.5 + (ly - 34) * 1.2;
          let v = 0.52 - l * 0.006 + (bev(ed, nx, ny, 2.6) - 0.68) * 0.7;
          v += Math.sin(lx * 0.4 + ly * 0.75 + Math.sin(ly * 0.3 + ph) * 2) * 0.06;
          if (ed > 2.6 && vn(lx * 0.45, ly * 0.45) < 0.26) v -= 0.09;
          return pick(honey, v, x, y);
        });
      });
    });
  }
  function scene(f) {
    put(slab);
    const step = Math.floor(f / 4);
    put(pools[step] || (pools[step] = poolLayer(step * 4 * TAU / N)));
    curve([[17, 31], [19.4, 28.4], [22, 27], [30, 26]], honey[20], 2);
    curve([[37, 24.4], [45, 25.2], [49, 29]], honey[20], 2);
    curve([[40, 45], [47, 43], [48, 39]], honey[5], 2);
    curve([[18, 37], [20, 40], [23, 43]], honey[16], 2);
    for (const [x, y] of [[21, 29], [22.6, 28.6], [44, 27]]) dot(x, y, WHITE, 2);
    [[25, 34, 0, 5], [43, 32, 16, 4], [35, 40, 32, 4.5], [50, 34, 8, 2.5]].forEach(([x, y, o, R]) => {
      const t = (f + o) % N;
      if (t < 36) {
        const r = 1.5 + R * ease(t, 0, 34);
        ell(x + 0.4, y + r * 0.1, r * 1.12, r * 0.55, honey[6]);
        part(() => {
          ell(x, y - r * 0.35, r, r * 0.75, (nx, ny, nz, lx, ly, px, py, d) => {
            let v = 0.44 - nx * 0.05 + ny * 0.14 + d * 0.06;
            if (d > 0.72 && ny > 0.2) v = 0.78;
            if (d > 0.8 && ny < -0.3) v = 0.66;
            return pick(honey, v, px, py);
          });
        });
        dot(x - r * 0.45, y - r * 0.75, WHITE, r > 3 ? 3 : 2);
        dot(x - r * 0.15, y - r * 0.95, honey[21], 1);
      } else if (t < 42) {
        const d = 2 + (t - 36);
        for (let a = 0; a < 8; a++) dot(x + Math.cos(a * 0.79) * d * 1.3, y - 2 + Math.sin(a * 0.79) * d * 0.7, honey[19], t < 39 ? 3 : 2);
      }
    });
    [[28, 47, 0], [44, 48, 20], [14, 39, 34]].forEach(([x, y, o]) => {
      const t = (f + o) % N;
      const len = 3 + 9 * ease(t, 0, 30);
      const fall = t > 30 ? (t - 30) * 1.1 : 0;
      const gold = (nx, ny, nz, lx, ly, px, py) => pick(honey, lt(nx, ny, nz) * 0.6 + 0.16, px, py);
      part(() => {
        if (t <= 30) {
          cap(x, y - 1, x, y + len * 0.6, 2.4, 0.8, gold);
          cap(x, y + len * 0.6, x, y + len, 0.8, 1, gold);
          ell(x, y + len, 2.3, 2.8, gold);
        } else {
          cap(x, y - 1, x, y + Math.max(2, 9 - fall), 2, 0.6, gold);
          ell(x, Math.min(61, y + 12 + fall * 0.7), 2, 2.4, gold);
        }
      });
      dot(x - 1, y + (t <= 30 ? len - 1 : 1), honey[21], 2);
    });
    if (f % 24 < 10) spark(31, 29, f % 4 < 2 ? 3.4 : 2.2, honey[19]);
    else spark(52, 22, f % 6 < 3 ? 2.4 : 1.2, honey[19]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return honey_floor_hi;
}
]);
