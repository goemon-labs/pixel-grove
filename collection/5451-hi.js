window.pixelBatch("5451-hi",[
function(){
const agogo_bells_hi = (() => {
  // 双子の鐘アゴゴ　12fps・48コマ
  const S = 74, DX = 2, DY = 3, ZOOM = 0.98;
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

const iron = ramp("131019 24222f 38374e 525a74 747c94 a4adc2 d6dce8 ffffff", 18);
const hammer = (lx, ly, x, y) => (vn(x * 0.22, y * 0.22) - 0.5) * 0.16 + (h2(x, y) - 0.5) * 0.06;
const handle = layer(L => {
  const p = bez([22, 48], [22, 63], [34, 62], 14).concat(bez([34, 62], [47, 61], [46, 48], 14).slice(1));
  stroke(L, p, 2.7, 2.7, tub(iron, hammer, -0.04));
  cap(L, 29, 61.4, 39, 61.2, 3.6, 3.6, tub(WOOD, (lx, ly, x, y) => Math.sin(ly * 5.5 + vn(x * 0.15, y * 0.15) * 4) * 0.07));
  for (const x of [29.4, 38.6]) cap(L, x, 58.2, x, 64.4, 0.9, 0.9, tub(GOLD, null, -0.05));
  for (let x = 31.5; x <= 37; x += 1.6) stroke(L, [[x, 58.6], [x - 0.9, 64]], 0.28, 0.28, flat(WOOD[2]));
});
function bell(cx, top, hw, bw) {
  return layer(L => {
    const half = ly => bw + (hw - bw) * cl((50 - ly) / (50 - top), 0, 1);
    poly(L, [[cx - hw, top], [cx + hw, top], [cx + bw, 50.5], [cx - bw, 50.5]], (lx, ly, x, y) => {
      const n = cl((lx - cx) / half(ly), -0.99, 0.99);
      let v = lt(n, -0.1, Math.sqrt(1 - n * n)) * 0.86 + hammer(lx, ly, x, y);
      if (Math.abs(n + 0.48) < 0.09) v += 0.3;
      if (Math.abs(n - 0.78) < 0.07) v += 0.2;
      return pick(iron, v, x, y);
    });
    ell(L, cx, top, hw + 0.6, 3.7, lin(iron, cx - hw, top - 3, cx + hw, top + 4, 0.98, 0.45, hammer));
    ell(L, cx, top + 0.45, hw - 1.4, 2.3, lin(BLACK, cx, top - 2, cx, top + 3, 0, 0.55, mott(0.2, 0.15)));
    for (const [y, r] of [[46.4, 1.15], [top + 5.4, 0.55]]) {
      const w = half(y) + 0.55;
      stroke(L, bez([cx - w, y - 0.4], [cx, y + 1.5], [cx + w, y - 0.4]), r, r, tub(iron, null, 0.02));
    }
    for (let k = -1; k <= 1; k++) ell(L, cx + k * bw * 0.65, 46.9 + (k ? 0 : 0.45), 0.55, 0.55, sph(iron, null, 0.2));
  });
}
const bellA = bell(21, 24, 11, 4), bellB = bell(47, 33, 9, 4);
const stick = layer(L => {
  cap(L, 33, 14, 44, 4, 1.25, 1.7, tub(WOOD, (lx, ly, x, y) => (vn(x * 0.45 - y * 0.45, (x + y) * 0.06) - 0.5) * 0.22, 0.08));
  stroke(L, [[39.6, 9.2], [41.4, 10.4]], 0.45, 0.45, flat(RED[5]));
  ell(L, 33, 14, 3.2, 3.2, sph(WOOD, mott(0.35, 0.16), 0.06));
});
function note(r) {
  return layer(L => {
    ell(L, 30, 30, 2.7, 2.2, sph(r, null, 0.08));
    cap(L, 31.8, 30, 31.8, 22.4, 0.95, 0.95, tub(r));
    stroke(L, bez([32, 22.6], [37.5, 24.6], [35, 28.4]), 1.25, 0.5, tub(r, null, 0.05));
  });
}
const noteP = note(PINK), noteG = note(GOLD);

function scene(f, t, ph) {
  const left = f < 24, k = f % 24;
  const hit = k >= 8 && k < 14;
  const jl = left && hit ? (k & 1 ? 1 : -1) : 0;
  const jr = !left && hit ? (k & 1 ? 1 : -1) : 0;
  blit(handle);
  blitRows(bellA, ly => jl * cl((50 - ly) / 26, 0, 1));
  blitRows(bellB, ly => jr * cl((50 - ly) / 17, 0, 1));
  const u = k < 8 ? k / 8 : k < 12 ? 1 : 1 - (k - 12) / 12;
  const e = u * u;
  const tx = left ? 33 - 3 * e : 36 + 14 * e;
  const ty = left ? 14 + 13 * e : 14 + 17 * e;
  blit(stick, 0, 0, 0, tx - 33, ty - 14);
  if (hit) {
    const cx = left ? 21 : 47, cy = left ? 24 : 33, w = left ? 13 : 11, g = (k - 8) * 0.8;
    for (const s of [-1, 1]) {
      const x = cx + s * (w + 1.5 + g);
      dash(x, cy - 3, x + s * 1.2, cy, 2, GOLD[11]);
      dash(x + s * 1.2, cy, x, cy + 3, 2, GOLD[11]);
    }
    if (k < 12) spark(tx - (left ? 1 : 0), ty + 1, 9 - (k - 8), GOLD[11], GOLD[14]);
  }
  for (let n = 0; n < 2; n++) {
    const age = (f - (n ? 32 : 8) + 48) % 48;
    if (age < 24) {
      const s = Math.sin(age * 0.5) * 2;
      if (n) at(noteP, 54 + s, 27 - age * 0.7);
      else at(noteG, 9 - s * 0.5, 17 - age * 0.3);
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
return agogo_bells_hi;
},
function(){
const shekere_hi = (() => {
  // ビーズ網のシェケレ　12fps・48コマ
  const S = 72, DX = 1, DY = -1, ZOOM = 0.98;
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

const gourdTex = (lx, ly, x, y) => (vn(x * 0.07, y * 0.035) - 0.5) * 0.2 + (vn(x * 0.5, y * 0.06) - 0.5) * 0.12 + (h2(x, y) > 0.96 ? -0.16 : 0);
const gourd = layer(L => {
  poly(L, [[28.6, 28], [29.2, 12.5], [38.8, 12.5], [39.4, 28]], cyl(WOOD, 28, 40, gourdTex, 0.04));
  ell(L, 34, 43, 20.3, 19, sph(WOOD, gourdTex));
  ell(L, 34, 27, 9, 6, sph(WOOD, gourdTex));
  ell(L, 34, 13, 7, 4, sph(WOOD, gourdTex, 0.02));
  stroke(L, bez([27.6, 13.6], [34, 17.4], [40.4, 13.6]), 0.4, 0.4, flat(WOOD[2]));
  ell(L, 34, 9, 3.1, 3.1, sph(WOOD, gourdTex, 0.05));
  cap(L, 28.4, 23.6, 39.6, 23.6, 1.9, 1.9, tub(RED, streak(0.9, 0.2, 0.2)));
  for (let x = 29; x < 40; x += 2.1) stroke(L, [[x + 0.9, 22.2], [x - 0.2, 25]], 0.3, 0.3, flat(RED[3]));
});
const cols = [RED, BLUE, GOLD, GREEN, PURPLE];
const ink0 = hex("#251728"), cordC = CREAM[11], cordD = CREAM[6];

function scene(f, t, ph) {
  const tilt = 0.14 * Math.sin(ph * 2);
  const slip = 2.4 * Math.sin(ph * 2 - 1);
  const ca = Math.cos(tilt), sa = Math.sin(tilt);
  const R = (x, y) => [34 + (x - 34) * ca - (y - 40) * sa, 40 + (x - 34) * sa + (y - 40) * ca];
  blit(gourd, tilt, 34, 40);
  const beads = [];
  for (let r = 0; r < 5; r++) {
    const yy = 30 + r * 6.5, half = [9, 17, 19.5, 18, 12][r], cnt = [3, 4, 5, 4, 3][r], row = [];
    for (let c = 0; c < cnt; c++) {
      const u = c / (cnt - 1) * 2 - 1;
      const x = 34 + u * half + slip * (0.4 + r * 0.2), y = yy + (1 - u * u) * 2.5;
      row.push({ p: R(x, y), x });
    }
    beads.push(row);
  }
  live(L => {
    for (let r = 0; r < 4; r++) {
      for (const a of beads[r]) {
        for (const b of beads[r + 1]) {
          if (Math.abs(a.x - b.x) >= 9.5) continue;
          cap(L, a.p[0], a.p[1], b.p[0], b.p[1], 0.62, 0.62, (nx, ny, nz, u, s, lx, ly, x, y) => (((x + y) >> 1) % 3 ? cordC : cordD));
        }
      }
    }
  });
  live(L => {
    beads.forEach((row, r) => row.forEach((b, c) => {
      const [x, y] = b.p, col = cols[(r + c * 2) % 5];
      ell(L, x, y, 3.25, 3.25, flat(ink0));
      ell(L, x, y, 2.75, 2.75, sph(col, null, 0.03));
      ell(L, x - 1, y - 1.05, 0.8, 0.65, flat(WHITE));
      ell(L, x + 0.8, y + 1.25, 0.9, 0.5, flat(col[9]));
    }));
  });
  live(L => {
    const top = R(34 + slip, 59);
    for (let k = -3; k <= 3; k++) {
      const end = R(34 + slip * 2 + k * 1.5, 64.4 - Math.abs(k) * 0.3);
      stroke(L, [top, R(34 + slip * 1.5 + k, 61.8), end], 0.7, 0.45, tub(RED, null, k & 1 ? -0.02 : 0.14));
    }
    ell(L, top[0], top[1] + 0.3, 2.2, 1.8, sph(GOLD));
  });
  const v = Math.cos(ph * 2);
  if (Math.abs(v) > 0.6) {
    const s = v > 0 ? -1 : 1, x0 = 34 + s * 25.5;
    for (let k = 0; k < 3; k++) {
      const y0 = 34 + k * 9, ex = x0 + (k === 1 ? s * 1.5 : 0);
      dash(ex, y0, ex + s * 3.6, y0 + (k - 1) * 2.4, 2, GOLD[10]);
      disc(ex + s * 5.2, y0 + (k - 1) * 3.4, 1, GOLD[13]);
    }
    spark(34 + s * 20, 20, 5, GOLD[10], GOLD[13]);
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
return shekere_hi;
},
function(){
const dodgeball_hi = (() => {
  // ドッジボールの剛速球　12fps・48コマ
  const S = 76, DX = 1, DY = 2, ZOOM = 0.98;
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

const cloth = (lx, ly, x, y) => ((x + y * 2) % 5 === 0 ? -0.05 : 0) + (vn(x * 0.12, y * 0.12) - 0.5) * 0.12;
const ink0 = hex("#251728");
function shoe(L, cx, cy) {
  ell(L, cx, cy, 4.8, 2.7, sph(BLUE, mott(0.3, 0.1), 0.02));
  stroke(L, bez([cx - 4.2, cy + 1.3], [cx, cy + 2.8], [cx + 4.2, cy + 1.3]), 0.65, 0.65, flat(STEEL[12]));
  stroke(L, [[cx - 1.4, cy - 1.7], [cx + 0.6, cy - 0.4]], 0.4, 0.4, flat(STEEL[13]));
  stroke(L, [[cx + 0.2, cy - 2], [cx + 2.2, cy - 0.8]], 0.4, 0.4, flat(STEEL[13]));
}
const legB = layer(L => { cap(L, 23, 52, 16, 60, 2.7, 2.4, tub(SKIN, null, -0.06)); cap(L, 16.8, 58.7, 15.9, 60, 2.6, 2.6, tub(STEEL, null, 0.05)); shoe(L, 15, 61.2); });
const legF = layer(L => { cap(L, 28, 52, 37, 59, 2.7, 2.4, tub(SKIN, null, 0.04)); cap(L, 35.9, 58.1, 37.3, 59.2, 2.6, 2.6, tub(STEEL, null, 0.12)); shoe(L, 39, 61.2); });
const shorts = layer(L => {
  poly(L, [[18, 49], [32, 49], [34.5, 56], [28, 56.5], [25, 52.6], [21, 56.5], [15.8, 55]], cyl(BLUE, 15, 35, cloth));
  stroke(L, [[18.4, 50.2], [32.2, 50.2]], 0.45, 0.45, flat(BLUE[3]));
  stroke(L, [[30.8, 50.6], [33, 55.6]], 0.4, 0.4, flat(BLUE[11]));
});
const hair = (lx, ly, x, y) => Math.sin((lx - 24) * 2.3 + (ly - 30) * 0.9 + vn(x * 0.09, y * 0.09) * 5) * 0.085;
function head(state) {
  const hx = 24, hy = 30;
  return layer(L => {
    ell(L, hx, hy, 10.7, 10.1, sph(WOOD, hair, -0.05));
    ell(L, hx + 1.5, hy + 2, 8.6, 7.6, sph(SKIN, mott(0.2, 0.04), 0.12));
    ell(L, hx - 7.2, hy + 2.6, 2, 2.4, sph(SKIN, null, 0.02));
    ell(L, hx - 7, hy + 2.8, 0.8, 1.2, flat(SKIN[5]));
    poly(L, [[hx - 9, hy - 3], [hx - 4, hy - 9.4], [hx + 6, hy - 8.4], [hx + 10.3, hy - 2], [hx + 7, hy - 3.6], [hx + 4, hy - 3.8], [hx + 2, hy - 0.6], [hx - 1, hy - 3.8], [hx - 3, hy - 2.2], [hx - 5, hy + 0.4], [hx - 7, hy - 1.6]],
      lin(WOOD, hx - 6, hy - 10, hx + 7, hy - 1, 0.66, 0.2, hair));
    stroke(L, bez([hx - 7, hy - 5], [hx - 3, hy - 9.6], [hx + 4, hy - 8]), 0.55, 0.3, flat(WOOD[10]));
    stroke(L, bez([hx - 1, hy - 10], [hx + 2, hy - 12.2], [hx + 5.4, hy - 10.6]), 0.9, 0.4, tub(WOOD));
    for (const ex of [hx - 1.4, hx + 5.6]) {
      if (state < 2) {
        ell(L, ex, hy + 1.8, 1.35, 2.15, flat(ink0));
        ell(L, ex - 0.35, hy + 0.9, 0.55, 0.65, flat(WHITE));
        ell(L, ex + 0.35, hy + 2.9, 0.5, 0.4, flat(WOOD[9]));
        stroke(L, [[ex - 1.5, hy - 1.4], [ex + 1.5, hy - 1.8 + (state ? 0.9 : 0)]], 0.42, 0.42, flat(WOOD[2]));
      } else {
        stroke(L, [[ex - 1.5, hy + 0.6], [ex + 0.9, hy + 2], [ex - 1.5, hy + 3.2]], 0.48, 0.48, flat(ink0));
      }
    }
    for (const x of [hx - 3.4, hx + 8]) ell(L, x, hy + 5, 1.7, 1, sph(RED, null, 0.28));
    ell(L, hx + 2.6, hy + 4, 0.55, 0.8, flat(SKIN[6]));
    if (state) {
      ell(L, hx + 2, hy + 7, 2.1, 1.9, flat(RED[2]));
      ell(L, hx + 2, hy + 7.8, 1.3, 0.8, flat(RED[10]));
    } else {
      stroke(L, bez([hx + 0.4, hy + 6.2], [hx + 2, hy + 7.8], [hx + 4, hy + 6]), 0.42, 0.42, flat(RED[2]));
    }
  });
}
const heads = [head(0), head(1), head(2)];
function hand(L, x, y) {
  ell(L, x, y, 2.8, 2.8, sph(SKIN, null, 0.05));
  stroke(L, [[x - 0.6, y - 0.4], [x + 1.6, y - 0.2]], 0.3, 0.3, flat(SKIN[6]));
  stroke(L, [[x - 0.8, y + 1], [x + 1.2, y + 1.2]], 0.3, 0.3, flat(SKIN[6]));
}

function scene(f, t, ph) {
  const u = ((f + 6) % 48) / 48;
  const bx = 51 - 39 * u, by = 24 - 8 * u + Math.sin(u * Math.PI) * -2;
  const duck = Math.max(0, 1 - Math.abs(bx - 23) / 24);
  const d = Math.round(duck * 9), lean = -Math.round(duck * 4);
  blit(legB);
  blit(legF);
  blit(shorts);
  live(L => {
    cap(L, 19 + lean, 42 + d, 9, 38 + d * 2, 2.3, 1.9, tub(SKIN, null, -0.08));
    hand(L, 9, 38 + d * 2);
  });
  live(L => {
    poly(L, [[18 + lean, 39 + d], [30 + lean, 39 + d], [32.4, 50.6], [17.6, 50.6]], cyl(STEEL, 14, 35, cloth, 0.14));
    stroke(L, [[20 + lean * 0.6, 45 + d * 0.4], [29.6 + lean * 0.6, 44 + d * 0.4]], 1.25, 1.25, tub(RED, null, 0.05));
    stroke(L, bez([20 + lean, 39.6 + d], [24.5 + lean, 43 + d], [29 + lean, 39.6 + d]), 0.5, 0.5, flat(RED[7]));
    cap(L, 19.4 + lean, 41 + d, 16.8 + lean, 41.2 + d, 2.6, 2.3, tub(STEEL, null, 0.1));
  });
  blit(heads[duck > 0.6 ? 2 : duck > 0.3 ? 1 : 0], 0, 0, 0, lean, d);
  live(L => {
    cap(L, 29 + lean, 41 + d, 38, 45 - d * 0.6, 2.3, 1.9, tub(SKIN, null, 0.03));
    cap(L, 29 + lean, 41 + d, 32 + lean * 0.7, 42.4 + d * 0.5, 2.8, 2.5, tub(STEEL, null, 0.12));
    hand(L, 39.2, 45 - d * 0.6);
  });
  for (let n = 3; n >= 1; n--) {
    const gx = bx + n * 4.6, gy = by + n * 1.15, r = 9.6 - n * 1.5;
    for (let a = -1.35; a <= 1.35; a += 0.07) {
      const c = n === 1 ? RED[8] : n === 2 ? RED[10] : RED[12];
      disc(gx + Math.cos(a) * r, gy + Math.sin(a) * r, n === 1 ? 1.5 : 1, c);
      if (n === 1) disc(gx + Math.cos(a) * (r - 1.1), gy + Math.sin(a) * (r - 1.1), 1, RED[6]);
    }
  }
  for (let k = 0; k < 4; k++) {
    const ly = by - 11 + k * 7, lx = bx + 9 + ((k * 5 + f * 2) % 5), len = 7.5 - (k % 2) * 2;
    dash(lx, ly, lx + len * 0.6, ly + len * 0.09, 2, BLUE[10]);
    dash(lx + len * 0.6, ly + len * 0.09, lx + len, ly + len * 0.15, 1, BLUE[13]);
  }
  live(L => {
    const spin = -ph * 2;
    ell(L, bx, by, 9.8, 9.8, sph(RED, (lx, ly, x, y) => ((((x + ((y >> 2) & 1) * 2) & 3) === 0 && (y & 3) === 0) ? -0.12 : 0), -0.02));
    for (const s of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const a = -1.15 + k * 2.3 / 8, qx = s * (8.8 - Math.cos(a) * 5.2), qy = Math.sin(a) * 8.6;
        pts.push([bx + qx * Math.cos(spin) - qy * Math.sin(spin), by + qx * Math.sin(spin) + qy * Math.cos(spin)]);
      }
      stroke(L, pts, 0.42, 0.42, flat(RED[2]));
    }
    ell(L, bx - 3.4, by - 4.2, 2.5, 1.8, sph(PINK, null, 0.2));
    ell(L, bx - 4, by - 4.6, 1.1, 0.8, flat(WHITE));
  });
  if (u < 0.08) spark(bx, by - 8, 7, GOLD[10], GOLD[13]);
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
return dodgeball_hi;
},
function(){
const safflower_cake_hi = (() => {
  // 紅花の染め餅　12fps・48コマ
  const S = 74, DX = 3, DY = 0, ZOOM = 0.97;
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

const STRAW = ramp("4a2a0c 8a5412 b8811c e2ab2e ffd458 fff0a0");
const straw = layer(L => {
  for (let k = 0; k < 30; k++) {
    const q = k / 2, y = 36 + q * 1.9, w = 29 * Math.sqrt(Math.max(0.1, 1 - Math.pow((q - 7) / 8.6, 2)));
    const off = (k * 7) % 5 - 2, j = (k % 3) - 1;
    const x0 = 34 - w + off, x1 = 34 + w + off - 2;
    stroke(L, [[x0, y + j], [(x0 + x1) / 2, y + (h2(k, 3) - 0.5) * 1.6], [x1, y - j]], 1.05, 0.8, tub(STRAW, streak(0.05, 0.9, 0.24), ((k * 7) % 3 - 1) * 0.1));
  }
  for (let k = 0; k < 12; k++) cap(L, 6 + k * 4.8, 40 + (k * 11) % 18, 11.5 + k * 4.8, 38.6 + (k * 11) % 18, 0.55, 0.4, flat(STRAW[12]));
});
const petal = (lx, ly, x, y) => (vn(x * 0.28, y * 0.28) - 0.5) * 0.34 + (h2(x, y) - 0.5) * 0.14;
function cakeBody(L, x, y, r) {
  const ry = r * 0.6;
  ell(L, x, y + 3.4, r, ry, sph(RED, petal, -0.22));
  poly(L, [[x - r, y], [x + r, y], [x + r, y + 3.6], [x - r, y + 3.6]], cyl(RED, x - r, x + r, petal, -0.18));
  ell(L, x, y, r, ry, (nx, ny, nz, lx, ly, px, py) => {
    const d = nx * nx + ny * ny;
    let v = 0.5 - nx * 0.14 - ny * 0.18 + petal(lx, ly, px, py);
    if (d > 0.72) v += ny < 0 ? 0.16 : -0.06;
    return pick(RED, v, px, py);
  });
  for (let k = 0; k < 26; k++) {
    const an = k * 2.4, rr = Math.sqrt((k + 0.5) / 28) * r * 0.9;
    const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * 0.56;
    stroke(L, [[px - 0.8, py + (k % 3 - 1) * 0.35], [px + 0.8, py]], 0.36, 0.3, flat(RED[k % 3 ? 3 : 11]));
  }
}
function cake(x, y, r) { return layer(L => cakeBody(L, x, y, r)); }
const cakes = [cake(43, 33, 9), cake(16, 42, 9), cake(23, 53, 10)];
const flower = layer(L => {
  stroke(L, bez([31, 38], [24, 30], [27, 18]), 1.3, 1.2, tub(GREEN, streak(0.6, 0.1, 0.2), 0.04));
  poly(L, [[27, 31.5], [22, 30.6], [20.5, 28.4], [17, 27.6], [19, 30.4], [18.4, 31.8], [20.4, 33.4]], lin(GREEN, 17, 27, 25, 34, 0.86, 0.5, mott(0.2, 0.15)));
  stroke(L, [[18, 28.4], [26.4, 31.4]], 0.3, 0.3, flat(GREEN[5]));
  poly(L, [[28, 27], [32, 24.2], [36, 25], [39.4, 23.6], [38, 27.4], [35, 30.4], [31, 29.6]], lin(GREEN, 30, 24, 37, 30, 0.72, 0.3, mott(0.2, 0.15)));
  stroke(L, [[28.6, 27.2], [38, 24.6]], 0.3, 0.3, flat(GREEN[11]));
  for (let k = -9; k <= 9; k++) {
    const q = k / 2.1, ex = 27 + q * 2.25 + (h2(k, 1) - 0.5) * 1.4, ey = 8 + Math.abs(q) * 0.9 + (k & 1) * 1.6;
    stroke(L, bez([27 + q * 0.4, 16.5], [27 + q * 1.1, 11], [ex, ey]), 0.95, 0.5, tub(k & 1 ? ORANGE : GOLD, null, k & 1 ? 0.02 : -0.04));
    ell(L, ex, ey, 0.65, 0.65, flat(GOLD[12]));
  }
  ell(L, 27, 18, 5.6, 4.2, sph(GREEN, (lx, ly, x, y) => (((x + y) % 5 === 0 || (x - y + 500) % 5 === 0) ? -0.16 : 0.02), 0.02));
  for (let k = -2; k <= 2; k++) stroke(L, [[27 + k * 2, 16.4], [27 + k * 2.7, 13.6]], 0.8, 0.15, tub(GREEN, null, 0.08));
});
const dishB = layer(L => {
  ell(L, 47, 52, 17.2, 11.2, sph(STEEL, mott(0.1, 0.05), 0.12));
  ell(L, 47, 50, 16.2, 9.2, lin(STEEL, 34, 42, 60, 58, 0.98, 0.82));
  ell(L, 47, 50.5, 14.4, 7.8, lin(STEEL, 40, 43, 52, 58, 0.45, 0.7));
  ell(L, 47, 50.9, 13.9, 7.2, lin(BLUE, 36, 45, 58, 57, 0.66, 0.86, mott(0.16, 0.08)));
  stroke(L, bez([33.4, 54], [47, 67], [60.6, 54]), 0.45, 0.45, flat(BLUE[8]));
});
const wet = layer(L => {
  ell(L, 47, 50.6, 7.8, 4.6, sph(RED, mott(0.2, 0.18), 0.02));
  cakeBody(L, 47, 47, 6);
  stroke(L, bez([40, 50.6], [47, 55.4], [54, 50.6]), 0.55, 0.55, flat(RED[11]));
});

function scene(f, t, ph) {
  blit(straw);
  const nod = Math.sin(ph) * 2;
  blitRows(flower, ly => nod * cl((38 - ly) / 20, 0, 1));
  for (const c of cakes) blit(c);
  blit(dishB);
  live(L => {
    for (let n = 0; n < 3; n++) {
      const q = (t * 2 + n / 3) % 1;
      const rx = 6 + q * 7.6, ry = 3 + q * 4, c = RED[q < 0.3 ? 7 : q < 0.6 ? 9 : q < 0.82 ? 11 : 12];
      const th = q < 0.4 ? 1.3 : 0.75;
      area(L, 33, 43, 61, 58, (lx, ly, x, y) => {
        const a = (lx - 47) / rx, b = (ly - 50.6) / ry, e = Math.sqrt(a * a + b * b);
        if (Math.abs(e - 1) * Math.sqrt(rx * ry) > th * 0.75) return 0;
        const u = (lx - 47) / 13.8, v = (ly - 50.9) / 7.1;
        return u * u + v * v < 1 && (q < 0.6 || ((x + y) & 1)) ? c : 0;
      });
    }
  }, false);
  dash(37, 46.4, 42, 44.8, 1, BLUE[14]);
  dash(52.5, 56, 56.5, 54.2, 1, BLUE[14]);
  blit(wet);
  const sp = Math.floor(f / 8) % 3;
  spark([37, 56, 52][sp], [52, 49, 55][sp], f % 8 < 4 ? 5 : 3, BLUE[11]);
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
return safflower_cake_hi;
},
function(){
const citrine_cluster_hi = (() => {
  // 黄水晶の群晶　12fps・48コマ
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

const HONEY = ramp("4a1c04 87400a bd6a0c e7980f ffc226 ffe060 fff3a8 ffffff", 20);
const ROCK = ramp("120e1c 231d33 342e4a 4a4668 65618a 8b92a8 bcc4d6", 16);
const stone = (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.18 + (h2(x, y) > 0.95 ? 0.18 : 0);
const specs = [[22, 52, -0.95, 16, 5, 0], [46, 52, 0.95, 16, 5, 4], [27, 50, -0.45, 28, 6, 1], [42, 51, 0.48, 26, 6, 3], [34, 52, 0.02, 36, 8, 2], [24, 56, -0.6, 8, 4, 2], [45, 56, 0.55, 9, 4, 0]];
function crystal([bx, by, an, len, w, i], gl, on) {
  const ca = Math.cos(an), sa = Math.sin(an);
  // u:軸の横方向 v:根元からの高さ
  const P = (u, v) => [bx + u * ca + v * sa, by + u * sa - v * ca];
  const UV = (lx, ly) => [(lx - bx) * ca + (ly - by) * sa, (lx - bx) * sa - (ly - by) * ca];
  const tip = len + w * 1.2, sh = len - 2;
  return layer(L => {
    const face = (pts, v0, v1) => poly(L, pts.map(q => P(q[0], q[1])), (lx, ly, x, y) => {
      const [u, v] = UV(lx, ly);
      let c = v0 + (v1 - v0) * cl(v / tip, 0, 1) + (on ? 0.1 : 0);
      c += (vn(u * 1.1 + i * 7, v * 0.12) - 0.5) * 0.22;
      if (((v + u * 0.25 + i * 3) % 4.6 + 4.6) % 4.6 < 0.4 && v < len - 3) c -= 0.1;
      const du = (u - 0.1 * w) / (w * 0.72), dv = (v - len * 0.36) / (len * (0.2 + gl * 0.16));
      const glow = 1 - du * du - dv * dv;
      if (glow > 0) c += glow * (0.14 + gl * 0.3);
      return pick(HONEY, c, x, y);
    });
    const a = -w * 0.34, b = w * 0.46;
    face([[-w, 0], [-w, len], [a, sh], [a, 0]], 0.42, 0.76);
    face([[a, 0], [a, sh], [b, sh], [b, 0]], 0.34, 0.6);
    face([[b, 0], [b, sh], [w, len], [w, 0]], 0.14, 0.36);
    face([[-w, len], [0, tip], [a, sh]], 0.96, 1.04);
    face([[a, sh], [0, tip], [b, sh]], 0.7, 0.86);
    face([[b, sh], [0, tip], [w, len]], 0.46, 0.6);
    const edge = (u0, v0, u1, v1, c, r = 0.34) => stroke(L, [P(u0, v0), P(u1, v1)], r, r, flat(HONEY[c]));
    edge(a, 1, a, sh, 15);
    edge(b, 1, b, sh, 11);
    edge(-w, len, a, sh, 18); edge(a, sh, b, sh, 15); edge(b, sh, w, len, 13); edge(a, sh, 0, tip, 17);
    edge(-w * 0.66, len * 0.55, -w * 0.66, len - 3.5, 18, 0.45);
    edge(-w * 0.66, len * 0.35, -w * 0.66, len * 0.45, 17, 0.45);
    edge(-w * 0.2, len * 0.62, w * 0.3, len * 0.74, 14, 0.25);
  });
}
const gems = specs.map(s => [0, 1, 2, 3].map(g => crystal(s, g / 3, false)).concat(crystal(s, 1, true)));
const rock = layer(L => {
  poly(L, [[7, 58], [12, 50], [21, 52], [28, 47], [36, 52], [46, 48], [55, 52], [61, 58], [55, 63], [34, 64], [14, 63]], lin(ROCK, 20, 48, 40, 66, 0.45, 0.15, stone));
  poly(L, [[7, 58], [12, 50], [21, 52], [20, 59]], lin(ROCK, 8, 50, 20, 60, 0.8, 0.5, stone));
  poly(L, [[20, 59], [21, 52], [28, 47], [36, 52], [34, 58]], lin(ROCK, 22, 48, 34, 60, 0.62, 0.32, stone));
  poly(L, [[34, 58], [36, 52], [46, 48], [48, 57]], lin(ROCK, 36, 50, 48, 58, 0.72, 0.42, stone));
  poly(L, [[48, 57], [46, 48], [55, 52], [61, 58]], lin(ROCK, 48, 49, 58, 60, 0.52, 0.2, stone));
  for (const p of [[[12, 50.6], [21, 52.4]], [[28, 47.6], [36, 52.4], [46, 48.6]], [[36, 52.4], [34, 58]], [[55, 52.4], [60, 57.6]]]) stroke(L, p, 0.42, 0.42, flat(ROCK[12]));
  stroke(L, [[20, 59], [34, 58], [48, 57], [61, 58]], 0.35, 0.35, flat(ROCK[2]));
  for (let k = 0; k < 9; k++) {
    const x = 14 + k * 5, y = 58 + (k * 3) % 5;
    poly(L, [[x - 1.1, y], [x, y - 1.5], [x + 1.1, y], [x, y + 0.7]], flat(k % 2 ? HONEY[13] : ROCK[9]));
  }
});

function scene(f, t, ph) {
  const lit = Math.floor(t * 5);
  specs.forEach(([bx, by, an, len, w, i], n) => {
    const gl = 0.5 + 0.5 * Math.sin(ph * 2 - i);
    blit(gems[n][i === lit ? 4 : Math.round(gl * 3)]);
  });
  blit(rock);
  specs.forEach(([bx, by, an, len, w, i]) => {
    if (i !== lit || len < 10) return;
    spark(bx + Math.sin(an) * (len + w), by - Math.cos(an) * (len + w) + 1, f % 10 > 2 && f % 10 < 7 ? 8 : 5, HONEY[16]);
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
return citrine_cluster_hi;
},
function(){
const rattan_coil_hi = (() => {
  // 籐の巻き束　12fps・48コマ
  const S = 72, DX = 1, DY = 1, ZOOM = 0.97;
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

const RATTAN = ramp("2a1008 5a2c10 8a4c18 b87424 dc9c38 f4c45c ffe39c", 18);
const coil = layer(L => {
  for (let k = 0; k < 6; k++) {
    const rx = 24.2 - k * 1.9, ry = 22.2 - k * 1.9;
    const cx = 32 + (k % 2) * 1.2 - 0.6, cy = 38 + (k % 3) - 1;
    const R = Math.sqrt(rx * ry);
    area(L, cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, q = Math.sqrt(u * u + v * v);
      const d = (q - 1) * R / 1.45;
      if (Math.abs(d) > 1) return 0;
      if (Math.abs(d) > 0.82) return RATTAN[1 + (d < 0 ? 0 : 1)];
      const an = Math.atan2(v, u);
      let c = lt(u / q * d * 0.95, v / q * d * 0.95, Math.sqrt(1 - d * d * 0.9)) * 0.9 - 0.04 + ((k * 3) % 4 - 1.5) * 0.045;
      c += (vn(an * 7 + k * 9, d * 3.5) - 0.5) * 0.18;
      const node = ((an + k * 1.3 + 7) * 1.55) % 1;
      if (node < 0.07) c -= 0.28; else if (node < 0.14) c += 0.16;
      return pick(RATTAN, c, x, y);
    });
  }
  for (const an of [2.2, 5.2, 0.55]) {
    const x = 32 + Math.cos(an) * 19.3, y = 38 + Math.sin(an) * 17.3;
    const ux = Math.cos(an), uy = Math.sin(an), vx = -uy, vy = ux;
    for (let j = -1; j <= 1; j++) {
      const ox = vx * j * 1.55, oy = vy * j * 1.55;
      cap(L, x - ux * 7 + ox, y - uy * 7 + oy, x + ux * 7 + ox + vx * 0.8, y + uy * 7 + oy + vy * 0.8, 1.05, 1.05,
        tub(RED, (lx, ly, px, py) => (((px + py * 2) % 4) === 0 ? -0.16 : 0), j === 0 ? 0.04 : -0.04));
    }
  }
});

function scene(f, t, ph) {
  const rock = 0.07 * Math.sin(ph);
  const boing = Math.sin(ph * 3) * (1 - (t % 1) * 0.6);
  const ca = Math.cos(rock), sa = Math.sin(rock);
  const R = (x, y) => [34 + (x - 34) * ca - (y - 58) * sa, 58 + (x - 34) * sa + (y - 58) * ca];
  blit(coil, rock, 34, 58);
  live(L => {
    const tip = [58 + boing * 2, 9 + boing * 4];
    const p = bez([49, 27], [58, 24 + boing], tip, 14).map(q => R(q[0], q[1]));
    stroke(L, p, 1.9, 1.45, tub(RATTAN, (lx, ly, x, y, u) => ((u * 3.2) % 1 < 0.08 ? -0.24 : 0) + (vn(x * 0.3, y * 0.1) - 0.5) * 0.14, 0.04));
    const e = R(tip[0], tip[1]);
    ell(L, e[0], e[1], 1.9, 1.9, sph(RATTAN, null, 0.16));
    ell(L, e[0], e[1], 0.8, 0.8, flat(RATTAN[5]));
  });
  live(L => {
    const root = R(14, 52);
    for (const [mx, my, ex, ey, b] of [[8, 58, 8 - boing, 62, -0.02], [11, 58.5, 11.4, 63, 0.14], [16, 59, 15 + boing, 63, -0.1]]) {
      stroke(L, bez(root, R(mx, my), R(ex, ey)), 1.15, 0.65, tub(RED, null, b));
    }
    ell(L, root[0], root[1], 2.1, 2.1, sph(RED, null, 0.06));
  });
  if (Math.abs(boing) > 0.55) {
    dash(51, 7, 55.5, 8.4, 2, GOLD[10]);
    dash(61, 19, 62.6, 23.4, 2, GOLD[10]);
    dash(55, 4, 57, 6.4, 1, GOLD[13]);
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
return rattan_coil_hi;
},
function(){
const pot_trivet_hi = (() => {
  // 木の鍋敷き　12fps・48コマ
  const S = 68, DX = -1, DY = -2, ZOOM = 0.98;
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

const bark = (lx, ly, x, y) => (vn(x * 0.45, y * 0.09) - 0.5) * 0.5 + (h2(x, y) - 0.5) * 0.1;
const trivet = layer(L => {
  ell(L, 34, 55, 28, 8, cyl(WOOD, 6, 62, bark, -0.14));
  poly(L, [[6, 49], [62, 49], [62, 55], [6, 55]], cyl(WOOD, 5, 63, bark, -0.04));
  ell(L, 34, 49, 28, 9, lin(WOOD, 14, 42, 52, 58, 0.68, 0.34, bark));
  ell(L, 34, 49, 25.8, 7.8, (nx, ny, nz, lx, ly, x, y) => {
    const u = (lx - 35) / 25.8, v = (ly - 49.6) / 7.8;
    const q = Math.sqrt(u * u + v * v) + (vn(x * 0.07, y * 0.12) - 0.5) * 0.14;
    let c = 0.84 - nx * 0.08 - ny * 0.05 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08;
    if ((q * 7.2) % 1 < 0.2) c -= 0.2;
    if (q < 0.08) c -= 0.25;
    return pick(WOOD, c, x, y);
  });
  for (const p of [[[46, 52], [52, 50.4], [59, 50]], [[8.5, 49], [12, 49.4], [16, 48]], [[36, 54], [38, 56.6]]]) stroke(L, p, 0.42, 0.25, flat(WOOD[4]));
});
const enamel = (lx, ly, x, y) => (vn(x * 0.06, y * 0.06) - 0.5) * 0.07;
const pot = layer(L => {
  for (const s of [-1, 1]) cap(L, 34 + s * 16, 34, 34 + s * 22.4, 34, 2.5, 2.5, tub(RED, enamel, -0.02));
});
const bodyL = layer(L => {
  poly(L, [[16, 29], [52, 29], [51.2, 43], [49.4, 47], [46.5, 49.4], [21.5, 49.4], [18.6, 47], [16.8, 43]], (lx, ly, x, y) => {
    const n = cl((lx - 34) / 18.6, -0.99, 0.99);
    let c = lt(n, ly > 43 ? (ly - 43) / 9 : -0.05, Math.sqrt(1 - n * n)) * 0.88 + enamel(lx, ly, x, y);
    if (Math.abs(n + 0.64) < 0.055) c += 0.34;
    if (Math.abs(n + 0.5) < 0.022) c += 0.2;
    if (n > 0.76 && n < 0.85) c += 0.16;
    return pick(RED, c, x, y);
  });
  stroke(L, bez([18, 45], [34, 50.6], [50, 45]), 0.5, 0.5, flat(RED[2]));
  stroke(L, bez([17, 31.6], [34, 35.4], [51, 31.6]), 0.42, 0.42, flat(RED[10]));
  for (const x of [30, 38]) {
    ell(L, x, 39, 2.9, 2.9, flat(RED[1]));
    ell(L, x, 39, 2.45, 2.45, sph(CREAM, null, 0.18));
    ell(L, x + 0.1, 39.2, 0.9, 0.9, flat(CREAM[5]));
  }
});
const mouth = layer(L => {
  ell(L, 34, 29, 19, 4.1, lin(RED, 18, 26, 50, 33, 0.9, 0.3));
  ell(L, 34, 29, 15.6, 2.5, lin(BLACK, 34, 26, 34, 32, 0, 0.4));
});
const lid = layer(L => {
  ell(L, 34, 28, 17.6, 2.3, cyl(RED, 16, 52, enamel, -0.08));
  ell(L, 34, 26, 17.1, 5.6, sph(RED, enamel));
  stroke(L, bez([21, 26.4], [34, 31], [47, 26.4]), 0.4, 0.4, flat(RED[9]));
  stroke(L, bez([22, 24.6], [25, 21.8], [30, 21.6]), 0.75, 0.45, flat(RED[12]));
  ell(L, 41.5, 23.2, 1.2, 0.6, flat(RED[11]));
  cap(L, 34, 21, 34, 18, 2.4, 2.4, tub(WOOD, null, -0.14));
  ell(L, 34, 18, 4.6, 3.1, sph(WOOD, (lx, ly, x, y) => Math.sin(ly * 4 + vn(x * 0.12, y * 0.12) * 4) * 0.09, 0.06));
});
const puffs = puffSet(1.6, 4.3, 8, STEAM);

function scene(f, t, ph) {
  blit(trivet);
  const hop = Math.max(0, Math.sin(ph * 4));
  const lidY = -hop * 3, tilt = hop * 0.09 * (f % 24 < 12 ? 1 : -1);
  blit(pot);
  blit(bodyL);
  blit(mouth);
  blit(lid, tilt, 34, 28, 0, lidY);
  for (let n = 0; n < 4; n++) {
    const q = (t * 3 + n / 4) % 1;
    const side = n % 2 ? 1 : -1;
    const x = 34 + side * (16 + q * 5 + Math.sin(q * 6) * 2), y = 24 - q * 16;
    if (q < 0.9) at(puffs[Math.round(Math.sin(q * Math.PI) * 7)], x, y);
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
return pot_trivet_hi;
},
function(){
const spirit_orbs_hi = (() => {
  // 巡る精霊の灯玉　12fps・48コマ
  const S = 72, DX = 1, DY = 1, ZOOM = 0.98;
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

const ramps = [
  ramp("08303c 0f4a52 167a78 2bb0a0 6fe0c4 c8fff0 ffffff"),
  ramp("4a1456 7d2a80 b84a9e e873b0 ffb0d0 ffe0ee ffffff"),
  ramp("5a2c08 a46414 d99a22 ffc432 ffe466 fff6c0 ffffff")
];
const rot = [0, 1.047, -1.047];
function pos(k, a) {
  const th = a + k * TAU / 3;
  const x = 22 * Math.cos(th), y = 9 * Math.sin(th);
  return [34 + x * Math.cos(rot[k]) - y * Math.sin(rot[k]), 34 + x * Math.sin(rot[k]) + y * Math.cos(rot[k]), Math.sin(th)];
}
function orb(r, rm) {
  return layer(L => {
    ell(L, 30, 30, r, r, (nx, ny, nz, lx, ly, x, y) => {
      const d = Math.hypot(nx + 0.22, ny + 0.26);
      const swirl = Math.sin(Math.atan2(ny, nx) * 3 + Math.hypot(nx, ny) * 6 + vn(x * 0.16, y * 0.16) * 3) * 0.08;
      let v = 0.9 - d * 0.56 + swirl;
      if (nx * 0.6 + ny * 0.8 > 0.6 && nz < 0.66) v += 0.3;
      return pick(rm, v, x, y);
    });
    ell(L, 30 - r * 0.34, 30 - r * 0.38, r * 0.25, r * 0.2, flat(WHITE));
    ell(L, 30 + r * 0.4, 30 + r * 0.46, r * 0.1, r * 0.1, flat(rm[13]));
  });
}
const small = ramps.map(r => orb(5.1, r)), big = ramps.map(r => orb(6.6, r));
const core = [0, 1, 2, 3].map(i => layer(L => {
  const r = 2.6 + i * 0.7;
  ell(L, 34, 34, r + 0.6, r + 0.6, (nx, ny, nz, lx, ly, x, y) => pick(BLUE, 1.06 - Math.hypot(nx, ny) * 0.62, x, y));
}));

function scene(f, t, ph) {
  for (let k = 0; k < 3; k++) {
    for (let j = 0; j < 96; j++) {
      if (j % 3 === 0) {
        const q = pos(k, TAU * j / 96);
        disc(q[0], q[1], (j + f) % 24 < 3 ? 1.5 : 1, ramps[k][(j + f) % 24 < 3 ? 7 : 4]);
      }
    }
  }
  const pulse = 3.5 + Math.sin(ph * 3);
  for (let j = 0; j < 12; j++) {
    const a = j * TAU / 12 - ph, r = pulse * 2.1 + (j % 2) * 1.6;
    disc(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, j % 2 ? 0.5 : 1, BLUE[j % 2 ? 8 : 10]);
  }
  blit(core[cl(Math.round((pulse - 2.5) * 1.5), 0, 3)]);
  spark(34, 34, Math.round(pulse * 2.2 + 5), BLUE[10]);
  const lit = Math.floor(t * 6) % 3;
  const orbs = [0, 1, 2].map(k => ({ k, p: pos(k, ph) })).sort((a, b) => a.p[2] - b.p[2]);
  for (const { k, p } of orbs) {
    const rm = ramps[k];
    for (let j = 24; j >= 1; j--) {
      const q = pos(k, ph - j * 0.052);
      const r = 7.4 * (1 - j / 27), c = rm[j < 7 ? 8 : j < 15 ? 6 : 5];
      const cx = Math.round(toX(q[0])), cy = Math.round(toY(q[1])), n = Math.ceil(r);
      for (let dy = -n; dy <= n; dy++) {
        for (let dx = -n; dx <= n; dx++) {
          const x = cx + dx, y = cy + dy;
          if (dx * dx + dy * dy <= r * r && (j < 8 || (j < 17 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0))) put(x, y, c);
        }
      }
    }
    const on = k === lit;
    at((on ? big : small)[k], p[0], p[1]);
    if (on) {
      for (let j = 0; j < 8; j++) {
        const a = j * TAU / 8 + ph;
        disc(p[0] + Math.cos(a) * 9.2, p[1] + Math.sin(a) * 9.2, j % 2 ? 1 : 1.5, rm[11]);
      }
      spark(p[0] - 2.4, p[1] - 2.7, 4, rm[12]);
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
return spirit_orbs_hi;
},
function(){
const steam_automobile_hi = (() => {
  // 蒸気の古典自動車　12fps・48コマ
  const S = 72, DX = 3, DY = 2, ZOOM = 0.97;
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

const COPPER = ramp("2c0c08 6a2410 a8441a dc6a1e ff9a30 ffc868 fff0c0", 18);
const wood = (lx, ly, x, y) => (vn(x * 0.06, y * 0.5) - 0.5) * 0.22;
const hammered = (lx, ly, x, y) => (vn(x * 0.2, y * 0.2) - 0.5) * 0.11 + (h2(x, y) - 0.5) * 0.04;
const puffs = puffSet(1.4, 5.4, 10, STEAM);
function circle(x, y, r) { return Array.from({ length: 33 }, (_, i) => [x + Math.cos(i * TAU / 32) * r, y + Math.sin(i * TAU / 32) * r]); }
function wheel(x, y, r) {
  const tire = layer(L => {
    stroke(L, circle(x, y, r), 1.95, 1.95, tub(BLACK, mott(0.3, 0.12), 0.02));
    stroke(L, circle(x, y, r - 1.7), 0.75, 0.75, tub(GOLD, null, 0.02));
    stroke(L, bez([x - r * 0.93, y - r * 0.42], [x - r * 0.62, y - r * 0.93], [x - r * 0.1, y - r - 0.2]), 0.3, 0.3, flat(BLACK[12]));
  });
  const hub = layer(L => {
    ell(L, x, y, 3.2, 3.2, sph(GOLD));
    ell(L, x, y, 1.2, 1.2, sph(COPPER, null, -0.1));
  });
  // 放射状の木の輻は8本。45度で一巡する形を6段階で用意する
  const spokes = Array.from({ length: 6 }, (_, j) => layer(L => {
    for (let k = 0; k < 8; k++) {
      const a = j / 6 * TAU / 8 + k * TAU / 8;
      cap(L, x, y, x + Math.cos(a) * (r - 2.1), y + Math.sin(a) * (r - 2.1), 0.85, 0.6, tub(WOOD, null, 0.14));
    }
  }));
  return spin => {
    blit(spokes[Math.round((((spin % (TAU / 8)) + TAU / 8) % (TAU / 8)) / (TAU / 8) * 6) % 6]);
    blit(tire);
    blit(hub);
  };
}
const rear = wheel(17, 49, 12.5), front = wheel(51, 52, 9.5);
const seatBack = layer(L => {
  poly(L, [[12, 30], [17, 30], [19, 43], [14, 43]], cyl(RED, 11, 20, mott(0.35, 0.12)));
  ell(L, 13.2, 30, 3.5, 4, sph(RED, mott(0.35, 0.12)));
  for (const y of [30, 34, 38]) ell(L, 14 + (y - 30) * 0.18, y, 0.6, 0.6, flat(GOLD[11]));
});
const seat = layer(L => {
  poly(L, [[14, 40], [32, 40], [31.5, 44.6], [14.5, 44.6]], lin(RED, 14, 39, 16, 46, 0.72, 0.36, mott(0.3, 0.12)));
  cap(L, 14.4, 44.3, 31.4, 44.3, 0.65, 0.65, tub(GOLD));
});
const driver = layer(L => {
  poly(L, [[20, 33], [27, 33], [29.4, 41], [18, 41]], cyl(BLUE, 17, 30, mott(0.25, 0.13)));
  cap(L, 26, 35, 31, 36.2, 1.8, 1.4, tub(BLUE, null, 0.08));
  ell(L, 32.2, 36.2, 1.9, 1.9, sph(SKIN));
  ell(L, 23, 27, 5.6, 5.6, sph(SKIN, null, 0.06));
  ell(L, 19.2, 27.6, 1.3, 1.8, sph(SKIN, null, -0.1));
  stroke(L, bez([18.4, 27], [17.4, 30.6], [21, 31.4]), 1, 0.7, tub(WOOD, null, -0.1));
  ell(L, 22.6, 22.6, 6, 3.2, sph(WOOD, (lx, ly, x, y) => ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0) ? -0.09 : 0.02, 0.03));
  cap(L, 23, 24.2, 31, 24.3, 1.1, 0.7, tub(WOOD, null, -0.12));
  stroke(L, bez([17.4, 22.6], [22.6, 24.4], [27.6, 23]), 0.4, 0.4, flat(RED[5]));
  ell(L, 26, 27.3, 0.65, 1.1, flat(BLACK[1]));
  ell(L, 25.8, 26.9, 0.25, 0.3, flat(WHITE));
  stroke(L, bez([24.6, 30.6], [27, 31.8], [29.4, 29.8]), 0.9, 0.45, tub(WOOD));
  ell(L, 28.6, 28.6, 1.1, 0.9, sph(SKIN, null, 0.1));
});
const lever = layer(L => { cap(L, 34, 40, 31, 34, 0.8, 0.8, tub(STEEL)); ell(L, 31, 34, 1.3, 1.3, sph(RED)); });
const chassis = layer(L => {
  poly(L, [[30, 42], [60, 42], [60, 47], [30, 47]], lin(WOOD, 30, 41.5, 30, 48, 0.72, 0.3, streak(0.05, 0.6, 0.26)));
  stroke(L, [[30, 42.4], [60, 42.4]], 0.35, 0.35, flat(WOOD[12]));
  for (let x = 33; x < 60; x += 6.5) ell(L, x, 44.8, 0.65, 0.65, sph(GOLD));
  cap(L, 54, 45, 61, 43, 1.5, 1.2, tub(GOLD));
});
const chimney = layer(L => {
  poly(L, [[45, 10], [52, 10], [52, 25], [45, 25]], cyl(BLACK, 44.4, 52.6, mott(0.3, 0.1), 0.06));
  poly(L, [[43, 8], [54, 8], [53.4, 11.8], [43.6, 11.8]], cyl(GOLD, 42, 55));
  cap(L, 45.4, 21, 51.6, 21, 0.7, 0.7, tub(GOLD));
});
const boiler = layer(L => {
  poly(L, [[39, 26], [58, 26], [58, 41.6], [56.6, 43], [40.4, 43], [39, 41.6]], cyl(COPPER, 38, 59, hammered));
  ell(L, 48.5, 26, 9.9, 5, sph(COPPER, hammered, 0.04));
  stroke(L, bez([42, 25.6], [43.4, 22.4], [47, 21.8]), 0.6, 0.35, flat(COPPER[15]));
  for (const y of [29, 39]) {
    cap(L, 38.8, y + 0.9, 58.2, y + 0.9, 1.15, 1.15, cylBand);
    for (let x = 41; x < 58; x += 4) ell(L, x, y + 1, 0.55, 0.55, flat(GOLD[3]));
  }
  cap(L, 43, 32.4, 43, 37, 0.55, 0.55, flat(CREAM[13]));
  ell(L, 52, 34.5, 3.8, 3.8, sph(GOLD, null, 0.04));
  ell(L, 52, 34.5, 2.6, 2.6, lin(CREAM, 50, 32, 54, 37, 1, 0.75));
  for (let k = 0; k < 7; k++) { const a = 2.4 + k * 0.75; ell(L, 52 + Math.cos(a) * 1.9, 34.5 + Math.sin(a) * 1.9, 0.28, 0.28, flat(BLACK[3])); }
});
function cylBand(nx, ny, nz, u, s, lx, ly, x, y) { return pick(GOLD, lt((lx - 48.5) / 11, ny * 0.6, 0.72), x, y); }
const fender = layer(L => stroke(L, Array.from({ length: 17 }, (_, i) => { const a = 3.75 + i * 1.5 / 16; return [17 + Math.cos(a) * 15, 49 + Math.sin(a) * 15]; }), 1.25, 1.25, tub(RED, mott(0.3, 0.1), 0.05)));

function scene(f, t, ph) {
  const bob = f % 6 < 3 ? 0 : -1;
  for (let n = 0; n < 4; n++) {
    const q = (t * 3 + n / 4) % 1;
    const x = 47 - q * 34, y = 11 - Math.sin(q * 2) * 4 + Math.sin(q * 9);
    const r = 2.4 + q * 3 - (q > 0.8 ? (q - 0.8) * 8 : 0);
    at(puffs[cl(Math.round((r - 1.4) / 4 * 9), 0, 9)], x, y);
  }
  for (const L of [seatBack, seat, driver, lever, chassis, chimney, boiler]) blit(L, 0, 0, 0, 0, bob);
  dash(52, 34.5 + bob, 52 + Math.cos(ph * 3) * 1.9, 34.5 + bob + Math.sin(ph * 3) * 1.9, 1, RED[5]);
  rear(ph * 3);
  front(ph * 4);
  blit(fender, 0, 0, 0, 0, bob);
  for (let k = 0; k < 3; k++) {
    const x = 8 - ((f + k * 4) % 12) * 0.5;
    disc(x, 62, 1.5, CREAM[3]);
    disc(x + 1.6, 61.2, 1, CREAM[6]);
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
return steam_automobile_hi;
},
function(){
const pile_driver_hi = (() => {
  // 杭打ち重機　12fps・48コマ
  const S = 76, DX = 3, DY = 4, ZOOM = 0.97;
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

const paint = (lx, ly, x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.13 + (h2(x, y) > 0.975 ? -0.22 : 0);
const soil = (lx, ly, x, y) => (vn(x * 0.2, y * 0.2) - 0.5) * 0.34 + (h2(x, y) - 0.5) * 0.18;
const grain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.05) - 0.5) * 0.36;
const rect = (L, x, y, w, h, fn) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn);
const ground = layer(L => {
  rect(L, 3, 56, 62, 7, lin(WOOD, 20, 56, 22, 64, 0.58, 0.18, soil));
  for (let x = 6; x < 63; x += 6) {
    ell(L, x, 59.4 + (x % 4) * 0.3, 1.4, 1, sph(WOOD, null, 0.14));
    ell(L, x + 3, 61.4, 0.8, 0.6, flat(WOOD[2]));
  }
  stroke(L, [[3.4, 56.4], [64.6, 56.4]], 0.45, 0.45, flat(WOOD[11]));
});
const boom = layer(L => {
  cap(L, 31.5, 46, 43.5, 26, 1.7, 1.5, tub(STEEL, null, 0.04));
  for (let k = 1; k < 6; k++) ell(L, 31.5 + k * 2, 46 - k * 3.33, 0.45, 0.45, flat(STEEL[2]));
  cap(L, 33, 48, 39.5, 36, 0.8, 0.8, tub(STEEL, null, 0.12));
});
const cab = layer(L => {
  rect(L, 9, 32, 20, 16, lin(GOLD, 8, 30, 28, 50, 0.72, 0.36, paint));
  rect(L, 7, 40, 6, 8, lin(GOLD, 7, 39, 13, 48, 0.5, 0.28, paint));
  rect(L, 9, 30, 20, 3, lin(GOLD, 9, 30, 9, 33, 0.42, 0.2, paint));
  for (let x = 9; x < 27; x += 4) poly(L, [[x, 47.6], [x + 2, 47.6], [x + 4.6, 44], [x + 2.6, 44]], flat(BLACK[3]));
  for (let y = 41.5; y < 47; y += 1.6) stroke(L, [[8, y], [11.5, y]], 0.32, 0.32, flat(GOLD[2]));
  rect(L, 16, 34, 10, 9, lin(BLUE, 16, 34, 25, 43, 0.82, 0.45));
  poly(L, [[16.6, 34.6], [21, 34.6], [16.6, 40]], flat(BLUE[12]));
  rect(L, 21, 37.5, 4, 5.5, cyl(BLUE, 20.5, 25.5, null, -0.22));
  ell(L, 22.8, 37.4, 2.5, 2.3, sph(SKIN));
  ell(L, 22.8, 35.6, 3.2, 1.7, sph(GOLD, null, 0.1));
  ell(L, 23.6, 37.6, 0.4, 0.55, flat(BLACK[1]));
  stroke(L, [[15.8, 33.8], [26.2, 33.8], [26.2, 43.2], [15.8, 43.2], [15.8, 33.8]], 0.55, 0.55, flat(GOLD[2]));
  rect(L, 12, 25, 3, 6, cyl(STEEL, 11.5, 15.5, null, -0.1));
  cap(L, 11.8, 24.8, 15.2, 24.8, 0.8, 0.8, tub(STEEL, null, 0.1));
});
const crawler = layer(L => {
  rect(L, 8, 47, 29, 10.4, flat(BLACK[4]));
  ell(L, 9, 52.2, 6, 5.3, flat(BLACK[4]));
  ell(L, 36, 52.2, 6, 5.3, flat(BLACK[4]));
  for (let x = 9; x <= 36; x += 9) {
    ell(L, x, 52.2, 3.7, 3.7, sph(STEEL));
    ell(L, x, 52.2, 1.6, 1.6, sph(STEEL, null, -0.22));
  }
  for (let x = 6; x < 40; x += 3.2) {
    cap(L, x, 47.4, x + 1.4, 47.4, 0.6, 0.6, flat(STEEL[8]));
    cap(L, x, 57, x + 1.4, 57, 0.6, 0.6, flat(STEEL[5]));
  }
});
const tower = layer(L => {
  for (let y = 8; y < 50; y += 8) {
    cap(L, 43, y, 56.5, y + 8, 0.65, 0.65, tub(GOLD, null, -0.2));
    cap(L, 56.5, y, 43, y + 8, 0.45, 0.45, tub(GOLD, null, -0.34));
    cap(L, 43, y, 56.5, y, 0.45, 0.45, tub(GOLD, null, -0.2));
  }
  for (const x of [41, 56]) {
    rect(L, x, 5, 3.2, 47, cyl(GOLD, x - 0.6, x + 3.8, paint));
    for (let y = 10; y < 50; y += 8) ell(L, x + 1.6, y - 2, 0.55, 0.55, flat(GOLD[2]));
  }
  rect(L, 39.6, 3.6, 21, 4.2, lin(GOLD, 40, 3, 42, 9, 0.9, 0.5, paint));
  rect(L, 38, 50, 23.5, 4, lin(STEEL, 38, 49.5, 40, 54.5, 0.68, 0.32, paint));
  for (let x = 41; x < 60; x += 4) ell(L, x, 52, 0.6, 0.6, flat(STEEL[11]));
  ell(L, 50, 7, 3.2, 3.2, sph(STEEL));
  ell(L, 50, 7, 1, 1, flat(BLACK[3]));
});
const pile = layer(L => {
  rect(L, 46, 16, 9, 42, cyl(WOOD, 45, 56, grain, 0.02));
  for (let y = 19; y < 56; y += 8) {
    stroke(L, bez([46.6, y], [49, y + 2.4], [47.8, y + 5]), 0.32, 0.2, flat(WOOD[2]));
    ell(L, 52, y + 4, 0.9, 1.4, flat(WOOD[3]));
  }
  rect(L, 45.5, 16, 10, 2.4, cyl(STEEL, 44.5, 56.5));
}, false);
const hammer = layer(L => {
  rect(L, 43, 20, 15, 11, cyl(STEEL, 41.5, 60, paint, -0.18));
  rect(L, 43, 23, 15, 3.4, (lx, ly) => (Math.floor((lx + ly) / 2.6) & 1 ? GOLD[11] : BLACK[3]));
  cap(L, 44, 20.6, 57, 20.6, 0.55, 0.55, flat(STEEL[10]));
  ell(L, 45.6, 28.6, 0.7, 0.7, flat(STEEL[11]));
  ell(L, 55.4, 28.6, 0.7, 0.7, flat(STEEL[8]));
});
const smoke = puffSet(2, 3.4, 4, STEAM);
const DUST = ramp("6e4e44 9a7a60 b08a68 d8b890 f0dcb4 fff3d8");
const dust = puffSet(1.4, 5, 8, DUST);

function scene(f, t, ph) {
  const k = f % 48;
  let lift, sink = 0, shake = 0;
  if (k < 28) lift = Math.min(1, k / 24);
  else if (k < 34) lift = 1 - Math.pow((k - 28) / 5, 2);
  else lift = 0;
  lift = Math.max(0, lift);
  if (k >= 33) { sink = 5; if (k < 40) shake = k & 1 ? 1 : -1; }
  else if (k < 20) sink = 5 - k / 4;
  const top = 40 + sink, hy = top - 11 - lift * 18;
  blit(ground);
  blit(boom, 0, 0, 0, shake);
  blit(cab, 0, 0, 0, shake);
  if (f % 12 < 8) at(smoke[(f % 12) >> 1], 13.5 - (f % 12) * 0.5 + shake, 21 - (f % 12) * 0.9);
  blit(crawler, 0, 0, 0, shake);
  for (let x = 9; x <= 36; x += 9) {
    const a = x + ph * 2;
    disc(x + shake + Math.cos(a) * 2.4, 52.2 + Math.sin(a) * 2.4, 1.5, BLACK[3]);
  }
  blit(tower, 0, 0, 0, shake);
  dash(50 + shake, 8, 50 + shake, hy, 2, BLACK[5]);
  // 杭は地面より下を切る
  {
    const off = Math.round((top - 16) * Z), limit = Math.round(toY(56)), mx = Math.round(shake * Z), bb = pile.bb;
    live(L => {
      for (let y = bb[1]; y <= bb[3]; y++) {
        if (y + off >= limit) break;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = pile.d[y * size + x];
          if (c) L.d[(y + off) * size + x + mx] = c;
        }
      }
    });
  }
  blit(hammer, 0, 0, 0, shake, hy - 20);
  if (k >= 33 && k < 46) {
    const a = k - 33;
    for (const s of [-1, 1]) {
      const x = 50 + s * (6 + a * 0.55), r = 4.6 - a * 0.25;
      at(dust[cl(Math.round((r - 1.4) / 3.6 * 7), 0, 7)], x, 55 - a * 0.4);
      at(dust[cl(Math.round((r * 0.7 - 1.4) / 3.6 * 7), 0, 7)], x + s * 3.4, 57.4 - a * 0.2);
    }
    if (a < 4) { spark(43, top, 7 - a, GOLD[10], GOLD[13]); spark(60, top + 1, 5 - a, GOLD[10], GOLD[13]); }
    for (let j = 0; j < 6; j++) disc(50 + (j - 2.5) * (2.4 + a * 0.5), 50 - a * 1.6 + a * a * 0.12 + (j % 2) * 3, j % 3 ? 1.5 : 2, WOOD[j % 2 ? 6 : 8]);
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
return pile_driver_hi;
}
]);
