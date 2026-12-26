window.pixelBatch("5011-hi",[
function(){
const heart_eyes_hi = (() => {
  // ハートになった両目　12fps・48コマ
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

  const VX = 33.5, VY = 34, Z = 2.3;
  const pink = ramp("6e1440 a83a62 cc4a76 e0608a ff7ea2 ff96b0 ffc6d4");
  const white = ramp("b8b0c4 d4cede e8e3ee f6f1f0 fffefd");
  const brow = ramp("2e1608 4a2418 7a3f22 a8602c");
  const lash = ramp("08060e 141020 2e2440 4a3a62");
  const skinLine = C("9c5a4a"), skinSoft = C("d08a6c");

  function heart(cx, cy, r, m) {
    const px = X(cx), py = Y(cy), a = r * Z;
    for (let y = Math.floor(py - a * 1.4); y <= py + a * 1.5; y++) {
      for (let x = Math.floor(px - a * 1.4); x <= px + a * 1.4; x++) {
        const hx = (x + 0.5 - px) / a, hy = (py - y - 0.5) / a + 0.1, q = hx * hx + hy * hy - 1;
        if (q * q * q - hx * hx * hy * hy * hy > 0) continue;
        let v = 0.55 - hx * 0.28 + hy * 0.25;
        if (q > -0.35 && hx > 0.2 && hy < 0.2) v += 0.16;
        put(x, y, tone(m, v, x, y));
      }
    }
  }
  const eyes = [-1, 1].map(side => {
    const cx = 33.5 + side * 14.5;
    const open = x => Math.max(0, 1 - Math.pow((x - cx) / 13.5, 2));
    const top = x => 33 - 12.5 * Math.pow(open(x), 0.6), bot = x => 33 + 11.5 * Math.pow(open(x), 0.7);
    const sclera = bake(() => {
      box(cx - 13.5, 19, 27, 27, (x, y, i, j) => {
        if (y < top(x) || y > bot(x)) return 0;
        const d = y - top(x);
        return tone(white, d < 4 ? 0.15 + d * 0.11 : 0.95 - Math.pow((x - cx) / 14, 2) * 0.4, i, j);
      });
    });
    const lashes = bake(() => {
      for (let x = cx - 13; x < cx + 13; x++) seg(x, top(x), x + 1, top(x + 1), 0.9, 0.9, lash[1]);
      seg(cx + side * 12, 29, cx + side * 17, 25, 1.4, 0.3, mat(lash));
      seg(cx + side * 10, 24, cx + side * 14, 19, 1.3, 0.3, mat(lash));
      seg(cx + side * 6, 22, cx + side * 8, 17, 1.1, 0.3, mat(lash));
      seg(cx + side * 1, 21, cx + side * 2, 17.4, 0.9, 0.3, mat(lash));
      for (let x = cx - 9; x < cx + 9; x += 2) line(x, top(x) - 0.6, x + 1.4, top(x + 1.4) - 0.6, lash[3]);
      qline(cx - 11, 19, cx, 14.6, cx + 11, 19, skinSoft);
      for (let x = cx - 10; x < cx + 10; x += 1) line(x, bot(x) + 0.3, x + 1, bot(x + 1) + 0.3, skinSoft);
      for (let i = -2; i <= 2; i++) line(cx + i * 3.4, bot(cx + i * 3.4) + 0.4, cx + i * 4, bot(cx + i * 3.4) + 2.2, lash[2]);
      qline(cx - 8, 46, cx, 48.4, cx + 8, 46, skinLine);
    });
    return { side, cx, sclera, lashes };
  });

  function render(t) {
    const u = t % 24;
    const beat = [2, 3, 2, 1, 0, 1, 2, 2, 1, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0, 0, 0, 1, 1][u];
    const s = 5.7 + beat * 0.5;
    for (const e of eyes) {
      const cx = e.cx, side = e.side;
      part(() => curve(cx + 11 * side, 14 - beat * 0.5, cx, 8 - beat * 0.5, cx - 10 * side, 15 - beat * 0.5, 1.2, 2, mat(brow, grain), 14));
      qline(cx + 9 * side, 12.4 - beat * 0.5, cx, 9 - beat * 0.5, cx - 8 * side, 13.6 - beat * 0.5, brow[3]);
      stamp(e.sclera, 0, 0);
      part(() => heart(cx, 33.5, s, pink));
      heart(cx, 33.8, s * 0.55, ramp("8c2452 a83a62 e0608a ff96b0"));
      ell(cx - 3.6, 30, 1.9, 1.9, WHITE);
      dot(cx - 1.4, 32.4, WHITE, 3); ell(cx + 3.8, 36.6, 1, 1, C("ffe6ee"));
      stamp(e.lashes, 0, 0);
      for (let i = 0; i < 4; i++) {
        const col = beat > 1 ? pink[3] : pink[5];
        seg(cx - 7 + i * 4, 52, cx - 9 + i * 4, 55, 0.8, 0.5, col);
      }
    }
    for (let k = 0; k < 6; k++) {
      const v = (t + k * 8) % 24;
      const x = [8, 58, 30, 38, 16, 52][k] + Math.sin(v / 4 + k) * 2, y = [18, 20, 14, 52, 62, 62][k] - v * 0.45;
      if (v < 8) spark(x, y, 1.2, pink[5], WHITE);
      else if (v < 18) {
        const px = Math.round(X(x)), py = Math.round(Y(y));
        ["0110110", "1221111", "1211111", "0111110", "0011100", "0001000"].forEach((row, j) => {
          for (let i = 0; i < row.length; i++) if (row[i] !== "0") post.push([px + i - 2, py + j, row[i] === "2" ? pink[6] : pink[3 + (j < 3 ? 1 : 0)], 1, 1]);
        });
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
return heart_eyes_hi;
},
function(){
const crookes_tube_hi = (() => {
  // クルックス管の陰極線　12fps・48コマ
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

  const VX = 32, VY = 34, Z = 2.24;
  const tube = ramp("0c2c22 12402f 195a3a 1f6b43 2a8a4e 35a257 4cbc60 6fd36a c4f59a");
  const brass = ramp("4a2804 8a5412 cf8d1e ffcb3d ffe680");
  const wood = ramp("2e1608 4a2418 7a3f22 a8602c d08c45 ecbb72");
  const steel = ramp("23243a 3b3a55 62657f 9298b0 c4cbdc eef3fb");
  const OUT = C("251728");
  const outline = [[5, 24], [14, 23], [20, 22], [26, 20], [32, 15.6], [38, 11], [43, 9], [48, 8], [53, 8.8], [57, 11], [60.4, 15], [62, 19], [63, 23.6], [63, 28], [62, 33], [60, 38], [56.4, 41.6], [52, 44], [47, 45], [42, 44], [35, 40], [28, 36], [21, 34], [14, 33], [5, 32]];
  const stand = bake(() => {
    seg(21, 36, 24, 55, 2.2, 2.2, mat(brass, metal));
    seg(48, 40, 45, 55, 2.2, 2.2, mat(brass, metal, -0.04));
    poly([[14, 55], [54, 55], [58, 62], [10, 62]], mat(wood, grain, 0.06), [45, 66, 28, 50]);
    box(10, 62, 48.6, 3.4, mat(wood, grain, -0.24), [30, 70, 30, 56]);
    line(14.4, 55.4, 54, 55.4, wood[5]); line(10.4, 62.2, 58.4, 62.2, wood[4]);
    for (const x of [24, 45]) { ell(x, 55.6, 3.4, 1.6, mat(brass, null, 0.1)); }
    dot(16, 59.6, brass[3], 3); dot(52, 59.6, brass[3], 3);
  });
  const metalParts = bake(() => {
    box(3, 23, 6, 11, mat(steel, metal), [6, 37, 6, 20]);
    for (const y of [25.6, 28.4, 31.2]) line(3.2, y, 8.8, y, steel[1]);
    ell(12, 28, 2.4, 4, mat(steel, metal, 0.1));
  });
  const cross = bake(() => {
    seg(37, 34, 37, 40, 0.8, 0.8, mat(steel, null, -0.1));
    poly([[35, 20], [39, 20], [39, 25], [43, 25], [43, 30], [39, 30], [39, 35], [35, 35], [35, 30], [31, 30], [31, 25], [35, 25]], mat(steel, metal), [43, 38, 31, 19]);
    line(35.4, 20.6, 38.6, 20.6, steel[5]); line(31.4, 25.6, 35, 25.6, steel[5]); line(35.4, 21, 35.4, 25, steel[5]);
    dot(37, 27.6, steel[1], 3); dot(36.6, 27.2, steel[5]);
  });

  function render(t) {
    const fl = [0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0][t % 12];
    stamp(stand, 0, 0);
    part(() => poly(outline, (x, y, i, j) => {
      const d = Math.hypot(x - 54, y - 26);
      let v = 0.86 - d * 0.022 + (y < 27 ? 0.04 : -0.08) + (fl ? 0.1 : 0) + (vn(i * 0.14 + t * 0.4, j * 0.14) - 0.5) * 0.14;
      return tone(tube, cl(v, 0.02, 0.9), i, j);
    }));
    // 陰極線
    for (const [ex, ey] of [[53, 12], [61, 22], [61, 33], [52, 41]]) {
      for (let k = 0; k < 90; k++) {
        const u = k / 90, x = 12 + (ex - 12) * u, y = 28 + (ey - 28) * u, m = ((k - t * 2) % 14 + 14) % 14;
        if (m < 3) dot(x, y, tube[8]);
        else if ((k + t) % 2 === 0 || fl) dot(x, y, tube[fl ? 8 : 7]);
      }
    }
    // 十字の影
    poly([[52, 17], [57, 16], [57, 23], [61, 23], [61, 30], [57, 30], [57, 37], [52, 38], [52, 30], [48, 30], [48, 23], [52, 23]], mat(tube, speck, fl ? -0.34 : -0.42), null);
    stamp(cross, 0, 0);
    // ガラスの縁と反射
    for (let i = 0; i < outline.length - 1; i++) line(outline[i][0], outline[i][1], outline[i + 1][0], outline[i + 1][1], C(i < 9 ? "c8ecff" : "5a9ac8"));
    curve(40, 13.6, 49, 8.6, 57, 14.6, 0.7, 0.4, C("c8ecff"));
    curve(9, 25, 19, 25, 30, 19.6, 0.5, 0.4, C("c8ecff"));
    qline(20, 33, 30, 36, 40, 42, C("7cc4ff"));
    dot(59.4, 17, WHITE, 3); dot(60.4, 19.4, WHITE, 2); dot(44, 11, WHITE, 4, 2);
    stamp(metalParts, 0, 0);
    part(() => curve(3, 28, 0, 46, 14, 57, 0.9, 0.9, mat(ramp("6e0f1e a3162a d02432 ff6a58")), 16));
    part(() => curve(37, 40, 38, 50, 34, 57, 0.9, 0.9, mat(ramp("141020 2e2440 4a3a62 6c5a8a")), 12));
    if (fl) { spark(12, 28, 2.2, tube[8], WHITE); fx(46, 4, tube[7], 3); fx(62, 10, tube[7], 3); fx(64, 40, tube[6], 3); }
    else spark(12, 28, 1.2, tube[7], tube[8]);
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
return crookes_tube_hi;
},
function(){
const leyden_jar_hi = (() => {
  // ライデン瓶　12fps・48コマ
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

  const VX = 33.5, VY = 33, Z = 2.3;
  const glass = ramp("2a63c0 4f9ad8 7cc4ff a8dcff c8ecff eef9ff");
  const foil = ramp("4a2804 7a480e 8a5412 b87a18 cf8d1e ffcb3d ffe680 fff9d0");
  const wood = ramp("2e1608 4a2418 7a3f22 a8602c d08c45 ecbb72");
  const OUT = C("251728");
  // しわのある金属箔
  const crinkle = (x, y) => (vn(x * 0.16 + vn(x * 0.07, y * 0.07) * 4, y * 0.16) - 0.5) * 0.34 + (h2(x, y) - 0.5) * 0.07;
  const jar = bake(() => {
    ell(33.5, 61, 17, 4.2, mat(glass, null, -0.2));
    cyl(16.6, 26, 33.8, 35, mat(glass, speck, 0.04));
    ell(33.5, 26, 17, 5.2, mat(glass, null, 0.12));
    ell(33.5, 26, 14, 3.8, mat(glass, null, -0.2));
    cyl(17, 36, 33, 25, mat(foil, crinkle));
    ell(33.5, 60, 16.5, 3.5, mat(foil, crinkle, -0.14));
    cyl(17, 36, 33, 24, mat(foil, crinkle));
    for (let k = 0; k < 16; k++) {
      const x = 20 + (k * 11) % 27, y = 39 + (k * 7) % 19;
      line(x, y, x + 2.4, y - 1.2, foil[k % 2 ? 7 : 2]); line(x + 0.4, y + 0.4, x + 2.8, y - 0.8, foil[k % 2 ? 2 : 6]);
    }
    qline(17, 36, 33.5, 38.4, 50, 36, foil[1]);
    seg(21.4, 28, 21.4, 34, 0.75, 0.75, WHITE); seg(21.4, 39, 21.4, 56, 0.7, 0.7, foil[7]);
    line(23.6, 29, 23.6, 34, WHITE); line(46.6, 29, 46.6, 34, glass[5]);
  });
  const top = bake(() => {
    cyl(21, 19, 26, 7, mat(wood, vgrain));
    ell(33.5, 25, 13, 2.2, mat(wood, grain, -0.14));
    ell(33.5, 19, 12.8, 3.1, mat(wood, grain, 0.2));
    qline(21.4, 19.4, 33.5, 23.6, 45.6, 19.4, wood[5]);
    cyl(32, 10, 4, 10, mat(foil, metal));
    ell(33.5, 17, 4.2, 2, mat(foil, null, -0.04));
    ell(33.5, 8, 6.7, 6.7, mat(foil, speck, 0.02));
    qline(27.6, 8.6, 33.5, 11.4, 39.4, 8.6, foil[2]);
    ell(31.2, 5.6, 1.7, 1.5, foil[7]); dot(30.8, 5.2, WHITE, 3);
  });

  function render(t) {
    const u = t % 16, zap = u < 6;
    stamp(jar, 0, 0);
    qline(17.6, 35.6, 33, 40.4, 49.6, 35.6, glass[u < 8 ? 5 : 2]);
    if (u < 8) qline(18, 26, 33.5, 33.6, 49, 26, WHITE);
    stamp(top, 0, 0);
    if (zap) {
      for (const s of [-1, 1]) {
        let x = 33.5 + s * 8, y = 8;
        for (let k = 0; k < 4; k++) {
          const nx = x + s * (4 + (k % 2)), ny = y + ((k + (t >> 1)) % 2 ? -3 : 4) + k;
          const mx = (x + nx) / 2 + (h2(k, t) - 0.5) * 2, my = (y + ny) / 2 + (h2(t, k) - 0.5) * 2;
          for (const [ax, ay, bx, by] of [[x, y, mx, my], [mx, my, nx, ny]]) {
            for (let i = 0; i <= 8; i++) {
              const px = ax + (bx - ax) * i / 8, py = ay + (by - ay) * i / 8;
              fx(px, py + 0.8, glass[1], 2); fx(px, py, k < 2 ? WHITE : glass[3], 2);
            }
          }
          if (k === 1) for (let i = 0; i < 6; i++) fx(mx + s * i * 0.5, my + i * 0.8, glass[3], 1);
          x = nx; y = ny;
        }
        spark(x, y, 2.2, glass[1], WHITE);
      }
      for (let y = 30; y < 60; y += 4) { fx(14, y + (u % 3), glass[2], 2); fx(53, y + 2 - (u % 3), glass[2], 2); }
    } else {
      spark(44, 4, u % 4 < 2 ? 2 : 1, glass[2], WHITE);
      spark(20, 12, u % 4 < 2 ? 1 : 2, glass[2], WHITE);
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
return leyden_jar_hi;
},
function(){
const voltaic_pile_hi = (() => {
  // ボルタの電堆　12fps・48コマ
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

  const VX = 33.5, VY = 33, Z = 2.34;
  const wood = ramp("2e1608 4a2418 7a3f22 a8602c d08c45 ecbb72");
  const copper = ramp("5a2410 8a3a18 b8431c d8641e f47a24 ff9c32 ffcf6a");
  const zinc = ramp("3b3a55 62657f 9298b0 aeb6cc c4cbdc eef3fb ffffff");
  const felt = ramp("7a6a78 a89aa8 b8b0c4 d8b890 ecbb72 ffe6cc");
  const gold = ramp("4a2804 8a5412 cf8d1e ffcb3d ffe680 fff9d0");
  const glow = ramp("cf8d1e ffcb3d ffe680 fff6c0 ffffff");
  const red = ramp("4a0614 6e0f1e a3162a d02432 ff6a58");
  const black = ramp("08060e 141020 2e2440 4a3a62 6c5a8a");
  const wet = (x, y) => (((x + y) & 3) === 0 ? -0.16 : 0) + (h2(x, y) - 0.5) * 0.16;
  const wires = bake(() => {
    curve(30, 7, 58, -1, 58, 25, 1.2, 1.2, mat(red), 18);
    seg(58, 25, 55, 31, 1.2, 1.2, mat(red));
    curve(38, 55, 62, 62, 56, 41, 1.2, 1.2, mat(black), 18);
  });
  const base = bake(() => {
    cyl(8.6, 57, 40, 5, mat(wood, vgrain));
    ell(28.6, 62, 20, 2.6, mat(wood, grain, -0.2));
    cyl(8.6, 57, 40, 5, mat(wood, vgrain));
    ell(28.6, 57, 20, 3.4, mat(wood, grain, 0.16));
    qline(9, 57.6, 28.6, 62, 48.4, 57.6, wood[5]);
  });
  const posts = bake(() => {
    for (const x of [10, 45]) {
      cyl(x, 9, 3, 48, mat(wood, vgrain, x > 20 ? -0.08 : 0.04));
      for (const y of [12, 54]) { box(x - 0.4, y, 3.8, 1.6, mat(gold, null), [x + 4, y, x, y]); }
    }
  });
  const cap = bake(() => {
    cyl(8.6, 8, 40, 3, mat(wood, vgrain));
    ell(28.6, 8, 20, 3, mat(wood, grain, 0.14));
    qline(9, 8.6, 28.6, 12.6, 48.4, 8.6, wood[5]);
    ell(29, 6, 4.2, 2.5, mat(gold, speck));
    dot(27.6, 5, WHITE, 3, 2);
  });

  function render(t) {
    const lit = Math.floor(t / 3) % 8;
    stamp(wires, 0, 0); stamp(base, 0, 0);
    for (let k = 0; k < 11; k++) {
      const y = 52 - k * 4, type = k % 3, r = type === 2 ? 14 : 16;
      const on = Math.floor(k * 8 / 11) === lit;
      const m = on ? glow : type === 0 ? copper : type === 1 ? zinc : felt;
      const tx = type === 2 ? wet : metal;
      part(() => {
        cyl(28.6 - r, y, r * 2, 3, mat(m, tx, -0.04));
        ell(28.6, y + 3, r - 0.2, 2.2, mat(m, tx, -0.14));
        cyl(28.6 - r, y, r * 2, 3, mat(m, tx, -0.04));
        ell(28.6, y, r, 2.6, mat(m, tx, 0.1));
        qline(28.6 - r + 1, y + 0.6, 28.6, y + 4, 28.6 + r - 1, y + 0.6, m[type === 2 ? 3 : 14]);
      });
      if (on) { fx(9, y + 1, gold[3], 3, 2); fx(7, y + 1, gold[4], 2); fx(47.4, y + 1, gold[3], 3, 2); fx(49.6, y + 1, gold[4], 2); }
    }
    stamp(posts, 0, 0); stamp(cap, 0, 0);
    part(() => {
      ell(55, 31, 2.7, 2.7, mat(gold, speck)); ell(56, 41, 2.7, 2.7, mat(gold, speck));
    });
    dot(54, 30, WHITE, 2); dot(55, 40, WHITE, 2);
    const u = t % 12;
    if (u < 6) {
      const pts = [[55, 33.4], [57, 35], [54, 37], [56, 39]];
      for (let k = 0; k < 3; k++) for (let i = 0; i <= 6; i++) {
        const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * i / 6, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * i / 6;
        fx(x, y, WHITE, 2); fx(x + 0.9, y, C("7cc4ff"), 2);
      }
      spark(56, 36, u < 3 ? 6 : 4, C("3f95e8"), WHITE);
    } else spark(56, 36, 1.2, C("7cc4ff"), WHITE);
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
return voltaic_pile_hi;
},
function(){
const chladni_plate_hi = (() => {
  // クラドニ図形の振動板　12fps・48コマ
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

  const VX = 36.5, VY = 34, Z = 2.2;
  const plate = ramp("08060e 100c1a 171226 1f1a32 2e2846 4a3a62 6c5a8a");
  const steel = ramp("141020 3b3a55 62657f 9298b0 c4cbdc eef3fb");
  const wood = ramp("2e1608 4a2418 7a3f22 a8602c d08c45 ecbb72");
  const sand = [C("d08c45"), C("ecbb72"), C("ffe6cc"), C("fffefd")];
  const OUT = C("251728");
  const body = bake(() => {
    cyl(26, 53, 7, 8, mat(steel, metal));
    ell(29.5, 61, 13, 3.6, mat(steel, metal, -0.1));
    ell(29.5, 60, 11, 2.4, mat(steel, metal, 0.1));
    box(5, 52, 50, 3, mat(steel, metal, -0.24), [30, 60, 30, 46]);
    box(5, 4, 50, 48, mat(plate, metal), [66, 74, -6, -8]);
    line(5.6, 4.6, 54, 4.6, plate[6]); line(5.6, 4.6, 5.6, 51, plate[5]);
    qline(8, 22, 14, 10, 30, 7, plate[5]); qline(8, 26, 12, 17, 18, 13, plate[4]);
    for (const [x, y] of [[7.4, 6.4], [52.6, 6.4], [7.4, 49.6], [52.6, 49.6]]) { ell(x, y, 1.2, 1.2, mat(steel)); dot(x, y, steel[1], 2); }
  });
  // 二つの節線模様を先に求める
  const figures = [[3, 5], [1, 4]].map(([n, m]) => {
    const val = (u, v) => Math.cos(n * Math.PI * u) * Math.cos(m * Math.PI * v) - Math.cos(m * Math.PI * u) * Math.cos(n * Math.PI * v);
    const grains = [], loose = [];
    for (let j = 0; j < 97; j++) {
      for (let i = 0; i < 98; i++) {
        const x = 8.6 + i * 0.44, y = 7.6 + j * 0.425, u = (x - 8) / 43, v = (y - 7) / 43;
        const w = val(u, v), gx = (val(u + 0.01, v) - w) / 0.01, gy = (val(u, v + 0.01) - w) / 0.01;
        const dist = Math.abs(w) / (Math.hypot(gx, gy) + 0.6) * 43, h = (h2(i * 3, j * 7) * 100) | 0;
        if (dist < 0.85) grains.push([x, y, h]);
        else if (dist < 2.2 && h < 6) loose.push([x, y, h]);
      }
    }
    return { grains, loose };
  });
  const still = figures.map(fg => bake(() => {
    for (const [x, y, h] of fg.grains) dot(x, y, sand[h < 14 ? 0 : h < 40 ? 1 : h < 75 ? 2 : 3]);
  }, true));

  function render(t) {
    const stroke = Math.round(Math.sin(t / N * TAU * 6) * 6);
    stamp(body, 0, 0);
    let k = 0, jump = 0;
    if (t >= 20 && t < 28) { jump = Math.sin((t - 20) / 8 * Math.PI); k = t < 24 ? 0 : 1; }
    else if (t >= 28 && t < 44) k = 1;
    else if (t >= 44) { jump = Math.sin((t - 44) / 4 * Math.PI) || 0.2; k = t < 46 ? 1 : 0; }
    if (jump > 0.3) {
      for (const [x, y, h] of figures[k].grains) {
        if (!(h % 3)) continue;
        const ox = ((h + t * 3) % 7) - 3, oy = ((h * 3 + t * 5) % 7) - 3;
        fx(x + ox * jump, y + oy * jump - jump * 2, sand[h % 2 ? 2 : 1], 1 + (h % 2));
      }
    } else {
      stamp(still[k], 0, 0);
      for (const [x, y, h] of figures[k].loose) dot(x, y - ((t + h) % 6 < 2 ? 0.5 : 0), sand[h % 2]);
    }
    // 弓
    const by = 30 + stroke;
    part(() => {
      curve(62, by - 24, 68, by, 62, by + 24, 1.3, 1.3, mat(wood, vgrain, 0.04), 16);
    });
    part(() => { seg(57, by - 23, 57, by + 23, 0.8, 0.8, mat(ramp("b8b0c4 ddd6e4 f6f1f0 fffefd"))); });
    line(57.6, by - 22, 57.6, by + 22, C("b8b0c4"));
    part(() => {
      seg(57, by - 23, 62, by - 24, 1.2, 1.2, mat(wood));
      box(56, by + 20, 8, 5, mat(ramp("141020 2e1608 4a2418 7a3f22"), grain), [64, by + 26, 56, by + 19]);
      for (let i = 0; i < 3; i++) line(60.4 + i * 0.9, by + 17, 60.4 + i * 0.9, by + 20, C("cf8d1e"));
    });
    ell(59, by + 22.4, 1.2, 1.2, C("fffefd")); dot(58.8, by + 22.2, C("7cc4ff"), 2);
    if (Math.abs(stroke) < 5) {
      fx(55, by - 2, C("fff3a6"), 3); fx(54, by - 4, C("ffcb3d"), 2); fx(54, by + 2, C("ffcb3d"), 2); fx(53, by, C("fff3a6"), 2);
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
return chladni_plate_hi;
},
function(){
const stirling_engine_hi = (() => {
  // スターリングエンジン　12fps・48コマ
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

  const VX = 35, VY = 36, Z = 2.18;
  const wood = ramp("2e1608 4a2418 7a3f22 a8602c d08c45 ecbb72");
  const steel = ramp("23243a 3b3a55 62657f 9298b0 c4cbdc eef3fb ffffff");
  const brass = ramp("4a2804 8a5412 cf8d1e ffcb3d ffe680 fff9d0");
  const glass = ramp("2a63c0 3f95e8 7cc4ff a8dcff c8ecff eef9ff");
  const OUT = C("251728");
  const stand = bake(() => {
    poly([[5, 55], [63, 55], [66, 58], [2, 58]], mat(wood, grain, 0.14), [60, 62, 18, 50]);
    box(2, 58, 65, 6, mat(wood, grain, -0.08), [34, 70, 34, 52]);
    line(2.4, 58.2, 66.6, 58.2, wood[5]);
    for (const x of [6, 62]) { ell(x, 61, 1.2, 1.2, mat(brass)); }
    cyl(33, 33, 5, 23, mat(steel, metal));
    cyl(48, 28, 5, 28, mat(brass, metal));
    box(31, 53.4, 9, 2.6, mat(steel, metal, -0.1), [40, 56, 31, 53]);
    box(46, 53.4, 9, 2.6, mat(brass, metal, -0.1), [55, 56, 46, 53]);
  });
  const lamp = bake(() => {
    ell(16, 52, 7.2, 4.6, mat(glass, null, 0));
    ell(16, 53.4, 5.8, 2.8, mat(ramp("5a2890 8a50c0 b488e0 dcc0ff"), null));
    cyl(13, 45, 7, 4, mat(brass, metal));
    ell(16.5, 45, 3.5, 1, mat(brass, null, 0.2));
    qline(10, 51, 11, 48.6, 14, 48, WHITE); dot(11.6, 51.6, WHITE, 2);
  });

  function render(t) {
    const a = t / N * TAU * 3, fl = Math.round(Math.sin(t / N * TAU * 8) * 1.4);
    stamp(stand, 0, 0); stamp(lamp, 0, 0);
    part(() => {
      poly([[12, 45], [13, 40], [15, 37.4], [16 + fl, 33.6], [17.6, 38], [19, 41], [20, 45]], mat(ramp("d02432 f47a24 ff9c32"), null), [16, 33, 16, 45]);
      poly([[13.6, 45], [14, 41], [16 + fl * 0.7, 36.8], [17.4, 41], [18.4, 45]], mat(ramp("ff9c32 ffcb3d ffe680"), null), [16, 36, 16, 45]);
    });
    ell(16 + fl * 0.2, 43, 1.2, 2, C("fff9d0")); ell(16, 44.6, 2, 0.8, C("7cc4ff"));
    const dp = Math.round(Math.sin(a) * 4);
    part(() => {
      box(5, 23, 30, 11, mat(glass, null), [10, 40, 10, 20]);
      ell(6, 28, 3.2, 5.5, mat(glass, null, 0.02));
    });
    part(() => {
      box(13 + dp, 25, 12, 7, mat(steel, metal), [18, 35, 18, 22]);
      for (let i = 1; i < 4; i++) line(13 + dp + i * 3, 25.4, 13 + dp + i * 3, 31.6, steel[1]);
    });
    seg(25 + dp, 28, 34, 28, 0.8, 0.8, mat(steel));
    line(8, 24, 31, 24, WHITE); line(8, 25, 15, 25, WHITE); line(9, 32.6, 30, 32.6, glass[5]);
    part(() => {
      cyl(32, 21, 6, 15, mat(brass, metal));
      for (const y of [22.4, 33.6]) line(32.2, y, 37.8, y, brass[1]);
      for (const y of [23.6, 34.6]) line(32.2, y, 37.8, y, brass[4]);
    });
    const pp = Math.round(Math.cos(a) * 3);
    part(() => seg(38, 16 + pp, 36, 13, 1, 1, mat(steel)));
    // 弾み車
    const cx = 50, cy = 24, R = 15;
    part(() => {
      ell(cx, cy, R, R, (nx, ny, x, y) => {
        const r = Math.hypot(nx, ny);
        if (r < 0.72) return 0;
        const s = (r - 0.86) / 0.14, e = lum(nx / r * s, ny / r * s, Math.sqrt(Math.max(0, 1 - s * s)));
        return tone(brass, e * 0.8 - (nx + ny) * 0.14 + 0.08 + speck(x, y) * 0.5, x, y);
      });
    });
    part(() => {
      for (let k = 0; k < 5; k++) {
        const b = a + k * TAU / 5;
        seg(cx, cy, cx + Math.cos(b) * (R - 3.2), cy + Math.sin(b) * (R - 3.2), 1.2, 1.1, mat(brass, null, k === 0 ? 0.3 : -0.06));
      }
    });
    for (let k = 0; k < 8; k++) { const b = a + k * TAU / 8 + 0.3; dot(cx + Math.cos(b) * 12.9, cy + Math.sin(b) * 12.9, brass[1], 2); }
    const px1 = cx + Math.cos(a) * 6, py1 = cy + Math.sin(a) * 6;
    part(() => { ell(cx, cy, 3.8, 3.8, mat(brass)); ell(cx, cy, 1.6, 1.6, mat(steel)); });
    part(() => {
      cyl(24, 8 + pp, 10, 9, mat(steel, metal));
      ell(29, 8 + pp, 5, 1.4, mat(steel, null, 0.2));
    });
    part(() => {
      cyl(23, 13, 12, 8, mat(brass, metal));
      ell(29, 13, 6, 1.4, mat(brass, null, 0.2));
      for (const x of [24.4, 33.2]) dot(x, 19, brass[1], 2);
    });
    part(() => seg(30, 9 + pp, px1, py1, 1.2, 1.2, mat(steel, null, 0.1)));
    part(() => { ell(px1, py1, 2.1, 2.1, mat(steel)); ell(30, 9 + pp, 2.1, 2.1, mat(steel)); });
    dot(px1, py1, steel[1], 2); dot(30, 9 + pp, steel[1], 2);
    for (let k = 0; k < 3; k++) {
      const b = a - 0.35 - k * 0.14;
      for (const o of [0, Math.PI]) fx(cx + Math.cos(b + o) * (R + 2.2), cy + Math.sin(b + o) * (R + 2.2), steel[k ? 3 : 4], 2);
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
return stirling_engine_hi;
},
function(){
const stone_skipping_hi = (() => {
  // 水切り遊び　12fps・48コマ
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

  const VX = 33.5, VY = 37, Z = 2.2;
  const water = ramp("12245c 1e3a7a 2450a0 2a63c0 3584d8 3f95e8 5cacf4 7cc4ff");
  const rock = ramp("23243a 3b3a55 62657f 7c7f98 9298b0 c4cbdc eef3fb");
  const grass = ramp("0c2c22 12402f 1f6b43 35a257 6fd36a c4f59a");
  const foam = [C("ffffff"), C("c8ecff"), C("7cc4ff")];
  const OUT = C("251728");
  const pond = bake(() => {
    ell(33.5, 46, 31, 16, (nx, ny, x, y) => {
      const d = Math.hypot(nx, ny);
      let v = 0.52 + ny * 0.34 + (vn(x * 0.06, y * 0.3) - 0.5) * 0.26;
      if (d > 0.9) v = ny < 0 ? 0.1 : 0.32;
      else if (d > 0.82) v -= 0.14;
      return tone(water, v, x, y);
    });
    qline(6, 52, 16, 61, 36, 61.4, water[7]);
  });
  const bank = bake(() => {
    for (const [x0, y0, mx, my, x1, y1, m] of [[9, 56, 7, 47, 5, 43, 3], [11, 57, 11, 48, 13, 41, 4], [13, 58, 16, 52, 19, 50, 2], [8, 57, 5, 52, 2.6, 51, 2], [55, 56, 56, 50, 60, 47, 3], [57, 57, 60, 54, 63, 53, 2]]) {
      curve(x0, y0, mx, my, x1, y1, 1.3, 0.3, mat(grass, null, m * 0.07 - 0.14), 12);
      qline(x0, y0 - 1, mx, my - 0.6, x1, y1, grass[m + 1]);
    }
    ell(12, 58, 7.2, 3.8, mat(rock, stone, 0));
    ell(56, 57, 5.2, 3.2, mat(rock, stone, -0.08));
    ell(19, 60, 3, 1.8, mat(rock, stone, -0.04));
  });

  function render(t) {
    const q0 = t / N, g = (t + 28) % N;
    stamp(pond, 0, 0);
    for (let k = 0; k < 18; k++) {
      const x = 9 + (k * 17) % 46 + Math.sin(q0 * TAU * 2 + k) * 2, y = 35 + (k * 7) % 23;
      line(x, y, x + 2 + (k % 3), y, water[k % 3 ? 13 : 15]);
      line(x + 1, y + 0.6, x + 2 + (k % 2), y + 0.6, water[3]);
    }
    const hits = [[52, 47], [35, 43], [20, 39]], times = [8, 22, 34];
    hits.forEach(([hx, hy], k) => {
      const age = (g - times[k] + N) % N;
      if (age < 26) {
        const rx = 3 + age * 0.3;
        for (const [m, c] of [[1, age < 14 ? 0 : 1], [0.55, 1]]) {
          if (m < 1 && age < 5) continue;
          for (let a = 0; a < TAU; a += 0.045) {
            if (age > 18 && Math.floor(a * 5) % 2) continue;
            dot(hx + Math.cos(a) * rx * m, hy + Math.sin(a) * rx * m * 0.45, foam[c]);
            if (Math.sin(a) > 0) dot(hx + Math.cos(a) * rx * m, hy + Math.sin(a) * rx * m * 0.45 + 0.6, water[2]);
          }
        }
      }
      if (age < 6) {
        const h = [4, 7, 8, 7, 5, 3][age];
        for (let s = -2; s <= 2; s++) {
          const x = hx + s * (2 + age * 0.6), y = hy - h + Math.abs(s) * 2;
          fx(x, y, foam[0], 2, 3); fx(x, y + 1.2, foam[1], 2);
          if (!(s % 2)) fx(x, y + 2.2, foam[2], 1, 3);
          line(hx + s * 1.2, hy - 0.6, x, y + 3, foam[s % 2 ? 1 : 2]);
        }
      }
    });
    const path = [[0, 55, 22], [8, 52, 45], [22, 35, 41], [34, 20, 37], [48, 5, 30]];
    function pos(u) {
      u = ((u % N) + N) % N;
      let k = 0;
      while (k < 3 && u >= path[k + 1][0]) k++;
      const p = path[k], q = path[k + 1], s = (u - p[0]) / (q[0] - p[0]);
      const h = [0, 22, 17, 12][k];
      let x = p[1] + (q[1] - p[1]) * s, y = p[2] + (q[2] - p[2]) * s - Math.sin(s * Math.PI) * h;
      if (k === 0) { x = 55 - 3 * s; y = 20 + 25 * s * s; }
      return [x, y];
    }
    const [x, y] = pos(g);
    for (let k = 1; k <= 12; k++) {
      const [qx, qy] = pos(g - k * 0.5);
      if (Math.abs(qx - x) < 25) fx(qx + 2, qy, k < 6 ? foam[0] : foam[2], k < 6 ? 2 : 1);
    }
    part(() => ell(x, y, 8, 4.6, mat(rock, stone, 0.04)));
    qline(x - 6, y - 0.4, x - 4, y - 3.6, x + 1, y - 3.6, rock[6]);
    dot(x - 3, y - 2, WHITE, 3, 2); qline(x - 4, y + 2.6, x + 1, y + 3.6, x + 5, y + 1.6, rock[2]);
    line(x, y - 1, x + 4, y + 0.6, rock[2]);
    stamp(bank, 0, 0);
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
return stone_skipping_hi;
},
function(){
const hopscotch_hi = (() => {
  // けんけんぱの輪　12fps・48コマ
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

  const VX = 33.5, VY = 34.5, Z = 2.24;
  const road = ramp("23243a 3b3a55 4c4e6a 62657f 767a92 9298b0 b4bace");
  const chalk = [C("fffefd"), C("ddd6e4"), C("f6f1f0")];
  const gold = ramp("8a5412 cf8d1e ffcb3d ffe680 fff9d0");
  const pink = ramp("7a2450 a83a62 e0608a ff96b0 ffc6d4");
  const rock = ramp("23243a 3b3a55 62657f 9298b0 c4cbdc eef3fb");
  const stick = ramp("1e3a7a 3f95e8 7cc4ff c8ecff ffe6ee");
  const asphalt = (x, y) => (h2(x, y) > 0.93 ? 0.26 : h2(y, x) > 0.9 ? -0.18 : (h2(x + 7, y) - 0.5) * 0.12) + (vn(x * 0.05, y * 0.05) - 0.5) * 0.16;
  const ground = bake(() => {
    poly([[13, 3], [54, 3], [62, 63], [5, 63]], mat(road, asphalt), [34, -40, 34, 100]);
    box(5, 63, 57, 3, mat(road, asphalt, -0.3), [30, 80, 30, 40]);
    line(5.4, 63.2, 61.6, 63.2, road[5]);
    qline(16, 8, 20, 12, 18, 18, road[1]); line(18, 14, 22, 16, road[1]);
    qline(52, 34, 48, 38, 50, 44, road[1]); line(10, 58, 16, 61, road[1]);
  });
  const rings = [[[33.5, 54]], [[33.5, 40]], [[24, 26], [43, 26]], [[33.5, 13]]];
  const chalkTool = bake(() => {
    seg(50, 56, 56, 52, 1.9, 1.9, mat(stick, speck, 0.1));
    ell(50, 56, 1.4, 1.9, mat(stick, speck, 0.28));
    line(52.4, 53, 55, 51.2, WHITE);
    for (let i = 0; i < 9; i++) dot(45 + h2(i, 5) * 5, 56 + h2(5, i) * 3, stick[i % 2 ? 2 : 3]);
  });
  const marks = bake(() => {
    rings.forEach((g, k) => g.forEach(([cx, cy]) => {
      const rx = 8.8, ry = k === 3 ? 6.4 : 7.2;
      for (let a = 0; a < TAU; a += 0.035) {
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, i = Math.round(a * 29);
        if (h2(i, k) > 0.08) dot(x, y, chalk[h2(k, i) > 0.7 ? 1 : 0], 2);
        if (h2(i + 3, k) > 0.35) dot(x - Math.cos(a) * 0.9, y - Math.sin(a) * 0.9, chalk[1 + (i % 2)]);
      }
    }));
  }, true);

  function foot(cx, cy, m) {
    part(() => {
      ell(cx, cy + 2.4, 3, 3.8, mat(m, speck, 0.08));
      ell(cx, cy - 1, 2.4, 1.6, mat(m, speck, 0.04));
      for (const [dx, dy, r] of [[-2, -5, 1.5], [0.4, -5.4, 1.1], [2.4, -4.4, 0.95], [3.9, -2.8, 0.85]]) ell(cx + dx, cy + dy, r, r, mat(m, null, 0.1));
    });
    ell(cx - 1, cy + 1, 1, 1.8, m[13]);
  }

  function render(t) {
    const step = Math.floor(t / 8) % 6;
    stamp(ground, 0, 0); stamp(marks, 0, 0);
    if (step < 4) rings[step].forEach(([cx, cy]) => {
      const ry = step === 3 ? 6.4 : 7.2;
      for (let a = 0; a < TAU; a += 0.04) {
        const x = cx + Math.cos(a) * 8.8, y = cy + Math.sin(a) * ry;
        fx(x, y, gold[2], 2); dot(x - Math.cos(a) * 0.9, y - Math.sin(a) * 0.9, gold[3]);
      }
    });
    part(() => ell(40, 14, 3.8, 3, mat(rock, stone, 0.08)));
    dot(38.8, 12.8, WHITE, 3, 2);
    rings.forEach((g, k) => {
      if (step < k) return;
      const now = step === k, m = now ? gold : pink;
      if (k === 2) { foot(24, 26, m); foot(43, 26, m); }
      else foot(k === 3 ? 30 : 33.5, g[0][1] - 1, m);
      if (now && t % 8 < 4) {
        for (const [cx, cy] of g) { spark(cx - 9, cy - 6, 2, gold[2], WHITE); spark(cx + 9, cy + 5, 1.2, gold[3], WHITE); }
      }
    });
    stamp(chalkTool, 0, 0);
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
return hopscotch_hi;
},
function(){
const tug_of_war_hi = (() => {
  // 綱引きの大綱　12fps・48コマ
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

  const VX = 33.5, VY = 38.5, Z = 2.28;
  const sand = ramp("4a2418 7a3f22 a8602c c07c3a d08c45 ecbb72 ffdc98");
  const rope = ramp("3a1c10 5a2c18 7a3f22 a8602c d08c45 ecbb72 ffe2a8");
  const red = ramp("4a0614 6e0f1e a3162a d02432 ec3d3c ff6a58 ffab8e");
  const skin = ramp("7a3a34 9c5a4a d08a6c eeb08a ffd0a8 ffe6cc");
  const blue = ramp("0e1a4a 1e3a7a 2a63c0 3f95e8 7cc4ff");
  const OUT = C("251728");
  const grit = (x, y) => (h2(x, y) > 0.9 ? -0.18 : h2(y, x) > 0.9 ? 0.18 : 0) + (vn(x * 0.1, y * 0.18) - 0.5) * 0.14;
  const ground = bake(() => {
    ell(33.5, 57, 29, 5.2, mat(sand, grit));
    seg(33, 53.4, 33, 60.6, 0.6, 0.6, mat(ramp("b8b0c4 ddd6e4 f6f1f0 fffefd")));
    for (let k = 0; k < 14; k++) ell(10 + (k * 13) % 48, 55 + (k * 3) % 5, 1, 0.6, mat(sand, null, -0.2));
  });

  function render(t) {
    const ph = t / N * TAU, dx = Math.round(Math.sin(ph * 2) * 6), strain = Math.sin(ph * 4);
    const sag = x => Math.round(Math.sin(x / 67 * Math.PI) * (2 - Math.abs(strain) * 2));
    stamp(ground, 0, 0);
    // 大綱（三つ撚り）
    part(() => {
      for (let px = Math.round(X(6)); px <= X(62); px++) {
        const lx = (px - 82) / Z + VX, cy = Y(30 + sag(lx)), r = 5.3 * Z;
        for (let j = -Math.round(r); j <= r; j++) {
          const s = j / r, u = ((((lx - dx) * Z + Math.asin(cl(s, -1, 1)) * r * 0.85) / 16) % 1 + 1) % 1;
          const y = Math.round(cy) + j, twist = Math.sin(u * Math.PI);
          let v = 0.52 * twist + 0.42 * lum(0, s, Math.sqrt(Math.max(0, 1 - s * s))) + (h2(Math.round(px - dx * Z) >> 1, y) - 0.5) * 0.18;
          if (u < 0.1) v = 0.08;
          put(px, y, tone(rope, v, px, y));
        }
      }
    });
    const rx = 33.5 + dx, ry = 30 + sag(33.5 + dx), wave = Math.round(Math.sin(ph * 6) * 2);
    part(() => {
      poly([[rx - 2, ry + 3], [rx - 8 - wave, ry + 20], [rx - 4 - wave, ry + 18], [rx - 2 - wave, ry + 22], [rx + 2, ry + 4]], mat(red, weave), [rx + 2, ry + 18, rx - 8, ry + 5]);
      poly([[rx, ry + 3], [rx + 8 - wave, ry + 19], [rx + 4 - wave, ry + 18], [rx + 3 - wave, ry + 22], [rx - 2, ry + 4]], mat(red, weave, -0.08), [rx + 9, ry + 18, rx - 3, ry + 5]);
      qline(rx - 1, ry + 6, rx - 4 - wave * 0.5, ry + 12, rx - 4 - wave, ry + 17, red[5]);
      qline(rx + 1, ry + 6, rx + 3 - wave * 0.5, ry + 12, rx + 4 - wave, ry + 17, red[4]);
    });
    part(() => {
      cyl(rx - 3, ry - 6, 7, 13, mat(red, weave));
      line(rx - 2.6, ry - 4.6, rx + 3.6, ry - 4.6, red[5]); line(rx - 2.6, ry + 5.6, rx + 3.6, ry + 5.6, red[1]);
    });
    part(() => ell(rx + 0.4, ry, 3.5, 3.5, mat(red, null, 0.04)));
    qline(rx - 2, ry, rx + 0.4, ry + 2, rx + 3, ry - 0.4, red[1]); dot(rx - 1, ry - 2, WHITE, 2);
    for (const s of [-1, 1]) {
      const P = v => 33.5 + s * v;
      const hx = P(19) + Math.round(dx * 0.4), hy = 30 + sag(hx), m = s < 0 ? blue : red;
      part(() => seg(hx + s * 2, hy + 3, P(26), 45, 4, 4.6, mat(skin, skinT, s < 0 ? 0.04 : -0.06)));
      part(() => {
        seg(P(24), 42, P(26), 48, 5.4, 5.6, mat(m, weave, 0.02));
        line(P(19.6), 44.6, P(28), 40.4, m[13]); line(P(20), 45.8, P(28.6), 41.6, m[3]);
      });
      part(() => ell(hx, hy + 1, 7, 8, mat(skin, skinT, 0.02)));
      for (let k = 0; k < 4; k++) {
        part(() => seg(hx - 5 + k * 3.4, hy - 6.6, hx - 5 + k * 3.4, hy - 1, 1.75, 1.75, mat(skin, skinT, 0.08)));
        ell(hx - 5 + k * 3.4, hy - 6.6, 1, 0.9, skin[14]);
        line(hx - 6 + k * 3.4, hy - 3.6, hx - 4 + k * 3.4, hy - 3.6, skin[5]);
      }
      part(() => seg(hx - s * 4, hy + 6, hx + s * 2, hy + 3, 2.4, 2.2, mat(skin, skinT, 0)));
      ell(hx + s * 1.6, hy + 2.8, 1.1, 0.9, C("ffc6d4"));
      if (Math.abs(strain) > 0.7) {
        fx(hx - 3, hy - 13, C("7cc4ff"), 2, 3); fx(hx - 3, hy - 11.6, C("3f95e8"), 3, 2);
        fx(hx + s * 4, hy - 12, C("7cc4ff"), 2, 3); fx(hx + s * 4, hy - 10.6, C("3f95e8"), 3, 2);
      }
    }
    for (let k = 0; k < 16; k++) {
      const u = (t + k * 5) % 16, s = k % 2 ? 1 : -1;
      const x = 33.5 + s * (12 + (k % 3) * 4 + u * 0.6 + (k > 11 ? 2 : 0)), y = 56 - Math.sin(u / 16 * Math.PI) * (5 + k % 4);
      fx(x, y, sand[u < 6 ? 12 : 9], u < 8 ? 3 : 2, 2);
      if (u < 8) fx(x + 1.2, y + 0.9, sand[6], 2);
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
return tug_of_war_hi;
},
function(){
const beetle_wrestling_hi = (() => {
  // 虫相撲の丸太土俵　12fps・48コマ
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

  const VX = 32.6, VY = 37, Z = 2.22;
  const bark = ramp("1e0c08 3a1c10 4a2418 6a3420 7a3f22 a8602c d08c45");
  const cut = ramp("7a3f22 a8602c d08c45 e0a862 ecbb72 ffdc98");
  const kabuto = ramp("1e0806 3a120c 5a2014 7a3018 a8481e c86a30 ffb070");
  const kuwa = ramp("06040c 141020 221b34 2e2440 4a3a62 6c5a8a b0a0d8");
  const moss = ramp("12402f 1f6b43 35a257 6fd36a c4f59a");
  const OUT = C("251728");
  const barkT = (x, y) => (vn(x * 0.09, y * 0.45 + vn(x * 0.05, y * 0.05) * 2) - 0.5) * 0.46 + (h2(x, y) - 0.5) * 0.1;
  const log = bake(() => {
    box(8, 42, 50, 18, (x, y, i, j) => tone(bark, 1 - Math.abs((y - 42) / 17 - 0.3) * 1.3 + barkT(i, j), i, j));
    ell(58, 51, 4, 9, mat(bark, barkT, -0.12));
    for (let k = 0; k < 18; k++) {
      const x = 13 + (k * 17) % 40, y = 44 + (k * 5) % 14;
      qline(x, y, x + 2, y - 0.6, x + 4 + k % 3, y, bark[1]); line(x + 0.6, y + 0.6, x + 3.4, y + 0.6, bark[11]);
    }
    ell(9, 51, 6.8, 9.2, mat(bark, barkT));
    ell(9, 51, 5.8, 8.2, mat(cut, grain, 0.02));
    for (const r of [0.66, 0.45, 0.24]) for (let a = 0; a < TAU; a += 0.06) dot(9 + Math.cos(a) * 5.8 * r, 51 + Math.sin(a) * 8.2 * r, cut[3]);
    line(9, 51, 12.6, 47, cut[1]); line(9, 51, 6, 56, cut[2]); dot(9, 51, cut[0], 2);
  });
  const sprout = bake(() => {
    curve(44, 59, 46, 63, 50, 62, 1.4, 1, mat(bark));
    ell(48, 63, 3.2, 1.9, mat(moss));
    qline(45.4, 63, 48, 62, 50.8, 63.4, moss[2]);
    for (let i = 0; i < 26; i++) dot(16 + h2(i, 1) * 24, 42.4 + h2(1, i) * 1.6, moss[4 + (h2(i, i) * 8 | 0)], 2);
  });
  function shell(cx, cy, rx, ry, m) {
    ell(cx, cy, rx, ry, (nx, ny, x, y) => {
      const v = lum(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      const h = (nx + 0.38) ** 2 * 7 + (ny + 0.45) ** 2 * 18;
      return tone(m, v * 0.82 + (h < 1 ? 0.3 : 0) + (nx * 0.6 + ny * 0.8 > 0.72 ? 0.12 : 0) + speck(x, y) * 0.4, x, y);
    });
  }

  function render(t) {
    const ph = t / N * TAU, push = Math.round(Math.sin(ph * 4) * 1.5);
    const up = t >= 16 && t < 36 ? Math.round(Math.sin((t - 16) / 20 * Math.PI) * 10) : 0;
    stamp(log, 0, 0); stamp(sprout, 0, 0);
    // カブトムシ（左）
    const lx = 17 + push, ly = 35;
    part(() => {
      for (const [a, b] of [[-7, -10], [0, -1], [7, 9]]) {
        curve(lx + a, ly + 2, lx + b, ly + 3, lx + b, 43, 1.2, 0.75, mat(kabuto, null, -0.14));
        line(lx + b, 43, lx + b - 1.6, 44.4, kabuto[3]); line(lx + b, 43, lx + b + 1.6, 44.4, kabuto[3]);
      }
    });
    part(() => shell(lx - 2, ly - 2, 9, 8, kabuto));
    qline(lx - 9, ly - 4, lx - 5, ly - 9, lx + 2, ly - 8, kabuto[13]);
    qline(lx - 3, ly - 9.6, lx - 1, ly - 2, lx + 1, ly + 5, kabuto[1]);
    qline(lx - 2.2, ly - 9.4, lx - 0.2, ly - 2, lx + 1.8, ly + 4.6, kabuto[10]);
    part(() => shell(lx + 7, ly, 4.5, 5.1, kabuto));
    ell(lx + 8.4, ly - 0.6, 1.3, 1.3, OUT); dot(lx + 8, ly - 1, WHITE, 2);
    const hy = ly - 12 - up * 0.3;
    part(() => {
      curve(lx + 9, ly - 1, lx + 15, ly - 2, lx + 13, hy, 2.1, 1.2, mat(kabuto, null, 0.06), 14);
      seg(lx + 13, hy, lx + 10, hy - 4, 1.2, 0.6, mat(kabuto, null, 0.12));
      seg(lx + 13, hy, lx + 16, hy - 4, 1.2, 0.6, mat(kabuto, null, -0.06));
    });
    qline(lx + 9.6, ly - 2.4, lx + 13.6, ly - 4, lx + 12.6, hy + 1, kabuto[13]);
    // クワガタ（右）
    const rx = 50 + push, ry = 35 - up, tilt = Math.round(up * 0.35);
    part(() => {
      for (const [a, b] of [[-6, -9], [1, 2], [7, 10]]) {
        const ex = rx + b + (up ? 2 : 0), ey = up ? ry + 9 : 43;
        curve(rx + a, ry + 2, rx + b, ry + 2 - (up ? 2 : 0), ex, ey, 1.2, 0.75, mat(kuwa, null, -0.08));
        line(ex, ey, ex - 1.6, ey + 1.4, kuwa[5]); line(ex, ey, ex + 1.6, ey + 1.4, kuwa[5]);
      }
    });
    part(() => shell(rx + 3, ry - 1 + tilt * 0.5, 8, 7.6, kuwa));
    qline(rx + 1, ry - 7 + tilt * 0.5, rx + 6, ry - 7.4 + tilt * 0.5, rx + 9, ry - 2 + tilt * 0.5, kuwa[14]);
    qline(rx + 4, ry - 8 + tilt, rx + 3.4, ry - 1, rx + 1, ry + 5, kuwa[0]);
    part(() => shell(rx - 6, ry - tilt * 0.3, 4.5, 4.9, kuwa));
    ell(rx - 6.8, ry - 1.6, 1.3, 1.3, OUT); dot(rx - 7.2, ry - 2, WHITE, 2);
    part(() => {
      curve(rx - 9, ry - 3, rx - 14, ry - 12, rx - 18, ry - 4, 1.7, 0.6, mat(kuwa, null, 0.14), 14);
      seg(rx - 14, ry - 8, rx - 14, ry - 4, 0.7, 0.4, mat(kuwa, null, 0.14));
    });
    part(() => curve(rx - 9, ry + 2, rx - 14, ry + 8, rx - 18, ry + 1, 1.7, 0.6, mat(kuwa, null, 0.02), 14));
    qline(rx - 9.6, ry - 4, rx - 14, ry - 10.6, rx - 17, ry - 5.4, kuwa[12]);
    if (up > 6) {
      spark(34, 12, 3, C("ffcb3d"), WHITE); spark(20, 18, 1.2, C("fff3a6"), WHITE);
      for (const x of [44, 49, 54]) { fx(x, 41, C("c4cbdc"), 3, 2); fx(x, 40 - (t % 2), C("eef3fb"), 2); }
    } else if (Math.abs(push) > 0) {
      spark(34, 33, 2, C("ffcb3d"), C("fff3a6"));
      for (const [x, y] of [[31, 14], [36, 15], [35, 16.4]]) fx(x, y, C("ff9c32"), 2, 3);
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
return beetle_wrestling_hi;
}
]);
