window.pixelBatch("5001-hi",[
function(){
const suzaku_bird_hi = (() => {
  // 南天の守護鳥・朱雀　12fps・48コマ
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

  const VX = 34, VY = 34, Z = 2.22;
  const red = ramp("3a0712 6e0f1e a3162a d02432 ec3d3c ff6a58 ffb092");
  const fire = ramp("7a1c10 b8431c e8641e ff8c2c ffb648 ffdc7c fff3a6");
  const gold = ramp("4a2804 8a5412 cf8d1e ffcb3d ffe680 fff9d0");
  const blue = ramp("0e1a4a 1e3a7a 2a63c0 3f95e8 7cc4ff");
  const green = ramp("0c2c22 1f6b43 35a257 6fd36a c4f59a");
  const OUT = C("251728");
  // 胸の鱗羽
  const scale = (x, y) => {
    const r = (y / 5) | 0, u = ((x + (r & 1) * 3) % 6 + 6) % 6 - 3, v = y % 5;
    const e = v - (3.6 - u * u * 0.32);
    return e > 0 && e < 1.3 ? -0.2 : e > -1.3 && e <= 0 ? 0.1 : 0;
  };

  function render(t) {
    const ph = t / N * TAU, flap = Math.sin(ph * 2), bob = Math.round(Math.sin(ph * 2 + 1.2));
    const lit = Math.floor(t / 8) % 3, up = flap * 4;
    // 三条の尾羽
    [[11, 57, -1], [34, 60, 0], [57, 57, 1]].forEach(([tx, ty, s], k) => {
      const sw = Math.sin(ph * 2 - k * 1.4) * 2.2, p = [34 + s * 2, 37 + bob, 34 + s * 4 - sw, 52, tx + sw, ty - 3];
      part(() => {
        curve(p[0], p[1], p[2], p[3], p[4], p[5], 2.8, 1.7, mat(red, speck, k === 1 ? 0.08 : -0.02));
        for (let i = 1; i < 12; i++) {
          const a = bez(p, i / 12), b = bez(p, i / 12 + 0.05);
          line(a[0], a[1], b[0] - 2.4, b[1] - 0.4, red[i % 2 ? 4 : 2]);
          line(a[0], a[1], b[0] + 2.4, b[1] - 0.4, red[i % 2 ? 2 : 4]);
        }
        qline(p[0], p[1] + 1, p[2], p[3], p[4], p[5], fire[5]);
      });
      part(() => {
        const cx = tx + sw, on = lit === k;
        ell(cx, ty, 5, 5.2, mat(red, scale));
        for (let a = 0; a < 16; a++) {
          const b = a / 16 * TAU;
          line(cx + Math.cos(b) * 3.4, ty + Math.sin(b) * 3.6, cx + Math.cos(b) * 4.6, ty + Math.sin(b) * 4.8, red[a % 2 ? 5 : 1]);
        }
        ell(cx, ty, 3.4, 3.6, mat(gold, speck, on ? 0.34 : -0.08));
        ell(cx, ty + 0.2, 2.3, 2.5, mat(green, null, on ? 0.3 : -0.05));
        ell(cx, ty + 0.4, 1.5, 1.7, mat(blue, null, on ? 0.35 : 0));
        ell(cx, ty + 0.6, 0.8, 0.9, OUT);
        dot(cx - 0.8, ty - 0.6, WHITE, on ? 3 : 2);
      });
      if (lit === k) spark(tx + sw + 4.4, ty - 5, 2.2, gold[3], gold[5]);
    });
    // 翼
    for (const s of [-1, 1]) {
      const P = v => 34 + s * v;
      part(() => {
        poly([[P(3), 25 + bob], [P(13), 13 - up * 0.5], [P(30), 7 - up], [P(27), 14 - up], [P(31), 16 - up],
          [P(25), 21 - up * 0.7], [P(28), 25 - up * 0.7], [P(20), 28 - up * 0.4], [P(21), 33 - up * 0.4], [P(12), 34], [P(4), 36 + bob]],
          mat(red, speck, 0.02), [P(20), 36, P(16), 6]);
        for (const [ex, ey] of [[30, 7 - up], [31, 16 - up], [28, 25 - up * 0.7], [21, 33 - up * 0.4]]) {
          qline(P(6), 27 + bob, P(ex * 0.62), ey - 2, P(ex - 1), ey + 0.3, red[6]);
          qline(P(6), 28 + bob, P(ex * 0.62), ey - 0.6, P(ex - 1.6), ey + 1.4, red[1]);
          qline(P(10), 29 + bob, P(ex * 0.66), ey + 2, P(ex - 3), ey + 3.4, red[1]);
        }
      });
      part(() => {
        poly([[P(3), 25 + bob], [P(13), 14 - up * 0.5], [P(24), 11 - up], [P(19), 19 - up * 0.6], [P(21), 22 - up * 0.5], [P(13), 25], [P(14), 29], [P(4), 33 + bob]],
          mat(fire, speck), [P(10), 34, P(18), 10]);
        for (const [ex, ey] of [[23, 11.6 - up], [20.4, 21.6 - up * 0.5], [13.4, 28.4]]) {
          qline(P(5), 27 + bob, P(ex * 0.6), ey - 1, P(ex - 0.8), ey + 0.2, fire[6]);
          qline(P(5), 28 + bob, P(ex * 0.6), ey + 0.6, P(ex - 1.4), ey + 1.4, fire[2]);
        }
      });
      part(() => {
        poly([[P(3), 24 + bob], [P(10), 18 - up * 0.3], [P(17), 16 - up * 0.6], [P(11), 23], [P(4), 29 + bob]], mat(gold, speck), [P(6), 30, P(13), 16]);
        line(P(4), 26 + bob, P(15), 17 - up * 0.55, gold[5]);
        line(P(5), 27.5 + bob, P(11), 22, gold[1]);
      });
    }
    // 胴と首と頭
    part(() => ell(34, 32 + bob, 7, 10, mat(red, scale)));
    part(() => ell(34, 34 + bob, 3.8, 6.4, mat(fire, scale, 0.08)));
    part(() => {
      curve(32, 11 + bob, 25, 3 + bob, 19, 6 + bob, 1.7, 0.5, mat(fire, null, 0.05));
      curve(34, 11 + bob, 31, 3 + bob, 25, 3 + bob, 1.7, 0.5, mat(gold, null, 0.05));
      curve(36, 11 + bob, 37, 5 + bob, 33, 3 + bob, 1.5, 0.5, mat(fire, null, -0.05));
      qline(31.6, 10 + bob, 25, 3 + bob, 20, 5.6 + bob, fire[6]);
      qline(33.6, 10 + bob, 31, 3 + bob, 26, 3 + bob, gold[5]);
    });
    part(() => {
      seg(34, 27 + bob, 34, 17 + bob, 4, 3.4, mat(red, scale));
      ell(34.5, 16 + bob, 6, 5.5, mat(red, speck));
    });
    part(() => {
      poly([[39, 14.6 + bob], [44, 15.4 + bob], [47.4, 18.4 + bob], [45.4, 18 + bob], [42, 19 + bob], [38.6, 18.6 + bob]], mat(gold), [43, 21, 40, 15]);
      poly([[39, 19 + bob], [44, 20.8 + bob], [38, 20.4 + bob]], mat(gold, null, -0.25), [43, 22, 40, 18]);
      line(39, 16.6 + bob, 46, 17.6 + bob, gold[1]);
      dot(42, 16.4 + bob, gold[0]);
    });
    ell(37.2, 14.8 + bob, 1.9, 1.9, OUT);
    ell(37.2, 14.8 + bob, 1.2, 1.2, gold[3]);
    dot(37.4, 14.9 + bob, OUT, 2);
    dot(36.8, 14.3 + bob, WHITE, 2);
    qline(34.6, 13.6 + bob, 37, 11.6 + bob, 40, 13 + bob, gold[5]);
    // 火の粉
    for (let k = 0; k < 9; k++) {
      const u = (t + k * 11) % 24;
      const x = 6 + (k * 23) % 56 + Math.sin(u / 4 + k) * 2, y = 52 - u * 1.6 - (k % 3) * 3;
      fx(x, y, u < 8 ? gold[4] : u < 16 ? fire[4] : red[4], u < 16 ? 2 : 1);
      if (u < 12) fx(x, y + 0.9, fire[2], 1, 2);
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
return suzaku_bird_hi;
},
function(){
const mothman_hi = (() => {
  // 赤い眼の蛾人モスマン　12fps・48コマ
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

  const VX = 33.5, VY = 34, Z = 2.26;
  const wingB = ramp("17162a 25243c 3b3a55 4c4e6a 62657f");
  const wingF = ramp("23223a 3b3a55 62657f 9298b0 c4cbdc e4e8f4");
  const fur = ramp("0c0a14 141020 2e2440 4a3a62 6c5a8a 8c7cac");
  const eyeR = ramp("4a0614 a3162a ec3d3c ff8a68 fff3a6");
  const OUT = C("251728");
  // 翅の鱗粉
  const dust = (x, y) => (vn(x * 0.22, y * 0.22) - 0.5) * 0.24 + (h2(x, y) > 0.92 ? 0.2 : h2(y, x) > 0.9 ? -0.16 : 0);
  const furT = (x, y) => (vn(x * 0.8, y * 0.22) - 0.5) * 0.45;

  function render(t) {
    const open = 0.5 - 0.5 * Math.cos(t / N * TAU);
    const w = 0.68 + 0.32 * open, lift = Math.round((open - 0.5) * 4);
    for (const s of [-1, 1]) {
      const P = v => 33.5 + s * v * w;
      part(() => {
        poly([[P(3), 34], [P(16), 34], [P(22), 37], [P(27), 41], [P(26), 49], [P(21), 47], [P(19), 56], [P(15.5), 53], [P(13), 53.5], [P(9), 58], [P(6), 51], [P(3), 45]],
          mat(wingB, dust, 0.05), [P(8), 58, P(22), 36]);
        for (const [ex, ey] of [[26, 42], [24, 47], [19, 54], [13, 52], [9, 56]]) qline(P(4), 36, P(ex * 0.6), ey - 7, P(ex), ey, wingB[4]);
        ell(P(16), 46, 2.6 * w, 2.8, mat(wingB, dust, -0.2));
        ell(P(16), 46, 1.2 * w, 1.3, wingF[3]);
        dot(P(16.4), 45.4, wingF[5], 2);
      });
      part(() => {
        const pts = [[P(3), 27], [P(12), 14 - lift], [P(22), 7 - lift], [P(31), 8 - lift], [P(29), 16 - lift], [P(31), 24 - lift], [P(26), 26], [P(27), 34], [P(20), 33], [P(17), 39], [P(10), 36], [P(3), 37]];
        poly(pts, mat(wingF, dust, -0.04), [P(6), 42, P(27), 6]);
        for (const [ex, ey] of [[29, 9 - lift], [28, 16 - lift], [29.6, 23 - lift], [25, 33], [17, 37], [10, 35]]) {
          qline(P(4), 31, P(ex * 0.55), (31 + ey) / 2 - 4, P(ex), ey, wingF[1]);
          qline(P(5), 32, P(ex * 0.58), (31 + ey) / 2 - 2.6, P(ex - 1), ey + 1.4, wingF[3]);
        }
        qline(P(13), 17 - lift * 0.6, P(17), 26, P(12), 34, wingF[1]);
        qline(P(23), 10 - lift, P(21), 22, P(22), 32, wingF[1]);
        ell(P(21), 17 - lift, 3.4 * w, 4, mat(wingB, null, -0.1));
        ell(P(21), 17 - lift, 2.2 * w, 2.6, mat(wingF, null, 0.2));
        ell(P(21), 17 - lift, 1.1 * w, 1.4, OUT);
        dot(P(20.4), 16 - lift, WHITE, 2);
      });
    }
    part(() => {
      seg(30, 45, 28, 60, 2.8, 1.7, mat(fur, furT, -0.05));
      seg(37, 45, 39, 60, 2.8, 1.7, mat(fur, furT, -0.1));
      seg(28, 61, 25, 62, 1.3, 0.9, mat(fur, null));
      seg(39, 61, 42, 62, 1.3, 0.9, mat(fur, null));
      for (const [x, d] of [[25, -1], [42, 1]]) { line(x, 62, x + d * 1.6, 63.4, fur[4]); line(x + 1, 62.4, x + d * 0.6, 64, fur[3]); }
    });
    part(() => {
      poly([[23, 27], [29, 23], [38, 23], [44, 27], [41, 36], [39, 47], [33.5, 49], [28, 47], [26, 36]], mat(fur, furT, 0.04), [40, 46, 27, 24]);
      qline(29, 29, 31, 33, 33.5, 34, fur[5]); qline(38, 29, 36, 33, 33.5, 34, fur[4]);
      line(33.5, 34, 33.5, 44, fur[1]);
      for (const y of [37, 40.4]) { qline(29.4, y, 31.4, y + 1.6, 33, y + 0.6, fur[1]); qline(37.6, y, 35.6, y + 1.6, 34, y + 0.6, fur[1]); }
    });
    part(() => {
      seg(24, 28, 21, 42, 2.5, 1.2, mat(fur, furT));
      seg(43, 28, 46, 42, 2.5, 1.2, mat(fur, furT, -0.08));
      for (const [x, d] of [[21, -1], [46, 1]]) for (let k = -1; k <= 1; k++) line(x, 42, x + d * 0.6 + k * 1.1, 45.6 - Math.abs(k), fur[4]);
    });
    part(() => {
      ell(33.5, 19, 9, 8, mat(fur, furT, 0.02));
      for (const s of [-1, 1]) {
        const P = v => 33.5 + s * v;
        poly([[P(6.5), 15], [P(10.5), 6], [P(2.5), 12]], mat(fur, furT, -0.05), [P(8), 14, P(5), 8]);
        line(P(6), 13.6, P(10), 6.6, fur[4]);
        for (let k = 0; k < 4; k++) line(P(7 + k * 0.8), 11.8 - k * 1.4, P(9.4 + k * 0.6), 11.4 - k * 1.5, fur[3]);
      }
      // 首元の毛
      for (let x = 27; x <= 40; x += 1.4) line(x, 25, x + (x - 33.5) * 0.12, 27.6 + (h2(x * 10, 3) * 1.6), fur[4]);
    });
    const glow = open > 0.72;
    for (const ex of [29, 38]) {
      ell(ex, 20, 3.6, 3.6, eyeR[0]);
      ell(ex, 20, 3, 3, mat(eyeR, null, glow ? 0.14 : -0.12));
      ell(ex, 20, 1.4, 1.4, glow ? eyeR[4] : eyeR[2]);
      dot(ex - 1.1, 18.9, glow ? WHITE : C("ffc6d4"), 3, 2);
      dot(ex + 1.2, 21.3, eyeR[3], 2);
      if (glow) {
        for (let a = 0; a < 8; a++) {
          const b = a / 8 * TAU;
          fx(ex + Math.cos(b) * 5, 20 + Math.sin(b) * 5, eyeR[2], 2);
          if (!(a % 2)) fx(ex + Math.cos(b) * 6.4, 20 + Math.sin(b) * 6.4, eyeR[1], 2);
        }
      }
    }
    if (open > 0.9) { spark(29, 20, 2.2, eyeR[3], WHITE); spark(38, 20, 2.2, eyeR[3], WHITE); }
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
return mothman_hi;
},
function(){
const tofu_kozou_hi = (() => {
  // 豆腐小僧　12fps・48コマ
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

  const VX = 33.5, VY = 33.5, Z = 2.34;
  const skin = ramp("8a5044 b9755e d9967a eeb08a ffd0a8 ffe6cc fff2e2");
  const straw = ramp("4a2814 8a5412 a8602c d08c45 ecbb72 ffdc98 fff0c2");
  const blue = ramp("0f1c48 1e3a7a 2a63c0 3f95e8 7cc4ff");
  const white = ramp("8f88a4 b8b0c4 ddd6e4 f6f1f0 fffefd");
  const wood = ramp("2e1608 4a2418 7a3f22 a8602c d08c45");
  const lacq = ramp("0c0814 141020 2e2440 4a3a62 6c5a8a 9a8ab8");
  const OUT = C("251728"), pink = C("ff96b0"), red = C("a3162a");

  function render(t) {
    const duck = t >= 26 && t < 40, d = duck ? (t < 29 || t >= 37 ? 1 : 3) : 0;
    const amp = t >= 20 && t < 40 ? 2 : 1, wob = Math.sin(t / N * TAU * 6) * amp;
    const step = Math.floor(t / 6) % 2;
    part(() => {
      seg(27, 55, 26, 60 - step, 2.4, 2.2, mat(skin, skinT, -0.05));
      seg(40, 55, 41, 59 + step, 2.4, 2.2, mat(skin, skinT, -0.12));
      for (const [x, y] of [[22, 61 - step], [37, 60 + step]]) {
        box(x, y, 9, 2.6, mat(wood, grain, 0.05), [x, y + 3, x + 2, y - 1]);
        line(x, y + 0.2, x + 9, y + 0.2, wood[4]);
        qline(x + 2, y + 0.4, x + 4.5, y - 2.4, x + 7, y + 0.4, red);
        dot(x + 4.5, y - 1, red, 3, 2);
      }
    });
    part(() => {
      poly([[25, 34], [42, 34], [45, 42], [49, 56], [18, 56], [22, 42]], mat(blue, weave, 0.04), [50, 56, 22, 32]);
      for (let y = 39; y < 55; y += 5) {
        for (let x = 21 + ((y - 39) / 5 % 2) * 3.5; x < 48; x += 7) {
          if (x < 24 - (y - 39) * 0.28 || x > 43.6 + (y - 39) * 0.28) continue;
          for (let a = 0; a < 6; a++) line(x, y, x + Math.cos(a / 6 * TAU) * 1.8, y + Math.sin(a / 6 * TAU) * 1.8, blue[4]);
          dot(x, y, white[4], 2);
        }
      }
      qline(24, 42, 22, 49, 20.4, 55, blue[1]); qline(43, 42, 45, 49, 47, 55, blue[0]);
    });
    part(() => {
      poly([[28.6, 34], [38.4, 34], [34.6, 42], [32.4, 42]], mat(white, weave), [40, 40, 29, 33]);
      line(28.6, 34, 33.2, 42.4, red); line(38.4, 34, 33.8, 42.4, red); line(29.6, 34, 33.6, 41, white[1]);
    });
    // 顔
    part(() => ell(33.5, 27 + d, 11.5, 10, mat(skin, skinT, 0.1)));
    for (const ex of [28, 37]) {
      if (duck) {
        const s = ex === 28 ? 1 : -1, m = ex + 1;
        seg(m - 1.6 * s, 26.4 + d, m + 1.4 * s, 28 + d, 0.55, 0.55, OUT);
        seg(m - 1.6 * s, 29.6 + d, m + 1.4 * s, 28 + d, 0.55, 0.55, OUT);
      } else {
        ell(ex + 1.3, 27.6 + d, 1.8, 2.4, OUT);
        ell(ex + 1.3, 28.4 + d, 1.2, 1.3, C("5a2c34"));
        dot(ex + 0.8, 26.6 + d, WHITE, 3);
        dot(ex + 2, 28.8 + d, C("d08a6c"), 2);
        qline(ex - 0.6, 24.2 + d, ex + 1.3, 22.8 + d, ex + 3.2, 24.2 + d, C("7a3f22"));
      }
    }
    for (const x of [25, 42]) {
      ell(x, 31 + d, 2.2, 1.3, (nx, ny, px, py) => ((px + py) & 1 || nx * nx + ny * ny < 0.35 ? pink : 0));
    }
    dot(33.5, 30 + d, skin[2], 3, 2);
    if (duck) {
      ell(33.5, 33.4 + d, 2, 1.8, OUT); ell(33.5, 33.8 + d, 1.4, 1.1, red);
    } else {
      qline(31.4, 32 + d, 33.5, 34 + d, 35.6, 32 + d, OUT); dot(33.5, 33.6 + d, C("ec3d3c"), 3, 2);
    }
    // 大きな笠
    part(() => {
      poly([[33, 4 + d], [35, 4 + d], [44, 8.6 + d], [52, 15 + d], [61, 23 + d], [48, 25 + d], [33.5, 25.6 + d], [19, 25 + d], [6, 23 + d], [15, 15 + d], [23, 8.6 + d]],
        mat(straw, vgrain, 0.04), [55, 26, 22, 6]);
      for (let x = 8; x <= 59; x += 3.6) {
        qline(34, 4 + d, (34 + x) / 2 + (x - 34) * 0.12, 12 + d, x, 23.6 + d + (1 - Math.abs(x - 33.5) / 28) * 1.6, straw[2]);
      }
      for (const [y, h] of [[10, 9], [16, 18.6]]) {
        qline(33.5 - h, y + d, 33.5, y + 3 + d, 33.5 + h, y + d, straw[1]);
        qline(33.5 - h, y - 0.6 + d, 33.5, y + 2.4 + d, 33.5 + h, y - 0.6 + d, straw[5]);
      }
    });
    part(() => {
      curve(6, 23 + d, 33.5, 28 + d, 61, 23 + d, 1.3, 1.3, mat(straw, null, -0.05), 16);
      for (let u = 0.03; u < 1; u += 0.055) {
        const a = bez([6, 23 + d, 33.5, 28 + d, 61, 23 + d], u);
        line(a[0] - 0.4, a[1] - 1, a[0] + 0.6, a[1] + 1, straw[1]);
      }
    });
    part(() => { ell(34, 4 + d, 2.6, 1.6, mat(wood)); });
    // 盆と豆腐
    part(() => {
      ell(33.5, 52, 20, 5.5, mat(lacq, speck));
      ell(33.5, 51, 16.4, 3.4, mat(ramp("3a0712 6e0f1e a3162a d02432"), speck, 0.02));
      qline(15, 51, 17, 46.8, 30, 46.8, lacq[4]);
      qline(18, 54.6, 33.5, 58, 49, 54.6, lacq[3]);
      qline(19, 52.6, 24, 54, 30, 54.2, C("ec3d3c"));
    });
    part(() => {
      poly([[27, 45], [39, 45], [39, 52], [27, 52]], mat(white, speck, 0.02), [41, 53, 28, 44]);
      poly([[27 + wob, 44], [39 + wob, 44], [39, 48.4], [27, 48.4]], mat(white, speck, 0.1), [39, 50, 28, 43]);
      poly([[30 + wob, 41], [43 + wob, 41], [39 + wob, 44.4], [27 + wob, 44.4]], mat(white, speck, 0.32), [27, 45, 40, 40]);
      poly([[39 + wob, 44.4], [43 + wob, 41], [43 + wob * 0.4, 49], [39, 52]], mat(white, speck, -0.22), [39, 45, 43, 45]);
      line(27 + wob, 44.4, 39 + wob, 44.4, white[2]);
      line(28.4 + wob * 0.6, 46, 28.4, 51, WHITE);
    });
    // 持つ手
    part(() => {
      for (const [x, s] of [[16, 1], [51, -1]]) {
        ell(x, 52, 3.6, 3.2, mat(skin, skinT, 0.05));
        for (let k = 0; k < 3; k++) seg(x + s * 1, 50.4 + k * 1.6, x + s * 3.8, 50.8 + k * 1.6, 0.9, 0.8, mat(skin, null, 0.08));
      }
    });
    if (duck) {
      spark(10, 31, 2.2, C("7cc4ff"), WHITE); spark(57, 30, 2.2, C("7cc4ff"), WHITE);
      for (const x of [12, 55]) { fx(x, 35.4, blue[3], 2, 3); fx(x, 36.6, blue[4], 3, 2); }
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
return tofu_kozou_hi;
},
function(){
const suture_holder_hi = (() => {
  // 持針器と縫合糸　12fps・48コマ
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

  const VX = 34.5, VY = 36, Z = 2.18;
  const steel = ramp("23243a 3b3a55 62657f 9298b0 c4cbdc eef3fb ffffff");
  const thread = ramp("12245c 1e3a7a 2a63c0 3f95e8 7cc4ff c8ecff");
  const OUT = C("251728");
  function ringShape(cx, cy) {
    ell(cx, cy, 8.4, 8.4, (nx, ny, x, y) => {
      const r = Math.hypot(nx, ny);
      if (r < 0.54) return 0;
      const s = (r - 0.77) / 0.23, ex = nx / r * s, ey = ny / r * s;
      return tone(steel, lum(ex, ey, Math.sqrt(Math.max(0, 1 - s * s))) + metal(x, y) + 0.06, x, y);
    });
  }
  const rings = bake(() => { ringShape(12, 45); });
  const rings2 = bake(() => { ringShape(23, 56); });
  const armA = bake(() => {
    seg(17.6, 40.4, 33, 33, 2.4, 2.7, mat(steel, metal, 0.04));
    seg(33, 33, 45, 25, 2.7, 1.5, mat(steel, metal, 0.04));
    line(19, 39, 30, 33.4, steel[6]); line(35, 31, 43, 25.6, steel[6]);
  });
  const armB = bake(() => {
    seg(27, 50, 34, 34, 2.4, 2.7, mat(steel, metal, -0.08));
    seg(34, 34, 43, 21, 2.7, 1.5, mat(steel, metal, -0.04));
    line(27, 47, 32, 36, steel[5]); line(35, 31, 41, 22.6, steel[5]);
  });
  const joint = bake(() => {
    ell(33.5, 34, 4.2, 4.2, mat(steel, metal, 0.05));
    ell(33.5, 34, 2.4, 2.4, steel[1]);
    ell(33.5, 34, 1.8, 1.8, mat(steel, null, -0.05));
    line(32.4, 35.1, 34.8, 32.9, OUT); dot(32.8, 32.8, WHITE, 2);
    // 爪の溝
    for (let k = 0; k < 4; k++) line(37.6 + k * 1.5, 27.6 - k * 1.1, 39.2 + k * 1.5, 29.2 - k * 1.1, steel[1]);
    // 止め金
    seg(20.6, 46, 24, 49, 1, 1, mat(steel, null, -0.1));
    for (let k = 0; k < 3; k++) dot(21 + k * 1.2, 46.4 + k * 1.1, steel[5], 2);
  });

  function render(t) {
    const ph = t / N * TAU, turn = Math.sin(ph * 2), pull = 0.5 - 0.5 * Math.cos(ph * 2);
    stamp(rings, 0, 0); stamp(rings2, 0, 0);
    stamp(armA, 0, 0); stamp(armB, 0, 0); stamp(joint, 0, 0);
    // 弧を描く針
    const cx = 53, cy = 20, R = 10.5, a0 = 2.6 + turn * 0.22;
    const at = a => [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
    part(() => {
      for (let i = 0; i < 28; i++) {
        const p = at(a0 + i * 0.125), q = at(a0 + (i + 1) * 0.125);
        seg(p[0], p[1], q[0], q[1], 0.45 + i * 0.038, 0.49 + i * 0.038, mat(steel, null, 0.14));
      }
      for (let i = 3; i < 26; i++) { const p = at(a0 + i * 0.13); dot(p[0] - 0.3, p[1] - 0.3, i % 5 ? steel[5] : WHITE); }
    });
    const tip = at(a0), tail = at(a0 + 3.5);
    part(() => seg(39, 29, 45.4, 23, 1.6, 0.9, mat(steel, metal, -0.1)));
    // 青い糸の輪
    const r = 10 - pull * 5, lx = 49, ly = 46;
    part(() => {
      curve(tail[0], tail[1], 68, 30, lx + r * 0.4, ly - r, 0.85, 0.85, mat(thread, null, 0.04), 14);
      for (let i = 0; i < 24; i++) {
        const u = -1.2 - i * TAU / 24, v = -1.2 - (i + 1) * TAU / 24;
        seg(lx + Math.cos(u) * r * 1.1, ly + Math.sin(u) * r * 0.85, lx + Math.cos(v) * r * 1.1, ly + Math.sin(v) * r * 0.85, 0.85, 0.85, mat(thread, null, i < 12 ? 0.14 : 0));
      }
      curve(lx + r * 0.4, ly - r, 66, 56, 52, 60, 0.85, 0.85, mat(thread, null, 0), 14);
      curve(52, 60, 44 + pull * 4, 57, 36, 63, 0.85, 0.85, mat(thread, null, -0.1), 12);
      // 撚り目
      for (let u = 0.08; u < 1; u += 0.09) {
        const a = bez([lx + r * 0.4, ly - r, 66, 56, 52, 60], u);
        dot(a[0], a[1], thread[5]);
      }
    });
    ell(lx + r * 0.4, ly - r, 1.5, 1.5, mat(thread, null, 0.1));
    if (pull > 0.85) { spark(lx, ly, 3, thread[4], WHITE); spark(12, 27, 2, thread[4], WHITE); }
    else spark(tip[0] - 3, tip[1] - 3, turn > 0 ? 2 : 1, thread[5], WHITE);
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
return suture_holder_hi;
},
function(){
const eeg_cap_hi = (() => {
  // 脳波測定の電極キャップ　12fps・48コマ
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

  const VX = 34, VY = 33, Z = 2.34;
  const cloth = ramp("8a82a0 b8b0c4 d4cede e8e3ee f6f1f0 fffefd");
  const steel = ramp("23243a 3b3a55 62657f 9298b0 c4cbdc eef3fb");
  const band = ramp("1e3a7a 2a63c0 3f95e8 7cc4ff c8ecff");
  const OUT = C("251728");
  const cols = {
    c: ramp("6e0f1e a3162a d02432 ec3d3c ff8a70"), o: ramp("8a5412 cf8d1e ffcb3d ffe680 fff6c8"),
    H: ramp("1e3a7a 2a63c0 3f95e8 7cc4ff c8ecff"), N: ramp("12402f 1f6b43 35a257 6fd36a c4f59a"),
    x: ramp("3a1648 652562 943a74 c25a80 ec90a0"), g: ramp("7a1c10 b8431c f47a24 ff9c32 ffd08a")
  };
  const nodes = [[33, 7, "c"], [22, 11, "o"], [45, 11, "H"], [14, 19, "N"], [28, 18, "x"], [40, 18, "g"], [53, 19, "c"], [20, 27, "H"], [33, 29, "o"], [47, 27, "N"], [13, 32, "g"], [54, 32, "x"]];
  const wires = ["c", "o", "H", "N"];
  const mesh = (x, y) => (((x + y) % 5 === 0 || (x - y + 200) % 5 === 0) ? -0.13 : (h2(x, y) - 0.5) * 0.07);
  const cap = bake(() => {
    ell(33.5, 34, 24.5, 31, (nx, ny, x, y) => {
      const ux = nx * 24.5 + 33.5, uy = ny * 31 + 34;
      if (uy > 36 + ((ux - 33.5) / 24.5) ** 2 * 2) return 0;
      return tone(cloth, lum(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + mesh(x, y), x, y);
    });
    for (let k = -3; k <= 3; k++) {
      qline(33.5 + k * 2, 4, 33.5 + k * 11, 16, 33.5 + k * 7, 35, cloth[1]);
      qline(34 + k * 2, 4, 34 + k * 11, 16, 34 + k * 7, 35, cloth[5]);
    }
    for (const [a, b, c, d, e, f] of [[12, 24, 33, 12, 55, 24], [10, 34, 33, 22, 57, 34], [17, 14, 33, 4, 50, 14]]) {
      qline(a, b, c, d, e, f, cloth[1]); qline(a, b + 0.5, c, d + 0.5, e, f + 0.5, cloth[5]);
    }
  });
  const gear = bake(() => {
    curve(9, 35, 33, 41, 58, 35, 1.9, 1.9, mat(band, weave, 0.05), 16);
    qline(10, 34, 33, 39.6, 57, 34, band[4]);
    for (let u = 0.05; u < 1; u += 0.07) { const a = bez([9, 35, 33, 41, 58, 35], u); line(a[0], a[1] - 0.4, a[0], a[1] + 1, band[1]); }
    curve(11, 36, 12, 43, 22, 45, 1, 1, mat(steel, null, 0.2));
    ell(22.4, 45.2, 2, 1.6, mat(steel));
  });
  const leads = bake(() => {
    wires.forEach((c, k) => curve(nodes[k * 3][0], nodes[k * 3][1] + 2, 48 + k * 2, 16 + k * 4, 54 + k, 40, 0.45, 0.45, cols[c][3], 16));
    wires.forEach((c, k) => curve(54 + k * 2, 36, 58 + k * 1.5, 46, 52 + k * 2, 52, 0.75, 0.75, mat(cols[c])));
    box(53.6, 41.4, 9.6, 3.6, mat(steel, metal, -0.2), [54, 46, 56, 41]);
    line(54.4, 42, 62, 42, steel[3]);
    box(6, 47, 52, 16, mat(steel, metal, 0.05), [50, 66, 14, 44]);
    line(7, 47.6, 57, 47.6, steel[5]);
    box(8, 49, 48, 12, C("0f0c1a"));
    for (let x = 12; x < 56; x += 4) for (let y = 51; y < 61; y += 2) dot(x, y, C(x % 8 === 4 && y % 4 === 3 ? "1f6b43" : "12301f"));
    for (const [x, y] of [[7, 48], [56.6, 48], [7, 61.6], [56.6, 61.6]]) dot(x, y, steel[1], 2);
  });

  function render(t) {
    stamp(cap, 0, 0); stamp(gear, 0, 0); stamp(leads, 0, 0);
    const on = Math.floor(t / 4) % nodes.length;
    nodes.forEach(([x, y, c], k) => {
      part(() => {
        ell(x, y, 3.2, 3.2, mat(steel, metal, k === on ? 0.3 : 0.05));
        ell(x, y, 2.3, 2.3, mat(cols[c], null, k === on ? 0.3 : 0));
        ell(x, y, 0.8, 0.8, k === on ? WHITE : OUT);
        dot(x - 1.1, y - 1.1, WHITE, 2);
      });
      if (k === on) {
        spark(x, y, 1, cols.o[3], WHITE);
        for (const [dx, dy] of [[-4.4, 0], [4.4, 0], [0, -4.4], [0, 4.4]]) fx(x + dx, y + dy, cols.o[2], 2);
      }
    });
    // 緑の脳波
    let px = 9, py = 0;
    for (let x = 9; x <= 55; x += 0.5) {
      const u = ((x + t) % 24 + 24) % 24;
      let y = 55 + Math.sin((x + t) * TAU / 8) * 1.5 + Math.sin((x + t) * TAU / 3) * 0.35;
      if (u >= 9.5 && u < 13) y = u < 10.5 ? 55 - (u - 9.5) * 4.6 : u < 11.5 ? 50.4 + (u - 10.5) * 9 : 59.4 - (u - 11.5) * 3;
      if (x > 9) {
        line(px, py + 0.5, x, y + 0.5, cols.N[1]);
        line(px, py, x, y, x > 48 ? cols.N[4] : cols.N[3]);
      }
      px = x; py = y;
    }
    fx(55, py - 0.4, WHITE, 2);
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
return eeg_cap_hi;
},
function(){
const acupuncture_set_hi = (() => {
  // 鍼灸の鍼と鍼管　12fps・48コマ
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

  const VX = 34, VY = 35, Z = 2.24;
  const cloth = ramp("0e1a4a 1e3a7a 24509c 2a63c0 3f95e8 7cc4ff");
  const steel = ramp("23243a 3b3a55 62657f 9298b0 c4cbdc eef3fb ffffff");
  const gold = ramp("4a2804 8a5412 cf8d1e ffcb3d ffe680 fff9d0");
  const skin = ramp("7a4438 9c5a4a d08a6c eeb08a ffd0a8 ffe6cc");
  const sleeve = ramp("0e1a4a 1e3a7a 2a63c0 3f95e8");
  const linen = (x, y) => ((x % 3 === 0 ? 0.07 : 0) - (y % 3 === 0 ? 0.08 : 0)) + (h2(x, y) - 0.5) * 0.09;
  const knurl = (x, y) => (y % 3 === 0 ? -0.3 : (x + y) % 4 === 0 ? 0.14 : 0);
  const mats = bake(() => {
    poly([[12, 32], [61, 32], [66, 60], [6, 60]], mat(cloth, linen, -0.02), [66, 66, 8, 24]);
    box(6, 60, 61, 4, mat(cloth, linen, -0.3), [30, 70, 30, 56]);
    line(6.4, 60.2, 66.4, 60.2, cloth[4]);
    for (let x = 10; x < 64; x += 4) { line(x, 57.4, x + 2, 57.4, cloth[5]); line(x + 0.4, 58, x + 2.4, 58, cloth[0]); }
    for (let x = 16; x < 60; x += 4) { line(x, 34.6, x + 2, 34.6, cloth[5]); line(x + 0.4, 35.2, x + 2.4, 35.2, cloth[1]); }
    qline(13, 34, 11, 46, 9, 57, cloth[4]);
  });
  const needles = bake(() => {
    for (let k = 0; k < 4; k++) {
      const y = 39 + k * 5, x = 12 - k;
      line(x + 8, y + 1.2, x + 29, y + 1.2, cloth[0]);
      seg(x, y, x + 7, y, 1.6, 1.6, mat(gold, knurl, 0.04));
      seg(x + 7.6, y, x + 29, y, 0.55, 0.3, mat(steel, null, 0.28));
      line(x + 9, y - 0.3, x + 24, y - 0.3, WHITE);
      ell(x, y, 1.7, 1.7, mat(gold, null, 0.08));
    }
  });

  function render(t) {
    stamp(mats, 0, 0); stamp(needles, 0, 0);
    for (let k = 0; k < 4; k++) if (Math.floor(t / 3) % 16 === k * 3) spark(12 - k + 16 + k * 2, 39 + k * 5, 2, cloth[5], WHITE);
    const rise = t < 12 ? t / 12 : t < 40 ? 1 : 1 - (t - 40) / 8;
    const up = rise * 8, hit = (t >= 18 && t < 21) || (t >= 28 && t < 31), tap = hit ? 1 : 0;
    part(() => { ell(50, 53, 7, 2.5, mat(cloth, linen, -0.34)); });
    part(() => {
      seg(50, 53, 50, 16 - up + tap * 3, 0.6, 0.6, mat(steel, null, 0.3));
      cyl(48, 14 - up + tap * 3, 5, 9, mat(gold, knurl));
      ell(50.5, 14 - up + tap * 3, 2.5, 1.1, mat(gold, null, 0.2));
    });
    const top = 27 + (8 - up) * 2;
    part(() => {
      cyl(46, top, 9, 54 - top, mat(steel, metal));
      ell(50.5, 54, 4.5, 1.3, mat(steel, metal, -0.1));
      line(48.2, top + 2, 48.2, 52, WHITE);
      line(46.2, 49, 54.6, 49, steel[2]); line(46.2, 50.4, 54.6, 50.4, steel[5]);
      ell(50.5, top, 4.5, 2, mat(steel, null, 0.22));
      ell(50.5, top, 2.6, 1.1, steel[1]);
    });
    // 指先
    const fy = t >= 12 && t < 40 ? (hit ? 17 - up : 5) : 3;
    part(() => {
      seg(34, fy - 1, 47, fy + 2, 3.7, 2.9, mat(skin, skinT, 0.04));
      qline(38.6, fy - 3, 39.4, fy - 0.6, 38.8, fy + 2.4, skin[2]);
      qline(40, fy - 2.6, 40.8, fy - 0.4, 40.2, fy + 2, skin[2]);
      ell(46.8, fy + 0.6, 2.2, 1.5, mat(ramp("c25a80 ec90a0 ffc6d4 ffe6ee"), null, 0.2));
      dot(46.2, fy, WHITE, 3, 2);
    });
    part(() => {
      box(27, fy - 5, 8, 9, mat(sleeve, weave, 0.04), [33, fy + 5, 28, fy - 5]);
      line(33.6, fy - 4.6, 33.6, fy + 3.6, sleeve[3]); line(32.4, fy - 4.6, 32.4, fy + 3.6, sleeve[0]);
    });
    for (const start of [19, 29]) {
      const u = t - start;
      if (u < 0 || u > 9) continue;
      const rx = 5 + u * 1.4, ry = 2 + u * 0.55, col = u < 4 ? WHITE : u < 7 ? gold[4] : gold[3];
      for (let a = 0; a < TAU; a += 0.07) fx(50 + Math.cos(a) * rx, 53 + Math.sin(a) * ry, col, u < 4 ? 2 : 1);
      if (u < 4) spark(50, 14, 3, gold[3], gold[5]);
    }
    if (t < 19 || t >= 39) spark(56, 24, t % 8 < 4 ? 1.2 : 2, cloth[5], WHITE);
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
return acupuncture_set_hi;
},
function(){
const cupping_glass_hi = (() => {
  // 吸い玉カッピング　12fps・48コマ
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

  const VX = 33.5, VY = 34, Z = 2.34;
  const skin = ramp("8a4a3e b8705a d9967a eeb08a ffd0a8 ffe6cc");
  const glass = ramp("2a63c0 4f9ad8 7cc4ff a8dcff c8ecff eef9ff ffffff");
  const pink = ramp("7a2450 a83a62 e0608a ff96b0 ffc6d4");
  const body = bake(() => {
    poly([[9, 39], [20, 36], [34, 37], [48, 36], [58, 39], [63, 46], [63, 59], [58, 63], [9, 63], [4, 59], [4, 46]], mat(skin, skinT, 0.02), [40, 72, 24, 30]);
    qline(6, 56, 33, 50, 61, 56, skin[1]);
    qline(6, 57, 33, 51, 61, 57, skin[4]);
    qline(33.5, 56, 34.5, 59, 33.5, 62.6, skin[1]);
    qline(10, 41, 18, 37.6, 30, 39, skin[5]);
  });

  function render(t) {
    stamp(body, 0, 0);
    [13, 33.5, 54].forEach((cx, k) => {
      const u = (t - 12 - k * 8 + N) % N;
      const lift = u < 16 ? [2, 5, 8, 10, 11, 11, 12, 12, 11, 11, 10, 8, 6, 4, 2, 0][u] : 0;
      const swell = lift ? Math.max(0, 3 - u) : 3 + Math.round(Math.sin(t / N * TAU * 3 + k * 2));
      const by = 41 - lift - (k === 1 ? 1 : 0);
      if (lift) {
        ell(cx, 41, 7.2, 2.6, mat(pink, skinT, 0.1));
        ell(cx, 41, 5, 1.6, mat(pink, skinT, -0.15));
      }
      part(() => {
        ell(cx, by - 10, 9.6, 10, (nx, ny, x, y) => {
          const r = nx * nx + ny * ny;
          const v = r > 0.76 ? 0.34 - ny * 0.2 - nx * 0.12 : 0.72 - nx * 0.18 - ny * 0.1;
          return tone(glass, v, x, y);
        });
        box(cx - 7.4, by - 5, 14.8, 5, mat(glass, null), [cx + 11, by + 1, cx - 6, by - 7]);
      });
      if (!lift) {
        ell(cx, by - 1, 6.6, 3 + swell, mat(pink, skinT, 0.04));
        box(cx - 6.4, by - 0.4, 12.8, 2.2, mat(pink, skinT, -0.14), [cx, by + 2, cx, by - 2]);
        dot(cx - 2.6, by - swell - 1.6, C("ffe6ee"), 4, 2);
        for (let i = 0; i < 6; i++) dot(cx - 3.6 + h2(i, k) * 7.4, by - 1.6 - h2(k, i) * swell, pink[1], 2);
      }
      // 口の厚い縁
      part(() => {
        ell(cx, by, 9.2, 2.8, (nx, ny, x, y) => (ny < 0 ? 0 : tone(glass, 0.78 - nx * 0.45 - ny * 0.2, x, y)));
        qline(cx - 8.6, by + 0.6, cx, by + 3.6, cx + 8.6, by + 0.6, glass[6]);
      });
      part(() => {
        ell(cx, by - 21, 2.5, 2.5, mat(glass, null, 0.02));
        dot(cx - 1, by - 22, WHITE, 2);
      });
      curve(cx - 7.2, by - 9, cx - 7, by - 17, cx - 1, by - 18, 0.85, 0.5, WHITE);
      seg(cx - 6.6, by - 6.4, cx - 5.8, by - 4.4, 0.6, 0.6, WHITE);
      dot(cx + 4.4, by - 15, WHITE, 3); dot(cx + 5.6, by - 13.4, WHITE, 2);
      qline(cx + 7.6, by - 12, cx + 7.8, by - 7, cx + 6, by - 2.4, glass[1]);
      qline(cx - 5, by - 16.6, cx + 2, by - 18.8, cx + 6.6, by - 14, glass[6]);
      if (lift && u < 6) {
        fx(cx - 9, 36 - u, WHITE, 2); fx(cx + 9, 36 - u, WHITE, 2); fx(cx - 7, 33 - u, pink[3], 2); fx(cx + 7, 33 - u, pink[3], 2);
      }
    });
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
return cupping_glass_hi;
},
function(){
const spleen_organ_hi = (() => {
  // 脾臓　12fps・48コマ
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

  const VX = 36, VY = 33, Z = 2.4;
  const meat = ramp("24092e 3a1648 4c1c50 652562 823068 a03c6c c25a80 e08494");
  const art = ramp("4a0614 6e0f1e a3162a d02432 ec3d3c ff6a58 ff9c88");
  const vein = ramp("0e1a4a 1e3a7a 2a63c0 3f95e8 7cc4ff");
  const lobes = (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.2 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.12 + (h2(x, y) > 0.95 ? -0.12 : 0);

  function render(t) {
    const ph = t / N * TAU, p = 0.5 - 0.5 * Math.cos(ph * 2), s = 1 + p * 0.07;
    const P = (x, y) => [30 + (x - 30) * s, 33 + (y - 33) * s];
    part(() => {
      const pts = [[31, 6], [36, 7], [40, 9], [43, 12.6], [44, 17], [41, 24], [37.4, 29], [37, 31], [39, 37], [43, 43], [42.6, 48], [40, 53], [36, 57], [31, 60], [25, 60.6], [20, 59], [15, 55], [11, 50], [8.6, 44], [8, 38], [8.6, 31], [10, 25], [13.6, 18], [18, 12], [24, 8]];
      poly(pts.map(q => P(q[0], q[1])), (x, y, i, j) => {
        const nx = (x - 26) / 22, ny = (y - 33) / 30, d = Math.min(1, nx * nx + ny * ny);
        return tone(meat, -0.42 * nx - 0.45 * ny + 0.66 * Math.sqrt(1 - d * 0.8) + lobes(i, j), i, j);
      });
    });
    const hl = P(17, 27);
    curve(hl[0], hl[1] + 6, hl[0] - 1, hl[1] - 8, hl[0] + 11, hl[1] - 15, 1.2, 0.5, meat[7]);
    qline(hl[0] + 0.4, hl[1] + 4, hl[0] + 0.4, hl[1] - 7, hl[0] + 9, hl[1] - 13, C("ffc6d4"));
    dot(hl[0], hl[1] + 10, meat[7], 4); dot(hl[0] + 1, hl[1] + 13, meat[6], 3);
    qline(...P(27, 57), ...P(34, 56), ...P(38, 49), meat[0]);
    qline(...P(23, 40), ...P(28, 44), ...P(27, 50), meat[1]);
    qline(...P(12, 40), ...P(14, 47), ...P(19, 52), meat[2]);
    // 血管
    part(() => {
      curve(62, 24, 48, 20, 36, 29, 3.4, 2.6, mat(art, speck), 14);
      curve(46, 23, 39, 19, 36, 14, 1.8, 1, mat(art, null, -0.04));
      curve(38, 28, 31, 30, 27, 26, 1.6, 0.8, mat(art, null, 0.06));
      curve(38, 30, 32, 34, 29, 40, 1.6, 0.8, mat(art, null, -0.04));
      line(30, 28.4, 27, 31, art[2]); line(34, 33, 35, 37, art[2]); line(39, 18.6, 40.6, 14.6, art[3]);
      qline(58, 21.8, 48, 19.4, 38, 26.6, art[6]);
    });
    part(() => {
      curve(62, 45, 50, 44, 37, 36, 3.4, 2.6, mat(vein, speck), 14);
      curve(45, 42, 40, 46, 35, 50, 1.8, 0.9, mat(vein, null, -0.04));
      curve(38, 37, 31, 37, 25, 34, 1.5, 0.8, mat(vein, null, 0.06));
      line(40, 45.6, 40.6, 51, vein[2]); line(31, 36.6, 27, 40, vein[3]);
      qline(58, 43, 49, 41.6, 39, 35, vein[4]);
    });
    part(() => { ell(62, 24, 2.7, 3.9, mat(art, null, 0.08)); ell(62, 45, 2.7, 3.9, mat(vein, null, 0.08)); });
    ell(62, 24, 1.5, 2.4, art[1]); ell(62.3, 24.4, 0.8, 1.4, art[0]);
    ell(62, 45, 1.5, 2.4, vein[1]); ell(62.3, 45.4, 0.8, 1.4, vein[0]);
    // 流れ込む赤い血の粒
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 6) % 24) / 24, q = 1 - u;
      const x = q * q * 62 + 2 * q * u * 48 + u * u * 36, y = q * q * 24 + 2 * q * u * 20 + u * u * 29;
      part(() => { ell(x, y, 1.7, 1.7, mat(art, null, 0.18)); ell(x + 0.2, y + 0.2, 0.7, 0.7, art[3]); });
      dot(x - 0.8, y - 0.8, C("ffe0e0"), 2);
      fx(57 - ((t + k * 6) % 24) * 0.5, 13 + k % 2 * 3 + u * 4, art[4], 2);
    }
    if (p > 0.8) spark(12, 13, 2.2, C("ff96b0"), WHITE);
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
return spleen_organ_hi;
},
function(){
const chonmage_hi = (() => {
  // 凛々しいちょんまげ　12fps・48コマ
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

  const VX = 35, VY = 33, Z = 2.26;
  const skin = ramp("7a4438 9c5a4a d08a6c eeb08a ffd0a8 ffe6cc fff2e2");
  const shaved = ramp("4a5478 62657f 7c84a4 9298b0 aeb6cc c4cbdc dce2ee");
  const hair = ramp("08060e 141020 221b34 2e2440 4a3a62 6c5a8a 9886b8");
  const kimono = ramp("0e1a4a 1e3a7a 2450a0 2a63c0 3f95e8");
  const cord = ramp("8f88a4 b8b0c4 ddd6e4 f6f1f0 fffefd");
  const OUT = C("251728");
  const strand = (x, y) => (vn(x * 0.12 + y * 0.05, y * 0.75 - x * 0.2) - 0.5) * 0.3;
  const stubble = (x, y) => (h2(x, y) > 0.83 ? -0.2 : (h2(y, x) - 0.5) * 0.06);
  const head = bake(() => {
    seg(34, 46, 36, 56, 8, 9, mat(skin, skinT, -0.12));
  });
  const robe = bake(() => {
    poly([[20, 56], [31, 52], [38, 60], [45, 51], [55, 55], [61, 64], [13, 64]], mat(kimono, weave), [62, 68, 18, 50]);
    for (let x = 17; x < 58; x += 5) for (let y = 59; y < 63; y += 4) if (Math.abs(x - 38) > 7) { line(x - 1, y, x + 1, y, kimono[4]); line(x, y - 1, x, y + 1, kimono[4]); }
    seg(30, 53, 39, 63, 1.6, 1.6, mat(cord, weave, 0.1)); seg(46, 52, 38, 63, 1.6, 1.6, mat(cord, weave, 0.02));
    line(31.4, 52.4, 39.4, 61.4, cord[1]); line(44.6, 52, 38.6, 61, cord[1]);
  });
  const face = bake(() => {
    ell(34, 33, 18, 19, mat(skin, skinT, 0.04));
    poly([[18, 30], [14, 38], [11, 42], [16, 43], [17, 49], [22, 54], [28, 55], [32, 54], [34, 40]], mat(skin, skinT, 0.02), [30, 62, 12, 30]);
    // 月代
    ell(34, 33, 18, 19, (nx, ny, x, y) => {
      const ux = 34 + nx * 18, uy = 33 + ny * 19;
      if (uy > 24 + (ux > 40 ? (ux - 40) * 0.6 : 0)) return 0;
      return tone(shaved, lum(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + stubble(x, y), x, y);
    });
    dot(28, 17, shaved[6], 5, 2); dot(26, 18.4, shaved[6], 3, 2);
    // 鬢と後ろ髪
    poly([[34, 22], [44, 22], [52, 28], [55, 36], [53, 45], [47, 51], [42, 48], [44, 40], [38, 34], [36, 40], [33, 40], [32, 28]], mat(hair, strand, 0.04), [54, 52, 36, 20]);
    for (const [a, b, c, d, e, f, k] of [[36, 24, 48, 27, 52, 40, 5], [35, 28, 44, 30, 48, 46, 4], [38, 23, 50, 25, 54, 36, 4], [34, 30, 40, 31, 45, 38, 5], [33, 33, 36, 33, 35, 39, 4]]) qline(a, b, c, d, e, f, hair[k]);
    // 耳
    ell(38, 38, 4.4, 5.7, skin[1]);
    ell(38, 38, 3.8, 5.1, mat(skin, skinT, 0.06));
    qline(39.4, 34.6, 34.8, 37, 38, 41.6, skin[1]); qline(38.6, 37, 40.4, 39, 38.6, 40, skin[2]);
    // 眉と目
    seg(17, 29, 27, 27, 1.2, 1.9, hair[0]); line(19, 28, 27, 26, hair[4]);
    qline(18.6, 34, 22, 31.6, 25.8, 33, OUT); qline(19, 33.4, 22, 31, 25.4, 32.4, OUT);
    ell(22.2, 35, 2.8, 1.8, cord[4]);
    ell(21.8, 35, 1.5, 1.8, OUT); dot(21.2, 34.2, WHITE, 2);
    line(19.6, 37, 24.6, 36.8, skin[2]);
    // 鼻と口
    line(12.8, 41.6, 14.8, 41.8, skin[1]); qline(13.8, 40, 15.8, 40.4, 15.6, 42, skin[2]);
    qline(17, 47, 20, 47.2, 23, 45.6, C("6e0f1e")); line(18, 48.2, 21, 48.2, C("d08a6c"));
    ell(28.6, 41, 2.6, 1.3, (nx, ny, x, y) => ((x + y) & 1 || nx * nx + ny * ny < 0.3 ? C("ff96b0") : 0));
  });

  function render(t) {
    const u = t % 24;
    const hop = [0, 0, 0, 0, 0, 0, 0, 0, 1, -2, -4, -5, -4, -2, 0, 1, 0, -1, 0, 0, 0, 0, 0, 0][u];
    stamp(head, 0, 0); stamp(robe, 0, 0); stamp(face, 0, 0);
    const y0 = hop;
    part(() => {
      seg(49, 24, 48, 13 + y0 * 0.5, 3.6, 2.8, mat(hair, strand, 0.02));
      line(47, 23, 46.4, 14 + y0 * 0.5, hair[4]);
    });
    part(() => {
      curve(47, 11 + y0 * 0.6, 37, 5 + y0, 25, 10 + y0, 2.8, 3.4, mat(hair, strand, 0.06), 14);
      ell(23, 11 + y0, 3.4, 3.6, mat(hair, strand, -0.02));
    });
    qline(44, 9 + y0 * 0.7, 36, 5 + y0, 25, 9 + y0, hair[5]);
    qline(43, 10.6 + y0 * 0.7, 36, 7.4 + y0, 26, 11 + y0, hair[4]);
    qline(42, 12 + y0 * 0.7, 36, 9.6 + y0, 27, 13 + y0, hair[1]);
    ell(22.6, 11.4 + y0, 1.8, 2, hair[2]); dot(22.4, 11.2 + y0, hair[5], 2);
    // 艶
    const gl = (t * 1.5) % 40;
    for (let k = 0; k < 6; k++) {
      const v = (gl + k * 0.7) / 40;
      if (v < 1) {
        const q = 1 - v;
        fx(q * q * 26 + 2 * q * v * 36 + v * v * 46, q * q * (9 + y0) + 2 * q * v * (6 + y0) + v * v * (10 + y0), k > 1 && k < 4 ? WHITE : shaved[5], 2);
      }
    }
    // 元結
    part(() => {
      seg(45, 9 + y0 * 0.6, 51, 16 + y0 * 0.5, 2, 2, mat(cord, null, 0.05));
      for (let k = 0; k < 4; k++) line(45.4 + k * 1.5, 11 + y0 * 0.6 + k * 1.6, 47.4 + k * 1.5, 8.6 + y0 * 0.6 + k * 1.6, cord[1]);
    });
    seg(47.6, 11.6 + y0 * 0.55, 49.4, 13.6 + y0 * 0.55, 0.7, 0.7, C("d02432"));
    if (hop <= -4) { spark(12, 10, 3, C("ffcb3d"), WHITE); spark(58, 9, 2.2, C("ffcb3d"), WHITE); }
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
return chonmage_hi;
},
function(){
const finger_gun_hi = (() => {
  // 指鉄砲のポーズ　12fps・48コマ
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

  const VX = 34, VY = 36, Z = 2.24;
  const skin = ramp("7a3a34 9c5a4a c07860 d08a6c eeb08a ffd0a8 ffe6cc");
  const nail = ramp("a83a62 e0608a ff96b0 ffc6d4 ffe6ee");
  const coat = ramp("0e1a4a 1e3a7a 2a63c0 3f95e8 7cc4ff");
  const cuff = ramp("8f88a4 b8b0c4 ddd6e4 f6f1f0 fffefd");
  const gold = ramp("8a5412 cf8d1e ffcb3d ffe680 fff9d0");

  function render(t) {
    const u = t % 24;
    const kick = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, -7, -8, -6, -4, -3, -1, 0, 1, 0, 0, 0][u];
    const k2 = Math.round(kick * 0.4);
    part(() => {
      seg(53, 51, 56, 55, 9, 8, mat(coat, weave));
      qline(47, 56, 53, 60, 60, 62, coat[1]); qline(49, 47, 56, 46, 62, 52, coat[3]);
      dot(58, 58, gold[2], 4); dot(57.6, 57.6, gold[4], 2);
    });
    part(() => {
      seg(49, 53 + k2, 55, 45 + k2, 3.4, 3.4, mat(cuff, weave, 0.04));
      line(49.6, 54.6 + k2, 56.8, 45.4 + k2, cuff[1]);
    });
    part(() => curve(42, 36 + k2, 46, 20 + k2, 40, 7 + k2, 6, 3.8, mat(skin, skinT), 14));
    part(() => ell(40, 9 + k2, 2.4, 3.2, mat(nail, null, 0.08)));
    dot(39.2, 7.8 + k2, WHITE, 2, 4);
    qline(40, 20 + k2, 43.6, 18.6 + k2, 47, 20.4 + k2, skin[2]);
    qline(40.4, 21.6 + k2, 43.6, 20.4 + k2, 46.4, 21.8 + k2, skin[5]);
    part(() => {
      ell(41, 40 + k2, 14, 12.5, mat(skin, skinT, 0.02));
      seg(44, 44 + k2, 52, 50 + k2, 8, 7, mat(skin, skinT, -0.04));
    });
    qline(44, 31 + k2, 49, 36 + k2, 50, 44 + k2, skin[2]);
    // 曲げた指
    for (let i = 2; i >= 0; i--) {
      const x = 30 + i * 4, y = 44 + i * 6 + k2;
      part(() => seg(x, y, x + 12, y + 1, 3.6 - i * 0.2, 3.4, mat(skin, skinT, 0.04)));
      ell(x - 0.6, y - 0.6, 1.8, 1.5, mat(nail, null, 0.14));
      qline(x + 5, y - 2.6, x + 5.8, y, x + 5, y + 2.6, skin[2]);
    }
    // 人差し指
    part(() => curve(38, 35 + k2, 26, 33 + k2, 14, 40 + kick, 5, 6, mat(skin, skinT, 0.06), 14));
    part(() => ell(13, 40 + kick, 6.4, 6.4, mat(skin, skinT, 0.08)));
    part(() => ell(11.5, 38.5 + kick, 3.7, 3.1, mat(nail, null, 0.12)));
    dot(10.2, 37.2 + kick, WHITE, 4, 3);
    qline(9, 43 + kick, 12.6, 46 + kick, 17, 44.6 + kick, skin[2]);
    for (const [a, c] of [[0, 2], [1.4, 5]]) qline(23 + a, 32 + kick * 0.5, 22 + a, 37 + kick * 0.5, 24 + a, 42 + kick * 0.5, skin[c]);
    qline(35, 31 + k2, 33, 35 + k2, 35, 39 + k2, skin[2]);
    if (u >= 13 && u < 21) {
      const r = u < 15 ? 5.4 : u < 18 ? 4 : 2;
      spark(11, 17 - (u - 13), r, gold[2], gold[4]);
      if (u < 18) {
        for (const [dx, dy] of [[-7, -6], [8, -5], [-8, 6], [9, 5]]) {
          const m = 1 + (u - 13) * 0.2;
          spark(11 + dx * m, 18 + dy * m, 1, C("ff9c32"), gold[4]);
        }
      }
    } else {
      for (let i = 0; i < 3; i++) { fx(5.4 + i * 0.7, 28.4 + i * 0.7, gold[2], 2); fx(13, 25.4 + i * 0.8, gold[2], 2); }
      fx(5, 36, u % 8 < 4 ? gold[2] : C("ff9c32"), 3);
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
return finger_gun_hi;
}
]);
