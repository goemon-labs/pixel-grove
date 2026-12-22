window.pixelBatch("3061-hi",[
function(){
const fukuwarai_board_hi = (() => {
  // 福笑い　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const hair = ramp(["#06040a", "#14101c", "#2a2234", "#433a52", "#6a5a80", "#a89cc4"], 14);
  const face = ramp(["#a89094", "#c8b4b8", "#e4d4d4", "#f6ecec", "#fffafa"], 12);
  const rd = ramp(["#5a0818", "#a01830", "#d82c44", "#ff5a68", "#ffa0a8", "#ffd0d4"], 14);
  const lip = ramp(["#5a0818", "#a01830", "#d82c3c", "#ff6a70"], 10);
  const skinN = ramp(["#c89088", "#e8a8a0", "#f6c8c0", "#ffe4de"], 8);
  const inkF = ramp(["#0c0810", "#251728", "#3a2a40"], 6);
  const gd = ramp(["#7a4e10", "#c28a1c", "#ffcb3d", "#fff09a"], 6);
  const bg = mk();
  function hairV(nx, ny, nz, x, y) {
    let v = lt(nx, ny, nz) * 0.95 + (fbm(x * 0.04, y * 0.35) - 0.5) * 0.12;
    return pick(hair, v, x, y, 0.06);
  }
  ell(bg, 34, 23, 23, 18, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 0.95 + (fbm(x * 0.04, y * 0.35) - 0.5) * 0.12;
    const a = (lx - 24) / 7, b = (ly - 11) / 2.4, hh = a * a + b * b;
    if (hh < 1) v += 0.6 * (1 - hh);
    return pick(hair, v, x, y, 0.06);
  });
  for (const cx of [12.5, 55.5]) ell(bg, cx, 33, 5, 8.5, (nx, ny, nz, lx, ly, x, y) => hairV(nx, ny, nz, x, y));
  ell(bg, 34, 37, 20.5, 22, (nx, ny, nz, lx, ly, x, y) => {
    let v = 0.78 + (lt(nx * 0.8, ny * 0.8, nz) - 0.6) * 0.6 + (fbm(x * 0.15, y * 0.15) - 0.5) * 0.04;
    if (nz < 0.3) v -= 0.1;
    return pick(face, v, x, y, 0.05);
  });
  // 分け目と髪のつや
  cap(bg, 34, 5, 34, 14, 0.8, 0.8, () => hair[0]);
  cap(bg, 27, 8, 22, 14, 0.5, 0.5, () => hair[4]);
  cap(bg, 41, 8, 46, 14, 0.5, 0.5, () => hair[4]);
  cap(bg, 30, 7, 27, 9.5, 0.5, 0.5, () => hair[4]);
  ell(bg, 54, 26.5, 1.9, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(rd, lt(nx, ny, nz) * 1.2, x, y, 0.05));
  ell(bg, 53.3, 25.8, 0.5, 0.5, () => rd[5]);
  fin(bg);
  function brow(c, cx, cy, dx, dy, rot, flip) {
    const s = flip ? -1 : 1, ca = Math.cos(rot), sa = Math.sin(rot);
    const P = (x, y) => [cx + dx + (x - cx) * ca - (y - cy) * sa, cy + dy + (x - cx) * sa + (y - cy) * ca];
    const a = P(cx - 5.5 * s, cy + 1.6), b = P(cx - 2 * s, cy - 0.6), d = P(cx + 2.5 * s, cy - 1), e = P(cx + 6 * s, cy + 1.2);
    const fn = (nx, ny, nz, t, ss, lx, ly, x, y) => pick(inkF, lt(nx, ny, nz) * 0.9 + (h2(x, y) > 0.92 ? 0.25 : 0), x, y, 0.05);
    cap(c, a[0], a[1], b[0], b[1], 1.1, 1.5, fn);
    cap(c, b[0], b[1], d[0], d[1], 1.5, 1.4, fn);
    cap(c, d[0], d[1], e[0], e[1], 1.4, 0.8, fn);
  }
  function eye(c, cx, cy, dx, dy) {
    const fn = (nx, ny, nz, t, ss, lx, ly, x, y) => pick(inkF, lt(nx, ny, nz) * 0.8, x, y, 0.05);
    cap(c, cx + dx - 3.4, cy + dy + 0.8, cx + dx, cy + dy - 1.2, 0.7, 0.9, fn);
    cap(c, cx + dx, cy + dy - 1.2, cx + dx + 3.4, cy + dy + 0.8, 0.9, 0.7, fn);
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const a = sm(0.5 - 0.75 * Math.cos(ph));
    blit(bg, 0, 0, 0, 0, 0);
    tclear();
    brow(T, 25, 24.5, -3.2 * a, -4.2 * a, 0.5 * a, false);
    brow(T, 43, 24.5, 1.5 * a, 3 * a, -0.4 * a, true);
    eye(T, 26.5, 31.5, 1.6 * a, 0.5 * a);
    eye(T, 41.5, 31.5, 0, -1 * a);
    ell(T, 21 - 3.4 * a, 41 + 3 * a, 5.4, 4.8, (nx, ny, nz, lx, ly, x, y) => pick(rd, lt(nx, ny, nz) * 1.1 + 0.1 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.05, x, y, 0.06));
    ell(T, 47 + 2.4 * a, 41 - 4.2 * a, 5.4, 4.8, (nx, ny, nz, lx, ly, x, y) => pick(rd, lt(nx, ny, nz) * 1.1 + 0.1 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.05, x, y, 0.06));
    ell(T, 34 + 1.6 * a, 39 - 1.6 * a, 2.4, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(skinN, lt(nx, ny, nz) * 1.1 + 0.1, x, y, 0.06));
    for (const dx of [-1, 1]) ell(T, 34 + 1.6 * a + dx, 40 - 1.6 * a, 0.5, 0.45, () => rd[1]);
    const mx = 34 + 2.2 * a, my = 48 + 1.2 * a;
    ell(T, mx, my, 4.2, 2.5, (nx, ny, nz, lx, ly, x, y) => pick(lip, lt(nx, ny, nz) * 1.1 + 0.05, x, y, 0.06));
    cap(T, mx - 3, my - 0.4, mx + 3, my - 0.4, 0.4, 0.4, () => lip[0]);
    ell(T, mx - 1.2, my + 0.9, 1.2, 0.5, () => lip[3]);
    fin(T);
    blit(T, 0, 0, 0, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return fukuwarai_board_hi;
},
function(){
const kintsugi_bowl_hi = (() => {
  // 金継ぎの器　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const MAIN = [[41, 19.5], [38, 26], [42.5, 31], [37, 38], [40.5, 44], [35, 50.5]];
  const BR1 = [[38, 26], [31.5, 29], [29.5, 35.5]];
  const BR2 = [[37, 38], [30.5, 42], [27.5, 47]];
  const ind = ramp(["#030618", "#0a1030", "#14204e", "#1f3470", "#2f4c96", "#4a6ec0", "#9ab4ee"], 18);
  const rimC = ramp(["#14204e", "#2f4c96", "#6a8ad8", "#9ab4ee", "#e8f0ff"], 12);
  const dk = ramp(["#02040e", "#060a1c", "#0e1636", "#18244e"], 8);
  const clay = ramp(["#5a3e24", "#8a6a48", "#b08c62", "#d4b080", "#ecd2a4"], 10);
  const gold = ramp(["#5a3606", "#9a6410", "#c28a1c", "#ffcb3d", "#fff09a", "#ffffff"], 14);
  function hwAt(y) { const q = (y - 17) / 34; return 24.5 * Math.sqrt(1 - Math.pow((q < 0 ? 0 : q) * 0.88, 2)); }
  function xAt(y) {
    for (let i = 1; i < MAIN.length; i++) { const a = MAIN[i - 1], b = MAIN[i]; if (y >= a[1] && y <= b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); }
    return 38;
  }
  const bw = mk();
  // 高台
  area(bw, 22, 50, 46, 58, (lx, ly, x, y) => {
    if (ly > 57.2 && Math.abs(lx - 34) > 8.5) return 0;
    const q = (lx - 23) / 22;
    if (q < 0 || q > 1 || ly < 50) return 0;
    return pick(clay, 1 - Math.abs(q - 0.3) * 1.5 - (ly > 55 ? 0.15 : 0) + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.12, x, y, 0.07);
  });
  rect(bw, 23, 50, 45, 51, (lx, ly, x, y) => pick(ind, 0.2, x, y, 0.05));
  // 器の胴
  area(bw, 8, 12, 60, 60, (lx, ly, x, y) => {
    if (ly < 17 || ly > 51.5) return 0;
    const hw = hwAt(ly), nx = (lx - 34) / hw;
    if (nx <= -1 || nx >= 1) return 0;
    const ny = (ly - 17) / 34, nz = Math.sqrt(1 - nx * nx);
    let v = lt(nx, ny * 0.5 - 0.1, nz) * 1.1 + (fbm(x * 0.05, y * 0.08) - 0.5) * 0.16;
    // 釉薬のたまり（下の方が濃い）
    v -= ny * 0.22;
    // 左の照り
    const d = (nx + 0.58) * 4.2;
    if (ly > 22 && ly < 41 && Math.abs(d) < 1) v += 0.52 * (1 - d * d) * (ly < 24 ? (ly - 22) / 2 : ly > 39 ? (41 - ly) / 2 : 1);
    if (ly < 21) v -= 0.08;
    if (h2(x >> 1, y >> 1) > 0.95) v -= 0.06;
    return pick(ind, v, x, y, 0.07);
  });
  // 口縁と内側
  ell(bw, 34, 17, 24.8, 4.8, (nx, ny, nz, lx, ly, x, y) => pick(rimC, 0.55 - ny * 0.3 - nx * 0.18 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.06, x, y, 0.06));
  ell(bw, 34, 17.5, 22.8, 3.4, (nx, ny, nz, lx, ly, x, y) => pick(dk, 0.5 + ny * 0.4 - nx * 0.15, x, y, 0.08));
  ell(bw, 34, 16.6, 21.4, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(dk, 0.7 + ny * 0.3 + (nx < -0.4 ? 0.25 : 0), x, y, 0.08));
  fin(bw);
  const gl = mk();
  const paths = [MAIN, BR1, BR2];
  for (const p of paths) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], r0 = p === MAIN ? 1.35 : 1.0, r1 = p === MAIN ? 1.35 : 0.9;
      cap(gl, a[0], a[1], b[0], b[1], r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
        GK = Math.abs(s) < 0.45 ? 1 : 2;
        return pick(gold, lt(nx, ny, nz) * 1.0 - 0.02 + (h2(x, y) - 0.5) * 0.16 + (fbm(x * 0.5, y * 0.5) - 0.5) * 0.15, x, y, 0.06);
      });
    }
  }
  // 継ぎ目に盛り上がった金のたまり
  for (const q of [[38, 26], [37, 38], [42.5, 31]]) ell(gl, q[0], q[1], 1.8, 1.6, (nx, ny, nz, lx, ly, x, y) => { GK = 1; return pick(gold, lt(nx, ny, nz) * 1.1 + 0.2, x, y, 0.05); });
  fin(gl);

  function render(t) {
    const u = t / N;
    const p = u < 0.06 ? 0 : u < 0.72 ? (u - 0.06) / 0.66 : 1.2;
    const yl = 52 - 36 * p;
    blit(bw, 0, 0, 0, 0, 0);
    const ya = yl > 17 && yl < 53 ? Math.min(51, Math.max(19, yl)) : 0;
    blit(gl, 0, 0, 0, 0, 0, ya ? Z * (xAt(ya) + 0.6 * ya) : -9999, 11);
    // 光の帯: 金の画素の高さで下から上へ（帯は斜め線で近似）
    if (yl > 21 && yl < 51) {
      const q = xfp(xAt(yl), yl, 0, 0, 0);
      spark(q[0], q[1], 5, hex("#fff09a"), hex("#ffffff"));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return kintsugi_bowl_hi;
},
function(){
const edo_kiriko_hi = (() => {
  // 江戸切子グラス　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const CLR = ramp(["#7a9acc", "#aac4e8", "#cfe0f6", "#e8f2ff", "#ffffff"], 14);
  const IND = ramp(["#050c30", "#0a1440", "#14266e", "#1f3d9a", "#3563c8", "#6a96ec", "#b8d4ff"], 18);
  const CUT = ramp(["#6a96ec", "#8ab4f0", "#b8d4ff", "#e8f2ff", "#ffffff"], 10);
  function hwAt(y) { return 19 - 3.2 * (y - 15) / 42; }
  const STAR = [];
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k & 1 ? 3.4 : 9; STAR.push([34 + Math.cos(a) * r, 46 + Math.sin(a) * r]); }
  const rim = mk();
  function render(t) {
    const u = t / N;
    const s0 = u < 0.08 ? -40 : u < 0.72 ? -26 + 64 * (u - 0.08) / 0.64 : 60;
    tclear();
    area(T, 12, 12, 56, 62, (lx, ly, x, y) => {
      if (ly < 15) return 0;
      const hw = hwAt(ly), nx = (lx - 34) / hw;
      if (nx <= -1 || nx >= 1) return 0;
      if (ly > 57 + 3.4 * Math.sqrt(1 - nx * nx)) return 0;
      const nz = Math.sqrt(1 - nx * nx);
      const arc = Math.asin(nx * 0.97) * hw * 1.2;
      const dband = Math.abs((lx - 0.9 * ly) - s0);
      const band = dband < 3.2 ? 0.34 * (1 - dband / 3.2) + 0.1 : 0;
      let v = lt(nx, 0, nz) * 1.1 + band + (fbm(x * 0.08, y * 0.08) - 0.5) * 0.05;
      if (ly < 25) {
        if (nx > -0.88 && nx < -0.7) v += 0.3;
        return pick(CLR, v * 0.9 + 0.1, x, y, 0.06);
      }
      if (ly < 28.5) {
        const m = (ly - 25) / 3.5;
        return ((x + y) & 1) && m > 0.3 ? pick(IND, v * 0.8, x, y, 0.06) : (m > 0.75 ? pick(IND, v * 0.8, x, y, 0.06) : pick(CLR, v * 0.9 + 0.1, x, y, 0.06));
      }
      if (ly > 51) return pick(CLR, v * 0.95 + 0.14 - (ly < 52 ? 0.25 : 0) + (ly > 55 ? -0.06 : 0), x, y, 0.06);
      // 矢来（斜め格子）
      const a1 = (arc + ly + 400) % 7, a2 = (arc - ly + 400) % 7;
      if (a1 < 1 || a2 < 1) return pick(CUT, v * 0.95 + 0.25 + (dband < 3.2 ? 0.3 : 0), x, y, 0.05);
      if (Math.abs(ly - 38) < 0.6) return pick(CUT, v * 0.9 + 0.2 + (dband < 3.2 ? 0.3 : 0), x, y, 0.05);
      const cell = Math.min(a1, 7 - a1, a2, 7 - a2);
      return pick(IND, v * 0.9 - (nx > 0.55 ? 0.1 : 0) + cell * 0.018, x, y, 0.07);
    });
    // 口縁
    ell(T, 34, 15.2, 19.2, 3.6, (nx, ny, nz, lx, ly, x, y) => pick(CLR, 0.7 - ny * 0.3 - nx * 0.15, x, y, 0.06));
    ell(T, 34, 15.8, 17.2, 2.4, (nx, ny, nz, lx, ly, x, y) => pick(CLR, 0.45 + ny * 0.3 + (nx < -0.5 ? 0.25 : 0), x, y, 0.07));
    // 星のカット
    poly(T, STAR, (lx, ly, x, y) => {
      const d = Math.abs((lx - 0.9 * ly) - s0);
      const ang = Math.atan2(ly - 46, lx - 34), seg = Math.floor((ang + Math.PI) / (Math.PI / 8));
      return pick(CUT, 0.35 + ((seg & 1) ? 0.18 : 0.04) + (d < 3.2 ? 0.45 : 0) - Math.hypot(lx - 34, ly - 46) * 0.01, x, y, 0.05);
    });
    ell(T, 34, 46, 1.6, 1.6, (nx, ny, nz, lx, ly, x, y) => pick(IND, 0.55 + lt(nx, ny, nz) * 0.4, x, y, 0.05));
    // 小さなダイヤ
    for (const c of [[24, 33], [44, 33], [34, 33]]) {
      const lit = Math.abs((c[0] - 0.9 * c[1]) - s0) < 4.5;
      poly(T, [[c[0], c[1] - 2.4], [c[0] + 2.4, c[1]], [c[0], c[1] + 2.4], [c[0] - 2.4, c[1]]], (lx, ly, x, y) => pick(CUT, (lit ? 0.85 : 0.35) + (lx < c[0] ? 0.1 : -0.05), x, y, 0.05));
    }
    fin(T);
    blit(T, 0, 0, 0, 0, 0);
    for (const c of [[34, 46, 3], [44, 33, 2], [24, 33, 2]]) {
      if (Math.abs((c[0] - 0.9 * c[1]) - s0) < 5) spark(c[0] * Z, c[1] * Z, c[2] * 2 + 1, hex("#b8d4ff"), hex("#ffffff"));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return edo_kiriko_hi;
},
function(){
const lacquer_bowl_hi = (() => {
  // 漆塗りの椀　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const lac = ramp(["#050308", "#0c0910", "#181320", "#2a2234", "#433a52", "#6a5c7e", "#a8a0c0", "#e8e4f4"], 20);
  const ver = ramp(["#3a0610", "#6a0e18", "#a8182a", "#d82e38", "#ff5a50", "#ff9a88"], 14);
  const gold = ramp(["#4a2c06", "#7a4e10", "#c28a1c", "#ffcb3d", "#fff09a", "#ffffff"], 14);
  const ly0 = 33;
  function lacV(nx, ny, nz, x, y, extra) {
    let v = lt(nx, ny, nz) * 0.95 + (extra || 0);
    return v;
  }
  const bd = mk();
  // 高台
  rect(bd, 25, 52, 43, 60, (lx, ly, x, y) => {
    const q = (lx - 25) / 18;
    if (ly > 59.4 && (q < 0.04 || q > 0.96)) return 0;
    return pick(lac, (1 - Math.abs(q - 0.3) * 1.3) * 0.62 - 0.06, x, y, 0.06);
  });
  rect(bd, 25, 52, 43, 53, (lx, ly, x, y) => pick(gold, 0.45 + (lx < 34 ? 0.15 : -0.1) + (h2(x, y) - 0.5) * 0.15, x, y, 0.05));
  // 椀の胴
  area(bd, 8, 30, 60, 60, (lx, ly, x, y) => {
    const nx = (lx - 34) / 24, ny = (ly - ly0) / 24.5;
    if (ly < ly0 || nx * nx + ny * ny >= 1) return 0;
    const nz = Math.sqrt(1 - nx * nx - ny * ny);
    let v = lt(nx, ny * 0.9 - 0.2, nz) * 0.95 - 0.04 + (fbm(x * 0.04, y * 0.04) - 0.5) * 0.03;
    // 窓のような映り込みと、右下の照り返し
    const a = (lx - 20) / 4.2, b = (ly - 41) / 7.4, hh = a * a + b * b;
    if (hh < 1) v += 0.5 * (1 - hh) * (1 - hh) + 0.1;
    const a2 = (lx - 24.5) / 1.2, b2 = (ly - 50) / 3, h3 = a2 * a2 + b2 * b2;
    if (h3 < 1) v += 0.28 * (1 - h3);
    if (nx * 0.7 + ny * 0.7 > 0.8) v += 0.09;
    return pick(lac, v * 0.85, x, y, 0.07);
  });
  // 内側の朱
  ell(bd, 34, ly0, 24.2, 5, (nx, ny, nz, lx, ly, x, y) => pick(lac, 0.3 - ny * 0.1 + (nx < -0.5 && ny < 0 ? 0.2 : 0), x, y, 0.06));
  ell(bd, 34, ly0 + 0.4, 22, 3.8, (nx, ny, nz, lx, ly, x, y) => pick(ver, 0.55 + ny * 0.22 - nx * 0.1 + (fbm(x * 0.15, y * 0.15) - 0.5) * 0.06, x, y, 0.06));
  ell(bd, 34, ly0 - 0.6, 20.6, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(ver, 0.2 + ny * 0.1, x, y, 0.06));
  fin(bd);
  // ふた（閉じた位置で作る）
  const cy = ly0;
  const lid = mk();
  area(lid, 8, 12, 60, 44, (lx, ly, x, y) => {
    const nx = (lx - 34) / 24;
    let inside = false, v = 0;
    if (ly <= cy) {
      const ny = (ly - cy) / 13;
      if (nx * nx + ny * ny < 1) { inside = true; v = lt(nx * 0.95, ny * 0.95 + 0.1, Math.sqrt(1 - nx * nx - ny * ny)) * 0.95; }
    } else {
      const ny = (ly - cy) / 4.8;
      if (nx * nx + ny * ny < 1) { inside = true; v = lt(nx * 0.9, ny * 0.6 + 0.1, Math.sqrt(1 - nx * nx - ny * ny * 0.4)) * 0.78 - 0.04; }
    }
    if (!inside) return 0;
    if (ly > cy - 0.8 && ly < cy + 1.4 && Math.abs(nx) < 0.98) return pick(gold, 0.5 + (v - 0.5) * 0.5 + 0.1, x, y, 0.05);
    if (ly <= cy) {
      const a = (lx - 22) / 3.6, b = (ly - (cy - 8)) / 5.4, hh = a * a + b * b;
      if (hh < 1) v += 0.55 * (1 - hh) * (1 - hh) + 0.1;
      if (nx * 0.7 - (ly - cy) / 13 * 0.7 > 0.8) v += 0.07;
    }
    return pick(lac, v * 0.85 + (fbm(x * 0.04, y * 0.04) - 0.5) * 0.03, x, y, 0.07);
  });
  // つまみ
  ell(lid, 34, cy - 13.4, 7.8, 2.8, (nx, ny, nz, lx, ly, x, y) => pick(lac, 0.4 + lt(nx, ny, nz) * 0.5, x, y, 0.06));
  ell(lid, 34, cy - 13.6, 5, 1.5, (nx, ny, nz, lx, ly, x, y) => pick(lac, 0.1 + (nx < -0.3 ? 0.3 : 0), x, y, 0.06));
  rect(lid, 29, cy - 14, 39, cy - 13, (lx, ly, x, y) => pick(gold, 0.55 + (lx < 34 ? 0.15 : -0.1), x, y, 0.05));
  // 金の紅葉
  const mx = 34, my = cy - 6.4;
  area(lid, mx - 9, my - 9, mx + 9, my + 10, (lx, ly, x, y) => {
    const dx = lx - mx, dy = ly - my, r = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx);
    const c = Math.cos(2.5 * (an + Math.PI / 2));
    const R = 7.8 * (0.34 + 0.66 * Math.pow(Math.abs(c), 0.7));
    if (dy > 0 && Math.abs(dx) < 0.8 && r < 9.2) return pick(gold, 0.35, x, y, 0.05);
    if (r >= R) return 0;
    if (Math.abs(Math.sin(2.5 * (an + Math.PI / 2))) < 0.1 && r > 1.2) return pick(gold, 0.12, x, y, 0.05);
    return pick(gold, 0.6 - 0.45 * (dy / 8) - 0.3 * (dx / 8) + 0.1 + (h2(x, y) - 0.5) * 0.12 + (fbm(x * 0.4, y * 0.4) - 0.5) * 0.1, x, y, 0.06);
  });
  fin(lid);
  function render(t) {
    const u = t / N;
    const L = u < 0.12 ? 0 : u < 0.38 ? 5 * sm((u - 0.12) / 0.26) : u < 0.56 ? 5 : u < 0.8 ? 5 * (1 - sm((u - 0.56) / 0.24)) : 0;
    blit(bd, 0, 0, 0, 0, 0);
    blit(lid, 0, 0, 0, 0, -Math.round(L * Z));
    if (L > 2.5) spark(23 * Z, (cy - L - 3) * Z, 4, hex("#fff09a"), hex("#ffffff"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return lacquer_bowl_hi;
},
function(){
const tetsubin_kettle_hi = (() => {
  // 南部鉄瓶　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const iron = ramp(["#050508", "#0e0e14", "#1a1a22", "#2a2a36", "#3e3e4c", "#58586a", "#7c7c92", "#b4b4c8"], 20);
  const brass = ramp(["#3a2204", "#7a4e10", "#c28a1c", "#ffcb3d", "#fff09a"], 12);
  const stm = ramp(["#9aa8bc", "#c4d0de", "#f4f7fc"], 6);
  const handle = mk();
  let hpx = 13.5, hpy = 32;
  for (let k = 1; k <= 40; k++) {
    const a = Math.PI + Math.PI * k / 40, nx2 = 34 + 21 * Math.cos(a), ny2 = 32 + 26 * Math.sin(a);
    cap(handle, hpx, hpy, nx2, ny2, 1.7, 1.7, (nx, ny, nz, t, s, lx, ly, x, y) => sh(iron, nx, ny, nz, x, y, -0.08, 0.05));
    hpx = nx2; hpy = ny2;
  }
  fin(handle);
  const bd = mk();
  // 注ぎ口
  cap(bd, 15, 48, 9.5, 43.5, 5, 4.2, (nx, ny, nz, t, s, lx, ly, x, y) => sh(iron, nx, ny, nz, x, y, 0.05, 0.05));
  cap(bd, 9.5, 43.5, 6.5, 36, 4.2, 3.2, (nx, ny, nz, t, s, lx, ly, x, y) => sh(iron, nx, ny, nz, x, y, 0.05, 0.05));
  cap(bd, 6.5, 36, 8.2, 29.5, 3.2, 2.6, (nx, ny, nz, t, s, lx, ly, x, y) => sh(iron, nx, ny, nz, x, y, 0.05, 0.05));
  ell(bd, 8.2, 29, 2.8, 1.5, (nx, ny, nz, lx, ly, x, y) => pick(iron, 0.05 + (ny > 0 ? 0.1 : 0), x, y, 0.05));
  // 胴（あられ模様の粒ごとに小さな丸い膨らみ）
  area(bd, 10, 18, 58, 62, (lx, ly, x, y) => {
    const nx = (lx - 34) / 22, ny = (ly - 40) / 18.8, d = nx * nx + ny * ny;
    if (d >= 1) return 0;
    const nz = Math.sqrt(1 - d);
    const row = Math.floor(ly / 2.8), bx = (lx + (row & 1) * 1.6) / 3.2, by = ly / 2.8;
    const fx = (bx - Math.floor(bx) - 0.5) * 2, fy = (by - Math.floor(by) - 0.5) * 2;
    const rr0 = fx * fx + fy * fy;
    // 粒の法線
    let bnx = fx * 0.8, bny = fy * 0.8;
    const bz = Math.sqrt(Math.max(0, 1 - Math.min(1, rr0)));
    let v = lt(nx * 0.9 + bnx * 0.5, ny * 0.9 + bny * 0.5, nz * 0.8 + bz * 0.4) * 0.92 - 0.16;
    if (rr0 > 0.9) v -= 0.12;
    v += (h2(x, y) - 0.5) * 0.04;
    // 全体の照り（左の縦のつや）
    const a = (lx - 21) / 1.8, b = (ly - 36) / 6.5, hh = a * a + b * b;
    if (hh < 1) v += 0.3 * (1 - hh);
    if (nx * 0.7 + ny * 0.7 > 0.75) v += 0.05;
    return pick(iron, v, x, y, 0.05);
  });
  // ふた
  ell(bd, 34, 23.2, 11, 4.4, (nx, ny, nz, lx, ly, x, y) => pick(iron, lt(nx, ny, nz) * 0.95 + 0.05 + (nx < -0.5 && ny < 0 ? 0.15 : 0), x, y, 0.06));
  rect(bd, 30, 22, 39, 23, (lx, ly, x, y) => pick(iron, 0.35, x, y, 0.05));
  ell(bd, 34, 17.6, 3.4, 3.2, (nx, ny, nz, lx, ly, x, y) => pick(brass, lt(nx, ny, nz) * 1.15 + 0.1, x, y, 0.05));
  ell(bd, 33, 16.6, 0.8, 0.7, () => brass[4]);
  for (const cx of [13.5, 54.5]) ell(bd, cx, 33, 3, 3.6, (nx, ny, nz, lx, ly, x, y) => sh(iron, nx, ny, nz, x, y, 0.1, 0.05));
  fin(bd);
  function puff(x, y, r) {
    const R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const k = dx * dx + dy * dy < r * r * 0.4 ? 2 : (dx + dy < 0 ? 2 : 1);
        late.push(() => dotc(x + dx, y + dy, stm[k]));
      }
    }
  }
  function render(t) {
    const u = t / N;
    blit(handle, 0, 0, 0, 0, 0);
    blit(bd, 0, 0, 0, 0, 0);
    for (let k = 0; k < 6; k++) {
      const a = (u + k / 6) % 1, r = 2.7 * Math.sin(Math.PI * a) + 0.4;
      puff(Math.round((8.2 + 2.8 * Math.sin(a * 6 + k * 1.3)) * Z), Math.round((26.5 - 19 * a) * Z), r * Z * 0.9);
    }
    for (let k = 0; k < 3; k++) {
      const a = (u + k / 3 + 0.2) % 1, r = 1.8 * Math.sin(Math.PI * a) + 0.2;
      puff(Math.round((40 + 2 * Math.sin(a * 5 + k)) * Z), Math.round((15 - 7 * a) * Z), r * Z * 0.9);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return tetsubin_kettle_hi;
},
function(){
const chasen_whisk_hi = (() => {
  // 茶筅　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const bam = ramp(["#1e1208", "#3e2814", "#6a4a26", "#92683a", "#bc9060", "#dcb884", "#f2d8a6", "#fff0cc"], 20);
  const tw = ramp(["#0a0a10", "#2a2a34", "#4a4a5a"], 6);
  const TN = 20, TT = 22;
  function rad(s) { return 4.4 + 11.6 * Math.sin(Math.PI * Math.pow(s, 0.82)); }
  function yy(s) { return 27 + 33 * s + (s > 0.88 ? -8 * (s - 0.88) : 0); }
  const hd = mk();
  vcyl(hd, 29, 6, 39, 27, bam, (lx, ly, x, y) => (fbm(x * 0.5, y * 0.05) - 0.5) * 0.3 - 0.02 + (h2(x, (y / 7) | 0) > 0.9 ? -0.1 : 0));
  ell(hd, 34, 6.4, 5.2, 1.8, (nx, ny, nz, lx, ly, x, y) => pick(bam, 0.7 - ny * 0.2 - nx * 0.1, x, y, 0.06));
  rect(hd, 29, 17, 39, 20, (lx, ly, x, y) => { const nx = (lx - 34) / 5; return pick(bam, 0.35 + lt(nx, 0, Math.sqrt(Math.max(0, 1 - nx * nx))) * 0.7 + (ly < 18 ? 0.25 : -0.05), x, y, 0.06); });
  fin(hd);
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const spin = 4 * (2 * Math.PI / TN) * (t / N);
    const flex = 1 + 0.07 * Math.sin(2 * ph);
    blit(hd, 0, 0, 0, 0, 0);
    tclear();
    // 芯
    area(T, 14, 26, 54, 63, (lx, ly, x, y) => {
      if (ly < 27 || ly > 59) return 0;
      const s = (ly - 27) / 33, hw = rad(s) * flex * 0.58, q = (lx - (34 - hw)) / (2 * hw);
      if (q < 0 || q > 1) return 0;
      return pick(bam, 0.28 - Math.abs(q - 0.3) * 0.3 + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.12, x, y, 0.06);
    });
    const order = [];
    for (let k = 0; k < TN; k++) order.push([k, Math.cos(2 * Math.PI * k / TN + spin)]);
    order.sort((p, q) => p[1] - q[1]);
    for (const [k, z] of order) {
      const a = 2 * Math.PI * k / TN + spin, sn = Math.sin(a);
      let px = 34 + rad(0) * sn, py = yy(0);
      for (let i = 1; i <= 18; i++) {
        const s = i / 18;
        const nx2 = 34 + rad(s) * flex * sn * (1 + 0.02 * Math.sin(2 * ph + s * 3)), ny2 = yy(s);
        const lite = z < 0 ? 0.16 + 0.1 * z : 0.4 + 0.3 * (-sn) + 0.2 * z + (i % 5 === 0 ? -0.06 : 0);
        const c = lite + s * 0.1;
        cap(T, px, py, nx2, ny2, 0.82 - s * 0.12, 0.78 - s * 0.12, (nx, ny, nz, tt, ss, lx, ly, x, y) => pick(bam, c + (ss < -0.2 ? -0.1 : 0.05) + (h2(x, y) - 0.5) * 0.04, x, y, 0.04));
        px = nx2; py = ny2;
      }
    }
    // 結い糸
    rect(T, 27, 26, 41, 28, (lx, ly, x, y) => pick(tw, 0.4 + (ly < 27 ? 0.25 : 0) + (h2(x, y) - 0.5) * 0.1, x, y, 0.05));
    rect(T, 28, 28, 40, 29, () => tw[0]);
    fin(T);
    blit(T, 0, 0, 0, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return chasen_whisk_hi;
},
function(){
const natsume_caddy_hi = (() => {
  // 棗　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const lac = ramp(["#030206", "#0c0910", "#181320", "#2a2234", "#433a52", "#6a5c7e", "#a8a0c0", "#e8e4f4"], 20);
  const gold = ramp(["#4a2c06", "#7a4e10", "#c28a1c", "#ffcb3d", "#fff09a", "#ffffff"], 14);
  const wood = ramp(["#120a08", "#2a1a14", "#44302a", "#6a4a3c"], 10);
  const CY = 36, HW = 19.5, HH = 22.5, CUT = 29;
  function inside(lx, ly) { const nx = (lx - 34) / HW, ny = (ly - CY) / HH; return Math.pow(Math.abs(nx), 3.4) + Math.pow(Math.abs(ny), 3.4) < 1; }
  function lacV(lx, ly, x, y) {
    const nx = (lx - 34) / HW, ny = (ly - CY) / HH;
    const nz = Math.sqrt(Math.max(0.02, 1 - nx * nx * 0.85 - ny * ny * 0.5));
    let v = lt(nx * 0.95, ny * 0.7, nz) * 0.92 - 0.2 + (fbm(x * 0.04, y * 0.04) - 0.5) * 0.03;
    const a = (lx - 20.8) / 1.8, b = (ly - 38) / 9, hh = a * a + b * b;
    if (hh < 1) v += 0.45 * (1 - hh) + 0.08;
    const a2 = (lx - 22.5) / 1.2, b2 = (ly - 50) / 2.2, h3 = a2 * a2 + b2 * b2;
    if (h3 < 1) v += 0.25 * (1 - h3);
    if (nx * 0.7 + ny * 0.7 > 0.85) v += 0.06;
    return v;
  }
  function cloud(L, cx, cy, sc) {
    const cs = [[cx - 3.2 * sc, cy + 1.2 * sc, 2.7 * sc], [cx, cy - 0.6 * sc, 3.4 * sc], [cx + 3.4 * sc, cy + 1 * sc, 2.5 * sc], [cx + 0.6 * sc, cy + 2.6 * sc, 2.6 * sc]];
    area(L, cx - 8 * sc, cy - 6 * sc, cx + 9 * sc, cy + 7 * sc, (lx, ly, x, y) => {
      let m = 99;
      for (const c of cs) { const d = Math.sqrt((lx - c[0]) * (lx - c[0]) + (ly - c[1]) * (ly - c[1])) - c[2]; if (d < m) m = d; }
      if (m < 0 && m > -1.0) return pick(gold, 0.72 - m * -0.1 + (lx + ly) % 5 * 0.02 - (ly - cy) * 0.03, x, y, 0.05);
      if (m <= -1.0 && m > -2.6) return h2(x, y) > 0.62 ? pick(gold, 0.35 + (h2(y, x) - 0.5) * 0.3, x, y, 0.05) : 0;
      return 0;
    });
  }
  const rim = mk();
  rect(rim, 18, CUT - 6, 50, CUT + 3, (lx, ly, x, y) => pick(wood, 0.55 - Math.abs((lx - 22) / 30) * 0.5 + (fbm(x * 0.2, y * 0.05) - 0.5) * 0.12, x, y, 0.06));
  rect(rim, 18, CUT - 6, 50, CUT - 5, () => hex("#7a4e10"));
  fin(rim);
  const bd = mk();
  area(bd, 12, 10, 56, 62, (lx, ly, x, y) => {
    if (ly < CUT || !inside(lx, ly)) return 0;
    return pick(lac, lacV(lx, ly, x, y), x, y, 0.07);
  });
  cloud(bd, 27, 46, 1.25); cloud(bd, 43, 40, 1.05);
  area(bd, 12, 10, 56, 62, (lx, ly, x, y) => (ly >= CUT && inside(lx, ly) && h2(x * 3, y * 7) > 0.955 ? pick(gold, h2(y, x) > 0.5 ? 0.55 : 0.35, x, y, 0.02) : 0));
  fin(bd);
  const lid = mk();
  area(lid, 12, 4, 56, 40, (lx, ly, x, y) => {
    if (ly >= CUT - 0.5 || !inside(lx, ly)) return 0;
    if (ly > CUT - 2.6) return pick(gold, 0.22 + (1 - Math.abs((lx - 24) / 30)) * 0.3 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.1, x, y, 0.05);
    return pick(lac, lacV(lx, ly, x, y), x, y, 0.07);
  });
  cloud(lid, 27, 20, 0.9);
  area(lid, 12, 4, 56, 40, (lx, ly, x, y) => (ly < CUT - 2.6 && inside(lx, ly) && h2(x * 3, y * 7) > 0.955 ? pick(gold, h2(y, x) > 0.5 ? 0.55 : 0.35, x, y, 0.02) : 0));
  fin(lid);
  function render(t) {
    const u = t / N;
    const L = u < 0.14 ? 0 : u < 0.36 ? 5 * sm((u - 0.14) / 0.22) : u < 0.56 ? 5 : u < 0.8 ? 5 * (1 - sm((u - 0.56) / 0.24)) : 0;
    if (L > 0.3) blit(rim, 0, 0, 0, 0, 0, undefined, undefined, [0, Math.round((CUT - 6 - L) * Z), size, Math.round((CUT + 3) * Z)]);
    blit(bd, 0, 0, 0, 0, 0);
    blit(lid, 0, 0, 0, 0, -Math.round(L * Z));
    if (L > 2.5) spark(50 * Z, (CUT - L - 1) * Z, 5, hex("#fff09a"), hex("#ffffff"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return natsume_caddy_hi;
},
function(){
const furoshiki_wrap_hi = (() => {
  // 風呂敷包み　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const IND = ramp(["#050a24", "#0a1238", "#142058", "#1e3380", "#2c4aa8", "#4466cc", "#7a98e8"], 20);
  const pal = ramp(["#6a88c8", "#b8d0ff", "#ffffff"], 8);
  const grn = hex("#6ad0a0");
  const M = mk();
  function swirl(cx, cy, s) {
    let px = cx + Math.cos(0.4) * 0.5 * s, py = cy + Math.sin(0.4) * 0.5 * s;
    for (let t = 1; t <= 36; t++) {
      const k = t / 4, an = k * 0.95 + 0.4, r = (0.5 + 0.34 * k) * s, nx = cx + Math.cos(an) * r, ny = cy + Math.sin(an) * r;
      cap(M, px, py, nx, ny, 0.36 * s * 0.8 + 0.12, 0.36 * s * 0.8 + 0.12, () => 1);
      px = nx; py = ny;
    }
    cap(M, cx + 5 * s, cy + 1 * s, cx + 6.2 * s, cy, 0.4, 0.3, () => 1);
    cap(M, cx + 5 * s, cy - 1 * s, cx + 6.2 * s, cy, 0.4, 0.3, () => 1);
    cap(M, cx - 4 * s, cy + 3 * s, cx - 5.2 * s, cy + 4.2 * s, 0.45, 0.35, () => 2);
  }
  for (const [cx, cy] of [[20, 42], [34, 47], [48, 42], [27, 54], [41, 54]]) swirl(cx, cy, 1.5);
  for (const [cx, cy] of [[25, 28], [43, 28], [34, 33]]) swirl(cx, cy, 1.1);
  function cloth(x, y, v) {
    // 織り目
    v += (((x + y) & 1) ? 0.015 : -0.015) + (fbm(x * 0.5, y * 0.5) - 0.5) * 0.04;
    const m = M.d[y * size + x];
    if (m) return pick(m === 2 ? [grn, grn] : pal, 0.35 + v * 0.8, x, y, 0.04);
    return pick(IND, v, x, y, 0.06);
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    tclear();
    // 上のしぼり
    area(T, 12, 16, 56, 38, (lx, ly, x, y) => {
      const nx = (lx - 34) / 20.5, ny = (ly - 37) / 19;
      if (ly > 37 || nx * nx + ny * ny >= 1) return 0;
      const ang = Math.atan2(lx - 34, ly - 19.5), fold = Math.sin(ang * 9);
      let v = 0.55 + 0.22 * fold - 0.2 * (ly - 19) / 18 - 0.12 * nx + 0.08 * Math.sin(lx * 0.35 - ph);
      if (fold < -0.93) v = 0.05;
      return cloth(x, y, v);
    });
    // 箱を包んだ布
    area(T, 10, 32, 58, 62, (lx, ly, x, y) => {
      const nx = (lx - 34) / 21, ny = (ly - 45.5) / 13.5;
      if (Math.pow(Math.abs(nx), 5) + Math.pow(Math.abs(ny), 5) >= 1) return 0;
      let v = 0.62 - 0.18 * ny - 0.16 * nx + 0.1 * Math.sin(lx * 0.3 - ph) + 0.1 * Math.sin(ly * 0.5 + lx * 0.1);
      if (Math.abs(nx) > 0.88) v -= 0.12;
      if (ly < 34) v -= 0.25;
      if (Math.abs(lx - 22) < 0.4 && ly > 36) v = 0.12;
      if (Math.abs(lx - 46) < 0.4 && ly > 36) v = 0.12;
      return cloth(x, y, v);
    });
    // 結び目
    ell(T, 34, 19.5, 5.4, 4.2, (nx, ny, nz, lx, ly, x, y) => cloth(x, y, lt(nx, ny, nz) * 1.1 - 0.05 + 0.1 * Math.sin(nx * 7)));
    cap(T, 31, 19.8, 37, 18.8, 0.5, 0.5, () => IND[0]);
    // 端の揺れ
    for (const sd of [-1, 1]) {
      const w1 = 1.6 * Math.sin(ph + (sd < 0 ? 0.4 : 2.3)), w2 = 3.2 * Math.sin(ph + (sd < 0 ? 1.2 : 3.1));
      const b = [34 + sd * 3, 18], m = [34 + sd * 9 + w1, 11 - 0.5 * w1], tp = [34 + sd * 14 + w2, 6.5 + 0.6 * Math.abs(w2)];
      const fn = (nx, ny, nz, tt, s, lx, ly, x, y) => cloth(x, y, lt(nx, ny, nz) * 1.1 - 0.02);
      cap(T, b[0], b[1], m[0], m[1], 3, 2.6, fn);
      cap(T, m[0], m[1], tp[0], tp[1], 2.6, 1.7, fn);
      ell(T, m[0], m[1], 0.5, 0.5, () => pal[1]);
      ell(T, tp[0] - sd, tp[1] + 1, 0.5, 0.5, () => pal[1]);
    }
    fin(T);
    blit(T, 0, 0, 0, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return furoshiki_wrap_hi;
},
function(){
const wagasa_umbrella_hi = (() => {
  // 番傘　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const P = 16;
  const rd = ramp(["#3a0610", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58", "#ffc0a8"], 18);
  const cr = ramp(["#6a5238", "#a88c64", "#d0b488", "#ecd8ac", "#f8ecc8", "#fffaf0"], 16);
  const wd = ramp(["#2a1608", "#4a2a14", "#8a5a2a", "#b8844a", "#dcae6e", "#f4d8a0"], 16);
  const rib = hex("#4a2a14");
  const hd = mk();
  cap(hd, 34, 38, 34, 61, 2.6, 2.4, (nx, ny, nz, t, s, lx, ly, x, y) => pick(wd, lt(nx, ny, nz) * 1.1 + (fbm(x * 0.6, y * 0.05) - 0.5) * 0.2, x, y, 0.06));
  rect(hd, 31, 58, 38, 60, (lx, ly, x, y) => { const nx = (lx - 34.5) / 3.5; return pick(wd, 0.2 + lt(nx, 0, Math.sqrt(Math.max(0, 1 - nx * nx))) * 0.7, x, y, 0.06); });
  fin(hd);
  const hub = mk();
  ell(hub, 34, 31.5, 6.2, 5.2, (nx, ny, nz, lx, ly, x, y) => pick(wd, lt(nx, ny, nz) * 1.1 + (fbm(x * 0.3, y * 0.15) - 0.5) * 0.15, x, y, 0.06));
  ell(hub, 34, 31.5, 2.8, 2.3, (nx, ny, nz, lx, ly, x, y) => pick(wd, 0.1 + lt(nx, ny, nz) * 0.4, x, y, 0.06));
  ell(hub, 32.6, 29.8, 0.9, 0.7, () => wd[5]);
  fin(hub);
  function render(t) {
    const u = t / N, spin = (2 * Math.PI / 8) * u;
    blit(hd, 0, 0, 0, 0, 0);
    tclear();
    area(T, 6, 6, 62, 58, (lx, ly, x, y) => {
      const nx = (lx - 34) / 27, ny = (ly - 31.5) / 23, r2 = nx * nx + ny * ny;
      if (r2 >= 1) return 0;
      const r = Math.sqrt(r2), an = Math.atan2(ny, nx), a = an - spin;
      const sec = a / (2 * Math.PI) * P, idx = ((Math.floor(sec) % P) + P) % P, fr = sec - Math.floor(sec);
      const red = (idx & 1) === 0;
      let v = 0.8 - 0.5 * r - 0.3 * nx - 0.3 * ny + 0.14 * Math.sin(fr * Math.PI) + (fbm(x * 0.4, y * 0.4) - 0.5) * 0.07;
      const da = Math.abs(((an - 2 * Math.PI * u + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      if (da < 0.7) v += 0.22 * (1 - da / 0.7);
      if (r > 0.92) v -= 0.14;
      // 竹骨が透ける
      if ((fr < 0.05 || fr > 0.95) && r > 0.13) return pick(red ? rd : cr, v - 0.42, x, y, 0.05);
      if (r > 0.95) return rib;
      // 和紙の繊維
      if (h2(x * 5, y) > 0.985) v += 0.08;
      return pick(red ? rd : cr, v, x, y, 0.06);
    });
    // 骨の先の留め
    for (let k = 0; k < P; k++) {
      const a = (k + 0.5) / P * 2 * Math.PI + spin;
      ell(T, 34 + Math.cos(a) * 25.8, 31.5 + Math.sin(a) * 21.9, 0.7, 0.7, () => wd[4]);
    }
    fin(T);
    blit(T, 0, 0, 0, 0, 0);
    blit(hub, 0, 0, 0, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return wagasa_umbrella_hi;
},
function(){
const hakama_skirt_hi = (() => {
  // 袴　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], late = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // よりひも（2本をねじった太い縄）。rc は暗→明の色の並び
  function cord(L, x0, y0, x1, y1, r0, r1, rc, gk) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const tw = Math.sin((t * len * Z * 0.5 + s * 1.3) * 3) * 0.5 + 0.5;
      if (gk) GK = gk;
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.04, x, y, 0.06);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    for (const f of late) f();
    ctx.putImageData(frameData, 0, 0);
  }
  function sh(r, nx, ny, nz, x, y, add, d) { return pick(r, lt(nx, ny, nz) + (add || 0), x, y, d); }
  function noiseAt(x, y, s) { return fbm(x * s, y * s) - 0.5; }
  // 一時レイヤー（毎フレーム描き直す用）
  const T = mk();
  function tclear() { T.d.fill(0); T.gl.fill(0); T.lt = null; }
  // 縦の円柱（左右の丸みで陰影）
  function vcyl(L, x0, y0, x1, y1, r, add, d) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    rect(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const nx = (lx - cx) / hw, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      return pick(r, lt(nx, 0, nz) * 1.12 + (add ? add(lx, ly, x, y) : 0), x, y, d === undefined ? 0.06 : d);
    });
  }
  // 角を丸めた多角形（チャイキン分割）
  function smooth(p, n) {
    let q = p;
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q = o;
    }
    return q;
  }
  // 画素座標へ回転移動（blitと同じ向き）
  function xfp(lx, ly, a, cx, cy, tx, ty) {
    const px = (lx - cx) * Z, py = (ly - cy) * Z;
    return [cx * Z + (tx || 0) + px * Math.cos(a) - py * Math.sin(a), cy * Z + (ty || 0) + px * Math.sin(a) + py * Math.cos(a)];
  }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  // 塗りつぶし円（最終段で直接置く。縁なし）
  function dotc(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  const nav = ramp(["#060a22", "#10183a", "#1b2a5c", "#2a3f84", "#3f5aaa", "#6a86d0", "#9cb4ee"], 20);
  const cordC = ramp(["#7a82a0", "#9aa4c0", "#d0d8ec", "#ffffff"], 10);
  const sway = (ph, y) => 1.7 * Math.sin(ph - (y - 14) * 0.11) * Math.min(1, (y - 14) / 44);
  const board = mk();
  area(board, 21, 8, 47, 17, (lx, ly, x, y) => {
    const nx = (lx - 34) / 13, ny = (ly - 12.5) / 4.5;
    if (Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4) >= 1) return 0;
    return pick(nav, 0.62 - 0.3 * ny - 0.2 * nx + ((Math.floor(lx) & 3) === 0 ? -0.06 : 0) + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.06, x, y, 0.06);
  });
  rect(board, 22, 15, 46, 16, () => nav[1]);
  fin(board);
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    tclear();
    area(T, 6, 12, 62, 64, (lx, ly, x, y) => {
      if (ly < 14) return 0;
      const q = (ly - 14) / 45, hw = 11.5 + 12.6 * Math.pow(q, 1.12), dx = lx - 34 - sway(ph, ly);
      if (Math.abs(dx) > hw) return 0;
      const hem = 58 + 1.9 * Math.sin(lx * 0.38 - ph);
      if (ly > hem) return 0;
      const gap = (ly - 41) * 0.34;
      if (ly > 41 && Math.abs(dx) < gap) return Math.abs(dx) < gap - 1.2 ? pick(nav, 0.04 + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.04, x, y, 0.04) : pick(nav, 0.16, x, y, 0.04);
      const phs = dx / 3.7 + 100, fr = phs - Math.floor(phs), tri = fr < 0.5 ? fr * 2 : (1 - fr) * 2;
      let v = 0.18 + 0.5 * tri + 0.18 * q - 0.12 * (dx / 24);
      if (fr < 0.09) v = 0.06;
      if (ly > hem - 1.6) v -= 0.1;
      // 仙台平のこまかな縞と織り目
      v += (Math.sin(lx * 5.1) > 0.7 ? 0.035 : 0) + (((x + y) & 1) ? 0.012 : -0.012) + (fbm(x * 0.35, y * 0.35) - 0.5) * 0.04;
      return pick(nav, v, x, y, 0.06);
    });
    fin(T);
    blit(T, 0, 0, 0, 0, 0);
    blit(board, 0, 0, 0, 0, 0);
    // 腰ひも
    tclear();
    const s1 = sway(ph, 40), s2 = sway(ph, 30);
    const f = (nx, ny, nz, tt, s, lx, ly, x, y) => sh(cordC, nx, ny, nz, x, y, 0.05, 0.05);
    cap(T, 32.5, 15, 28 + s2 * 0.6, 29, 1.3, 1.2, f);
    cap(T, 28 + s2 * 0.6, 29, 27 + s1, 46, 1.2, 1.5, f);
    cap(T, 35.5, 15, 40 + s2 * 0.6, 29, 1.3, 1.2, f);
    cap(T, 40 + s2 * 0.6, 29, 41 + s1, 42, 1.2, 1.5, f);
    ell(T, 34, 14, 4, 2.6, (nx, ny, nz, lx, ly, x, y) => sh(cordC, nx, ny, nz, x, y, 0.1, 0.05));
    ell(T, 27 + s1, 47, 1.2, 1.2, (nx, ny, nz, lx, ly, x, y) => sh(cordC, nx, ny, nz, x, y, 0, 0.05));
    ell(T, 41 + s1, 43, 1.2, 1.2, (nx, ny, nz, lx, ly, x, y) => sh(cordC, nx, ny, nz, x, y, 0, 0.05));
    fin(T);
    blit(T, 0, 0, 0, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    late.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return hakama_skirt_hi;
}
]);
