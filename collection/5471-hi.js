window.pixelBatch("5471-hi",[
function(){
const hakutaku_hi = (() => {
  // 万物を知る聖獣白沢　12fps・48コマ
  const S = 76, DX = 3, DY = 3, ZOOM = 0.97;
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

const COAT = ramp("565a7c 7c82a4 a6accb c8cee2 e4e8f4 f6f8ff ffffff", 18);
const MANE = ramp("121c48 1c2f6e 2c52a4 3f7ed2 6cb0ee a8d8ff e4f6ff", 18);
const fur = (lx, ly, x, y) => (vn(x * 0.28, y * 0.12) - 0.5) * 0.17 + (h2(x, y) - 0.5) * 0.05;
const curl = (lx, ly, x, y) => Math.sin((x + vn(x * 0.09, y * 0.09) * 14) * 0.75 + (y + vn(y * 0.09, x * 0.09) * 14) * 0.55) * 0.12;
const tails = [-2, -1, 0, 1, 2].map(s => layer(L => {
  const tx = 59 + s;
  stroke(L, bez([52, 40], [66, 34], [tx, 21], 14), 2.1, 1.5, tub(COAT, fur, -0.02));
  poly(L, [[tx - 5.4, 20], [tx - 3.6, 14], [tx + 0.6, 11.4], [tx + 1.6, 15], [tx + 3.6, 18], [tx + 3, 23], [tx - 1.4, 25.4], [tx - 4.6, 28], [tx - 5.6, 23]], lin(MANE, tx - 4, 13, tx + 2, 26, 0.98, 0.42, curl));
  stroke(L, bez([tx - 3.6, 23], [tx - 1, 18], [tx + 0.4, 12.6]), 0.4, 0.3, flat(MANE[16]));
}));
function farLeg(x) {
  return layer(L => {
    cap(L, x, 46, x - 1, 56, 3.7, 2.9, tub(COAT, fur, -0.24));
    ell(L, x - 2, 56, 4.1, 2.7, sph(COAT, fur, -0.2));
  });
}
const farLegs = [farLeg(29), farLeg(52)];
const torso = layer(L => {
  ell(L, 41, 41, 17.2, 13.2, sph(COAT, fur, 0.06));
  for (const [x, y, r] of [[52, 37, 4], [35, 49, 3.4]]) stroke(L, bez([x - r, y], [x, y - r], [x + r, y + 1]), 0.35, 0.25, flat(COAT[6]));
});
function nearLeg(x, hx) {
  return layer(L => {
    cap(L, x, 45, hx, 57, 4.3, 3.1, tub(COAT, fur, 0.02));
    ell(L, hx - 1, 58, 4.9, 3.1, sph(COAT, fur, 0.08));
    for (let j = -2; j <= 2; j += 2) stroke(L, [[hx - 1.6 + j, 58.8], [hx - 2 + j, 60.8]], 0.35, 0.3, flat(COAT[4]));
    ell(L, x - 2, 47, 1, 1, flat(WHITE));
    stroke(L, bez([x - 3, 48], [x + 2, 50], [x + 4, 45]), 0.3, 0.2, flat(COAT[7]));
  });
}
const legs = [nearLeg(20, 17), nearLeg(45, 43)];
function eyeAt(L, x, y, open) {
  if (open) {
    ell(L, x, y, 3.9, 3, sph(RED, null, 0.04));
    ell(L, x, y, 3, 2.2, lin(CREAM, x - 2, y - 2, x + 2, y + 2, 1, 0.8));
    ell(L, x, y, 1.4, 1.9, sph(BLUE, null, -0.04));
    ell(L, x, y + 0.1, 0.6, 1, flat(BLUE[0]));
    ell(L, x - 0.7, y - 0.8, 0.55, 0.55, flat(WHITE));
  } else {
    stroke(L, bez([x - 3.2, y - 0.4], [x, y + 1.8], [x + 3.2, y - 0.4]), 0.65, 0.65, flat(BLACK[4]));
    for (const d of [-2, 0, 2]) stroke(L, [[x + d, y + 0.9], [x + d * 1.3, y + 2.6]], 0.28, 0.25, flat(COAT[4]));
  }
}
const eyePos = [[36, 37], [46, 35], [52, 43], [41, 46]];
const bodyEyes = eyePos.map(([x, y]) => [false, true].map(o => layer(L => eyeAt(L, x, y, o), false)));
const mane = layer(L => {
  for (let n = 0; n < 11; n++) {
    const a = n * TAU / 11 + 0.3;
    const x = 20 + Math.cos(a) * 12, y = 29 + Math.sin(a) * 12;
    const lock = layer(M => {
      ell(M, x, y, 5.3, 5.3, sph(MANE, curl, 0.02));
      poly(M, [[x + Math.cos(a - 0.7) * 3.6, y + Math.sin(a - 0.7) * 3.6], [x + Math.cos(a + 0.25) * 7.2, y + Math.sin(a + 0.25) * 7.2], [x + Math.cos(a + 0.7) * 3.6, y + Math.sin(a + 0.7) * 3.6]], lin(MANE, x, y, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 0.6, 0.86, curl));
      stroke(M, Array.from({ length: 9 }, (_, i) => { const q = a + i * 0.5, r = 3.2 - i * 0.28; return [x + Math.cos(q) * r, y + Math.sin(q) * r]; }), 0.4, 0.3, flat(MANE[14]));
    });
    for (let i = 0; i < size * size; i++) if (lock.d[i]) L.d[i] = lock.d[i];
  }
}, false);
const horns = layer(L => {
  for (const s of [-1, 1]) {
    stroke(L, bez([20 + s * 6, 19], [20 + s * 14, 14], [20 + s * 11, 5], 14), 2.3, 0.6, tub(GOLD, (lx, ly, x, y, u) => ((u * 7) % 1 < 0.22 ? -0.22 : 0), -0.02));
    stroke(L, bez([20 + s * 6.4, 17.8], [20 + s * 12.8, 13.4], [20 + s * 11.2, 6.6], 14), 0.45, 0.3, flat(GOLD[13]));
  }
});
function head(blink) {
  return layer(L => {
    for (const s of [-1, 1]) {
      poly(L, [[20 + s * 6, 22], [20 + s * 14.4, 16.6], [20 + s * 12, 27]], lin(COAT, 20 + s * 8, 18, 20 + s * 13, 26, 0.9, 0.5, fur));
      poly(L, [[20 + s * 8, 22], [20 + s * 12.4, 19.6], [20 + s * 11, 25]], lin(PINK, 20 + s * 9, 20, 20 + s * 11, 25, 0.7, 0.45));
    }
    const skull = layer(M => ell(M, 20, 30, 11.7, 11.2, sph(COAT, fur, 0.14)));
    for (let i = 0; i < size * size; i++) if (skull.d[i]) L.d[i] = skull.d[i];
    ell(L, 20, 36, 7.2, 5.2, sph(COAT, fur, 0.24));
    for (const x of [15, 24]) {
      const ex = x + 1.5;
      if (blink) stroke(L, bez([ex - 2.2, 31], [ex, 32.6], [ex + 2.2, 31]), 0.55, 0.55, flat(BLACK[1]));
      else {
        ell(L, ex, 30.5, 1.9, 2.8, flat(BLACK[1]));
        ell(L, ex, 32, 1.3, 1, flat(BLUE[8]));
        ell(L, ex - 0.6, 29.2, 0.8, 0.9, flat(WHITE));
        ell(L, ex + 0.7, 31.4, 0.4, 0.4, flat(WHITE));
      }
      stroke(L, bez([x - 2.2, 26.6 + (x < 20 ? 0 : -1)], [x + 0.6, 24.2], [x + 3.4, 25.4 + (x < 20 ? 1 : 0)]), 0.85, 0.5, tub(MANE, null, 0.14));
    }
    poly(L, [[17.8, 33.8], [22.2, 33.8], [20, 36.2]], lin(PINK, 19, 33, 21, 36, 0.62, 0.34));
    stroke(L, [[16, 37], [18, 39], [20, 36.8], [22, 39], [24, 37]], 0.45, 0.45, flat(BLACK[3]));
    for (const x of [12.6, 28.4]) ell(L, x, 36, 1.7, 1, sph(PINK, null, 0.2));
    for (const s of [-1, 1]) for (const d of [0, 1.8]) stroke(L, bez([20 + s * 6, 36 + d], [20 + s * 10, 36.4 + d * 1.6], [20 + s * 13, 38 + d * 2]), 0.25, 0.2, flat(COAT[5]));
    poly(L, [[14, 41], [20, 49], [26, 41], [20, 43]], lin(MANE, 16, 41, 22, 49, 0.9, 0.45, curl));
    ell(L, 20, 43, 1.7, 1.7, sph(GOLD));
  });
}
const heads = [head(false), head(true)];
const third = [false, true].map(b => layer(L => {
  ell(L, 20, 22, 2.8, 3.6, sph(RED, null, 0.02));
  ell(L, 20, 22, 1.7, 2.5, lin(GOLD, 19, 20, 21, 25, b ? 1 : 0.86, b ? 0.74 : 0.5));
  ell(L, 20, 22.2, 0.45, 1.6, flat(BLACK[0]));
  ell(L, 19.2, 20.8, 0.55, 0.55, flat(WHITE));
}));
function cloud(s) {
  return layer(L => {
    const x = 30, y = 30;
    const puff = (px, py, rx, ry, b) => {
      const p = layer(M => ell(M, px, py, rx, ry, sph(TEAL, mott(0.1, 0.08), b)));
      for (let i = 0; i < size * size; i++) if (p.d[i]) L.d[i] = p.d[i];
    };
    stroke(L, bez([x + 6 * s, y + 2], [x + 10 * s, y + 3.4], [x + 14 * s, y + 1.4]), 1.3, 0.35, tub(TEAL, null, 0.2));
    puff(x - 5 * s, y + 1, 4.1 * s, 3.1 * s, 0.22);
    puff(x + 5 * s, y + 1, 4.1 * s, 2.9 * s, 0.18);
    puff(x, y - 1, 5.2 * s, 4.1 * s, 0.26);
    stroke(L, Array.from({ length: 13 }, (_, i) => { const a = 0.4 + i * 0.38, r = 2.6 - i * 0.14; return [x + Math.cos(a) * r * s, y - 0.8 + Math.sin(a) * r * s * 0.82]; }), 0.4, 0.35, flat(TEAL[7]));
  });
}
const clouds = [cloud(0.85), cloud(0.9)];

function scene(f, t, ph) {
  const br = Math.sin(ph * 2);
  blit(tails[Math.round(Math.sin(ph) * 2) + 2]);
  for (const L of farLegs) blit(L);
  blit(torso, 0, 0, 0, 0, br * 0.5);
  for (const L of legs) blit(L);
  const lit = Math.floor(f / 8);
  bodyEyes.forEach((e, n) => {
    const open = f < 36 ? lit >= n : f < 44 ? n > 3 - (f - 36) / 2 : false;
    blit(e[open ? 1 : 0], 0, 0, 0, 0, br * 0.5);
  });
  blit(mane, 0, 0, 0, 0, br);
  blit(horns, 0, 0, 0, 0, br);
  blit(heads[f > 30 && f < 34 ? 1 : 0], 0, 0, 0, 0, br);
  blit(third[lit >= 1 && f < 40 ? 1 : 0], 0, 0, 0, 0, br);
  if (f % 16 < 6) spark(20, 16 + br, 5, GOLD[10]);
  const d = Math.sin(ph) * 3;
  at(clouds[0], 12 + d, 60);
  at(clouds[1], 33 - d, 61);
  at(clouds[1], 52 + d, 59);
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
return hakutaku_hi;
},
function(){
const selkie_hi = (() => {
  // 海豹の皮を脱ぐセルキー　12fps・48コマ
  const S = 74, DX = 3, DY = 0, ZOOM = 0.96;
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

const ROCK = ramp("17131f 2a2638 403c54 5a5874 767a94 969cb2 bcc4d6", 18);
const PELT = ramp("22222e 3c3e50 5a5e74 7a8096 9ca2b6 bec4d4 e0e4ee ffffff", 20);
const HAIR = ramp("08060e 16121f 262236 3a3854 585a80 8a90b8", 16);
const rockTex = (lx, ly, x, y) => (vn(x * 0.14, y * 0.14) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.16 + (h2(x, y) > 0.96 ? 0.16 : 0);
const spots = (lx, ly, x, y) => (vn(x * 0.2 + 9, y * 0.2) > 0.72 ? -0.2 : 0) + (vn(x * 0.5, y * 0.16) - 0.5) * 0.1 + (h2(x, y) - 0.5) * 0.06;
const strand = (lx, ly, x, y) => (vn((lx + (ly - 20) * (lx - 32) * -0.018) * 1.3, ly * 0.07) - 0.5) * 0.42;
const rock = layer(L => {
  poly(L, [[8, 54], [13, 46], [24, 43], [44, 44], [56, 48], [61, 57], [54, 62], [16, 62]], lin(ROCK, 24, 43, 36, 63, 0.56, 0.24, rockTex));
  poly(L, [[8, 54], [13, 46], [24, 43], [44, 44], [56, 48], [40, 50], [22, 49]], lin(ROCK, 14, 43, 44, 51, 0.84, 0.6, rockTex));
  poly(L, [[16, 62], [22, 55], [36, 57], [54, 62]], lin(ROCK, 30, 55, 34, 63, 0.3, 0.12, rockTex));
  stroke(L, [[28, 49], [33, 55], [31, 60]], 0.45, 0.3, flat(ROCK[2]));
  stroke(L, [[17, 47], [26, 45]], 0.45, 0.35, flat(ROCK[14]));
});
const seas = [-2, -1, 0, 1, 2].map(wv => layer(L => {
  const crest = [[3, 58], [9 + wv, 55], [15 + wv, 59], [22 + wv, 58], [30 + wv, 62], [38 + wv, 58], [46 + wv, 62], [54 + wv, 57], [60 + wv, 60]];
  poly(L, crest.concat([[65, 57], [64, 64], [4, 64]]), lin(BLUE, 30, 56, 32, 65, 0.64, 0.3, streak(0.1, 0.4, 0.22)));
  stroke(L, crest, 0.75, 0.75, flat(BLUE[13]));
  for (let x = 8; x < 60; x += 11) stroke(L, [[x + wv, 62], [x + 4 + wv, 62]], 0.4, 0.4, flat(BLUE[9]));
  for (const [x, y] of [[11, 56], [23, 59], [55, 58], [40, 59]]) ell(L, x + wv, y, 0.55, 0.45, flat(WHITE));
}));
const hairBack = [-2, -1, 0, 1, 2].map(wv => layer(L => {
  const tex = lin(HAIR, 24, 14, 40, 46, 0.6, 0.16, strand);
  ell(L, 32, 25, 13.2, 15.2, tex);
  poly(L, [[20, 24], [17, 40], [13 + wv, 48.4], [19, 45], [24, 45.6], [28, 32]], tex);
  poly(L, [[42, 24], [48, 38], [52.4 + wv, 45.4], [47, 43.6], [42, 43], [38, 30]], tex);
}));
const gown = layer(L => {
  const cloth = (lx, ly, x, y) => Math.sin(lx * 0.95 + (ly - 37) * (lx - 32) * 0.07) * 0.1;
  poly(L, [[25, 37], [39, 37], [42, 49], [23, 49]], cyl(TEAL, 20, 45, cloth));
  poly(L, [[24, 45], [42, 44], [52, 50], [48, 53.4], [30, 51]], lin(TEAL, 30, 44, 40, 53, 0.56, 0.24, cloth));
  stroke(L, bez([30, 47], [40, 46.4], [46, 49.4]), 0.55, 0.4, flat(TEAL[11]));
  ell(L, 52, 53, 3.6, 2.5, sph(SKIN));
});
const neckFace = layer(L => {
  ell(L, 32, 36.4, 3, 3, sph(SKIN, null, -0.12));
  ell(L, 32, 28, 9.6, 9.6, sph(SKIN, mott(0.15, 0.04), 0.16));
});
const faces = [false, true].map(blink => layer(L => {
  for (const x of [27, 35]) {
    if (blink) stroke(L, bez([x, 30], [x + 1.4, 31.4], [x + 2.8, 30]), 0.45, 0.45, flat(HAIR[1]));
    else {
      ell(L, x + 1.2, 30, 1.45, 2.2, flat(HAIR[0]));
      ell(L, x + 1.2, 31.2, 1, 0.9, flat(BLUE[8]));
      ell(L, x + 0.7, 29, 0.6, 0.75, flat(WHITE));
      stroke(L, bez([x - 0.6, 27.6], [x + 1.2, 26.4], [x + 3, 27.6]), 0.4, 0.4, flat(HAIR[2]));
    }
  }
  for (const x of [26, 39]) ell(L, x, 33.6, 1.5, 0.8, sph(PINK, null, 0.14));
  ell(L, 32.2, 32.4, 0.45, 0.55, flat(SKIN[6]));
  stroke(L, bez([30.8, 34.2], [32.4, 35.6], [34, 34]), 0.4, 0.4, flat(RED[5]));
}, false));
const fringe = layer(L => {
  poly(L, [[21, 27], [22, 19], [27, 14.6], [33, 13], [39, 15], [43, 20], [43, 28], [41, 24.6], [39, 23], [35, 24.6], [33, 19.6], [31, 23.4], [29, 25.6], [27, 23], [25, 24.6], [23, 24]], lin(HAIR, 26, 13, 40, 27, 0.66, 0.22, strand));
  stroke(L, bez([24, 21.4], [28, 15.4], [36, 16.6]), 0.55, 0.3, flat(HAIR[12]));
  stroke(L, bez([22.4, 27], [20.6, 34], [23.4, 39]), 1.2, 0.35, tub(HAIR, null, 0.06));
  stroke(L, bez([42, 27], [44, 34], [41.4, 39.6]), 1.2, 0.35, tub(HAIR, null, -0.04));
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + k * TAU / 5;
    ell(L, 40 + Math.cos(a) * 1.7, 19 + Math.sin(a) * 1.7, 1.15, 1.15, sph(TEAL, null, 0.3));
  }
  ell(L, 40, 19, 1, 1, sph(PINK, null, 0.04));
});
const pelts = Array.from({ length: 11 }, (_, i) => {
  const up = i / 10;
  return layer(L => {
    const out = [[19, 40 - up * 16], [25, 37 - up * 24], [32, 36 - up * 26], [39, 37 - up * 24], [46, 40 - up * 16], [49, 48 - up * 12], [43, 46 - up * 10], [39, 40 - up * 20], [32, 39 - up * 21], [25, 40 - up * 20], [21, 47 - up * 10], [15, 49 - up * 12]];
    poly(L, out, lin(PELT, 22, 14 + (1 - up) * 22, 44, 46 - up * 10, 0.66, 0.34, spots));
    stroke(L, [[21, 40 - up * 16], [26, 38 - up * 23], [32, 37 - up * 25], [38, 38 - up * 23], [45, 40 - up * 16]], 0.6, 0.6, flat(PELT[15]));
    for (const [x, y] of [[20, 43], [44, 43], [23, 39], [42, 40], [18, 46]]) ell(L, x, y - up * 14, 0.85, 0.7, flat(PELT[5]));
  });
});
const arms = layer(L => {
  for (const [a, b, c] of [[26, 29, 0.02], [38, 34, -0.08]]) cap(L, a, 40, b, 46, 1.85, 1.6, tub(SKIN, null, c));
  ell(L, 31.5, 46.5, 4.1, 2.3, sph(SKIN, null, 0.06));
  for (const x of [30, 31.8, 33.6]) stroke(L, [[x, 45.4], [x + 0.6, 47.8]], 0.25, 0.25, flat(SKIN[6]));
});
const flukes = [0, 1].map(br => layer(L => {
  poly(L, [[45, 46], [55, 36 - br], [60, 39], [56, 44], [61.4, 47], [52, 50.4]], lin(PELT, 48, 38, 58, 50, 0.54, 0.26, spots));
  stroke(L, [[50, 46], [57, 39.6]], 0.5, 0.35, flat(PELT[9]));
  stroke(L, [[51, 47.4], [59, 46.6]], 0.45, 0.3, flat(PELT[4]));
}));
const sealBody = pop => layer(L => {
  ell(L, 37, 43, 17.2 + pop, 12.2, sph(PELT, spots));
  ell(L, 30, 47, 11.2, 7.2, sph(PELT, mott(0.2, 0.08), 0.24));
});
const sealHead = pop => layer(L => {
  ell(L, 27, 31, 13.2 + pop, 12.2 + pop, sph(PELT, spots, 0.04));
  ell(L, 26, 35, 8.2, 5.7, sph(PELT, mott(0.25, 0.08), 0.32));
  for (const [x, y] of [[33, 23], [37, 29], [30, 21], [22, 21.6]]) ell(L, x, y, 1, 0.8, flat(PELT[7]));
});
const bodies = [sealBody(0), sealBody(2)], sHeads = [sealHead(0), sealHead(2)];
const sealFaces = [false, true].map(blink => layer(L => {
  for (const x of [19, 30]) {
    if (blink) stroke(L, bez([x - 1.4, 30.6], [x + 1, 32.6], [x + 3.4, 30.6]), 0.55, 0.55, flat(BLACK[1]));
    else {
      ell(L, x + 1, 30, 2.7, 3, flat(BLACK[1]));
      ell(L, x + 0.2, 28.8, 0.95, 1, flat(WHITE));
      ell(L, x + 2, 31.4, 0.6, 0.55, flat(BLUE[10]));
    }
  }
  ell(L, 26, 34, 2.5, 1.8, sph(BLACK, null, 0.08));
  ell(L, 25.2, 33.3, 0.7, 0.45, flat(BLACK[12]));
  stroke(L, [[23, 37], [25, 38.4], [26, 36], [27, 38.4], [29, 37]], 0.4, 0.4, flat(BLACK[3]));
  for (const x of [17.4, 34.6]) ell(L, x, 36, 1.9, 1.1, sph(PINK, null, 0.18));
  for (const s of [-1, 1]) {
    for (const [d, e] of [[36, 34], [37.6, 39]]) stroke(L, bez([26 + s * 6, d], [26 + s * 10, d - 0.6], [26 + s * 14.4, e]), 0.28, 0.22, flat(PELT[4]));
    for (const [dx, dy] of [[4.6, 35.6], [5.8, 37], [3.8, 37.4]]) ell(L, 26 + s * dx, dy, 0.35, 0.35, flat(PELT[5]));
  }
}, false));
const flippers = [0, -3].map(flip => layer(L => {
  cap(L, 21, 45, 14, 51 + flip * 0.6, 3.3, 2.1, tub(PELT, spots, -0.04));
  for (let k = -1; k <= 1; k++) stroke(L, [[14.6, 51 + flip * 0.6], [12.6, 52 + flip * 0.6 + k * 1.3]], 0.3, 0.3, flat(PELT[3]));
  cap(L, 39, 49, 45, 53, 3.3, 1.9, tub(PELT, spots, -0.14));
}));
const star = [0, 1].map(b => layer(L => {
  poly(L, [[52, 14], [54, 8.6], [56, 14], [61.4, 16], [56, 18], [54, 23.4], [52, 18], [46.6, 16]], lin(GOLD, 50, 10, 58, 22, b ? 1 : 0.86, b ? 0.76 : 0.56));
  ell(L, 54, 16, 1.5, 1.5, flat(WHITE));
}));

function scene(f, t, ph) {
  const seal = f >= 24;
  const br = f % 12 < 6 ? 0 : 1;
  const wv = Math.sin(ph * 2) * 2, wi = cl(Math.round(wv), -2, 2) + 2;
  blit(rock);
  blit(seas[wi]);
  if (!seal) {
    blit(hairBack[wi], 0, 0, 0, 0, br * 0.5);
    blit(gown);
    blit(neckFace, 0, 0, 0, 0, br);
    blit(faces[f % 24 > 14 && f % 24 < 17 ? 1 : 0], 0, 0, 0, 0, br);
    blit(fringe, 0, 0, 0, 0, br);
    const up = f < 14 ? 0 : (f - 14) / 10;
    blit(pelts[Math.round(up * 10)]);
    blit(arms, 0, 0, 0, 0, br * 0.5);
  } else {
    const pop = f < 27 ? 1 : 0;
    blit(flukes[br]);
    blit(bodies[pop]);
    blit(sHeads[pop], 0, 0, 0, 0, br);
    blit(sealFaces[f > 36 && f < 40 ? 1 : 0], 0, 0, 0, 0, br);
    blit(flippers[f % 16 < 8 ? 0 : 1]);
  }
  const tr = f >= 20 && f < 30 ? f - 20 : f >= 44 ? f - 44 : f < 4 ? f + 4 : -1;
  if (tr >= 0) {
    for (let n = 0; n < 10; n++) {
      const a = n * TAU / 10 + tr * 0.2, rr = 12 + tr * 1.8;
      spark(32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr * 0.85, n % 2 ? 3 : 5, TEAL[10]);
      disc(32 + Math.cos(a - 0.22) * (rr - 2), 32 + Math.sin(a - 0.22) * (rr - 2) * 0.85, 1, TEAL[9]);
    }
  }
  blit(star[f % 24 < 12 ? 0 : 1]);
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
return selkie_hi;
},
function(){
const jack_frost_hi = (() => {
  // 霜降らしのジャックフロスト　12fps・48コマ
  const S = 74, DX = 3, DY = 3, ZOOM = 0.96;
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

const NIGHT = ramp("0a0f2c 151f4a 1f326c 2c4a92 3f6ab4");
const ICE = ramp("20386e 2f5aa0 4a88cc 74b8ea a8ddfa d8f4ff ffffff", 18);
const PALE = ramp("5c78b0 88a8d4 b4d0ee d4e8fa eef8ff ffffff", 16);
const grain = (lx, ly, x, y) => (vn(x * 0.5, y * 0.05) - 0.5) * 0.3 + (vn(x * 0.13, y * 0.03) - 0.5) * 0.2;
const hgrain = (lx, ly, x, y) => (vn(x * 0.05, y * 0.5) - 0.5) * 0.3;
const ice = (lx, ly, x, y) => (vn(x * 0.24, y * 0.11) - 0.5) * 0.22 + (h2(x, y) > 0.96 ? 0.2 : 0);
const rect = (L, x, y, w, h, fn) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn);
const frameL = layer(L => {
  rect(L, 35, 4, 29, 56, cyl(WOOD, 26, 72, grain, -0.04));
  stroke(L, [[35.6, 4.6], [63.4, 4.6]], 0.55, 0.55, flat(WOOD[11]));
  rect(L, 61.6, 4, 2.4, 56, flat(WOOD[3]));
});
const pane = layer(L => {
  rect(L, 38, 7, 23, 50, lin(NIGHT, 46, 7, 52, 57, 0.82, 0.22, mott(0.06, 0.16)));
  poly(L, [[53, 7], [59, 7], [38, 40], [38, 31]], lin(NIGHT, 38, 7, 60, 40, 1, 0.8, mott(0.1, 0.1)));
  poly(L, [[61, 16], [61, 21], [44, 48], [42, 48]], flat(NIGHT[11]));
  for (const [x, y] of [[56, 14], [46, 11], [58, 44], [43, 51], [53, 52]]) ell(L, x, y, 0.45, 0.45, flat(PALE[13]));
}, false);
const sill = layer(L => {
  rect(L, 48, 7, 2.2, 50, cyl(WOOD, 46.5, 52, grain, 0.04));
  rect(L, 33, 57, 32, 5, lin(WOOD, 33, 56.6, 33, 62.4, 0.8, 0.36, hgrain));
  stroke(L, [[33.4, 57.4], [64.6, 57.4]], 0.45, 0.45, flat(WOOD[12]));
});
const icicles = layer(L => {
  for (const [x, len] of [[42, 7], [47, 5.6], [55, 8], [60, 5]]) {
    poly(L, [[x - 2.2, 7], [x + 2.2, 7], [x + 0.2, 7 + len + 1]], lin(ICE, x - 2, 7, x + 2, 7 + len, 0.96, 0.56, ice));
    stroke(L, [[x - 0.8, 7.6], [x, 7 + len * 0.7]], 0.3, 0.25, flat(WHITE));
  }
  const snow = layer(M => {
    ell(M, 50, 57, 14.2, 2, sph(STEAM, mott(0.3, 0.12), 0.28));
    ell(M, 40, 56.6, 4, 1.8, sph(STEAM, null, 0.3));
    ell(M, 59, 56.6, 4.4, 2, sph(STEAM, null, 0.3));
  });
  for (let i = 0; i < size * size; i++) if (snow.d[i]) L.d[i] = snow.d[i];
});
const boots = layer(L => {
  cap(L, 16, 49, 10, 56, 2.5, 1.9, tub(ICE, ice, -0.1));
  poly(L, [[7, 54], [13, 56], [10, 60.4], [2.6, 60]], lin(ICE, 8, 54, 7, 61, 0.56, 0.24, ice));
  cap(L, 22, 49, 24, 57, 2.5, 1.9, tub(ICE, ice, 0.02));
  poly(L, [[21, 55], [27, 55], [32.4, 60.2], [23, 61]], lin(ICE, 24, 55, 27, 61, 0.7, 0.34, ice));
});
const robe = layer(L => {
  poly(L, [[14, 36], [25, 36], [31, 50], [27, 48], [25, 53], [21, 49], [18, 54], [14, 49], [9, 52], [10, 46]], lin(ICE, 12, 38, 30, 50, 0.72, 0.4, ice));
  poly(L, [[14, 36], [19, 36], [14, 49], [9, 52], [10, 46]], lin(ICE, 14, 36, 11, 52, 0.94, 0.68, ice));
  poly(L, [[25, 36], [31, 50], [25, 45]], lin(ICE, 25, 38, 30, 49, 0.48, 0.3, ice));
  for (const p of [[[18, 42], [18, 53]], [[22, 42], [24.6, 51]], [[15, 41], [11, 49]]]) stroke(L, p, 0.35, 0.25, flat(ICE[13]));
  poly(L, [[13, 36], [16, 40], [19, 42.6], [22, 40], [26, 36]], lin(PALE, 14, 35, 24, 43, 1, 0.66));
  for (const y of [44.4, 47.6]) { ell(L, 19, y, 1, 1, sph(BLUE, null, 0.1)); }
});
const backArm = layer(L => {
  cap(L, 15, 39, 7, 44, 2.1, 1.6, tub(ICE, ice, -0.06));
  ell(L, 6, 45, 2.5, 2.5, sph(PALE, null, 0.06));
});
const hairL = layer(L => {
  const hair = [[-10, -1, -18, 3], [-9, -6, -15, -12], [-5, -9, -8, -19], [0, -10, 1, -21], [5, -9, 10, -18], [9, -5, 16, -9]];
  hair.forEach(([ax, ay, bx, by], n) => {
    const spike = layer(M => {
      poly(M, [[20 + ax - 3.2, 27 + ay + 2], [20 + bx, 27 + by], [20 + ax + 3.2, 27 + ay - 1], [20, 27]], lin(n % 2 ? PALE : ICE, 20, 27, 20 + bx, 27 + by, 0.5, 0.98, ice));
      stroke(M, [[20 + ax * 0.8, 27 + ay * 0.8], [20 + bx * 0.92, 27 + by * 0.92]], 0.4, 0.25, flat(WHITE));
    });
    for (let i = 0; i < size * size; i++) if (spike.d[i]) L.d[i] = spike.d[i];
  });
  ell(L, 20, 25, 10.6, 9.1, sph(ICE, ice, 0.14));
}, false);
const faces = [false, true].map(wink => layer(L => {
  poly(L, [[10, 24], [4.6, 20.6], [11, 30.4]], lin(PALE, 5, 21, 11, 29, 0.9, 0.56));
  const skin = layer(M => ell(M, 20.5, 28, 9.1, 8.6, sph(PALE, mott(0.16, 0.05), 0.14)));
  for (let i = 0; i < size * size; i++) if (skin.d[i]) L.d[i] = skin.d[i];
  poly(L, [[11, 24], [13, 17.6], [21, 16.6], [29, 19.6], [30.4, 25.4], [26, 22], [23, 25.4], [21, 21], [16, 25.4], [14, 22]], lin(ICE, 14, 17, 27, 26, 0.96, 0.62, ice));
  for (const x of [18, 25]) {
    if (wink && x === 25) stroke(L, bez([x - 1.2, 29.6], [x + 1, 28], [x + 3, 29.6]), 0.55, 0.55, flat(ICE[1]));
    else {
      ell(L, x + 1, 29, 1.35, 2.2, flat(ICE[0]));
      ell(L, x + 1, 30.2, 0.95, 0.9, flat(ICE[9]));
      ell(L, x + 0.5, 28, 0.55, 0.7, flat(WHITE));
    }
  }
  for (const x of [15.4, 28.2]) ell(L, x, 32.6, 1.7, 0.85, sph(PINK, null, 0.22));
  stroke(L, bez([20, 33], [22, 35.8], [25, 33]), 0.45, 0.45, flat(ICE[2]));
}));
const frost = Array.from({ length: 13 }, (_, i) => layer(L => {
  const p = i / 12, ox = 40, oy = 34;
  for (let n = 0; n < 7; n++) {
    const a = -1.35 + n * 0.45, len = [21, 24, 20, 20, 22, 24, 21][n] * p;
    if (len < 1) continue;
    const clip = (x, y) => [cl(x, 38.4, 60.6), cl(y, 7.4, 56.6)];
    stroke(L, [[ox, oy], clip(ox + Math.cos(a) * len, oy + Math.sin(a) * len)], 0.6, 0.3, flat(ICE[13]));
    for (let d = 4; d < len; d += 3.6) {
      const bx = ox + Math.cos(a) * d, by = oy + Math.sin(a) * d, bl = Math.min(5, (len - d) * 0.7);
      for (const s of [-0.85, 0.85]) {
        if (bx < 60 && by > 8 && by < 56) stroke(L, [[bx, by], clip(bx + Math.cos(a + s) * bl, by + Math.sin(a + s) * bl)], 0.32, 0.22, flat(ICE[d < len * 0.6 ? 11 : 14]));
      }
    }
    if (p > 0.6) { const [ex, ey] = clip(ox + Math.cos(a) * len, oy + Math.sin(a) * len); ell(L, ex, ey, 0.65, 0.65, flat(WHITE)); }
  }
}, false));

function scene(f, t, ph) {
  const p = f < 32 ? Math.min(1, f / 28) : f < 40 ? 1 : 1 - (f - 40) / 8;
  blit(frameL);
  blit(pane);
  blit(frost[Math.round(p * 12)]);
  blit(sill);
  blit(icicles);
  if (p > 0.3) {
    for (let n = 0; n < 4; n++) {
      const q = (f + n * 6) % 24;
      if (q < 8) spark([48, 56, 52, 58][n], [20, 30, 48, 17][n], q > 2 && q < 6 ? 5 : 2, ICE[11]);
    }
  }
  const bob = Math.sin(ph * 2) * 2;
  blit(boots, 0, 0, 0, 0, bob);
  blit(robe, 0, 0, 0, 0, bob);
  blit(backArm, 0, 0, 0, 0, bob);
  blit(hairL, 0, 0, 0, 0, bob);
  blit(faces[f > 34 && f < 40 ? 1 : 0], 0, 0, 0, 0, bob);
  live(L => {
    cap(L, 24, 39 + bob, 32, 37, 2.3, 1.8, tub(ICE, ice, 0.04));
    ell(L, 33, 36.5, 2.7, 2.5, sph(PALE, null, 0.08));
    cap(L, 34, 35.5, 39.5, 34, 1.15, 0.75, tub(PALE, null, 0.1));
  });
  if (p > 0.05) spark(41, 34, f % 8 < 4 ? 8 : 5, ICE[10]);
  for (let n = 0; n < 5; n++) {
    const q = (t * 2 + n / 5) % 1;
    const x = [5, 31, 9, 33, 4][n] + Math.sin(q * TAU + n) * 2, y = [8, 6, 17, 48, 29][n] + q * 9;
    spark(x, y, 3, ICE[9], ICE[13]);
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
return jack_frost_hi;
},
function(){
const garden_snow_scoop_hi = (() => {
  // 雪かきスノーダンプ　12fps・48コマ
  const S = 76, DX = 6, DY = 3, ZOOM = 0.96;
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

const SNOW = ramp("66749c 8a9cc0 b0c2de d0def0 ecf4ff ffffff", 16);
const powder = (lx, ly, x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.18 + (h2(x, y) > 0.94 ? 0.2 : h2(y, x) > 0.95 ? -0.12 : 0);
const gloss = (lx, ly, x, y) => (vn(x * 0.07, y * 0.07) - 0.5) * 0.08 + (h2(x, y) > 0.985 ? 0.14 : 0);
const ground = layer(L => {
  poly(L, [[3, 59], [12, 57], [30, 59], [44, 57], [56, 55], [64, 59], [64, 64], [3, 64]], lin(SNOW, 30, 55, 32, 65, 0.86, 0.48, powder));
  stroke(L, [[3.4, 59], [12, 57], [30, 59], [44, 57], [56, 55], [63, 59]], 0.7, 0.7, flat(SNOW[15]));
  for (let x = 8; x < 62; x += 7) stroke(L, bez([x, 62], [x + 1.6, 61.2], [x + 3.4, 62]), 0.35, 0.3, flat(SNOW[5]));
});
function clump(L, x, y, rx, ry, b = 0) {
  const c = layer(M => ell(M, x, y, rx, ry, sph(SNOW, powder, 0.22 + b)));
  for (let i = 0; i < size * size; i++) if (c.d[i]) L.d[i] = c.d[i];
}
const piles = [0, 1, 2, 3, 4, 5].map(i => layer(L => {
  const s = 0.3 + i * 0.14;
  clump(L, 55, 56, 3 + s * 6, 2 + s * 5);
  clump(L, 60, 57, 2 + s * 3, 1.5 + s * 3, -0.04);
}));
const loads = [1, 2, 3, 4, 5].map(i => layer(L => {
  const load = i / 5;
  clump(L, 33, 49 - load * 3, 4 + load * 3, 2 + load * 4, -0.02);
  clump(L, 45, 49 - load * 2, 3 + load * 3, 2 + load * 4, -0.06);
  clump(L, 39, 47 - load * 4, 6 + load * 6, 3 + load * 7, 0.02);
}));
const handleBack = layer(L => stroke(L, [[24, 49], [10, 25]], 1.85, 1.85, tub(RED, gloss, -0.22)));
const panBack = layer(L => {
  poly(L, [[25, 37], [43, 35], [50, 52], [29, 55]], lin(RED, 28, 36, 46, 54, 0.42, 0.24, gloss));
  poly(L, [[28, 40], [42, 38], [47, 50], [31, 52]], lin(RED, 32, 39, 42, 52, 0.12, 0.32, gloss));
  stroke(L, [[25.6, 37.2], [42.8, 35.4], [49.6, 51.4]], 0.6, 0.6, flat(RED[9]));
});
const panFront = layer(L => {
  poly(L, [[20, 46], [29, 52], [28, 59], [20, 52]], lin(RED, 20, 46, 28, 58, 0.44, 0.26, gloss));
  poly(L, [[29, 52], [50, 51], [49, 57], [28, 59]], lin(RED, 34, 50, 38, 59, 0.66, 0.26, gloss));
  poly(L, [[20, 46], [29, 52], [50, 51], [49, 53], [29, 54.4], [20, 48]], lin(RED, 22, 46, 48, 54, 0.82, 0.58, gloss));
  stroke(L, [[20.2, 46.2], [29, 52], [50, 51]], 0.75, 0.75, flat(RED[11]));
  stroke(L, [[30, 55.6], [46, 54.6]], 0.4, 0.3, flat(RED[10]));
  for (const x of [31, 47]) ell(L, x, 56.4 - (x - 31) * 0.07, 0.6, 0.6, flat(STEEL[10]));
  stroke(L, [[30, 58.8], [48.6, 57]], 0.7, 0.7, flat(SNOW[9]));
});
const handleFront = layer(L => {
  stroke(L, [[29, 47], [17, 22]], 1.85, 1.85, tub(RED, gloss, 0.02));
  stroke(L, [[28.2, 46], [16.4, 22]], 0.45, 0.45, flat(RED[12]));
});
const grip = layer(L => {
  const ring = Array.from({ length: 33 }, (_, i) => [12.5 + Math.cos(i * TAU / 32) * 7, 21 + Math.sin(i * TAU / 32) * 6]);
  stroke(L, ring, 2.1, 2.1, tub(RED, gloss, 0.02));
  stroke(L, bez([5.6, 20], [7, 14.8], [13, 14.6]), 0.55, 0.45, flat(PINK[13]));
  cap(L, 7, 19, 17, 16, 1.75, 1.75, tub(BLACK, (lx, ly, x, y) => (((x + y) % 4) === 0 ? -0.18 : 0), 0.1));
});
const flying = Array.from({ length: 7 }, (_, i) => {
  const r = 1.4 + i * 0.6;
  return layer(L => clump(L, 30, 30, r, r * 0.9));
});

function scene(f, t, ph) {
  const k = f % 48;
  let dx = 0, ang = 0, load = 0;
  if (k < 18) { const q = k / 18; dx = -5 + q * 10; load = q; }
  else if (k < 24) { const q = (k - 18) / 6; dx = 5; ang = -0.42 * q; load = 1; }
  else if (k < 34) { dx = 5; ang = -0.42; load = 0; }
  else { const q = (k - 34) / 14; dx = 5 - 10 * q; ang = -0.42 * (1 - Math.min(1, q * 1.6)); }
  blit(ground);
  if (k < 20 || k > 40) {
    const s = k < 20 ? 1 - load * 0.7 : Math.min(1, (k - 40) / 8);
    blit(piles[Math.round(cl((s - 0.3) / 0.7, 0, 1) * 5)]);
  }
  blit(handleBack, ang, 40, 55, dx, 0);
  blit(panBack, ang, 40, 55, dx, 0);
  if (load > 0.05) blit(loads[cl(Math.ceil(load * 5) - 1, 0, 4)], ang, 40, 55, dx, 0);
  blit(panFront, ang, 40, 55, dx, 0);
  blit(handleFront, ang, 40, 55, dx, 0);
  blit(grip, ang, 40, 55, dx, 0);
  if (k >= 22 && k < 46) {
    const a = k - 22, burst = Math.max(0, a - 9);
    for (let n = 0; n < 7; n++) {
      const vx = 0.8 + (n % 3) * 0.3, vy = 3.6 - (n % 4) * 0.45;
      let x = 42 + n * 1.6 + vx * Math.min(a, 12) + burst * (n - 3) * 0.3;
      let y = 36 + (n % 3) * 3 - vy * a + 0.21 * a * a;
      y = Math.min(y, 56);
      x = Math.min(60, x);
      const r = Math.max(0, (n < 3 ? 5 : 3.4) - burst * 0.28);
      if (r > 1) at(flying[cl(Math.round((r - 1.4) / 0.6), 0, 6)], x, y);
      if (a > 8) { disc(x - 3 - burst * 0.3, y - 3, 1, SNOW[8]); disc(x + 2, y - 4 - (n % 3), 1.5, SNOW[9]); }
    }
  }
  for (let n = 0; n < 6; n++) {
    const q = (t * 2 + n / 6) % 1;
    disc([7, 24, 36, 50, 60, 45][n] + Math.sin(q * TAU) * 2, 5 + q * 30 + (n % 3) * 5, n % 2 ? 1 : 1.5, BLUE[10]);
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
return garden_snow_scoop_hi;
},
function(){
const potato_masher_hi = (() => {
  // ポテトマッシャー　12fps・48コマ
  const S = 70, DX = 0, DY = 1, ZOOM = 0.98;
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

const POTATO = ramp("6e3c08 a86810 d89a1c f4c22c ffdc4c ffee84 fffac4", 18);
const mash = (lx, ly, x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.22 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.1 + (h2(x, y) > 0.95 ? 0.12 : 0);
const plate = layer(L => {
  ell(L, 34, 52, 29.2, 11.2, sph(BLUE, mott(0.1, 0.06), -0.04));
  ell(L, 34, 48, 29, 8.2, lin(BLUE, 12, 40, 56, 58, 0.92, 0.52));
  ell(L, 34, 48.5, 26.2, 6.5, lin(CREAM, 14, 43, 52, 55, 0.72, 0.98, mott(0.08, 0.05)));
  stroke(L, Array.from({ length: 25 }, (_, i) => { const a = 0.3 + i * 2.54 / 24; return [34 + Math.cos(a) * 24, 56 + Math.sin(a) * 5]; }), 0.8, 0.8, flat(BLUE[13]));
  for (let k = 0; k < 9; k++) { const a = 0.45 + k * 0.28; ell(L, 34 + Math.cos(a) * 26, 54.6 + Math.sin(a) * 6.4, 0.6, 0.6, flat(GOLD[11])); }
});
function lump(L, x, y, rx, ry, b = 0) {
  const c = layer(M => ell(M, x, y, rx, ry, sph(POTATO, mash, 0.04 + b)));
  for (let i = 0; i < size * size; i++) if (c.d[i]) L.d[i] = c.d[i];
}
const bases = [0, 1, 2, 3, 4].map(i => layer(L => {
  const press = i / 4;
  lump(L, 16, 47, 7.1, 5.1, -0.04);
  lump(L, 52, 47, 7.1, 5.1, -0.08);
  lump(L, 34, 50 + press, 17 + press * 4, 5 - press * 1.2);
}));
const tops = layer(L => {
  lump(L, 27, 46, 7.1, 6.1, 0.02);
  lump(L, 40, 46, 7.6, 6.6, -0.02);
  for (const [x, y] of [[25, 45], [42, 47], [30, 49], [37, 43]]) ell(L, x, y, 0.55, 0.5, flat(POTATO[4]));
  for (const [x, y] of [[24, 43], [38, 42]]) stroke(L, bez([x, y], [x + 1.6, y - 1.4], [x + 3.6, y - 0.6]), 0.4, 0.3, flat(POTATO[16]));
});
const masher = layer(L => {
  const hy = 37;
  stroke(L, [[29, hy - 3], [32, 25], [34, 21]], 1.55, 1.55, tub(STEEL, null, 0.08));
  stroke(L, [[39, hy - 3], [36, 25], [34, 21]], 1.55, 1.55, tub(STEEL, null, -0.12));
  const w = [[15, hy - 4], [19, hy + 4], [25, hy - 4], [31, hy + 4], [37, hy - 4], [43, hy + 4], [49, hy - 4], [53, hy + 3]];
  stroke(L, w, 1.95, 1.95, tub(STEEL, null, 0.02));
  stroke(L, w.map(q => [q[0] - 0.5, q[1] - 0.8]), 0.45, 0.45, flat(STEEL[13]));
  cap(L, 15, hy - 4, 53, hy - 4, 1.35, 1.35, tub(STEEL, streak(0.05, 0.7, 0.2), 0.1));
  cap(L, 29, hy - 4, 39, hy - 4, 2.1, 2.1, tub(STEEL, null, -0.06));
  for (const x of [30.6, 37.4]) ell(L, x, hy - 4, 0.6, 0.6, flat(STEEL[2]));
});
const grip = layer(L => {
  const grain = (lx, ly, x, y) => (vn(x * 0.4, y * 0.05) - 0.5) * 0.32 + Math.sin(lx * 3 + vn(x * 0.05, y * 0.08) * 5) * 0.06;
  poly(L, [[30, 6], [39, 6], [38, 20], [31, 20]], cyl(WOOD, 29, 40.4, grain, 0.06));
  ell(L, 34.5, 7, 6.1, 4.1, sph(WOOD, grain, 0.08));
  poly(L, [[31, 16], [39, 16], [39, 18], [31, 18]], cyl(WOOD, 29, 41, null, -0.28));
  stroke(L, bez([32, 9], [31.6, 12], [32.8, 15]), 0.45, 0.3, flat(WOOD[13]));
  poly(L, [[30, 19.6], [39, 19.6], [39, 24], [30, 24]], cyl(STEEL, 28.8, 40.6, streak(0.05, 0.8, 0.14)));
  stroke(L, [[30.4, 21.8], [38.6, 21.8]], 0.3, 0.3, flat(STEEL[3]));
});
const squeeze = [1, 2, 3, 4, 5].map(i => layer(L => {
  const s = i / 5, hy = 45;
  [[19, -2], [25, 2], [31, -2], [37, 2], [43, -2], [49, 2]].forEach(([x, o]) => {
    lump(L, x, hy + o - (o < 0 ? s * 1.5 : -s), 1.2 + s * 1.8, 1 + s * 2.2, 0.08);
    ell(L, x - 0.5 - s * 0.4, hy + o - (o < 0 ? s * 1.5 : -s) - s, 0.45, 0.55, flat(POTATO[17]));
  });
}, false));

function scene(f, t, ph) {
  const k = f % 24;
  const press = k < 8 ? (k / 8) * (k / 8) : k < 15 ? 1 : 1 - (k - 15) / 9;
  const dy = press * 8;
  blit(plate);
  blit(bases[Math.round(press * 4)]);
  if (press < 0.6) blit(tops, 0, 0, 0, 0, dy * 0.6);
  blit(masher, 0, 0, 0, 0, dy);
  if (press > 0.45) {
    const s = (press - 0.45) / 0.55;
    blit(squeeze[cl(Math.ceil(s * 5) - 1, 0, 4)], 0, 0, 0, 0, dy - 8);
  }
  blit(grip, 0, 0, 0, 0, dy);
  if (k >= 8 && k < 14) {
    const a = k - 8;
    for (const s of [-1, 1]) {
      for (let n = 0; n < 3; n++) {
        const x = 34 + s * (21 + a * 1.2 + n), y = 40 - n * 4 - a;
        disc(x, y, n ? 1.5 : 2, POTATO[n ? 13 : 9]);
        disc(x - 0.4, y - 0.4, 0.5, POTATO[17]);
      }
      spark(34 + s * (20 + a), 43 - a * 2, 4, GOLD[9], GOLD[13]);
    }
  }
  for (let n = 0; n < 3; n++) {
    const q = (t * 2 + n / 3) % 1;
    const x = [9, 58, 52][n] + Math.sin(q * 7) * 2, y = 40 - q * 22;
    if (q < 0.85) {
      for (let j = 0; j < 12; j++) disc(x + Math.sin(j * 0.55 + ph * 2) * 1.2, y - j * 0.4, j > 2 && j < 9 ? 1 : 0.5, STEEL[10]);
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
return potato_masher_hi;
},
function(){
const netting_needle_hi = (() => {
  // 漁網を繕う網針　12fps・48コマ
  const S = 76, OX = 1, OY = 0, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const twine = M("hijkl", "straw"), blue = M("FGHIJ", "cloth"), wood = M("jkllp", "wood", 0.5), bar = M("ijkl", "wood"), knot = M("ijk", "soft");
  const node = (i, j) => [7 + i * 10 + (j % 2) * 5, 30 + j * 8];
  const torn = [], mesh = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
    const a = node(i, j);
    for (const dx of [-5, 5]) {
      const b = [a[0] + dx, a[1] + 8];
      if (b[0] < 6 || b[0] > 62 || a[0] > 62) continue;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      (Math.abs(mx - 33) < 11 && Math.abs(my - 46) < 9 ? torn : mesh).push([a, b]);
    }
  }
  function cord(a, b, m) {
    cap(a[0], a[1], b[0], b[1], 0.85, 0.85, (x, y, X, Y, v) => pick(m, v * 0.85 + (((X + Y * 2) % 5) < 2 ? 0.16 : -0.02), X, Y));
  }
  function netBase() {
    for (const [a, b] of mesh) cord(a, b, twine);
    for (const [a, b] of torn) { cap(a[0], a[1], a[0] + (b[0] - a[0]) * 0.18, a[1] + 1.8, 0.7, 0.35, twine); }
    for (let j = 1; j < 4; j++) for (let i = 0; i < 6; i++) {
      const a = node(i, j);
      if (a[0] <= 62 && !(Math.abs(a[0] - 33) < 8 && Math.abs(a[1] - 46) < 6)) {
        ell(a[0], a[1], 1.6, 1.4, knot);
        stroke(a[0] - 1, a[1] + 0.5, a[0] + 1, a[1] - 0.5, C("h"), 1);
      }
    }
    part(() => {
      cap(6, 30, 62, 30, 2, 2, bar);
      cap(6, 62, 62, 62, 1.6, 1.6, bar);
      for (let x = 12; x < 60; x += 10) {
        for (const [yy, r] of [[30, 2.1], [62, 1.7]]) {
          for (let k = -1; k <= 1; k++) stroke(x + k * 0.8 - 0.5, yy - r, x + k * 0.8 + 0.5, yy + r, k ? C("s") : C("t"), 1, true);
        }
      }
      for (const yy of [30, 62]) for (const xx of [6, 62]) { ell(xx, yy, 1.2, 1.7, M("hij", "wood")); }
    });
  }
  function scene(f, ph) {
    const done = Math.floor(((f + 12) % N) / N * (torn.length + 2));
    const d = Math.min(done, torn.length);
    L("net", netBase);
    B("fix" + d, () => {
      torn.forEach(([a, b], n) => {
        if (n >= d) return;
        cord(a, b, blue);
        ell(b[0], b[1], 1.6, 1.4, blue); stroke(b[0] - 1, b[1] + 0.4, b[0] + 1, b[1] - 0.4, C("F"), 1);
      });
    });
    const cur = torn[Math.min(done, torn.length - 1)];
    const dip = Math.round(2.5 * Math.sin(ph * 6));
    const tx = Math.round((cur[0][0] + cur[1][0]) / 2) + 1 - dip;
    const ty = Math.round((cur[0][1] + cur[1][1]) / 2) - 2 + dip;
    const ux = 0.68, uy = -0.73;
    const at = (l, w) => [tx + ux * l - uy * w, ty + uy * l + ux * w];
    const t0 = at(29, 0);
    path([t0, [(t0[0] + cur[0][0]) / 2 - 1, (t0[1] + cur[0][1]) / 2 + 3], cur[0]], C("G"), 2);
    path([[t0[0] + 0.6, t0[1]], [(t0[0] + cur[0][0]) / 2 - 0.4, (t0[1] + cur[0][1]) / 2 + 3], [cur[0][0] + 0.6, cur[0][1]]], C("I"), 1);
    // 網針本体（原点基準で一度だけ描いて移動する）
    const bt = (l, w) => [30 + ux * l - uy * w, 45 + uy * l + ux * w];
    L("needle", () => {
      poly([bt(0, 0), bt(8, -5), bt(30, -5), bt(34, -3), bt(28, 0), bt(34, 3), bt(30, 5), bt(8, 5)], wood);
      for (const w of [-3.2, -1.2, 2.6]) path([bt(5, w * 0.5), bt(14, w), bt(27, w * 0.9)], C("k"), 1, true);
      poly([bt(5, 0), bt(10, -2.2), bt(17, 0), bt(10, 2.2)], M("hhi", "flat"), false, 0.8);
      cap(...bt(7, 0), ...bt(14, 0), 0.75, 0.6, wood);
      for (let l = 17; l <= 26; l += 2.25) {
        part(() => cap(...bt(l, -5), ...bt(l + 2, 5), 1.25, 1.25, (x, y, X, Y, v) => pick(blue, v * 0.9 + (((X - Y) % 4 + 4) % 4 < 1 ? -0.16 : 0.04), X, Y)));
      }
      stroke(...bt(8, -4.3), ...bt(28, -4.3), C("p"), 1, true);
    }, tx - 30, ty - 45);
    if (done >= torn.length) {
      sparkle(22, 40, 2, "H", "W");
      sparkle(45, 52, 3, "H", "W");
    }
    sparkle(at(10, -5)[0] - 1, at(10, -5)[1] - 2, f % 24 < 8 ? 2 : 1, "o", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return netting_needle_hi;
},
function(){
const surveyor_hi = (() => {
  // 測量士　12fps・48コマ
  const S = 76, OX = 5, OY = 2, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const red = M("abcde", "soft"), white = M("OPvW", "soft"), wood = M("hijkl", "wood"), jeans = M("FGH", "cloth"), boot = M("hhij", "stone", 0.6);
  const vest = M("5678", "cloth"), refl = M("OPvW", "metal"), skin = M("12344", "skin"), hair = M("hij", "fur"), helm = M("mnoop", "soft", 0.9);
  const body = M("LMNOP", "metal", 0.6), yel = M("mnop", "soft", 0.8), lens = M("FGHIJ", "flat", 1), sleeve = M("567", "cloth");
  function staff() {
    rect(56, 8, 6, 55, (x, y, X, Y, v) => pick(Math.floor((y - 8) / 7) % 2 ? white : red, v + (x > 59.5 ? -0.14 : 0.04), X, Y));
    for (let y = 9; y < 62; y += 2) stroke(56, y, 57 + ((y % 4) === 3 ? 1.6 : 0.4), y, C("K"), 1);
    rect(55.5, 6.5, 7, 2, body); rect(55.5, 62, 7, 2, body);
    stroke(59.6, 9, 59.6, 61, C("s"), 1);
  }
  function tripod() {
    cap(41, 34, 33, 61, 1.6, 1.3, wood);
    cap(42, 34, 50, 61, 1.6, 1.3, wood);
    cap(41, 34, 42, 59, 1.4, 1.2, M("hij", "wood"));
    for (const [x0, x1] of [[41, 33], [42, 50], [41, 42]]) {
      const x = x0 + (x1 - x0) * 0.55;
      rect(x - 1.5, 47.5, 4, 2, body);
      cap(x1, 59, x1 + (x1 - x0) * 0.04, 62.5, 0.9, 0.3, body);
    }
    rect(36, 32, 11, 4, body);
    rect(38, 35, 7, 2, M("LMN", "metal"));
    dot(37.5, 34, 0.7, C("P")); dot(45, 34, 0.7, C("P"));
  }
  function legs() {
    cap(17, 46, 14, 58, 3.6, 3, jeans);
    cap(23, 46, 26, 58, 3.6, 3, jeans);
    path([[17, 48], [15, 57]], C("F"), 1, true); path([[23, 48], [25, 57]], C("F"), 1, true);
    for (const x of [14, 28]) {
      part(() => {
        ell(x, 60, 5, 3, boot);
        path([[x - 4, 61.8], [x + 4, 61.8]], C("h"), 2, true);
        for (let k = 0; k < 3; k++) stroke(x - 1.5 + k * 1.4, 57.8, x - 0.5 + k * 1.4, 59, C("t"), 1, true);
      });
    }
  }
  function torso() {
    poly([[14, 30], [26, 29], [29, 48], [13, 48]], vest, false, 2.5);
    for (const y of [37.5, 43]) rect(12, y, 19, 2, refl, true);
    rect(20, 29.5, 2, 19, refl, true);
    stroke(20.9, 30, 20.9, 47, C("N"), 1, true);
    path([[15, 31], [19, 35], [21, 31], [24, 34], [26, 30]], C("5"), 1, true);
    rect(23, 32, 3, 3, M("nop", "flat"));
    stroke(24, 31, 24, 34, C("F"), 1);
  }
  function head(shut) {
    ell(22, 21, 9, 9, skin);
    ell(14, 24, 2.4, 4.4, hair);
    ell(17.5, 22, 1.6, 2.2, M("123", "skin")); stroke(17.5, 21.2, 18, 23, C("1"), 1);
    eye(27, 19, shut);
    path([[26, 17.6], [30, 17.4]], C("i"), 2);
    path([[30, 22], [31.3, 23.4], [29.8, 23.8]], C("1"), 1);
    path([[26.5, 26.4], [28.2, 27], [30, 26]], C("a"), 2);
    ell(24, 24.5, 2, 1.2, M("2xx", "skin"));
    part(() => {
      ell(21, 14, 11, 7, helm);
      path([[21, 7.4], [22, 13], [22, 17]], C("p"), 2, true);
      path([[14, 10], [13, 17]], C("n"), 1, true);
      ell(27, 12.5, 2.2, 1.6, M("vW", "flat"), true);
    });
    part(() => { rect(9, 17, 26, 2, M("mnoo", "soft")); stroke(10, 16.8, 28, 16.8, C("p"), 1); });
    path([[15, 19], [17, 27], [22, 29.6]], C("L"), 1, true);
  }
  function scope() {
    rect(36, 18, 11, 14, yel, false, 2.2);
    rect(31, 20, 5, 5, body);
    path([[31, 20], [31, 24.6]], C("9"), 2);
    rect(47, 19, 5, 8, M("LMN", "metal"));
    for (let x = 48; x < 51.5; x += 1.4) stroke(x, 19.4, x, 26, C("0"), 1, true);
    ell(51, 23, 2.4, 4.4, lens); dot(50.4, 21.2, 0.7, C("W"));
    part(() => { ell(41.5, 28, 2.6, 2.6, body); dot(41.5, 28, 0.9, C("0")); });
    rect(38, 16, 7, 2, body);
    rect(37.5, 20.5, 7, 4, M("9LX", "flat"));
    stroke(38.4, 21.4, 40, 21.4, C("Z"), 1); stroke(38.4, 23, 43, 23, C("D"), 1);
    for (const [x, y] of [[36.6, 18.6], [45.4, 18.6], [36.6, 30.4], [45.4, 30.4]]) dot(x, y, 0.5, C("m"));
  }
  function arm() {
    cap(23, 34, 30, 39, 2.8, 2.4, sleeve);
    cap(30, 39, 37, 29, 2.3, 2, sleeve);
    part(() => {
      ell(37, 29, 2.6, 2.6, M("234", "skin"));
      stroke(36, 28.4, 39, 27.8, C("1"), 1, true); stroke(36.4, 30, 39, 29.4, C("1"), 1, true);
    });
  }
  function scene(f, ph) {
    const bob = f % 24 < 12 ? 0 : 1;
    L("staff", staff);
    sparkle(61, 10 + (f % 24) * 2, f % 8 < 4 ? 3 : 2, "o", "W");
    L("tripod", tripod);
    L("legs", legs);
    L("torso", torso, 0, bob);
    const shut = f % 48 > 30 && f % 48 < 34;
    L("head" + shut, () => head(shut), 0, bob);
    L("scope", scope);
    L("arm" + bob, () => arm());
    const wave = Math.round(3 * Math.sin(ph * 4));
    L("wave" + wave + "_" + bob, () => {
      cap(16, 33 + bob, 8, 35, 3, 2.5, vest);
      cap(8, 35, 7 + wave * 0.5, 24, 2.5, 2.2, vest);
      part(() => {
        const hx = 7 + wave;
        ell(hx, 20.5, 3.2, 3.2, skin);
        for (let k = -1; k <= 2; k++) cap(hx + k * 1.45 - 0.7, 19, hx + k * 1.9 - 0.9, 15.6 + Math.abs(k - 0.4) * 0.7, 0.8, 0.7, skin);
        cap(hx + 2.4, 21.5, hx + 4.6, 19.4, 1, 0.8, skin);
        rect(hx - 2.6, 23, 5, 1.6, M("567", "cloth"));
      });
    });
    if (f % 12 < 6) {
      fleck(12, 13, 14, 11, C("n"), 2); fleck(3, 14, 5, 12, C("n"), 2); fleck(8, 11, 8, 9, C("o"), 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return surveyor_hi;
},
function(){
const ventriloquist_hi = (() => {
  // 腹話術師と相棒人形　12fps・48コマ
  const S = 72, OX = 1, OY = 1, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const suit = M("QRRS", "cloth"), shirt = M("tuvW", "cloth"), bow = M("bcde", "cloth", 0.5), pants = M("90LM", "cloth"), shoe = M("hhij", "soft", 1);
  const skin = M("12344", "skin"), hair = M("hijk", "fur", 0.4), chair = M("ijkl", "wood"), sweater = M("ABCDE", "knit"), doll = M("jkll8", "wood", 0.3);
  const orange = M("5678", "fur"), red = M("abcd", "soft", 0.8), gold = M("nop", "metal");
  function chairL() {
    rect(12, 53, 24, 3, chair);
    cap(14, 56, 11, 62, 1.4, 1.4, chair);
    cap(34, 56, 37, 62, 1.4, 1.4, chair);
    cap(13, 59.5, 35, 59.5, 0.8, 0.8, chair);
  }
  function torso() {
    poly([[11, 30], [30, 30], [33, 53], [8, 53]], suit, false, 3);
    poly([[16, 30], [26, 30], [21, 42]], shirt, false, 1);
    path([[16, 30], [18, 37], [15, 38], [21, 44]], C("Q"), 2, true);
    path([[26, 30], [24, 37], [27, 38], [21, 44]], C("Q"), 2, true);
    path([[16.6, 30], [19, 37]], C("S"), 1, true);
    for (const y of [46, 50]) { dot(21, y, 0.9, C("o")); dot(20.7, y - 0.3, 0.35, C("W")); }
    path([[11, 43], [15, 42]], C("Q"), 1, true); rect(12, 39, 2, 2, M("de", "flat"), true);
    part(() => {
      poly([[15, 29], [21, 31.5], [15, 35]], bow, false, 1.4);
      poly([[27, 29], [21, 31.5], [27, 35]], bow, false, 1.4);
      path([[16, 30.5], [19, 31.8]], C("a"), 1); path([[26, 30.5], [23, 31.8]], C("a"), 1);
      ell(21, 32, 1.8, 2, bow);
    });
  }
  function legs() {
    cap(16, 51, 40, 51, 4.5, 4, pants);
    cap(40, 51, 42, 60, 3.6, 3, pants);
    path([[18, 49.5], [38, 49.5]], C("M"), 1, true);
    part(() => { ell(44, 61, 5, 2.5, shoe); dot(46, 60, 0.7, C("t")); });
  }
  function head(look, shut) {
    ell(21, 18, 11, 11, skin);
    ell(10, 20, 2.4, 3.2, skin); stroke(10, 19, 10.5, 21.4, C("1"), 1);
    part(() => {
      ell(20, 11, 12, 6.5, hair);
      ell(12, 15, 4, 6, hair);
      poly([[20, 8], [34, 13], [22, 14]], hair);
      path([[13, 10], [20, 7], [30, 11]], C("k"), 1, true);
      path([[12, 13], [18, 9.5], [27, 10.5]], C("h"), 1, true);
      path([[15, 8.6], [22, 6.4]], C("l"), 1, true);
    });
    const ex = look ? [22, 29] : [19, 26];
    for (const x of ex) { eye(x, 17, shut); path([[x - 1, 15.3], [x + 2, 15]], C("i"), 2); }
    const nx = look ? 27 : 24.5;
    path([[nx, 20], [nx + 1.1, 21.8], [nx - 0.2, 22]], C("1"), 1);
    ell(17, 23, 2, 1.2, M("2xx", "skin")); ell(29.5, 23, 2, 1.2, M("2xx", "skin"));
    path([[21, 24], [23, 25.2], [26, 24]], C("a"), 2);
  }
  function dollBody() {
    poly([[39, 40], [52, 40], [55, 50], [36, 50]], sweater, false, 2.5);
    cap(40, 48, 36, 54, 2.5, 2.2, M("hij", "cloth"));
    cap(50, 48, 52, 56, 2.5, 2.2, M("hij", "cloth"));
    for (const [x, y] of [[36, 56], [53, 58]]) part(() => { ell(x, y, 3.6, 2.6, red); path([[x - 2.5, y + 1.6], [x + 2.5, y + 1.6]], C("v"), 1, true); });
    rect(45, 41, 2, 8, gold);
    for (let y = 42; y < 49; y += 2.5) dot(45.5, y, 0.55, C("m"));
    cap(52, 42, 58, 47, 2.2, 1.8, sweater);
    part(() => { ell(59, 49, 2.3, 2.3, doll); stroke(58, 49.6, 60.6, 48.8, C("i"), 1, true); });
  }
  function dollHead(look) {
    const hx = 46, hy = 27;
    ell(hx, hy - 4, 11.5, 9, orange);
    part(() => {
      ell(hx, hy + 1, 9.5, 9, doll);
      path([[hx - 8, hy + 2], [hx - 4, hy + 8]], C("j"), 1, true);
    });
    part(() => {
      ell(hx - 5, hy - 7, 6, 4, orange); ell(hx + 5, hy - 6, 5, 3.5, orange); ell(hx, hy - 9, 3, 3.5, orange);
      path([[hx - 8, hy - 6], [hx - 5, hy - 9.5], [hx - 1, hy - 10]], C("8"), 1, true);
    });
    const off = look ? -1 : 0;
    for (const ex of [hx - 4, hx + 4]) {
      part(() => ell(ex, hy - 1, 3, 3.2, M("OPvWW", "flat")));
      ell(ex + off, hy - 0.6, 1.7, 2, C("i")); ell(ex + off, hy - 0.6, 1, 1.3, C("K"));
      dot(ex - 0.7 + off, hy - 1.5, 0.6, C("W"));
      path([[ex - 2, hy - 5], [ex, hy - 5.6], [ex + 2, hy - 5]], C("5"), 2);
    }
    ell(hx - 6, hy + 3, 2, 1.5, M("xe", "soft")); ell(hx + 6, hy + 3, 2, 1.5, M("xe", "soft"));
    ell(hx + 0.3, hy + 2.2, 1.3, 2, M("jkl", "wood"));
    for (let k = 0; k < 6; k++) dot(hx - 4 + (k % 3) * 0.9 + (k > 2 ? 7 : 0), hy + 2 + (k % 2), 0.28, C("j"));
  }
  function scene(f, ph) {
    const look = (f >= 16 && f < 32) ? 1 : 0;
    const talking = !(f >= 22 && f < 28);
    const jaw = talking ? [0, 2, 3, 1][Math.floor(f / 2) % 4] : 0;
    const tilt = Math.round(1.5 * Math.sin(ph * 2));
    L("chair", chairL);
    L("torso", torso);
    L("legs", legs);
    const shut = !look && (f % 48 === 8 || f % 48 === 9);
    L("head" + look + shut, () => head(look, shut));
    L("dbody", dollBody);
    L("dhead" + look, () => dollHead(look), tilt, 0);
    const hx = 46 + tilt, hy = 27;
    L("jaw" + jaw + "_" + tilt, () => {
      if (jaw) rect(hx - 3, hy + 5, 7, jaw + 0.6, M("aab", "flat"));
      rect(hx - 4, hy + 5 + jaw, 9, 4, doll, false, 1.6);
      rect(hx - 3, hy + 8.6 + jaw, 7, 1.4, M("jk", "wood"));
      path([[hx - 4, hy + 5 + jaw], [hx + 4, hy + 5 + jaw]], C("c"), 2);
      path([[hx - 5, hy + 5], [hx - 4.6, hy + 9]], C("i"), 1);
      path([[hx + 5, hy + 5], [hx + 4.6, hy + 9]], C("i"), 1);
    });
    L("hand", () => {
      cap(28, 34, 34, 45, 3.2, 2.8, suit);
      cap(34, 45, 40, 44, 2.6, 2.4, suit);
      rect(38, 42, 2, 5, shirt);
      part(() => { ell(41.5, 44, 3, 3, skin); for (let k = 0; k < 3; k++) stroke(41.4, 42.8 + k * 1.3, 44, 42.6 + k * 1.3, C("1"), 1, true); });
    });
    if (talking && f % 8 < 5) {
      fleck(58, 30, 60, 28, C("H"), 2); fleck(59.5, 33, 62.5, 33, C("H"), 2); fleck(58, 36, 60, 38, C("H"), 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return ventriloquist_hi;
},
function(){
const samba_dancer_hi = (() => {
  // 祝祭のサンバダンサー　12fps・48コマ
  const S = 72, OX = 3, OY = 3, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const skin = M("1234", "skin"), hair = M("hhij", "fur", 0.6), gold = M("mnop", "metal", 0.8), pink = M("TUV", "soft", 1), red = M("cde", "soft", 1);
  const feathers = ["abcde", "5678", "mnop", "BCDE", "XYZJ", "GHIJ", "QRSV", "TUV", "abcde"].map(k => ({ k: k, m: M(k, "soft") }));
  const sequin = (m) => (x, y, X, Y, v) => h2(X >> 1, Y >> 1) > 0.86 ? C("W") : pick(m, v + (((X >> 1) + (Y >> 1)) & 1 ? 0.14 : -0.08), X, Y);
  const top = 26;
  // 一枚の羽根（軸と細かい羽枝）
  function plume(i, sway) {
    const a = (-180 + 22.5 * i) * Math.PI / 180 + sway;
    const len = i === 0 || i === 8 ? 24 : 20;
    const bx = 34 + Math.cos(a) * 9, by = top + Math.sin(a) * 8;
    const ex = 34 + Math.cos(a) * len, ey = top + Math.sin(a) * len;
    const f = feathers[i], dx = ex - bx, dy = ey - by, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const m = f.m;
    cap(bx, by, ex, ey, 2.2, 3.9, (x, y, X, Y, v) => {
      const al = (x - bx) * ux + (y - by) * uy, sd = -(x - bx) * uy + (y - by) * ux;
      const barb = ((al - Math.abs(sd) * 0.9) * 1.7 + 100) % 2;
      return pick(m, v + (barb < 0.5 ? -0.2 : barb < 1 ? 0.06 : 0.1) + (sd < 0 ? 0.05 : -0.05), X, Y);
    });
    stroke(bx, by, ex, ey, C(f.k[f.k.length - 1]), 1);
    ell(ex, ey, 1.9, 1.9, M("HIJ", "flat"));
    ell(ex, ey, 1.1, 1.1, M(f.k, "flat"));
    dot(ex - 0.4, ey - 0.5, 0.45, C("W"));
  }
  function leg(hip, side, lift) {
    const x0 = side < 0 ? 31 + hip : 37 + hip, kx = side < 0 ? 28 : 40;
    const fx = side < 0 ? 27 - lift / 2 : 41 + lift / 2;
    cap(x0, 47, kx, 54 - lift, 3.2, 2.4, skin);
    cap(kx, 54 - lift, fx, 60 - lift, 2.4, 1.8, skin);
    part(() => {
      ell(fx + side, 61 - lift, 3.5, 2, gold);
      stroke(fx - 1.6, 58.6 - lift, fx + 1.6, 58 - lift, C("o"), 2);
      dot(fx + side, 60.4 - lift, 0.6, C("d"));
    });
    stroke(kx - 2.2, 54 - lift, kx + 2.2, 53.4 - lift, C("o"), 2, true);
  }
  function trunk(hip) {
    poly([[28, 33], [41, 33], [37 + hip, 44], [31 + hip, 44]], skin, false, 2.5);
    part(() => { ell(31, 36, 4, 3.2, sequin(pink)); ell(38, 36, 4, 3.2, sequin(pink)); });
    path([[28, 34], [31, 33.2], [34.5, 36], [38, 33.2], [41, 34]], C("o"), 2);
    dot(31, 35, 0.8, C("W")); dot(38, 35, 0.8, C("W"));
    dot(34 + hip, 41, 0.6, C("1"));
  }
  function skirt(hip, ph) {
    poly([[29 + hip, 43], [40 + hip, 43], [42 + hip, 48], [27 + hip, 48]], sequin(gold), false, 1.4);
    for (let i = 0; i < 13; i++) {
      const x = 28 + i + hip, sway = Math.sin(ph * 3 - 1 + i * 0.2) * 2;
      const ex = x + sway + (i - 6) * 0.3, ey = 52 + (i % 4 === 2 ? 2 : (i % 2)) ;
      cap(x, 48, ex, ey, 0.55, 0.45, M(i % 2 ? "TUV" : "nop", "flat"));
      dot(ex, ey + 0.4, 0.6, C(i % 2 ? "V" : "p"));
    }
    part(() => { ell(34 + hip, 45, 3, 3, gold); ell(34 + hip, 45, 2.1, 2.1, red); dot(33.4 + hip, 44.3, 0.6, C("W")); });
  }
  function armL(a) {
    cap(29, 34, 19, 38 + a * 0.5, 2.4, 2, skin);
    cap(19, 38 + a * 0.5, 12, 31 + a, 2, 1.7, skin);
    ell(12, 30 + a, 2.3, 2.3, skin);
    for (let k = 0; k < 3; k++) cap(10.6 + k * 1.3, 29 + a, 10 + k * 1.6, 27 + a, 0.55, 0.45, skin);
    part(() => rect(13.6, 31.5 + a, 2.4, 3.2, gold));
  }
  function armR(a) {
    cap(40, 34, 50, 38 - a * 0.5, 2.4, 2, skin);
    cap(50, 38 - a * 0.5, 57, 31 - a, 2, 1.7, skin);
    ell(57, 30 - a, 2.3, 2.3, skin);
    for (let k = 0; k < 3; k++) cap(56 + k * 1.3, 29 - a, 55.8 + k * 1.7, 27 - a, 0.55, 0.45, skin);
    part(() => rect(52.6, 31.5 - a, 2.4, 3.2, gold));
  }
  function head(shut) {
    ell(34.5, 25, 9.2, 9.2, hair);
    part(() => {
      ell(34.5, 26, 7, 7.5, skin);
      eye(30, 24, shut); eye(37, 24, shut);
      path([[29.4, 22.8], [32, 22.4]], C("h"), 1); path([[37, 22.4], [39.6, 22.8]], C("h"), 1);
      ell(29.4, 29, 1.6, 1.1, M("2xx", "skin")); ell(39.8, 29, 1.6, 1.1, M("2xx", "skin"));
      path([[34.4, 27], [35, 28], [34.2, 28.2]], C("1"), 1);
      ell(34.6, 30, 2.3, 1.2, C("a")); ell(34.6, 30.5, 1.4, 0.6, C("e"));
      stroke(33.2, 29.4, 36, 29.4, C("W"), 1);
    });
    part(() => { ell(34.5, 19, 8.2, 3.5, hair); path([[28, 19], [32, 17], [38, 17.6]], C("k"), 1, true); });
    part(() => {
      rect(28, 18, 14, 2, sequin(gold));
      ell(34.5, 17, 3.2, 3.2, gold); ell(34.5, 17, 2.2, 2.2, red); dot(33.7, 16.2, 0.7, C("W"));
      for (const x of [29, 31, 38, 40]) dot(x, 18.7, 0.7, C(x % 2 ? "J" : "E"));
    });
    for (const x of [26.4, 43.2]) { stroke(x, 27, x, 29, C("n"), 1); dot(x, 30, 1.1, C("o")); dot(x - 0.3, 29.6, 0.4, C("W")); }
  }
  function scene(f, ph) {
    const hip = Math.round(3 * Math.sin(ph * 3));
    const hop = Math.abs(Math.cos(ph * 3)) > 0.7 ? 1 : 0;
    for (let i = 0; i < 9; i++) {
      const s = Math.round(0.09 * Math.sin(ph * 3 + i * 0.8) * 40) / 40;
      L("pl" + i + "_" + s, () => plume(i, s), 0, hop);
    }
    const lift = hip > 1 ? 4 : 0, lift2 = hip < -1 ? 4 : 0;
    L("legL" + hip, () => leg(hip, -1, lift));
    L("legR" + hip, () => leg(hip, 1, lift2));
    L("trunk" + hip, () => trunk(hip), 0, hop);
    const k = f % 16;
    L("skirt" + k, () => skirt(hip, ph));
    const arm = Math.round(3 * Math.sin(ph * 3 + 1));
    L("armL" + arm, () => armL(arm), 0, hop * (1 - 0.5));
    L("armR" + arm, () => armR(arm), 0, hop * (1 - 0.5));
    const shut = f % 24 > 19;
    L("head" + shut, () => head(shut), 0, hop);
    const conf = ["U", "H", "o", "D", "S", "7"];
    for (let i = 0; i < 12; i++) {
      const x = 4 + (i * 23) % 60 + Math.sin(ph * 2 + i), y = 6 + ((i * 17 + f * (i % 2 ? 1 : 2) * 1.25) % 56);
      const c = C(conf[i % 6]), t = (f + i * 3) % 12;
      const w = t < 3 ? 1.4 : t < 6 ? 0.8 : t < 9 ? 0.2 : 0.8;
      for (let q = 0; q < 3; q++) fleck(x - w / 2, y + q * 0.45, x + w / 2, y + q * 0.45 + (i % 2 ? 0.5 : -0.5), q === 0 ? mix(c, C("W"), 0.4) : c);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return samba_dancer_hi;
},
function(){
const voice_actor_hi = (() => {
  // 収録中の声優　12fps・48コマ
  const S = 72, OX = 2, OY = 3, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], cache = new Map(), pool = [];
  let g = fb;
  const PAL = {
    K: "251728", "9": "1c1c30", "0": "3a3358", W: "ffffff", v: "fffaf2", u: "fff0de", t: "ecd2b8", s: "c9a98f",
    "1": "a8603f", "2": "d98c62", "3": "f5b88a", "4": "ffd9b0",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58", x: "ff9a8a",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    h: "43231c", i: "6b3a22", j: "99582c", k: "c07f3e", l: "e0a862",
    A: "14402e", B: "1f6b3c", C: "33994a", D: "62c454", E: "b4ec7a",
    F: "1d2b66", G: "2c4fa8", H: "3b82d6", I: "66b8f0", J: "bdeaff",
    L: "3c3b55", M: "62647f", N: "8e93ac", O: "bcc3d6", P: "e2e8f4",
    Q: "4b2370", R: "7b3fa8", S: "b56ad8", T: "c23a78", U: "ff72aa", V: "ffc0d8",
    X: "12565c", Y: "1f9a96", Z: "5fd8c4", "5": "a8420f", "6": "e4701a", "7": "ff9c32", "8": "ffc36a"
  };
  function rgb(r, gr, b) { return (0xff000000 | ((b & 255) << 16) | ((gr & 255) << 8) | (r & 255)) >>> 0; }
  const COL = {};
  for (const key in PAL) { const n = parseInt(PAL[key], 16); COL[key] = rgb(n >> 16, n >> 8, n); }
  function C(k) { return COL[k]; }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  function ink(c, k) { return rgb(16 + (c & 255) * k, 8 + ((c >> 8) & 255) * k * 0.9, 28 + ((c >> 16) & 255) * k); }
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
  // 素材ごとの表面の質感（画素座標→明るさの増減）
  const TEX = {
    flat: () => 0,
    soft: (X, Y) => (vn(X * 0.14, Y * 0.14) - 0.5) * 0.08,
    wood: (X, Y) => Math.sin(Y * 1.15 + vn(X * 0.07, Y * 0.2) * 7) * 0.07 + (vn(X * 0.12, Y * 0.8) - 0.5) * 0.14,
    cloth: (X, Y) => (((X + Y) & 3) < 2 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.12,
    knit: (X, Y) => ((X % 3 === 0) ? -0.07 : 0.02) + ((Y % 4 === 0) ? -0.04 : 0),
    skin: (X, Y) => (vn(X * 0.18, Y * 0.18) - 0.5) * 0.05,
    metal: (X, Y) => Math.pow(Math.max(0, Math.sin((X - Y * 0.7) * 0.2)), 6) * 0.22 - 0.05 + (vn(X * 0.8, Y * 0.1) - 0.5) * 0.06,
    fur: (X, Y) => (vn(X * 0.85 + Y * 0.3, Y * 0.2) - 0.5) * 0.34 + (h2(X, Y >> 2) - 0.5) * 0.07,
    down: (X, Y) => (vn(X * 0.42, Y * 0.42) - 0.5) * 0.2 + (vn(X * 0.9, Y * 0.9) - 0.5) * 0.1,
    straw: (X, Y) => (vn(X * 0.95 + Y * 0.12, Y * 0.1) - 0.5) * 0.42,
    stone: (X, Y) => (vn(X * 0.3, Y * 0.3) - 0.5) * 0.18 + (h2(X, Y) > 0.93 ? -0.14 : 0),
    food: (X, Y) => (vn(X * 0.24, Y * 0.24) - 0.5) * 0.2 + (vn(X * 0.7, Y * 0.7) - 0.5) * 0.1 + (h2(X, Y) > 0.965 ? 0.2 : 0),
    crumb: (X, Y) => (vn(X * 0.55, Y * 0.55) - 0.5) * 0.3 + (h2(X, Y) > 0.92 ? -0.16 : 0),
    scale: (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, w = Y - r * 4; return (w === 3 || u === 0 ? -0.11 : w === 0 ? 0.09 : 0.01) + (vn(X * 0.12, Y * 0.12) - 0.5) * 0.1; }
  };
  function M(keys, tex, gl) {
    const stops = keys.split("").map(C);
    stops.unshift(mix(stops[0], rgb(20, 8, 40), 0.34));
    stops.push(mix(stops[stops.length - 1], rgb(255, 250, 236), 0.42));
    const n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (stops.length - 1), k = Math.min(stops.length - 2, f | 0);
      r[i] = mix(stops[k], stops[k + 1], f - k);
    }
    return { r: r, t: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(m, v, X, Y) {
    v += m.t(X, Y);
    if (m.gl && v > 0.72) v += (v - 0.72) * m.gl;
    const n = m.r.length, k = Math.floor(v * (n - 1) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.5 + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint(m, v, x, y, X, Y) { return typeof m === "number" ? m : typeof m === "function" ? m(x, y, X, Y, v) : pick(m, v, X, Y); }
  function px(x) { return Math.round((x + OX + 0.5) * Z - 0.5); }
  function py(y) { return Math.round((y + OY + 0.5) * Z - 0.5); }
  // 設計座標の範囲を画素ごとに塗る。over=true は描画済みの上だけ
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, px(x0) - 1), xb = Math.min(size - 2, px(x1) + 1);
    const ya = Math.max(1, py(y0) - 1), yb = Math.min(size - 2, py(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const at = Y * size + X;
        if (over && !g[at]) continue;
        const c = fn((X + 0.5) / Z - OX - 0.5, y, X, Y);
        if (c) g[at] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, m, over) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const ex = x - x0 - q * dx, ey = y - y0 - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      return d > 1 ? 0 : paint(m, lt(ex / r, ey / r, Math.sqrt(1 - d)), x, y, X, Y);
    }, over);
  }
  // 多角形。縁に面取りの陰影を付ける
  function poly(pts, m, over, bev) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const bw = bev === undefined ? 2 : bev, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false, best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const sx = xj - xi, sy = yj - yi;
        let q = ((x - xi) * sx + (y - yi) * sy) / (sx * sx + sy * sy || 1);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = xi + q * sx - x, ey = yi + q * sy - y, d = ex * ex + ey * ey;
        if (d < best) { best = d; ux = ex; uy = ey; }
      }
      if (!inside) return 0;
      let v = 0.6 + 0.34 * (0.5 - 0.45 * (x - a) / w - 0.55 * (y - b) / h);
      const d = Math.sqrt(best);
      if (d < bw && d > 0.001) v += (-0.45 * ux - 0.6 * uy) / d * 0.3 * (1 - d / bw);
      return paint(m, v, x, y, X, Y);
    }, over);
  }
  function rect(x, y, w, h, m, over, bev) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, over, bev === undefined ? 1 : bev);
  }
  // 画素幅 w の細線（c は色の数値）
  function stroke(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + OX + 0.5) * Z - 0.5, ay = (y0 + OY + 0.5) * Z - 0.5;
    const bx = (x1 + OX + 0.5) * Z - 0.5, by = (y1 + OY + 0.5) * Z - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), t = w || 1;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - (t - 1) / 2), Y = Math.round(ay + (by - ay) * i / n - (t - 1) / 2);
      for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) {
        const qx = X + u, qy = Y + v;
        if (qx < 1 || qy < 1 || qx > size - 2 || qy > size - 2) continue;
        if (over && !g[qy * size + qx]) continue;
        g[qy * size + qx] = c;
      }
    }
  }
  function path(pts, c, w, over) { for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function eye(x, y, shut, k) {
    const s = k || 1, cx = x + 0.5, cy = y + 1;
    if (shut) { path([[cx - 1.6 * s, cy], [cx - 0.6 * s, cy + 0.8 * s], [cx + 0.6 * s, cy + 0.8 * s], [cx + 1.6 * s, cy]], C("K"), 2); return; }
    ell(cx, cy, 1.35 * s, 1.75 * s, C("K"));
    ell(cx, cy + 0.6 * s, 0.85 * s, 0.85 * s, mix(C("i"), C("K"), 0.35));
    ell(cx - 0.45 * s, cy - 0.65 * s, 0.6 * s, 0.6 * s, C("W"));
    ell(cx + 0.55 * s, cy + 0.75 * s, 0.3 * s, 0.3 * s, C("u"));
  }
  // 手前の部品を重ね、境目に濃い縁を入れる（部品の中で使う）
  function part(fn) {
    const base = g, top = pool.pop() || new Uint32Array(size * size);
    top.fill(0);
    g = top; fn(); g = base;
    for (let at = size; at < size * size - size; at++) {
      if (top[at]) base[at] = top[at];
      else if (base[at] && (top[at - 1] || top[at + 1] || top[at - size] || top[at + size])) base[at] = ink(base[at], 0.3);
    }
    pool.push(top);
  }
  function build(fn) {
    const top = pool.pop() || new Uint32Array(size * size), base = g;
    top.fill(0);
    g = top; fn(); g = base;
    const at = [], col = [], ring = [];
    for (let i = size; i < size * size - size; i++) {
      if (top[i]) { at.push(i); col.push(top[i]); }
      else if (top[i - 1] || top[i + 1] || top[i - size] || top[i + size]) ring.push(i);
    }
    pool.push(top);
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  // 部品を一度だけ描いて使い回す。dx,dy は設計座標のずれ
  function blit(key, fn, dx, dy, outline) {
    let l = cache.get(key);
    if (!l) { l = build(fn); cache.set(key, l); }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * size + ox;
    const put = (i, c, ring) => {
      const X = i % size + ox, Y = ((i / size) | 0) + oy;
      if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
      if (!ring) fb[i + off] = c;
      else if (fb[i + off]) fb[i + off] = ink(fb[i + off], 0.3);
    };
    if (outline) for (let k = 0; k < l.ring.length; k++) put(l.ring[k], 0, true);
    for (let k = 0; k < l.at.length; k++) put(l.at[k], l.col[k], false);
  }
  function L(key, fn, dx, dy) { blit(key, fn, dx, dy, true); }
  function B(key, fn, dx, dy) { blit(key, fn, dx, dy, false); }
  // ここから下は輪郭の外に重ねる光・粒・湯気（画素座標）
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) post.push(Y * size + X, c); }
  function glint(x, y, c, r) {
    const X = px(x), Y = py(y), R = r === undefined ? 1 : r;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (Math.abs(u) + Math.abs(v) <= R) set(X + u, Y + v, c);
  }
  function fleck(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = py(y0), bx = px(x1), by = py(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      set(X, Y, c);
      if (w > 1) { set(X + 1, Y, c); set(X, Y + 1, c); }
    }
  }
  function sparkle(x, y, r, c1, c2) {
    const X = px(x), Y = py(y), R = Math.round(r * Z), a = C(c1), b = C(c2 || c1);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const d = Math.abs(u) + Math.abs(v);
      if (d <= 2) set(X + u, Y + v, d < 2 ? b : a);
    }
    for (let k = 3; k <= R; k++) {
      const c = k <= R * 0.55 ? b : a;
      set(X - k, Y, c); set(X + k, Y, c); set(X, Y - k, c); set(X, Y + k, c);
    }
  }
  function steam(x, y, rise, f, seed) {
    const hi = C("P"), mid = C("O"), lo = C("N");
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48, top = py(y - q * rise);
      const len = Math.round((q < 0.6 ? 7 : q < 0.85 ? 5 : 3) * Z);
      for (let i = 0; i < len; i++) {
        const Y = top - i, s = Math.sin(i / len * Math.PI);
        const X = px(x) + Math.round(1.8 * Z * Math.sin((Y / Z - OY) * 0.55 + seed));
        const w = Math.max(1, Math.round(s * 3.4));
        for (let u = 0; u < w; u++) {
          if ((u === 0 || u === w - 1) && ((X + u + Y) & 1) && w > 2) continue;
          set(X + u, Y, u === w - 1 ? lo : u === 0 ? mid : hi);
        }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = ink(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? ink(n, 0.3) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const top = M("XYYZ", "knit"), skin = M("12344", "skin"), hair = M("hijk", "fur", 0.6), phone = M("abcde", "soft", 1), pad = M("LMN", "stone");
  const metal = M("LMNO", "metal", 0.6), mic = M("MNOP", "metal", 0.8), dark = M("9L0", "soft"), paper = M("uvvW", "soft"), lampOn = M("cde", "soft", 1.2), lampOff = M("abb", "soft", 0.4);
  function lamp(lit) {
    rect(5, 7, 10, 7, M("LM", "metal"));
    ell(10, 9, 4.2, 4.2, lit ? lampOn : lampOff);
    ell(8.6, 7.4, 1.1, 0.9, C(lit ? "x" : "c"));
    if (lit) dot(8.3, 7.1, 0.5, C("W"));
    part(() => rect(5, 11, 10, 3, M("MNO", "metal")));
    dot(6, 12, 0.55, C("0")); dot(13, 12, 0.55, C("0"));
  }
  function boom() {
    cap(62, 5, 50, 12, 1.2, 1.2, metal);
    cap(50, 12, 53, 22, 1.2, 1.2, metal);
    stroke(60, 8.2, 52, 13, C("L"), 1); stroke(53, 13, 55, 20, C("L"), 1);
    part(() => { ell(50, 12, 2.3, 2.3, mic); dot(50, 12, 0.8, C("0")); });
    part(() => ell(62, 5, 1.8, 1.8, M("LMN", "metal")));
  }
  function body() {
    poly([[14, 41], [36, 41], [43, 62], [8, 62]], top, false, 3.5);
    ell(25, 41, 6, 2.6, M("XY", "knit"));
    path([[14, 44], [12, 54], [11, 61]], C("X"), 1, true); path([[36, 44], [39, 55]], C("X"), 1, true);
    path([[22, 43], [21, 49]], C("v"), 1, true); path([[29, 43], [30, 49]], C("v"), 1, true);
  }
  function head(mouth) {
    ell(25, 27, 13, 13, skin);
    part(() => {
      ell(23, 19, 14, 8, hair);
      ell(13, 27, 5, 10, hair);
      poly([[25, 14], [40, 23], [28, 22]], hair);
      path([[13, 18], [20, 13], [31, 14]], C("l"), 1, true);
      path([[11, 20], [19, 16.5], [28, 18], [36, 21.5]], C("h"), 1, true);
      path([[14, 23], [11.5, 30], [13, 36]], C("h"), 1, true);
    });
    const shut = mouth === 4;
    eye(27, 25, shut); eye(34, 25, shut);
    const b = mouth > 2 ? 1 : 0;
    path([[26, 22.6], [27.5, 21.6 - b], [29.4, 21.2 - b]], C("h"), 2);
    path([[33, 21.2 - b], [35, 21.6 - b], [36.4, 22.6]], C("h"), 2);
    path([[32, 28], [33.4, 30], [32, 30.3]], C("1"), 1);
    ell(27, 32, 2.4, 1.4, M("2xx", "skin"));
    ell(32.5, 34, 2.7, 0.7 + mouth * 0.7, C("a"));
    if (mouth > 1) stroke(31.2, 34.2 - mouth * 0.6, 33.8, 34.2 - mouth * 0.6, C("W"), 1, true);
    if (mouth > 2) ell(32.5, 34.5 + mouth * 0.4, 1.7, 0.9, C("e"), true);
  }
  function phones() {
    for (let a = 180; a < 330; a += 6) {
      const r = a * Math.PI / 180, r2 = (a + 6) * Math.PI / 180;
      cap(23 + Math.cos(r) * 14.5, 27 + Math.sin(r) * 15, 23 + Math.cos(r2) * 14.5, 27 + Math.sin(r2) * 15, 2.2, 2.2, M("LMN", "metal", 0.8));
    }
    part(() => {
      ell(14, 29, 6, 8, phone);
      ell(14, 29, 3.8, 5.8, M("ab", "soft"), true);
      ell(14, 29, 2.8, 4.5, pad);
      ell(14, 29, 1.2, 2, M("NOP", "metal"));
      path([[10, 25], [9.4, 29], [10, 33]], C("x"), 1, true);
    });
  }
  function micro() {
    rect(50, 22, 7, 14, metal, false, 2);
    ell(53.5, 25, 4, 5, mic);
    for (let y = 21.5; y < 28; y += 1.5) stroke(50, y, 57, y, C("L"), 1, true);
    for (let x = 51; x < 57; x += 1.5) stroke(x, 21, x, 28, C("M"), 1, true);
    rect(51, 28.5, 6, 1.4, M("mnop", "metal"));
    dot(53.5, 32, 0.9, C("0"));
    part(() => {
      area(37, 23, 53, 39, (x, y, X, Y) => {
        const d = Math.hypot(x - 45, y - 31);
        if (d > 7.6) return 0;
        if (d > 5.8) return pick(M.ring || (M.ring = M("LMNO", "metal")), lt((x - 45) / 7.6, (y - 31) / 7.6, 0.5) + 0.1, X, Y);
        const cross = (X % 3 === 0) || (Y % 3 === 0);
        return cross ? (x + y < 74 ? C("M") : C("L")) : (x + y < 71 ? C("0") : C("9"));
      });
      path([[41, 28], [43, 26.6], [45.5, 26.4]], C("O"), 1, true);
      cap(50, 36, 56, 40, 1, 1, metal);
      cap(56, 40, 56, 34, 1, 1, metal);
    });
  }
  function script(tip) {
    poly([[16, 46 + tip], [38, 44 + tip], [40, 61], [18, 62]], paper, false, 1.4);
    for (let y = 49.5, i = 0; y < 59; y += 2.2, i++) {
      stroke(20.5, y + tip + 0.4, 35 - (i % 3) * 3, y - 1 + tip, C("N"), 1, true);
      dot(19, y + tip + 0.5, 0.45, C("H"), true);
    }
    path([[21, 47 + tip], [28, 46.4 + tip]], C("c"), 2);
    poly([[34, 44.4 + tip], [38, 44 + tip], [38.3, 48 + tip]], M("tuv", "soft"), false, 0.6);
  }
  function scene(f, ph) {
    const mouth = [1, 3, 4, 2, 1, 2, 4, 3][Math.floor(f / 3) % 8];
    const bob = Math.round(Math.sin(ph * 2));
    const lit = f % 16 < 11;
    L("lamp" + lit, () => lamp(lit));
    if (lit) {
      for (const p of [[10, 3.6, 10, 2], [3.6, 9, 2, 9], [5.6, 4.8, 4.4, 3.4], [14.4, 4.8, 15.6, 3.4], [16.4, 9, 18, 9]]) fleck(p[0], p[1], p[2], p[3], C("d"), 2);
    }
    L("boom", boom);
    L("body", body, 0, bob);
    L("head" + mouth, () => head(mouth), 0, bob);
    L("phones", phones, 0, bob);
    L("micro", micro);
    const tip = Math.round(Math.sin(ph * 2 + 1));
    L("script" + tip, () => script(tip));
    L("hands" + tip, () => {
      cap(11, 49, 14, 56, 3.2, 2.8, top);
      cap(42, 52, 41, 58, 3.2, 2.8, top);
      for (const [x, y, d] of [[17, 55, 1], [39, 53, -1]]) {
        part(() => {
          ell(x, y + tip, 3.2, 3.2, skin);
          for (let k = -1; k <= 1; k++) stroke(x + d * 0.4, y + tip + k * 1.3, x + d * 3, y + tip + k * 1.3 - 0.2, C("1"), 1, true);
          cap(x, y + tip - 2, x + d * 2.4, y + tip - 3, 1, 0.8, skin);
        });
      }
    });
    const w = Math.floor(f / 4) % 3;
    for (let k = 0; k <= w; k++) {
      const x = 48 + k * 5;
      fleck(x, 45 - k, x + 1.4, 46.6 - k * 0.4, C("H"), 2);
      fleck(x + 1.4, 46.6 - k * 0.4, x + 1.4, 48 + k * 0.4, C("I"), 2);
      fleck(x + 1.4, 48 + k * 0.4, x, 49.6 + k, C("H"), 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return voice_actor_hi;
}
]);
