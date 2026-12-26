window.pixelBatch("5461-hi",[
function(){
const human_powered_plane_hi = (() => {
  // 人力飛行機　12fps・48コマ
  const S = 72, DX = 2, DY = -1, ZOOM = 0.97;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const FILM = ramp("5a6490 7f8ab4 a4aecc c6cede e4e9f2 f6f8ff ffffff");
const skinTex = mott(0.09, 0.07);
const tail = layer(L => {
  cap(L, 29, 40, 9, 36, 1.35, 1, tub(STEEL, null, 0.14));
  poly(L, [[7, 37], [4, 25], [9, 25], [14, 36]], lin(FILM, 4, 25, 13, 37, 0.98, 0.66, skinTex));
  for (const y of [28, 31.4, 34.4]) stroke(L, [[4.8 + (y - 25) * 0.1, y], [9 + (y - 25) * 0.42, y - 0.6]], 0.28, 0.28, flat(FILM[5]));
  poly(L, [[4, 38], [15, 35], [18, 37], [8, 41]], lin(FILM, 10, 35, 11, 41, 0.9, 0.55, skinTex));
  stroke(L, [[6, 39], [16, 36.4]], 0.28, 0.28, flat(FILM[5]));
  cap(L, 4.9, 26.6, 8.4, 26.4, 1.15, 1.15, tub(RED, null, 0.06));
  cap(L, 34, 25, 34, 36, 1.25, 1.25, tub(STEEL, null, 0.04));
});
const l = [4, 29], m = [34, 23], r = [63, 14];
const wing = layer(L => {
  poly(L, [[l[0], l[1] - 2], [m[0], m[1] - 4.2], [r[0], r[1] - 1.2], [r[0], r[1] + 1.2], [m[0], m[1] + 3.2], [l[0], l[1] + 2.2]], (lx, ly, x, y) => {
    const base = lx < m[0] ? l[1] + (m[1] - l[1]) * (lx - l[0]) / 30 : m[1] + (r[1] - m[1]) * (lx - m[0]) / 29;
    const d = (ly - base) / 3.4;
    let c = 0.82 - d * 0.34 + skinTex(lx, ly, x, y);
    if (((lx - 4) % 3.3 + 3.3) % 3.3 < 0.55) c -= 0.14;
    if (d < -0.66) c += 0.14;
    return pick(FILM, c, x, y);
  });
  stroke(L, [[l[0], l[1] - 0.9], [m[0], m[1] - 2.3], [r[0], r[1] - 0.3]], 0.3, 0.3, flat(STEEL[10]));
  cap(L, l[0] + 0.4, l[1], l[0] + 3.4, l[1] - 0.5, 1.5, 1.5, tub(RED));
  cap(L, r[0] - 3.4, r[1] + 0.5, r[0] - 0.3, r[1], 1.2, 1.1, tub(RED, null, 0.05));
});
const pod = layer(L => {
  poly(L, [[22, 42], [26, 34], [37, 32], [46, 36], [51, 44], [44, 52], [30, 53], [24, 49]], (lx, ly, x, y) => {
    const u = (lx - 36) / 15, v = (ly - 43) / 11;
    let c = 0.68 - u * 0.1 - v * 0.2 + (u * u + v * v > 0.66 ? (v > 0 ? -0.14 : 0.06) : 0) + mott(0.07, 0.05)(lx, ly, x, y);
    return pick(BLUE, c, x, y);
  });
  poly(L, [[24.4, 41], [27.4, 35], [37, 33.2], [33, 36.4], [27.6, 40]], lin(BLUE, 26, 34, 36, 40, 0.98, 0.8));
  stroke(L, [[24, 48], [30, 52], [44, 51], [50, 45]], 0.7, 0.7, flat(BLUE[5]));
  stroke(L, [[39, 33], [41, 42], [38, 52]], 0.3, 0.3, flat(BLUE[7]));
});
const rim = layer(L => {
  stroke(L, [[24, 41.4], [27, 35], [37, 32.4], [46, 36.4], [50.8, 43.8]], 0.55, 0.55, flat(FILM[14]));
  stroke(L, [[40, 34.4], [44.6, 37.8]], 0.4, 0.4, flat(WHITE));
  stroke(L, [[26, 45], [27, 48]], 0.35, 0.35, flat(WHITE));
}, false);
const pilot = layer(L => {
  cap(L, 31, 39, 33, 45, 2.7, 2.4, tub(RED, mott(0.3, 0.12)));
  ell(L, 32, 36, 3.5, 3.5, sph(SKIN, null, 0.05));
  ell(L, 31.4, 33.8, 4.1, 2.5, sph(GOLD));
  stroke(L, [[30, 32], [33, 35.2]], 0.3, 0.3, flat(RED[5]));
  ell(L, 34.2, 36.2, 0.55, 0.8, flat(BLACK[1]));
});
const wheel = layer(L => {
  cap(L, 33, 53, 33, 56, 0.65, 0.65, tub(STEEL));
  ell(L, 33, 57, 2.7, 2.7, sph(BLACK, null, 0.1));
  ell(L, 33, 57, 1.1, 1.1, sph(STEEL, null, 0.2));
});
const spinner = layer(L => ell(L, 53.5, 41, 3.1, 3.1, sph(STEEL, null, 0.05)));

function scene(f, t, ph) {
  const bob = 2 * Math.sin(ph), by = Math.round(bob * Z) / Z;
  const flex = Math.sin(ph - 0.8) * 1.5;
  const bend = x => -flex * Math.pow(Math.abs(x - 34) / 30, 1.6);
  blit(tail, 0, 0, 0, 0, bob);
  dash(14, 25 + by + bend(14), 32, 39 + by, 1, STEEL[4]);
  dash(55, 18 + by + bend(55), 38, 39 + by, 1, STEEL[4]);
  blitCols(wing, bend, 0, bob);
  blit(pod, 0, 0, 0, 0, bob);
  const a = ph * 3;
  const k1 = [42 + Math.cos(a) * 3, 46 + Math.sin(a) * 3], k2 = [42 - Math.cos(a) * 3, 46 - Math.sin(a) * 3];
  live(L => {
    const P = (x, y) => [x, y + by];
    stroke(L, [P(33, 45), P(39, 43 + Math.sin(a)), P(k2[0], k2[1])], 1.45, 1.1, tub(BLUE, null, -0.3));
    ell(L, k2[0] + 0.6, k2[1] + by, 1.8, 1.1, sph(BLACK, null, 0.1));
  });
  blit(pilot, 0, 0, 0, 0, bob);
  live(L => {
    const P = (x, y) => [x, y + by];
    cap(L, 33, 39 + by, 39, 41 + by, 1.15, 0.9, tub(SKIN));
    stroke(L, [P(33, 46), P(39, 46 - Math.sin(a) * 1.5), P(k1[0], k1[1])], 1.5, 1.15, tub(BLUE, null, -0.16));
    ell(L, k1[0] + 0.6, k1[1] + by, 2, 1.2, sph(BLACK, null, 0.2));
    ell(L, 42, 46 + by, 1.3, 1.3, sph(STEEL));
  });
  blit(rim, 0, 0, 0, 0, bob);
  blit(wheel, 0, 0, 0, 0, bob);
  const sp = ph * 2, tipx = Math.cos(sp) * 8, tipy = Math.sin(sp) * 17;
  live(L => {
    for (const s of [-1, 1]) {
      const mx = 54 + tipx * s * 0.5 + 0.5, my = 41 + by + tipy * s * 0.5, ex = 54 + tipx * s, ey = 41 + by + tipy * s;
      cap(L, 54, 41 + by, mx, my, 0.8, 2.1, tub(WOOD, null, 0.2));
      cap(L, mx, my, ex, ey, 2.1, 0.6, tub(WOOD, null, 0.2));
      cap(L, 54, 41 + by, ex, ey, 0.4, 0.3, flat(CREAM[10]));
      ell(L, ex, ey, 1.1, 1.1, sph(RED, null, 0.1));
    }
  });
  blit(spinner, 0, 0, 0, 0, bob);
  for (let n = 0; n < 3; n++) {
    const x = 30 - ((f + n * 16) % 24), y = 56 + n * 3;
    dash(x - 2, y, x + 1, y, 2, BLUE[9]);
    dash(x + 1, y, x + 4, y, 1, BLUE[12]);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return human_powered_plane_hi;
},
function(){
const encumbered_mark_hi = (() => {
  // 持ち物の重量超過印　12fps・48コマ
  const S = 76, DX = 3, DY = -1, ZOOM = 0.96;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const leather = (lx, ly, x, y) => (vn(x * 0.19, y * 0.19) - 0.5) * 0.15 + (h2(x, y) - 0.5) * 0.08;
const canvasCloth = (lx, ly, x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? 0.04 : -0.04) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.12;
const rect = (L, x, y, w, h, fn) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn);
function stitch(L, pts, c) {
  for (let i = 0; i < pts.length - 1; i += 2) stroke(L, [pts[i], pts[i + 1]], 0.3, 0.3, flat(c));
}
const straps = layer(L => {
  cap(L, 18, 16, 13, 30, 2.1, 2.1, tub(WOOD, leather, -0.04));
  cap(L, 50, 16, 55, 30, 2.1, 2.1, tub(WOOD, leather, -0.04));
});
const roll = layer(L => {
  ell(L, 34, 13, 17, 6, sph(GREEN, canvasCloth, -0.02));
  stroke(L, bez([20, 12], [34, 9.6], [49, 12]), 0.3, 0.3, flat(GREEN[10]));
  stroke(L, bez([21, 16], [34, 18.4], [48, 15.6]), 0.3, 0.3, flat(GREEN[3]));
  ell(L, 19, 13, 3.6, 5.6, sph(GREEN, null, 0.04));
  stroke(L, Array.from({ length: 30 }, (_, i) => { const a = i * 0.42, q = 0.2 + i * 0.026; return [19 + Math.cos(a) * 3 * q, 13 + Math.sin(a) * 4.8 * q]; }), 0.35, 0.35, flat(GREEN[2]));
  for (const x of [27.5, 42.5]) cap(L, x, 7.8, x, 18.4, 1.05, 1.05, tub(CREAM, null, -0.02));
});
function body(sq) {
  return layer(L => {
    ell(L, 34, 28, 19 + sq, 14 - sq * 0.5, sph(WOOD, leather, 0.04));
    ell(L, 34, 32, 17 + sq, 10, (nx, ny, nz, lx, ly, x, y) => pick(WOOD, lt(nx, ny * 0.5, nz) * 0.9 + 0.04 + leather(lx, ly, x, y), x, y));
    stitch(L, Array.from({ length: 24 }, (_, i) => { const a = 0.3 + i * 0.11; return [34 + Math.cos(a) * (15.5 + sq), 31 + Math.sin(a) * 9]; }), CREAM[8]);
    for (const s of [-1, 1]) stroke(L, bez([34 + s * (13 + sq), 36], [34 + s * (8 + sq), 39], [34 + s * 6, 41.6]), 0.3, 0.2, flat(WOOD[3]));
  });
}
const bodies = [0, 1, 2, 3, 4].map(i => body(i / 2));
const flap = layer(L => {
  poly(L, [[18, 22], [23, 17], [45, 17], [50, 22], [47, 29], [34, 32], [21, 29]], cyl(WOOD, 16, 52, leather, 0.08));
  stroke(L, [[20, 27], [34, 30], [48, 27]], 0.6, 0.6, flat(WOOD[3]));
  stitch(L, Array.from({ length: 18 }, (_, i) => [20.4 + i * 1.6, 25.4 + (i < 9 ? i * 0.33 : (17 - i) * 0.33)]), CREAM[12]);
  stroke(L, [[23.4, 18], [44.6, 18]], 0.4, 0.4, flat(WOOD[11]));
  rect(L, 31.6, 27, 5.8, 8.4, lin(GOLD, 32, 27, 37, 36, 0.92, 0.45));
  rect(L, 33, 29.2, 3, 4.2, flat(GOLD[3]));
  cap(L, 34.5, 29.6, 34.5, 32.6, 0.5, 0.5, flat(GOLD[13]));
});
const pocket = layer(L => {
  rect(L, 14, 30, 9.4, 9.4, cyl(WOOD, 13, 25, leather, 0.02));
  rect(L, 14, 30, 9.4, 3.4, lin(WOOD, 14, 30, 16, 34, 0.86, 0.6, leather));
  stitch(L, [[15, 34.8], [16.6, 34.8], [18, 34.8], [19.6, 34.8], [21, 34.8], [22.4, 34.8], [15, 38], [16.6, 38], [18, 38], [19.6, 38], [21, 38], [22.4, 38]], CREAM[7]);
  ell(L, 18.7, 33.2, 1.1, 1.1, sph(GOLD));
});
const gauge = layer(L => {
  ell(L, 21, 58, 14.2, 14.2, (nx, ny, nz, lx, ly, x, y) => (ly > 63 ? 0 : pick(GOLD, lt(nx, ny, nz), x, y)));
  poly(L, [[6, 59], [8, 51], [14, 46], [21, 44], [28, 46], [34, 51], [36, 59], [36, 63], [6, 63]], lin(GOLD, 8, 46, 32, 64, 0.82, 0.32, mott(0.25, 0.08)));
  ell(L, 21, 59, 12.7, 12.7, (nx, ny, nz, lx, ly, x, y) => (ly > 60.4 ? 0 : pick(CREAM, 0.9 - nx * 0.1 - ny * 0.08 - (nx * nx + ny * ny) * 0.16, x, y)));
  rect(L, 7, 60, 29, 3, lin(GOLD, 7, 60, 7, 63.4, 0.66, 0.24));
  for (const [a0, a1, c] of [[1.62, 1.97, RED[8]], [1.05, 1.35, GREEN[9]], [1.37, 1.6, GOLD[9]]]) {
    stroke(L, Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (a0 + (a1 - a0) * i / 8); return [21 + Math.cos(a) * 10.2, 59 + Math.sin(a) * 10.2]; }), 1.5, 1.5, flat(c));
  }
  for (let n = 0; n <= 18; n++) {
    const a = Math.PI + n * Math.PI / 18, q = n % 3 ? 8.2 : 7.2;
    stroke(L, [[21 + Math.cos(a) * q, 59 + Math.sin(a) * q], [21 + Math.cos(a) * 9, 59 + Math.sin(a) * 9]], 0.26, 0.26, flat(BLACK[4]));
  }
  for (const x of [9, 33]) ell(L, x, 61.5, 0.75, 0.75, flat(GOLD[13]));
});
const arrow = layer(L => {
  poly(L, [[45, 43], [55, 43], [55, 51], [62, 51], [50, 62.4], [38, 51], [45, 51]], lin(RED, 42, 43, 56, 62, 0.76, 0.36, mott(0.1, 0.07)));
  poly(L, [[46, 44], [49, 44], [49, 52], [46, 52]], lin(RED, 46, 44, 49, 52, 0.95, 0.74));
  stroke(L, [[40.4, 52], [50, 60.8]], 0.75, 0.75, flat(RED[10]));
  stroke(L, [[50.6, 60.6], [60, 52]], 0.75, 0.75, flat(RED[3]));
  stroke(L, [[53.8, 44.2], [53.8, 52], [59.6, 52]], 0.7, 0.7, flat(RED[4]));
});
const drop = layer(L => {
  ell(L, 30, 31, 2.3, 2.3, sph(BLUE, null, 0.14));
  poly(L, [[28.2, 29.8], [30, 26.4], [31.8, 29.8]], flat(BLUE[9]));
  ell(L, 29.2, 30.2, 0.6, 0.8, flat(WHITE));
});

function scene(f, t, ph) {
  const k = f % 24;
  const press = k < 10 ? (k / 10) * (k / 10) : k < 16 ? 1 : 1 - (k - 16) / 8;
  const dy = press * 5, sq = press * 2;
  blit(straps, 0, 0, 0, 0, dy);
  blit(roll, 0, 0, 0, 0, dy);
  blit(bodies[Math.round(sq * 2)], 0, 0, 0, 0, dy);
  blit(flap, 0, 0, 0, 0, dy);
  blit(pocket, 0, 0, 0, -sq, dy);
  blit(pocket, 0, 0, 0, 32 + sq, dy);
  blit(gauge);
  const na = Math.PI * (1.2 + press * 0.65) + (k >= 10 && k < 16 ? (k & 1) * 0.08 : 0);
  live(L => {
    cap(L, 21, 59, 21 + Math.cos(na) * 11, 59 + Math.sin(na) * 11, 1.3, 0.45, tub(RED, null, -0.06));
    ell(L, 21, 59, 2.5, 2.5, sph(STEEL, null, 0.05));
  });
  blit(arrow, 0, 0, 0, 0, press * 3);
  for (let n = 0; n < 4; n++) {
    const q = ((f + n * 3) % 24) / 24;
    if (q > 0.35 && q < 0.95) {
      const s = n % 2 ? 1 : -1, u = (q - 0.35) / 0.6;
      const x = 34 + s * (19 + u * 8 - (n > 1 ? 4 : 0)), y = 14 + (n > 1 ? -2 : 6) - Math.sin(u * 2.4) * 8 + u * 6;
      blit(drop, -s * 0.5, 30, 30, x - 30, y - 30);
    }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return encumbered_mark_hi;
},
function(){
const loot_mailbox_hi = (() => {
  // 報酬の届く郵便受け　12fps・48コマ
  const S = 70, DX = 0, DY = -1, ZOOM = 0.97;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const enamel = (lx, ly, x, y) => (vn(x * 0.06, y * 0.06) - 0.5) * 0.08;
const wg = (lx, ly, x, y) => (vn(x * 0.55, y * 0.06) - 0.5) * 0.34;
const rect = (L, x, y, w, h, fn) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn);
const post0 = layer(L => {
  rect(L, 22, 44, 9, 19, cyl(WOOD, 21, 32, wg, 0.04));
  stroke(L, bez([25, 49], [24, 55], [25.4, 61]), 0.3, 0.2, flat(WOOD[2]));
  ell(L, 28, 53, 1, 1.5, flat(WOOD[3]));
  poly(L, [[22, 50], [17, 44], [22, 44]], lin(WOOD, 17, 44, 22, 50, 0.8, 0.5));
  poly(L, [[31, 50], [36, 44], [31, 44]], lin(WOOD, 31, 44, 36, 50, 0.4, 0.2));
});
const grass = layer(L => {
  ell(L, 17, 62, 9, 2.6, sph(GREEN, mott(0.3, 0.2), 0.08));
  ell(L, 37, 62, 10.4, 2.6, sph(GREEN, mott(0.3, 0.2), -0.04));
  for (const [x, h] of [[13, 5.4], [19, 4.4], [35, 4], [42, 5.6], [46, 3]]) {
    for (let k = -1; k <= 1; k++) stroke(L, bez([x + k * 0.8, 62], [x + k * 1.2, 59], [x + k * 2.8, 62 - h + Math.abs(k) * 2]), 0.8, 0.25, tub(GREEN, null, 0.14 - k * 0.08));
  }
});
const box = layer(L => {
  rect(L, 7, 27, 30, 18, lin(BLUE, 8, 26, 12, 46, 0.68, 0.34, enamel));
  ell(L, 22, 27, 15, 10, sph(BLUE, enamel, 0.08));
  rect(L, 7, 27, 30, 3.4, lin(BLUE, 7, 27, 7, 31, 0.7, 0.56, enamel));
  stroke(L, bez([10, 23.4], [17, 18.6], [29, 19.6]), 0.75, 0.55, flat(BLUE[12]));
  rect(L, 7, 42, 30, 3, lin(BLUE, 8, 42, 36, 45, 0.3, 0.16));
  for (let x = 10; x < 36; x += 6) { ell(L, x, 43.4, 0.65, 0.65, flat(BLUE[10])); }
});
const front = layer(L => {
  ell(L, 39, 29, 10.4, 11.2, sph(BLUE, enamel, -0.02));
  rect(L, 29, 29, 21.4, 16, lin(BLUE, 30, 28, 50, 46, 0.62, 0.36, enamel));
  stroke(L, [[29.6, 29], [29.6, 44.6]], 0.45, 0.45, flat(BLUE[11]));
});
const hole = layer(L => {
  ell(L, 39, 30, 7.7, 8.7, lin(BLACK, 33, 22, 44, 40, 0, 0.34));
  rect(L, 31.4, 30, 15.2, 13, lin(BLACK, 39, 28, 39, 44, 0.06, 0.34));
});
const glow = layer(L => {
  ell(L, 39, 34, 7.6, 9, (nx, ny, nz, lx, ly, x, y) => {
    const d = Math.hypot(nx, (ly - 40) / 12);
    return pick(GOLD, 1.08 - d * 0.7 + mott(0.14, 0.14)(lx, ly, x, y), x, y);
  });
}, false);
const doorOpen = layer(L => {
  poly(L, [[30, 43], [48, 43], [53.4, 52], [35.4, 52]], lin(BLUE, 36, 42, 46, 53, 0.72, 0.42, enamel));
  poly(L, [[33, 44.8], [46.8, 44.8], [50.2, 50.2], [36.6, 50.2]], lin(BLUE, 38, 44, 45, 51, 0.9, 0.72));
  ell(L, 43.6, 49.4, 1.6, 0.9, sph(GOLD));
});
const doors = Array.from({ length: 7 }, (_, i) => {
  const h = 19 * (1 - i / 7);
  return layer(L => {
    ell(L, 39, 43 - h + 8, 8.2, Math.min(8.2, h * 0.45), sph(BLUE, enamel, 0.14));
    rect(L, 30.8, 43 - h + 8, 16.6, Math.max(0, h - 8), cyl(BLUE, 29, 49, enamel, 0.04));
    stroke(L, bez([33, 43 - h + 8], [39, 43 - h + 1], [45, 43 - h + 8]), 0.35, 0.35, flat(BLUE[10]));
    ell(L, 39, 43 - h * 0.45, 2.3, Math.min(2.3, h * 0.12 + 0.5), sph(GOLD));
  });
});
const flag = layer(L => {
  rect(L, 14, 7, 3.2, 28, cyl(STEEL, 13, 18, null, 0.14));
  rect(L, 16.4, 7, 13, 10.2, lin(RED, 17, 6, 29, 18, 0.8, 0.44, (lx, ly) => Math.sin(lx * 0.95 + ly * 0.3) * 0.08));
  stroke(L, [[18, 9], [27.6, 9]], 0.6, 0.6, flat(RED[11]));
  stroke(L, [[17.4, 16], [29, 16]], 0.6, 0.6, flat(RED[3]));
  ell(L, 15.6, 6.8, 2, 2, sph(GOLD));
});
const pivot = layer(L => { ell(L, 15.5, 34, 3.1, 3.1, sph(GOLD)); ell(L, 15.5, 34, 0.9, 0.9, flat(GOLD[2])); });
const gifts = Array.from({ length: 9 }, (_, i) => {
  const s = 3 + i / 2;
  return layer(L => {
    const x = 30, y = 30;
    rect(L, x - s, y - s + 2, s * 2 + 1, s * 2 - 1, cyl(PURPLE, x - s - 2, x + s + 3, mott(0.2, 0.08), 0.14));
    rect(L, x - s - 1, y - s, s * 2 + 3, 3.6, cyl(PINK, x - s - 3, x + s + 5, null, 0.04));
    rect(L, x - 1, y - s, 3, s * 2 + 1, cyl(GOLD, x - 2, x + 3, null, 0.06));
    for (const d of [-1, 1]) {
      ell(L, x + d * 3.2 + 0.5, y - s - 1.8, 3.1, 2.1, sph(GOLD, null, 0.04));
      ell(L, x + d * 3.2 + 0.5, y - s - 1.6, 1.2, 0.7, flat(GOLD[4]));
    }
    ell(L, x + 0.5, y - s - 1, 1.7, 1.5, sph(GOLD));
  });
});

function scene(f, t, ph) {
  const flagU = f < 6 ? 0 : f < 12 ? (f - 6) / 6 : f < 42 ? 1 : 1 - (f - 42) / 6;
  const openU = f < 12 ? 0 : f < 18 ? (f - 12) / 6 : f < 38 ? 1 : f < 44 ? 1 - (f - 38) / 6 : 0;
  const giftU = f < 16 ? 0 : f < 24 ? (f - 16) / 8 : f < 33 ? 1 : f < 39 ? 1 - (f - 33) / 6 : 0;
  blit(post0);
  blit(grass);
  blit(box);
  blit(front);
  blit(hole);
  if (openU > 0.3) blit(glow);
  if (openU < 1) blit(doors[Math.min(6, Math.floor(openU * 7))]);
  else blit(doorOpen);
  const fa = (1 - flagU) * 1.55;
  const bounce = f >= 12 && f < 18 ? Math.sin((f - 12) * 1.2) * 0.18 : 0;
  blit(flag, fa + bounce, 15, 34);
  blit(pivot);
  if (openU > 0.4) {
    for (let n = 0; n < 9; n++) {
      const a = -1.55 + n * 0.34, len = 4 + (Math.floor(f / 2) + n) % 3 * 2;
      const P = j => [48 + Math.cos(a) * (8 + j), 30 + Math.sin(a) * (10 + j)];
      dash(...P(0), ...P(len * 0.55), 2, GOLD[12]);
      dash(...P(len * 0.55), ...P(len), 1, GOLD[9]);
    }
  }
  if (giftU > 0) at(gifts[Math.round(giftU * 8)], 39 + giftU * 13, 36 - Math.sin(giftU * Math.PI * 0.5) * 17);
  for (let n = 0; n < 5; n++) {
    const q = (t * 2 + n / 5) % 1;
    const x = [42, 58, 50, 34, 60][n], y = [30, 36, 46, 12, 12][n];
    if (openU > 0.2 ? q < 0.7 : n < 2 && q < 0.4) spark(x, y - q * 5, q > 0.2 && q < 0.45 ? 5 : 2, GOLD[10], GOLD[13]);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return loot_mailbox_hi;
},
function(){
const yagura_turret_hi = (() => {
  // 城の隅櫓　12fps・48コマ
  const S = 76, DX = 5, DY = 5, ZOOM = 0.97;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const STONE = ramp("23202e 3a384a 56566c 747a90 969cb0 bcc4d6 e0e4ee", 16);
const TILE = ramp("0f0c18 1d1a2a 2e2a40 45425e 68668a 9a9cba", 16);
const PLASTER = ramp("747a98 9aa0b8 bcc4d6 dde1ec f4f5f9 ffffff");
const plaster = mott(0.13, 0.08);
const stoneTex = (lx, ly, x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.26 + (h2(x, y) - 0.5) * 0.1;
const rect = (L, x, y, w, h, fn) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn);
const base = layer(L => {
  const outline = [[16, 47], [56, 47], [62, 63], [10, 63]];
  poly(L, outline, lin(STONE, 16, 46, 56, 66, 0.3, 0.14));
  let row = 0;
  for (let y = 49; y < 64; y += 4.4) {
    const off = (row++ % 2) * 3.8;
    for (let x = 9 + off; x < 65; x += 7.6) {
      const cx = x + (h2(x | 0, y | 0) - 0.5) * 1.6, shade = (h2(y | 0, x | 0) - 0.5) * 0.3;
      ell(L, cx, y + 0.6, 4.1, 2.5, (nx, ny, nz, lx, ly, px, py) => {
        if (!inPoly(outline, lx, ly)) return 0;
        if (Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4) > 0.82) return STONE[2];
        return pick(STONE, 0.56 + shade - nx * 0.16 - ny * 0.26 + stoneTex(lx, ly, px, py), px, py);
      });
    }
  }
});
const lower = layer(L => {
  rect(L, 19, 36, 35, 11, cyl(PLASTER, 16, 58, plaster, 0.1));
  rect(L, 19, 43.6, 35, 3.6, lin(WOOD, 19, 43.6, 19, 47.2, 0.66, 0.28, streak(0.06, 0.5, 0.2)));
  for (let x = 21; x < 53; x += 4) ell(L, x, 45.4, 0.4, 0.5, flat(WOOD[2]));
  for (const x of [24, 34, 44]) {
    rect(L, x, 38, 4.4, 5, flat(TILE[2]));
    rect(L, x + 0.7, 38.7, 3, 3.6, flat(TILE[6]));
    for (let k = 1; k < 3; k++) stroke(L, [[x + 0.7 + k, 38.7], [x + 0.7 + k, 42.3]], 0.25, 0.25, flat(TILE[1]));
  }
  for (const [x, y] of [[30.6, 40.6], [41.4, 40.4], [50.6, 41]]) poly(L, [[x - 1, y + 0.9], [x, y - 1], [x + 1, y + 0.9]], flat(TILE[2]));
});
function roof(y, hw, top, h) {
  return layer(L => {
    poly(L, [[36 - top, y], [36 + top, y], [36 + hw - 3, y + h - 3], [36 + hw + 2.4, y + h - 4.4], [36 + hw - 1, y + h], [36 - hw + 1, y + h], [36 - hw - 2.4, y + h - 4.4], [36 - hw + 3, y + h - 3]], (lx, ly, x, py) => {
      const v = cl((ly - y) / h, 0, 1), span = top + (hw - top) * v;
      const col = ((lx - 36) / span) * hw / 2.6;
      const q = ((col % 1) + 1) % 1;
      let c = 0.34 + Math.sin(q * Math.PI) * 0.34 - (q > 0.82 ? 0.2 : 0) - (lx - 36) / hw * 0.1;
      if ((ly - y) % 2.2 < 0.45) c -= 0.14;
      return pick(TILE, c, x, py);
    });
    cap(L, 36 - top, y + 0.2, 36 + top, y + 0.2, 1, 1, tub(TILE, null, 0.16));
    for (const s of [-1, 1]) stroke(L, bez([36 + s * top, y], [36 + s * (hw - 3), y + h - 2.4], [36 + s * (hw + 2), y + h - 4]), 0.75, 0.55, tub(TILE, null, 0.22));
    for (let x = 36 - hw + 2; x <= 36 + hw - 1; x += 2.7) ell(L, x, y + h - 0.6, 0.95, 0.95, sph(TILE, null, 0.24));
    rect(L, 36 - hw + 2, y + h + 0.2, hw * 2 - 4, 1.1, flat(PLASTER[11]));
  });
}
const roofLow = roof(30, 23, 14, 7);
const upper = layer(L => {
  rect(L, 24, 22, 25, 9, cyl(PLASTER, 20, 52, plaster, 0.08));
  for (const x of [28, 35, 42]) {
    rect(L, x, 24, 3.4, 5.2, flat(TILE[2]));
    rect(L, x + 0.6, 24.6, 2.2, 4, flat(TILE[6]));
    stroke(L, [[x, 26.6], [x + 3.4, 26.6]], 0.35, 0.35, flat(WOOD[6]));
  }
});
const roofTop = roof(14, 19, 8, 8);
const gable = layer(L => {
  poly(L, [[28, 22], [36, 17], [44, 22]], lin(PLASTER, 31, 17, 42, 23, 0.96, 0.62, plaster));
  poly(L, [[33, 21.4], [36, 19.4], [39, 21.4]], flat(PLASTER[4]));
  ell(L, 36, 19.6, 1, 1.1, sph(GOLD));
  stroke(L, [[26.6, 23], [36, 16], [45.4, 23]], 1, 1, tub(TILE, null, 0.14));
});
const fish = layer(L => {
  for (const s of [-1, 1]) {
    const x = 36 + s * 8;
    stroke(L, bez([x - s * 2.6, 13.6], [x + s * 2.4, 13.8], [x + s * 1.6, 9]), 1.8, 0.7, tub(GOLD));
    poly(L, [[x + s * 1.6, 9.8], [x + s * 0.2, 7.6], [x + s * 3.4, 8.4]], flat(GOLD[10]));
    ell(L, x - s * 1.8, 12.8, 0.45, 0.45, flat(GOLD[0]));
  }
});
const branch = layer(L => {
  const bark = (lx, ly, x, y) => (vn(x * 0.4, y * 0.4) - 0.5) * 0.32;
  stroke(L, bez([3, 40], [8, 29], [16, 27]), 1.9, 1, tub(WOOD, bark, -0.08));
  stroke(L, [[7, 34], [10, 39]], 1.05, 0.75, tub(WOOD, bark, -0.1));
});
const clusters = [[9, 27, 7], [15, 23, 6], [9, 42, 6]].map(([x, y, rx]) => ({
  y,
  L: layer(L => {
    ell(L, x, y, rx, 3.7, sph(GREEN, mott(0.35, 0.18), -0.1));
    for (let n = 0; n < rx * 7; n++) {
      const a = n * 2.4, q = Math.sqrt(n / (rx * 7));
      const px = x + Math.cos(a) * q * (rx - 0.6), py = y + Math.sin(a) * q * 2.9 + 0.5;
      stroke(L, [[px, py], [px + Math.cos(a) * 0.7, py - 1.5]], 0.3, 0.2, flat(GREEN[cl(Math.round(7 - (py - y) * 1.8 - (px - x) * 0.3), 3, 12)]));
    }
  })
}));
function bird(dir, wing, peck) {
  return layer(L => {
    const bx = 30, by = 30;
    poly(L, [[bx - dir * 2, by], [bx - dir * 7.4, by - 1.4], [bx - dir * 6.4, by + 2]], flat(BLUE[4]));
    ell(L, bx, by, 4.1, 3.1, sph(BLUE, null, 0.1));
    ell(L, bx + dir * 0.6, by + 1.3, 2.6, 1.5, sph(CREAM, null, 0.08));
    ell(L, bx + dir * 3, by - 2 + peck * 2, 2.7, 2.5, sph(BLUE, null, 0.2));
    poly(L, [[bx + dir * 5, by - 2.8 + peck * 2.6], [bx + dir * 7.6, by - 1.8 + peck * 3], [bx + dir * 5, by - 1 + peck * 2.6]], flat(GOLD[9]));
    ell(L, bx + dir * 3.8, by - 2.6 + peck * 2, 0.6, 0.6, flat(BLACK[1]));
    if (wing) {
      poly(L, [[bx - 2.4, by], [bx + 2.4, by - 0.4], [bx - dir * 2.4, by + wing]], lin(BLUE, bx, by, bx - dir * 2, by + wing, 0.66, 0.34));
    } else {
      cap(L, bx - 2, by - 0.2, bx + 1, by + 1, 1.2, 0.6, tub(BLUE, null, -0.14));
      for (const d of [-1, 2]) stroke(L, [[bx + d, by + 2.6], [bx + d, by + 3.8]], 0.35, 0.35, flat(ORANGE[7]));
    }
  });
}
const birds = {};
for (const dir of [-1, 1]) for (const [w, p] of [[-4.6, 0], [2.4, 0], [0, 0], [0, 1]]) birds[dir + "," + w + "," + p] = bird(dir, w, p);

function scene(f, t, ph) {
  const sway = Math.sin(ph * 2) * 1.2;
  blit(base);
  blit(lower);
  blit(roofLow);
  blit(upper);
  blit(roofTop);
  blit(gable);
  blit(fish);
  blitRows(branch, ly => (ly < 36 ? 0 : sway * 0.4 * cl((ly - 36) / 4, 0, 1)));
  for (const c of clusters) blit(c.L, 0, 0, 0, sway * (c.y < 30 ? 1 : 0.6), 0);
  let bx, by, fly = false;
  if (f < 20) { bx = 43; by = 11; }
  else {
    const q = (f - 20) / 28;
    bx = 43 + Math.sin(q * TAU) * 15;
    by = 11 - Math.sin(q * Math.PI) * 5;
    fly = true;
  }
  const dir = f >= 27 && f < 41 ? -1 : 1;
  const wing = fly ? (f % 4 < 2 ? -4.6 : 2.4) : 0;
  const peck = !fly && f > 6 && f < 12 ? 1 : 0;
  at(birds[dir + "," + wing + "," + peck], bx, by);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return yagura_turret_hi;
},
function(){
const salt_boiling_hut_hi = (() => {
  // 藻塩焼きの製塩小屋　12fps・48コマ
  const S = 74, DX = 3, DY = 2, ZOOM = 0.97;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const THATCH = ramp("321a08 5e3a10 8a5c18 b88a28 ddb23c f6d864 fff0a8", 18);
const CLAY = ramp("321410 5e2c1c 8a4a34 ac6a50 c8947a e4c0a4");
const SEA = BLUE;
const sand = (lx, ly, x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.14 + (h2(x, y) - 0.5) * 0.14;
const rect = (L, x, y, w, h, fn) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn);
const ground = layer(L => {
  rect(L, 3, 55, 62, 8, lin(CREAM, 3, 55, 6, 63, 0.66, 0.4, sand));
  for (let x = 6; x < 62; x += 5) ell(L, x, 57 + (x % 3) * 1.6, 0.9, 0.6, sph(CREAM, null, -0.14));
});
const waves = [-2, -1, 0, 1, 2].map(wav => layer(L => {
  poly(L, [[3, 59], [9 + wav, 57.8], [15 + wav, 61], [24 + wav, 59.8], [30 + wav, 63.8], [3, 63.8]], lin(SEA, 8, 57, 14, 65, 0.62, 0.32, mott(0.12, 0.14)));
  stroke(L, [[3.4, 59], [9 + wav, 58], [15 + wav, 61], [24 + wav, 60], [30 + wav, 63]], 0.7, 0.6, flat(SEA[13]));
  stroke(L, bez([5, 62], [8 + wav, 61], [11 + wav, 62.4]), 0.35, 0.35, flat(SEA[10]));
  for (const [x, y] of [[13, 59], [22, 62], [7, 57.6]]) ell(L, x + wav, y, 0.5, 0.45, flat(WHITE));
}));
const house = layer(L => {
  rect(L, 8, 26, 44, 30, lin(WOOD, 30, 26, 30, 56, 0.06, 0.28, (lx, ly, x, y) => (vn(x * 0.5, y * 0.06) - 0.5) * 0.14));
  for (let x = 12; x < 50; x += 6) rect(L, x, 27, 0.8, 29, flat(WOOD[1]));
  for (const x of [6, 50]) {
    rect(L, x, 27, 4.2, 30, cyl(WOOD, x - 1, x + 5.4, (lx, ly, px, py) => (vn(px * 0.6, py * 0.05) - 0.5) * 0.3, 0.06));
    for (const y of [32, 33.6]) stroke(L, [[x, y], [x + 4.2, y + 0.6]], 0.35, 0.35, flat(THATCH[10]));
  }
});
const roof = layer(L => {
  const thatch = (lx, ly, x, y) => {
    const a = Math.atan2(lx - 30, ly + 8);
    let c = 0.6 - (lx - 30) / 90 + (vn(a * 46, (ly + Math.abs(lx - 30) * 0.3) * 0.12) - 0.5) * 0.66 + (h2(x, y) - 0.5) * 0.08;
    if (ly > 19.4 && ly < 20.8) c -= 0.22;
    if (ly > 29) c -= 0.14;
    return pick(THATCH, c, x, y);
  };
  poly(L, [[22, 9], [38, 9], [58, 28], [53, 31], [7, 31], [2, 28]], thatch);
  for (let x = 4; x < 57; x += 3.2) {
    const len = 3.4 + h2(x | 0, 5) * 2.6;
    poly(L, [[x, 29], [x + 1.6, 29 + len], [x + 3.2, 29]], thatch);
  }
  stroke(L, [[10, 22.6], [30, 20.4], [50, 22.6]], 0.7, 0.7, tub(WOOD, null, -0.06));
  for (let x = 12; x < 52; x += 6) stroke(L, [[x, 21], [x + 1.4, 23.6]], 0.4, 0.4, flat(THATCH[13]));
});
const ridge = layer(L => {
  cap(L, 21, 8.4, 39, 8.4, 2.3, 2.3, tub(THATCH, streak(0.6, 0.1, 0.34), -0.18));
  for (const x of [24, 30, 36]) cap(L, x, 5.8, x + 1, 11.2, 0.85, 0.85, tub(WOOD));
});
const stove = layer(L => {
  poly(L, [[11, 46], [43, 46], [46, 59], [9, 59]], cyl(CLAY, 7, 49, mott(0.16, 0.2), 0.04));
  for (let y = 49.6, row = 0; y < 58; y += 4.2, row++) {
    stroke(L, [[10.4, y], [44.6, y]], 0.3, 0.3, flat(CLAY[3]));
    for (let x = 14 + row % 2 * 4; x < 42; x += 8) stroke(L, [[x, y], [x, y + 3.8]], 0.3, 0.3, flat(CLAY[3]));
  }
  ell(L, 27, 56, 7.2, 7.2, (nx, ny, nz, lx, ly, x, y) => (ly > 58.6 ? 0 : pick(BLACK, 0.05 + (1 - nz) * 0.2, x, y)));
});
const fires = Array.from({ length: 8 }, (_, i) => layer(L => {
  const ph = i / 8 * TAU;
  for (let n = -2; n <= 2; n++) {
    const h = 4 + Math.abs(Math.sin(ph + n * 2)) * 4 - Math.abs(n), x = 27 + n * 3;
    poly(L, [[x - 2.6, 58], [x - 1.4, 58 - h * 0.55], [x + Math.sin(ph * 2 + n), 57 - h], [x + 1.6, 58 - h * 0.45], [x + 2.6, 58]], lin(ORANGE, x, 58, x, 57 - h, 0.82, 0.42));
  }
  ell(L, 27, 57, 3.8, 2.6, sph(GOLD, null, 0.3));
}, false));
const pan = layer(L => {
  ell(L, 27, 45.2, 20.2, 5.6, cyl(STEEL, 5, 49, mott(0.2, 0.1), -0.14));
  ell(L, 27, 43.8, 19, 4.3, lin(STEEL, 9, 40, 45, 48, 0.86, 0.5));
  ell(L, 27, 43.6, 17.4, 3.5, flat(BLACK[5]));
  ell(L, 27, 44.2, 16.2, 3, lin(SEA, 14, 42, 40, 47, 0.9, 0.74, mott(0.22, 0.14)));
  for (const x of [8.8, 45.2]) ell(L, x, 44.6, 0.7, 0.7, flat(STEEL[13]));
});
const salt = layer(L => {
  const grains = (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.14 + (vn(x * 0.25, y * 0.25) - 0.5) * 0.14;
  ell(L, 54, 59.4, 11.2, 3.2, sph(STEAM, grains, 0.2));
  poly(L, [[43, 59.4], [52, 44], [55, 42.6], [58, 45], [65, 59.4]], (lx, ly, x, y) => {
    const n = (lx - 54.6) / ((ly - 40) * 0.6);
    return pick(STEAM, 0.86 - n * 0.3 + grains(lx, ly, x, y), x, y);
  });
  stroke(L, [[52.6, 45], [47, 55]], 0.4, 0.3, flat(WHITE));
});
const puffs = puffSet(2, 6, 10, STEAM);

function scene(f, t, ph) {
  blit(ground);
  blit(waves[cl(Math.round(Math.sin(ph * 2) * 2), -2, 2) + 2]);
  blit(house);
  blit(roof);
  blit(ridge);
  blit(stove);
  blit(fires[(f * 4 / 6 | 0) % 8]);
  blit(pan);
  for (let n = 0; n < 4; n++) {
    const x = 15 + n * 8 + ((f + n * 5) % 12 < 6 ? 1 : 0);
    if ((f + n * 7) % 12 < 8) { disc(x, 43.6 + n % 2, 1.5, WHITE); disc(x + 1.6, 43.6 + n % 2, 0.5, SEA[13]); }
  }
  for (let n = 0; n < 6; n++) {
    const q = (t * 2 + n / 6) % 1;
    const x = 18 + (n * 7) % 20 + Math.sin(q * 5 + n) * 3, y = 41 - q * 33;
    const r = 2.2 + Math.sin(q * Math.PI) * 3.4;
    if (q < 0.92) {
      at(puffs[cl(Math.round((r - 2) / 4 * 9), 0, 9)], x, y);
      at(puffs[cl(Math.round((r * 0.6 - 2) / 4 * 9), 0, 9)], x + r * 0.75, y + r * 0.3);
    }
  }
  blit(salt);
  const sp = Math.floor(f / 8) % 3;
  spark([52, 59, 49][sp], [47, 53, 56][sp], f % 8 > 1 && f % 8 < 6 ? 6 : 2, SEA[9]);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return salt_boiling_hut_hi;
},
function(){
const fuchsia_flower_hi = (() => {
  // 吊り咲きのフクシア　12fps・48コマ
  const S = 76, DX = 3, DY = 8, ZOOM = 0.97;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const CRIMSON = ramp("2c0418 640a2a a4123a d61e48 f4405c ff7e88 ffc4c8", 18);
const VIOLET = ramp("1c0832 34125a 56208a 7e34ae a852c4 d88ae0 f4ccf4", 18);
const petalTex = (lx, ly, x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.1 + (h2(x, y) - 0.5) * 0.04;
function leaf(x, y, a, len) {
  const c = Math.cos(a), s = Math.sin(a);
  const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  return layer(L => {
    const top = [P(0, 0), P(len * 0.2, -len * 0.23), P(len * 0.4, -len * 0.31), P(len * 0.75, -len * 0.21), P(len, 0)];
    poly(L, top.concat([P(len * 0.66, len * 0.27), P(len * 0.32, len * 0.27)]), (lx, ly, px, py) => {
      const u = (lx - x) * c + (ly - y) * s, v = -(lx - x) * s + (ly - y) * c;
      let k = (v < 0 ? 0.72 : 0.48) + u / len * 0.12 + petalTex(lx, ly, px, py);
      if (((u - Math.abs(v) * 1.4 + 60) % 3.2) < 0.55) k += v < 0 ? -0.14 : 0.14;
      return pick(GREEN, k, px, py);
    });
    stroke(L, [P(0, 0), P(len * 0.86, 0)], 0.45, 0.25, flat(GREEN[12]));
  });
}
const leaves = [[10, 11, 1.9, 1, 14], [30, 6, 2.6, -1, 12], [46, 10, -0.35, 2, 15], [52, 13, 0.9, -1, 12]].map(([x, y, a, w, len]) => ({ x, y, w, L: leaf(x, y, a, len) }));
const branch = layer(L => {
  const bark = (lx, ly, x, y) => (vn(x * 0.35, y * 0.35) - 0.5) * 0.28;
  stroke(L, bez([4, 14], [22, 2], [42, 9], 20), 2.1, 1.5, tub(WOOD, bark, -0.04));
  stroke(L, bez([42, 9], [52, 11], [59, 17]), 1.5, 0.9, tub(WOOD, bark, -0.04));
  stroke(L, bez([6, 12.4], [22, 1.6], [40, 7.8], 20), 0.35, 0.3, flat(WOOD[11]));
});
function flower(x, y, s, stem) {
  const y0 = y + stem;
  const P = (dx, dy) => [x + dx * s, y0 + dy * s];
  const poly2 = (L, pts, fn) => poly(L, pts.map(q => P(q[0], q[1])), fn);
  const vein = (L, a, b, c, col, r = 0.32) => stroke(L, bez(P(...a), P(...b), P(...c)), r, r * 0.6, flat(col));
  const stamens = layer(L => {
    for (const [dx, dy] of [[-6, 27], [0, 31.4], [6, 27]]) {
      stroke(L, bez(P(dx * 0.2, 12), P(dx * 0.5, 20), P(dx, dy)), 0.45, 0.45, flat(PINK[7]));
      ell(L, x + dx * s, y0 + dy * s, 1.5, 1.9, sph(GOLD, null, 0.08));
    }
  });
  const skirt = layer(L => {
    poly2(L, [[-4, 8], [4, 8], [9, 17], [8.4, 20.4], [6, 21], [4, 18.6], [2, 21.6], [0, 23], [-2, 21.6], [-4, 18.6], [-6, 21], [-8.4, 20.4], [-9, 17]], cyl(VIOLET, x - 11 * s, x + 11 * s, petalTex, 0.04));
    vein(L, [-3, 9], [-7, 13], [-6.6, 19], VIOLET[13], 0.5);
    vein(L, [0, 11], [-0.6, 16], [0, 21.6], VIOLET[3]);
    vein(L, [3, 9], [6, 13], [5.4, 18.4], VIOLET[4]);
    vein(L, [-1.6, 12], [-3.4, 15], [-3, 18], VIOLET[11]);
  });
  const sepals = layer(L => {
    poly2(L, [[-2, 6], [-9, 8], [-13, 6], [-15.4, 1.8], [-12.6, 9], [-11, 14], [-4, 12]], lin(CRIMSON, ...P(-13, 3), ...P(-4, 13), 0.82, 0.42, petalTex));
    poly2(L, [[2, 6], [9, 8], [13, 6], [15.4, 1.8], [12.6, 9], [11, 14], [4, 12]], lin(CRIMSON, ...P(4, 6), ...P(13, 12), 0.62, 0.28, petalTex));
    vein(L, [-3, 8], [-10, 11], [-14, 3.6], CRIMSON[14]);
    vein(L, [3, 8], [10, 10.6], [14, 3.8], CRIMSON[11]);
  });
  const inner = layer(L => {
    poly2(L, [[-4, 6], [4, 6], [3.4, 12.4], [0, 17], [-3.4, 12.4]], cyl(CRIMSON, x - 5 * s, x + 5 * s, petalTex));
    vein(L, [-1.6, 7], [-2, 11], [-0.4, 15], CRIMSON[13]);
  });
  const bulb = layer(L => {
    cap(L, x, y, x, y0 + s, 0.65, 0.65, tub(GREEN, null, 0.02));
    ell(L, x, y0 + 4 * s, 3 * s + 0.4, 3.6 * s + 0.4, sph(CRIMSON, petalTex));
    ell(L, x - 1.1 * s, y0 + 2.6 * s, 0.7, 0.9, flat(CRIMSON[16]));
    ell(L, x, y0 + 0.8 * s, 1.6, 1.2, sph(GREEN));
  });
  return [bulb, stamens, skirt, sepals, inner];
}
const fA = flower(18, 10, 0.85, 8), fB = flower(43, 9, 1.15, 10);
const budL = layer(L => {
  cap(L, 59, 17, 59, 24, 0.55, 0.55, tub(GREEN, null, 0.05));
  ell(L, 59, 30, 3.1, 6.1, sph(CRIMSON, petalTex));
  stroke(L, bez([59, 25.6], [56.6, 30], [59, 35.6]), 0.3, 0.2, flat(CRIMSON[4]));
  stroke(L, bez([59, 25.6], [61.4, 30], [59.2, 35.6]), 0.3, 0.2, flat(CRIMSON[3]));
  ell(L, 59, 24.2, 1.9, 2.1, sph(GREEN, null, 0.08));
  ell(L, 59, 36.8, 0.8, 1, flat(VIOLET[9]));
});

function scene(f, t, ph) {
  const wind = Math.sin(ph) * 0.05;
  blit(branch);
  for (const l of leaves) blit(l.L, wind * l.w, l.x, l.y);
  const a1 = 0.2 * Math.sin(ph * 2) + 0.05, a2 = 0.2 * Math.sin(ph * 2 - 1.6) - 0.04;
  for (const L of fA) blit(L, a1, 18, 10);
  for (const L of fB) blit(L, a2, 43, 9);
  blit(budL, 0.3 * Math.sin(ph * 2 - 2.8), 59, 17);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return fuchsia_flower_hi;
},
function(){
const cordyceps_fungus_hi = (() => {
  // 冬虫夏草　12fps・48コマ
  const S = 72, DX = 2, DY = 2, ZOOM = 0.97;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const SOIL = ramp("170a0a 2c1410 462418 663a24 8a5432 ac7446", 16);
const FUNGUS = ramp("5a1c04 9a3c0a d0620e f68a1c ffae34 ffd066 ffeaa8", 18);
const HUSK = ramp("301808 5a3410 8a581e b4802e d8a850 f0d088 fff0c0", 16);
const clod = (lx, ly, x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.44 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.22 + (h2(x, y) > 0.96 ? 0.22 : 0);
const soil = layer(L => {
  poly(L, [[4, 51], [10, 45], [22, 43], [34, 45], [46, 42], [57, 45], [64, 52], [62, 60], [52, 64], [16, 64], [6, 60]], lin(SOIL, 30, 46, 34, 66, 0.52, 0.2, clod));
  poly(L, [[4, 51], [10, 45], [22, 43], [34, 45], [46, 42], [57, 45], [64, 52], [48, 47.4], [28, 49.4], [14, 48]], lin(SOIL, 20, 42, 40, 51, 0.82, 0.6, clod));
  for (let n = 0; n < 26; n++) {
    const x = 9 + (n * 17) % 52, y = 48 + (n * 7) % 15;
    ell(L, x, y, 0.9 + n % 3 * 0.35, 0.7 + n % 2 * 0.3, sph(SOIL, null, n % 3 ? -0.02 : 0.18));
  }
  for (const [x, y, rx] of [[13, 57, 3.2], [56, 56, 2.7]]) ell(L, x, y, rx, 2.1, sph(CREAM, mott(0.4, 0.2), -0.12));
});
const hollow = layer(L => ell(L, 31, 55, 22.4, 7.7, lin(SOIL, 20, 48, 40, 62, 0.06, 0.3, clod)));
const husk = layer(L => {
  for (let n = 0; n < 7; n++) {
    const x = 14 + n * 5.3, y = 56 - Math.sin(n / 6 * Math.PI) * 2;
    const r = 3.8 + Math.sin((n + 0.5) / 7 * Math.PI) * 2;
    for (const d of [-1.6, 1.6]) stroke(L, [[x + d, y + r - 1], [x + d * 1.5, y + r + 1], [x + d * 2.4, y + r + 1.2]], 0.55, 0.3, flat(HUSK[9]));
    const seg = layer(M => {
      ell(M, x, y, 4.1, r, sph(HUSK, mott(0.3, 0.18), -0.02));
      stroke(M, bez([x + 1.4, y - r * 0.8], [x + 3.4, y], [x + 1.4, y + r * 0.8]), 0.35, 0.35, flat(HUSK[3]));
      ell(M, x + 0.8, y + 1.2, 0.6, 0.7, flat(HUSK[1]));
    });
    for (let i = 0; i < size * size; i++) if (seg.d[i]) L.d[i] = seg.d[i];
  }
}, false);
const head0 = layer(L => {
  ell(L, 49, 54, 5.7, 5.2, sph(HUSK, mott(0.3, 0.16), 0.04));
  ell(L, 51, 53, 2.1, 2.1, flat(BLACK[2]));
  ell(L, 50.3, 52.2, 0.7, 0.7, flat(WHITE));
  stroke(L, bez([53, 53], [59, 52], [60, 47.6]), 0.55, 0.35, flat(HUSK[11]));
  stroke(L, bez([52.6, 56], [57, 57], [60.4, 54.6]), 0.5, 0.3, flat(HUSK[9]));
});
const grass = layer(L => {
  for (const [x, y] of [[9, 46], [58, 46]]) {
    for (const [dx, h, b] of [[-3.6, 7, -0.06], [0, 9.6, 0.14], [4.4, 6, -0.14]]) {
      poly(L, [[x + dx * 0.4 - 1.3, y], [x + dx, y - h], [x + dx * 0.4 + 1.3, y]], lin(GREEN, x, y, x + dx, y - h, 0.42 + b, 0.8 + b));
      stroke(L, [[x + dx * 0.4, y], [x + dx * 0.9, y - h * 0.82]], 0.25, 0.2, flat(GREEN[11]));
    }
  }
});
const flesh = (lx, ly, x, y, u) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.14 : 0);
function club(L, x, y, rx, ry, a) {
  const c = Math.cos(a), s = Math.sin(a);
  cap(L, x + s * (ry - rx), y - c * (ry - rx), x - s * (ry - rx), y + c * (ry - rx), rx * 0.95, rx * 0.8, tub(FUNGUS, flesh, 0.04));
  for (let n = 0; n < rx * ry * 0.9; n++) {
    const an = n * 2.4, q = Math.sqrt((n + 0.5) / (rx * ry * 0.9)) * 0.86;
    const u = Math.cos(an) * q * rx, v = Math.sin(an) * q * ry;
    ell(L, x + u * c - v * s, y + u * s + v * c, 0.5, 0.5, flat(FUNGUS[u + v < 0 ? 16 : 6]));
  }
}

function scene(f, t, ph) {
  blit(soil);
  blit(hollow);
  blit(husk);
  blit(head0);
  const gr = (1 - Math.cos(ph)) / 2;
  const tip = [34 + Math.sin(ph) * 2, 22 - gr * 12];
  live(L => stroke(L, bez([47, 51], [31, 40], tip, 14), 1.75, 2.25, tub(FUNGUS, flesh, -0.04)));
  live(L => club(L, tip[0], tip[1], 4.3, 8.1, -0.1 + Math.sin(ph) * 0.05));
  live(L => {
    const e = [53 + Math.sin(ph + 1), 27];
    stroke(L, bez([49, 50], [59, 42], e, 10), 1.45, 1.6, tub(FUNGUS, flesh, -0.08));
    club(L, e[0], e[1], 2.9, 5.1, 0.08);
  });
  live(L => {
    const e = [19 - Math.sin(ph), 31 - gr * 3];
    stroke(L, bez([46, 52], [23, 48], e, 12), 1.35, 1.55, tub(FUNGUS, flesh, -0.02));
    club(L, e[0], e[1], 2.7, 4.5, -0.2);
  });
  blit(grass);
  for (let n = 0; n < 14; n++) {
    const q = (t + n / 14) % 1;
    const s = n % 2 ? 1 : -1;
    const x = tip[0] + s * (5 + q * 16) + Math.sin(q * 8 + n) * 2;
    const y = tip[1] - 4 - Math.sin(q * 2.6) * 7 + q * q * 12;
    disc(x, y, q < 0.55 ? 2 : 1, GOLD[q < 0.55 ? 8 : 7]);
    if (q < 0.55) disc(x - 0.3, y - 0.3, 1, GOLD[13]);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return cordyceps_fungus_hi;
},
function(){
const jinbaori_hi = (() => {
  // 戦装束の陣羽織　12fps・48コマ
  const S = 68, DX = -1, DY = 1, ZOOM = 0.98;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const BROCADE = ramp("2e0412 640a1c a0142a d02432 ec3d3c ff7a62 ffb8a0", 18);
const weave = (lx, ly, x, y) => (((x + y) % 4 < 2) ? 0.025 : -0.025) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.07;
const fur = (lx, ly, x, y) => (vn(x * 0.42, y * 0.3) - 0.5) * 0.34 + (h2(x, y) - 0.5) * 0.1;
const hanger = layer(L => {
  cap(L, 34, 5.6, 34, 12, 1.25, 1.25, tub(WOOD));
  cap(L, 20, 9, 48, 9, 1.5, 1.5, tub(WOOD, streak(0.05, 0.7, 0.3), 0.04));
  for (const x of [19, 49]) ell(L, x, 9, 2.3, 2.3, sph(GOLD));
});
function sleeve(s) {
  return layer(L => {
    poly(L, [[34 + s * 11, 11], [34 + s * 28, 13], [34 + s * 24, 23], [34 + s * 17, 29], [34 + s * 12, 30]], lin(BROCADE, 34 + s * 14, 10, 34 + s * 24, 28, s < 0 ? 0.72 : 0.46, s < 0 ? 0.5 : 0.28, weave));
    stroke(L, [[34 + s * 27, 14], [34 + s * 23, 22], [34 + s * 16, 28]], 1.6, 1.6, tub(BLACK, weave, 0.04));
    stroke(L, [[34 + s * 25, 14], [34 + s * 21.6, 21], [34 + s * 15, 26.6]], 0.45, 0.45, flat(GOLD[10]));
    stroke(L, [[34 + s * 13, 12], [34 + s * 27, 13]], 0.65, 0.65, tub(GOLD, null, 0.14));
  });
}
const sleeves = [sleeve(-1), sleeve(1)];
const crest = layer(L => {
  ell(L, 34, 39, 11.3, 11.3, sph(GOLD, null, -0.02));
  ell(L, 34, 39, 9.2, 9.2, flat(GOLD[3]));
  ell(L, 34, 39, 8.5, 8.5, (nx, ny, nz, lx, ly, x, y) => pick(GOLD, 0.66 - nx * 0.14 - ny * 0.2 + Math.sin(Math.atan2(ny, nx) * 24) * 0.04, x, y));
  stroke(L, Array.from({ length: 33 }, (_, i) => [34 + Math.cos(i * TAU / 32) * 6.8, 39 + Math.sin(i * TAU / 32) * 6.8]), 0.32, 0.32, flat(GOLD[5]));
  for (let k = 0; k < 24; k++) ell(L, 34 + Math.cos(k * TAU / 24) * 10.2, 39 + Math.sin(k * TAU / 24) * 10.2, 0.4, 0.4, flat(GOLD[13]));
});
const collar = layer(L => {
  const tuft = (x, y, rx, ry) => {
    const t = layer(M => ell(M, x, y, rx, ry, sph(STEAM, fur, 0.26)));
    for (let i = 0; i < size * size; i++) if (t.d[i]) L.d[i] = t.d[i];
  };
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) tuft(34 + s * (12 - k * 2), 11 + k * 3.4, 4 - k * 0.2, 3.5);
  for (let x = 24; x <= 44; x += 5) tuft(x, 11, 3.8, 3.1);
}, false);
const neck = layer(L => {
  poly(L, [[27, 13], [41, 13], [34, 24]], lin(BLACK, 30, 13, 38, 24, 0.34, 0.06, weave));
  stroke(L, [[28, 13], [34, 22]], 0.85, 0.85, tub(GOLD, null, 0.12));
  stroke(L, [[40, 13], [34, 22]], 0.85, 0.85, tub(GOLD, null, -0.08));
});

function scene(f, t, ph) {
  const wv = i => Math.sin(ph * 2 - i * 0.9);
  const hem = [];
  for (let i = 0; i <= 8; i++) hem.push([10 + i * 6 + wv(i) * 1.6, 58 + wv(i) * 2.6]);
  blit(hanger);
  live(L => {
    const hemY = x => {
      let i = 0;
      while (i < 7 && x > hem[i + 1][0]) i++;
      return hem[i][1] + (hem[i + 1][1] - hem[i][1]) * cl((x - hem[i][0]) / (hem[i + 1][0] - hem[i][0]), 0, 1);
    };
    const outline = [[22, 12], [46, 12], [48, 32], hem[8]].concat(hem.slice(0, 8).reverse(), [[20, 32]]);
    poly(L, outline, (lx, ly, x, y) => {
      const spread = cl((ly - 26) / 34, 0, 1);
      const idx = (lx - 34) / (7 + spread * 17) * 4 + 4;
      const fold = Math.sin(idx * 2.1 - ph * 2) * 0.2 * spread;
      let c = 0.55 - (lx - 34) / 80 + fold + weave(lx, ly, x, y);
      const d = hemY(lx) - ly;
      if (Math.abs(d - 4) < 1.7) {
        const saw = Math.abs((((lx - 10) / 3) % 2) - 1);
        return Math.abs(d - 4) < saw * 1.6 ? pick(GOLD, 0.66 + fold, x, y) : pick(BLACK, 0.2 + fold, x, y);
      }
      if (Math.abs(d - 6.6) < 0.55) return pick(GOLD, 0.72 + fold, x, y);
      if (d < 1.1) return pick(GOLD, 0.45 + fold, x, y);
      // 小さな菱の地紋
      if (ly > 28 && d > 8 && Math.abs(((lx + ly) % 7) - 3.5) < 0.6 && Math.abs((((lx - ly) % 7 + 7) % 7) - 3.5) < 0.6) c += 0.22;
      return pick(BROCADE, c, x, y);
    });
  });
  blitCols(sleeves[0], x => wv(-2) * cl((22 - x) / 14, 0, 1));
  blitCols(sleeves[1], x => wv(2) * cl((x - 46) / 14, 0, 1));
  blit(crest);
  const gl = (f % 24) * 1.8 - 14;
  for (let y = -10; y <= 10; y += 0.4) {
    const x = gl - y * 0.5;
    if (x * x + y * y < 92) { disc(34 + x, 39 + y, 0.5, GOLD[13]); if (x * x + y * y < 72) disc(34 + x + 0.9, 39 + y, 1, WHITE); }
  }
  if (f % 24 > 14 && f % 24 < 22) spark(41, 33, f % 24 > 16 && f % 24 < 20 ? 8 : 5, GOLD[10]);
  blit(collar);
  blit(neck);
  live(L => {
    const ky = 26 + wv(1) * 0.5;
    stroke(L, bez([26, 23], [30, 27], [34, ky]), 0.85, 0.85, tub(GOLD, streak(0.7, 0.7, 0.3), 0.1));
    stroke(L, bez([42, 23], [38, 27], [34, ky]), 0.85, 0.85, tub(GOLD, streak(0.7, 0.7, 0.3), -0.02));
    for (const s of [-1, 1]) stroke(L, [[34, ky], [34 + s * 1.8 + wv(2) * 0.5, ky + 5]], 0.55, 0.9, tub(BROCADE, null, 0.06));
    ell(L, 34, ky, 2.3, 2.3, sph(BROCADE, null, 0.06));
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return jinbaori_hi;
},
function(){
const rattan_shield_hi = (() => {
  // 藤編みの円盾　12fps・48コマ
  const S = 76, DX = 3, DY = 3, ZOOM = 0.95;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const RATTAN = ramp("2a1008 52290e 7e4616 aa6c22 cc9234 e8b856 ffe09a", 18);
const FUR = ramp("5a1c08 9a3c10 d0621a f68a22 ffb040 ffd478 ffeeb8", 18);
const hair = (lx, ly, x, y) => (vn(x * 0.33, y * 0.2) - 0.5) * 0.2 + (h2(x, y) - 0.5) * 0.08;
const R = 25.4;
const back = layer(L => ell(L, 40, 36, 24, 25, sph(WOOD, mott(0.3, 0.16), -0.18)));
const disk = layer(L => {
  area(L, 37 - 24.2, 35 - 25.2, 37 + 24.2, 35 + 25.2, (lx, ly, x, y) => {
    const dx = lx - 37, dy = (ly - 35) * 24 / 25, r = Math.hypot(dx, dy);
    if (r > 24.1) return 0;
    const a = Math.atan2(dy, dx);
    const turn = (r + a / TAU * 3.4 + 34) / 3.4;
    const q = turn - Math.floor(turn), coil = Math.floor(turn);
    const side = -(dx + dy) / 34;
    let c = 0.5 + side * 0.24 - r / 24 * 0.04 + Math.sin(q * Math.PI) * 0.24 - 0.12;
    if (q < 0.12) c -= 0.24;
    const knot = ((a + Math.PI) * r / 3.1 + coil * 0.5) % 2;
    if (knot < 1) c += 0.07; else c -= 0.06;
    if (knot % 1 < 0.14) c -= 0.14;
    c += (vn(x * 0.4, y * 0.4) - 0.5) * 0.08;
    return pick(RATTAN, c, x, y);
  });
  const ring = Array.from({ length: 49 }, (_, i) => [37 + Math.cos(i * TAU / 48) * 23.2, 35 + Math.sin(i * TAU / 48) * 24.2]);
  stroke(L, ring, 1.6, 1.6, tub(RATTAN, (lx, ly, x, y, u) => ((u * 40) % 1 < 0.22 ? -0.22 : 0.04), -0.08));
  for (let n = 0; n < 12; n++) ell(L, 37 + Math.cos(n * TAU / 12) * 22.8, 35 + Math.sin(n * TAU / 12) * 23.8, 1, 1, sph(GOLD, null, 0.04));
});
function face(hurt) {
  const cx = 37, cy = 35;
  const stripe = (L, a, b, c) => poly(L, [a, b, c], flat(BLACK[2]));
  return layer(L => {
    for (const s of [-1, 1]) {
      ell(L, cx + s * 10, cy - 11, 5.1, 5.1, sph(FUR, hair));
      ell(L, cx + s * 10.2, cy - 11.2, 2.6, 2.6, sph(PINK, null, -0.06));
    }
    ell(L, cx, cy + 1, 15.2, 14.2, sph(FUR, hair, 0.04));
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) poly(L, [[cx + s * 12.4, cy + 4 + k * 2], [cx + s * 16.6, cy + 6.6 + k * 2.2], [cx + s * 11, cy + 7 + k * 2]], flat(FUR[k < 2 ? 10 : 8]));
      ell(L, cx + s * 6.4, cy + 7, 6.2, 5, sph(STEAM, hair, 0.24));
      ell(L, cx + s * 6, cy - 7.4, 2.6, 1.3, sph(STEAM, hair, 0.22));
    }
    ell(L, cx, cy + 9.4, 6.2, 5, sph(STEAM, hair, 0.18));
    stripe(L, [cx - 3.4, cy - 13.2], [cx + 3.4, cy - 13.2], [cx, cy - 5.6]);
    stripe(L, [cx - 7, cy - 11.6], [cx - 5, cy - 12.4], [cx - 2.6, cy - 7.4]);
    stripe(L, [cx + 7, cy - 11.6], [cx + 5, cy - 12.4], [cx + 2.6, cy - 7.4]);
    for (const s of [-1, 1]) {
      stripe(L, [cx + s * 15.2, cy - 5], [cx + s * 8.6, cy - 1], [cx + s * 15.4, cy - 1.4]);
      stripe(L, [cx + s * 15.2, cy + 2.4], [cx + s * 10, cy + 3.6], [cx + s * 14.8, cy + 5.8]);
      const ex = cx + s * 6, ey = cy - 3;
      if (hurt) {
        stroke(L, [[ex - s * 2.4, ey + 0.2], [ex + s * 2.4, ey - 2.2]], 0.85, 0.85, flat(BLACK[1]));
        stroke(L, [[ex - s * 2.4, ey + 0.2], [ex + s * 2.2, ey + 1.2]], 0.55, 0.3, flat(BLACK[1]));
      } else {
        ell(L, ex, ey, 3.9, 3.3, flat(BLACK[1]));
        ell(L, ex, ey, 3, 2.5, lin(GOLD, ex, ey - 2.5, ex, ey + 2.5, 0.55, 0.95));
        ell(L, ex - s * 0.4, ey, 1.1, 2.1, flat(BLACK[0]));
        ell(L, ex - s * 0.4 - 0.9, ey - 0.9, 0.75, 0.75, flat(WHITE));
      }
      for (const [dx, dy] of [[7, 6], [9, 7.2], [6.4, 8]]) ell(L, cx + s * dx, cy + dy, 0.45, 0.45, flat(BLACK[4]));
      stroke(L, bez([cx + s * 8, cy + 7], [cx + s * 13, cy + 6], [cx + s * 18, cy + 8]), 0.25, 0.2, flat(CREAM[14]));
    }
    poly(L, [[cx - 3.2, cy + 2.6], [cx + 3.2, cy + 2.6], [cx, cy + 6.2]], lin(RED, cx - 2, cy + 2, cx + 1, cy + 6, 0.62, 0.24));
    ell(L, cx - 1.1, cy + 3.4, 0.8, 0.45, flat(RED[11]));
    stroke(L, [[cx, cy + 5.6], [cx, cy + 8]], 0.35, 0.35, flat(BLACK[2]));
    ell(L, cx, cy + 10.8, 4.6, 2.8, lin(RED, cx, cy + 8, cx, cy + 13.6, 0.05, 0.4));
    ell(L, cx, cy + 12.2, 2.4, 1.2, flat(PINK[6]));
    for (const s of [-1, 1]) poly(L, [[cx + s * 4.2, cy + 8], [cx + s * 1.8, cy + 8], [cx + s * 2.8, cy + 13]], flat(WHITE));
  });
}
const faces = [face(false), face(true)];
const STONE = ramp("23202e 46425a 66647c 8b92a8 bcc4d6 e0e4ee");
const rockL = layer(L => {
  poly(L, [[26, 29], [29, 26], [33, 27], [34, 31], [31, 34], [27, 33]], lin(STONE, 27, 27, 33, 34, 0.66, 0.22, mott(0.35, 0.3)));
  poly(L, [[26, 29], [29, 26], [33, 27], [29, 29]], lin(STONE, 27, 26, 32, 29, 0.96, 0.76, mott(0.35, 0.2)));
  stroke(L, [[29, 29], [30.4, 31.6], [31, 33]], 0.3, 0.2, flat(STONE[2]));
});

function scene(f, t, ph) {
  const k = f % 24;
  const impact = k >= 10 && k < 16 ? (16 - k) / 6 : 0;
  const push = impact * 4;
  blit(back, 0, 0, 0, push);
  blit(disk, 0, 0, 0, push);
  blit(faces[impact > 0 ? 1 : 0], 0, 0, 0, push);
  let sx, sy;
  if (k < 10) { sx = 6 + k * 0.7; sy = 18 + k * 1.1; }
  else { const q = (k - 10) / 14; sx = 12 - q * 6; sy = 28 - Math.sin(q * 2.6) * 18 + q * q * 36; }
  at(rockL, sx, sy);
  if (k < 10) for (let j = 0; j < 2; j++) dash(sx - 4 + j * 3 - 2.4, sy - 9 - j * 2, sx - 4 + j * 3, sy - 5 - j * 2, 1, STEEL[8 + j * 3]);
  if (k >= 10 && k < 15) {
    const r = k - 8;
    spark(14 + push, 29, Math.min(15, r * 2 + 5), GOLD[10], GOLD[13]);
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dash(14 + push + dx * 2.4, 29 + dy * 2.4, 14 + push + dx * (r + 2), 29 + dy * (r + 2), 2, GOLD[10]);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return rattan_shield_hi;
},
function(){
const jabberwock_hi = (() => {
  // 鏡の国の怪物ジャバウォック　12fps・48コマ
  const S = 76, DX = 5, DY = 5, ZOOM = 0.97;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const Z = size / S * ZOOM, OX = size * (1 - ZOOM) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps = 15) {
    const src = str.split(" ").map(h => hex("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  // 光源は左上
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1); }
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }

  function mk() { return { d: new Uint32Array(size * size), bb: [0, 0, -1, -1] }; }
  // 座標は16bit版と同じ設計座標。画素ごとに色を返して塗る
  function toX(v) { return (v + DX + 0.5) * Z + OX; }
  function toY(v) { return (v + DY + 0.5) * Z + OX; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(toX(x0)) - 1), xb = Math.min(size - 2, Math.ceil(toX(x1)) + 1);
    const ya = Math.max(1, Math.floor(toY(y0)) - 1), yb = Math.min(size - 2, Math.ceil(toY(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OX) / Z - DY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5 - OX) / Z - DX - 0.5, ly, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(L, a, b, e, f, (lx, ly, x, y) => (inPoly(p, lx, ly) ? fn(lx, ly, x, y) : 0));
  }
  // 太さが変わる折れ線。fn(nx,ny,nz,u,s,lx,ly,x,y): u=全長の中の位置, s=左右-1〜1
  function stroke(L, p, r0, r1, fn) {
    const seg = [];
    let total = 0, a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy) || 0.001;
      seg.push([p[i][0], p[i][1], dx, dy, len, total]);
      total += len;
    }
    const R = Math.max(r0, r1);
    for (const q of p) { a = Math.min(a, q[0] - R); e = Math.max(e, q[0] + R); b = Math.min(b, q[1] - R); f = Math.max(f, q[1] + R); }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let best = 1, bs = null, bu = 0, bx = 0, by = 0;
      for (const s of seg) {
        const t = cl(((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / (s[4] * s[4]), 0, 1);
        const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3];
        const u = (s[5] + t * s[4]) / total, r = r0 + (r1 - r0) * u, q = Math.sqrt(px * px + py * py) / r;
        if (q < best) { best = q; bs = s; bu = u; bx = px / r; by = py / r; }
      }
      if (!bs) return 0;
      const side = (bx * -bs[3] + by * bs[2]) >= 0 ? best : -best;
      return fn(bx, by, Math.sqrt(1 - best * best), bu, side, lx, ly, x, y);
    });
  }
  function cap(L, x0, y0, x1, y1, r0, r1, fn) { stroke(L, [[x0, y0], [x1, y1]], r0, r1, fn); }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 球面の陰影・筒の陰影・傾斜の陰影・単色
  function sph(r, tex, bias = 0) { return (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  function tub(r, tex, bias = 0) { return (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, u, s) : 0), x, y); }
  function lin(r, x0, y0, x1, y1, v0, v1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return (lx, ly, x, y) => pick(r, v0 + (v1 - v0) * cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex, bias = 0) {
    return (lx, ly, x, y) => {
      const n = cl((lx - (x0 + x1) / 2) / ((x1 - x0) / 2), -0.99, 0.99);
      return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  function flat(c) { return () => c; }
  // 質感
  function mott(f, a) { return (lx, ly, x, y) => (vn(x * f, y * f) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35; }
  function streak(fx, fy, a) { return (lx, ly, x, y) => (vn(x * fx, y * fy) - 0.5) * a; }
  function speck(p, a) { return (lx, ly, x, y) => (h2(x, y) < p ? a : h2(y, x) > 1 - p ? -a : 0); }
  // 輪郭線をつけて範囲を確定する
  function fin(L, rim = true) {
    const d = L.d;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (rim && x1 >= 0) {
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(size - 2, x1 + 1); y1 = Math.min(size - 2, y1 + 1);
      const add = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (d[i]) continue;
          const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
          if (n) add.push(i, ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function layer(fn, rim) { const L = mk(); fn(L); return fin(L, rim); }
  const tmp = mk();
  // 毎コマ形が変わる小物
  function live(fn, rim) { tmp.d.fill(0); fn(tmp); fin(tmp, rim); blit(tmp); }
  // 層を回転(a)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転の支点
  function blit(L, a = 0, cx = 0, cy = 0, tx = 0, ty = 0) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const px = toX(cx), py = toY(cy), mx = Math.round(tx * Z), my = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? bb[2] + 1 : bb[0]) - px, qy = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const rx = px + mx + qx * ca - qy * sa, ry = py + my + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const c = L.d[sy * size + sx];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へ、列ごとに縦へずらして重ねる（なびき・しなり用）
  function blitRows(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let y = bb[1]; y <= bb[3]; y++) {
      const dy = y + my, sh = mx + Math.round(fn((y + 0.5 - OX) / Z - DY - 0.5) * Z);
      if (dy < 1 || dy > size - 2) continue;
      for (let x = bb[0]; x <= bb[2]; x++) {
        const c = L.d[y * size + x], dx = x + sh;
        if (c && dx > 0 && dx < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function blitCols(L, fn, tx = 0, ty = 0) {
    const bb = L.bb, mx = Math.round(tx * Z), my = Math.round(ty * Z);
    for (let x = bb[0]; x <= bb[2]; x++) {
      const dx = x + mx, sh = my + Math.round(fn((x + 0.5 - OX) / Z - DX - 0.5) * Z);
      if (dx < 1 || dx > size - 2) continue;
      for (let y = bb[1]; y <= bb[3]; y++) {
        const c = L.d[y * size + x], dy = y + sh;
        if (c && dy > 0 && dy < size - 1) fb[dy * size + dx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) fb[y * size + x] = c; }
  // 粒（半径は画素）と線（太さは画素）
  function disc(x, y, r, c) {
    const px = Math.round(toX(x)), py = Math.round(toY(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(px + i, py + j, c);
  }
  function dash(x0, y0, x1, y1, w, c) {
    const ax = toX(x0), ay = toY(y0), bx = toX(x1), by = toY(y1), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c1, c2 = WHITE) { post.push([Math.round(toX(x)), Math.round(toY(y)), r, c1, c2]); }
  function finish() {
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      put(x, y, s[4]);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      if (r > 3) { put(x - 1, y - 1, s[3]); put(x + 1, y - 1, s[3]); put(x - 1, y + 1, s[3]); put(x + 1, y + 1, s[3]); }
    }
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
  }

  const RED = ramp("33061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc7b2");
  const GOLD = ramp("47240a 8a5412 cf8d1e ffc432 ffe466 fff6c0");
  const WOOD = ramp("251013 4a2418 73402a 9c5c34 c4844a e6b070 fbdcab");
  const GREEN = ramp("0b2624 14452f 1f6b3a 36963f 6cc24a b4e668 e6fbac");
  const BLUE = ramp("131a3e 1c2a5e 2b4c9c 3b7fd4 6cbcf0 c4ecff ffffff");
  const STEEL = ramp("1e1b2e 3a3850 5d6078 8b92a8 bcc4d6 e4e9f2 ffffff");
  const PURPLE = ramp("220c36 3e1a58 6b2d8a a64aa8 d46fc0 ffb0d0");
  const PINK = ramp("5e1a52 a63c7c e873b0 ffb0d0 ffe0ee ffffff");
  const SKIN = ramp("5c2630 a85a48 d98c6a f5b990 ffdcb8 fff2e0");
  const ORANGE = ramp("4a1408 9c3a12 d8621a ff9426 ffc060 ffe9ae");
  const CREAM = ramp("6e4e44 b08a68 d8b890 f0dcb4 fff3d8 ffffff");
  const BLACK = ramp("0c0810 1a1622 2e2a40 4a4668 74709a");
  const TEAL = ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff");
  // 基準位置(30,30)で作った小物を好きな場所に置く
  function at(L, x, y) { blit(L, 0, 0, 0, x - 30, y - 30); }
  function puffSet(r0, r1, n, r) {
    return Array.from({ length: n }, (_, i) => {
      const q = r0 + (r1 - r0) * i / (n - 1);
      return layer(L => {
        const c = sph(r, mott(0.2, 0.14), 0.34);
        ell(L, 30 - q * 0.45, 30 + q * 0.2, q * 0.66, q * 0.6, c);
        ell(L, 30 + q * 0.45, 30 + q * 0.15, q * 0.64, q * 0.58, c);
        ell(L, 30, 30 - q * 0.22, q * 0.74, q * 0.7, c);
      });
    });
  }
  const STEAM = ramp("6e7398 9aa3c4 bcc4d6 e4e9f2 ffffff");

const HIDE = ramp("07231c 0f3c2a 1a5c34 2c823a 4eac40 84d252 c4f07a", 18);
const scales = (lx, ly, x, y) => {
  const row = y >> 2, u = ((x + (row & 1) * 2) & 3), v = y & 3;
  return (v === 3 && (u === 1 || u === 2)) || (v === 2 && (u === 0 || u === 3)) ? -0.12 : v === 0 && u === 1 ? 0.07 : (vn(x * 0.1, y * 0.1) - 0.5) * 0.1;
};
const membrane = (lx, ly, x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.18 + (h2(x, y) - 0.5) * 0.04;
function wing(s) {
  const X = v => 38 + s * v;
  return layer(L => {
    const pts = [[X(5), 38], [X(14), 16], [X(25), 12], [X(26), 26], [X(22), 25], [X(21), 37], [X(16), 33], [X(12), 43], [X(8), 40]];
    poly(L, pts, lin(PURPLE, X(14), 14, X(14), 43, s < 0 ? 0.64 : 0.44, s < 0 ? 0.26 : 0.14, membrane));
    for (const e of [[X(26), 26], [X(21), 37], [X(12), 42]]) stroke(L, bez([X(14), 16], [(X(14) + e[0]) / 2 + s * 2, (16 + e[1]) / 2 - 1], e), 0.65, 0.3, tub(PURPLE, null, 0.12));
    stroke(L, [[X(5), 38], [X(14), 16], [X(25), 12]], 1.6, 0.8, tub(PURPLE, null, 0.14));
    poly(L, [[X(12.6), 16.6], [X(14.2), 11.4], [X(15.6), 16]], flat(CREAM[11]));
  });
}
const wings = [wing(-1), wing(1)];
const tailParts = [-1, -0.5, 0, 0.5, 1].map(sw => layer(L => {
  stroke(L, bez([42, 52], [62, 62], [60 + sw, 47], 18), 3.3, 1.1, tub(HIDE, scales, -0.08));
  stroke(L, bez([42, 50.6], [60, 60], [59.4 + sw, 48], 18), 0.8, 0.4, flat(HIDE[11]));
  poly(L, [[60 + sw, 41.6], [64.6 + sw, 49.4], [60 + sw, 47.8], [56.6 + sw, 50]], lin(PURPLE, 58 + sw, 42, 63 + sw, 50, 0.84, 0.4));
}));
const torso = layer(L => {
  ell(L, 37, 48, 11.2, 11.2, sph(HIDE, scales));
  const belly = (nx, ny, nz, lx, ly, x, y) => {
    const u = (lx - 37) / 11.2, v = (ly - 48) / 11.2;
    if (u * u + v * v > 1) return 0;
    let c = 0.72 - nx * 0.18 - ny * 0.14 + mott(0.2, 0.08)(lx, ly, x, y);
    if ((ly + (lx - 34) * (lx - 34) * 0.06) % 2.6 < 0.55) c -= 0.24;
    return pick(CREAM, c, x, y);
  };
  ell(L, 34, 50, 6.2, 8.4, belly);
});
const legs = layer(L => {
  for (const [x, ex, b] of [[30, 25, 0.02], [44, 48, -0.06]]) {
    const leg = layer(M => {
      cap(M, x, 52, ex, 58, 3, 2.3, tub(HIDE, scales, b));
      ell(M, ex, 60, 4.7, 2.8, sph(HIDE, scales, b + 0.04));
      for (let j = -1; j <= 1; j++) stroke(M, [[ex + j * 3, 61], [ex + j * 3.8 - 0.6, 62.6], [ex + j * 4 - 1.2, 63.8]], 1, 0.3, tub(CREAM, null, 0.04));
    });
    for (let i = 0; i < size * size; i++) if (leg.d[i]) L.d[i] = leg.d[i];
  }
}, false);
const skulls = [0, 1].map(j => {
  const jaw = j * 3, hx = 30, hy = 30;
  return layer(L => {
    const jawLayer = layer(M => {
      poly(M, [[hx - 13, hy + 5 + jaw], [hx + 2, hy + 4], [hx + 3, hy + 8], [hx - 8, hy + 8.4 + jaw]], lin(HIDE, hx - 4, hy + 4, hx - 4, hy + 11, 0.52, 0.24, scales));
      if (jaw) poly(M, [[hx - 11.4, hy + 4], [hx + 2, hy + 4], [hx - 9, hy + 6.4 + jaw]], lin(RED, hx - 8, hy + 4, hx - 8, hy + 9, 0.06, 0.34));
    });
    const skull = layer(M => {
      ell(M, hx + 1, hy, 8.7, 7.2, sph(HIDE, scales));
      ell(M, hx - 7, hy + 2, 8.2, 4.6, sph(HIDE, scales, 0.07));
      for (const [x, y] of [[-13, 0], [-10.6, -0.8]]) ell(M, hx + x, hy + y, 0.7, 0.6, flat(HIDE[1]));
      stroke(M, bez([hx - 14, hy + 3.6], [hx - 7, hy + 5.4], [hx + 1, hy + 3.8]), 0.35, 0.3, flat(HIDE[2]));
    });
    const teeth = layer(M => {
      for (const [x, c] of [[-13, 0.96], [-9, 0.8]]) {
        poly(M, [[hx + x, hy + 4.6], [hx + x + 3.2, hy + 4.6], [hx + x + 3, hy + 10], [hx + x + 0.3, hy + 10]], lin(CREAM, hx + x, hy + 5, hx + x + 3, hy + 10, c, c - 0.2));
      }
    });
    for (const part of [jawLayer, skull, teeth]) for (let i = 0; i < size * size; i++) if (part.d[i]) L.d[i] = part.d[i];
  }, false);
});
const eyes = [0, 1].map(b => layer(L => {
  const hx = 30, hy = 30;
  for (const [x, r] of [[hx - 3, 2.8], [hx + 4, 3]]) {
    const e = layer(M => {
      ell(M, x, hy - 3, r + 0.5, r + 0.5, sph(RED, null, 0.04));
      ell(M, x, hy - 3, r - 0.6, r - 0.6, (nx, ny, nz, lx, ly, px, py) => pick(GOLD, (b ? 1 : 0.86) - Math.hypot(nx, ny) * 0.32, px, py));
      ell(M, x - 0.3, hy - 3, 0.5, r - 1, flat(BLACK[0]));
      ell(M, x - 1.1, hy - 4, 0.6, 0.6, flat(WHITE));
    });
    for (let i = 0; i < size * size; i++) if (e.d[i]) L.d[i] = e.d[i];
  }
}, false));

function scene(f, t, ph) {
  const sw = Math.sin(ph), flapY = Math.sin(ph * 2) * 3;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1;
    blitCols(wings[i], x => flapY * cl((s * (x - 38) - 5) / 11, 0, 1));
  }
  blit(tailParts[Math.round((sw + 1) * 2)]);
  blit(torso);
  blit(legs);
  const head = [20 + Math.sin(ph * 2) * 3, 19 + Math.cos(ph) * 3];
  const [hx, hy] = head;
  live(L => {
    const p = bez([36, 43], [42 + sw * 5, 28], [31, 26], 10).concat(bez([31, 26], [24, 24 - sw * 3], [hx + 5, hy + 1], 8).slice(1));
    for (let n = 2; n < p.length - 2; n += 3) {
      const [x, y] = p[n];
      poly(L, [[x + 2, y - 3], [x + 7.4, y - 4.2], [x + 3, y + 1.4]], lin(PURPLE, x + 2, y - 3, x + 7, y - 3, 0.62, 0.9));
    }
    stroke(L, p, 4.1, 3.3, tub(HIDE, scales));
  });
  live(L => {
    stroke(L, bez([hx + 3, hy - 5], [hx + 6, hy - 15], [hx + 13, hy - 12 + sw], 10), 1.35, 0.55, tub(CREAM, null, -0.08));
    stroke(L, bez([hx - 2, hy - 5], [hx - 3, hy - 13], [hx + 2, hy - 15 - sw], 10), 1.35, 0.55, tub(CREAM, null, 0.12));
  });
  at(skulls[f % 8 < 4 ? 0 : 1], hx, hy);
  const lit = f % 12 < 6;
  at(eyes[lit ? 1 : 0], hx, hy);
  if (lit) {
    for (const [x, r] of [[hx - 3, 2.8], [hx + 4, 3]]) {
      disc(x, hy - 8, 1, ORANGE[11]);
      disc(x - r - 2, hy - 3, 1, ORANGE[11]);
    }
  }
  live(L => stroke(L, bez([hx - 12, hy + 2], [hx - 17, hy + 6], [hx - 14 + sw * 2, hy + 14], 10), 0.65, 0.35, tub(HIDE, null, 0.14)));
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return jabberwock_hi;
}
]);
