window.pixelBatch("5781-hi",[
function(){
const bunyip_hi = (() => {
  // 沼の主バニップ　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const fur = ramp("1c0d0a 2a120e 4a2418 6a3620 8a4a28 a86434 c4813f e0a860");
  const swamp = ramp("081e18 0c2a1e 17402f 236b3c 2c7c42 3a9a48 6cc652 b5e86c");
  const eyeR = ramp("8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const furry = (base) => (v, x, y) => pick(fur, base + (v - 0.55) * 0.75 + (vn(x * 0.55, y * 0.17) - 0.5) * 0.3 + (h2(x, y >> 1) > 0.9 ? 0.1 : 0), x, y);
  const pool = layer(() => {
    part(() => {
      ell(34, 52, 28, 10, (v, x, y, lx, ly) => {
        const d = Math.hypot((lx - 34) / 28, (ly - 52) / 10);
        return pick(swamp, (d > 0.92 ? 0.46 : d > 0.72 ? 0.3 : 0.14) + (vn(x * 0.08, y * 0.25) - 0.5) * 0.18, x, y);
      });
    });
  });
  // 毛むくじゃらの体
  const torso = layer(() => {
    part(() => {
      for (let k = 0; k < 17; k++) {
        const a = Math.PI * (0.93 + k / 16 * 1.14);
        const x = 34 + Math.cos(a) * 18, y = 35 + Math.sin(a) * 18;
        poly([[34 + Math.cos(a - 0.14) * 16, 35 + Math.sin(a - 0.14) * 16], [x + Math.cos(a) * (3 + (k % 2)), y + Math.sin(a) * (3 + (k % 2))], [34 + Math.cos(a + 0.14) * 16, 35 + Math.sin(a + 0.14) * 16]], furry(k < 9 ? 0.55 : 0.32));
      }
      ell(34, 35, 18.5, 18.5, furry(0.5));
      poly([[16.6, 35], [51.4, 35], [52, 51], [16, 51]], furry(0.4), (x) => 0.6 - (x - 34) * 0.012);
      // 毛の束
      for (let k = 0; k < 90; k++) {
        const x = 18 + (h2(k, 3) * 32), y = 19 + h2(k, 7) * 31;
        const d = Math.hypot(x - 34, y - 36);
        if (d > 17.5) continue;
        const lean = (x - 34) * 0.06;
        const light = -(x - 34) * 0.4 - (y - 34) * 0.6;
        line(x, y, x + lean, y + 1.8 + h2(k, 11), fur[light > 4 ? 11 : light > -3 ? 8 : 4]);
        line(x + 0.45, y + 0.3, x + lean + 0.45, y + 2 + h2(k, 11), fur[light > 4 ? 6 : light > -3 ? 3 : 1]);
      }
    });
  });
  const ears = layer(() => {
    for (const s of [-1, 1]) part(() => {
      poly([[34 + s * 9, 21], [34 + s * 17.4, 10.4], [34 + s * 17, 25]], furry(s < 0 ? 0.66 : 0.46));
      poly([[34 + s * 12, 20], [34 + s * 16, 14.6], [34 + s * 15, 22]], ramp("8a2c55 c8457a f57fa8 ffb8cc"), (x, y) => 0.95 - (y - 14) * 0.09);
    });
  });
  const reeds = [[9, 50, 22], [13, 49, 15], [58, 50, 19]];

  function scene(f) {
    const ph = f * TAU / N;
    const roar = Math.max(0, Math.sin(ph * 2 - 0.5));
    const bob = R(Math.sin(ph * 2) * 1.6 * Z);
    const y0 = bob / Z;
    stamp(pool);
    // ガマの穂
    for (const [x, y, h] of reeds) {
      const sw = Math.sin(ph * 2 + x);
      part(() => {
        cap(x, y, x + sw, y - h, 0.6, 0.4, leafR, 0.05);
        cap(x + 0.6, y, x + 2 + sw * 1.4, y - h + 6, 0.7, 0.15, leafR, -0.08);
      });
      part(() => {
        cap(x + sw, y - h + 4.4, x + sw, y - h, 1.45, 1.45, stone(timber), -0.02);
        cap(x + sw, y - h - 1.6, x + sw, y - h - 2.8, 0.35, 0.2, cream);
      });
    }
    stamp(torso, 0, bob);
    stamp(ears, 0, bob);
    // 目
    for (const s of [-1, 1]) {
      const x = 34 + s * 7;
      part(() => {
        ell(x, 27 + y0, 4.1, 4.1, eyeR);
        ell(x - s * 0.3, 27.4 + y0, 1.6, 2.6, INK);
        dot(x - 1.4, 25.4 + y0, WHITE, 3, 3);
        dot(x + 0.8, 28.6 + y0, hex("fff09a"), 2, 1);
      });
      part(() => { cap(x - s * 5, 23 + y0, x + s * 4, 19.8 + y0 - roar, 1.5, 0.9, furry(0.18)); });
    }
    // 鼻づらと口
    const open = 2 + roar * 8;
    part(() => {
      ell(34, 36 + y0, 11, 6, furry(0.76));
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) dot(34 + s * (5 + k * 1.7), 36 + y0 + (k % 2), fur[2], 2, 2);
    });
    part(() => {
      ell(34, 32.4 + y0, 3.8, 2.3, dark);
      dot(32.4, 30.8 + y0, hex("a394ad"), 3, 2);
      dot(32.2, 32.8 + y0, INK, 3, 3); dot(35, 32.8 + y0, INK, 3, 3);
    });
    part(() => {
      ell(34, 39 + y0 + open / 2, 9, 1 + open / 2, ramp("24040e 4e0a1c 6e0f1e 8e1426"), -0.1);
      if (open > 4) {
        ell(34, 40.2 + y0 + open - 3, 5.2, 2.1, crimson, 0.02);
        line(34, 39 + y0 + open - 3, 34, 41.4 + y0 + open - 3, hex("6e0f1e"));
      }
    });
    // 牙
    for (const s of [-1, 1]) {
      part(() => { poly([[34 + s * 9, 37.8 + y0], [34 + s * 4, 37.8 + y0], [34 + s * 5.4, 43 + y0], [34 + s * 7, 47.4 + y0], [34 + s * 8.4, 42.6 + y0]], cream, (x) => 0.9 - (x - 34 - s * 6.5) * 0.12); });
      part(() => { poly([[34 + s * 2.6, 38 + y0], [34 + s * 1, 38 + y0], [34 + s * 1.8, 40.6 + y0]], cream, () => 0.85); });
    }
    // ひれ足
    for (const s of [-1, 1]) {
      const lift = roar * 5;
      part(() => {
        cap(34 + s * 15, 41 + y0, 34 + s * 23, 46 - lift, 4, 4, furry(0.42));
        ell(34 + s * 23, 46 - lift, 5.6, 4.6, furry(0.55));
        for (let k = -1; k <= 1; k++) {
          line(34 + s * 23, 46 - lift + k * 1.6, 34 + s * 27.6, 46 - lift + k * 3, fur[2], 2);
          dot(34 + s * 27.6 - 0.3, 46 - lift + k * 3 - 0.3, hex("f4e6d0"), 2, 2);
        }
      });
    }
    // 手前の水面
    part(() => {
      area(6, 48, 62, 62, (lx, ly, x, y) => {
        const d = Math.hypot((lx - 34) / 27, (ly - 52) / 9.5);
        const edge = 50 + Math.sin(lx * 0.45 + ph * 3);
        if (d > 1 || ly < edge) return 0;
        if (ly < edge + 0.5) return swamp[12];
        if (ly < edge + 1) return swamp[10];
        const rip = Math.sin(ly * 2.6 + Math.sin(lx * 0.35 + ph * 2) * 2);
        return pick(swamp, 0.55 - (ly - 50) * 0.04 + (rip > 0.8 ? 0.16 : 0) + (d > 0.93 ? 0.12 : 0), x, y);
      });
    }, 0);
    // 水紋
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24, rx = 17 + u * 12, ry = 3 + u * 6.5;
      for (let a = 0; a < TAU; a += 0.018) {
        const x = 34 + Math.cos(a) * rx, y = 52 + Math.sin(a) * ry;
        if (Math.sin(a) > -0.15) dot(x, y, swamp[u < 0.5 ? 12 : 10], 1, u < 0.5 ? 2 : 1);
      }
    }
    // 吠え声
    if (roar > 0.5) {
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        const x = 34 + s * (22 + k * 4);
        for (let d = -3; d <= 3; d += 0.3) dot(x - s * d * d / 4, 32 + d, k ? hex("5cc0f0") : hex("2f86d6"), 2, 1);
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bunyip_hi;
},
function(){
const portrait_artist_hi = (() => {
  // 街角の似顔絵描き　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const shirt = ramp("0c2a1e 17402f 236b3c 3a9a48 5cb84e 8ad45e");
  const denim = ramp("101a45 1b2a6b 2453a8 2f66b8 4a86cc");
  const hair = ramp("2a120e 4a2418 71391f 9c5a2c c4813f");
  const easel = layer(() => {
    for (const [a, b] of [[41, 37], [57, 62], [49, 49]]) part(() => { cap(a, 40, b, 61, 1.2, 1.2, wood(timber, true)); });
    part(() => { box(35, 9, 28, 37, wood(timber), 1, 0.56); });
    part(() => { box(46, 6.4, 6, 5, metal(steel), 1.2, 0.62); ell(49, 8.4, 1, 1, gold); });
    part(() => {
      hcyl(34, 45, 30, 3, wood(timber));
      for (const [x, c] of [[37, crimson], [40.4, azure], [57, leafR]]) { hcyl(x, 44, 2.8, 1.2, c, 0.1); }
    });
  });
  // 似顔絵の線（描く順）
  const strokes = [];
  const arc = (cx, cy, rx, ry, a0, a1, c, w) => {
    for (let a = a0; a <= a1; a += 0.45 / Math.max(rx, ry)) strokes.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, hex(c), w]);
  };
  arc(49, 27, 8, 9, 0, TAU, "3b2a47", 2);
  arc(49, 25, 9, 9, Math.PI, TAU, "71391f", 3);
  arc(49, 24, 7.6, 6.6, Math.PI, TAU, "9c5a2c", 2);
  arc(49, 23.6, 5.4, 5, Math.PI * 1.05, Math.PI * 1.95, "71391f", 2);
  arc(45.6, 26.4, 1.7, 1.5, Math.PI, TAU, "251728", 2);
  arc(52.4, 26.4, 1.7, 1.5, Math.PI, TAU, "251728", 2);
  arc(49.2, 28.6, 0.8, 1, 0, Math.PI * 0.9, "8d97b0", 1);
  arc(49, 29.4, 4.4, 4, 0.25, Math.PI - 0.25, "d02432", 2);
  arc(49, 29.4, 4.4, 1.2, 0.3, Math.PI - 0.3, "d02432", 2);
  arc(49, 41.6, 10, 4.6, Math.PI * 1.1, Math.PI * 1.9, "2453a8", 2);
  const stool = layer(() => {
    part(() => { cap(7, 50, 22, 62, 1.1, 1.1, metal(steel)); });
    part(() => { cap(22, 50, 7, 62, 1.1, 1.1, metal(steel), 0.1); ell(14.5, 56, 0.9, 0.9, gold); });
    part(() => { hcyl(5, 48, 20, 4, cloth(crimson)); });
    // 脚
    part(() => { cap(16, 47, 27, 47, 3.5, 3, cloth(denim), -0.12); cap(27, 47, 27, 58, 3, 2.4, cloth(denim), -0.12); });
    part(() => { cap(13, 48, 23, 50, 3.5, 3, cloth(denim), 0.08); cap(23, 50, 22, 59, 3, 2.4, cloth(denim), 0.08); line(15, 49.6, 22.6, 51, denim[2]); });
    part(() => { ell(30, 59, 4, 2.3, leather(timber), -0.18); });
    part(() => { ell(24, 60, 4.6, 2.6, leather(timber), -0.02); line(21, 61.4, 28, 61.4, timber[1], 2); dot(24, 58.4, timber[11], 3, 1); });
    // 胴
    part(() => {
      poly([[9, 34], [11, 30.6], [16, 29], [22, 31], [23.4, 34], [23, 48], [9, 48]], cloth(shirt), (x) => 0.82 - (x - 9) * 0.04);
      line(17.6, 34, 18.4, 45, shirt[4]);
      for (let y = 36; y < 45; y += 3) dot(19, y, cream[11], 2, 2);
      box(9, 45.6, 14.4, 2.4, leather(timber), 0.4, 0.3);
      rect(17, 45.9, 2.4, 1.8, gold[9]);
    });
  });
  const head = layer(() => {
    part(() => { ell(17, 21, 9, 9, skin, 0.04); });
    part(() => {
      ell(11.4, 21.4, 4.8, 8, hair);
      for (let k = 0; k < 7; k++) line(8 + k, 17 + (k % 3), 7.6 + k, 27 - (k % 2) * 2, hair[k % 2 ? 4 : 10]);
    });
    part(() => { ell(14.6, 21.6, 1.4, 1.9, skin, -0.05); });
    // ベレー帽
    part(() => {
      ell(16, 13, 11, 5, cloth(crimson));
      cap(15.6, 8.4, 16.4, 6.4, 1, 0.8, crimson, -0.1);
      line(8.5, 16.2, 24, 15.4, crimson[2], 2);
    });
    for (const x of [20, 23.6]) { rect(x, 19, x < 22 ? 1.8 : 1.3, 2.8, INK); dot(x + 0.1, 19.2, WHITE, 2, 2); }
    line(19.4, 17.6, 21.8, 17.2, hair[3], 2);
    ell(19.6, 24.2, 1.4, 0.9, hex("f57fa8"));
    cap(25.4, 21.6, 26.4, 23, 0.6, 0.8, skin);
    line(21, 26, 23.4, 25.8, hex("8a3f3a"), 2);
    part(() => { poly([[13, 30], [23, 30], [20, 33], [18, 36], [16, 33]], cloth(crimson), (x, y) => 0.75 - (y - 30) * 0.06); });
  });

  function scene(f) {
    stamp(easel);
    const flap = Math.sin(f * TAU / N * 4);
    part(() => {
      poly([[37, 12], [61, 12], [61, 41 + flap], [58 - flap, 43], [37, 43]], (v, x, y, lx) => pick(cream, 0.86 - (lx > 58.4 ? 0.2 : 0) + (h2(x, y) > 0.93 ? -0.07 : 0), x, y));
      poly([[61, 41 + flap], [58 - flap, 43], [57.8 - flap, 40.4]], cream, () => 0.5);
    }, 0.5);
    part(() => { box(46, 10.4, 6, 2.6, metal(steel), 0.6, 0.55); });
    const t = (f + 36) % N;
    const count = Math.min(strokes.length, Math.floor(strokes.length * t / 30));
    for (let k = 0; k < count; k++) { const s = strokes[k]; dot(s[0] - 0.3, s[1] - 0.3, s[2], s[3]); }
    if (t >= 30) {
      for (const x of [43.6, 54.4]) for (let k = -1; k <= 1; k++) line(x + k * 0.9, 31, x + k * 0.9 + 0.7, 29.6, hex("f57fa8"));
      spark(60, 15, t % 6 < 3 ? 3.2 : 2, hex("ffcb3d")); spark(39.6, 37, t % 6 < 3 ? 1.4 : 2.4, hex("ffcb3d"));
    }
    stamp(stool);
    const nod = f % 16 < 8 ? 0 : R(Z);
    stamp(head, 0, nod);
    // 描く腕
    const hx = t < 30 ? 38 + Math.sin(f * 1.9) * 2.5 : 31;
    const hy = t < 30 ? 32 + Math.cos(f * 1.3) * 4 : 40;
    part(() => { cap(19, 35, 26, 40, 3, 2.6, cloth(shirt), 0.06); cap(26, 40, hx - 3, hy + 2, 2.6, 1.9, cloth(shirt)); });
    part(() => {
      cap(hx - 1.6, hy + 3, hx + 2, hy - 4, 0.9, 0.9, gold);
      cap(hx + 2, hy - 4, hx + 3, hy - 5.8, 0.9, 0.2, dark);
    });
    part(() => {
      ell(hx - 1, hy + 1, 2.7, 2.5, skin, 0.06);
      line(hx - 1.6, hy + 0.4, hx + 0.8, hy - 0.4, skin[5]);
      line(hx - 1.2, hy + 1.8, hx + 1, hy + 1, skin[5]);
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portrait_artist_hi;
},
function(){
const natural_sponge_hi = (() => {
  // 天然の海綿　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const honey = ramp("43210a 6e400e 8a5412 b0741a cf8d1e e8a82c ffc44a ffdc74 fff09a");
  const drop = ramp("1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const cx = 34, cy = 31;
  const porous = (v, x, y) => {
    const n = vn(x * 0.23, y * 0.23), m = vn(x * 0.55 + 31, y * 0.55 + 7);
    return pick(honey, 0.6 + (v - 0.55) * 0.62 + (n > 0.68 ? -0.22 : n < 0.3 ? 0.1 : 0) + (m > 0.7 ? -0.2 : m < 0.28 ? 0.14 : 0), x, y);
  };
  // 海綿の本体（等倍で一度だけ描き、伸縮して使う）
  const sponge = raw(() => {
    const lumps = [[0, 0, 20, 17], [-15, 3, 10, 10], [14, -3, 11, 11], [-8, -11, 11, 9], [7, -12, 9, 8], [11, 9, 12, 9], [-10, 11, 11, 8], [1, 13, 10, 7], [19, 6, 7, 7]];
    const inside = (lx, ly) => {
      let best = -1, z = -1;
      for (let k = 0; k < lumps.length; k++) {
        const l = lumps[k], nx = (lx - cx - l[0]) / l[2], ny = (ly - cy - l[1]) / l[3], d = nx * nx + ny * ny;
        if (d <= 1) { const h = Math.sqrt(1 - d) * (l[3] + 3); if (h > z) { z = h; best = k; } }
      }
      return best;
    };
    area(8, 8, 62, 55, (lx, ly, x, y) => {
      const wx = lx + (vn(x * 0.19, y * 0.19) - 0.5) * 1.8, wy = ly + (vn(x * 0.19 + 8, y * 0.19 + 3) - 0.5) * 1.8;
      const k = inside(wx, wy);
      if (k < 0) return 0;
      const l = lumps[k], nx = (wx - cx - l[0]) / l[2], ny = (wy - cy - l[1]) / l[3];
      const all = lt((lx - cx) / 30, (ly - cy) / 26, 0.6);
      return porous(lt(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) * 0.6 + all * 0.45, x, y);
    });
    const holes = [[-10, -7, 3.6, 3], [3, -13, 2.4, 2], [8, -3, 4.4, 3.8], [-3, 4, 3, 2.6], [-16, 5, 2.6, 3], [15, 6, 2.6, 2.4], [6, 11, 3, 2.2], [-9, 13, 2, 1.6], [16, -7, 2, 2], [-2, -5, 1.4, 1.2], [-13, -1, 1.2, 1.2], [1, 16, 1.4, 1], [12, -12, 1.2, 1], [19, 0, 1.2, 1.4], [-6, -15, 1, 0.9], [-18, -1, 0.9, 0.9], [11, 2, 0.9, 0.8], [-8, 8, 1, 0.9]];
    for (const h of holes) {
      const hx = cx + h[0], hy = cy + h[1], rx = h[2], ry = h[3];
      area(hx - rx - 1.4, hy - ry - 1.4, hx + rx + 1.4, hy + ry + 1.4, (lx, ly, x, y) => {
        const wob = 1 + (vn(x * 0.35, y * 0.35) - 0.5) * 0.3;
        const nx = (lx - hx) / rx * wob, ny = (ly - hy) / ry * wob, d = Math.hypot(nx, ny);
        const rim = Math.hypot((lx - hx) / (rx + 1.1), (ly - hy) / (ry + 1.1)) * wob;
        if (d <= 1) {
          if (ny < -0.15 && d > 0.45) return pick(timber, 0.06, x, y);
          if (ny > 0.45 && d > 0.6) return pick(honey, 0.42, x, y);
          return pick(honey, 0.04 + Math.max(0, ny) * 0.2, x, y);
        }
        if (rim <= 1) return pick(honey, ny > 0.2 ? 0.9 : ny < -0.4 ? 0.3 : 0.58, x, y);
        return 0;
      });
    }
  });

  function scene(f) {
    const t = f % N;
    let sx = 1, sy = 1, sq = 0;
    if (t < 22) { const u = t / 22; sx = sy = 0.9 + 0.12 * u; }
    else if (t < 28) sx = sy = 1.02;
    else if (t < 40) { sq = Math.sin((t - 28) / 12 * Math.PI); sx = 1.02 - 0.2 * sq - 0.12 * (t - 28) / 12; sy = 1.02 + 0.04 * sq - 0.12 * (t - 28) / 12; }
    else sx = sy = 0.9;
    const Y = (y) => cy + y * sy;
    part(() => { xform(sponge, cx, cy, 0, sx, sy, 0, 0); });
    const bead = (x, y, big) => {
      const r = big ? 2.2 : 1.6;
      part(() => {
        poly([[x - r * 0.85, y], [x, y - r * 2], [x + r * 0.85, y]], drop, () => 0.65);
        ell(x, y + 0.3, r, r, drop, 0.06);
        dot(x - r * 0.55, y - r * 0.25, WHITE, big ? 3 : 2, big ? 3 : 2);
      });
    };
    // 吸い込む水
    if (t < 20) {
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 7) % 20) / 20;
        bead(22 + k * 12, 8.6 + u * 7.4, false);
      }
    }
    // 絞り出る雫
    if (t >= 30) {
      const list = [[20, 0, true], [34, 3, true], [47, 1, true], [27, 6, false], [42, 7, false]];
      for (const d of list) {
        const u = t - 30 - d[1];
        if (u >= 0 && u < 9) bead(d[0], Y(18.4) + u * u * 0.17 + u * 0.3, d[2]);
      }
    }
    // 水たまり
    const wet = t >= 36 ? Math.min(1, (t - 36) / 6) : t < 14 ? 1 - t / 14 : 0.05;
    part(() => {
      const rx = 6 + wet * 18, ry = 1.2 + wet * 1.4;
      ell(34, 59.4, rx, ry, drop, -0.05);
      line(34 - rx * 0.6, 59.4 - ry * 0.35, 34 - rx * 0.1, 59.4 - ry * 0.55, WHITE);
      line(34 + rx * 0.2, 59.4 + ry * 0.4, 34 + rx * 0.55, 59.4 + ry * 0.3, drop[11]);
    });
    if (sq > 0.5) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) line(34 + s * 24, 24 + k * 8, 34 + s * 28, 23 + k * 8, hex("737d9a"), 2);
    if (t >= 16 && t < 30) { spark(17, 17, t % 4 < 2 ? 3.2 : 2, hex("5cc0f0")); spark(50, 16, 1.6, hex("5cc0f0")); }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return natural_sponge_hi;
},
function(){
const tunnel_borer_hi = (() => {
  // トンネル掘進シールド機　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const orange = ramp("43180c 71300f a8401c c8521c e2661f ff922e ffc066 ffe0a0");
  const paint = (v, x, y) => pick(orange, v + (vn(x * 0.06, y * 0.6) - 0.5) * 0.08 + (h2(x, y) > 0.985 ? -0.25 : 0), x, y);
  const shell = [-1, 0].map((_, shake) => layer(() => {
    // 胴体
    part(() => {
      hcyl(21, 15 + shake, 37, 35, paint);
      for (const x of [34, 46]) {
        hcyl(x, 15 + shake, 2.2, 35, paint, -0.24);
        line(x + 2.4, 16 + shake, x + 2.4, 49 + shake, orange[11]);
        for (let y = 19; y < 48; y += 4.5) { ell(x + 3.8, y + shake, 0.8, 0.8, steel); dot(x + 3.6, y + 0.5 + shake, orange[2], 2, 1); }
      }
      line(23, 30.4 + shake, 33, 30.4 + shake, orange[3]);
    });
    part(() => {
      box(37, 23.6 + shake, 8.4, 8.8, metal(steel), 1.2, 0.55);
      box(38.6, 25.2 + shake, 5.2, 5.4, plain(azure), 0.8, 0.34);
      line(39.2, 28.6 + shake, 42, 25.8 + shake, azure[11], 2);
    });
    // 警告しま
    part(() => {
      area(22, 40.6 + shake, 56, 45 + shake, (lx, ly, x, y) => {
        if (lx < 22 || lx > 56 || ly < 40.6 + shake || ly > 45 + shake) return 0;
        return Math.floor((lx - ly + 80) / 3) % 2 ? gold[ly > 43.6 + shake ? 7 : 9] : dark[2];
      });
    }, 0.6);
    part(() => { hcyl(56, 19 + shake, 7, 27, metal(steel)); for (let y = 23; y < 44; y += 5) line(56.4, y + shake, 62.4, y + shake, hex("454b66")); });
  }));
  const chassis = layer(() => {
    part(() => {
      hcyl(24, 49, 38, 9.4, leather(dark), 0.02);
      for (let k = 0; k < 6; k++) { ell(28 + k * 6, 54, 2.7, 2.7, metal(steel)); ell(28 + k * 6, 54, 1.6, 1.6, steel, -0.3); }
    });
  });
  const hubRing = layer(() => {
    for (const shake of [0]) {
      part(() => { ell(24, 33, 13, 25, metal(steel, true), -0.18); });
      part(() => { ell(20, 33, 13, 25, metal(steel, true), -0.08); });
      part(() => { ell(20, 33, 11, 22, stone(steel), 0.1); });
    }
  });

  function scene(f) {
    const ph = f * TAU / N;
    const shake = f % 4 < 2 ? 0 : 1;
    const dy = shake ? R(Z) : 0;
    stamp(chassis);
    // 履帯の回る動き
    for (let k = 0; k < 6; k++) {
      const x = 28 + k * 6;
      for (let j = 0; j < 3; j++) { const a = ph * 6 + j * TAU / 3; dot(x + Math.cos(a) * 1.1 - 0.3, 54 + Math.sin(a) * 1.1 - 0.3, INK, 2, 2); }
      dot(x - 0.3, 53.7, gold[9], 2, 2);
    }
    for (let x = 25; x < 61; x += 2.6) { const X = x + (f % 3) * 0.85; line(X, 56.4, X, 57.8, dark[10], 2); line(X, 50, X, 51, dark[9], 2); }
    stamp(shell[0], 0, dy);
    // 警告灯
    const lamps = [[50, 12, 0], [57, 16, 1]];
    for (const l of lamps) {
      const on = Math.floor(f / 6) % 2 === l[2];
      part(() => {
        ell(l[0], l[1] + shake, 3, 3, on ? gold : timber, on ? 0.22 : -0.1);
        dot(l[0] - 1.6, l[1] - 1.6 + shake, on ? WHITE : timber[10], 3, 2);
        box(l[0] - 3.6, l[1] + 1.8 + shake, 7.2, 2.4, metal(steel), 0.6, 0.45);
      });
      if (on) spark(l[0], l[1] - 4.4 + shake, 2.2, hex("ffcb3d"), hex("fff09a"));
    }
    // 回る刃の円盤
    const cx = 20, cy = 33 + shake;
    stamp(hubRing, 0, dy);
    for (let k = 0; k < 6; k++) {
      const a = ph * 2 + k * TAU / 6;
      part(() => { cap(cx, cy, cx + Math.cos(a) * 10, cy + Math.sin(a) * 21, 2.1, 1.6, metal(steel), -0.2); });
      for (let j = 1; j <= 3; j++) {
        const x = cx + Math.cos(a) * 3.2 * j, y = cy + Math.sin(a) * 6.6 * j;
        part(() => {
          poly([[x - 1.6, y - 1], [x + 1.2, y - 1.4], [x + 1.6, y + 0.8], [x - 1, y + 1.4]], gold, (lx, ly) => 0.66 - (lx - x) * 0.14 - (ly - y) * 0.18);
          dot(x - 1, y - 0.8, WHITE, 2, 1);
        });
      }
      const b = a + TAU / 12;
      ell(cx + Math.cos(b) * 7, cy + Math.sin(b) * 14, 1.6, 3, INK);
      ell(cx + Math.cos(b) * 7 + 0.3, cy + Math.sin(b) * 14 + 0.7, 0.9, 1.9, dark[6]);
    }
    for (let k = 0; k < 14; k++) {
      const a = ph + k * TAU / 14;
      const x = cx + Math.cos(a) * 12, y = cy + Math.sin(a) * 23.5;
      ell(x, y, 0.9, 1.1, steel[11]); dot(x, y + 0.2, steel[3], 2, 2);
    }
    part(() => { ell(cx, cy, 4, 6, metal(steel)); ell(cx, cy, 2.2, 3.4, steel, -0.25); ell(cx, cy, 1.3, 2.2, crimson); dot(cx - 0.8, cy - 1.4, WHITE, 2, 2); });
    // 飛ぶ岩片
    for (let k = 0; k < 9; k++) {
      const u = ((f + k * 5) % 16) / 16;
      const x = 12 - u * 7 + (k % 3) * 1.5, y = 16 + (k * 13) % 36 + u * u * 12 - u * 6;
      if (u > 0.05 && y < 58) {
        const r = k % 3 === 0 ? 2 : 1.3, a = u * 5 + k;
        part(() => {
          poly([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + 1.8) * r * 1.3, y + Math.sin(a + 1.8) * r * 1.3], [x + Math.cos(a + 3.3) * r, y + Math.sin(a + 3.3) * r], [x + Math.cos(a + 4.8) * r * 1.1, y + Math.sin(a + 4.8) * r * 1.1]], stone(k % 2 ? timber : steel));
        });
      }
    }
    // 足元の砕石
    for (let k = 0; k < 6; k++) part(() => { ell(7.6 + k * 3.6, 60 - (k % 2), 3, 2.3, stone(k % 2 ? timber : steel)); });
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tunnel_borer_hi;
},
function(){
const beach_huts_hi = (() => {
  // 色とりどりの浜小屋　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const huts = [[6, crimson, 0], [25, gold, 1], [44, azure, 2]];
  const sandR = ramp("8a6a48 a8907e c8ac86 e6cfa4 f4e0bc fff2da");
  const topOf = (idx) => (idx === 1 ? 22 : 25);
  const base = layer(() => {
    part(() => {
      ell(34, 57, 29, 6, (v, x, y) => pick(sandR, 0.66 + (v - 0.55) * 0.35 + (h2(x, y) > 0.9 ? -0.2 : h2(x, y) < 0.06 ? 0.2 : 0) + (vn(x * 0.07, y * 0.3) - 0.5) * 0.2, x, y));
    });
    for (const [x, r, idx] of huts) {
      const top = topOf(idx);
      part(() => { cyl(x + 8.7, top - 15.4, 1.4, 16, metal(steel, true), 0.1); ell(x + 9.4, top - 15.6, 1, 1, gold); });
      // 板張りの壁
      part(() => {
        area(x + 1, top + 10, x + 18, 56.4, (lx, ly, px, py) => {
          if (lx < x + 1 || lx >= x + 18 || ly < top + 10) return 0;
          const u = (lx - x - 1) / 3, stripe = Math.floor(u) % 2, seam = u % 1 < 0.14;
          const side = lx > x + 14.6;
          const grain = (vn(px * 0.6, py * 0.09) - 0.5) * 0.14 + (ly < top + 12.6 ? -0.2 : 0);
          if (stripe) return pick(cream, (side ? 0.5 : 0.82) + (seam ? -0.2 : 0) + grain, px, py);
          return pick(r, (side ? 0.34 : 0.58) + (seam ? -0.16 : 0) + grain, px, py);
        });
      }, 0.5);
      part(() => { hcyl(x - 0.2, 56, 19.4, 3, wood(timber)); });
      // 三角屋根
      part(() => {
        poly([[x - 1.2, top + 11], [x + 9.5, top - 0.4], [x + 20, top + 11], [x + 20, top + 12.2], [x - 1.2, top + 12.2]], (v, px, py, lx, ly) => {
          if (ly >= top + 10.6) return pick(cream, 0.8, px, py);
          const left = lx < x + 9.5, row = (ly - top) % 2.4, shift = Math.floor((ly - top) / 2.4) % 2;
          const joint = (lx + shift * 1.6) % 3.2 < 0.45;
          return pick(r, (left ? 0.66 : 0.38) + (row > 1.8 ? -0.2 : row < 0.6 ? 0.12 : 0) + (joint ? -0.12 : 0), px, py);
        });
        line(x - 0.4, top + 10, x + 9.4, top - 0.4, cream[12], 2);
        line(x + 9.4, top - 0.4, x + 19.2, top + 10, cream[9], 2);
      });
      part(() => { ell(x + 9.4, top + 7, 1.8, 1.8, cream, 0.1); ell(x + 9.4, top + 7, 1, 1, azure); });
    }
    // 貝とヒトデ
    part(() => {
      ell(16, 61, 3.2, 2.2, ramp("c8457a f57fa8 ffb8cc ffe6ee"));
      for (let k = -2; k <= 2; k++) line(16, 62.6, 16 + k * 1.3, 59.6 + Math.abs(k) * 0.4, hex("c8457a"));
    });
    part(() => {
      poly([[50, 57.6], [51.2, 60.6], [55.4, 60.8], [52.2, 62.4], [53.4, 64.6], [50, 63], [46.6, 64.6], [47.8, 62.4], [44.6, 60.8], [48.8, 60.6]], ramp("a8401c e2661f ff922e ffc066"));
      for (const [a, b] of [[50, 61.4], [50, 59.4], [52.4, 61.2], [47.6, 61.2], [51.4, 63], [48.6, 63]]) dot(a, b, hex("ffe6cc"), 2, 2);
    });
  });

  function scene(f) {
    const ph = f * TAU / N;
    stamp(base);
    for (const [x, r, idx] of huts) {
      const top = topOf(idx), fy = top - 15;
      // はためく旗
      part(() => {
        for (let px = R((x + 10) * Z); px < R((x + 18) * Z); px++) {
          const k = px / Z - x - 10;
          const wy = Math.sin(ph * 4 - k * 0.8 + idx) * (k / 5);
          const h = 6 - k * 0.45, y = fy + k * 0.22 + wy;
          const slope = Math.cos(ph * 4 - k * 0.8 + idx);
          for (let py = R(y * Z); py < R((y + h) * Z); py++) {
            const v = (py / Z - y) / h;
            set(px, py, pick(r, 0.6 + slope * 0.18 - v * 0.14 + (v > 0.36 && v < 0.62 ? 0.3 : 0), px, py));
          }
        }
      }, 0.6);
      // 扉の開閉
      const t = (f + 48 - idx * 12) % N;
      const open = t > 6 && t < 30 ? Math.min(1, (t - 6) / 5, (30 - t) / 5) : 0;
      const dt = top + 17;
      part(() => {
        box(x + 3.8, dt - 0.2, 11.4, 56.4 - dt, dark, 0.4, 0.08);
        if (open > 0.5) {
          line(x + 5, dt + 2.2, x + 14, dt + 2.2, timber[6], 2);
          line(x + 10, dt + 2.6, x + 10, dt + 5, steel[9], 2);
          // 掛けた水着
          poly([[x + 7.6, dt + 6], [x + 9, dt + 6], [x + 10, dt + 8], [x + 11, dt + 6], [x + 12.4, dt + 6], [x + 12, dt + 10], [x + 13, dt + 13.6], [x + 10.8, dt + 14.6], [x + 10, dt + 13.4], [x + 9.2, dt + 14.6], [x + 7, dt + 13.6], [x + 8, dt + 10]], ramp("8a2c55 c8457a f57fa8 ffb8cc"));
          line(x + 8.2, dt + 11, x + 11.8, dt + 11, cream[12], 2);
          dot(x + 9.8, dt + 4.6, steel[11], 2, 3);
        }
        const w = 11 - open * 7;
        box(x + 4, dt, w, 56 - dt, wood(timber, true), 0.4, 0.58);
        if (w > 6) {
          box(x + 5.8, dt + 2.4, w - 3.6, 4.6, plain(azure), 0.6, 0.72);
          line(x + 6.4, dt + 5.8, x + 8.6, dt + 3.2, WHITE);
        }
        line(x + 4.6, dt + 9, x + 3 + w, dt + 9, timber[3]);
        ell(x + 2.6 + w, dt + 10.6, 0.9, 0.9, gold, 0.1);
      });
    }
    // 打ち寄せる砂のきらめき
    for (let k = 0; k < 4; k++) if ((f + k * 12) % 24 < 8) spark(10 + k * 15.6, 60 + (k % 2) * 1.4, 1, hex("fff2da"));
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beach_huts_hi;
},
function(){
const leech_jar_hi = (() => {
  // 医療用ヒルの白磁壺　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const china = ramp("5d6580 8d97b0 b4b8c8 d6c0a8 ece6e0 fbf6ee fffcf6 ffffff");
  const leech = ramp("07180f 0e2a1c 17402f 24563a 2f7038 4e9240 8cc456");
  const cobalt = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0");
  // 白磁のつや（左上の映り込みと右下の照り返し）
  const glaze = (base) => (v, x, y, lx, ly) => {
    const gl = Math.pow((lx - 24) / 3, 2) + Math.pow((ly - 36) / 7, 2);
    return pick(china, base + (v - 0.6) * 0.72 + (gl < 1 ? (1 - gl) * 0.35 : 0) + (vn(x * 0.07, y * 0.07) - 0.5) * 0.05, x, y);
  };
  const jar = layer(() => {
    part(() => { hcyl(21, 57, 28, 5, glaze(0.62)); line(22, 58.2, 48, 58.2, cobalt[6], 2); });
    part(() => {
      ell(35, 42, 21, 17, glaze(0.68));
      // 染付の帯
      for (let x = 14.2; x <= 55.8; x += 0.41) {
        const c = -Math.pow((x - 35) / 21, 2) * 3;
        for (const [y, col] of [[34.6, 3], [35.6, 6], [37, 9], [53.4, 3], [54.4, 6], [55.8, 9]]) {
          const yy = y + c, d = Math.pow((x - 35) / 21, 2) + Math.pow((yy - 42) / 17, 2);
          if (d < 0.95) { dot(x, yy, cobalt[col], 1, col === 3 ? 2 : 1); if (col === 9 && Math.floor(x / 1.2) % 2) dot(x, yy + 0.5, cobalt[5], 1); }
        }
      }
      // 花の紋と唐草
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6, x = 34 + Math.cos(a) * 4.5, y = 45 + Math.sin(a) * 4.5;
        ell(x, y, 2.1, 2.1, cobalt, -0.05);
        line(34 + Math.cos(a) * 2.4, 45 + Math.sin(a) * 2.4, x, y, cobalt[12]);
      }
      ell(34, 45, 2, 2, gold);
      for (const s of [-1, 1]) {
        for (let u = 0; u <= 1; u += 0.04) dot(34 + s * (7.6 + u * 9), 45 - Math.sin(u * 7) * 2.2, cobalt[4], 2);
        ell(34 + s * 11, 47.6, 2.1, 1.1, cobalt, 0.08);
        ell(34 + s * 13.4, 41.6, 1.5, 1.5, cobalt);
        ell(34 + s * 16.6, 47, 1.1, 1.7, cobalt);
      }
    });
    part(() => { cyl(22, 22, 27, 7, glaze(0.66)); line(23, 26.4, 48, 26.4, cobalt[6], 2); line(23, 27.4, 48, 27.4, cobalt[9]); });
    part(() => {
      ell(35, 22, 16, 4, glaze(0.74));
      ell(35, 22, 13, 2.6, INK);
      ell(35, 23, 11, 1.4, leech[3]);
    }, 0.5);
  });
  const lid = layer(() => {
    part(() => {
      ell(28, 16, 12, 6, glaze(0.7));
      poly([[15, 21], [42, 13], [44, 16], [17, 25]], china, (x, y) => (y > 20 - 0.3 * (x - 28) ? 0.42 : 0.82));
      line(17, 22, 42, 14.4, cobalt[6], 2);
      for (const [a, b] of [[21, -3], [26, -6], [32, -7], [30, -3], [37, -8]]) {
        ell(a + 1, 20 + b + 1, 1.3, 1.1, INK);
        dot(a + 0.6, 20 + b + 1.6, china[5], 3, 1);
      }
    });
    part(() => { ell(26, 9, 3.5, 2.8, cobalt, 0.04); dot(24.6, 7.6, WHITE, 3, 2); });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const lift = 2 + Math.sin(ph);
    stamp(jar);
    stamp(lid, 0, -R(lift * Z));
    // 首を伸ばすヒル
    const reach = (Math.sin(ph - 1) + 1) / 2;
    const tipx = 51 + reach * 7, tipy = 11 + Math.sin(ph * 2) * 3 - reach * 2;
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16, v = 1 - u;
      const x = v * v * 37 + 2 * v * u * 56 + u * u * tipx;
      const y = v * v * 23 + 2 * v * u * 24 + u * u * tipy;
      pts.push([x + Math.sin(u * 6 - ph * 3) * u * 1.2, y]);
    }
    part(() => {
      for (let k = 0; k < 16; k++) {
        const r = 4.6 - k * 0.07;
        cap(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r - 0.07, leech, k % 2 ? 0.04 : -0.04);
      }
      for (let k = 1; k < 16; k++) {
        const a = pts[k - 1], b = pts[k + 1], p = pts[k];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
        line(p[0] - nx * 3, p[1] - ny * 3, p[0] + nx * 3, p[1] + ny * 3, leech[2]);
        dot(p[0] - 2, p[1] - 2.2, leech[11], 2, 2);
        if (k % 3 === 0) dot(p[0] + 1.2, p[1] + 2, gold[7], 2, 2);
      }
    });
    const tip = pts[16];
    part(() => {
      ell(tip[0], tip[1], 4.1, 4.1, leech, 0.04);
      ell(tip[0] + 0.5, tip[1] - 0.3, 2.3, 2.5, ramp("6e0f1e c8457a f57fa8 ffb8cc"), 0.04);
      ell(tip[0] + 0.6, tip[1] - 0.2, 0.9, 1, hex("3a0614"));
      dot(tip[0] - 2.4, tip[1] - 2.4, leech[13], 3, 3);
    });
    // ヒルの根元にかぶる壺の縁
    part(() => { poly([[36, 24.4], [49.4, 23], [48.4, 26.4], [37, 27.2]], glaze(0.78), () => 0.66); }, 0.6);
    if (f % 24 < 12) spark(18, 34, f % 24 < 6 ? 2.2 : 3.2, hex("5cc0f0"));
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leech_jar_hi;
},
function(){
const pity_counter_hi = (() => {
  // 召喚の天井しるし　12fps・60コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 60;
  const hues = ["6e0f1e d02432 ec3d3c ff7a62 ffc2ac", "8a3a10 e2661f ff922e ffc066 ffe6b0", "8a5412 cf8d1e ffcb3d fff09a fffbe0", "17402f 3a9a48 6cc652 b5e86c e8ffb0", "1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff", "3b1c5a 6a35a0 a060d8 d8a8ff f2e0ff"].map((s) => ramp(s));
  const night = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0");
  const off = ramp("23263a 3a3f55 5d6580 8d97b0 bcc5d8");
  const starPts = (x, y, r) => {
    const p = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.5 : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  };
  const starArt = (x, y, r, rp) => {
    part(() => {
      const p = starPts(x, y, r);
      // 面ごとに明暗をつけた立体の星
      for (let k = 0; k < 10; k++) {
        const a = p[k], b = p[(k + 1) % 10];
        const mx = (a[0] + b[0]) / 2 - x, my = (a[1] + b[1]) / 2 - y;
        const l = Math.hypot(mx, my) || 1;
        const light = (-mx * 0.5 - my * 0.75) / l;
        poly([[x, y], a, b], rp, () => 0.56 + light * 0.3 + (k % 2 ? -0.1 : 0.1));
      }
      ell(x, y, 0.8, 0.8, rp, 0.15);
    });
  };
  const pos = [];
  for (let k = 0; k < 10; k++) {
    const a = Math.PI * (0.89 + k * 1.22 / 9);
    pos.push([34 + Math.cos(a) * 24.5, 37 + Math.sin(a) * 24.5]);
  }
  const stars = pos.map(([x, y]) => [
    layer(() => { starArt(x, y, 4.6, off); }),
    layer(() => { starArt(x, y, 4.6, gold); dot(x - 1, y - 1.4, WHITE, 2, 2); }),
    layer(() => { starArt(x, y, 5.3, gold); ell(x, y, 1.4, 1.4, WHITE); })
  ]);
  const pedestal = layer(() => {
    part(() => {
      hcyl(20, 55, 29, 6, metal(gold, true));
      line(20.6, 56.4, 48.4, 56.4, gold[12]);
      line(20.6, 59.4, 48.4, 59.4, gold[3]);
      for (let x = 23; x < 47; x += 4) ell(x, 58, 0.8, 0.8, crimson, 0.1);
    });
    part(() => {
      poly([[26, 49], [42, 49], [46, 55.4], [22, 55.4]], metal(gold, true), (x) => 0.62 - (x - 30) * 0.022);
      ell(34, 52, 2.7, 2.7, gold, -0.15);
      ell(34, 52, 1.9, 1.9, azure, 0.04);
      dot(33, 50.8, WHITE, 2, 2);
    });
  });
  const cup = layer(() => {
    part(() => {
      poly([[23, 45], [28, 48], [40, 48], [45, 45], [43, 51], [25, 51]], metal(gold, true), (x, y) => (y < 48 ? 0.86 : 0.55) - (x - 34) * 0.012);
      line(27.6, 48.6, 40.4, 48.6, gold[13]);
    });
  });

  function scene(f) {
    const t = (f + 33) % N;
    const lit = Math.min(10, Math.floor(t / 4));
    const burst = t >= 42 ? t - 42 : -1;
    stamp(pedestal);
    // 虹の宝珠
    const grow = burst >= 0 && burst < 9 ? Math.sin(burst / 9 * Math.PI) * 2.5 : 0;
    const r = 13 + grow, spin = f * TAU / 60 * 2;
    part(() => {
      area(34 - r, 37 - r, 34 + r, 37 + r, (lx, ly, x, y) => {
        const dx = lx - 34, dy = ly - 37, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r) return 0;
        const nx = dx / r, ny = dy / r, v = lt(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
        if (d > r - 1.7) return pick(night, v * 0.8 + (d > r - 0.6 && nx + ny > 0.3 ? 0.3 : 0), x, y);
        if (d < 2.6) return d < 1.6 ? WHITE : cream[11];
        const a = Math.atan2(dy, dx) + d * 0.28 - spin;
        const q = a / TAU * 6, h = ((Math.floor(q) % 6) + 6) % 6, frac = q - Math.floor(q);
        return pick(hues[h], v * 0.66 + 0.2 + (frac < 0.18 ? 0.18 : frac > 0.82 ? -0.14 : 0), x, y);
      });
      // 映り込み
      ell(28.8, 30.8, 2.8, 1.8, WHITE);
      ell(26.8, 34, 0.9, 1.3, WHITE);
      for (let a = 0.35; a < 1.25; a += 0.03) dot(34 + Math.cos(a) * (r - 2.6), 37 + Math.sin(a) * (r - 2.6), night[12], 2);
    }, 0.6);
    stamp(cup);
    // 十個の小星
    for (let k = 0; k < 10; k++) {
      const on = k < lit, fresh = on && t - (k + 1) * 4 < 3;
      stamp(stars[k][fresh ? 2 : on ? 1 : 0]);
      if (fresh) spark(pos[k][0] + 2.6, pos[k][1] - 2.6, 2, hex("ffcb3d"));
    }
    if (burst >= 0) {
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12 + 0.13, d = 16 + burst * 0.65;
        const c = hues[k % 6];
        const x = 34 + Math.cos(a) * d, y = 37 + Math.sin(a) * d * 0.9;
        if (burst < 8) {
          for (let j = 0; j < 4.4; j += 0.4) dot(34 + Math.cos(a) * (d - j), 37 + Math.sin(a) * (d - j) * 0.9, c[j < 1.6 ? 11 : j < 3 ? 8 : 5], j < 2 ? 3 : 2);
        } else if (y < 61) spark(x, y, burst < 13 ? 2 : 1.2, c[7], c[12]);
      }
    } else {
      spark(55, 50, f % 20 < 10 ? 2.2 : 1.2, hex("ffcb3d")); spark(13, 49, f % 20 < 10 ? 1.2 : 2.2, hex("5cc0f0"));
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pity_counter_hi;
},
function(){
const leather_holster_hi = (() => {
  // 刻印革のホルスター　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const amber = ramp("2a120e 4a2418 71391f 8c4c26 a86432 c4813f e8b06a ffd99a");
  const hide = (base) => (v, x, y) => pick(amber, base + (v - 0.6) * 0.5 + (vn(x * 0.55, y * 0.55) - 0.5) * 0.14 + (vn(x * 0.07, y * 0.07) - 0.5) * 0.18, x, y);
  const back = layer(() => {
    // 腰帯
    part(() => {
      poly([[6, 14], [62, 10], [62, 23], [6, 27]], (v, x, y, lx, ly) => {
        const yy = ly + (lx - 5) * 4 / 58;
        return hide(yy < 15.6 ? 0.74 : yy > 24.6 ? 0.18 : 0.38)(v, x, y);
      });
      for (let x = 7.6; x < 61; x += 2.2) {
        line(x, 17 - (x - 5) * 4 / 58, x + 1.2, 16.9 - (x - 5) * 4 / 58, cream[8]);
        line(x, 24.4 - (x - 5) * 4 / 58, x + 1.2, 24.3 - (x - 5) * 4 / 58, cream[6]);
      }
      for (let x = 8.6; x < 19; x += 4) {
        const y = 21 - (x - 5) * 4 / 58;
        ell(x, y, 1.4, 1.4, gold, -0.1); ell(x, y, 0.75, 0.75, INK);
      }
    });
    // 尾錠
    part(() => {
      box(49, 9, 10, 16, metal(gold, true), 1.6, 0.62);
      box(51.8, 11.8, 4.4, 10.4, hide(0.22), 0.8);
      line(50, 10.2, 57.8, 10.2, gold[13]);
      hcyl(50, 16, 8.4, 2.2, metal(steel));
    });
    // 銀の握り
    part(() => {
      poly([[23, 24], [20, 15], [11, 10], [13, 4], [24, 3], [32, 8], [38, 24]], metal(steel), (x, y) => 0.92 - (x - 14) * 0.017 - (y - 4) * 0.012);
      line(13.4, 4.6, 23.8, 3.8, WHITE);
      line(24.6, 4, 31.6, 8.8, steel[11]);
    });
    part(() => {
      poly([[24, 19], [20, 11], [24, 8], [30, 13], [32, 20]], cream, (x, y) => 0.72 - (x - 24) * 0.02 - (y - 12) * 0.015);
      for (let k = 0; k < 4; k++) { line(21 + k * 2.3, 10.8 - k * 0.6, 26 + k * 2, 18.6 - k * 0.2, cream[5]); }
      ell(19, 8, 2.3, 2.3, gold); ell(19, 8, 1, 1, gold, -0.2);
    });
    part(() => { poly([[35, 17], [40, 15], [41, 19], [37, 22]], metal(steel)); });
  });
  const holster = layer(() => {
    part(() => {
      poly([[17, 23], [44, 20], [46, 33], [41, 40], [39, 58], [34, 62], [25, 61], [22, 52], [16, 36]], (v, x, y, lx, ly) => {
        const e = lx - (16 + Math.max(0, ly - 36) * 0.34), right = 40 - Math.max(0, ly - 38) * 0.2 - lx;
        return hide(e < 2.6 ? 0.82 : right < -0.6 ? 0.24 : lx < 26 ? 0.66 : 0.5)(v, x, y);
      });
    });
    // 縫い目
    const stitch = [[19, 27], [19, 36], [24, 51], [27, 59], [33, 59], [36, 54], [38, 40], [43, 32], [42, 24]];
    for (let k = 0; k + 1 < stitch.length; k++) {
      const [a, b] = stitch[k], [c, d] = stitch[k + 1];
      const len = Math.hypot(c - a, d - b);
      for (let j = 0; j < len; j += 2) {
        const u = j / len, w = Math.min(1, (j + 1.1) / len);
        line(a + (c - a) * u, b + (d - b) * u, a + (c - a) * w, b + (d - b) * w, cream[10]);
        line(a + (c - a) * u + 0.45, b + (d - b) * u + 0.45, a + (c - a) * w + 0.45, b + (d - b) * w + 0.45, amber[1]);
      }
    }
    // 打ち出しの花模様
    const flower = (x, y, r) => {
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5;
        ell(x + Math.cos(a) * r + 0.3, y + Math.sin(a) * r + 0.4, r * 0.65 + 0.5, r * 0.65 + 0.5, amber[1]);
      }
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5;
        ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.65, r * 0.65, hide(0.66), 0.02);
        line(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2, amber[3]);
      }
      ell(x, y, r * 0.34, r * 0.34, gold);
    };
    flower(31, 39, 4);
    flower(29, 52, 2.5);
    const vine = [[25, 33, 22, 39], [22, 39, 24, 46], [36, 43, 36, 50], [36, 50, 32, 46], [37, 34, 40, 31]];
    for (const [a, b, c, d] of vine) { line(a, b, c, d, amber[2], 2); line(a + 0.6, b + 0.3, c + 0.6, d + 0.3, amber[11]); }
    for (const [x, y] of [[22, 44], [36, 34], [26, 46]]) { ell(x, y, 2.1, 1.2, amber[2]); ell(x - 0.2, y - 0.3, 1.5, 0.7, hide(0.72)); }
    // 口の帯
    part(() => {
      poly([[16, 23], [45, 20], [45, 25], [17, 28]], (v, x, y, lx, ly) => hide(ly < 24 - (lx - 16) / 10 ? 0.78 : 0.48)(v, x, y));
      for (let x = 19; x < 43; x += 2.4) line(x, 26.4 - (x - 16) / 10, x + 1.2, 26.3 - (x - 16) / 10, cream[9]);
    });
  });

  function scene(f) {
    const t = f % N;
    const open = t < 10 ? 0 : t < 16 ? (t - 10) / 6 : t < 38 ? 1 : t < 44 ? 1 - (t - 38) / 6 : 0;
    stamp(back);
    stamp(holster);
    // 留め革とスナップ
    const sx = 43 + open * 13, sy = 27 + open * 14;
    part(() => {
      cap(34, 9 + open * 4, 41 + open * 9, 13 + open * 8, 2.6, 2.6, hide(0.36));
      cap(41 + open * 9, 13 + open * 8, sx, sy, 2.6, 2.9, hide(0.4));
      line(35, 8.2 + open * 4, 41 + open * 9, 11.6 + open * 8, amber[11]);
      line(42.2 + open * 9, 13 + open * 8, sx + 0.8, sy - 2.6, amber[10]);
    });
    part(() => { ell(sx, sy, 3, 3, gold); ell(sx, sy, 1.5, 1.5, gold, -0.2); dot(sx - 1.4, sy - 1.8, WHITE, 3, 2); });
    if (open > 0.5) part(() => { ell(42, 29, 2.1, 2.1, steel); ell(42, 29, 1, 1, steel, -0.35); });
    if (t >= 16 && t < 34) {
      const u = (t - 16) / 18;
      spark(17 + u * 17, 6 + u * 9, t % 6 < 3 ? 3.4 : 2.2, hex("5cc0f0"));
    }
    if (t >= 14 && t < 18) spark(sx + 6, sy - 5, 2.2, hex("ffcb3d"));
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leather_holster_hi;
},
function(){
const uvula_hi = (() => {
  // のどの奥ののどちんこ　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const flesh = ramp("24040e 4e0a1c 7a1228 a82238 d0404e ec6a70 ff9a98 ffc8c4");
  const tongueR = ramp("5a1424 8a2436 b43a4a d85a64 f0828a ffaab0 ffd0d0");
  const mouth = layer(() => {
    // くちびる
    part(() => {
      ell(34, 35, 29, 26, (v, x, y, lx, ly) => {
        const crease = Math.sin((lx - 34) * 1.5 / (1 + Math.abs(ly - 35) * 0.04));
        return pick(crimson, 0.3 + v * 0.55 + (crease > 0.86 ? -0.1 : 0), x, y);
      });
      ell(21, 13.6, 6.4, 1.9, crimson[11]); ell(21.6, 13.4, 3.4, 0.9, crimson[13]);
      ell(14.6, 19, 1.8, 2.4, crimson[11]);
      for (let a = 0.5; a < 1.4; a += 0.03) dot(34 + Math.cos(a) * 26.6, 35 + Math.sin(a) * 23.6, crimson[10], 2);
    });
    part(() => { ell(34, 35, 24, 21, flesh, -0.34); });
    // 口の奥
    area(17, 18, 51, 48, (lx, ly, x, y) => {
      const d = Math.hypot((lx - 34) / 17, (ly - 33) / 15);
      if (d > 1) return 0;
      const ridge = Math.sin(Math.hypot(lx - 34, ly - 31) * 1.5);
      return pick(flesh, d * d * 0.3 + (d > 0.55 && ridge > 0.7 ? 0.08 : 0), x, y);
    });
    ell(34, 31, 10, 10, (v, x, y, lx, ly) => pick(dark, Math.hypot(lx - 34, ly - 31) / 26, x, y));
    // のどのアーチ
    for (const s of [-1, 1]) {
      part(() => {
        cap(34 + s * 2, 20.6, 34 + s * 11, 24, 2.4, 2.6, flesh, 0.02);
        cap(34 + s * 11, 24, 34 + s * 15, 41, 2.6, 3, flesh, -0.04);
        line(34 + s * 3, 19.6, 34 + s * 11, 22.2, flesh[10]);
      }, 0.6);
    }
  });
  const tongue = layer(() => {
    part(() => {
      ell(34, 51, 18, 9, (v, x, y) => pick(tongueR, 0.2 + v * 0.6 + (vn(x * 0.7, y * 0.7) - 0.5) * 0.16 + (h2(x, y) > 0.93 ? 0.16 : 0), x, y));
      for (let y = 44.6; y < 55; y += 0.4) { dot(33.8, y, tongueR[3], 2, 1); dot(34.6, y, tongueR[10], 1); }
      for (const [a, b] of [[24, 48], [29, 46], [39, 46], [44, 49], [27, 52], [41, 53], [22, 51], [46, 52]]) { dot(a, b, tongueR[12], 3, 2); dot(a, b + 0.8, tongueR[4], 3, 1); }
    });
  });
  const teeth = (up) => layer(() => {
    const list = up ? [[14, 21, 6], [20, 17, 7], [27, 14, 8], [34, 14, 8], [41, 17, 7], [47, 21, 6]] : [[18, 49, 5], [24, 52, 5], [30, 54, 5], [36, 52, 5], [42, 49, 5]];
    const w = up ? 6 : 5;
    for (const [x, y, h] of list) {
      part(() => {
        poly(up ? [[x, y], [x + w, y], [x + w, y + h - 2], [x + w - 1.4, y + h], [x + 1.4, y + h], [x, y + h - 2]]
          : [[x, y + 2], [x + 1.4, y], [x + w - 1.4, y], [x + w, y + 2], [x + w, y + h], [x, y + h]], cream, (lx, ly) => {
          const u = (lx - x) / w, q = (ly - y) / h;
          return (u < 0.28 ? 0.98 : u > 0.78 ? 0.52 : 0.8) - (up ? (q < 0.2 ? 0.24 : 0) : (q > 0.7 ? 0.2 : 0));
        });
        line(x + 1.4, y + 1.6, x + 1.4, y + h - 2.4, WHITE);
      });
    }
  });
  const upper = teeth(true), lower = teeth(false);

  function scene(f) {
    const ph = f * TAU / N;
    const t = f % N;
    const voice = t >= 16 && t < 40;
    const sw = voice ? Math.sin(t * Math.PI / 2) * 2.2 : Math.sin(ph * 2) * 1.4;
    stamp(mouth);
    const wob = voice && f % 4 < 2 ? 1 : 0, wpx = wob ? R(Z) : 0;
    stamp(tongue, 0, wpx);
    // のどちんこ
    const tipx = 34 + sw, tipy = 35 + wob;
    part(() => {
      cap(34, 18.6, 34 + sw * 0.4, 28, 3.4, 1.9, tongueR, 0.02);
      cap(34 + sw * 0.4, 28, tipx, tipy, 1.9, 2.1, tongueR);
      ell(tipx, tipy, 4, 4.8, tongueR, 0.06);
      ell(tipx - 1.7, tipy - 1.8, 0.9, 1.4, tongueR[13]);
      line(33, 21, 33 + sw * 0.3, 26, tongueR[12], 2);
    });
    stamp(upper);
    stamp(lower, 0, wpx);
    // 声の波
    if (voice) {
      for (let k = 0; k < 2; k++) {
        const u = ((t - 16 + k * 6) % 12) / 12;
        const r = 7 + u * 11;
        for (const s of [-1, 1]) {
          for (let a = -0.6; a <= 0.6; a += 0.4 / (r * Z)) {
            dot(34 + s * Math.cos(a) * r, 34 + Math.sin(a) * r, WHITE, 2);
            if (Math.abs(a) < 0.5) dot(34 + s * Math.cos(a) * (r + 1), 34 + Math.sin(a) * (r + 1), azure[11], 1, 2);
          }
        }
      }
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const x = tipx + s * (5.6 + (k === 1 ? 1 : 0)), y = tipy - 2.4 + k * 2.2;
        line(x, y, x + s * 1.2, y + (k - 1) * 0.5, tongueR[12], 2);
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return uvula_hi;
},
function(){
const water_balloon_fight_hi = (() => {
  // 水風船合戦　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const rubber = {
    red: ramp("3a0614 7a1024 b01a2c d8303a f4544c ff8a74 ffc8b8 ffffff"),
    blue: ramp("101a45 1b2a6b 2453a8 2f7ad0 4aa8ea 7ad0f6 bdeeff ffffff"),
    yellow: ramp("5a3408 8a5412 cf8d1e f0b42c ffd84e fff09a fffbe0 ffffff")
  };
  const water = ramp("2453a8 2f86d6 5cc0f0 94dcf8 bdeeff ffffff");
  // 水の入ったゴム風船（水面の影と照り返しつき）
  const balloon = (x, y, rx, ry, r) => {
    part(() => {
      ell(x, y, rx, ry, (v, px, py, lx, ly) => {
        const nx = (lx - x) / rx, ny = (ly - y) / ry;
        const fill = ny > -0.12 + Math.sin(nx * 4) * 0.07;
        const rim = nx * 0.7 + ny * 0.7 > 0.66 && nx * nx + ny * ny < 0.86;
        return pick(r, 0.12 + v * 0.6 + (fill ? -0.05 : 0.07) + (rim ? 0.16 : 0), px, py);
      });
      ell(x - rx * 0.42, y - ry * 0.46, rx * 0.22, ry * 0.17, WHITE);
      ell(x - rx * 0.6, y - ry * 0.1, rx * 0.08, ry * 0.1, WHITE);
    });
  };
  const knot = (x, y, dx, dy, r) => {
    part(() => {
      poly([[x, y], [x + dx * 3.6 - dy * 2.8, y + dy * 3.6 + dx * 2.8], [x + dx * 2.8, y + dy * 2.8], [x + dx * 3.6 + dy * 2.8, y + dy * 3.6 - dx * 2.8]], r, () => 0.45);
      ell(x + dx * 0.6, y + dy * 0.6, 1.1, 1.1, r, -0.05);
    });
  };
  const ground = layer(() => {
    part(() => {
      ell(34, 58, 28, 5, (v, x, y, lx, ly) => {
        const d = Math.hypot((lx - 34) / 28, (ly - 58) / 5);
        const rip = Math.sin(d * 22 + lx * 0.15);
        return pick(water, 0.28 + (d > 0.86 ? 0.28 : 0) + (rip > 0.86 ? 0.2 : 0) - (ly - 58) * 0.02, x, y);
      });
      line(18, 56, 29, 55.2, water[12], 2);
      line(42, 60.4, 49, 59.8, water[11]);
    });
    balloon(21, 54, 6.5, 6, rubber.red); knot(21, 48.4, 0, -1, rubber.red);
    balloon(48, 54, 6, 6.5, rubber.blue); knot(48, 47.9, 0, -1, rubber.blue);
    balloon(34, 56, 6, 5.5, rubber.yellow); knot(34, 50.8, 0, -1, rubber.yellow);
  });
  const splash = (x, y, u, r) => {
    const rr = 6 + u * 8;
    if (u < 0.75) {
      part(() => {
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + 0.2, len = rr * (k % 2 ? 0.75 : 1);
          const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
          cap(x, y, ex, ey, 3, 0.8, r, 0.04);
          ell(ex, ey, 2.4 - u * 1.5, 2.4 - u * 1.5, r, 0.08);
        }
        ell(x, y, rr * 0.55, rr * 0.55, r, 0.1);
        for (let k = 0; k < 9; k++) {
          const a = k * TAU / 9;
          ell(x + Math.cos(a) * rr * 0.3, y + Math.sin(a) * rr * 0.3, rr * 0.16 * (1 - u * 0.5), rr * 0.16 * (1 - u * 0.5), water, 0.2);
        }
        ell(x, y, rr * 0.34 * (1 - u * 0.5), rr * 0.34 * (1 - u * 0.5), water, 0.3);
        ell(x, y, rr * 0.17, rr * 0.17, WHITE);
      });
    }
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10, d = 7 + u * 10;
      const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d + u * u * 5;
      const s = u > 0.7 ? 0.65 : 1.15;
      if (X > 6 && X < 60 && Y > 5 && Y < 60) part(() => { ell(X, Y, s, s * 1.2, r, 0.16); dot(X - 0.6, Y - 0.8, WHITE, 2, 2); });
    }
  };
  const throwOne = (f, offset, dir, r) => {
    const t = (f + offset) % N;
    const x0 = 34 - dir * 19, x1 = 34 + dir * 13;
    if (t < 30) {
      const u = t / 30;
      const x = x0 + (x1 - x0) * u;
      const y = 36 - Math.sin(u * Math.PI) * 22 + u * 6;
      const w = Math.sin(t * 1.3) * 1.3;
      const vx = dir, vy = -Math.cos(u * Math.PI) * 1.6 + 0.2, len = Math.sqrt(vx * vx + vy * vy);
      for (let k = 1; k < 4; k++) {
        const tx = x - dir * (10 + k * 3);
        if (tx > 6 && tx < 62) part(() => { ell(tx, y + k + (k % 2), 1.3 - k * 0.2, 1.3 - k * 0.2, water, 0.1); });
      }
      balloon(x, y, 8.5 + w, 8.5 - w, r);
      knot(x - vx / len * 7.5, y - vy / len * 7.5, -vx / len, -vy / len, r);
    } else {
      splash(x1, 42, (t - 30) / 18, r);
    }
  };

  function scene(f) {
    stamp(ground);
    throwOne(f, 12, 1, rubber.red);
    throwOne(f, 36, -1, rubber.blue);
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return water_balloon_fight_hi;
}
]);
