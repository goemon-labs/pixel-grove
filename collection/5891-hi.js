window.pixelBatch("5891-hi",[
function(){
const gogatsu_kabuto_hi = (() => {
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

  const lacquer = ramp("06040c 0e0a16 1c1626 342c46 5a5276 a9a4c4");
  const stand = layer(() => {
    part(() => {
      rbox(13, 57, 6.4, 6, 1, lacquer, 1.6); rbox(50, 57, 6.4, 6, 1, lacquer, 1.6);
      rbox(19, 57.4, 31, 2.6, 0.4, lacquer[5]);
      rbox(10, 53.6, 49, 4.8, 0.8, (lx, ly, x, y, ed, nx, ny) => {
        let v = bev(ed, nx, ny, 1.4) * 0.5 - 0.06 + Math.exp(-(lx - 19) * (lx - 19) / 40) * 0.34;
        return pick(lacquer, ly < 54.6 ? v + 0.34 : v, x, y);
      });
    });
    line(14, 55.2, 30, 55.2, lacquer[20], 1);
    for (const x of [20, 34, 48]) { ell(x + 0.5, 56.4, 1.6, 1.2, GOLD); }
    curve([[24, 56.4], [27, 55.6], [30, 56.6]], GOLD[9], 1);
    curve([[39, 56.6], [42, 55.6], [45, 56.4]], GOLD[9], 1);
  });
  function iris(f, x, s, o) {
    const sw = Math.sin(f * TAU / 24 + o);
    const leafM = base => (lx, ly, px, py, ed) => pick(GREEN, base + (ed < 0.45 ? 0.2 : 0) - (ly - 44) * 0.008 + Math.sin(lx * 5 + ly * 0.5) * 0.06, px, py);
    part(() => {
      cap(x, 54, x + sw, 33, 1.2, 1, GREEN);
      poly([[x - s * 4, 54], [x - s * 6 + sw, 34], [x - s * 3.4 + sw * 0.6, 42], [x - s * 1, 54]], leafM(0.68));
      poly([[x + s * 1, 54], [x + s * 3 + sw * 0.5, 45], [x + s * 5 + sw, 39], [x + s * 3, 54]], leafM(0.42));
    });
    const petal = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, px, py) => pick(PURPLE, lt(nx, ny, nz) * 0.76 + 0.14 + (Math.sin(Math.atan2(ny + 1.1, nx) * 16) > 0.5 ? 0.14 : 0), px, py));
    part(() => { petal(x + sw, 29, 2.6, 5.2); });
    part(() => { petal(x + sw - 3, 34, 3.1, 3.6); });
    part(() => { petal(x + sw + 3, 34, 3.1, 3.6); });
    part(() => {
      ell(x + sw, 34.4, 1.2, 2, GOLD);
      ell(x + sw - 3, 33.2, 0.8, 0.9, GOLD[18]); ell(x + sw + 3, 33.2, 0.8, 0.9, GOLD[18]);
    });
  }
  const armor = layer(() => {
    for (let k = 2; k >= 0; k--) {
      const y = 38 + k * 5, w = 13 + k * 3;
      part(() => {
        poly([[34 - w, y + 2], [34 - w + 4, y - 2], [34 + w - 4, y - 2], [34 + w, y + 2], [34 + w - 1, y + 5.4], [34 - w + 1, y + 5.4]], (lx, ly, x, py) => {
          const u = (lx - 34) / w;
          if (ly >= y + 3.4) return pick(GOLD, 0.7 - u * 0.24 - (ly > y + 4.4 ? 0.2 : 0) + ((x % 5 === 0) ? -0.2 : 0), x, py);
          const lace = (lx + 40) % 3.6;
          if (lace < 1.2 && ly > y - 1) return pick(RED, 0.66 - u * 0.2 + ((py % 3 === 0) ? -0.2 : 0.06), x, py);
          return pick(lacquer, 0.5 - u * 0.24 + (ly < y - 0.8 ? 0.3 : 0), x, py);
        });
      });
    }
  });
  const helm = layer(() => {
    part(() => {
      ell(34, 37, 13.4, 13.4, (nx, ny, nz, lx, ly, x, y) => {
        if (ly > 39) return 0;
        const a = Math.asin(cl((lx - 34) / Math.max(1, Math.sqrt(Math.max(1, 180 - (ly - 37) * (ly - 37)))), -1, 1)) * 4.2;
        const rib = Math.abs(a - Math.round(a));
        let v = lt(nx, ny, nz) * 0.74 - 0.05;
        if (rib < 0.11) v += 0.3; else if (rib < 0.22) v -= 0.1;
        const g = (nx + 0.5) * (nx + 0.5) + (ny + 0.55) * (ny + 0.55);
        if (g < 0.07) v += 0.34 * (1 - g / 0.07);
        return pick(lacquer, v, x, y);
      });
      rbox(21, 37.8, 27, 3.4, 1, GOLD, 1.2);
      for (let x = 23; x < 47; x += 3.6) ell(x, 39.5, 0.7, 0.7, GOLD[6]);
    });
    part(() => {
      poly([[26, 41], [42, 41], [39, 47], [34, 45], [29, 47]], RED, 1.6);
      line(28, 42.2, 40, 42.2, GOLD[15], 1);
    });
  });
  const hornPts = s => [[34 + s * 4, 31], [34 + s * 12, 27], [34 + s * 18, 19], [34 + s * 20, 12], [34 + s * 19, 6]];
  const hornR = [2.7, 3.3, 3.3, 2.3, 0.7];
  const horns = layer(() => {
    for (const s of [-1, 1]) {
      const p = hornPts(s);
      part(() => {
        for (let i = 0; i < 4; i++) {
          cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], hornR[i], hornR[i + 1], (nx, ny, nz, t, q, lx, ly, x, y) => pick(GOLD, lt(nx, ny, nz * 0.8) * 0.94 + (Math.abs(q) > 0.66 ? -0.14 : 0) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.08, x, y));
        }
        for (let i = 0; i < 3; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], GOLD[11], 1);
      });
    }
    part(() => {
      ell(34, 29, 6.3, 6.3, (nx, ny, nz, lx, ly, x, y, d) => pick(GOLD, lt(nx, ny, nz) + (d > 0.55 && d < 0.7 ? -0.3 : 0) + (Math.sin(Math.atan2(ny, nx) * 12) > 0.4 && d > 0.7 ? -0.18 : 0), x, y));
      ell(34, 29, 3.1, 3.1, RED);
    });
  });
  function scene(f) {
    put(stand);
    iris(f, 9, 1, 0);
    iris(f, 59, -1, 2);
    put(armor);
    put(helm);
    put(horns);
    for (const s of [-1, 1]) {
      const t = ((f + (s > 0 ? 8 : 0)) % 24) / 16;
      if (t < 1) {
        const p = hornPts(s), i = Math.min(3, Math.floor(t * 4)), u = t * 4 - i;
        const x = p[i][0] + (p[i + 1][0] - p[i][0]) * u, y = p[i][1] + (p[i + 1][1] - p[i][1]) * u;
        for (let k = -2; k <= 2; k++) dot(x + k * 0.7 * s, y - k * 0.5, k ? GOLD[22] : WHITE, 2);
        spark(x, y, 2.6, GOLD[20]);
      }
    }
    for (const s of [-1, 1]) {
      const sw = Math.sin(f * TAU / 16 + s);
      part(() => {
        const pts = [[34 + s * 12, 41], [34 + s * 10, 47], [34 + s * 6, 49.6], [34 + s * 2, 49]];
        for (let i = 0; i < 3; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.1, 1.1, (nx, ny, nz, t, q, lx, ly, x, y) => pick(RED, lt(nx, ny, nz) + (Math.sin((lx + ly) * 3.4) > 0.3 ? 0.14 : -0.1), x, y));
      });
      part(() => {
        cap(34 + s * 6, 49.6, 34 + s * 7 + sw, 54, 1, 2.2, (nx, ny, nz, t, q, lx, ly, x, y) => pick(RED, lt(nx, ny, nz) * 0.9 + (t > 0.35 && (q * 8 + 20) % 2 < 1 ? 0.18 : -0.04), x, y));
        ell(34 + s * 6.3, 50.6, 1.2, 0.9, GOLD);
      });
    }
    part(() => { ell(34, 49, 2.7, 2.2, RED); });
    dot(33.2, 48.4, RED[22], 2);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return gogatsu_kabuto_hi;
},
function(){
const timbales_hi = (() => {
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

  const skinHead = ramp("a99bb0 c8bcc4 e4dccf efe7dd fffaf2 ffffff");
  const rack = layer(() => {
    part(() => {
      cap(34, 40, 34, 58, 1.9, 1.9, STEEL);
      cap(34, 54, 20, 62, 1.6, 1.6, STEEL);
      cap(34, 54, 48, 62, 1.6, 1.6, STEEL);
      cap(34, 40, 34, 24, 1.3, 1.3, STEEL);
      rbox(31, 39, 6, 3.4, 1, STEEL, 1.2);
      rbox(31.6, 52.8, 4.8, 3, 1, STEEL, 1.2);
    });
    for (const x of [20, 48]) part(() => { ell(x, 62, 2.2, 1.4, DARK); });
  });
  function drumLayer(cx, rx) {
    const cy = 36;
    return layer(() => {
      const shellM = (lx, ly, x, y) => {
        const u = (lx - cx) / rx;
        let v = 0.5 - u * 0.16 - u * u * 0.14 + Math.exp(-(u + 0.56) * (u + 0.56) * 38) * 0.45 + Math.exp(-(u - 0.3) * (u - 0.3) * 90) * 0.2 + Math.exp(-(u - 0.93) * (u - 0.93) * 200) * 0.3;
        v += (vn(x * 0.12, y * 2.1) - 0.5) * 0.08;
        if (ly > cy + 11.4) v += 0.06;
        return pick(STEEL, v, x, y);
      };
      part(() => {
        rbox(cx - rx, cy, rx * 2, 12, 0.3, shellM);
        ell(cx, cy + 12, rx, 4, (nx, ny, nz, lx, ly, x, y) => ly > cy + 12 ? shellM(lx, ly, x, y) : 0);
      });
      curve([[cx - rx, cy + 7], [cx - rx * 0.5, cy + 9.4], [cx, cy + 10.2], [cx + rx * 0.5, cy + 9.4], [cx + rx, cy + 7]], STEEL[20], 2);
      for (const dx of [-rx + 3, 0, rx - 3]) {
        const b = Math.sqrt(Math.max(0, 1 - (dx / rx) * (dx / rx))) * 4;
        part(() => {
          cap(cx + dx, cy + 3, cx + dx, cy + 9 + b, 0.7, 0.7, STEEL);
          rbox(cx + dx - 1.3, cy + 7 + b * 0.8, 2.6, 4, 0.8, STEEL, 1);
        });
      }
      part(() => {
        ell(cx, cy, rx + 1, 5.6, (nx, ny, nz, lx, ly, x, y) => pick(STEEL, 0.72 - nx * 0.2 - ny * 0.14, x, y));
        ell(cx, cy, rx - 1.4, 3.9, (nx, ny, nz, lx, ly, x, y, d) => pick(skinHead, 0.66 + (nx + ny * 1.4) * 0.22 - (d > 0.8 && ny < 0 ? 0.24 : 0) + (vn(x * 0.35, y * 0.55) - 0.5) * 0.16, x, y));
      });
      for (let k = 0; k < 6; k++) {
        const a = 0.5 + k * TAU / 6;
        ell(cx + Math.cos(a) * rx, cy + Math.sin(a) * 4.8, 0.8, 0.7, STEEL[22]);
      }
    });
  }
  const drumL = drumLayer(19, 13), drumR = drumLayer(50, 12);
  const bell = layer(() => {
    part(() => {
      poly([[29, 14], [39, 14], [43, 27], [25, 27]], (lx, ly, x, y, ed, nx, ny) => {
        const u = (lx - 34) / (5 + (ly - 14) * 0.31);
        let v = 0.52 - u * 0.24 + Math.exp(-(u + 0.5) * (u + 0.5) * 30) * 0.3 + (vn(x * 0.7, y * 0.7) - 0.5) * 0.14 + (bev(ed, nx, ny, 1.2) - 0.68) * 0.4;
        return pick(GOLD, v, x, y);
      });
      rbox(25, 25.4, 18, 2, 0.6, GOLD[20]);
    });
    part(() => { rbox(31.8, 10.8, 5.2, 3.6, 0.8, STEEL, 1); });
  });
  function scene(f) {
    const beat = f % 12;
    const hitL = beat < 3, hitR = beat >= 6 && beat < 9, hitBell = f % 24 >= 15 && f % 24 < 18;
    put(rack);
    put(drumL, 0, hitL ? 2 : 0);
    put(drumR, 0, hitR ? 2 : 0);
    for (const [cx, rx, hit] of [[19, 13, hitL], [50, 12, hitR]]) {
      if (!hit) continue;
      const k = 0.3 + (beat % 6) * 0.2;
      for (let a = 0; a < TAU; a += 0.09) dot(cx + Math.cos(a) * (rx - 1.6) * k, 37 + Math.sin(a) * 3.8 * k, skinHead[5], 1);
    }
    const bs = hitBell ? (f % 2 ? 1 : -1) : 0;
    put(bell, Math.round(bs * Z), 0);
    const stick = (bx, by, hx, hy, up, hit) => {
      const x = hx, y = hy - up;
      part(() => { cap(bx, by - up * 0.3, x, y, 1.6, 1, (nx, ny, nz, t, s, lx, ly, px, py) => pick(WOOD, lt(nx, ny, nz) * 0.7 + 0.36 + (vn(s * 3, t * 12) - 0.5) * 0.2, px, py)); });
      part(() => { ell(x, y, 1.7, 1.7, (nx, ny, nz, lx, ly, px, py) => pick(WOOD, lt(nx, ny, nz) * 0.5 + 0.55, px, py)); });
      if (hit) {
        spark(hx, hy + 1, beat % 6 === 0 ? 2.6 : 3.8, GOLD[18]);
        for (const [ox, oy] of [[-6, -3], [6, -3], [-4, -6], [4, -6]]) line(hx + ox, hy + oy, hx + ox * 1.35, hy + oy * 1.35, GOLD[15], 2);
      }
    };
    const lift = t => t < 3 ? 0 : 12 * Math.sin((t - 3) / 9 * Math.PI);
    stick(6, 14, 18, 35, lift(beat), hitL);
    stick(63, 14, 50, 35, lift((beat + 6) % 12), hitR);
    if (hitBell) { spark(44, 18, 3.6, GOLD[18]); spark(23, 20, 2.6, GOLD[18]); }
    const ny = 10 - (f % 24) * 0.3;
    if (f % 24 < 16) {
      ell(55, ny + 3, 2, 1.5, BLUE[18]); line(56.6, ny + 3, 56.6, ny - 3, BLUE[18], 2); curve([[56.6, ny - 3], [59, ny - 1.6], [58.6, ny + 0.4]], BLUE[18], 2);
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
return timbales_hi;
},
function(){
const colugo_hi = (() => {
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

  const fur = ramp("2a1610 4a2a1e 6e422a 94603a b8825a d8ac82 f0d4b0");
  const moss = ramp("3a3448 5d6580 7d7890 a99bb0 d5cbd2 efe7dd");
  const tree = layer(() => {
    part(() => {
      rbox(4, 5, 10.4, 57, 1.5, (lx, ly, x, y) => {
        const u = (lx - 9) / 5.2;
        const ridge = vn(lx * 1.15, ly * 0.16);
        let v = 0.5 - u * 0.24 - u * u * 0.14 + (ridge - 0.5) * 0.55 + (h2(x, y) - 0.5) * 0.06;
        if (Math.abs(ridge - 0.5) < 0.045) v -= 0.24;
        if (vn(lx * 0.4 + 7, ly * 0.22) > 0.73) return pick(GREEN, v + 0.08, x, y);
        return pick(WOOD, v, x, y);
      });
      cap(12, 58, 19, 61, 2.6, 1.5, WOOD);
    });
    const leaf = (x, y, a, len) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      poly([[x, y], [x + c * len * 0.5 - s * 2, y + s * len * 0.5 + c * 2], [x + c * len, y + s * len], [x + c * len * 0.5 + s * 2, y + s * len * 0.5 - c * 2]], (lx, ly, px, py) => {
        const side = (lx - x) * -s + (ly - y) * c;
        return pick(GREEN, (side < 0 ? 0.76 : 0.52) + Math.sin((lx - x) * c * 3 + (ly - y) * s * 3) * 0.07, px, py);
      });
      line(x, y, x + c * len * 0.85, y + s * len * 0.85, GREEN[20], 1);
    });
    leaf(12, 9, 0.5, 11); leaf(12, 8, -0.15, 11); leaf(10, 8, 1.2, 8); leaf(9, 6, -0.5, 7); leaf(8, 7, 3.4, 8); leaf(8, 6, 4.2, 7); leaf(9, 8, 2.6, 8);
  });
  function headLayer(blink) {
    const cx = 34, hy = 30;
    const coat = (nx, ny, nz, lx, ly, x, y) => {
      const m = vn(lx * 0.55, ly * 0.55);
      const v = lt(nx, ny, nz) * 0.82 + 0.08 + (vn(x * 0.85, y * 0.4) - 0.5) * 0.24;
      return m > 0.68 ? pick(moss, v, x, y) : pick(fur, v, x, y);
    };
    return layer(() => {
      part(() => {
        ell(cx - 7, hy - 4, 3.1, 3.6, coat);
        ell(cx + 7, hy - 4, 3.1, 3.6, coat);
        ell(cx - 7.2, hy - 4.2, 1.5, 2, SKIN[11]);
        ell(cx + 7.2, hy - 4.2, 1.5, 2, SKIN[9]);
      });
      part(() => {
        ell(cx, hy, 9.2, 7.6, coat);
        for (const s of [-1, 1]) ell(cx + s * 4.1, hy, 4.2, 4.1, (nx, ny, nz, lx, ly, x, y) => pick(fur, 0.34 + (h2(x, y) - 0.5) * 0.12, x, y));
      });
      for (const s of [-1, 1]) {
        const ex = cx + s * 4, ey = hy;
        if (blink) {
          curve([[ex - 2.4, ey - 0.2], [ex, ey + 0.8], [ex + 2.4, ey - 0.2]], INK, 2);
          continue;
        }
        ell(ex, ey, 3.3, 3.3, INK);
        ell(ex, ey, 2.6, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(GOLD, 0.4 + ny * 0.28 - nx * 0.08, x, y));
        ell(ex, ey, 1.5, 1.8, DARK[1]);
        ell(ex - 1, ey - 1, 0.8, 0.8, WHITE);
        ell(ex + 0.9, ey + 1.1, 0.4, 0.4, GOLD[22]);
      }
      ell(cx, hy + 4.1, 3.1, 2.3, (nx, ny, nz, lx, ly, x, y) => pick(fur, lt(nx, ny, nz) * 0.4 + 0.66, x, y));
      rbox(cx - 1.4, hy + 2.7, 2.8, 1.4, 0.6, INK);
      curve([[cx - 1.3, hy + 5.4], [cx, hy + 4.8], [cx + 1.3, hy + 5.4]], fur[4], 1);
      curve([[cx, hy - 7.4], [cx, hy - 3.4]], fur[3], 2);
    });
  }
  const headOpen = headLayer(false), headShut = headLayer(true);
  function scene(frame) {
    const f = (frame + 24) % N;
    put(tree);
    let spread, cx, cy;
    if (f < 9) { spread = 0; cx = 19; cy = 30; }
    else if (f < 18) { const t = ease(f, 9, 18); spread = t; cx = 19 + 20 * t; cy = 30 - 4 * Math.sin(t * Math.PI) + 2 * t; }
    else if (f < 37) { spread = 1; cx = 39 + 3 * Math.sin((f - 18) * Math.PI / 19); cy = 32 + 4 * ease(f, 18, 37); }
    else { const t = ease(f, 37, 47); spread = 1 - t; cx = 39 - 20 * t; cy = 36 - 6 * t; }
    const w = 8 + 13 * spread, hu = 9 + 8 * spread, hd = 11 + 8 * spread;
    const flap = spread > 0.9 ? Math.sin(f * TAU / 8) : 0;
    const L = [cx - w, cy - hu + 2 - flap], R = [cx + w, cy - hu + 2 - flap];
    const BL = [cx - w + 2, cy + hd - 4 + flap], BR = [cx + w - 2, cy + hd - 4 + flap];
    part(() => {
      const tx = cx - 2 + Math.sin(f * 0.5) * 2;
      cap(cx, cy + 8, cx + 2, cy + hd, 1.9, 1.7, fur);
      cap(cx + 2, cy + hd, tx, cy + hd + 6, 1.7, 1, fur);
    });
    part(() => {
      poly([[cx - 4, cy - 9], L, [cx - w * 0.72, cy + 1], BL, [cx - 4, cy + hd - 5], [cx, cy + hd], [cx + 4, cy + hd - 5], BR, [cx + w * 0.72, cy + 1], R, [cx + 4, cy - 9]], (lx, ly, x, y, ed) => {
        const u = lx - cx, v = ly - cy;
        const m = vn(u * 0.42 + 20, v * 0.42 + 20), n = vn(u * 0.9 + 40, v * 0.9);
        const ang = Math.atan2(v, u);
        let val = 0.56 - u * 0.009 - v * 0.004 + Math.sin(ang * 14) * 0.07 + (n - 0.5) * 0.24;
        if (ed < 0.8) val += 0.16;
        if (m > 0.66) return pick(moss, val + 0.06, x, y);
        if (m < 0.34) val -= 0.2;
        return pick(fur, val, x, y);
      });
      for (const p of [L, R, BL, BR]) {
        line(cx + (p[0] - cx) * 0.2, cy + (p[1] - cy) * 0.2, p[0], p[1], fur[17], 2);
      }
    });
    for (const p of [L, R, BL, BR]) {
      const s = p[0] < cx ? -1 : 1;
      part(() => { ell(p[0], p[1], 2.5, 2.3, SKIN); });
      for (let k = -1; k <= 1; k++) line(p[0] + s * 1.6, p[1] + k * 1.2, p[0] + s * 3, p[1] + k * 1.7 - 0.6, PALE[18], 1);
    }
    part(() => {
      ell(cx, cy + 3, 6.2, 10.2, (nx, ny, nz, lx, ly, x, y) => pick(fur, lt(nx, ny, nz) * 0.8 + 0.06 + (vn(x * 0.8, y * 0.3) - 0.5) * 0.28, x, y));
      ell(cx, cy + 5, 3.2, 6.2, (nx, ny, nz, lx, ly, x, y) => pick(fur, 0.82 - nx * 0.1 - ny * 0.08 + (vn(x * 0.9, y * 0.35) - 0.5) * 0.2, x, y));
    });
    for (const [ox, oy] of [[-4, 0], [4, 2], [-3, 8], [3, 10]]) ell(cx + ox, cy + oy, 0.8, 0.7, PALE[19]);
    put(f >= 30 && f < 32 ? headShut : headOpen, Math.round((cx - 34) * Z), Math.round((cy - 11 - 30) * Z));
    if (f >= 14 && f < 38) {
      for (let k = 0; k < 3; k++) {
        const x = cx - w - 3 - ((f * 2 + k * 5) % 7), y = cy - 6 + k * 9;
        line(x - 2.4, y, x + 1.2, y, BLUE[19], 2);
        line(x - 4.4, y + 1.2, x - 3, y + 1.2, BLUE[16], 1);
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
return colugo_hi;
},
function(){
const pizza_peel_hi = (() => {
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

  const brick = ramp("2a1210 4a2418 6e3426 954c32 bc6c46 d8905c f0b480");
  const stonew = ramp("2b2438 463e58 5d6580 7d86a0 a4aec4 ccd4e4");
  const oven = layer(() => {
    part(() => {
      rbox(50, 6, 7, 10, 0.5, (lx, ly, x, y) => pick(brick, 0.56 - (lx - 53.5) * 0.08 - (ly % 3 < 0.6 ? 0.25 : 0), x, y));
      rbox(49, 4.4, 9, 3.6, 0.8, stonew, 1);
    });
    part(() => {
      ell(46, 33, 18.4, 22, (nx, ny, nz, lx, ly, x, y) => {
        if (ly > 40) return 0;
        const row = Math.floor(ly / 4.6), u = (lx + (row % 2) * 4 + 40) % 8, v = ly % 4.6;
        let val = lt(nx, ny, nz) * 0.76 + 0.1 + (h2(Math.floor((lx + (row % 2) * 4 + 40) / 8), row) - 0.5) * 0.22 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.18;
        if (v < 0.6 || u < 0.6) val -= 0.34; else if (v < 1.3 || u < 1.3) val += 0.12;
        return pick(stonew, val, x, y);
      });
      rbox(28, 40, 37, 20, 0.5, (lx, ly, x, y) => {
        const row = Math.floor(ly / 4.6), u = (lx + (row % 2) * 5) % 10, v = ly % 4.6;
        let val = 0.6 - (lx - 46) * 0.008 - (ly - 40) * 0.007 + (h2(Math.floor((lx + (row % 2) * 5) / 10), row) - 0.5) * 0.24 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2;
        if (v < 0.6 || u < 0.6) return pick(stonew, 0.5, x, y);
        if (v < 1.4) val += 0.14; else if (v > 3.8) val -= 0.14;
        return pick(brick, val, x, y);
      });
    });
    part(() => { rbox(26, 40, 40, 4.2, 0.8, (lx, ly, x, y, ed, nx, ny) => pick(stonew, bev(ed, nx, ny, 1.4) * 0.86 + (vn(x * 0.3, y * 0.7) - 0.5) * 0.22, x, y)); });
    ell(45, 36, 14.6, 16.6, (nx, ny, nz, lx, ly, x, y, d) => {
      if (ly >= 40 || d < 0.77) return 0;
      const a = Math.atan2(ny, nx) * 5;
      return pick(brick, Math.abs(a - Math.round(a)) < 0.1 ? 0.2 : 0.62 - nx * 0.2 + (h2(Math.round(a), 3) - 0.5) * 0.3, x, y);
    });
    ell(45, 36, 12.8, 14.8, (nx, ny, nz, lx, ly, x, y, d) => ly < 40 ? pick(brick, Math.max(0, (ly - 26) * 0.02) * (1 - d * 0.6) , x, y, 0.1) : 0);
  });
  const crust = ramp("6e3210 9c5420 c47a2c e8a44a f8cc7a ffe8b0");
  const pie = layer(() => {
    const cx = 21, cy = 40;
    part(() => {
      ell(cx, cy + 2, 13.2, 6.6, (nx, ny, nz, lx, ly, x, y) => {
        const grain = Math.sin(ly * 3.4 + vn(lx * 0.2, ly * 0.5) * 5);
        return pick(WOOD, 0.72 - nx * 0.14 - ny * 0.08 + grain * 0.08 - (ly > cy + 5.4 ? 0.34 : 0), x, y);
      });
    });
    part(() => {
      ell(cx, cy, 11.2, 5.6, (nx, ny, nz, lx, ly, x, y, d) => {
        let v = 0.62 - nx * 0.16 - ny * 0.1 + (vn(x * 0.35, y * 0.35) - 0.5) * 0.42;
        if (d > 0.9 && ny > 0) v -= 0.2;
        return pick(crust, v, x, y);
      });
      ell(cx, cy, 8.8, 4.1, (nx, ny, nz, lx, ly, x, y, d) => {
        const c = vn(lx * 0.8 + 3, ly * 1.3);
        if (c > 0.58) return pick(GOLD, 0.66 + (c - 0.58) * 1.6 - ny * 0.08, x, y);
        if (c < 0.3) return pick(GOLD, 0.5, x, y);
        return pick(RED, 0.6 - nx * 0.1 + (d > 0.8 ? -0.12 : 0), x, y);
      });
      for (const [a, b] of [[-5, -1], [0, 1.2], [5, -1], [1, -2.2]]) {
        ell(cx + a, cy + b, 1.9, 1.35, (nx, ny, nz, lx, ly, x, y, d) => pick(RED, d > 0.6 ? 0.3 : 0.6 - ny * 0.2 + (h2(x, y) > 0.8 ? 0.2 : 0), x, y));
      }
      for (const [a, b] of [[-2, -1.2], [3, 2], [-4.4, 1.8], [6, 1]]) {
        ell(cx + a, cy + b, 1.4, 0.8, GREEN);
        line(cx + a - 0.8, cy + b, cx + a + 0.8, cy + b, GREEN[20], 1);
      }
      for (const [a, b] of [[-8, -1], [-3, 2.8], [2, -1], [7, 2.4]]) ell(cx + a, cy + b, 1, 0.6, crust[4]);
    });
  });
  function scene(f) {
    const go = f < 8 ? 0 : f < 20 ? ease(f, 8, 20) : f < 30 ? 1 : 1 - ease(f, 30, 42);
    put(oven);
    for (let k = 0; k < 6; k++) {
      const x = 36 + k * 4, big = k === 2 || k === 3;
      const h = 6 + 3 * Math.sin(f * TAU / 8 + k * 2.1);
      const sway = Math.sin(f * TAU / 12 + k) * 0.9;
      poly([[x - 3, 40], [x - 1.6, 40 - h * 0.55], [x + sway, 40 - h - (big ? 6 : 0)], [x + 1.8, 40 - h * 0.5], [x + 3, 40]], (lx, ly, px, py) => pick(RED, 0.62 + (ly - 34) * 0.03, px, py, 0.1));
      poly([[x - 2, 40], [x + sway * 0.6, 40 - h * 0.6 - (big ? 3 : 0)], [x + 2, 40]], (lx, ly, px, py) => pick(ORANGE, 0.66 + (ly - 36) * 0.035, px, py, 0.1));
      poly([[x - 1.2, 40], [x + sway * 0.3, 40 - h * 0.34], [x + 1.2, 40]], (lx, ly, px, py) => pick(GOLD, 0.68 + (ly - 37) * 0.07, px, py, 0.1));
    }
    const ox = go * 22;
    const cx = 21 + ox, cy = 40;
    part(() => {
      cap(5, 55 - go * 6, cx - 8, cy + 3, 2.1, 2.1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(WOOD, lt(nx, ny, nz) * 0.76 + 0.14 + (vn(s * 2.6, t * 8) - 0.5) * 0.3, x, y));
      ell(6, 55 - go * 6, 2.9, 2.9, WOOD);
    });
    put(pie, Math.round(ox * Z), 0);
    if (go > 0.6) {
      for (let x = cx - 10; x <= cx + 11; x += 2) dot(x, cy - 6 - ((Math.round(x) + f) % 3), ORANGE[18], 1);
      for (let x = 34; x < 58; x += 3) dot(x, 41 + (x + f) % 3, ORANGE[14], 2);
    } else {
      for (let k = 0; k < 2; k++) {
        const t = (f + k * 6) % 12;
        for (let s = 0; s < 5; s++) dot(cx - 4 + k * 8 + Math.sin((t + s) * 0.8), cy - 7 - t - s * 0.8, PALE[s < 2 ? 20 : 11], s < 3 ? 2 : 1);
      }
    }
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 6) % 24;
      const sx = 53 + Math.sin(t * 0.5 + k) * 2, sy = 3 + (24 - t) * 0.1;
      ell(sx, sy, 1.8 - t * 0.03, 1.4 - t * 0.02, PALE[t < 12 ? 13 : 8]);
      dot(38 + k * 5, 34 - (t % 12), t % 12 < 6 ? GOLD[15] : ORANGE[13], 2);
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
return pizza_peel_hi;
},
function(){
const crepe_maker_hi = (() => {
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

  const iron = ramp("0c0a14 17111f 2b2438 3a3350 504a68 7a7496");
  const batter = ramp("8a5412 b87828 d89a3e efbc66 f8d492 ffe8b4 fff6da");
  const stove = layer(() => {
    part(() => {
      ell(34, 47, 29.2, 12, (nx, ny, nz, lx, ly, x, y) => pick(STEEL, 0.4 - nx * 0.2 - ny * 0.14, x, y));
      rbox(5, 39, 58, 9, 0.3, (lx, ly, x, y) => {
        const u = (lx - 34) / 29;
        return pick(STEEL, 0.62 - u * 0.2 - u * u * 0.2 + Math.exp(-(u + 0.55) * (u + 0.55) * 40) * 0.36 + (vn(x * 0.12, y * 2.2) - 0.5) * 0.09, x, y);
      });
    });
    part(() => {
      ell(34, 56, 4.8, 4.2, RED);
      line(34, 53, 34, 56, PALE[20], 2);
    });
    part(() => { ell(50, 55, 1.6, 1.6, GREEN); });
    part(() => {
      ell(34, 39, 29.2, 13.2, (nx, ny, nz, lx, ly, x, y) => pick(STEEL, 0.62 - nx * 0.2 - ny * 0.2, x, y));
      ell(34, 39, 26.2, 11.6, (nx, ny, nz, lx, ly, x, y, d) => {
        let v = 0.3 - nx * 0.08 - ny * 0.16 + (vn(x * 0.45, y * 0.6) - 0.5) * 0.14;
        if (d > 0.9 && ny < 0) v -= 0.18;
        v += Math.exp(-((nx + 0.45) * (nx + 0.45) * 18 + (ny + 0.3) * (ny + 0.3) * 30)) * 0.32;
        if (Math.abs(Math.sqrt(d) - 0.62) < 0.012) v += 0.1;
        return pick(iron, v, x, y);
      });
    });
  });
  function scene(f) {
    const spin = ease(f, 6, 30);
    const R = f < 6 ? 8 : 8 + 14 * spin;
    const cook = ease(f, 28, 42);
    put(stove);
    ell(18, 55, 1.6, 1.6, RED[f % 12 < 6 ? 21 : 15]);
    dot(17.4, 54.4, WHITE, 1);
    part(() => {
      ell(34, 39, R, R * 0.43, (nx, ny, nz, lx, ly, x, y, d) => {
        const n = vn((lx - 34) * 0.5 + 9, (ly - 39) * 1.1 + 9);
        let v = 0.76 - nx * 0.09 - ny * 0.1 + (n - 0.5) * 0.16;
        if (d > 0.72) {
          v += (ny < 0 ? -0.06 : 0.04) - cook * 0.44 + (h2(x, y) - 0.5) * cook * 0.2;
        } else {
          if (cook > 0.7 && d > 0.5) v -= 0.18;
          if (cook > 0.4 && vn(x * 0.22, y * 0.3) > 0.68) v -= 0.26 * cook;
          if (cook < 0.3 && nx + ny * 2 < -0.7) v += 0.14;
        }
        return pick(batter, v, x, y);
      });
    });
    if (cook > 0.1) {
      for (let k = 0; k < 9; k++) {
        const a = k * 0.7 + 0.3, r = R * (0.25 + (k % 3) * 0.2);
        dot(34 + Math.cos(a) * r, 39 + Math.sin(a) * r * 0.43, batter[9], 1 + (k % 2));
      }
    }
    const a = spin * TAU * 3 + 0.6;
    const up = f < 32 ? 0 : f < 40 ? ease(f, 32, 38) : 1 - ease(f, 42, 47);
    const rr = Math.max(9, R - 2);
    const ex = 34 + Math.cos(a) * rr * (1 - up), ey = 39 + Math.sin(a) * rr * 0.43 * (1 - up) - up * 12;
    const mx = 34 + up * 4, my = 37 - up * 14;
    const tool = (nx, ny, nz, t, s, lx, ly, x, y) => pick(WOOD, lt(nx, ny, nz) * 0.74 + 0.26 + (vn(s * 2.4, t * 9) - 0.5) * 0.26, x, y);
    part(() => { cap(mx, my, ex, ey, 1.9, 1.9, tool); });
    part(() => { cap(mx, my - 1, mx + 8, my - 16, 1.8, 2.3, tool); ell(mx, my - 0.6, 2.2, 2, WOOD); });
    if (f >= 6 && f < 30) {
      for (let k = 2; k < 18; k++) {
        const t = a - k * 0.09;
        dot(34 + Math.cos(t) * (R - 1.2), 39 + Math.sin(t) * (R - 1.2) * 0.43, PALE[22], k < 9 ? 2 : 1);
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      if (cook < 0.1 && f < 28) continue;
      for (let s = 0; s < 8; s += 0.5) {
        const y = 30 - t * 0.8 - s, x = 16 + k * 15 + Math.sin((s + t) * 0.6) * 1.8;
        if (y > 6) dot(x, y, PALE[s < 4 ? 17 : 11], s < 2 ? 3 : s < 5 ? 2 : 1);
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
return crepe_maker_hi;
},
function(){
const scratch_art_hi = (() => {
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

  const card = ramp("06040c 100c18 1c1626 2b2438 3a3350 504a68");
  const paper = layer(() => {
    part(() => {
      poly([[10, 11], [56, 6], [61, 56], [15, 62]], (lx, ly, x, y, ed) => pick(PALE, 0.56 + (ed < 1 ? 0.2 : 0) + (vn(x * 0.4, y * 0.4) - 0.5) * 0.14, x, y));
    });
    part(() => {
      poly([[9, 9], [55, 5], [59, 54], [13, 59]], (lx, ly, x, y, ed, nx, ny) => {
        let v = 0.44 - (lx + ly - 60) * 0.004 + (vn(x * 0.55, y * 0.55) - 0.5) * 0.18 + (h2(x, y) - 0.5) * 0.14;
        v += (bev(ed, nx, ny, 1.2) - 0.68) * 0.5;
        if (lx + ly < 34) v += 0.14;
        return pick(card, v, x, y);
      });
    });
  });
  const tones = [RED, ORANGE, GOLD, GREEN, BLUE, PURPLE, RED];
  const path = [];
  const fx = 33, fy = 28;
  for (let i = 0; i <= 150; i++) {
    const a = i / 150 * TAU, r = 7 + 11 * Math.abs(Math.sin(a * 3));
    path.push([fx + Math.cos(a) * r, fy + Math.sin(a) * r]);
  }
  for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; path.push([fx + Math.cos(a) * 4, fy + Math.sin(a) * 4]); }
  for (let i = 0; i <= 26; i++) path.push([fx + Math.sin(i / 26 * 3) * 3, fy + 18 + i * 0.36]);
  for (let i = 0; i <= 24; i++) { const t = i / 24; path.push([fx + 2 + 13 * t, 52 - 8 * t - Math.sin(t * Math.PI) * 4]); }
  for (let i = 0; i <= 24; i++) { const t = 1 - i / 24; path.push([fx + 2 + 13 * t, 52 - 8 * t + Math.sin(t * Math.PI) * 3]); }
  const colorAt = (x, y, lift) => {
    const k = (x + y * 0.6) / 6;
    const r = tones[((Math.floor(k) % 7) + 7) % 7];
    return r[Math.min(23, lift + Math.floor((k - Math.floor(k)) * 5))];
  };
  function scene(frame) {
    const f = (frame + 35) % N;
    put(paper);
    const prog = f < 36 ? f / 36 : 1;
    const n = Math.max(2, Math.floor(path.length * prog));
    const erase = f < 43 ? 0 : (f - 42) / 6;
    const stroke = (lift, w, ox, oy) => {
      for (let i = 1; i < n; i++) {
        if (h2(i >> 2, 7) < erase) continue;
        const [x, y] = path[i], [px, py] = path[i - 1];
        if (Math.abs(x - px) + Math.abs(y - py) > 5) continue;
        line(px + ox, py + oy, x + ox, y + oy, colorAt(x, y, lift), w);
      }
    };
    stroke(8, 4, 0, 0);
    stroke(15, 2, -0.2, -0.2);
    for (let i = 0; i < n; i += 9) {
      if (h2(i >> 2, 7) >= erase) dot(path[i][0] + (h2(i, 1) - 0.5) * 2.4, path[i][1] + (h2(i, 2) - 0.5) * 2.4, colorAt(path[i][0], path[i][1], 19), 1);
    }
    if (f >= 34 && f < 43) {
      ell(fx, fy, 2.2, 2.2, GOLD);
      spark(15, 18, f % 4 < 2 ? 4 : 2.4, GOLD[18]);
      spark(50, 44, f % 4 < 2 ? 2.4 : 4, GOLD[18]);
    }
    let [tx, ty] = path[n - 1];
    const away = f < 36 ? 0 : f < 43 ? ease(f, 36, 41) : 1 - ease(f, 43, 47);
    if (f >= 43) [tx, ty] = path[0];
    tx += away * 8; ty += away * 6;
    const bx = Math.min(58, tx + 15), by = Math.max(9, ty - 17);
    part(() => { cap(tx + 4, ty - 5, bx, by, 2.7, 2.7, (nx, ny, nz, t, s, lx, ly, x, y) => pick(WOOD, lt(nx, ny, nz) * 0.76 + 0.28 + (vn(s * 3, t * 10) - 0.5) * 0.3 - (t > 0.82 && t < 0.88 ? 0.3 : 0), x, y)); });
    part(() => {
      poly([[tx, ty], [tx + 2, ty - 6], [tx + 6, ty - 3]], (lx, ly, x, y) => pick(WOOD, 0.92 - (lx - tx) * 0.04 + (vn(x * 0.7, y * 0.7) - 0.5) * 0.14, x, y));
      line(tx, ty, tx + 1, ty - 1.2, WOOD[5], 2);
    });
    if (f < 36) {
      for (let k = 0; k < 10; k++) {
        const t = (f + k * 2) % 9, s = k % 2 ? 1 : -1;
        const x = tx + s * (2 + t * (0.7 + k * 0.09)), y = ty - 3 + t * t * 0.14 - t * 0.6;
        dot(x, y, STEEL[k % 3 ? 10 : 7], k % 4 ? 2 : 1); dot(x + 0.8, y + 0.3, card[12], 1);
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
return scratch_art_hi;
},
function(){
const tower_parking_hi = (() => {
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

  const frameL = layer(() => {
    part(() => { rbox(10, 59, 49, 4.4, 0.8, (lx, ly, x, y) => pick(STEEL, (ly < 60.6 ? 0.64 : 0.42) - (lx - 34) * 0.004 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.18, x, y)); });
    part(() => {
      for (let y = 10; y < 46; y += 12) {
        line(18, y, 33, y + 12, STEEL[8], 2);
        line(50, y, 36, y + 12, STEEL[7], 2);
        line(18, y + 12, 50, y + 12, STEEL[14], 2);
      }
      rbox(33, 9, 3.2, 38, 0.6, STEEL, 1.2);
      for (const [x, r] of [[14, 0.62], [51, 0.44]]) {
        rbox(x, 8, 4.2, 52, 0.6, (lx, ly, px, py) => {
          const u = (lx - x) / 4.2;
          let v = r - (u - 0.4) * 0.32;
          if (ly % 6 < 0.6) v -= 0.18;
          return pick(RED, v, px, py);
        });
        for (let y = 11; y < 58; y += 6) ell(x + 2.1, y, 0.7, 0.7, RED[20]);
      }
    });
    part(() => {
      poly([[12, 9], [20, 4], [49, 4], [57, 9]], (lx, ly, x, y) => pick(RED, (lx < 30 ? 0.66 : 0.46) + ((lx % 3 < 0.8) ? -0.16 : 0), x, y));
      rbox(12, 9, 46, 2.2, 0.4, PALE, 0.8);
    });
  });
  const paints = [RED, BLUE, GOLD, GREEN, PURPLE, ORANGE];
  const cars = paints.map(r => layer(() => {
    const x = 34, y = 30;
    part(() => {
      rbox(x - 4.6, y - 4.6, 10, 5, 1.8, r, 1.4);
      rbox(x - 6.2, y - 1.4, 13.6, 4.6, 1.4, r, 1.6);
      for (const [ox, v] of [[-3.4, 0.82], [1, 0.66]]) rbox(x + ox, y - 3.4, 3.2, 2.4, 0.5, (lx, ly, px, py) => pick(BLUE, v - (ly - y + 3.4) * 0.1, px, py));
      rbox(x - 6, y + 0.4, 1.6, 1.4, 0.4, GOLD[21]);
      rbox(x + 5.6, y + 0.4, 1.6, 1.4, 0.4, GOLD[21]);
      line(x + 0.4, y - 1, x + 0.4, y + 2, r[7], 1);
      rbox(x - 5, y + 2.6, 3.2, 1.8, 0.6, DARK[4]);
      rbox(x + 2.8, y + 2.6, 3.2, 1.8, 0.6, DARK[4]);
    });
    part(() => { rbox(x - 8, y + 4.2, 17, 2.4, 0.5, (lx, ly, px, py) => pick(STEEL, (ly < y + 5.2 ? 0.78 : 0.48) - (lx - x) * 0.012 - (lx % 3 < 0.5 ? 0.16 : 0), px, py)); });
  }));
  function scene(f) {
    put(frameL);
    ell(34.6, 5.8, 1.5, 1.3, GOLD[f % 12 < 6 ? 21 : 14]);
    const H = 30, P = 2 * H + 34;
    for (let k = 0; k < 6; k++) {
      const s = (k * P / 6 + f * P / 6 / N) % P;
      const col = ((k - Math.floor((k * P / 6 + f * P / 6 / N) / P)) % 6 + 6) % 6;
      let x, y;
      if (s < H) { x = 24; y = 45 - s; }
      else if (s < H + 17) { const a = Math.PI + (s - H) / 17 * Math.PI; x = 34.5 + Math.cos(a) * 10.5; y = 15 + Math.sin(a) * 3; }
      else if (s < 2 * H + 17) { x = 45; y = 15 + (s - H - 17); }
      else { const a = (s - 2 * H - 17) / 17 * Math.PI; x = 34.5 + Math.cos(a) * 10.5; y = 45 + Math.sin(a) * 3; }
      put(cars[col], Math.round((x - 34) * Z), Math.round((y - 30) * Z));
    }
    const open = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 34 ? 1 : 1 - ease(f, 34, 44);
    part(() => {
      rbox(19, 49, 31, 11, 0.4, (lx, ly, x, y) => pick(DARK, 0.1 + Math.max(0, 1 - Math.abs(lx - 34.5) / 14) * (ly - 49) * 0.022, x, y));
      if (open > 0.5) {
        rbox(29, 52, 11, 4, 1.6, GOLD, 1.2);
        rbox(26, 54.8, 17, 3.6, 1.2, GOLD, 1.4);
        rbox(31, 52.8, 3, 2.2, 0.4, BLUE[19]); rbox(35.2, 52.8, 3, 2.2, 0.4, BLUE[16]);
        dot(27.6, 56.2, WHITE, 2); dot(41.2, 56.2, WHITE, 2);
        rbox(27.6, 57.8, 3, 2, 0.5, DARK[3]); rbox(38.4, 57.8, 3, 2, 0.5, DARK[3]);
      }
      const h = 11 * (1 - open * 0.9);
      rbox(19, 49, 31, h, 0.3, (lx, ly, x, y) => {
        const v = (ly - 49 - h + 33) % 2.6;
        return pick(STEEL, 0.74 - (lx - 34) * 0.01 + (v < 0.6 ? -0.34 : v < 1.2 ? 0.14 : 0), x, y);
      });
      rbox(19, 48.4 + h, 31, 1.6, 0.3, (lx, ly, x, y) => (lx + ly) % 5 < 2.5 ? pick(GOLD, 0.66, x, y) : DARK[3]);
    });
    part(() => { ell(56.4, 50, 1.9, 1.9, open > 0.5 ? GREEN : RED); });
    dot(55.8, 49.4, WHITE, 1);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return tower_parking_hi;
},
function(){
const chicken_leg_hut_hi = (() => {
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

  const shank = ramp("5a2e0a 8a5412 b87a18 e0a830 ffcb3d ffe88a");
  function hutLayer(tilt) {
    const sk = y => (30 - y) / 14 * tilt;
    return layer(() => {
      part(() => {
        for (let k = 0; k < 4; k++) {
          const y = 24 + k * 5, o = sk(y);
          part(() => {
            cap(16 + o, y + 2, 52 + o, y + 2, 2.7, 2.7, (nx, ny, nz, t, s, lx, ly, x, py) => {
              let v = lt(nx, ny, nz) * 0.78 + 0.08 + (vn(lx * 0.25 + k * 9, ly * 2.6) - 0.5) * 0.34;
              if (vn(lx * 0.8 + k * 3, ly * 0.8) > 0.8) v -= 0.2;
              return pick(WOOD, v, x, py);
            });
            for (const ex of [15, 53]) {
              ell(ex + o, y + 2, 2.7, 2.7, (nx, ny, nz, lx, ly, x, py, d) => pick(WOOD, 0.8 - (nx + ny) * 0.1 + (Math.sin(Math.sqrt(d) * 12) > 0.3 ? -0.24 : 0) - (d > 0.74 ? 0.36 : 0), x, py));
            }
          });
        }
      });
      const o = sk(14);
      part(() => {
        const bricks = (lx, ly, x, y) => pick(STEEL, 0.5 - (lx - 46 - o) * 0.09 + ((ly % 3 < 0.6 || (lx + Math.floor(ly / 3) * 2) % 4 < 0.5) ? -0.24 : 0) + (h2(x >> 1, y >> 1) - 0.5) * 0.14, x, y);
        rbox(43 + o, 6, 6, 12, 0.5, bricks);
        rbox(42 + o, 4.6, 8, 3.4, 0.6, STEEL, 1);
      });
      part(() => {
        poly([[9 + o, 25], [32 + o * 2, 6], [59 + o, 23], [56 + o, 26], [32 + o, 13], [13 + o, 28]], (lx, ly, x, y, ed) => pick(WOOD, 0.24 + (ed < 0.7 ? 0.24 : 0) + (vn(lx * 0.5, ly * 1.5) - 0.5) * 0.2, x, y));
        poly([[11 + o, 25], [32 + o * 2, 8], [57 + o, 23]], (lx, ly, x, y) => {
          const row = Math.floor(ly / 3.6), t = ly / 3.6 - row;
          const col = (lx + (row % 2) * 2.6 + 60) / 5.2, u = col - Math.floor(col);
          let v = (lx < 32 ? 0.62 : 0.4) + t * 0.2 - 0.08 + (h2(Math.floor(col), row) - 0.5) * 0.18;
          if (t + (u - 0.5) * (u - 0.5) * 1.3 > 0.86) v -= 0.3; else if (u < 0.12) v -= 0.16;
          if (vn(lx * 0.22 + 4, ly * 0.3) > 0.72) return pick(GREEN, v - 0.06, x, y);
          return pick(PURPLE, v, x, y);
        });
      });
      curve([[10 + o, 26], [22 + o, 17], [32 + o * 2, 7], [44 + o, 14], [58 + o, 24]], WOOD[13], 2);
    });
  }
  const huts = [hutLayer(-1), hutLayer(0), hutLayer(1)];
  function scene(f) {
    const ph = f * TAU / 24;
    const liftL = Math.max(0, Math.sin(ph)) * 5, liftR = Math.max(0, -Math.sin(ph)) * 5;
    const face = f < 24 ? -1 : 1;
    const turning = (f >= 22 && f < 26) || f >= 46 || f < 2;
    const tilt = liftL > 2 ? 1 : liftR > 2 ? -1 : 0;
    const bob = (liftL > 3 || liftR > 3) ? -1 : 0;
    const scaly = (nx, ny, nz, t, s, lx, ly, x, y) => pick(shank, lt(nx, ny, nz) * 0.84 + 0.08 + (((t * 9 + Math.abs(s) * 0.8) % 1) < 0.24 ? -0.24 : 0.04), x, y);
    const leg = (x, lift, s) => {
      const fy = 60 - lift, kx = x + s * 4 + face * 2, ky = 49 - lift * 0.5;
      part(() => {
        cap(x, 41, kx, ky, 2.5, 2.4, scaly);
        cap(kx, ky, x, fy - 3, 2.4, 2.2, scaly);
        for (const t of [-7, 0, 7]) cap(x, fy - 3, x + (turning ? t * 0.6 : t + face * 2), fy, 2.1, 1.2, scaly);
      });
      for (const t of [-7, 0, 7]) {
        const tx = x + (turning ? t * 0.6 : t + face * 2);
        part(() => { cap(tx, fy, tx + face * 1.3, fy + 1.2, 1, 0.45, PALE); });
      }
      part(() => {
        ell(x, 41, 5.2, 4.2, (nx, ny, nz, lx, ly, px, py) => pick(WOOD, lt(nx, ny, nz) * 0.8 + 0.1 + (Math.sin(lx * 3 + Math.sin(ly * 2)) > 0.4 ? 0.14 : -0.06), px, py));
        for (let k = -3; k <= 3; k += 3) poly([[x + k - 1.4, 43], [x + k + 1.4, 43], [x + k, 46.6]], WOOD, 0.8);
      });
    };
    leg(24, liftL, -1);
    leg(45, liftR, 1);
    put(huts[tilt + 1], 0, Math.round(bob * Z));
    const Y = y => y + bob;
    const fxo = turning ? 0 : face * 4;
    const blink = f % 24 >= 18 && f % 24 < 20;
    for (const s of [-1, 1]) {
      const wx = 34 + s * 8 + fxo;
      part(() => {
        rbox(wx - 5, Y(23.4), 10, 10, 3.4, (lx, ly, x, y, ed, nx, ny) => pick(WOOD, bev(ed, nx, ny, 1.6) * 0.66, x, y));
        if (blink) curve([[wx - 3, Y(28)], [wx, Y(29)], [wx + 3, Y(28)]], GOLD[15], 2);
        else {
          ell(wx, Y(28), 3.7, 3.7, (nx, ny, nz, lx, ly, x, y, d) => pick(GOLD, 1 - d * 0.44 + ny * 0.06, x, y));
          rbox(wx + face * (turning ? 0 : 1) - 0.6, Y(25.4), 1.5, 5.2, 0.7, DARK[1]);
          ell(wx - 1.8, Y(26.2), 0.9, 0.9, WHITE);
        }
      });
      line(wx - s * 4, Y(21.6), wx + s * 3, Y(19.8), INK, 2);
    }
    part(() => {
      rbox(29.6 + fxo, Y(34), 9.8, 10, 3, (lx, ly, x, y) => pick(RED, 0.04 + Math.max(0, ly - Y(37)) * 0.035, x, y));
      for (let x = 30.4; x < 38; x += 2.8) {
        poly([[x + fxo, Y(34.6)], [x + 2 + fxo, Y(34.6)], [x + 1 + fxo, Y(37)]], PALE[20]);
        poly([[x + fxo, Y(43.6)], [x + 2 + fxo, Y(43.6)], [x + 1 + fxo, Y(41.4)]], PALE[17]);
      }
      ell(34.4 + fxo, Y(41.4), 2.6, 1.5, RED[f % 8 < 4 ? 15 : 18]);
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24, o = tilt * 16 / 14;
      const sx = 46 + o + t * 0.35, sy = 3.4 + Math.max(0, 6 - t) * 0.3;
      ell(sx, sy, 1 + t * 0.04, 0.9 + t * 0.03, PALE[t < 12 ? 13 : 9]);
    }
    for (const [x, l, ft] of [[24, liftL, f % 24 >= 12 && f % 24 < 16], [45, liftR, f % 24 < 4]]) {
      if (ft && !l) for (const s of [-1, 1]) { dot(x + s * 12, 60, PALE[14], 3); dot(x + s * 14, 58, PALE[10], 2); dot(x + s * 10, 57.6, PALE[16], 1); }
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
return chicken_leg_hut_hi;
},
function(){
const ground_marshaller_hi = (() => {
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

  const vest = ramp("6e2408 a8440c d86414 f08a24 ffa83c ffc868 ffe6a8");
  const navy = ramp("0a0e22 121a36 1c2a52 2a3e70 3c588e 5c7cac");
  const pale = ramp("a8583c d4875a ecaa7a f8c89c ffdcb4 ffeed4");
  const legs = layer(() => {
    part(() => {
      for (const [x0, x1] of [[29, 26], [39, 42]]) cap(x0, 45, x1, 58, 3.9, 3.3, (nx, ny, nz, t, s, lx, ly, x, y) => pick(navy, lt(nx, ny, nz) * 0.86 + Math.sin(t * 15 + s * 2) * 0.05 + (t > 0.66 && t < 0.74 ? 0.4 : 0), x, y));
    });
    part(() => {
      cap(26, 59, 22, 60, 3.1, 2.7, DARK);
      cap(42, 59, 46, 60, 3.1, 2.7, DARK);
      line(20, 62, 27, 62, DARK[5], 1); line(41, 62, 48, 62, DARK[5], 1);
    });
    line(9, 62.4, 14, 62.4, GOLD[14], 3); line(54, 62.4, 59, 62.4, GOLD[14], 3);
  });
  const torso = layer(() => {
    part(() => {
      poly([[24, 30], [28, 27], [40, 27], [44, 30], [42, 47], [26, 47]], (lx, ly, x, y, ed, nx, ny) => {
        const u = (lx - 34) / 10;
        const shade = (bev(ed, nx, ny, 3) - 0.68) * 0.55 - u * 0.12 + Math.sin(lx * 0.9 + vn(lx * 0.2, ly * 0.3) * 4) * 0.04;
        const mesh = (x % 2 === 0 && y % 2 === 0) ? -0.06 : 0;
        const band = (ly >= 38.6 && ly <= 41.6) || (((lx >= 27.8 && lx <= 30) || (lx >= 38.4 && lx <= 40.6)) && ly < 39);
        if (band) return pick(PALE, 0.74 + shade + ((x + y) % 3 === 0 ? 0.2 : 0), x, y);
        return pick(vest, 0.6 + shade + mesh, x, y);
      });
    });
    part(() => {
      poly([[30.6, 27], [37.4, 27], [34, 33.4]], navy, 1);
    });
    line(34, 33.6, 34, 46, vest[4], 1);
    for (let y = 35; y < 46; y += 3.4) ell(34.6, y, 0.6, 0.6, STEEL[21]);
    rbox(27, 44.4, 14.4, 2, 0.5, DARK, 0.8);
    rbox(32.6, 44.2, 3, 2.4, 0.5, STEEL, 0.8);
  });
  function headLayer(blink) {
    return layer(() => {
      part(() => { ell(34, 19, 8.2, 8.2, (nx, ny, nz, lx, ly, x, y) => pick(pale, lt(nx, ny, nz) * 0.7 + 0.32, x, y)); });
      part(() => {
        ell(34, 15, 9.2, 6.6, (nx, ny, nz, lx, ly, x, y) => ly > 15.4 ? 0 : pick(BLUE, lt(nx, ny, nz) * 0.82 + 0.06 + (Math.abs((lx - 34) % 4.4) < 0.4 ? -0.14 : 0), x, y));
        rbox(25.6, 14.8, 17, 2.4, 1, navy, 1);
        ell(34, 11.6, 1.8, 1.6, GOLD);
      });
      for (const x of [30.8, 37.4]) {
        if (blink) curve([[x - 1.2, 21], [x, 21.6], [x + 1.2, 21]], INK, 1);
        else {
          ell(x, 20.6, 1.25, 1.9, INK);
          ell(x, 21.3, 0.7, 0.8, WOOD[10]);
          ell(x - 0.4, 19.8, 0.55, 0.6, WHITE);
        }
      }
      curve([[29.4, 17.8], [31.6, 17.6]], WOOD[8], 1); curve([[36.4, 17.6], [38.6, 17.8]], WOOD[8], 1);
      ell(29, 23.4, 1.5, 0.9, RED[20]); ell(39.4, 23.4, 1.5, 0.9, RED[20]);
      curve([[32.8, 24], [34, 24.8], [35.4, 24]], RED[8], 1);
      part(() => {
        const band = [[26, 15], [28, 11], [31, 8.8], [37, 8.8], [40, 11], [42, 15]];
        for (let i = 1; i < band.length; i++) cap(band[i - 1][0], band[i - 1][1], band[i][0], band[i][1], 0.95, 0.95, STEEL);
      });
      for (const x of [25, 43]) {
        part(() => {
          ell(x, 20, 3.6, 5.1, RED);
          ell(x, 20, 1.9, 3.2, (nx, ny, nz, lx, ly, px, py) => pick(RED, 0.5 + nx * 0.2 + ny * 0.24, px, py));
        });
        curve([[x - 1.6, 17.4], [x - 2.2, 19], [x - 2.2, 21]], RED[21], 1);
      }
    });
  }
  const headOpen = headLayer(false), headShut = headLayer(true);
  function scene(f) {
    const t = (1 - Math.cos(f * TAU / 24)) / 2;
    const bob = t, by = Math.round(bob * Z);
    put(legs);
    put(torso, 0, by);
    put(f >= 40 && f < 42 ? headShut : headOpen, 0, by);
    const tips = [];
    const jacket = (nx, ny, nz, u, s, lx, ly, x, y) => pick(navy, lt(nx, ny, nz) * 0.8 + 0.22 + Math.sin(u * 13 + s * 2) * 0.06, x, y);
    for (const s of [-1, 1]) {
      const ang = -0.15 + 1.45 * t;
      const sx = 34 + s * 9, sy = 31 + bob;
      const ex = sx + s * 6 * Math.cos(ang * 0.6 - 0.2), ey = sy - 8 * Math.sin(ang * 0.6 - 0.2) + 2;
      const hx = ex + s * 3 * Math.cos(ang + 0.2), hy = ey - 7 * Math.sin(ang + 0.2);
      const wa = ang + 0.75 * t + 0.1;
      const wx = hx + s * Math.cos(wa) * 11, wy = hy - Math.sin(wa) * 15;
      part(() => {
        cap(sx, sy, ex, ey, 3.3, 2.9, jacket);
        cap(ex, ey, hx, hy, 2.9, 2.3, jacket);
      });
      line(ex - 1.6, ey, ex + 1.6, ey, PALE[20], 2);
      part(() => {
        cap(hx, hy, wx, wy, 2.3, 2.3, (nx, ny, nz, u, q, lx, ly, x, y) => u < 0.2 ? pick(DARK, lt(nx, ny, nz), x, y) : pick(ORANGE, lt(nx, ny, nz) * 0.5 + 0.52 + (Math.abs(q) < 0.3 ? 0.2 : 0), x, y));
      });
      part(() => {
        ell(hx, hy, 2.9, 2.9, (nx, ny, nz, lx, ly, x, y) => pick(STEEL, lt(nx, ny, nz) * 0.7 + 0.06, x, y));
      });
      tips.push([wx, wy, s, hx, hy]);
    }
    for (const [wx, wy, s, hx, hy] of tips) {
      line(hx + (wx - hx) * 0.34, hy + (wy - hy) * 0.34, hx + (wx - hx) * 0.92, hy + (wy - hy) * 0.92, GOLD[20], 2);
      dot(wx, wy, WHITE, 2);
      const d = f % 4 < 2 ? 3 : 4;
      for (const [ox, oy] of [[s * d, 0], [0, -d], [s * 3, -3]]) line(wx + ox * 0.9, wy + oy * 0.9, wx + ox * 1.2, wy + oy * 1.2, GOLD[16], 2);
    }
    if (t > 0.92) spark(34, 4, 2.8, GOLD[18]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return ground_marshaller_hi;
},
function(){
const unicorn_horn_hi = (() => {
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

  const ivory = ramp("8a7a9c a99bb0 c8bcc4 e4dcd8 f6f0e8 fffaf2 ffffff");
  const hues = [hex("ff9ab4"), hex("fff09a"), hex("bdf0a0"), hex("a8e4ff"), hex("d8b4f8")];
  const huesDeep = [hex("e86c96"), hex("f0c860"), hex("70c890"), hex("68b4e8"), hex("a87cd8")];
  const base = layer(() => {
    part(() => {
      ell(33, 56, 17.2, 6.2, (nx, ny, nz, lx, ly, x, y) => pick(GOLD, lt(nx, ny, nz) * 0.86 + (Math.sin(Math.atan2(ny, nx) * 18) > 0.6 && ny > 0 ? -0.16 : 0.04), x, y));
    });
    part(() => {
      ell(33, 53.6, 12.4, 4.2, (nx, ny, nz, lx, ly, x, y, d) => pick(GOLD, 0.62 - nx * 0.3 - ny * 0.16 + (d > 0.62 && d < 0.76 ? -0.3 : 0), x, y));
    });
    for (let x = 21; x <= 45; x += 6) {
      part(() => { ell(x, 58.2 - Math.abs(x - 33) * 0.08, 1.8, 1.8, BLUE); });
      ell(x - 0.5, 57.6 - Math.abs(x - 33) * 0.08, 0.7, 0.7, WHITE);
    }
  });
  const clouds = [[19, 52, 5, 0], [26, 55, 4, 1], [48, 52, 5, 2], [41, 55, 4, 3], [13, 57, 4, 4], [54, 57, 4, 5]].map(([x, y, r, o]) => ({ o, L: layer(() => {
    part(() => {
      const puff = (cx, cy, rr) => ell(cx, cy, rr, rr * 0.86, (nx, ny, nz, lx, ly, px, py) => pick(ivory, lt(nx, ny, nz) * 0.78 + 0.24 + (vn(lx * 0.8 + o * 5, ly * 0.8) - 0.5) * 0.18, px, py));
      puff(x - r * 0.45, y + r * 0.14, r * 0.66);
      puff(x + r * 0.5, y + r * 0.16, r * 0.6);
      puff(x, y - r * 0.12, r * 0.82);
    });
    curve([[x - r * 0.4, y], [x, y - r * 0.3], [x + r * 0.3, y + r * 0.1], [x, y + r * 0.2]], PURPLE[18], 1);
  }) }));
  function scene(f) {
    const tipX = 38, tipY = 6, baseX = 33, baseY = 52;
    part(() => {
      area(tipX - 16, tipY, tipX + 12, baseY + 3, (lx, ly, x, y) => {
        const t = (ly - tipY) / (baseY - tipY);
        if (t < 0 || t > 1.05) return 0;
        const cx = tipX + (baseX - tipX) * t;
        const half = 0.6 + 9.2 * Math.min(1, t);
        const u = (lx - cx) / half;
        if (Math.abs(u) > 1) return 0;
        const q = ly + (lx - cx) * 0.75 + u * u * 2;
        const groove = ((q % 8) + 8) % 8;
        const up = (((ly + f * 40 / N) % 40) + 40) % 40;
        const glow = up < 12;
        const hue = (Math.floor(ly / 4) + Math.floor(f / 4)) % 5;
        if (groove < 1.1) return glow ? (u < 0.3 ? hues[hue] : huesDeep[hue]) : pick(ivory, 0.16 - u * 0.1, x, y);
        if (glow && groove < 3.2) return groove < 2.2 && u < 0.3 ? WHITE : u < 0.55 ? hues[hue] : huesDeep[hue];
        const round = Math.sin((groove - 1.1) / 6.9 * Math.PI);
        let v = 0.42 + round * 0.3 - u * 0.26 - (u * u) * 0.12 + Math.exp(-(u + 0.42) * (u + 0.42) * 24) * 0.2;
        v += (vn(q * 2.2, u * 3) - 0.5) * 0.1;
        // 真珠色のほのかな光
        if (u > 0.62) return pick(PURPLE, v + 0.16, x, y);
        return pick(ivory, v, x, y);
      });
    });
    put(base);
    for (const c of clouds) put(c.L, 0, Math.round(Math.sin(f * TAU / 24 + c.o) * Z));
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 6) % 48) / 48;
      const a = t * TAU * 2 + k * 0.8;
      const y = 50 - t * 42;
      const r = 4 + 12 * t + 3;
      const cx = tipX + (baseX - tipX) * ((y - tipY) / (baseY - tipY));
      const x = cx + Math.cos(a) * r;
      const c = hues[k % 5];
      dot(x, y, c, 3);
      for (let j = 1; j < 4; j++) {
        const b = a - j * 0.16;
        dot(cx + Math.cos(b) * r, y + j * 0.55, huesDeep[k % 5], j < 3 ? 2 : 1);
      }
      if (Math.sin(a) > 0) dot(x, y - 0.6, WHITE, 1);
    }
    if (f % 24 < 12) spark(tipX, tipY, f % 6 < 3 ? 4.6 : 2.6, GOLD[18]);
    else spark(tipX, tipY, 2.4, PURPLE[18]);
    spark(14, 24, (f + 6) % 24 < 12 ? 3.4 : 1.4, PURPLE[18]);
    spark(54, 35, (f + 18) % 24 < 12 ? 3.4 : 1.4, BLUE[19]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return unicorn_horn_hi;
}
]);
