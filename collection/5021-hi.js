window.pixelBatch("5021-hi",[
function(){
const mochi_maker_hi = (() => {
  // 自動もちつき機　12fps・48コマ
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sd = new Uint32Array(size * size), sl = new Int32Array(size * size);
  let sn = 0, direct = false;
  const post = [];

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗→明の色列を16段に補間
  function ramp(str) {
    const src = str.split(" ").map(s => hex("#" + s)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length === 1 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * 15 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 15 ? 15 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）。引数は画素座標
  const grain = (x, y) => (vn(x * 0.07 + vn(x * 0.03, y * 0.11) * 3, y * 0.55) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.06;
  const vgrain = (x, y) => (vn(x * 0.55, y * 0.07 + vn(x * 0.11, y * 0.03) * 3) - 0.5) * 0.28;
  const weave = (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.05) + (h2(x, y) - 0.5) * 0.1;
  const stone = (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.22 + (h2(x, y) > 0.9 ? -0.14 : h2(y, x) > 0.93 ? 0.12 : 0);
  const skinT = (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.04;
  const metal = (x, y) => (vn(x * 0.04 + y * 0.01, y * 0.9) - 0.5) * 0.12;
  const speck = (x, y) => (h2(x, y) - 0.5) * 0.14;
  const mat = (r, t, b) => ({ r, t: t || null, b: b || 0 });

  // 設計座標は16bit版と同じ。Z倍して中央へ置く
  function X(x) { return 82 + (x - VX) * Z; }
  function Y(y) { return 82 + (y - VY) * Z; }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (direct) { fb[i] = c; return; }
    if (!sd[i]) sl[sn++] = i;
    sd[i] = c;
  }
  function paint(m, v, x, y) {
    if (typeof m === "number") return put(x, y, m);
    if (m.r === undefined) return put(x, y, tone(m, v, x, y));
    put(x, y, tone(m.r, v + m.b + (m.t ? m.t(x, y) : 0), x, y));
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // 楕円（球の陰影）。fn を渡すと画素ごとに色を決める
  function ell(cx, cy, rx, ry, m) {
    const px = X(cx), py = Y(cy), ax = rx * Z, ay = ry * Z;
    for (let y = Math.floor(py - ay); y <= py + ay; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = Math.floor(px - ax); x <= px + ax; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof m === "function") { const c = m(nx, ny, x, y); if (c) put(x, y, c); }
        else paint(m, typeof m === "number" ? 0 : lum(nx, ny, Math.sqrt(1 - d)), x, y);
      }
    }
  }
  // 多角形。明るさは (x0,y0)暗 → (x1,y1)明 の傾き g で指定
  function poly(p, m, g) {
    const n = p.length, qx = new Array(n), qy = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) { qx[i] = X(p[i][0]); qy[i] = Y(p[i][1]); if (qy[i] < top) top = qy[i]; if (qy[i] > bot) bot = qy[i]; }
    let gx = 0, gy = 0, ox = 0, oy = 0;
    if (g) { ox = X(g[0]); oy = Y(g[1]); const dx = X(g[2]) - ox, dy = Y(g[3]) - oy, l = dx * dx + dy * dy || 1; gx = dx / l; gy = dy / l; }
    const xs = [];
    for (let y = Math.max(0, Math.floor(top)); y <= bot && y < size; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) if ((qy[i] > c) !== (qy[j] > c)) xs.push((qx[j] - qx[i]) * (c - qy[i]) / (qy[j] - qy[i]) + qx[i]);
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x + 0.5 <= xs[k + 1]; x++) {
          if (typeof m === "function") { const col = m((x + 0.5 - 82) / Z + VX, (c - 82) / Z + VY, x, y); if (col) put(x, y, col); }
          else paint(m, g ? (x + 0.5 - ox) * gx + (c - oy) * gy : 0.55, x, y);
        }
      }
    }
  }
  const box = (x, y, w, h, m, g) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, g);
  // 縦向き円柱（左寄りに光）
  function cyl(x, y, w, h, m) {
    const x0 = X(x), x1 = X(x + w);
    for (let py = Math.round(Y(y)); py < Math.round(Y(y + h)); py++) {
      for (let px = Math.round(x0); px < Math.round(x1); px++) {
        const u = (px + 0.5 - x0) / (x1 - x0);
        paint(m, 1 - Math.abs(u - 0.3) * 1.35 + (u > 0.93 ? 0.16 : 0), px, py);
      }
    }
  }
  // 太さが変わる棒（断面は丸い陰影）
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, a = r0 * Z, b = r1 * Z;
    const R = Math.max(a, b), L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const top = Math.floor(Math.min(ay, ay + dy) - R), bot = Math.ceil(Math.max(ay, ay + dy) + R);
    const lf = Math.floor(Math.min(ax, ax + dx) - R), rt = Math.ceil(Math.max(ax, ax + dx) + R);
    for (let y = top; y <= bot; y++) {
      for (let x = lf; x <= rt; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let t = (qx * dx + qy * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = qx - t * dx, ey = qy - t * dy, r = a + (b - a) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (typeof m === "number") put(x, y, m);
        else { const d = Math.sqrt(d2) || 1, s = d / r; paint(m, lum(ex / d * s, ey / d * s, Math.sqrt(Math.max(0, 1 - s * s))), x, y); }
      }
    }
  }
  function bez(p, u) {
    const q = 1 - u;
    return [q * q * p[0] + 2 * q * u * p[2] + u * u * p[4], q * q * p[1] + 2 * q * u * p[3] + u * u * p[5]];
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, m, steps) {
    const p = [x0, y0, mx, my, x1, y1], n = steps || 10;
    let a = [x0, y0];
    for (let i = 1; i <= n; i++) {
      const b = bez(p, i / n);
      seg(a[0], a[1], b[0], b[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n, m);
      a = b;
    }
  }
  // 1画素幅の線
  function line(x0, y0, x1, y1, c) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) put(Math.floor(ax + dx * i / n), Math.floor(ay + dy * i / n), c);
  }
  function qline(x0, y0, mx, my, x1, y1, c) {
    const p = [x0, y0, mx, my, x1, y1];
    let a = [x0, y0];
    for (let i = 1; i <= 10; i++) { const b = bez(p, i / 10); line(a[0], a[1], b[0], b[1], c); a = b; }
  }
  // 画素サイズ指定の点
  function dot(x, y, c, w, h) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), a = w || 1, b = h || a;
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) put(px - (a >> 1) + i, py - (b >> 1) + j, c);
  }

  function ink(c) { return pack(20 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  function rimAt(i) { if (fb[i]) fb[i] = ink(fb[i]); }
  // 一時層を本体へ重ねる（rim: 下の部品との境目に影線）
  function merge(rim) {
    if (rim) {
      for (let k = 0; k < sn; k++) {
        const i = sl[k];
        if (!sd[i - 1]) rimAt(i - 1);
        if (!sd[i + 1]) rimAt(i + 1);
        if (!sd[i - size]) rimAt(i - size);
        if (!sd[i + size]) rimAt(i + size);
      }
    }
    for (let k = 0; k < sn; k++) fb[sl[k]] = sd[sl[k]];
    for (let k = 0; k < sn; k++) sd[sl[k]] = 0;
    sn = 0;
  }
  function part(fn) { direct = false; fn(); merge(true); direct = true; }
  // 静止部品は初期化時に焼き付けておく
  function bake(fn, noRim) {
    direct = false; fn();
    const idx = sl.slice(0, sn), col = new Uint32Array(sn), rim = [];
    for (let k = 0; k < sn; k++) col[k] = sd[idx[k]];
    if (!noRim) for (let k = 0; k < sn; k++) for (const j of [idx[k] - 1, idx[k] + 1, idx[k] - size, idx[k] + size]) if (!sd[j]) rim.push(j);
    for (let k = 0; k < sn; k++) sd[idx[k]] = 0;
    sn = 0; direct = true;
    return { idx, col, rim: Int32Array.from(rim) };
  }
  // dx,dy は画素
  function stamp(s, dx, dy) {
    const o = (dy | 0) * size + (dx | 0);
    for (let k = 0; k < s.rim.length; k++) rimAt(s.rim[k] + o);
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k] + o, x = i % size, y = (i / size) | 0;
      if (x > 1 && x < size - 2 && y > 1 && y < size - 2) fb[i] = s.col[k];
    }
  }
  // 輪郭なしの光・粒
  function fx(x, y, c, w, h) { post.push([Math.round(X(x)), Math.round(Y(y)), c, w || 2, h || w || 2]); }
  function spark(x, y, r, c1, c2) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z);
    const add = (a, b, c) => post.push([a, b, c, 1, 1]);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      add(px - k, py, c); add(px + k, py, c); add(px, py - k, c); add(px, py + k, c);
    }
    add(px - 1, py - 1, c1); add(px + 1, py - 1, c1); add(px - 1, py + 1, c1); add(px + 1, py + 1, c1);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let i = y * size + 1, e = i + size - 2; i < e; i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[4]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const C = s => hex("#" + s);
  const WHITE = C("ffffff");

  const VX = 34, VY = 35, Z = 2.34;
  const enamel = ramp("5c5670 8f88a4 b8b0c4 d4cede e8e3ee f6f1f0 fffefd");
  const mochi = ramp("a89a9c c8bcb8 e4d8cc f4ece0 fffaf0 ffffff");
  const glass = ramp("3f95e8 7cc4ff a8dcff c8ecff e4f6ff ffffff");
  const steel = ramp("23243a 3b3a55 62657f 9298b0 c4cbdc eef3fb");
  const red = ramp("4a0614 a3162a d02432 ec3d3c ff8a70");
  const OUT = C("251728");
  const soft = (x, y) => (vn(x * 0.14, y * 0.14) - 0.5) * 0.12 + (h2(x, y) - 0.5) * 0.04;
  const body = bake(() => {
    box(16, 62, 7, 3, mat(steel, null), [23, 66, 16, 61]); box(45, 62, 7, 3, mat(steel, null), [52, 66, 45, 61]);
    ell(34, 60, 20, 3.6, mat(enamel, speck, -0.22));
    poly([[11, 37], [57, 37], [54, 60], [14, 60]], (x, y, i, j) => {
      const u = (x - 11) / 46;
      return tone(enamel, 1 - Math.abs(u - 0.3) * 1.2 + (u > 0.93 ? 0.16 : 0) + speck(i, j) * 0.3, i, j);
    });
    qline(14, 59.4, 34, 65, 54, 59.4, enamel[2]);
    box(22, 47, 24, 10, mat(steel, metal, 0.36), [42, 58, 24, 45]);
    line(22.4, 47.2, 45.6, 47.2, steel[5]); line(22.4, 57, 46, 57, steel[3]);
    box(24, 49, 11, 6, C("12301f")); box(25, 50, 9, 4, C("1f6b43"));
    ell(40, 52, 3.4, 3.4, mat(steel, metal, 0.1));
  });
  const bowl = bake(() => {
    ell(34, 36, 19, 3.8, mat(steel, metal, 0.1));
    ell(34, 36.4, 16, 2.6, mat(steel, metal, -0.2));
  });
  const rim = bake(() => {
    cyl(10.6, 36.4, 46.8, 2.4, mat(steel, metal, 0.02));
    ell(34, 38.6, 23.4, 2.2, mat(steel, metal, -0.06));
    cyl(10.6, 36.4, 46.8, 2.2, mat(steel, metal, 0.08));
    line(11, 36.6, 57, 36.6, steel[5]);
  });
  const lidTop = bake(() => {
    cyl(27, 8.6, 14, 2.6, mat(steel, metal));
    ell(34, 8.6, 7, 2.6, mat(steel, metal, 0.16));
    dot(31.4, 7.6, WHITE, 4, 2);
  });

  function render(t) {
    const ph = t / N * TAU, spin = ph * 3, stretch = Math.max(0, Math.sin(ph * 2));
    stamp(body, 0, 0);
    for (let k = 0; k < 4; k++) if (k <= Math.floor(t / 12)) { box(26 + k * 2, 51, 1.2, 2.2, C("c4f59a")); }
    part(() => ell(40, 52, 2.6, 2.6, mat(red)));
    dot(39, 51, C("ffc6d4"), 2);
    // 透明なふた
    part(() => {
      ell(34, 37, 22, 29, (nx, ny, x, y) => {
        if (ny > 0) return 0;
        const d = nx * nx + ny * ny;
        if (d > 0.84) return tone(glass, 0.34 - nx * 0.2 - ny * 0.1, x, y);
        return tone(glass, 0.76 - nx * 0.14 - ny * 0.12, x, y);
      });
    });
    stamp(lidTop, 0, 0); stamp(bowl, 0, 0);
    const h = Math.round(stretch * 9), sx = Math.cos(spin) * 4;
    part(() => {
      ell(34, 33, 14 - h * 0.35, 6, mat(mochi, soft, 0.04));
      ell(34 + sx, 29 - h * 0.3, 9 - h * 0.25, 6, mat(mochi, soft, 0.1));
      if (h > 1) {
        curve(34 + sx, 29, 34 + sx * 0.4, 28 - h * 0.6, 34 - sx * 0.8, 27 - h, 4.5 - h * 0.2, 2, mat(mochi, soft, 0.08));
        ell(34 - sx * 0.8, 26 - h, 4, 3.4, mat(mochi, soft, 0.1));
      }
    });
    for (let k = 0; k < 3; k++) {
      const a = spin + k * TAU / 3, x = 34 + Math.cos(a) * 9, y = 31 + Math.sin(a) * 3, d = Math.cos(a) > 0 ? 1 : -1;
      qline(x, y, x + 1.4, y - 0.4, x + 2.6, y + d, mochi[4]);
    }
    qline(29 + sx, 28 - h * 0.3, 30.4 + sx, 25.4 - h * 0.3, 33.6 + sx, 25 - h * 0.3, WHITE);
    stamp(rim, 0, 0);
    curve(17, 29, 19, 16, 29, 13, 0.85, 0.5, WHITE);
    seg(16.4, 31.4, 16.2, 33.4, 0.55, 0.55, WHITE); dot(33, 13.4, WHITE, 3);
    qline(51, 27, 50.4, 20, 45, 16, WHITE);
    qline(53.6, 31, 53.6, 24, 50, 19, glass[2]);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = (t + k * 16) % 48, x0 = [8, 58, 52][k], y0 = 28 - u * 0.3;
      for (let j = 0; j < 20; j++) {
        const x = x0 + Math.sin((j * 0.4 + u) / 2.2) * 2, y = y0 - j * 0.4;
        if (u < 36 || j % 4 < 2) { fx(x, y, enamel[13], 2); fx(x + 0.9, y, enamel[u < 24 ? 6 : 8], 2); }
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    direct = true;
    render(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return mochi_maker_hi;
},
function(){
const soft_serve_machine_hi = (() => {
  // ソフトクリーム製造機　12fps・48コマ
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sd = new Uint32Array(size * size), sl = new Int32Array(size * size);
  let sn = 0, direct = false;
  const post = [];

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗→明の色列を16段に補間
  function ramp(str) {
    const src = str.split(" ").map(s => hex("#" + s)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length === 1 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * 15 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 15 ? 15 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）。引数は画素座標
  const grain = (x, y) => (vn(x * 0.07 + vn(x * 0.03, y * 0.11) * 3, y * 0.55) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.06;
  const vgrain = (x, y) => (vn(x * 0.55, y * 0.07 + vn(x * 0.11, y * 0.03) * 3) - 0.5) * 0.28;
  const weave = (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.05) + (h2(x, y) - 0.5) * 0.1;
  const stone = (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.22 + (h2(x, y) > 0.9 ? -0.14 : h2(y, x) > 0.93 ? 0.12 : 0);
  const skinT = (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.04;
  const metal = (x, y) => (vn(x * 0.04 + y * 0.01, y * 0.9) - 0.5) * 0.12;
  const speck = (x, y) => (h2(x, y) - 0.5) * 0.14;
  const mat = (r, t, b) => ({ r, t: t || null, b: b || 0 });

  // 設計座標は16bit版と同じ。Z倍して中央へ置く
  function X(x) { return 82 + (x - VX) * Z; }
  function Y(y) { return 82 + (y - VY) * Z; }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (direct) { fb[i] = c; return; }
    if (!sd[i]) sl[sn++] = i;
    sd[i] = c;
  }
  function paint(m, v, x, y) {
    if (typeof m === "number") return put(x, y, m);
    if (m.r === undefined) return put(x, y, tone(m, v, x, y));
    put(x, y, tone(m.r, v + m.b + (m.t ? m.t(x, y) : 0), x, y));
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // 楕円（球の陰影）。fn を渡すと画素ごとに色を決める
  function ell(cx, cy, rx, ry, m) {
    const px = X(cx), py = Y(cy), ax = rx * Z, ay = ry * Z;
    for (let y = Math.floor(py - ay); y <= py + ay; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = Math.floor(px - ax); x <= px + ax; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof m === "function") { const c = m(nx, ny, x, y); if (c) put(x, y, c); }
        else paint(m, typeof m === "number" ? 0 : lum(nx, ny, Math.sqrt(1 - d)), x, y);
      }
    }
  }
  // 多角形。明るさは (x0,y0)暗 → (x1,y1)明 の傾き g で指定
  function poly(p, m, g) {
    const n = p.length, qx = new Array(n), qy = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) { qx[i] = X(p[i][0]); qy[i] = Y(p[i][1]); if (qy[i] < top) top = qy[i]; if (qy[i] > bot) bot = qy[i]; }
    let gx = 0, gy = 0, ox = 0, oy = 0;
    if (g) { ox = X(g[0]); oy = Y(g[1]); const dx = X(g[2]) - ox, dy = Y(g[3]) - oy, l = dx * dx + dy * dy || 1; gx = dx / l; gy = dy / l; }
    const xs = [];
    for (let y = Math.max(0, Math.floor(top)); y <= bot && y < size; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) if ((qy[i] > c) !== (qy[j] > c)) xs.push((qx[j] - qx[i]) * (c - qy[i]) / (qy[j] - qy[i]) + qx[i]);
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x + 0.5 <= xs[k + 1]; x++) {
          if (typeof m === "function") { const col = m((x + 0.5 - 82) / Z + VX, (c - 82) / Z + VY, x, y); if (col) put(x, y, col); }
          else paint(m, g ? (x + 0.5 - ox) * gx + (c - oy) * gy : 0.55, x, y);
        }
      }
    }
  }
  const box = (x, y, w, h, m, g) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, g);
  // 縦向き円柱（左寄りに光）
  function cyl(x, y, w, h, m) {
    const x0 = X(x), x1 = X(x + w);
    for (let py = Math.round(Y(y)); py < Math.round(Y(y + h)); py++) {
      for (let px = Math.round(x0); px < Math.round(x1); px++) {
        const u = (px + 0.5 - x0) / (x1 - x0);
        paint(m, 1 - Math.abs(u - 0.3) * 1.35 + (u > 0.93 ? 0.16 : 0), px, py);
      }
    }
  }
  // 太さが変わる棒（断面は丸い陰影）
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, a = r0 * Z, b = r1 * Z;
    const R = Math.max(a, b), L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const top = Math.floor(Math.min(ay, ay + dy) - R), bot = Math.ceil(Math.max(ay, ay + dy) + R);
    const lf = Math.floor(Math.min(ax, ax + dx) - R), rt = Math.ceil(Math.max(ax, ax + dx) + R);
    for (let y = top; y <= bot; y++) {
      for (let x = lf; x <= rt; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let t = (qx * dx + qy * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = qx - t * dx, ey = qy - t * dy, r = a + (b - a) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (typeof m === "number") put(x, y, m);
        else { const d = Math.sqrt(d2) || 1, s = d / r; paint(m, lum(ex / d * s, ey / d * s, Math.sqrt(Math.max(0, 1 - s * s))), x, y); }
      }
    }
  }
  function bez(p, u) {
    const q = 1 - u;
    return [q * q * p[0] + 2 * q * u * p[2] + u * u * p[4], q * q * p[1] + 2 * q * u * p[3] + u * u * p[5]];
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, m, steps) {
    const p = [x0, y0, mx, my, x1, y1], n = steps || 10;
    let a = [x0, y0];
    for (let i = 1; i <= n; i++) {
      const b = bez(p, i / n);
      seg(a[0], a[1], b[0], b[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n, m);
      a = b;
    }
  }
  // 1画素幅の線
  function line(x0, y0, x1, y1, c) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) put(Math.floor(ax + dx * i / n), Math.floor(ay + dy * i / n), c);
  }
  function qline(x0, y0, mx, my, x1, y1, c) {
    const p = [x0, y0, mx, my, x1, y1];
    let a = [x0, y0];
    for (let i = 1; i <= 10; i++) { const b = bez(p, i / 10); line(a[0], a[1], b[0], b[1], c); a = b; }
  }
  // 画素サイズ指定の点
  function dot(x, y, c, w, h) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), a = w || 1, b = h || a;
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) put(px - (a >> 1) + i, py - (b >> 1) + j, c);
  }

  function ink(c) { return pack(20 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  function rimAt(i) { if (fb[i]) fb[i] = ink(fb[i]); }
  // 一時層を本体へ重ねる（rim: 下の部品との境目に影線）
  function merge(rim) {
    if (rim) {
      for (let k = 0; k < sn; k++) {
        const i = sl[k];
        if (!sd[i - 1]) rimAt(i - 1);
        if (!sd[i + 1]) rimAt(i + 1);
        if (!sd[i - size]) rimAt(i - size);
        if (!sd[i + size]) rimAt(i + size);
      }
    }
    for (let k = 0; k < sn; k++) fb[sl[k]] = sd[sl[k]];
    for (let k = 0; k < sn; k++) sd[sl[k]] = 0;
    sn = 0;
  }
  function part(fn) { direct = false; fn(); merge(true); direct = true; }
  // 静止部品は初期化時に焼き付けておく
  function bake(fn, noRim) {
    direct = false; fn();
    const idx = sl.slice(0, sn), col = new Uint32Array(sn), rim = [];
    for (let k = 0; k < sn; k++) col[k] = sd[idx[k]];
    if (!noRim) for (let k = 0; k < sn; k++) for (const j of [idx[k] - 1, idx[k] + 1, idx[k] - size, idx[k] + size]) if (!sd[j]) rim.push(j);
    for (let k = 0; k < sn; k++) sd[idx[k]] = 0;
    sn = 0; direct = true;
    return { idx, col, rim: Int32Array.from(rim) };
  }
  // dx,dy は画素
  function stamp(s, dx, dy) {
    const o = (dy | 0) * size + (dx | 0);
    for (let k = 0; k < s.rim.length; k++) rimAt(s.rim[k] + o);
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k] + o, x = i % size, y = (i / size) | 0;
      if (x > 1 && x < size - 2 && y > 1 && y < size - 2) fb[i] = s.col[k];
    }
  }
  // 輪郭なしの光・粒
  function fx(x, y, c, w, h) { post.push([Math.round(X(x)), Math.round(Y(y)), c, w || 2, h || w || 2]); }
  function spark(x, y, r, c1, c2) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z);
    const add = (a, b, c) => post.push([a, b, c, 1, 1]);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      add(px - k, py, c); add(px + k, py, c); add(px, py - k, c); add(px, py + k, c);
    }
    add(px - 1, py - 1, c1); add(px + 1, py - 1, c1); add(px - 1, py + 1, c1); add(px + 1, py + 1, c1);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let i = y * size + 1, e = i + size - 2; i < e; i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[4]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const C = s => hex("#" + s);
  const WHITE = C("ffffff");

  const VX = 34, VY = 34, Z = 2.3;
  const steel = ramp("23243a 3b3a55 62657f 9298b0 aeb6cc c4cbdc eef3fb ffffff");
  const cream = ramp("9a8490 c8b4b4 e8dcd0 f8f0e4 fffaf0 ffffff");
  const cone = ramp("4a2804 8a5412 b06a20 d08c45 ecbb72 ffdc98");
  const red = ramp("4a0614 a3162a d02432 ec3d3c ff8a70");
  const gold = ramp("8a5412 cf8d1e ffcb3d ffe680 fff9d0");
  const green = ramp("12402f 1f6b43 35a257 6fd36a c4f59a");
  const sky = ramp("1e3a7a 2a63c0 3f95e8 7cc4ff");
  const OUT = C("251728");
  const hairline = (x, y) => (vn(x * 0.9, y * 0.03) - 0.5) * 0.14;
  const machine = bake(() => {
    cyl(27, 5, 34, 56, mat(steel, hairline, 0.02));
    cyl(25, 3, 38, 6, mat(steel, metal, -0.04));
    line(25.4, 3.4, 62.6, 3.4, steel[7]);
    cyl(25, 59, 38, 5, mat(steel, metal, -0.14));
    line(27.4, 9.4, 60.6, 9.4, steel[1]); line(27.4, 58.6, 60.6, 58.6, steel[1]);
    box(31.6, 11.6, 24.8, 17.8, mat(steel, metal, -0.1), [50, 34, 34, 8]);
    box(33, 13, 22, 15, mat(sky, null), [56, 30, 36, 10]);
    poly([[40, 22], [48, 22], [44, 27.4]], mat(cone, grain), [48, 26, 40, 22]);
    ell(44, 21, 5, 2.4, mat(cream, null)); ell(44, 18.6, 3.7, 2.2, mat(cream, null, 0.04)); ell(44, 16.6, 2.1, 1.8, mat(cream, null, 0.1));
    line(34, 18, 38, 14, sky[15]); line(34, 21, 36, 19, sky[13]);
    for (let k = 0; k < 3; k++) {
      ell(36 + k * 8, 34, 2.9, 2.9, mat(steel, null, -0.1));
      ell(36 + k * 8, 34, 2.1, 2.1, mat([red, gold, green][k], null, 0.04));
      dot(35.2 + k * 8, 33.2, WHITE, 2);
    }
    box(33, 42, 22, 12, mat(steel, metal, -0.26), [44, 40, 44, 56]);
    for (let y = 45; y < 53; y += 2.6) { line(35, y, 52, y, steel[1]); line(35, y + 0.6, 52, y + 0.6, steel[9]); }
    seg(58.4, 12, 58.4, 55, 0.5, 0.5, WHITE);
    for (const [x, y] of [[29, 11], [58, 56], [29, 56]]) dot(x, y, steel[2], 3);
    cyl(12, 14, 16, 9, mat(steel, metal));
    cyl(15, 23, 9, 4, mat(steel, metal, -0.1));
    line(12.2, 14.4, 27.6, 14.4, steel[7]); line(15.2, 26.6, 23.8, 26.6, steel[1]);
  });
  const coneS = bake(() => {
    poly([[10, 47], [29, 47], [20.4, 65], [18.8, 65]], mat(cone, grain, 0.04), [31, 58, 10, 46]);
    for (let k = -3; k <= 4; k++) {
      for (let y = 48; y < 64; y += 0.35) {
        for (const d of [1, -1]) {
          const x = 19.5 + k * 4.4 + d * (y - 55) * 0.6, half = (65 - y) * 0.52;
          if (Math.abs(x - 19.5) < half - 0.6) { dot(x, y, cone[2]); dot(x + 0.5, y, cone[13]); }
        }
      }
    }
    cyl(9, 45, 22, 3.2, mat(cone, grain, 0.1));
    line(9.4, 45.2, 30.6, 45.2, cone[15]);
  });

  function render(t) {
    const g = (t + 34) % N, grow = g < 36 ? g / 36 : 1, down = g < 36;
    stamp(machine, 0, 0);
    const ang = down ? Math.min(1, g / 4) : Math.max(0, 1 - (g - 36) / 4);
    const lx = 27 - ang * 8, ly = 4 + ang * 3;
    part(() => seg(27, 17, lx, ly + 2, 1.4, 1.4, mat(steel, null, 0.14)));
    part(() => ell(lx, ly + 1, 3.5, 3.5, mat(red)));
    dot(lx - 1.2, ly - 0.2, WHITE, 2);
    stamp(coneS, 0, 0);
    const tiers = [[19.5, 43, 11.5, 3.8], [20, 38.5, 9, 3.4], [19, 34.5, 6.4, 3]];
    tiers.forEach(([x, y, rx, ry], k) => {
      const a = Math.min(1, Math.max(0, grow * 3 - k));
      if (a <= 0.1) return;
      const w = rx * (0.4 + 0.6 * a);
      part(() => ell(x, y, w, ry, mat(cream, speck, 0.06)));
      qline(x - w * 0.8, y - ry * 0.1, x, y + ry * 0.75, x + w * 0.82, y - ry * 0.4, cream[6]);
      qline(x - w * 0.66, y - ry * 0.34, x - w * 0.2, y + ry * 0.2, x + w * 0.3, y + ry * 0.1, cream[15]);
    });
    if (grow >= 1) {
      part(() => curve(19, 33, 17, 28, 23, 28, 2.6, 0.5, mat(cream, null, 0.08), 14));
      qline(19.6, 32.6, 18.4, 29.4, 22, 28.2, cream[7]);
      const s = t % 12 < 6 ? 2 : 1;
      spark(27, 29, s + 1, gold[2], gold[4]); spark(8, 37, s, gold[4], WHITE);
    }
    if (down) {
      const tip = grow < 0.33 ? 43 : grow < 0.66 ? 38 : grow < 1 ? 33 : 29;
      part(() => seg(19.5, 28, 19.5 + Math.sin(t) * 0.6, tip, 2, 2, mat(cream, null, 0.04)));
      for (let y = 29; y < tip - 1; y += 2.4) qline(18.2, y + (t % 3) * 0.4, 19.6, y + 1, 21, y - 0.2 + (t % 3) * 0.4, cream[5]);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    direct = true;
    render(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return soft_serve_machine_hi;
},
function(){
const hand_dryer_hi = (() => {
  // ハンドドライヤー　12fps・48コマ
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sd = new Uint32Array(size * size), sl = new Int32Array(size * size);
  let sn = 0, direct = false;
  const post = [];

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗→明の色列を16段に補間
  function ramp(str) {
    const src = str.split(" ").map(s => hex("#" + s)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length === 1 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * 15 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 15 ? 15 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）。引数は画素座標
  const grain = (x, y) => (vn(x * 0.07 + vn(x * 0.03, y * 0.11) * 3, y * 0.55) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.06;
  const vgrain = (x, y) => (vn(x * 0.55, y * 0.07 + vn(x * 0.11, y * 0.03) * 3) - 0.5) * 0.28;
  const weave = (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.05) + (h2(x, y) - 0.5) * 0.1;
  const stone = (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.22 + (h2(x, y) > 0.9 ? -0.14 : h2(y, x) > 0.93 ? 0.12 : 0);
  const skinT = (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.04;
  const metal = (x, y) => (vn(x * 0.04 + y * 0.01, y * 0.9) - 0.5) * 0.12;
  const speck = (x, y) => (h2(x, y) - 0.5) * 0.14;
  const mat = (r, t, b) => ({ r, t: t || null, b: b || 0 });

  // 設計座標は16bit版と同じ。Z倍して中央へ置く
  function X(x) { return 82 + (x - VX) * Z; }
  function Y(y) { return 82 + (y - VY) * Z; }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (direct) { fb[i] = c; return; }
    if (!sd[i]) sl[sn++] = i;
    sd[i] = c;
  }
  function paint(m, v, x, y) {
    if (typeof m === "number") return put(x, y, m);
    if (m.r === undefined) return put(x, y, tone(m, v, x, y));
    put(x, y, tone(m.r, v + m.b + (m.t ? m.t(x, y) : 0), x, y));
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // 楕円（球の陰影）。fn を渡すと画素ごとに色を決める
  function ell(cx, cy, rx, ry, m) {
    const px = X(cx), py = Y(cy), ax = rx * Z, ay = ry * Z;
    for (let y = Math.floor(py - ay); y <= py + ay; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = Math.floor(px - ax); x <= px + ax; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof m === "function") { const c = m(nx, ny, x, y); if (c) put(x, y, c); }
        else paint(m, typeof m === "number" ? 0 : lum(nx, ny, Math.sqrt(1 - d)), x, y);
      }
    }
  }
  // 多角形。明るさは (x0,y0)暗 → (x1,y1)明 の傾き g で指定
  function poly(p, m, g) {
    const n = p.length, qx = new Array(n), qy = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) { qx[i] = X(p[i][0]); qy[i] = Y(p[i][1]); if (qy[i] < top) top = qy[i]; if (qy[i] > bot) bot = qy[i]; }
    let gx = 0, gy = 0, ox = 0, oy = 0;
    if (g) { ox = X(g[0]); oy = Y(g[1]); const dx = X(g[2]) - ox, dy = Y(g[3]) - oy, l = dx * dx + dy * dy || 1; gx = dx / l; gy = dy / l; }
    const xs = [];
    for (let y = Math.max(0, Math.floor(top)); y <= bot && y < size; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) if ((qy[i] > c) !== (qy[j] > c)) xs.push((qx[j] - qx[i]) * (c - qy[i]) / (qy[j] - qy[i]) + qx[i]);
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x + 0.5 <= xs[k + 1]; x++) {
          if (typeof m === "function") { const col = m((x + 0.5 - 82) / Z + VX, (c - 82) / Z + VY, x, y); if (col) put(x, y, col); }
          else paint(m, g ? (x + 0.5 - ox) * gx + (c - oy) * gy : 0.55, x, y);
        }
      }
    }
  }
  const box = (x, y, w, h, m, g) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, g);
  // 縦向き円柱（左寄りに光）
  function cyl(x, y, w, h, m) {
    const x0 = X(x), x1 = X(x + w);
    for (let py = Math.round(Y(y)); py < Math.round(Y(y + h)); py++) {
      for (let px = Math.round(x0); px < Math.round(x1); px++) {
        const u = (px + 0.5 - x0) / (x1 - x0);
        paint(m, 1 - Math.abs(u - 0.3) * 1.35 + (u > 0.93 ? 0.16 : 0), px, py);
      }
    }
  }
  // 太さが変わる棒（断面は丸い陰影）
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, a = r0 * Z, b = r1 * Z;
    const R = Math.max(a, b), L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const top = Math.floor(Math.min(ay, ay + dy) - R), bot = Math.ceil(Math.max(ay, ay + dy) + R);
    const lf = Math.floor(Math.min(ax, ax + dx) - R), rt = Math.ceil(Math.max(ax, ax + dx) + R);
    for (let y = top; y <= bot; y++) {
      for (let x = lf; x <= rt; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let t = (qx * dx + qy * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = qx - t * dx, ey = qy - t * dy, r = a + (b - a) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (typeof m === "number") put(x, y, m);
        else { const d = Math.sqrt(d2) || 1, s = d / r; paint(m, lum(ex / d * s, ey / d * s, Math.sqrt(Math.max(0, 1 - s * s))), x, y); }
      }
    }
  }
  function bez(p, u) {
    const q = 1 - u;
    return [q * q * p[0] + 2 * q * u * p[2] + u * u * p[4], q * q * p[1] + 2 * q * u * p[3] + u * u * p[5]];
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, m, steps) {
    const p = [x0, y0, mx, my, x1, y1], n = steps || 10;
    let a = [x0, y0];
    for (let i = 1; i <= n; i++) {
      const b = bez(p, i / n);
      seg(a[0], a[1], b[0], b[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n, m);
      a = b;
    }
  }
  // 1画素幅の線
  function line(x0, y0, x1, y1, c) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) put(Math.floor(ax + dx * i / n), Math.floor(ay + dy * i / n), c);
  }
  function qline(x0, y0, mx, my, x1, y1, c) {
    const p = [x0, y0, mx, my, x1, y1];
    let a = [x0, y0];
    for (let i = 1; i <= 10; i++) { const b = bez(p, i / 10); line(a[0], a[1], b[0], b[1], c); a = b; }
  }
  // 画素サイズ指定の点
  function dot(x, y, c, w, h) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), a = w || 1, b = h || a;
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) put(px - (a >> 1) + i, py - (b >> 1) + j, c);
  }

  function ink(c) { return pack(20 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  function rimAt(i) { if (fb[i]) fb[i] = ink(fb[i]); }
  // 一時層を本体へ重ねる（rim: 下の部品との境目に影線）
  function merge(rim) {
    if (rim) {
      for (let k = 0; k < sn; k++) {
        const i = sl[k];
        if (!sd[i - 1]) rimAt(i - 1);
        if (!sd[i + 1]) rimAt(i + 1);
        if (!sd[i - size]) rimAt(i - size);
        if (!sd[i + size]) rimAt(i + size);
      }
    }
    for (let k = 0; k < sn; k++) fb[sl[k]] = sd[sl[k]];
    for (let k = 0; k < sn; k++) sd[sl[k]] = 0;
    sn = 0;
  }
  function part(fn) { direct = false; fn(); merge(true); direct = true; }
  // 静止部品は初期化時に焼き付けておく
  function bake(fn, noRim) {
    direct = false; fn();
    const idx = sl.slice(0, sn), col = new Uint32Array(sn), rim = [];
    for (let k = 0; k < sn; k++) col[k] = sd[idx[k]];
    if (!noRim) for (let k = 0; k < sn; k++) for (const j of [idx[k] - 1, idx[k] + 1, idx[k] - size, idx[k] + size]) if (!sd[j]) rim.push(j);
    for (let k = 0; k < sn; k++) sd[idx[k]] = 0;
    sn = 0; direct = true;
    return { idx, col, rim: Int32Array.from(rim) };
  }
  // dx,dy は画素
  function stamp(s, dx, dy) {
    const o = (dy | 0) * size + (dx | 0);
    for (let k = 0; k < s.rim.length; k++) rimAt(s.rim[k] + o);
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k] + o, x = i % size, y = (i / size) | 0;
      if (x > 1 && x < size - 2 && y > 1 && y < size - 2) fb[i] = s.col[k];
    }
  }
  // 輪郭なしの光・粒
  function fx(x, y, c, w, h) { post.push([Math.round(X(x)), Math.round(Y(y)), c, w || 2, h || w || 2]); }
  function spark(x, y, r, c1, c2) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z);
    const add = (a, b, c) => post.push([a, b, c, 1, 1]);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      add(px - k, py, c); add(px + k, py, c); add(px, py - k, c); add(px, py + k, c);
    }
    add(px - 1, py - 1, c1); add(px + 1, py - 1, c1); add(px - 1, py + 1, c1); add(px + 1, py + 1, c1);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let i = y * size + 1, e = i + size - 2; i < e; i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[4]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const C = s => hex("#" + s);
  const WHITE = C("ffffff");

  const VX = 33.5, VY = 34, Z = 2.24;
  const white = ramp("5c5670 8f88a4 b8b0c4 d4cede e8e3ee f6f1f0 fffefd");
  const dark = ramp("141020 2e2440 4a3a62 6c5a8a");
  const skin = ramp("7a3a34 9c5a4a c07860 d08a6c eeb08a ffd0a8 ffe6cc");
  const blue = ramp("0e1a4a 1e3a7a 2a63c0 3f95e8 7cc4ff");
  const air = [C("c8ecff"), C("7cc4ff"), C("3f95e8"), C("2a63c0")];
  const green = ramp("12402f 1f6b43 35a257 6fd36a c4f59a");
  const OUT = C("251728");
  const unit = bake(() => {
    poly([[14, 3], [53, 3], [57, 7], [57, 22], [52, 26], [15, 26], [10, 22], [10, 7]], mat(white, speck, 0.04), [60, 36, 12, -2]);
    box(12, 22, 44, 3, mat(white, metal, -0.3), [56, 28, 12, 20]);
    box(21, 25, 26, 3.2, mat(dark, null), [30, 30, 30, 24]);
    for (let x = 23; x < 46; x += 2.6) line(x, 26.4, x + 1.2, 26.4, OUT);
    qline(13.6, 20, 13.6, 7, 18, 5.6, WHITE); line(19, 5, 38, 5, WHITE);
    line(12, 21.6, 55, 21.6, white[2]);
    box(24.4, 9.4, 18.2, 8.2, mat(white, null, -0.26), [40, 20, 28, 8]);
    box(25, 10, 17, 7, mat(white, metal, -0.02), [42, 6, 26, 18]);
    line(28, 13, 39, 13, white[2]); line(30, 15, 37, 15, white[2]);
    ell(50, 16, 3.4, 3.4, mat(white, null, -0.3));
  });

  function render(t) {
    const flip = Math.floor(t / 12) % 2, sway = Math.round(Math.sin(t / N * TAU * 4) * 2);
    stamp(unit, 0, 0);
    const on = t % 24 >= 8;
    ell(50, 16, 2.6, 2.6, mat(green, null, on ? 0.2 : -0.42));
    if (on) {
      for (const [x, y] of [[45.6, 16], [54.4, 16], [50, 11.6], [50, 20.4]]) fx(x, y, green[4], 2);
      dot(49, 15, WHITE, 3, 2);
    } else dot(49, 15, green[8], 2);
    // 風
    for (let k = 0; k < 6; k++) {
      const x = 20 + k * 5.6;
      for (let y = 30; y < 45; y += 0.45) {
        const u = (((y - t * 2 + k * 5) % 10) + 10) % 10;
        const xx = x + (k - 2.5) * (y - 30) * 0.14 + Math.sin((y + t) / 3) * 0.7;
        if (u < 6) { fx(xx, y, air[u < 2 ? 0 : 2], 2, 1); if (u > 1 && u < 5) fx(xx + 0.9, y, air[1], 1); }
      }
    }
    // 手
    const hx = 33 + sway, s = flip ? -1 : 1;
    part(() => {
      seg(hx + s * 13, 60, hx + s * 23, 62, 5.6, 5.6, mat(blue, weave, 0.04));
      line(hx + s * 15, 54.6, hx + s * 12.4, 64.6, white[12]); line(hx + s * 16.4, 55.2, hx + s * 14, 65, blue[4]);
    });
    part(() => {
      seg(hx + s * 4, 55, hx + s * 15, 60, 7.5, 5, mat(skin, skinT, 0.02));
      ell(hx + s * 3, 54, 10, 8.4, mat(skin, skinT, flip ? -0.02 : 0.06));
    });
    for (let k = 0; k < 4; k++) {
      const y = 48 + k * 4.4, len = [14, 17, 16, 12][k];
      part(() => seg(hx - s * 3, y + 1, hx - s * (len + 3), y - 1, 2.4, 2, mat(skin, skinT, k % 2 ? 0.02 : 0.1)));
      qline(hx - s * len * 0.55, y - 1.6, hx - s * len * 0.62, y, hx - s * len * 0.55, y + 1.8, skin[6]);
      if (flip) ell(hx - s * (len + 1.6), y - 1.6, 1.6, 1, mat(ramp("c25a80 ec90a0 ffc6d4 ffe6ee"), null, 0.14));
      else dot(hx - s * (len - 1), y - 2, skin[13], 4, 2);
    }
    part(() => curve(hx + s * 6, 52, hx + s * 2, 43, hx - s * 6, 43, 3, 2.3, mat(skin, skinT, 0.08), 14));
    if (flip) ell(hx + 5.6, 43, 1.6, 1.1, mat(ramp("c25a80 ec90a0 ffc6d4 ffe6ee"), null, 0.14));
    if (!flip) { qline(hx - 1, 51, hx + 4, 54, hx + 3, 60, skin[5]); qline(hx - 2, 56, hx + 2, 57, hx + 4, 55, skin[5]); }
    else { for (const y of [50, 55, 59]) { ell(hx - 2, y, 1.4, 1, skin[13]); line(hx - 3, y + 1.2, hx - 1, y + 1.2, skin[5]); } }
    for (const [x, y] of [[hx + s * 2, 50.4], [hx - s * 5, 53.6], [hx - s * 11, 48.6]]) { ell(x, y, 0.8, 1, air[1]); dot(x - 0.3, y - 0.4, WHITE, 2); }
    // 飛ぶ水滴
    for (let k = 0; k < 8; k++) {
      const u = (t + k * 3) % 12, d = k % 2 ? 1 : -1;
      const x = 33.5 + d * (12 + (k % 4) * 2 + u * 0.9), y = 46 - (k % 3) * 4 + u * u * 0.09 - u * 0.8;
      fx(x, y, air[1], 1, 2); fx(x - 0.4, y + 0.8, air[0], 2); fx(x + 0.4, y + 0.8, air[2], 2);
      fx(x - 0.4, y + 1.6, air[2], 2); fx(x + 0.4, y + 1.6, air[3], 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    direct = true;
    render(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return hand_dryer_hi;
},
function(){
const butsudan_hi = (() => {
  // 金箔の仏壇　12fps・48コマ
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sd = new Uint32Array(size * size), sl = new Int32Array(size * size);
  let sn = 0, direct = false;
  const post = [];

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗→明の色列を16段に補間
  function ramp(str) {
    const src = str.split(" ").map(s => hex("#" + s)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length === 1 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * 15 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 15 ? 15 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）。引数は画素座標
  const grain = (x, y) => (vn(x * 0.07 + vn(x * 0.03, y * 0.11) * 3, y * 0.55) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.06;
  const vgrain = (x, y) => (vn(x * 0.55, y * 0.07 + vn(x * 0.11, y * 0.03) * 3) - 0.5) * 0.28;
  const weave = (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.05) + (h2(x, y) - 0.5) * 0.1;
  const stone = (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.22 + (h2(x, y) > 0.9 ? -0.14 : h2(y, x) > 0.93 ? 0.12 : 0);
  const skinT = (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.04;
  const metal = (x, y) => (vn(x * 0.04 + y * 0.01, y * 0.9) - 0.5) * 0.12;
  const speck = (x, y) => (h2(x, y) - 0.5) * 0.14;
  const mat = (r, t, b) => ({ r, t: t || null, b: b || 0 });

  // 設計座標は16bit版と同じ。Z倍して中央へ置く
  function X(x) { return 82 + (x - VX) * Z; }
  function Y(y) { return 82 + (y - VY) * Z; }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (direct) { fb[i] = c; return; }
    if (!sd[i]) sl[sn++] = i;
    sd[i] = c;
  }
  function paint(m, v, x, y) {
    if (typeof m === "number") return put(x, y, m);
    if (m.r === undefined) return put(x, y, tone(m, v, x, y));
    put(x, y, tone(m.r, v + m.b + (m.t ? m.t(x, y) : 0), x, y));
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // 楕円（球の陰影）。fn を渡すと画素ごとに色を決める
  function ell(cx, cy, rx, ry, m) {
    const px = X(cx), py = Y(cy), ax = rx * Z, ay = ry * Z;
    for (let y = Math.floor(py - ay); y <= py + ay; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = Math.floor(px - ax); x <= px + ax; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof m === "function") { const c = m(nx, ny, x, y); if (c) put(x, y, c); }
        else paint(m, typeof m === "number" ? 0 : lum(nx, ny, Math.sqrt(1 - d)), x, y);
      }
    }
  }
  // 多角形。明るさは (x0,y0)暗 → (x1,y1)明 の傾き g で指定
  function poly(p, m, g) {
    const n = p.length, qx = new Array(n), qy = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) { qx[i] = X(p[i][0]); qy[i] = Y(p[i][1]); if (qy[i] < top) top = qy[i]; if (qy[i] > bot) bot = qy[i]; }
    let gx = 0, gy = 0, ox = 0, oy = 0;
    if (g) { ox = X(g[0]); oy = Y(g[1]); const dx = X(g[2]) - ox, dy = Y(g[3]) - oy, l = dx * dx + dy * dy || 1; gx = dx / l; gy = dy / l; }
    const xs = [];
    for (let y = Math.max(0, Math.floor(top)); y <= bot && y < size; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) if ((qy[i] > c) !== (qy[j] > c)) xs.push((qx[j] - qx[i]) * (c - qy[i]) / (qy[j] - qy[i]) + qx[i]);
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x + 0.5 <= xs[k + 1]; x++) {
          if (typeof m === "function") { const col = m((x + 0.5 - 82) / Z + VX, (c - 82) / Z + VY, x, y); if (col) put(x, y, col); }
          else paint(m, g ? (x + 0.5 - ox) * gx + (c - oy) * gy : 0.55, x, y);
        }
      }
    }
  }
  const box = (x, y, w, h, m, g) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, g);
  // 縦向き円柱（左寄りに光）
  function cyl(x, y, w, h, m) {
    const x0 = X(x), x1 = X(x + w);
    for (let py = Math.round(Y(y)); py < Math.round(Y(y + h)); py++) {
      for (let px = Math.round(x0); px < Math.round(x1); px++) {
        const u = (px + 0.5 - x0) / (x1 - x0);
        paint(m, 1 - Math.abs(u - 0.3) * 1.35 + (u > 0.93 ? 0.16 : 0), px, py);
      }
    }
  }
  // 太さが変わる棒（断面は丸い陰影）
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, a = r0 * Z, b = r1 * Z;
    const R = Math.max(a, b), L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const top = Math.floor(Math.min(ay, ay + dy) - R), bot = Math.ceil(Math.max(ay, ay + dy) + R);
    const lf = Math.floor(Math.min(ax, ax + dx) - R), rt = Math.ceil(Math.max(ax, ax + dx) + R);
    for (let y = top; y <= bot; y++) {
      for (let x = lf; x <= rt; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let t = (qx * dx + qy * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = qx - t * dx, ey = qy - t * dy, r = a + (b - a) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (typeof m === "number") put(x, y, m);
        else { const d = Math.sqrt(d2) || 1, s = d / r; paint(m, lum(ex / d * s, ey / d * s, Math.sqrt(Math.max(0, 1 - s * s))), x, y); }
      }
    }
  }
  function bez(p, u) {
    const q = 1 - u;
    return [q * q * p[0] + 2 * q * u * p[2] + u * u * p[4], q * q * p[1] + 2 * q * u * p[3] + u * u * p[5]];
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, m, steps) {
    const p = [x0, y0, mx, my, x1, y1], n = steps || 10;
    let a = [x0, y0];
    for (let i = 1; i <= n; i++) {
      const b = bez(p, i / n);
      seg(a[0], a[1], b[0], b[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n, m);
      a = b;
    }
  }
  // 1画素幅の線
  function line(x0, y0, x1, y1, c) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) put(Math.floor(ax + dx * i / n), Math.floor(ay + dy * i / n), c);
  }
  function qline(x0, y0, mx, my, x1, y1, c) {
    const p = [x0, y0, mx, my, x1, y1];
    let a = [x0, y0];
    for (let i = 1; i <= 10; i++) { const b = bez(p, i / 10); line(a[0], a[1], b[0], b[1], c); a = b; }
  }
  // 画素サイズ指定の点
  function dot(x, y, c, w, h) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), a = w || 1, b = h || a;
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) put(px - (a >> 1) + i, py - (b >> 1) + j, c);
  }

  function ink(c) { return pack(20 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  function rimAt(i) { if (fb[i]) fb[i] = ink(fb[i]); }
  // 一時層を本体へ重ねる（rim: 下の部品との境目に影線）
  function merge(rim) {
    if (rim) {
      for (let k = 0; k < sn; k++) {
        const i = sl[k];
        if (!sd[i - 1]) rimAt(i - 1);
        if (!sd[i + 1]) rimAt(i + 1);
        if (!sd[i - size]) rimAt(i - size);
        if (!sd[i + size]) rimAt(i + size);
      }
    }
    for (let k = 0; k < sn; k++) fb[sl[k]] = sd[sl[k]];
    for (let k = 0; k < sn; k++) sd[sl[k]] = 0;
    sn = 0;
  }
  function part(fn) { direct = false; fn(); merge(true); direct = true; }
  // 静止部品は初期化時に焼き付けておく
  function bake(fn, noRim) {
    direct = false; fn();
    const idx = sl.slice(0, sn), col = new Uint32Array(sn), rim = [];
    for (let k = 0; k < sn; k++) col[k] = sd[idx[k]];
    if (!noRim) for (let k = 0; k < sn; k++) for (const j of [idx[k] - 1, idx[k] + 1, idx[k] - size, idx[k] + size]) if (!sd[j]) rim.push(j);
    for (let k = 0; k < sn; k++) sd[idx[k]] = 0;
    sn = 0; direct = true;
    return { idx, col, rim: Int32Array.from(rim) };
  }
  // dx,dy は画素
  function stamp(s, dx, dy) {
    const o = (dy | 0) * size + (dx | 0);
    for (let k = 0; k < s.rim.length; k++) rimAt(s.rim[k] + o);
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k] + o, x = i % size, y = (i / size) | 0;
      if (x > 1 && x < size - 2 && y > 1 && y < size - 2) fb[i] = s.col[k];
    }
  }
  // 輪郭なしの光・粒
  function fx(x, y, c, w, h) { post.push([Math.round(X(x)), Math.round(Y(y)), c, w || 2, h || w || 2]); }
  function spark(x, y, r, c1, c2) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z);
    const add = (a, b, c) => post.push([a, b, c, 1, 1]);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      add(px - k, py, c); add(px + k, py, c); add(px, py - k, c); add(px, py + k, c);
    }
    add(px - 1, py - 1, c1); add(px + 1, py - 1, c1); add(px - 1, py + 1, c1); add(px + 1, py + 1, c1);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let i = y * size + 1, e = i + size - 2; i < e; i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[4]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const C = s => hex("#" + s);
  const WHITE = C("ffffff");

  const VX = 33.5, VY = 33.3, Z = 2.36;
  const lacq = ramp("06040a 100a18 1a1228 2e2440 4a3a62 7a68a0");
  const gold = ramp("3e2206 6a400c 8a5412 b87a18 cf8d1e ffcb3d ffe680 fff9d0");
  const green = ramp("12402f 1f6b43 35a257 6fd36a");
  const vase = ramp("1e3a7a 2a63c0 3f95e8 c8ecff");
  const OUT = C("251728");
  const leaf = (x, y) => (vn(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h2(x, y) > 0.92 ? 0.2 : (h2(y, x) - 0.5) * 0.08);
  const gloss = (x, y) => (((x + y) % 23) < 2 ? 0.2 : 0) + (h2(x, y) - 0.5) * 0.04;
  const shrine = bake(() => {
    poly([[17, 9], [24, 4], [43, 4], [50, 9]], mat(lacq, gloss), [52, 12, 24, 3]);
    box(17, 9, 34, 50, mat(lacq, gloss, 0.06), [52, 40, 18, 12]);
    cyl(15, 8, 38, 4, mat(lacq, gloss));
    line(17, 9, 50, 9, gold[5]); line(24.4, 4.4, 42.6, 4.4, gold[4]);
    for (const x of [16, 33.5, 51]) { ell(x, 10.2, 1.2, 1, mat(gold)); }
    box(19.4, 13.4, 29.2, 37.2, mat(gold, metal, -0.1), [52, 52, 18, 12]);
    box(20, 14, 28, 36, (x, y, i, j) => {
      const fold = ((x - 20) % 7) / 7;
      return tone(gold, 0.98 - Math.hypot((x - 33.5) / 22, (y - 27) / 30) * 0.8 + (fold < 0.08 ? -0.22 : fold < 0.18 ? 0.12 : 0) + leaf(i, j), i, j);
    });
    poly([[20, 14], [48, 14], [48, 19], [44, 18], [39, 21], [34, 18], [29, 21], [24, 18], [20, 19]], mat(gold, leaf, -0.12), [34, 24, 34, 12]);
    line(21, 15, 47, 15, gold[7]);
    for (let x = 23; x < 48; x += 5) { line(x, 17, x, 22.4, gold[4]); ell(x, 23, 0.9, 1.2, gold[13]); }
    ell(33.5, 27, 7.4, 8.4, mat(gold, leaf, 0.2));
    for (let a = 0; a < TAU; a += TAU / 18) line(33.5 + Math.cos(a) * 3.6, 26 + Math.sin(a) * 4.2, 33.5 + Math.cos(a) * 6.8, 27 + Math.sin(a) * 7.8, gold[5]);
    for (let a = 0; a < TAU; a += 0.05) dot(33.5 + Math.cos(a) * 7.4, 27 + Math.sin(a) * 8.4, gold[3]);
    ell(33.5, 24.5, 2.9, 3.1, mat(gold, null, -0.06));
    ell(33.5, 21.8, 1.5, 1.1, mat(gold, speck, -0.2));
    poly([[30, 28], [37, 28], [40, 35], [27, 35]], mat(gold, metal, -0.04), [42, 38, 30, 27]);
    qline(30.4, 30, 33.5, 34, 36.6, 30, gold[2]); line(32.2, 24.6, 33, 24.6, gold[1]); line(34, 24.6, 34.8, 24.6, gold[1]);
    ell(33.5, 36.5, 7.6, 2.1, mat(gold, metal));
    for (let x = 27.4; x < 40; x += 2.2) line(x, 35.6, x + 0.8, 37.4, gold[2]);
    cyl(23, 39, 22, 3, mat(gold, null, -0.34)); cyl(20, 46, 28, 4, mat(gold, null, -0.34));
    line(23, 39, 45, 39, gold[7]); line(20, 46, 48, 46, gold[7]);
    for (const x of [23, 44]) {
      cyl(x, 34, 2, 5, mat(ramp("b8b0c4 ddd6e4 fffefd"), null));
      box(x - 1, 38, 4, 2, mat(gold), [x + 3, 40, x - 1, 38]);
    }
    for (const [x, c, d] of [[25, C("ff96b0"), C("e0608a")], [42, C("fffefd"), C("c4cbdc")]]) {
      cyl(x - 2, 44, 5, 3, mat(vase));
      ell(x - 2, 43, 2.1, 1.4, mat(green, null, 0.1)); ell(x + 3, 43, 2.1, 1.4, mat(green, null, -0.1));
      for (const [fx0, fy0] of [[-2, 41], [0, 40], [2, 42], [-1, 42], [1, 43]]) {
        ell(x + fx0, fy0, 1.1, 1.1, d); ell(x + fx0 - 0.2, fy0 - 0.2, 0.7, 0.7, c); dot(x + fx0, fy0, gold[11]);
      }
    }
    cyl(29, 45, 10, 4, mat(gold, speck));
    ell(34, 45, 5, 1.6, mat(ramp("9298b0 c4cbdc eef3fb"), speck));
    line(33, 39, 33, 44.6, green[5]);
    box(20, 52, 28, 6, mat(lacq, gloss, 0.04), [40, 60, 26, 50]);
    line(21, 52, 47, 52, gold[5]); line(34, 52.6, 34, 57.6, lacq[1]);
    box(29, 54, 3.2, 1.8, mat(gold), [32, 56, 29, 53]); box(36, 54, 3.2, 1.8, mat(gold), [39, 56, 36, 53]);
    // 開いた扉
    for (const s of [-1, 1]) {
      const P = v => 33.5 + s * v;
      poly([[P(17), 11], [P(30), 6], [P(30), 62], [P(17), 57]], mat(lacq, gloss, 0.04), [P(32), 66, P(14), 10]);
      poly([[P(19), 15], [P(28), 12], [P(28), 55], [P(19), 52]], mat(gold, metal, 0.02), [P(30), 56, P(18), 12]);
      poly([[P(20.3), 18], [P(26.7), 16], [P(26.7), 51], [P(20.3), 49]], mat(lacq, gloss, -0.02), [P(28), 54, P(18), 16]);
      for (const y of [23, 44]) { ell(P(23.5), y, 1.8, 2, mat(gold, null, -0.12)); dot(P(23.5), y, gold[2], 2); }
      ell(P(23.5), 33, 2.5, 3.5, mat(gold, speck));
      for (let a = 0; a < 6; a++) line(P(23.5), 33, P(23.5) + Math.cos(a) * 1.8, 33 + Math.sin(a) * 2.6, gold[3]);
      ell(P(18), 34.4, 0.9, 1.6, mat(gold, null, 0.2));
      for (const y of [13, 29, 45, 56]) line(P(17.2), y, P(18.8), y, gold[5]);
      for (const [x, y] of [[29, 8.4], [29, 59.6]]) ell(P(x), y, 0.9, 1.2, gold[11]);
    }
    cyl(14, 59, 40, 4, mat(lacq, gloss));
    line(15, 59.2, 53, 59.2, gold[5]);
    for (const x of [16, 25, 42, 51]) box(x - 1, 60.6, 2, 1.4, mat(gold));
  });

  function render(t) {
    const fl = [0, 1, 1, 0, -1, -1, 0, 0][t % 8];
    stamp(shrine, 0, 0);
    for (const x of [23, 44]) {
      part(() => {
        ell(x + 1 + fl * 0.4, 30.6, 1.7, 3 + fl * 0.4, mat(ramp("d02432 f47a24 ff9c32 ffcb3d"), null, 0.1));
        ell(x + 1 + fl * 0.3, 31.4, 1, 1.8, C("ffe680"));
      });
      dot(x + 1, 32, WHITE, 2); dot(x + 1 + fl * 0.6, 28, C("ffcb3d"));
      fx(x - 2.6, 31, gold[fl > 0 ? 14 : 11], 2); fx(x + 4.2, 31, gold[fl < 0 ? 14 : 11], 2);
    }
    for (let j = 0; j < 58; j++) {
      const v = j * 0.45, x = 33 + Math.sin(v / 3.2 - t / N * TAU * 3) * (0.6 + v * 0.12), y = 38 - v;
      if (v < 17 || (j + t) % 4 < 2) fx(x, y, C(v < 12 ? "f6f1f0" : "c4cbdc"), v < 10 ? 2 : 1);
    }
    spark(t % 24 < 12 ? 40 : 27, t % 24 < 12 ? 20 : 29, t % 6 < 3 ? 2 : 1, gold[14], WHITE);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    direct = true;
    render(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return butsudan_hi;
},
function(){
const wingback_chair_hi = (() => {
  // 耳付きの安楽椅子　12fps・48コマ
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sd = new Uint32Array(size * size), sl = new Int32Array(size * size);
  let sn = 0, direct = false;
  const post = [];

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗→明の色列を16段に補間
  function ramp(str) {
    const src = str.split(" ").map(s => hex("#" + s)), out = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length === 1 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * 15 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 15 ? 15 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）。引数は画素座標
  const grain = (x, y) => (vn(x * 0.07 + vn(x * 0.03, y * 0.11) * 3, y * 0.55) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.06;
  const vgrain = (x, y) => (vn(x * 0.55, y * 0.07 + vn(x * 0.11, y * 0.03) * 3) - 0.5) * 0.28;
  const weave = (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.05) + (h2(x, y) - 0.5) * 0.1;
  const stone = (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.22 + (h2(x, y) > 0.9 ? -0.14 : h2(y, x) > 0.93 ? 0.12 : 0);
  const skinT = (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.04;
  const metal = (x, y) => (vn(x * 0.04 + y * 0.01, y * 0.9) - 0.5) * 0.12;
  const speck = (x, y) => (h2(x, y) - 0.5) * 0.14;
  const mat = (r, t, b) => ({ r, t: t || null, b: b || 0 });

  // 設計座標は16bit版と同じ。Z倍して中央へ置く
  function X(x) { return 82 + (x - VX) * Z; }
  function Y(y) { return 82 + (y - VY) * Z; }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (direct) { fb[i] = c; return; }
    if (!sd[i]) sl[sn++] = i;
    sd[i] = c;
  }
  function paint(m, v, x, y) {
    if (typeof m === "number") return put(x, y, m);
    if (m.r === undefined) return put(x, y, tone(m, v, x, y));
    put(x, y, tone(m.r, v + m.b + (m.t ? m.t(x, y) : 0), x, y));
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // 楕円（球の陰影）。fn を渡すと画素ごとに色を決める
  function ell(cx, cy, rx, ry, m) {
    const px = X(cx), py = Y(cy), ax = rx * Z, ay = ry * Z;
    for (let y = Math.floor(py - ay); y <= py + ay; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = Math.floor(px - ax); x <= px + ax; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof m === "function") { const c = m(nx, ny, x, y); if (c) put(x, y, c); }
        else paint(m, typeof m === "number" ? 0 : lum(nx, ny, Math.sqrt(1 - d)), x, y);
      }
    }
  }
  // 多角形。明るさは (x0,y0)暗 → (x1,y1)明 の傾き g で指定
  function poly(p, m, g) {
    const n = p.length, qx = new Array(n), qy = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) { qx[i] = X(p[i][0]); qy[i] = Y(p[i][1]); if (qy[i] < top) top = qy[i]; if (qy[i] > bot) bot = qy[i]; }
    let gx = 0, gy = 0, ox = 0, oy = 0;
    if (g) { ox = X(g[0]); oy = Y(g[1]); const dx = X(g[2]) - ox, dy = Y(g[3]) - oy, l = dx * dx + dy * dy || 1; gx = dx / l; gy = dy / l; }
    const xs = [];
    for (let y = Math.max(0, Math.floor(top)); y <= bot && y < size; y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) if ((qy[i] > c) !== (qy[j] > c)) xs.push((qx[j] - qx[i]) * (c - qy[i]) / (qy[j] - qy[i]) + qx[i]);
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x + 0.5 <= xs[k + 1]; x++) {
          if (typeof m === "function") { const col = m((x + 0.5 - 82) / Z + VX, (c - 82) / Z + VY, x, y); if (col) put(x, y, col); }
          else paint(m, g ? (x + 0.5 - ox) * gx + (c - oy) * gy : 0.55, x, y);
        }
      }
    }
  }
  const box = (x, y, w, h, m, g) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, g);
  // 縦向き円柱（左寄りに光）
  function cyl(x, y, w, h, m) {
    const x0 = X(x), x1 = X(x + w);
    for (let py = Math.round(Y(y)); py < Math.round(Y(y + h)); py++) {
      for (let px = Math.round(x0); px < Math.round(x1); px++) {
        const u = (px + 0.5 - x0) / (x1 - x0);
        paint(m, 1 - Math.abs(u - 0.3) * 1.35 + (u > 0.93 ? 0.16 : 0), px, py);
      }
    }
  }
  // 太さが変わる棒（断面は丸い陰影）
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, a = r0 * Z, b = r1 * Z;
    const R = Math.max(a, b), L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const top = Math.floor(Math.min(ay, ay + dy) - R), bot = Math.ceil(Math.max(ay, ay + dy) + R);
    const lf = Math.floor(Math.min(ax, ax + dx) - R), rt = Math.ceil(Math.max(ax, ax + dx) + R);
    for (let y = top; y <= bot; y++) {
      for (let x = lf; x <= rt; x++) {
        const qx = x + 0.5 - ax, qy = y + 0.5 - ay;
        let t = (qx * dx + qy * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = qx - t * dx, ey = qy - t * dy, r = a + (b - a) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (typeof m === "number") put(x, y, m);
        else { const d = Math.sqrt(d2) || 1, s = d / r; paint(m, lum(ex / d * s, ey / d * s, Math.sqrt(Math.max(0, 1 - s * s))), x, y); }
      }
    }
  }
  function bez(p, u) {
    const q = 1 - u;
    return [q * q * p[0] + 2 * q * u * p[2] + u * u * p[4], q * q * p[1] + 2 * q * u * p[3] + u * u * p[5]];
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, m, steps) {
    const p = [x0, y0, mx, my, x1, y1], n = steps || 10;
    let a = [x0, y0];
    for (let i = 1; i <= n; i++) {
      const b = bez(p, i / n);
      seg(a[0], a[1], b[0], b[1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n, m);
      a = b;
    }
  }
  // 1画素幅の線
  function line(x0, y0, x1, y1, c) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) put(Math.floor(ax + dx * i / n), Math.floor(ay + dy * i / n), c);
  }
  function qline(x0, y0, mx, my, x1, y1, c) {
    const p = [x0, y0, mx, my, x1, y1];
    let a = [x0, y0];
    for (let i = 1; i <= 10; i++) { const b = bez(p, i / 10); line(a[0], a[1], b[0], b[1], c); a = b; }
  }
  // 画素サイズ指定の点
  function dot(x, y, c, w, h) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), a = w || 1, b = h || a;
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) put(px - (a >> 1) + i, py - (b >> 1) + j, c);
  }

  function ink(c) { return pack(20 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  function rimAt(i) { if (fb[i]) fb[i] = ink(fb[i]); }
  // 一時層を本体へ重ねる（rim: 下の部品との境目に影線）
  function merge(rim) {
    if (rim) {
      for (let k = 0; k < sn; k++) {
        const i = sl[k];
        if (!sd[i - 1]) rimAt(i - 1);
        if (!sd[i + 1]) rimAt(i + 1);
        if (!sd[i - size]) rimAt(i - size);
        if (!sd[i + size]) rimAt(i + size);
      }
    }
    for (let k = 0; k < sn; k++) fb[sl[k]] = sd[sl[k]];
    for (let k = 0; k < sn; k++) sd[sl[k]] = 0;
    sn = 0;
  }
  function part(fn) { direct = false; fn(); merge(true); direct = true; }
  // 静止部品は初期化時に焼き付けておく
  function bake(fn, noRim) {
    direct = false; fn();
    const idx = sl.slice(0, sn), col = new Uint32Array(sn), rim = [];
    for (let k = 0; k < sn; k++) col[k] = sd[idx[k]];
    if (!noRim) for (let k = 0; k < sn; k++) for (const j of [idx[k] - 1, idx[k] + 1, idx[k] - size, idx[k] + size]) if (!sd[j]) rim.push(j);
    for (let k = 0; k < sn; k++) sd[idx[k]] = 0;
    sn = 0; direct = true;
    return { idx, col, rim: Int32Array.from(rim) };
  }
  // dx,dy は画素
  function stamp(s, dx, dy) {
    const o = (dy | 0) * size + (dx | 0);
    for (let k = 0; k < s.rim.length; k++) rimAt(s.rim[k] + o);
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k] + o, x = i % size, y = (i / size) | 0;
      if (x > 1 && x < size - 2 && y > 1 && y < size - 2) fb[i] = s.col[k];
    }
  }
  // 輪郭なしの光・粒
  function fx(x, y, c, w, h) { post.push([Math.round(X(x)), Math.round(Y(y)), c, w || 2, h || w || 2]); }
  function spark(x, y, r, c1, c2) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z);
    const add = (a, b, c) => post.push([a, b, c, 1, 1]);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      add(px - k, py, c); add(px + k, py, c); add(px, py - k, c); add(px, py + k, c);
    }
    add(px - 1, py - 1, c1); add(px + 1, py - 1, c1); add(px - 1, py + 1, c1); add(px + 1, py + 1, c1);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let i = y * size + 1, e = i + size - 2; i < e; i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[4]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const C = s => hex("#" + s);
  const WHITE = C("ffffff");

  const VX = 36, VY = 33, Z = 2.34;
  const velvet = ramp("06201c 0c2c22 12402f 185236 1f6b43 2a8650 35a257 6fd36a");
  const wood = ramp("2e1608 4a2418 7a3f22 a8602c d08c45 ecbb72");
  const gold = ramp("8a5412 cf8d1e ffcb3d ffe680 fff9d0");
  const red = ramp("4a0614 6e0f1e a3162a d02432 ec3d3c");
  const paper = ramp("9298b0 b8b0c4 ddd6e4 f6f1f0 fffefd");
  const OUT = C("251728");
  // 織りと毛並みのある布
  const plush = (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.14 + (h2(x, y) - 0.5) * 0.07;
  const green = (b) => mat(velvet, plush, b || 0);
  const tack = (x, y) => { ell(x, y, 0.75, 0.75, gold[9]); dot(x - 0.3, y - 0.3, gold[15]); };
  const chair = bake(() => {
    for (const [x, s] of [[15, -1], [52, 1]]) {
      curve(x, 52, x + s * 3, 57, x + s * 1, 63, 2.7, 1.3, mat(wood, vgrain, 0.04), 14);
      qline(x - 0.8, 54, x + s * 2 - 0.6, 57.6, x + s * 1 - 0.4, 62, wood[13]);
    }
    seg(21, 53, 21, 59, 1.4, 1, mat(wood, vgrain, -0.2)); seg(46, 53, 46, 59, 1.4, 1, mat(wood, vgrain, -0.2));
  });
  const back = bake(() => {
    poly([[17, 8], [19.4, 5.2], [23, 4], [28, 3.2], [34, 3], [40, 3.2], [45, 4], [48.6, 5.2], [51, 8], [50, 42], [18, 42]], green(0), [56, 48, 18, 0]);
  });
  const wingL = [-1, 1].map(s => bake(() => {
    const P = v => 33.5 + s * v;
    poly([[P(15), 7], [P(19), 6.6], [P(23), 8], [P(25.4), 10.6], [P(26), 14], [P(25), 24], [P(22.6), 27.6], [P(20), 30], [P(19), 40], [P(15), 40], [P(14), 22]], green(s < 0 ? 0.06 : -0.08), [P(14) + 14, 40, P(14) - 4, 4]);
    qline(P(17), 9, P(23.4), 11, P(22), 24, velvet[12]); qline(P(16), 10, P(22), 12, P(21), 24, velvet[3]);
    qline(P(14.8), 8, P(14.4), 24, P(15.6), 39, velvet[2]);
  }));
  const tufts = bake(() => {
    const pts = [[26, 12], [34, 12], [42, 12], [30, 19], [38, 19], [26, 26], [34, 26], [42, 26], [30, 33], [38, 33]];
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[4, 7], [-4, 7]]) if (pts.some(p => p[0] === x + dx && p[1] === y + dy)) {
        qline(x, y, x + dx * 0.4, y + dy * 0.6, x + dx, y + dy, velvet[3]);
        qline(x + 0.6, y, x + 0.6 + dx * 0.4, y + dy * 0.6, x + 0.6 + dx, y + dy, velvet[11]);
      }
    }
    for (const [x, y] of pts) { ell(x, y + 0.2, 1.4, 1.1, velvet[1]); ell(x, y, 0.8, 0.7, velvet[9]); dot(x - 0.3, y - 0.4, velvet[14]); }
  }, true);
  const seat = bake(() => {
    cyl(15, 42, 38, 12, green(-0.08));
    ell(33.5, 41, 17, 4.6, green(0.14));
    qline(17, 41.6, 33.5, 47.4, 50, 41.6, velvet[13]);
    line(17, 47, 50, 47, velvet[11]); line(17, 48, 50, 48, velvet[2]);
    for (let x = 18; x < 51; x += 3) tack(x, 51.4);
  });
  const arms = bake(() => {
    for (const s of [-1, 1]) {
      const P = v => 33.5 + s * v;
      poly([[P(15), 37], [P(26), 35], [P(26), 55], [P(17), 55]], green(s < 0 ? 0 : -0.1), [P(20) + 10, 58, P(20) - 8, 32]);
      ell(P(22), 35.5, 7.5, 4.9, green(s < 0 ? 0.12 : 0.02));
      ell(P(23), 37, 3.7, 3.7, green(-0.02));
      for (let a = 0; a < TAU * 2; a += 0.14) dot(P(23) + Math.cos(a) * a * 0.25, 37 + Math.sin(a) * a * 0.25, velvet[3]);
      tack(P(23), 37);
      for (let y = 43; y < 54; y += 2.6) tack(P(18), y);
      line(P(25.4), 40, P(25.4), 54, velvet[2]);
    }
  });
  const book = bake(() => {
    poly([[43, 30], [55, 27], [66, 30], [66, 33], [55, 35], [43, 33]], mat(red, weave), [62, 36, 46, 28]);
    line(43.4, 32.6, 55, 34.6, red[13]); line(55, 34.6, 65.6, 32.6, red[3]);
    poly([[44, 28], [46, 26], [50, 25], [55, 28], [55, 32], [44, 31]], mat(paper, speck, 0.12), [55, 32, 46, 24]);
    poly([[55, 28], [60, 25], [64, 26], [65, 28], [65, 31], [55, 32]], mat(paper, speck, -0.06), [55, 33, 62, 24]);
    qline(44, 31.6, 50, 30.6, 55, 32.6, paper[4]); qline(55, 32.6, 60, 30.6, 65, 31.6, paper[3]);
    line(55, 28, 55, 32, paper[1]);
    for (let k = 0; k < 3; k++) {
      line(46.4, 27.2 + k * 1.4, 52.6, 28.6 + k * 1.4, paper[4]);
      line(57.4, 28.6 + k * 1.4, 63, 27.2 + k * 1.4, paper[3]);
    }
    seg(56, 34, 58, 37.6, 0.7, 0.7, mat(gold));
  });

  function render(t) {
    stamp(chair, 0, 0); stamp(back, 0, 0); stamp(wingL[0], 0, 0); stamp(wingL[1], 0, 0);
    stamp(tufts, 0, 0); stamp(seat, 0, 0); stamp(arms, 0, 0); stamp(book, 0, 0);
    const u = t % 24;
    if (u >= 6 && u < 18) {
      const a = (u - 6) / 11 * Math.PI, ex = 55 + Math.cos(a) * 10, ey = 27 - Math.sin(a) * 9;
      part(() => poly([[55, 28], [(55 + ex) / 2, ey - 2], [ex, ey], [ex, ey + 3], [(55 + ex) / 2, ey + 2], [55, 32]], mat(paper, speck, 0.04), [55, 36, ex, ey - 2]));
      for (let k = 1; k < 3; k++) qline(55, 28.6 + k, (55 + ex) / 2, ey - 2 + k * 1.3, ex, ey + k, paper[5]);
    }
    if (t % 48 < 8) spark(10, 8, t % 4 < 2 ? 2 : 1, gold[3], WHITE);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    direct = true;
    render(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return wingback_chair_hi;
},
function(){
const spiral_stair_hi = (() => {
  // 鉄の螺旋階段　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const iron = ramp("0c0a14 1c1a28 312e42 4e4b64 7d7a96 b4b2cc e8e8fa");
  const oak = ramp("2c140e 52260f 7c3f1c a8602a cc8840 ecb266 ffdca0");
  const gold = ramp("7a4a08 b87a10 e8ac20 ffd23e ffe87a fff8c0");
  const steps = [];
  for (let i = 0; i < 14; i++) {
    const a = 1.2 - (13 - i) * 0.54, y = 58 - i * 3.1;
    steps.push({ i, a, y, front: Math.sin(a) > 0, x: 36 + Math.cos(a) * 21, z: y + Math.sin(a) * 6 });
  }
  function tread(s, state) {
    const pt = (da, r) => [36 + Math.cos(s.a + da) * r, s.y + Math.sin(s.a + da) * r * 0.3];
    const l = pt(-0.29, 25), m = pt(0, 26), r = pt(0.29, 25), c = [36, s.y];
    const r0 = state === 2 ? gold : oak;
    const base = state === 2 ? 0.76 : state === 1 ? 0.8 : s.front ? 0.64 : 0.46;
    return layer(() => {
      poly([[c[0], c[1] + 2.6], [l[0], l[1] + 2.6], [m[0], m[1] + 2.6], [r[0], r[1] + 2.6], r, m, l, c], M(r0, base - 0.34, 0, TX.wood(s.a, 0.7)));
      const grain = TX.wood(s.a, 1.2);
      poly([c, l, m, r], M(r0, base, 0, (lx, ly) => grain(lx, ly) - (Math.hypot(lx - 36, (ly - s.y) * 3) < 9 ? 0.16 : 0) + (lx - 36) * -0.003));
      line([l, m, r], r0[r0.length - 2]);
      line([c, pt(0.1, 21)], r0[2], true);
      const p = pt(0, 21);
      ell(p[0], p[1], 0.9, 0.6, M(iron, 0.55, 0.8));
    }, 0.8);
  }
  const treads = steps.map((s) => [tread(s, 0), tread(s, 1), tread(s, 2)]);
  const rails = steps.map((s) => layer(() => {
    const m = M(iron, s.front ? 0.56 : 0.36, 0.9);
    if (s.i % 2 === 1) {
      cap(s.x, s.z - 9, s.x, s.z, 0.65, 0.65, m);
      ell(s.x, s.z - 5, 1.1, 1.1, m);
    }
    if (s.i < 13) {
      const n = steps[s.i + 1];
      if (n.front === s.front) cap(s.x, s.z - 9.4, n.x, n.z - 9.4, 1.05, 1.05, M(iron, s.front ? 0.66 : 0.42, 1));
    }
    ell(s.x, s.z - 10.2, 1.3, 1.3, M(iron, 0.7, 1));
  }, 0.5));
  const floor = layer(() => {
    ell(36, 62.5, 14, 3.8, M(iron, 0.3, 0.6, TX.stone));
    ell(36, 61.6, 12, 2.8, M(iron, 0.5, 0.5, TX.brush(0)));
    for (let k = 0; k < 8; k++) ell(36 + Math.cos(k * TAU / 8) * 10, 61.6 + Math.sin(k * TAU / 8) * 2.3, 0.7, 0.6, iron[14]);
  });
  const pole = layer(() => {
    const tex = TX.brush(Math.PI / 2);
    rect(32.6, 10, 39.4, 62, (l, x, y, lx, ly) => {
      const u = (lx - 36) / 3.4;
      return tone(iron, lit(u, 0, Math.sqrt(1 - u * u)) * 0.72 + tex(lx, ly), x, y);
    });
    for (let y = 16; y < 60; y += 11) rect(31.8, y, 40.2, y + 2, M(iron, 0.62, 0, (lx) => (lx - 36) * -0.06));
    ell(36, 9, 4.6, 4.6, M(iron, 0.58, 1.1));
    ell(34.4, 7.4, 1.1, 1.1, iron[iron.length - 1]);
  });
  function render(f) {
    const lit0 = Math.floor(((f + 12) % 48) / 3) - 1;
    const draw = (s) => { stamp(treads[s.i][s.i === lit0 ? 2 : s.i === lit0 - 1 ? 1 : 0]); stamp(rails[s.i]); };
    stamp(floor);
    for (const s of steps) if (!s.front) draw(s);
    stamp(pole);
    for (const s of steps) if (s.front) draw(s);
    if (lit0 >= 0 && lit0 < 14) {
      const s = steps[lit0];
      const x = 36 + Math.cos(s.a) * 17, y = s.y + Math.sin(s.a) * 5 - 3;
      spark(x, y, 2.6, gold[9], WHITE);
      fx(x + 4, y - 4, gold[14]); fx(x - 4, y - 2, gold[10]);
      fx(x + 1, y - 7 - (f % 3), gold[13], 1); fx(x - 6, y + 2 - (f % 3), gold[13], 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return spiral_stair_hi;
},
function(){
const lectern_stand_hi = (() => {
  // 革表紙を開く書見台　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const wd = ramp("1e0c0c 3d1d17 63301c 8c4a25 b56c31 da9a50 f6c880");
  const lth = ramp("2c0810 5b141f 8e2230 b93a3c da6450");
  const pg = ramp("8c6c50 c8a577 e8d0a0 fbeac4 fffaea");
  const brass = ramp("5c3608 a06c14 d8a028 ffd04a fff0a0");
  const red = ramp("4c0818 9c1c38 c82c46 e23c4a ff7a78");
  const stand = layer(() => {
    poly([[22, 60], [50, 60], [56, 65], [16, 65]], M(wd, 0.55, 0, TX.wood(0)));
    rect(16, 65, 56, 66.6, M(wd, 0.3, 0, TX.wood(0)));
    line([[22, 60.2], [50, 60.2]], wd[15]);
  });
  const leg = layer(() => {
    const g = TX.wood(Math.PI / 2, 1.1);
    const col = (x0, y0, w, y1) => rect(x0, y0, x0 + w, y1, (l, x, y, lx, ly) => {
      const u = (lx - x0) / w * 2 - 1;
      return tone(wd, lit(u, 0, Math.sqrt(Math.max(0, 1 - u * u))) * 0.8 + g(lx, ly), x, y);
    });
    col(31, 42, 11, 61);
    ell(36.5, 49.5, 7.6, 3.8, M(wd, 0.6, 0.9, g));
    col(29, 58, 15, 60.6);
    col(29, 43, 15, 45.4);
    line([[30, 53.5], [43, 53.5]], wd[3], true); line([[30, 55], [43, 55]], wd[11], true);
  });
  const top = layer(() => {
    const g = TX.wood(0, 1.2);
    poly([[9, 13], [63, 13], [66, 40], [6, 40]], M(wd, 0.55, 0, (lx, ly) => g(lx, ly) + (36 - lx) * 0.003 - (((ly + Math.floor(lx / 14) * 2) % 7) < 0.5 ? 0.14 : 0)));
    poly([[6, 40], [66, 40], [66, 45], [6, 45]], M(wd, 0.34, 0, (lx, ly) => g(lx, ly) + (ly < 41 ? 0.34 : 0) + (ly > 44 ? -0.12 : 0)));
    line([[10, 13.2], [62, 13.2]], wd[15]);
    for (const x of [10, 61]) { ell(x, 43, 1.1, 1.1, M(brass, 0.6, 1)); }
  });
  const cover = layer(() => {
    const cv = [[11, 15], [33, 18], [36, 20], [39, 18], [61, 15], [65, 40], [39, 41], [36, 43], [33, 41], [7, 40]];
    poly(cv, M(lth, 0.52, 0, TX.leather));
    line([[11.6, 15.8], [33, 18.8]], lth[11]); line([[39, 18.8], [60.4, 15.8]], lth[11]);
    line([[8.6, 39], [33, 40]], brass[5]); line([[39, 40], [63.4, 39]], brass[5]);
    for (const q of [[9, 38.6], [63, 38.6], [13, 16.4], [59, 16.4]]) ell(q[0], q[1], 1.5, 1.5, M(brass, 0.65, 1));
  });
  const pages = layer(() => {
    poly([[13, 16], [22, 14], [31, 16], [36, 20], [36, 39], [30, 36], [21, 35], [10, 37]], (l, x, y, lx) => tone(pg, 0.9 - Math.max(0, lx - 25) * 0.033 + (h2(x, y) - 0.5) * 0.06, x, y));
    poly([[36, 20], [41, 16], [50, 14], [59, 16], [62, 37], [51, 35], [42, 36], [36, 39]], (l, x, y, lx) => tone(pg, 0.84 - Math.max(0, 45 - lx) * 0.034 + (h2(x, y) - 0.5) * 0.06, x, y));
    for (let k = 0; k < 6; k++) {
      const y = k * 2.7;
      line(spline([[16 - k / 3, 20.5 + y], [23, 18.5 + y], [31, 20.5 + y]], false, 6), pg[4], true);
      line(spline([[41, 20.5 + y], [49, 18.5 + y], [56 + k / 3, 20.5 + y]], false, 6), pg[4], true);
    }
    rect(42, 19, 47, 24.5, M(brass, 0.6, 0, (lx, ly) => (lx - 44.5) * -0.05 + (ly - 22) * -0.04));
    ell(44.5, 21.8, 1.4, 1.6, lth[6]);
    line([[36, 20], [36, 39]], pg[2]);
    line([[10, 37.8], [21, 36], [30, 37], [35.6, 40]], pg[5]); line([[36.4, 40], [42, 37], [51, 36], [62, 37.8]], pg[5]);
    line([[10, 38.8], [35.6, 41]], pg[9]); line([[36.4, 41], [62, 38.8]], pg[9]);
  }, 0.5);
  function render(f) {
    stamp(stand); stamp(leg); stamp(top); stamp(cover); stamp(pages);
    const p = (f + 40) % 48;
    if (p < 30) {
      const a = p / 30 * Math.PI, c = Math.cos(a), h = Math.sin(a);
      const ex = 36 + 24 * c, lift = 10 * h;
      const mx = 36 + 14 * c, mt = 16 - lift * 1.05;
      part(() => {
        const up = spline([[36, 20], [mx, mt], [ex, 16 - lift * 0.6]], false, 8);
        const dn = spline([[ex + 2 * c, 37 - lift * 0.6], [mx, 37 - lift], [36, 39]], false, 8);
        const base = c > 0.2 ? 0.93 : c > -0.4 ? 0.7 : 0.84;
        poly(up.concat(dn), (l, x, y, lx) => tone(pg, base - Math.max(0, 1 - Math.abs(lx - 36) / 10) * 0.3 - h * 0.08, x, y));
        line(up, pg[pg.length - 1]);
        if (Math.abs(c) > 0.35) for (let k = 0; k < 5; k++) line([[36 + 5 * c, 22.5 + k * 3 - lift * 0.4], [36 + 19 * c, 20.5 + k * 3 - lift * 0.7]], pg[4], true);
      }, 0.5);
    }
    const sw = Math.sin(f * TAU / 24);
    part(() => {
      cap(36, 38, 36, 45, 1.2, 1.2, M(red, 0.6, 0.6));
      const pts = spline([[36, 45], [36 + sw * 1.2, 50], [37 + sw * 3, 56]], false, 6);
      stroke(pts, 1.3, M(red, 0.62, 0.7, TX.weave));
      poly([[35.4 + sw * 3, 55], [39.6 + sw * 3, 55], [40.8 + sw * 3.6, 60.5], [38 + sw * 3.3, 58.4], [35 + sw * 3.6, 60.5]], M(red, 0.45, 0, (lx) => (37.5 + sw * 3 - lx) * 0.06));
      line([[35.6 + sw * 3, 55.6], [39.4 + sw * 3, 55.6]], brass[9]);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return lectern_stand_hi;
},
function(){
const french_curve_hi = (() => {
  // 雲形定規　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const amb = ramp("8a4508 c46c0c e8920f ffb327 ffd05a fff0b0");
  const blue = ramp("14307c 1f48b8 3d86f0 9fd4ff e8f8ff");
  const yel = ramp("7a4a06 c07e14 e8ac20 ffd23a ffec80");
  const skinw = ramp("8c5c3c c89466 eec79a ffe4c4");
  const pink = ramp("8c2444 d4506c ff7d94 ffc0c8");
  const fit = (p) => p.map((q) => [35 + (q[0] - 36) * 0.88, 34 + (q[1] - 34) * 0.92]);
  const shape = fit(spline([[8, 14], [18, 7], [33, 8], [46, 13], [58, 10], [65, 18], [61, 27], [50, 26], [43, 30], [42, 37], [48, 44], [44, 52], [34, 50], [28, 39], [18, 34], [8, 26]], true, 12));
  const holes = [
    [[16, 18], [25, 13], [34, 17], [32, 24], [26, 23], [20, 27], [15, 24]],
    [[41, 19], [50, 16], [56, 19], [50, 22], [44, 23]],
    [[33, 34], [36, 31], [37, 39], [40, 46], [35, 45]]
  ].map((h) => fit(spline(h, true, 10)));
  const ruler = layer(() => {
    poly(shape, (l, x, y, lx, ly) => {
      const d = (lx + ly) % 27;
      return tone(amb, 0.78 - (lx * 0.4 + ly) / 130 + (d < 3 ? 0.18 : d < 4 ? 0.09 : 0) + (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.1, x, y);
    });
    const ring = shape.concat([shape[0]]);
    line(ring.map((q) => [q[0] * 0.94 + 35 * 0.06, q[1] * 0.94 + 27 * 0.06]), amb[9], true);
    line(ring.map((q) => [q[0], q[1] + 1]), amb[14], true);
    line(ring.map((q) => [q[0], q[1] + 0.45]), amb[3], true);
    for (const h of holes) {
      const r = h.concat([h[0]]);
      line(r.map((q) => [q[0] + 0.9, q[1] + 0.9]), amb[15], true);
      poly(h, 1);
      line(r, amb[1], true);
    }
    for (let i = 0; i < T.length; i++) if (T[i] === 1) T[i] = 0;
    line([[14, 15.4], [18, 12.4]], WHITE); line([[20, 11.2], [24, 11]], WHITE); line([[54, 15], [58, 18]], WHITE);
  }, 0.9);
  const route = fit(spline([[6, 34], [13, 39], [22, 43], [27, 52], [33, 58], [43, 60], [51, 53], [52, 46], [47, 39], [48, 33], [53, 31], [57, 33]], false, 16));
  function render(f) {
    stamp(ruler);
    const t = Math.min(1, ((f + 22) % 48) / 40);
    const n = Math.max(1, Math.round(t * (route.length - 1)));
    const done = route.slice(0, n + 1);
    part(() => {
      stroke(done, 0.75, (l, x, y, lx, ly) => tone(blue, 0.3 + l * 0.35, x, y));
      line(done, blue[8]);
    }, 0, 0);
    const tx = route[n][0], ty = route[n][1];
    part(() => {
      poly([[tx, ty], [tx + 2, ty - 6], [tx + 6, ty - 2]], M(skinw, 0.66, 0, (lx, ly) => (lx - tx - ly + ty - 8) * -0.035));
      const g = (lx, ly) => { const s = (lx - tx) + (ly - ty); return s < -1.6 ? 0.16 : s > 1.6 ? -0.24 : 0; };
      poly([[tx + 2, ty - 6], [tx + 8, ty - 12], [tx + 12, ty - 8], [tx + 6, ty - 2]], M(yel, 0.68, 0, g));
      line([[tx + 3.4, ty - 4.6], [tx + 9.4, ty - 10.6]], yel[13]);
      line([[tx + 4.8, ty - 3.2], [tx + 10.8, ty - 9.2]], yel[3]);
      poly([[tx + 8, ty - 12], [tx + 9.2, ty - 13.2], [tx + 13.2, ty - 9.2], [tx + 12, ty - 8]], M(pink, 0.66, 0, g));
      line([[tx + 8, ty - 12], [tx + 12, ty - 8]], blue[12]);
      poly([[tx, ty], [tx + 0.8, ty - 2.4], [tx + 2.4, ty - 0.8]], C("3c3a4c"));
    });
    if (t >= 1) spark(58, 40, 2 + (f % 2), blue[7], WHITE);
    else { fx(tx - 2, ty + 1, blue[9]); fx(tx - 1, ty + 2.4, blue[7], 1); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return french_curve_hi;
},
function(){
const braille_slate_hi = (() => {
  // 点字盤と点筆　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const paper = ramp("9c845c cdb98c ecdcae fdf2cc fffdf2");
  const steel = ramp("262a3c 3f4458 6b728c 99a2bc c6cee0 eef2fc");
  const hand = ramp("2c100c 63301c 9c5428 cd8038 f2b462 ffe0a8");
  const gold = ramp("c08a18 ffd84a fff4a0");
  function bump(x, y) {
    ell(x + 1.5, y + 1.7, 1.45, 1.3, paper[2]);
    ell(x + 0.9, y + 0.9, 1.35, 1.35, M(paper, 0.82, 1.1));
    dot(x + 0.25, y + 0.25, WHITE, 1);
  }
  const spot = (c, d) => [15 + c * 12 + (d % 2) * 4, 45 + Math.floor(d / 2) * 3 - 1];
  const sheet = layer(() => {
    poly([[10, 21], [61, 21], [63, 65], [9, 65]], (l, x, y, lx, ly) => tone(paper, 0.82 - (lx - 36) * 0.002 - (ly - 40) * 0.002 + (vn(lx * 0.9, ly * 1.4) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.05 - (ly > 57.6 && ly < 60 ? 0.18 : 0), x, y));
    for (const x of [15, 22, 28, 41, 48, 55]) bump(x, 24);
  }, 0.7);
  const frame = layer(() => {
    const br = TX.brush(0);
    rect(5, 33, 8, 39, M(steel, 0.4, 0, br)); rect(5, 48, 8, 54, M(steel, 0.4, 0, br));
    rect(7, 29, 65, 58, (l, x, y, lx, ly) => tone(steel, (ly < 30.6 ? 0.92 : ly > 55.8 ? 0.26 : ly > 54 ? 0.44 : 0.66) - (lx - 36) * 0.0035 + br(lx, ly), x, y));
    for (const x of [9.8, 62.2]) for (const y of [33, 52]) {
      ell(x, y, 1.6, 1.6, M(steel, 0.66, 1.1));
      line([[x - 1, y + 0.6], [x + 1, y - 0.6]], steel[2]);
    }
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 2; r++) {
        const x = 13 + c * 12, y = 32 + r * 12;
        rect(x - 0.6, y - 0.6, x + 10.6, y + 10.6, M(steel, 0.8, 0, (lx, ly) => (lx - x + ly - y - 10) * 0.028));
        rect(x, y, x + 10, y + 10, (l, px, py, lx, ly) => tone(paper, (ly < y + 0.9 || lx < x + 0.9 ? 0.34 : ly < y + 1.8 ? 0.62 : 0.8) + (h2(px, py) - 0.5) * 0.06, px, py));
      }
    }
  }, 0.9);
  const top = [[0, 0], [0, 2], [0, 3], [1, 0], [1, 1], [1, 4], [2, 0], [2, 3], [2, 4], [3, 1], [3, 2], [3, 4]];
  const seq = [[0, 0], [0, 2], [0, 4], [0, 1], [1, 0], [1, 3], [1, 2], [2, 1], [2, 2], [2, 4], [3, 0], [3, 3]];
  function render(f) {
    stamp(sheet); stamp(frame);
    for (const q of top) { const p = spot(q[0], q[1]); bump(p[0], p[1] - 11); }
    const step = Math.floor(f / 4), phase = f % 4;
    const count = step + (phase >= 1 ? 1 : 0);
    for (let k = 0; k < count; k++) { const p = spot(seq[k][0], seq[k][1]); bump(p[0], p[1]); }
    const target = spot(seq[step][0], seq[step][1]);
    const lift = [3, 0, 1, 4][phase];
    const tx = target[0] + 0.8 + lift * 0.4, ty = target[1] + 0.6 - lift;
    part(() => {
      cap(tx, ty, tx + 2, ty - 11, 0.35, 1.35, M(steel, 0.7, 1.1));
      cap(tx + 2, ty - 11, tx + 3, ty - 16, 2.1, 2.1, M(steel, 0.55, 1.2, TX.brush(1.4)));
      line([[tx + 0.6, ty - 12.6], [tx + 4.6, ty - 12]], steel[3], true);
      line([[tx + 0.9, ty - 14.2], [tx + 4.9, ty - 13.6]], steel[3], true);
      ell(tx + 4, ty - 22, 6.5, 6.9, M(hand, 0.58, 1, TX.wood(1.3, 0.9)));
    });
    fx(tx + 1.6, ty - 26, WHITE); fx(tx + 0.8, ty - 25, WHITE); fx(tx + 2.6, ty - 26.4, hand[14], 1);
    if (phase === 1) {
      fx(target[0] - 3, target[1] - 1, gold[4]); fx(target[0] - 2, target[1] - 3.4, gold[5]); fx(target[0] + 4, target[1] + 1.4, gold[4]);
      fx(target[0] - 4, target[1] + 2, gold[3], 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return braille_slate_hi;
},
function(){
const slide_rule_hi = (() => {
  // 計算尺　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const ivory = ramp("8c6c42 c3a46c e2c890 f6e5b4 fff6d8 fffef4");
  const steel = ramp("2c3048 4a5068 7c86a0 b4bed4 e8eefa");
  const glass = ramp("4c8cac 7ec4dc bfe8f4 effcff");
  const inkc = C("3a2a28"), redc = C("e8323c"), mark = C("8c6c42"), gold = C("ffe060");
  function ticks(x0, x1, y, dir, gap, long) {
    let n = 0;
    for (let x = x0; x <= x1; x += gap, n++) {
      const len = n % long === 0 ? 4.2 : n % 2 === 0 ? 2.6 : 1.5;
      line([[x, y], [x, y + dir * len]], inkc);
    }
  }
  function stick(x, y, w, h) {
    const g = TX.wood(0, 0.55);
    rect(x, y, x + w, y + h, (l, px, py, lx, ly) => tone(ivory, (ly < y + 0.9 ? 0.96 : ly > y + h - 2 ? 0.36 : 0.74 - (ly - y - h / 2) * 0.012) + g(lx, ly) - (lx - 36) * 0.0016, px, py));
  }
  // 数字の代わりの小さな刻印
  function pips(x0, x1, y, gap, c) {
    for (let x = x0, k = 0; x < x1; x += gap, k++) {
      line([[x, y], [x, y + 1.8]], c);
      if (k % 3) line([[x, y], [x + 1.2, y]], c);
      if (k % 2) line([[x, y + 1.8], [x + 1.2, y + 1.8]], c);
    }
  }
  const upper = layer(() => {
    stick(10, 19, 52, 12);
    ticks(16, 56, 30.6, -1, 1, 10);
    pips(17, 56, 22, 5, mark);
    line([[16, 20.6], [56, 20.6]], ivory[5]);
  }, 0.8);
  const slideL = layer(() => {
    stick(10, 32, 52, 11);
    ticks(14, 58, 32.2, 1, 1.5, 8);
    ticks(15, 57, 42.4, -1, 1, 10);
    pips(19, 56, 36.6, 6.5, redc);
    line([[12, 37.6], [17, 37.6]], inkc);
  }, 0.8);
  const lower = layer(() => {
    stick(10, 44, 52, 13);
    ticks(16, 56, 44.2, 1, 1.5, 6);
    pips(18, 56, 51, 5.5, mark);
    rect(10, 57, 62, 59, M(ivory, 0.2, 0, TX.wood(0)));
  }, 0.8);
  const caps = layer(() => {
    for (const x of [8, 60]) {
      for (const r of [[19, 31], [44, 59]]) {
        rect(x, r[0], x + 5, r[1], (l, px, py, lx, ly) => {
          const u = (lx - x) / 5 * 2 - 1;
          return tone(steel, lit(u * 0.9, 0, Math.sqrt(1 - u * u * 0.81)) * 0.9 + (vn(lx * 3, ly * 0.3) - 0.5) * 0.12, px, py);
        });
      }
      for (const y of [22.5, 27.5, 47.5, 54.5]) { ell(x + 2.5, y, 1.3, 1.3, M(steel, 0.55, 1.3)); line([[x + 1.8, y], [x + 3.2, y]], steel[1]); }
    }
  });
  function render(f) {
    const ph = f * TAU / 48;
    const off = 4 * Math.sin(ph);
    stamp(upper); stamp(slideL, off, 0); stamp(lower); stamp(caps);
    const cx = 36 + Math.round(15 * Math.sin(ph + 1.7));
    // 透明カーソル越しの色変化
    const xa = Math.round((cx - 8) * Z), xb = Math.round((cx + 9) * Z), tint = C("a8e4fc"), sheen = Math.round((20 + (f * 3) % 38) * Z);
    for (let y = Math.round(18 * Z); y < Math.round(60 * Z); y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, d = x - xa + y - sheen;
        const gl = (d >= 0 && d < 4) || (d >= 7 && d < 9);
        if (fb[i]) fb[i] = mix(fb[i], gl ? WHITE : tint, gl ? 0.6 : 0.3);
        else if ((x + y * 2) % 5 === 0 || gl) fb[i] = gl ? glass[9] : glass[4];
      }
    }
    part(() => {
      for (const y of [14, 59]) {
        rect(cx - 9, y, cx + 10, y + 5, (l, px, py, lx, ly) => tone(steel, (ly < y + 1 ? 0.95 : ly > y + 3.6 ? 0.35 : 0.68) + (vn(lx * 0.4, ly * 3) - 0.5) * 0.14 - (lx - cx) * 0.008, px, py));
        ell(cx - 6.6, y + 2.6, 1.2, 1.2, M(steel, 0.35, 1)); ell(cx + 7.4, y + 2.6, 1.2, 1.2, M(steel, 0.35, 1));
      }
      rect(cx - 9, 19, cx - 7.6, 59, steel[9]);
      rect(cx + 8.4, 19, cx + 9.8, 59, steel[5]);
    });
    line([[cx + 0.5, 19], [cx + 0.5, 58.8]], redc);
    if (f % 24 < 6) spark(cx + 7, 16, 2.4, gold, WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return slide_rule_hi;
}
]);
