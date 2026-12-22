window.pixelBatch("3051-hi",[
function(){
const shakuhachi_flute_hi = (() => {
  // 尺八　12fps・48コマ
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

  const bam = ramp(["#24100a", "#4a2810", "#7a4a1c", "#aa722e", "#d09c4a", "#eec878", "#fdeab0"], 18);
  const ivory = ramp(["#5a3c24", "#9a7646", "#d2b680", "#f1e2b2", "#fffbe2"], 10);
  const hole = ramp(["#0c0508", "#2a1210", "#52301c"], 6);
  const NODES = [22, 32, 43, 53];
  function hw(ly) {
    let h = 5.5 + (ly - 8) * 0.04;
    for (const n of NODES) { const d = Math.abs(ly - n - 0.2); if (d < 1.2) h += 0.8 * (1 - d / 1.2); }
    return h;
  }
  function grain(x, y) { return (fbm(x * 0.55, y * 0.045) - 0.5) * 0.36 + (fbm(x * 1.7 + 9, y * 0.12) - 0.5) * 0.12; }
  const fl = mk();
  rect(fl, 25, 9.5, 43, 57, (lx, ly, x, y) => {
    const h = hw(ly), nx = (lx - 34) / h;
    if (nx <= -1 || nx >= 1) return 0;
    const nz = Math.sqrt(1 - nx * nx);
    let v = lt(nx, 0, nz) * 1.12 + grain(x, y);
    // 竹の繊維にそう細い暗筋
    if (h2(x, (y / 9) | 0) > 0.93 && nx > -0.8) v -= 0.12;
    for (const n of NODES) {
      const dy = ly - n;
      if (dy > -1.7 && dy < -0.4) { v = 0.12 + 0.25 * (dy + 1.7) / 1.3 * 0.4; }
      else if (dy >= -0.4 && dy < 0.9) { GK = 1; v += 0.2 + 0.1 * (1 - Math.abs(dy - 0.25)); }
      else if (dy >= 0.9 && dy < 1.8) v -= 0.2 * (1 - (dy - 0.9) / 0.9);
    }
    return pick(bam, v, x, y, 0.06);
  });
  // 根元のふくらみ
  ell(fl, 35, 54, 10.5, 6.6, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 1.1 + (fbm(x * 0.4, y * 0.12) - 0.5) * 0.3;
    if (h2(x >> 1, y >> 1) > 0.94) v -= 0.1;
    return pick(bam, v, x, y, 0.07);
  });
  ell(fl, 37.6, 58.6, 5.4, 2, (nx, ny, nz, lx, ly, x, y) => pick(hole, 0.45 + ny * 0.3 - nx * 0.1, x, y, 0.1));
  // 指穴
  for (const hy of [16.5, 27, 37.5, 48]) {
    ell(fl, 34.7, hy, 2.6, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(ivory, 0.55 + 0.35 * (ny > 0 ? ny : ny * 0.4) + nx * -0.1, x, y, 0.06));
    ell(fl, 34.7, hy - 0.3, 2.1, 1.7, (nx, ny, nz, lx, ly, x, y) => pick(hole, 0.5 + ny * 0.35 - nx * 0.15, x, y, 0.1));
  }
  // 歌口
  ell(fl, 34, 9.6, 6.2, 3.1, (nx, ny, nz, lx, ly, x, y) => pick(ivory, 0.5 + 0.4 * (-ny) * 0.8 + 0.2 * -nx + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.12, x, y, 0.06));
  ell(fl, 34.4, 9.9, 4.3, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(hole, 0.45 + ny * 0.3 - nx * 0.1, x, y, 0.1));
  poly(fl, [[28.6, 8.6], [32.2, 9.4], [30.2, 12.2], [28.4, 11.4]], (lx, ly, x, y) => { GK = 2; return ivory[4]; });
  fin(fl);

  function render(t) {
    const ph = t * Math.PI * 2 / N, th = 0.07 * Math.sin(ph);
    blit(fl, th, 34, 58, 0, 0, -30 + t * 6, 7);
    const r = Math.max(0, Math.round(2 + 2.4 * Math.sin(ph)));
    const q = xfp(30, 8, th, 34, 58);
    spark(q[0], q[1] - 3, r, hex("#ffe9a0"), hex("#ffffff"));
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
return shakuhachi_flute_hi;
},
function(){
const biwa_lute_hi = (() => {
  // 琵琶　12fps・48コマ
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

  const wood = ramp(["#1c0a08", "#3a1a12", "#61301a", "#8c4a24", "#b56a32", "#d99454", "#f3c27a"], 18);
  const belly = ramp(["#4a2a14", "#8a5a34", "#b8844a", "#d8aa6c", "#f0cf98"], 12);
  const dark = ramp(["#120808", "#2a1a1c", "#4a2c2a", "#6e4440", "#98645a"], 10);
  const ivo = ramp(["#7a6c52", "#b6a88a", "#e0d4b4", "#f6eed6", "#fffbee"], 10);
  const PROF = [[19, 2], [22, 7], [28, 10.5], [36, 13.5], [46, 16.5], [54, 16], [60, 12], [63, 6], [64.5, 0]];
  function rxp(y, k) {
    for (let i = 1; i < PROF.length; i++) {
      if (y <= PROF[i][0]) { const a = PROF[i - 1], b = PROF[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]) - k; }
    }
    return -1;
  }
  const bd = mk();
  // 棹と曲がった頭
  cap(bd, 34, 13, 34, 8.5, 3.3, 3.3, (nx, ny, nz, t, s, lx, ly, x, y) => sh(dark, nx, ny, nz, x, y, 0.1, 0.05));
  cap(bd, 34, 8.5, 25, 6.8, 2.9, 2.6, (nx, ny, nz, t, s, lx, ly, x, y) => sh(dark, nx, ny, nz, x, y, 0.1, 0.05));
  for (const px of [27, 30]) {
    ell(bd, px, 10, 0.9, 1.1, () => ivo[3]);
  }
  vcyl(bd, 30, 11, 38, 34, dark, (lx, ly, x, y) => (fbm(x * 0.8, y * 0.05) - 0.5) * 0.14 + 0.08);
  for (const fy of [18, 23, 28]) {
    rect(bd, 29, fy, 39, fy + 2, (lx, ly, x, y) => pick(wood, 0.18 + (ly - fy) * 0.35 + (lx < 33 ? 0.15 : 0) + (fbm(x * 0.5, y * 0.5) - 0.5) * 0.08, x, y, 0.05));
    rect(bd, 29, fy + 2, 39, fy + 3, () => dark[0]);
  }
  // 胴
  area(bd, 14, 18, 54, 66, (lx, ly, x, y) => {
    const r = rxp(ly, 0);
    if (r <= 0) return 0;
    const nx = (lx - 34) / r;
    if (nx < -1 || nx > 1) return 0;
    const ny = (ly - 44) / 24, nz = Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
    let v = lt(nx * 0.95, ny * 0.7, nz) * 1.12 + (fbm(x * 0.05, y * 0.4) - 0.5) * 0.18;
    if (h2(x, y >> 2) > 0.95) v -= 0.08;
    return pick(wood, v, x, y, 0.07);
  });
  // 腹板
  area(bd, 14, 24, 54, 66, (lx, ly, x, y) => {
    const r = rxp(ly, 2.6);
    if (r <= 0 || ly < 24) return 0;
    const nx = (lx - 34) / r;
    if (nx < -1 || nx > 1) return 0;
    const g = Math.sin((lx * 3.2 + (fbm(x * 0.05, y * 0.12) - 0.5) * 9) * 3) * 0.5 + 0.5;
    const v = 0.5 + lt(nx * 0.9, (ly - 44) / 26 * 0.6, Math.sqrt(Math.max(0, 1 - nx * nx))) * 0.55 - 0.18 + g * 0.1 + (h2(x, y) - 0.5) * 0.04;
    return pick(belly, v, x, y, 0.06);
  });
  // 半月の音穴
  for (const m of [0, 1]) {
    const P = [[24, 38], [27.5, 36], [29, 39], [28, 44], [25, 45], [26.6, 41]].map(p => [m ? 68 - p[0] : p[0], p[1]]);
    poly(bd, smooth(P, 2), (lx, ly, x, y) => pick(dark, 0.1 + (ly - 36) * 0.02, x, y, 0.05));
  }
  // 撥皮と飾り
  rect(bd, 28, 55, 40, 58, (lx, ly, x, y) => pick(ivo, 0.55 + (lx < 34 ? 0.15 : -0.05) - (ly - 55) * 0.06 + (h2(x, y) - 0.5) * 0.05, x, y, 0.05));
  rect(bd, 28, 58, 40, 59, () => ivo[1]);
  rect(bd, 30, 55, 32, 56, () => ivo[4]);
  // 駒（弦をのせる小さな台）
  rect(bd, 29, 54, 39, 55, () => dark[1]);
  fin(bd);

  const pk = [[-4, 1], [3, -7], [11, -8], [14, -1], [12, 7], [4, 8]];
  const pkS = smooth(pk, 2);
  const A = 0.72, TX = Math.round(-2 * Z), TY = Math.round(-1 * Z);
  const strC = [hex("#a8b4cc"), hex("#e6eef9")];
  function render(t) {
    const u = t / N, t0 = 14 / N;
    const amp = u > t0 ? 2.6 * Math.exp(-(u - t0) * 7.5) : 0;
    blit(bd, A, 34, 38, TX, TY);
    tclear();
    for (let k = 0; k < 4; k++) {
      const sx = 31.2 + k * 1.2, ex = 29.8 + k * 2.8;
      const off = amp * Math.sin((t - 14) * (2.3 + k * 0.35) + k) * (k % 2 ? -1 : 1);
      const mx = (sx + ex) / 2 + off;
      for (const sg of [[sx, 20, mx, 40], [mx, 40, ex, 56]]) {
        cap(T, sg[0], sg[1], sg[2], sg[3], 0.5, 0.5, (nx, ny, nz, tt, s, lx, ly, x, y) => (s < -0.1 ? strC[0] : strC[1]));
      }
    }
    // 撥
    const ss = u < 0.08 ? 0 : u < 0.3 ? sm((u - 0.08) / 0.22) : 1;
    const rr = u < 0.3 ? 0 : u < 0.46 ? sm((u - 0.3) / 0.16) : 1;
    const px = 47 - 20 * ss * (1 - rr), py = 44 + 3 * ss * (1 - rr) - 11 * Math.sin(Math.PI * rr) * (u >= 0.3 ? 1 : 0);
    poly(T, pkS.map(p => [p[0] + px, p[1] + py]), (lx, ly, x, y) => {
      const v = 0.5 + (px - lx) * 0.02 * -1 + (py - ly) * 0.03 + (lx < px + 2 ? 0.3 : 0.0) + (h2(x, y) - 0.5) * 0.05 + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.12;
      return pick(ivo, v, x, y, 0.06);
    });
    cap(T, px - 3, py + 0.5, px + 3, py - 3, 0.5, 0.5, () => ivo[4]);
    cap(T, px + 4, py + 1, px + 12, py + 3, 0.5, 0.5, () => ivo[1]);
    fin(T);
    blit(T, A, 34, 38, TX, TY);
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
return biwa_lute_hi;
},
function(){
const akabeko_toy_hi = (() => {
  // 赤べこ　12fps・48コマ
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

  const red = ramp(["#2a0610", "#5e0e18", "#8c1422", "#c01e2c", "#e8383a", "#ff6a58", "#ffd0c0"], 18);
  const blk = ramp(["#0c0810", "#1c1424", "#2e2034", "#4a3a52"], 8);
  const wht = ramp(["#9890a8", "#c8c0d4", "#e6e0ec", "#ffffff"], 8);
  const cream = ramp(["#7a6a4a", "#b8a878", "#e8d8a0", "#fff4cc", "#ffffff"], 10);
  const gld = ramp(["#6a4408", "#b88418", "#ffcb3d", "#fff09a"], 8);
  const pnk = hex("#ff9a88");
  function paint(nx, ny, nz, x, y, add) {
    let v = lt(nx, ny, nz) * 1.05 + (add || 0) + (fbm(x * 0.07, y * 0.07) - 0.5) * 0.05;
    if (nx * 0.7 + ny * 0.7 > 0.55) v += 0.06;
    return pick(red, v, x, y, 0.06);
  }
  function spot(L, cx, cy, r) {
    ell(L, cx, cy, r, r, (nx, ny, nz, lx, ly, x, y) => pick(wht, lt(nx, ny, nz) * 1.1, x, y, 0.06));
    ell(L, cx + 0.3, cy + 0.3, r * 0.58, r * 0.58, (nx, ny, nz, lx, ly, x, y) => pick(blk, lt(nx, ny, nz) * 1.1 + 0.1, x, y, 0.06));
    ell(L, cx - r * 0.3, cy - r * 0.35, r * 0.18, r * 0.14, () => blk[3]);
  }
  function leg(L, x0, y0, x1, y1) {
    vcyl(L, x0, y0, x1, y1, red, (lx, ly, x, y) => (ly > 50 ? 0 : 0) + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05);
    rect(L, x0, y1 - 2, x1, y1 + 1, (lx, ly, x, y) => { const nx = (lx - (x0 + x1) / 2) / ((x1 - x0) / 2); return pick(blk, 0.35 + lt(nx, 0, Math.sqrt(Math.max(0, 1 - nx * nx))) * 0.8, x, y, 0.05); });
    rect(L, x0, 52, x1, 53, (lx, ly, x, y) => { const nx = (lx - (x0 + x1) / 2) / ((x1 - x0) / 2); return pick(gld, 0.35 + lt(nx, 0, Math.sqrt(Math.max(0, 1 - nx * nx))), x, y, 0.05); });
  }
  const legB = mk(); leg(legB, 21, 43, 26, 58); leg(legB, 38, 43, 43, 58); fin(legB);
  const tail = mk();
  cap(tail, 14, 36, 9, 31, 1.5, 1.2, (nx, ny, nz, t, s, lx, ly, x, y) => sh(blk, nx, ny, nz, x, y, 0.1));
  ell(tail, 7, 28.5, 2.6, 3.4, (nx, ny, nz, lx, ly, x, y) => pick(blk, lt(nx, ny, nz) * 1.1 + (h2(x, y) > 0.9 ? 0.15 : 0), x, y, 0.08));
  fin(tail);
  const bd = mk();
  ell(bd, 30, 38, 18, 12, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 1.05 + (fbm(x * 0.06, y * 0.06) - 0.5) * 0.05;
    // 左上のつや
    const a = (lx - 20) / 3, b = (ly - 31) / 5.5, hh = a * a + b * b;
    if (hh < 1) v += 0.3 * (1 - hh);
    if (nx * 0.7 + ny * 0.8 > 0.7) v += 0.08;
    return pick(red, v, x, y, 0.07);
  });
  leg(bd, 14, 44, 20, 58); leg(bd, 32, 44, 38, 58);
  spot(bd, 22, 35, 3.6); spot(bd, 32, 42, 3.4); spot(bd, 25, 46, 2.4); spot(bd, 33, 32, 2.6);
  fin(bd);
  const neck = mk();
  cap(neck, 37, 37, 45, 32, 6.5, 5.5, (nx, ny, nz, t, s, lx, ly, x, y) => paint(nx, ny, nz, x, y, -0.16));
  fin(neck);
  const head = mk();
  // 角と耳（頭の後ろ）
  cap(head, 48, 26, 46, 20, 2.3, 1.2, (nx, ny, nz, t, s, lx, ly, x, y) => pick(cream, lt(nx, ny, nz) * 1.1 - t * 0.0, x, y, 0.06));
  cap(head, 53, 25.5, 56, 20, 2.1, 1.1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(cream, lt(nx, ny, nz) * 1.1, x, y, 0.06));
  ell(head, 45.5, 19.2, 0.9, 0.6, () => blk[1]); ell(head, 56.2, 19.2, 0.9, 0.6, () => blk[1]);
  ell(head, 43.5, 27.5, 3.4, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(red, lt(nx, ny, nz) * 0.9 - 0.12, x, y, 0.07));
  ell(head, 50, 33, 9, 8.2, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 1.05 + (fbm(x * 0.07, y * 0.07) - 0.5) * 0.05;
    const a = (lx - 46) / 2.4, b = (ly - 28) / 3.4, hh = a * a + b * b;
    if (hh < 1) v += 0.3 * (1 - hh);
    return pick(red, v, x, y, 0.07);
  });
  ell(head, 58, 37, 4.4, 3.6, (nx, ny, nz, lx, ly, x, y) => pick(red, lt(nx, ny, nz) * 1.05 + 0.05, x, y, 0.07));
  ell(head, 60.6, 36.4, 1.4, 1.3, (nx, ny, nz, lx, ly, x, y) => pick(blk, lt(nx, ny, nz) * 1.1 + 0.15, x, y, 0.06));
  ell(head, 58.4, 40, 0.9, 0.5, () => blk[1]);
  // 目
  ell(head, 53, 31, 2.7, 2.9, (nx, ny, nz, lx, ly, x, y) => pick(wht, lt(nx, ny, nz) * 1.1, x, y, 0.06));
  ell(head, 53.6, 31.4, 1.5, 1.8, (nx, ny, nz, lx, ly, x, y) => pick(blk, 0.1, x, y, 0.06));
  ell(head, 53.1, 30.6, 0.5, 0.5, () => wht[3]);
  cap(head, 50.4, 28.3, 55.8, 27.4, 0.7, 0.7, () => blk[0]);
  spot(head, 48, 27, 1.8);
  ell(head, 48, 38.5, 2.5, 1.4, (nx, ny, nz, lx, ly, x, y) => (Math.abs(nx) + Math.abs(ny) < 1.2 && (x + y) % 2 === 0 ? pnk : red[12]));
  fin(head);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const th = 0.3 * (0.5 - 0.5 * Math.cos(2 * ph));
    const tw = 0.18 * Math.sin(ph);
    blit(legB, 0, 0, 0, 0, 0);
    blit(tail, tw, 14, 36, 0, 0);
    blit(bd, 0, 0, 0, 0, 0);
    blit(neck, 0, 0, 0, 0, 0);
    blit(head, th, 43, 33, 0, 0);
    // 体のつやが首ふりにあわせて光る
    const q = xfp(46, 28, th, 43, 33);
    if (t % 24 > 18) spark(q[0], q[1], 3 + (t % 24 - 18) % 3, hex("#ffd0c0"), hex("#ffffff"));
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
return akabeko_toy_hi;
},
function(){
const kokeshi_doll_hi = (() => {
  // こけし　12fps・48コマ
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

  const wood = ramp(["#6a4220", "#a8743a", "#c99a58", "#e6bd7c", "#f8dca4", "#fff4d8"], 16);
  const hair = ramp(["#05040a", "#0e0b14", "#1c1726", "#2f2840", "#4c4262", "#8274a0"], 14);
  const skin = ramp(["#c08a6a", "#d9a785", "#ecc7a2", "#f9ddbd", "#fff0d8"], 10);
  const rd = ramp(["#3a0610", "#8c1020", "#c82030", "#f04a50", "#ffc0b4"], 12);
  const gr = ramp(["#0c3020", "#1c5a38", "#2e8a52", "#5cc080", "#a8ecc0"], 10);
  const gd = ramp(["#6a4408", "#c28a1c", "#ffcb3d", "#fff09a"], 8);
  function hwAt(ly) { return 6.6 + 1.7 * Math.sin(Math.PI * Math.min(1, (ly - 27) / 38)); }
  const bd = mk();
  rect(bd, 31, 25, 38, 31, (lx, ly, x, y) => { const nx = (lx - 34.5) / 3.5; return pick(skin, 0.5 + lt(nx, 0, 0.7) * 0.7 - (ly < 28 ? 0.2 : 0), x, y, 0.05); });
  area(bd, 24, 27, 44, 64, (lx, ly, x, y) => {
    if (ly < 28 || ly > 62) return 0;
    const hw = hwAt(ly), nx = (lx - 34) / hw;
    if (nx <= -1 || nx >= 1) return 0;
    const nz = Math.sqrt(1 - nx * nx);
    const base = lt(nx, 0, nz) * 1.12;
    const gr1 = (fbm(x * 0.35, y * 0.03) - 0.5) * 0.14;
    if (ly < 31) { GK = 0; return pick(rd, base + 0.02 + gr1 * 0.5, x, y, 0.06); }
    if (ly >= 48 && ly < 51.5) return pick(gr, base + gr1 * 0.5, x, y, 0.06);
    if (ly >= 47 && ly < 48) return pick(gd, base * 0.9, x, y, 0.05);
    if (ly >= 51.5 && ly < 52.5) return pick(gd, base * 0.9, x, y, 0.05);
    if (ly >= 57.5 && ly < 60) return pick(rd, base, x, y, 0.06);
    // 木目
    const ring = Math.sin((lx * 1.6 + fbm(x * 0.05, y * 0.12) * 6) * 2.2) * 0.04;
    return pick(wood, base * 0.95 + gr1 + ring + 0.02, x, y, 0.06);
  });
  ell(bd, 34, 62, hwAt(62), 1.9, (nx, ny, nz, lx, ly, x, y) => pick(wood, 0.25 + lt(nx, ny, nz) * 0.4, x, y, 0.07));
  // 菊の葉
  for (const s of [[27.5, 43.5, 30.5, 40.5, 1.2, 0.8, 1], [40.5, 43.5, 37.5, 40.5, 1.2, 0.8, 0], [28, 34, 31, 36.5, 1, 0.7, 0], [40, 34, 37, 36.5, 1, 0.7, 1]]) {
    cap(bd, s[0], s[1], s[2], s[3], s[4], s[5], (nx, ny, nz, t, ss, lx, ly, x, y) => sh(gr, nx, ny, nz, x, y, s[6] ? 0.1 : -0.05));
  }
  fin(bd);
  const hd = mk();
  ell(hd, 34, 16, 12, 11.5, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 0.9 + (fbm(x * 0.1, y * 0.3) - 0.5) * 0.08;
    const a = (lx - 28) / 4.5, b = (ly - 9.5) / 2.2, hh = a * a + b * b;
    if (hh < 1) v += 0.55 * (1 - hh);
    return pick(hair, v, x, y, 0.06);
  });
  ell(hd, 34, 19.5, 9.2, 8.4, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.62 + lt(nx * 0.8, ny * 0.8, nz) * 0.55 - 0.3 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.04, x, y, 0.05));
  for (const cx of [24.6, 43.4]) {
    ell(hd, cx, 20.5, 3.4, 7, (nx, ny, nz, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.9 + (fbm(x * 0.1, y * 0.3) - 0.5) * 0.08;
      return pick(hair, v, x, y, 0.06);
    });
  }
  area(hd, 22, 6, 46, 20, (lx, ly, x, y) => {
    const nx = (lx - 34) / 12, ny = (ly - 16) / 11.5;
    if (nx * nx + ny * ny >= 1) return 0;
    if (ly > 15.2 + 1.3 * Math.cos((lx - 34) * 0.95) + Math.abs(lx - 34) * 0.2) return 0;
    let v = lt(nx, ny, Math.sqrt(1 - nx * nx - ny * ny)) * 0.9 + (fbm(x * 0.1, y * 0.3) - 0.5) * 0.08;
    const a = (lx - 28) / 4.5, b = (ly - 9.5) / 2.2, hh = a * a + b * b;
    if (hh < 1) v += 0.55 * (1 - hh);
    // 前髪の筋
    if (Math.sin((lx - 34) * 2.6 + 0.4) > 0.86) v -= 0.12;
    return pick(hair, v, x, y, 0.06);
  });
  // 顔
  cap(hd, 28.4, 20.6, 31.4, 20.6, 0.6, 0.6, () => hair[1]);
  cap(hd, 36.6, 20.6, 39.6, 20.6, 0.6, 0.6, () => hair[1]);
  ell(hd, 34, 22.2, 0.7, 0.6, () => skin[0]);
  ell(hd, 34, 25.2, 1.5, 0.8, (nx, ny, nz, lx, ly, x, y) => pick(rd, 0.45 - ny * 0.3, x, y, 0.06));
  for (const cx of [28.6, 39.4]) ell(hd, cx, 23.6, 1.9, 1.2, (nx, ny, nz, lx, ly, x, y) => ((Math.abs(nx) + Math.abs(ny) < 0.95) || (x + y) % 2 === 0 && nx * nx + ny * ny < 1 ? hex("#ff9a98") : hex("#f4b8a0")));
  fin(hd);

  function render(tt) {
    const ph = tt * Math.PI * 2 / N, th = 0.075 * Math.sin(ph);
    blit(bd, th, 34, 62, 0, 0);
    // 菊の花（花びらが順にほのかに光る）
    tclear();
    const act = Math.floor(tt / 4) % 10;
    for (let k = 0; k < 10; k++) {
      const an = k * Math.PI / 5, hot = k === act ? 1 : 0;
      ell(T, 34 + Math.cos(an) * 3.9, 39 + Math.sin(an) * 3.9, 2.4, 2.4, (nx, ny, nz, lx, ly, x, y) => pick(rd, lt(nx, ny, nz) * 1.1 + 0.08 + hot * 0.42, x, y, 0.06));
    }
    ell(T, 34, 39, 2.6, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(gd, lt(nx, ny, nz) * 1.2 + 0.15, x, y, 0.06));
    ell(T, 33.2, 38.2, 0.7, 0.7, () => gd[3]);
    fin(T);
    blit(T, th, 34, 62, 0, 0);
    blit(hd, th, 34, 62, 0, 0);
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
return kokeshi_doll_hi;
},
function(){
const temari_ball_hi = (() => {
  // 手毬　12fps・48コマ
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

  const navy = ramp(["#050a1e", "#0e1a3e", "#1b2f6a", "#2d4a96", "#5a7ed0", "#9ab4f0"], 16);
  const crim = ramp(["#2a0410", "#6a0e1e", "#a8182c", "#d82c3c", "#ff5a58", "#ffb4a8"], 16);
  const gold = ramp(["#3e2406", "#7a4e10", "#c28a1c", "#ffcb3d", "#fff09a", "#ffffff"], 16);
  const silk = ramp(["#4a5278", "#8892b8", "#c0c8e4", "#f0f4ff", "#ffffff"], 12);
  const R0 = 25, CX = 34, CY = 34, TILT = 0.5;
  const CEN = [];
  for (let k = 0; k < 6; k++) {
    for (const la of [0.62, -0.62]) {
      const lo = Math.PI / 6 + k * Math.PI / 3;
      CEN.push([Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)]);
    }
  }
  const ct = Math.cos(TILT), st = Math.sin(TILT);
  const cs = [], sn = [];
  for (let k = 0; k < 3; k++) { cs.push(Math.cos(k * Math.PI / 3)); sn.push(Math.sin(k * Math.PI / 3)); }
  const rx0 = Math.floor((CX - R0 - 0.5) * Z), rx1 = Math.ceil((CX + R0 + 0.5) * Z);
  const ry0 = Math.floor((CY - R0 - 0.5) * Z), ry1 = Math.ceil((CY + R0 + 0.5) * Z);
  const cxp = CX * Z, cyp = CY * Z, Rp = R0 * Z;
  function render(t) {
    const ph = t * Math.PI * 2 / N, ca = Math.cos(ph), sa = Math.sin(ph);
    for (let y = ry0; y <= ry1; y++) {
      for (let x = rx0; x <= rx1; x++) {
        const nx = (x + 0.5 - cxp) / Rp, ny = (y + 0.5 - cyp) / Rp, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        const nz = Math.sqrt(1 - d);
        const y1 = ny * ct - nz * st, z1 = ny * st + nz * ct;
        const qx = nx * ca + z1 * sa, qy = y1, qz = -nx * sa + z1 * ca;
        let col = 0, ed = 1;
        const ay = Math.abs(qy);
        if (ay < 0.05) col = 3; else if (ay < 0.085) col = 2; else if (ay < 0.105) col = 1;
        for (let k = 0; k < 3; k++) {
          const dd = Math.abs(qx * cs[k] + qz * sn[k]);
          if (dd < 0.04) col = 3; else if (dd < 0.07 && col < 2) col = 2; else if (dd < 0.088 && col < 1) col = 1;
        }
        if (ay > 0.975) col = ay > 0.992 ? 4 : 3;
        for (let c = 0; c < 12; c++) {
          const dp = qx * CEN[c][0] + qy * CEN[c][1] + qz * CEN[c][2];
          if (dp > 0.9985) { col = 4; break; }
          if (dp > 0.992) { col = 3; break; }
          if (dp > 0.978 && col === 0) { col = 2; break; }
        }
        // 絹糸の細かな巻き目
        const th = vn(qx * 38 + qz * 38, qy * 38) - 0.5;
        let v = lt(nx, ny, nz) * 1.08 + th * 0.12 + (col === 0 ? (Math.sin(qx * 70 + qz * 40) * Math.sin(qy * 70 + qz * 30) > 0.3 ? 0.05 : -0.03) : 0);
        if (nx * 0.7 + ny * 0.7 > 0.6) v += 0.06;
        const hl = (nx + 0.42) * (nx + 0.42) + (ny + 0.46) * (ny + 0.46);
        if (hl < 0.05) v += 0.2 * (1 - hl / 0.05);
        const r = col === 0 ? navy : col === 1 ? silk : col === 2 ? crim : col === 3 ? gold : silk;
        let c0 = pick(r, col === 1 || col === 4 ? v * 0.9 + 0.12 : v, x, y, 0.06);
        fb[y * size + x] = c0;
      }
    }
    for (let i = 0; i < 12; i++) {
      const c = CEN[i];
      const x1 = c[0] * ca - c[2] * sa, z1 = c[0] * sa + c[2] * ca, y1 = c[1];
      const ny = y1 * ct + z1 * st, nz = -y1 * st + z1 * ct;
      if (nz < 0.35) continue;
      const b = 0.5 + 0.5 * Math.sin(ph * 2 + i * 2.1);
      if (b > 0.9) spark((CX + x1 * R0) * Z, (CY + ny * R0) * Z, 5, hex("#fff09a"), hex("#ffffff"));
      else if (b > 0.8) spark((CX + x1 * R0) * Z, (CY + ny * R0) * Z, 2, hex("#fff09a"), hex("#ffffff"));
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
return temari_ball_hi;
},
function(){
const daruma_otoshi_hi = (() => {
  // だるま落とし　12fps・48コマ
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

  const RAMPS = {
    g: ramp(["#06200f", "#1c5a38", "#2e8a52", "#5cc080", "#b8f0c8"], 14),
    y: ramp(["#4a2c06", "#a8741a", "#d9a028", "#ffcb3d", "#fff6b0"], 14),
    b: ramp(["#0a1850", "#1c3a8a", "#2d5cc0", "#5c8ae8", "#b8d4ff"], 14),
    o: ramp(["#5a1a0a", "#a8421a", "#e0702a", "#ff9a3c", "#ffd9a0"], 14)
  };
  const red = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 16);
  const skin = ramp(["#9a7a68", "#c9a98f", "#ecd2b8", "#fff0de", "#fffaf2"], 10);
  const inkc = ramp(["#100810", "#251728", "#46324f"], 6);
  const wd = ramp(["#3a2008", "#5a3216", "#8a5a2a", "#b8844a", "#dcae6e", "#f4d8a0", "#fff0c8"], 16);
  // 横から見た丸い木駒
  function disc(L, cx, cy, w, h, key) {
    const hw = w / 2, hh = h / 2, R = RAMPS[key], rr0 = 3.2;
    rect(L, cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const ex = Math.abs(lx - cx) - (hw - rr0);
      let nx = 0, ny = (ly - cy) / hh;
      if (ex > 0) nx = (lx < cx ? -1 : 1) * ex / rr0;
      const dd = nx * nx + ny * ny * (ex > 0 ? 0.35 : 1);
      if (dd > 1.04 && ex > 0) return 0;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny * 0.9));
      let v = lt(nx, ny * 0.9, nz) * 1.1 + (fbm(x * 0.05, y * 0.5) - 0.5) * 0.12;
      if (ly < cy - hh + 1.2) v += 0.16;
      if (ly > cy + hh - 1) v -= 0.12;
      if (ly > cy - hh * 0.55 && ly < cy - hh * 0.3 && ex < 0) v += 0.12;
      return pick(R, v, x, y, 0.06);
    });
  }
  const dyn = (key, cx, cy, w) => { const L = mk(); disc(L, cx, cy, w, 8, key); return fin(L); };
  const dG = dyn("g", 23, 57, 24), dY = dyn("y", 23, 49, 22), dB = dyn("b", 23, 41, 22), dO = dyn("o", 23, 33, 22);
  const hd = mk();
  const hy = 21;
  ell(hd, 23, hy, 10.8, 10.2, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 1.05 + (fbm(x * 0.08, y * 0.08) - 0.5) * 0.06;
    const a = (lx - 17.5) / 2.2, b = (ly - (hy - 4)) / 4, hh = a * a + b * b;
    if (hh < 1) v += 0.3 * (1 - hh);
    return pick(red, v, x, y, 0.07);
  });
  ell(hd, 23, hy + 1, 7.8, 6.8, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.62 + (lt(nx * 0.7, ny * 0.7, nz) - 0.6) * 0.6, x, y, 0.06));
  cap(hd, 18, hy - 3.6, 21.4, hy - 5.2, 0.9, 0.9, () => inkc[0]);
  cap(hd, 28, hy - 3.6, 24.6, hy - 5.2, 0.9, 0.9, () => inkc[0]);
  for (const ex of [19.6, 26.4]) {
    ell(hd, ex, hy - 0.5, 2.2, 2, (nx, ny, nz, lx, ly, x, y) => pick(inkc, 0.3 + ny * 0.2, x, y, 0.05));
    ell(hd, ex - 0.6, hy - 1, 0.7, 0.7, () => skin[4]);
  }
  cap(hd, 22, hy + 3.4, 18.6, hy + 4.4, 0.8, 0.5, () => inkc[0]);
  cap(hd, 24, hy + 3.4, 27.4, hy + 4.4, 0.8, 0.5, () => inkc[0]);
  for (const cx of [16.8, 29.2]) ell(hd, cx, hy + 2.6, 1.6, 1, (nx, ny, nz, lx, ly, x, y) => ((x + y) & 1 ? hex("#ff9a8a") : hex("#ffc0b0")));
  fin(hd);
  const hm = mk();
  cap(hm, 41, 41, 56.5, 41, 1.9, 2.1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(wd, lt(nx, ny, nz) * 1.1 + (fbm(x * 0.4, y * 0.05) - 0.5) * 0.15 - 0.02, x, y, 0.06));
  vcyl(hm, 34, 33, 41.5, 49, wd, (lx, ly, x, y) => (fbm(x * 0.08, y * 0.4) - 0.5) * 0.2 + (ly < 34.5 || ly > 47.5 ? -0.1 : 0));
  rect(hm, 34, 33, 41.5, 34, () => wd[1]); rect(hm, 34, 48, 41.5, 49, () => wd[1]);
  rect(hm, 34, 36, 41.5, 37, () => wd[2]); rect(hm, 34, 45, 41.5, 46, () => wd[2]);
  fin(hm);

  function render(t) {
    const u = t / N;
    const ma = u < 0.3 ? 0.85 * (1 - sm(u / 0.3)) : u < 0.6 ? 0.85 * sm((u - 0.3) / 0.3) : 0.85;
    let dxb = 0;
    if (u >= 0.27 && u < 0.31) dxb = -8 * sm((u - 0.27) / 0.04);
    else if (u >= 0.31 && u < 0.62) dxb = -8 * (1 - sm((u - 0.31) / 0.31));
    const dy = 2.4 * Math.abs(dxb) / 8;
    blit(dG, 0, 0, 0, 0, 0);
    blit(dY, 0, 0, 0, 0, 0);
    blit(dB, 0, 0, 0, Math.round(dxb * Z), 0);
    blit(dO, 0, 0, 0, 0, Math.round(dy * Z));
    blit(hd, 0, 0, 0, 0, Math.round(dy * Z));
    blit(hm, ma, 56, 41, 0, 0);
    if (u >= 0.28 && u < 0.36) spark(36 * Z, 41 * Z, u < 0.32 ? 8 : 5, hex("#fff09a"), hex("#ffffff"));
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
return daruma_otoshi_hi;
},
function(){
const paper_balloon_hi = (() => {
  // 紙風船　12fps・48コマ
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

  const RR = [
    ramp(["#3a0610", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a68", "#ffd0c0"], 16),
    ramp(["#5a3606", "#a8741a", "#d9a028", "#ffcb3d", "#ffe066", "#fff6b0", "#ffffe0"], 16),
    ramp(["#0a1850", "#1c3a8a", "#2d5cc0", "#4a82e8", "#7aaaff", "#b8d4ff", "#eef6ff"], 16),
    ramp(["#06240f", "#1c5a38", "#2e8a52", "#4cb870", "#78e090", "#b0f4c0", "#eaffee"], 16)
  ];
  const seam = hex("#4a2a38"), paperW = hex("#fff6e8"), paperS = hex("#d8c8b0");
  function balloon(L, cx, cy, rx, ry) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const m = Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(ny), 2.4);
      if (m >= 1) return 0;
      const q = nx / Math.sqrt(Math.max(0.2, 1 - ny * ny * 0.75));
      const lon = Math.asin(q < -1 ? -1 : q > 1 ? 1 : q) + 0.55;
      const pos = (lon + Math.PI / 2) / (Math.PI / 4.2);
      const idx = Math.floor(pos), fr = pos - idx;
      if (fr < 0.045 || fr > 0.955) return seam;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx * 0.8 - ny * ny * 0.8));
      // 紙の繊維と、うすく透ける内側の光
      let v = lt(nx * 0.8, ny * 0.8, nz) * 0.95 + 0.1 + 0.16 * Math.sin(fr * Math.PI) + (fbm(x * 0.35, y * 0.35) - 0.5) * 0.08;
      if (h2(x >> 1, y >> 1) > 0.97) v += 0.06;
      if (m > 0.86) v -= 0.1 * (m - 0.86) / 0.14;
      return pick(RR[((idx % 4) + 4) % 4], v, x, y, 0.07);
    });
  }
  function render(t) {
    const u = t / N;
    let hop = 0, s = 0;
    if (u < 0.6) hop = 11 * Math.sin(Math.PI * u / 0.6);
    else if (u < 0.76) s = Math.sin(Math.PI * (u - 0.6) / 0.16);
    else if (u < 0.9) s = -0.4 * Math.sin(Math.PI * (u - 0.76) / 0.14);
    const rx = 24.5 * (1 + 0.15 * s), ry = 20.5 * (1 - 0.2 * s);
    const cy = 57 - ry - hop;
    tclear();
    balloon(T, 34, cy, rx, ry);
    // 上下のくぼみ
    ell(T, 34, cy - ry + 1.8, 3.6, 1.4, (nx, ny, nz, lx, ly, x, y) => (ny < 0.1 ? seam : paperS));
    ell(T, 34, cy - ry + 1.4, 1.6, 0.6, () => paperW);
    ell(T, 34, cy + ry - 1.8, 3.6, 1.4, (nx, ny, nz, lx, ly, x, y) => (ny > -0.1 ? seam : paperS));
    ell(T, 34, cy + ry - 2, 1.6, 0.6, () => paperS);
    // つや
    ell(T, 23, cy - 8, 2.4, 4.6, (nx, ny, nz, lx, ly, x, y) => (nx * nx + ny * ny < 0.55 ? paperW : ((x + y) & 1 ? paperW : 0)));
    ell(T, 27.5, cy - 13, 0.8, 0.8, () => paperW);
    // 着地のしわ
    if (s > 0.25) {
      const by = cy + ry;
      cap(T, 34 - 11, by - 4, 34 - 7, by - 2.4, 0.5, 0.5, () => seam);
      cap(T, 34 + 11, by - 4, 34 + 7, by - 2.4, 0.5, 0.5, () => seam);
      cap(T, 34 - 4, by - 1.6, 34 + 4, by - 1.4, 0.4, 0.4, () => seam);
      cap(T, 34 - 15, by - 8, 34 - 11, by - 6.4, 0.4, 0.4, () => seam);
      cap(T, 34 + 15, by - 8, 34 + 11, by - 6.4, 0.4, 0.4, () => seam);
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
return paper_balloon_hi;
},
function(){
const fukimodoshi_hi = (() => {
  // 吹き戻し　12fps・48コマ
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

  const rd = ramp(["#2a0610", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff8a78", "#ffd8c8"], 16);
  const gn = ramp(["#06200f", "#1c5a38", "#2e8a52", "#4cb870", "#8fe0a0", "#d0ffd8"], 14);
  const yl = ramp(["#5a3606", "#a8741a", "#d9a028", "#ffcb3d", "#ffe066", "#fff6b0"], 14);
  const sepG = hex("#143a28"), sepY = hex("#7a4e10");
  const mouth = mk();
  area(mouth, 7, 28, 23, 40, (lx, ly, x, y) => {
    const r = 3 + (lx - 8) / 14 * 2.2, ny = (ly - 34) / r;
    if (lx < 8 || lx > 22 || ny <= -1 || ny >= 1) return 0;
    const nz = Math.sqrt(1 - ny * ny);
    let v = lt(0, ny, nz) * 1.15 + 0.04 + (fbm(x * 0.2, y * 0.35) - 0.5) * 0.08;
    return pick(rd, v, x, y, 0.06);
  });
  ell(mouth, 7.8, 34, 2.2, 3.4, (nx, ny, nz, lx, ly, x, y) => pick(ramp(["#8a8296", "#d8d0e0", "#ffffff"], 6), 0.5 + (nx < 0 ? 0.2 : 0) - ny * 0.25, x, y, 0.07));
  ell(mouth, 7.9, 34, 1.2, 2.1, (nx, ny, nz, lx, ly, x, y) => pick(ramp(["#2a0610", "#6e0f1e"], 4), 0.3 - ny * 0.2, x, y, 0.05));
  rect(mouth, 20, 29, 23, 39, (lx, ly, x, y) => { const ny = (ly - 34) / 5; return pick(ramp(["#8a8296", "#d8d0e0", "#ffffff"], 8), 0.5 + (lx < 21 ? 0.3 : 0) - ny * 0.3, x, y, 0.06); });
  fin(mouth);
  function render(t) {
    const u = t / N;
    const e = u < 0.1 ? 0 : u < 0.3 ? sm((u - 0.1) / 0.2) : u < 0.5 ? 1 : u < 0.8 ? 1 - sm((u - 0.5) / 0.3) : 0;
    const ls = 22 * e, rc = 13 - 4.5 * e, xe = 22 + ls;
    tclear();
    if (ls > 0.5) {
      area(T, 20, 28, xe + 2, 40, (lx, ly, x, y) => {
        const ny = (ly - 34) / 4.6;
        if (ny < -1 || ny > 1 || lx > xe + 1 || lx < 21) return 0;
        const w = (lx - 21) + (ly - 34) * 1.1 + 200, fr = (w / 3.6) % 1, idx = Math.floor(w / 3.6) & 1;
        if (fr < 0.1) return idx ? sepG : sepY;
        const nz = Math.sqrt(1 - ny * ny);
        const v = lt(0, ny, nz) * 1.12 + 0.08 + (fbm(x * 0.4, y * 0.4) - 0.5) * 0.08;
        return pick(idx ? gn : yl, v, x, y, 0.06);
      });
    }
    const ccx = xe + rc * 0.75, ccy = 34, spin = e * 1.2;
    area(T, ccx - rc, ccy - rc, ccx + rc, ccy + rc, (lx, ly, x, y) => {
      const dx = lx - ccx, dy = ly - ccy, r = Math.sqrt(dx * dx + dy * dy);
      if (r >= rc) return 0;
      if (r < 1.6) return sepY;
      const an = Math.atan2(dy, dx), w = (r / rc) * 2.3 + an / (2 * Math.PI) + spin;
      const idx = Math.floor(w * 2) & 1, fr2 = w * 2 - Math.floor(w * 2);
      const nx = dx / rc, ny = dy / rc, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const v = lt(nx * 0.8, ny * 0.8, nz) * 0.95 + 0.1 + (fbm(x * 0.4, y * 0.4) - 0.5) * 0.06;
      if (fr2 < 0.2) return idx ? sepY : sepG;
      return pick(idx ? yl : gn, v + (fr2 < 0.3 ? -0.08 : 0), x, y, 0.06);
    });
    fin(T);
    blit(mouth, 0, 0, 0, 0, 0);
    blit(T, 0, 0, 0, 0, 0);
    // 吹き口をおおうように前面に（口の部分は重ね順の都合で再描画）
    blit(mouth, 0, 0, 0, 0, 0, undefined, undefined, [Math.round(20 * Z), 0, size, size]);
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
return fukimodoshi_hi;
},
function(){
const otedama_bags_hi = (() => {
  // お手玉　12fps・48コマ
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

  const RR = [
    ramp(["#2a0610", "#5e0e18", "#a3162a", "#d02432", "#ec3d3c", "#ff7a68", "#ffd0c0"], 16),
    ramp(["#14083a", "#3a1a5a", "#5e2e8c", "#8650b8", "#b080e0", "#d8b0ff", "#f4e6ff"], 16),
    ramp(["#08184a", "#14306a", "#245aa8", "#3c82d8", "#6cb0f4", "#b0dcff", "#eaf6ff"], 16)
  ];
  const gd = ramp(["#7a4e10", "#c28a1c", "#ffcb3d", "#fff09a"], 6);
  function bagLayer(kind) {
    const L = mk(), R = RR[kind], cx = 34, cy = 36;
    area(L, cx - 14, cy - 12, cx + 14, cy + 12, (lx, ly, x, y) => {
      const nx = (lx - cx) / 12.5, ny = (ly - cy) / 9.5, m = Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3);
      if (m >= 1) return 0;
      const sx = nx < 0 ? -1 : 1, sy = ny < 0 ? -1 : 1;
      const gx = sx * nx * nx * 0.9, gy = sy * ny * ny * 0.9;
      const nz = Math.sqrt(Math.max(0.05, 1 - gx * gx - gy * gy));
      let v = lt(gx, gy, nz) * 1.1 + 0.08 + (m > 0.78 ? 0.05 : 0);
      if (m > 0.68 && m < 0.78) return R[0];
      if (m >= 0.78) v += 0.06;
      // ちりめんのしぼ
      v += (vn(x * 0.9, y * 0.9) - 0.5) * 0.1 + (h2(x, y) - 0.5) * 0.04;
      const px = lx - cx, py = ly - cy;
      if (m < 0.6) {
        if (kind === 0) {
          // 金の小さな桜
          const gx2 = ((px + 40) % 6) - 3 + (Math.floor((py + 40) / 3) & 1 ? 1.5 : -1.5), gy2 = ((py + 40) % 3) - 1.5;
          const rr0 = Math.hypot(gx2 * 0.7, gy2 * 1.2);
          if (rr0 < 0.55) return pick(gd, 0.55 + v * 0.5, x, y, 0.05);
        } else if (kind === 1) {
          const a1 = (px + py + 80) % 5.5, a2 = (px - py + 80) % 5.5;
          if (a1 < 0.7 || a2 < 0.7) return pick(ramp(["#a898c8", "#e6dcf8", "#ffffff"], 6), 0.4 + v * 0.7, x, y, 0.05);
        } else {
          const gxs = px + 40, gys = py + 40, row = Math.floor(gys / 2.6), off = (row & 1) * 2.6;
          const dd = Math.hypot(((gxs + off) % 5.2) - 2.6, (gys % 2.6) * 1.3 - 0.0);
          if (Math.abs(dd - 2.35) < 0.5 && (gys % 2.6) > 0.2) return pick(ramp(["#3c82d8", "#b0dcff", "#ffffff"], 6), 0.4 + v * 0.7, x, y, 0.05);
        }
      }
      return pick(R, v, x, y, 0.06);
    });
    // 中央の縫い止め
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
      rect(L, cx + dx * 0.9 - 0.4, cy + dy * 0.9 - 0.4, cx + dx * 0.9 + 0.4, cy + dy * 0.9 + 0.4, () => (dx || dy ? R[2] : R[0]));
    }
    return fin(L);
  }
  const bags = [bagLayer(0), bagLayer(1), bagLayer(2)];
  function render(t) {
    const ph = t * Math.PI * 2 / N, arr = [];
    for (let i = 0; i < 3; i++) {
      const th = ph + i * 2 * Math.PI / 3;
      arr.push({ x: 34 + 15 * Math.cos(th), y: 36 + 9 * Math.sin(th), a: 0.3 * Math.sin(th * 2 + i), k: i, d: Math.sin(th) });
    }
    arr.sort((p, q) => p.d - q.d);
    for (const b of arr) blit(bags[b.k], b.a, 34, 36, Math.round((b.x - 34) * Z), Math.round((b.y - 36) * Z));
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
return otedama_bags_hi;
},
function(){
const menko_discs_hi = (() => {
  // めんこ　12fps・48コマ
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

  const BL = ramp(["#050a1e", "#0e1a3e", "#1b2f6a", "#2d4a96", "#4a6cc0", "#8aa6e8"], 14);
  const GD = ramp(["#4a2806", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffe0"], 14);
  const RD = ramp(["#2a0610", "#5e0e18", "#a3162a", "#d02432", "#ec3d3c", "#ff8a78"], 14);
  const PAPER = ramp(["#6a4a30", "#a8885c", "#c8b890", "#e6d8b0"], 8);
  function faceA(nx, ny, x, y) {
    const r = Math.sqrt(nx * nx + ny * ny), an = Math.atan2(ny, nx);
    const lit = 0.55 - 0.2 * ny - 0.16 * nx + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.05;
    if (r > 0.9) return pick(BL, lit + (Math.floor((an + 3.2) * 4) % 2 ? 0.06 : 0), x, y, 0.05);
    if (r > 0.8) return pick(GD, lit + 0.12, x, y, 0.05);
    if (r < 0.14) return pick(BL, lit, x, y, 0.05);
    if (r < 0.3) return pick(GD, lit + 0.1, x, y, 0.05);
    const sec = Math.floor((an + Math.PI) / (2 * Math.PI) * 16);
    if (r < 0.38) return pick(RD, lit - 0.1, x, y, 0.05);
    const k = Math.abs(((an + Math.PI) / (2 * Math.PI) * 16) % 1 - 0.5);
    if (k > 0.44 && r > 0.4) return pick(GD, lit - 0.1, x, y, 0.05);
    return pick(RD, lit + ((sec & 1) ? 0.0 : 0.1) + (r > 0.64 ? -0.12 : 0.05) + (k < 0.1 && r < 0.7 ? 0.1 : 0), x, y, 0.05);
  }
  function faceB(nx, ny, x, y) {
    const r = Math.sqrt(nx * nx + ny * ny), an = Math.atan2(ny, nx);
    const lit = 0.55 - 0.2 * ny - 0.16 * nx + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.05;
    if (r > 0.9) return pick(RD, lit, x, y, 0.05);
    if (r > 0.8) return pick(GD, lit + 0.12, x, y, 0.05);
    const rs = 0.74 * (0.38 + 0.62 * Math.pow(Math.abs(Math.cos(2.5 * (an + Math.PI / 2))), 1.6));
    if (r < 0.2) return pick(RD, lit, x, y, 0.05);
    if (r < rs) return pick(GD, lit + 0.1 + (r < rs - 0.06 ? 0.05 : -0.12), x, y, 0.05);
    return pick(BL, lit + (Math.sin(r * 40) > 0.6 ? 0.06 : 0), x, y, 0.05);
  }
  function menko(L, cx, cy, R, c, side) {
    const ry = Math.max(R * Math.abs(c), 2.2);
    // 厚紙の側面（積み重なった紙の層）
    area(L, cx - R, cy - 1, cx + R, cy + ry + 3.5, (lx, ly, x, y) => {
      const nx = (lx - cx) / R, ny = (ly - (cy + 2.6)) / ry;
      if (nx * nx + ny * ny >= 1 || ly < cy) return 0;
      const layer = Math.sin(ly * 5.2) > 0.5 ? 0.12 : 0;
      return pick(PAPER, 0.35 + (nx < 0 ? 0.25 : 0) - (ly - cy) * 0.05 + layer + (h2(x, y) - 0.5) * 0.06, x, y, 0.05);
    });
    area(L, cx - R, cy - ry, cx + R, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / R, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return 0;
      return side ? faceB(nx, ny, x, y) : faceA(nx, ny, x, y);
    });
  }
  function render(t) {
    const u = t / N;
    tclear();
    menko(T, 25, 41, 17.5, 1, 1);
    let phi = 0, hop = 0;
    if (u >= 0.05 && u < 0.45) { const q = (u - 0.05) / 0.4; phi = Math.PI * sm(q); hop = 9 * Math.sin(Math.PI * q); }
    else if (u >= 0.45 && u < 0.55) phi = Math.PI;
    else if (u >= 0.55 && u < 0.95) { const q = (u - 0.55) / 0.4; phi = Math.PI + Math.PI * sm(q); hop = 9 * Math.sin(Math.PI * q); }
    else if (u >= 0.95) phi = 2 * Math.PI;
    const c = Math.cos(phi);
    menko(T, 42, 31 - hop, 17.5, c, c < 0 ? 1 : 0);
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
return menko_discs_hi;
}
]);
