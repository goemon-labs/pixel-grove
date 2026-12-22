window.pixelBatch("3071-hi",[
function(){
const haori_jacket_hi = (() => {
  // 羽織　12fps・48コマ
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

  const grn = ramp(["#041008", "#0c2418", "#16402a", "#225c3c", "#347a50", "#4e9c6c", "#82c89c"], 20);
  const lin = ramp(["#2a0814", "#4a1020", "#7a1c34", "#a8304a", "#c8506a", "#e890a4"], 14);
  const cordC = ramp(["#808aa4", "#b0bcd0", "#e0e8f4", "#ffffff"], 10);
  const navy = hex("#14143a");
  function silk(x, y, v) { return v + (((x >> 1) + (y >> 1)) & 1 ? 0.012 : -0.012) + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.04; }
  function sleeveL(px, py, sd) {
    const L = mk(), x0 = sd < 0 ? px - 14 : px - 1, x1 = sd < 0 ? px + 1 : px + 14;
    area(L, x0, py - 2, x1, py + 38, (lx, ly, x, y) => {
      const q = (lx - x0) / (x1 - x0), yy = ly - py;
      if (yy > 35.5) return 0;
      const cr = Math.max(0, 2.6 - Math.min(q, 1 - q) * 14);
      if (yy > 33 && cr > 0 && yy - 33 > 3 - cr) return 0;
      let v = 0.62 + 0.16 * Math.sin(lx * 0.8 + (sd < 0 ? 0 : 2)) + 0.2 * (sd < 0 ? (1 - q) - 0.5 : q - 0.5) * 1 - 0.1 * yy / 36;
      if (yy > 32.6) v = 0.1;
      if (yy < 3 && yy >= 0) v -= 0.1;
      // 袖口のたまり影
      if (yy > 30 && yy <= 32.6) v -= 0.12;
      return pick(grn, silk(x, y, v), x, y, 0.06);
    });
    return fin(L);
  }
  const sL = sleeveL(22.5, 14, -1), sR = sleeveL(45.5, 14, 1);
  const bd = mk();
  area(bd, 18, 8, 50, 62, (lx, ly, x, y) => {
    if (ly < 9 || ly > 59.5) return 0;
    const q = (lx - 21) / 26;
    if (q < 0 || q > 1) return 0;
    if (ly < 13 && Math.abs(lx - 34) < 6) return 0;
    let v = 0.6 + 0.2 * Math.sin(lx * 0.75) - 0.22 * (q - 0.5) - 0.1 * (ly - 9) / 50;
    if (ly > 56.5) v = 0.1;
    return pick(grn, silk(x, y, v), x, y, 0.06);
  });
  area(bd, 26, 7, 42, 61, (lx, ly, x, y) => {
    const d = Math.abs(lx - 34);
    if (ly < 9 || ly > 59.5) return 0;
    if (d < 1.7) return ly > 14 ? navy : 0;
    if (d > 5.7 + (ly < 14 ? (14 - ly) * 0.6 : 0)) return 0;
    return pick(lin, silk(x, y, 0.62 - 0.12 * (lx < 34 ? 1 : -1) * (d / 6) - (ly > 56.5 ? 0.35 : 0) + 0.08 * Math.sin(ly * 0.4)), x, y, 0.06);
  });
  ell(bd, 34, 9.5, 8.6, 2.5, (nx, ny, nz, lx, ly, x, y) => pick(lin, 0.55 - ny * 0.2, x, y, 0.06));
  fin(bd);
  function render(t) {
    const ph = t * Math.PI * 2 / N, open = 0.09 * (0.5 - 0.5 * Math.cos(ph));
    blit(sL, -open, 22.5, 14, 0, 0);
    blit(sR, open, 45.5, 14, 0, 0);
    blit(bd, 0, 0, 0, 0, 0);
    // 羽織紐
    tclear();
    const sw = Math.sin(ph), lx0 = 29.6, rx0 = 38.4, cy = 27;
    const f = (nx, ny, nz, tt, s, lx, ly, x, y) => sh(cordC, nx, ny, nz, x, y, 0.1, 0.05);
    cap(T, lx0, cy, 34, cy + 3.4, 1, 1, f);
    cap(T, 34, cy + 3.4, rx0, cy, 1, 1, f);
    cap(T, lx0, cy + 1, lx0 - 1 + sw * 0.9, cy + 9, 0.8, 0.8, f);
    cap(T, rx0, cy + 1, rx0 + 1 + sw * 0.9, cy + 9, 0.8, 0.8, f);
    ell(T, lx0, cy, 2.4, 2.4, f);
    ell(T, rx0, cy, 2.4, 2.4, f);
    ell(T, lx0 - 1 + sw * 0.9, cy + 10.4, 1.7, 2.4, f);
    ell(T, rx0 + 1 + sw * 0.9, cy + 10.4, 1.7, 2.4, f);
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
return haori_jacket_hi;
},
function(){
const zori_sandals_hi = (() => {
  // 草履　12fps・48コマ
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

  const tat = ramp(["#5a4626", "#8a7040", "#b09a5c", "#d4c07c", "#ecdca0", "#fff4c8"], 16);
  const edge = ramp(["#0a0810", "#14101c", "#2a2234", "#433a52"], 8);
  const rd = ramp(["#3a0610", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a68", "#ffd0c0"], 16);
  const W = 9.4, H = 22;
  function sole(cx, cy) {
    const L = mk();
    area(L, cx - W - 1, cy - H - 6, cx + W + 1, cy + H + 6, (lx, ly, x, y) => {
      const nx = (lx - cx) / W, ny = (ly - 3.2 - cy) / H;
      if (Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.8) >= 1) return 0;
      return pick(edge, 0.5 - 0.2 * nx, x, y, 0.06);
    });
    return fin(L);
  }
  const sA = sole(20, 34), sB = sole(46, 33);
  function zori(L, cx, cy, lift, u) {
    const warp = (ly) => lift * Math.max(0, Math.min(1, ((cy + 4) - ly) / 22));
    area(L, cx - W - 1, cy - H - 6, cx + W + 1, cy + H + 6, (lx, ly, x, y) => {
      const y0 = ly + warp(ly), nx = (lx - cx) / W, ny = (y0 - cy) / H;
      const m = Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.8);
      if (m >= 1) return 0;
      if (m > 0.8) return pick(edge, 0.55 - 0.25 * nx + (m < 0.84 ? 0.2 : 0), x, y, 0.06);
      let v = 0.62 - 0.2 * nx - 0.14 * ny + (fbm(x * 0.2, y * 0.8) - 0.5) * 0.08;
      // 畳表のい草（横の筋）
      const row = Math.floor(y0 * 1.1);
      if ((row & 1) === 0) v -= 0.11;
      if (((Math.floor(lx * 1.2) + (row >> 1 & 1) * 2) & 3) === 0) v -= 0.06;
      if (h2(x, y) > 0.96) v += 0.06;
      return pick(tat, v, x, y, 0.05);
    });
    // 鼻緒
    const ty = cy - 10 - warp(cy - 10), sy = cy + 2 - warp(cy + 2), s = (u * 1.4) % 1;
    const strap = (a, b) => cap(L, a[0], a[1], b[0], b[1], 1.9, 1.8, (nx, ny, nz, tt, ss, lx, ly, x, y) => {
      const hot = Math.abs(tt - s) < 0.16 ? 0.28 : 0;
      return pick(rd, lt(nx, ny, nz) * 1.1 + hot + 0.04 + 0.06 * Math.sin(tt * 18 + x * 0.1), x, y, 0.06);
    });
    strap([cx, ty], [cx - 8, sy]);
    strap([cx, ty], [cx + 8, sy]);
    ell(L, cx, ty, 2.6, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(rd, lt(nx, ny, nz) * 1.15 + 0.08, x, y, 0.06));
    ell(L, cx - 8, sy, 1.1, 1.1, (nx, ny, nz, lx, ly, x, y) => pick(rd, 0.15, x, y, 0.05));
    ell(L, cx + 8, sy, 1.1, 1.1, (nx, ny, nz, lx, ly, x, y) => pick(rd, 0.15, x, y, 0.05));
  }
  function render(t) {
    const u = t / N, lift = 3.4 * (0.5 - 0.5 * Math.cos(2 * Math.PI * u));
    blit(sA, 0, 0, 0, 0, 0);
    blit(sB, 0, 0, 0, 0, 0);
    tclear();
    zori(T, 20, 34, 0, u);
    zori(T, 46, 33, lift, (u + 0.3) % 1);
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
return zori_sandals_hi;
},
function(){
const tabi_socks_hi = (() => {
  // 足袋　12fps・48コマ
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

  const cot = ramp(["#5a6288", "#8a94bc", "#b8c2e4", "#e0e8fa", "#f6f8ff", "#ffffff"], 18);
  const sole = ramp(["#2a3052", "#4a527a", "#6a729a"], 8);
  const gold = ramp(["#5a3606", "#a8741a", "#e0a428", "#ffcb3d", "#fff09a", "#ffffff"], 12);
  const seamC = hex("#6a7298");
  function sxp(nx, ny, p) { return Math.pow(Math.abs(nx), p) + Math.pow(Math.abs(ny), p); }
  function body(ox, oy, dk) {
    const L = mk();
    area(L, 8 + ox, 8 + oy, 58 + ox, 58 + oy, (lx0, ly0, x, y) => {
      const lx = lx0 - ox, ly = ly0 - oy;
      const a1 = sxp((lx - 21) / 8.8, (ly - 24) / 14.5, 3), a2 = sxp((lx - 33) / 22, (ly - 44.5) / 9, 2.4);
      if (a1 >= 1 && a2 >= 1) return 0;
      const nx = (lx - 28) / 18, ny = (ly - 34) / 22;
      let v = 0.8 - 0.3 * nx - 0.22 * Math.max(0, ny) - dk + (fbm(x * 0.15, y * 0.15) - 0.5) * 0.07;
      // 木綿のやわらかなしわ
      v += Math.sin(lx * 0.9 + ly * 0.35) * 0.025;
      if (ly > 52.6) return pick(sole, 0.5, x, y, 0.05);
      if (ly > 51) v -= 0.18;
      if (ly < 13 && ly >= 10) v -= 0.14;
      if (ly < 9.6) return pick(cot, 0.2, x, y, 0.05);
      // 足首の縁取り
      if (a1 > 0.9 && a2 >= 1) v -= 0.1;
      return pick(cot, v + (((x >> 1) + (y >> 1)) & 1 ? 0.012 : -0.012), x, y, 0.05);
    });
    cap(L, 14.4 + ox, 10 + oy, 14.4 + ox, 40 + oy, 0.4, 0.4, () => seamC);
    // 重なった足袋どうしを見分けるため、縁を一段濃くする
    const e = [];
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (L.d[i] && (!L.d[i - 1] || !L.d[i + 1] || !L.d[i - size] || !L.d[i + size])) e.push(i);
    }
    for (const i of e) L.d[i] = hex("#7a84ac");
    return fin(L);
  }
  function toes(ox, oy, dk) {
    const L = mk();
    const sf = (nx, ny, nz, lx, ly, x, y) => pick(cot, lt(nx, ny, nz) * 1.0 + 0.12 - dk + (fbm(x * 0.15, y * 0.15) - 0.5) * 0.06, x, y, 0.05);
    ell(L, 51.6 + ox, 42.4 + oy, 7.4, 5.6, sf);
    ell(L, 50.6 + ox, 48.4 + oy, 7.8, 4.4, sf);
    cap(L, 43 + ox, 45.6 + oy, 57.5 + ox, 45.8 + oy, 0.5, 0.5, () => seamC);
    return fin(L);
  }
  const A = [4, -2, 0.2], B = [-7, 6, 0];
  const bA = body(A[0], A[1], A[2]), bB = body(B[0], B[1], B[2]), tA = toes(A[0], A[1], A[2]), tB = toes(B[0], B[1], B[2]);
  function clasps(L, ox, oy, ph) {
    for (let k = 0; k < 3; k++) {
      const gy = 14 + k * 6.6, b = Math.max(0, Math.sin(ph - k * 1.1)), py = Math.round(gy) + oy;
      rect(L, 15 + ox, py, 19 + ox, py + 4, (lx, ly, x, y) => pick(gold, 0.35 + (lx < 16.5 + ox ? 0.12 : 0) + (ly < py + 1 ? 0.2 : 0) - (ly > py + 3 ? 0.15 : 0), x, y, 0.05));
      rect(L, 16 + ox, py + 1, 18 + ox, py + 3, (lx, ly, x, y) => pick(gold, b > 0.8 ? 0.95 : 0.7, x, y, 0.05));
    }
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N, tt = Math.sin(ph);
    blit(bA, 0, 0, 0, 0, 0);
    blit(tA, 0.1 * Math.sin(ph - 0.7), 42 + A[0], 45 + A[1], 0, 0);
    tclear(); clasps(T, A[0], A[1], ph + 2.0); fin(T); blit(T, 0, 0, 0, 0, 0);
    blit(bB, 0, 0, 0, 0, 0);
    blit(tB, 0.1 * tt, 42 + B[0], 45 + B[1], 0, 0);
    tclear(); clasps(T, B[0], B[1], ph); fin(T); blit(T, 0, 0, 0, 0, 0);
    for (let k = 0; k < 3; k++) {
      const b = Math.sin(ph - k * 1.1);
      if (b > 0.93) spark((B[0] + 17 + 0.5) * Z, (B[1] + 16 + k * 6.6 - 1) * Z, 6, hex("#fff09a"), hex("#ffffff"));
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
return tabi_socks_hi;
},
function(){
const obi_bow_hi = (() => {
  // 結び帯　12fps・48コマ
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

  const rd = ramp(["#2a0610", "#4a0a14", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"], 16);
  const gd = ramp(["#4a2c06", "#7a4e10", "#c28a1c", "#ffcb3d", "#fff09a", "#ffffff"], 14);
  const knotC = ramp(["#2a0610", "#4a0a14", "#7a1020", "#a3162a"], 10);
  function hana(lx, ly) {
    const j = Math.floor(ly / 6.4), i = Math.floor((lx + (j & 1) * 4.5) / 9);
    const cx = i * 9 - (j & 1) * 4.5 + 4.5, cy = j * 6.4 + 3.2, dx = Math.abs(lx - cx), dy = Math.abs(ly - cy);
    return dx / 3.4 + dy / 2.7 < 1 || (dx < 0.7 && dy < 4.6) || (dy < 0.7 && dx < 5.2);
  }
  // 金糸の織り目つきの色
  function weave(lx, ly, x, y, v) {
    if (hana(lx, ly)) { GK = 1; return pick(gd, v * 1.05 + 0.1 + (((x + y) & 1) ? 0.04 : -0.02) + (fbm(x * 0.4, y * 0.4) - 0.5) * 0.08, x, y, 0.05); }
    GK = 0;
    return pick(rd, v + (((x >> 1) + y) & 1 ? 0.02 : -0.02) + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.05, x, y, 0.06);
  }
  function tail(sd) {
    const L = mk();
    area(L, 18, 38, 52, 64, (lx, ly, x, y) => {
      const k = (ly - 40) / 21, cx = 34 + sd * (3.2 + 2.6 * k), half = 5.6;
      const lim = 61 - 1.6 * sd * (lx - cx) / half;
      if (ly < 40 || ly > lim || Math.abs(lx - cx) > half) return 0;
      const v = 0.5 + 0.3 * (1 - Math.abs(lx - cx) / half) - 0.1 * k;
      return weave(lx, ly, x, y, v);
    });
    return fin(L);
  }
  function wing(sd) {
    const L = mk();
    area(L, 6, 8, 62, 52, (lx, ly, x, y) => {
      if (sd * (lx - 34) < 0) return 0;
      const d = (Math.abs(lx - 34) - 5) / 22;
      if (d < 0 || d > 1) return 0;
      const h = 9 + 7.5 * d, cy = 28 + 1.5 * d, ny = (ly - cy) / h;
      const m = Math.pow(Math.abs(ny), 2.4) + Math.pow(d, 5);
      if (m >= 1) return 0;
      let v = 0.5 + 0.35 * (1 - Math.abs(ny)) - 0.2 * ny + 0.12 * d * sd;
      if (Math.abs(ly - (cy + 2.5 - 2 * d)) < 0.5 && d < 0.8) v = 0.05;
      if (d < 0.22) v -= 0.18;
      if (m > 0.86) v -= 0.16;
      return weave(lx, ly, x, y, v);
    });
    return fin(L);
  }
  const tl = [tail(-1), tail(1)], wg = [wing(-1), wing(1)];
  const kn = mk();
  area(kn, 28, 13, 40, 46, (lx, ly, x, y) => {
    const q = (lx - 28) / 12;
    let v = 0.84 - Math.abs(q - 0.32) * 1.3;
    if (ly < 17) v -= 0.12;
    if (ly > 42) v -= 0.15;
    if (ly >= 25 && ly < 30) { GK = 1; return pick(gd, v * 0.9 + 0.2 + ((Math.floor(lx) + Math.floor(ly)) & 1 ? 0 : 0.1), x, y, 0.05); }
    GK = 0;
    return pick(knotC, v * 0.95 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.06, x, y, 0.06);
  });
  rect(kn, 29, 24, 39, 25, () => knotC[0]); rect(kn, 29, 30, 39, 31, () => knotC[0]);
  fin(kn);
  function render(t) {
    const u = t / N, ph = t * Math.PI * 2 / N, band = 20 + u * 230;
    for (const sd of [-1, 1]) {
      const w = 1.8 * Math.sin(ph + (sd < 0 ? 0.4 : 2.0));
      blitRows(tl[sd < 0 ? 0 : 1], (sy) => Math.round(-w * ((sy / Z - 40) / 21) * Z * -1), 0, band, 12);
    }
    blit(wg[0], 0.06 * Math.sin(ph), 34, 30, 0, 0, band, 12);
    blit(wg[1], -0.06 * Math.sin(ph), 34, 30, 0, 0, band, 12);
    blit(kn, 0, 0, 0, 0, 0, band, 12);
    if (Math.sin(ph * 2) > 0.9) spark(34 * Z, 27 * Z, 6, hex("#fff09a"), hex("#ffffff"));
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
return obi_bow_hi;
},
function(){
const kasa_hat_hi = (() => {
  // 菅笠　12fps・48コマ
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

  const str = ramp(["#5a3a18", "#8a6c30", "#b08e46", "#d0aa5e", "#e8c878", "#f8e098", "#fff2bc"], 20);
  const dkb = ramp(["#3a2410", "#5a3a18", "#7a5226", "#a07236"], 8);
  const rd = ramp(["#3a0610", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a68", "#ffd0c0"], 16);
  const hat = mk();
  area(hat, 4, 6, 64, 48, (lx, ly, x, y) => {
    if (ly < 9) return 0;
    const nx = (lx - 34) / 28;
    if (nx < -1 || nx > 1) return 0;
    const bot = 36 + 7.6 * Math.sqrt(1 - nx * nx);
    if (ly > bot) return 0;
    const hw = 28 * Math.pow(Math.min(1, (ly - 9) / 27), 1.12);
    if (Math.abs(lx - 34) > hw + 0.4) return 0;
    const q = (ly - 9) / (bot - 9), ring = Math.floor(q * 15), u = hw > 1 ? (lx - 34) / hw : 0;
    const cell = u * 7.5 + (ring & 1) * 0.5, fr = cell - Math.floor(cell), fq = q * 15 - ring;
    let v = 0.66 - 0.3 * u - 0.12 * q + ((ring & 1) ? 0.05 : -0.03) + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.06;
    if (fq < 0.2) v -= 0.16;
    if (fr < 0.1) v -= 0.1;
    if (fq > 0.8 && fr > 0.5) v += 0.05;
    if (bot - ly < 2.2) return pick(dkb, 0.55 - 0.3 * u + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.1, x, y, 0.06);
    return pick(str, v, x, y, 0.06);
  });
  ell(hat, 34, 11, 2.8, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(dkb, 0.3 + lt(nx, ny, nz) * 0.6, x, y, 0.06));
  fin(hat);
  function render(t) {
    const ph = t * Math.PI * 2 / N, ta = 0.07 * Math.sin(ph);
    blit(hat, ta, 34, 34, 0, 0);
    const a = xfp(13.5, 39, ta, 34, 34), b = xfp(54.5, 39, ta, 34, 34);
    const A = [a[0] / Z, a[1] / Z], B = [b[0] / Z, b[1] / Z];
    const sag = 16 + 1.6 * Math.sin(ph * 2), shift = 3 * Math.sin(ph - 0.9);
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const q = k / 16;
      pts.push([A[0] + (B[0] - A[0]) * q + shift * Math.sin(Math.PI * q), A[1] + (B[1] - A[1]) * q + sag * 4 * q * (1 - q)]);
    }
    tclear();
    const f = (nx, ny, nz, tt, s, lx, ly, x, y) => pick(rd, lt(nx, ny, nz) * 1.1 + 0.05 + (Math.sin((x + y) * 0.9) > 0.5 ? 0.06 : -0.03), x, y, 0.05);
    for (let k = 1; k < pts.length; k++) cap(T, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 1.5, 1.5, f);
    const m = pts[8];
    cap(T, m[0] - 1, m[1] + 2, m[0] - 3 + shift * 0.3, m[1] + 6, 1.3, 1.0, f);
    cap(T, m[0] + 1, m[1] + 2, m[0] + 3 + shift * 0.3, m[1] + 6, 1.3, 1.0, f);
    ell(T, m[0], m[1] + 0.5, 2.8, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(rd, lt(nx, ny, nz) * 1.2 + 0.1, x, y, 0.05));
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
return kasa_hat_hi;
},
function(){
const tenugui_towel_hi = (() => {
  // 手ぬぐい
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const TW = 82, TH = 134, TL = 41, TT = 14;
  const white = ramp(["#7f8fbd", "#a9b8de", "#d2dbf1", "#eef2fb", "#ffffff"], 5);
  const indigo = ramp(["#08123a", "#122a68", "#1d3f8e", "#2f5bb2", "#5b86d6"], 5);
  const tex = new Uint8Array(TW * TH);   // 0=地 1=藍の線 2=淡い藍の面 3=端の縫い目
  const noiseT = new Uint8Array(TW * TH);
  function paint() {
    const T0 = 21, c = 10;
    for (let v = 0; v < TH; v++) for (let u = 0; u < TW; u++) {
      const px = ((u % T0) + T0) % T0, py = ((v % T0) + T0) % T0;
      const a = Math.abs(px - c), b = Math.abs(py - c);
      let t = 0;
      const diag = Math.abs(a - b) < 0.6, cross = (a < 0.6 && b < 6.5) || (b < 0.6 && a < 6.5);
      const dia = Math.abs(a + b - 10) < 0.6;
      if (a + b < 10) {
        if (diag || cross) t = 1;
        else {
          const oct = Math.floor(((Math.atan2(py - c, px - c) + Math.PI) / (Math.PI / 4)) + 0.0001);
          if (oct % 2 === 0) t = 2;
        }
      } else if (diag) t = 1;
      if (dia) t = 1;
      if (u === 0 || u === TW - 1) t = 3;
      if (v === 4) t = 3;
      tex[v * TW + u] = t;
      noiseT[v * TW + u] = Math.floor(hash2(u * 3, v * 7) * 4);
    }
  }
  function anim(f) {
    const ph = (f * TAU) / NF;
    const A = (y) => { const t = clamp((y - 30) / 90, 0, 1); return 12 * t * t * (3 - 2 * t); };
    const ox = (y) => A(y) * Math.sin(y * 0.058 - ph);
    for (let v = 0; v < TH; v++) {
      const y = TT + v;
      const o = Math.round(ox(v));
      const slope = ox(v + 3) - ox(v - 3);
      const base = 2.7 - clamp(slope, -3, 3) * 0.4;
      for (let u = 0; u < TW; u++) {
        if (v > TH - 11) {
          if (hash2(u, 91) < 0.22 || v > TH - 11 + 11 * hash2(u, 17)) continue;
        }
        const t = tex[v * TW + u];
        const n = (noiseT[v * TW + u] - 1.5) * 0.28 + (u < 5 ? 0.5 : 0) - (u > TW - 6 ? 0.35 : 0);
        const fold = 0.35 * Math.sin((u + o) * 0.11 + v * 0.05 + ph);
        let s = Math.round(base + n + fold);
        s = clamp(s, 0, 4);
        let c;
        if (t === 1) c = indigo[clamp(s - 1, 0, 4)];
        else if (t === 2) c = indigo[clamp(s + 1, 0, 4)] ;
        else if (t === 3) c = white[clamp(s - 1, 0, 4)];
        else c = white[s];
        if (t === 2) c = mix(c, white[clamp(s, 0, 4)], 0.55);
        const x = TL + u + o;
        work[y * S + x] = c;
      }
    }
    // 上辺のふち取りと白い光沢
    for (let u = 1; u < TW - 1; u++) work[(TT) * S + TL + u] = white[4];
    outline(work, 0.78, 4, 4, S - 4, TT + TH + 4);
    // 上辺のきらめき
    if (f > 4 && f < 12) sparkle(TL + TW - 10, TT + 8, f < 8 ? 2 : 3, white[4], white[3]);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tenugui_towel_hi;
},
function(){
const inro_case_hi = (() => {
  // 印籠
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const CX = 82, BT = 63, BB = 150, BH = BB - BT, BRX = 36;
  const black = ramp(["#07040c", "#140d1f", "#241833", "#3a2a54", "#58437d"], 6);
  const gold = ramp(["#5c3a06", "#a47412", "#dfa92c", "#ffd95a", "#fff3b8"], 6);
  const cord = ramp(["#4f080b", "#8a1212", "#c82a1c", "#ee5a38", "#ff9a78"], 6);
  const seams = [BT + 22, BT + 44, BT + 66];
  function sway(y) { return 0; }
  function pineTuft(cx, cy, s) {
    for (let a = -3; a <= 3; a++) {
      const ang = -Math.PI / 2 + a * 0.5;
      cap(cx, cy, cx + Math.cos(ang) * s, cy + Math.sin(ang) * s, 1.1, 0.5, (t, sd) => gold[t > 0.55 ? 4 : t > 0.2 ? 3 : 2]);
    }
    ell(cx, cy, 2.6, 2.6, (nx, ny, x, y, d2) => gold[d2 < 0.3 ? 4 : 2]);
  }
  function paint() {
    // 胴（四段重ねの漆の楕円筒）
    rect(CX - BRX - 2, BT, BRX * 2 + 4, BH, (x, y) => {
      const ny = ((y + 0.5 - (BT + BH / 2)) / (BH / 2));
      const e = Math.pow(Math.abs(ny), 3.2);
      const hw = BRX * Math.pow(Math.max(0, 1 - e), 0.42);
      const dx = x + 0.5 - CX;
      if (Math.abs(dx) > hw) return 0;
      const nx = dx / hw;
      // 段の継ぎ目（金縁）
      for (const sy of seams) {
        if (y === sy) return gold[4];
        if (y === sy + 1) return gold[2];
        if (y === sy + 2) return gold[0];
        if (y === sy - 1) return black[0];
      }
      let v = 0.5 - 0.52 * nx + 0.1 * Math.cos(nx * 2.8) - 0.1 * Math.abs(ny);
      // 各段の上辺ハイライト、下辺の影
      const k = (y - BT) % 22;
      v += k < 4 ? 0.1 : k > 17 ? -0.12 : 0;
      if (nx > 0.86) v = 0.2 - (nx - 0.86);
      return shade(black, v * 0.9 - 0.02, x, y, 0.1);
    });
    // 金蒔絵の松（斜めの枝と葉の房）
    const br = [[CX - 28, 144, CX - 14, 120, 3.4, 2.8], [CX - 14, 120, CX + 8, 106, 2.8, 2.2], [CX + 8, 106, CX + 26, 88, 2.2, 1.6], [CX - 14, 120, CX - 28, 106, 1.8, 1.2], [CX + 8, 106, CX + 24, 122, 1.8, 1.2]];
    for (const b of br) cap(b[0], b[1], b[2], b[3], b[4], b[5], (t, s) => gold[s < -0.2 ? 3 : s < 0.5 ? 2 : 1]);
    for (const q of [[CX - 28, 104, 12], [CX + 26, 86, 12], [CX + 26, 123, 10], [CX - 4, 142, 10], [CX - 2, 112, 10], [CX + 4, 128, 8]]) pineTuft(q[0], q[1], q[2]);
    // 蒔絵の金粉
    area(CX - 40, BT, CX + 40, BB, (x, y) => {
      const c = T[y * S + x];
      if (c && rr(c) < 90 && hash2(x, y) > 0.985) return gold[2 + ((x + y) & 1)];
      return 0;
    });
    outline(base, 0.8);
  }
  const cordPts = [];
  for (let k = 0; k <= 36; k++) { const t = Math.PI * (k / 36); cordPts.push([CX - 20 * Math.cos(t), 31 - 19 * Math.sin(t)]); }
  function anim(f) {
    const ph = (f * TAU) / NF, sw = Math.sin(ph);
    const dx = (y) => Math.round(6 * sw * clamp((58 - y) / 46, 0, 1));
    const run = (pts, r, off) => pts.forEach((p, i) => {
      const x = Math.round(p[0]) + dx(p[1]), y = Math.round(p[1]);
      ell(x, y, r, r, (nx, ny, X, Y, d2) => cord[clamp(Math.floor(((i + off) % 6 < 3 ? 1.6 : 2.6) + (-0.6 * nx - 0.7 * ny) * 1.6 + (d2 > 0.6 ? -1 : 0)), 0, 5)]);
    });
    const L = [], R = [];
    for (let y = 31; y <= 54; y += 1) { const t = (y - 31) / 23; L.push([CX - 20 + 19 * t, y]); R.push([CX + 20 - 19 * t, y]); }
    run(cordPts, 3.6, 0); run(L, 3.6, 1); run(R, 3.6, 2);
    // 緒締め玉
    ell(CX, 62, 11.5, 10.5, (nx, ny, x, y, d2) => {
      let v = lit(nx, ny, d2);
      const c = shade(cord, v * 0.8, x, y, 0.1);
      if (nx < -0.25 && nx > -0.55 && ny < -0.25 && ny > -0.6) return cord[5];
      return c;
    });
    outline(work, 0.8, 30, 4, 135, 76);
    // 漆の光沢が斜めに渡る
    const sweep = -12 + (170 * f) / 34;
    tint(CX - 40, BT, CX + 40, BB, hex("#fff7d0"), (x, y) => {
      if (f > 34) return 0;
      const c = work[y * S + x];
      if (rr(c) < 110) return 0;
      const d = (x - (CX - 36)) + 0.62 * (y - BT) - sweep;
      return Math.abs(d) < 3 ? 0.8 : 0;
    });
    tint(CX - 40, BT, CX + 40, BB, hex("#d6c8f6"), (x, y) => {
      if (f > 34) return 0;
      const c = work[y * S + x];
      if (rr(c) > 100) return 0;
      const d = (x - (CX - 36)) + 0.62 * (y - BT) - sweep;
      return Math.abs(d) < 4 ? (Math.abs(d) < 1.6 ? 0.78 : 0.4) : 0;
    });
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inro_case_hi;
},
function(){
const goshuin_book_hi = (() => {
  // 御朱印帳
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const BTP = 14, BBT = 150, BHH = BBT - BTP, SPX = 26, CVX = 38, CVW = 78;
  const pink = ramp(["#8c2f55", "#c24f78", "#ee7ea0", "#ff9fbb", "#ffc7d8"], 6);
  const wash = ramp(["#a39fbd", "#c9c5dc", "#e6e3f2", "#f7f4ff", "#ffffff"], 5);
  const paper = ramp(["#a39574", "#e0d4b0", "#fbf3dc", "#fffbee"], 4);
  const wine = ramp(["#5a1530", "#7a1f3c", "#a03054"], 3);
  const goldC = ramp(["#9a6a10", "#d99a1a", "#ffd24a", "#fff0a0"], 4);
  const redS = ramp(["#7a1020", "#b82034", "#e83a4a", "#ff7a80"], 4);
  const cover = new Uint32Array(CVW * BHH);
  const FL = [[22, 24, 0.2], [18, 46, 1], [58, 36, 0.5], [50, 62, 0], [30, 80, 0.8], [56, 96, 0.3], [20, 112, 0.9], [54, 124, 0.4], [40, 14, 0.6]];
  function paint() {
    // 蛇腹のページ（背面）
    rect(CVX - 2, BTP, 94, BHH, (x, y, u, v) => {
      const fw = 15.6, bx = Math.floor(u / fw), fx = u - bx * fw;
      if (u > 91) return wash[1 + ((y >> 1) & 1)];
      let s = (bx & 1) ? 2 + (fx < 4 ? 1 : 0) : 3 + (fx < 5 ? 0 : 1) - (fx > 12 ? 1 : 0);
      if (fx < 1.2) s = 0;
      if (hash2(x, y) > 0.96) s -= 1;
      return wash[clamp(s, 0, 4)];
    });
    // 朱印（文字なし）
    rect(84, 56, 22, 22, (x, y, u, v) => {
      const edge = u < 2 || u > 19 || v < 2 || v > 19;
      if (hash2(x * 3, y * 5) > 0.965) return redS[3];
      return edge ? redS[1] : (u === 4 || v === 4 || u === 17 || v === 17) ? redS[2] : redS[2];
    });
    rect(60, 98, 30, 1, wash[1]); rect(60, 110, 40, 1, wash[1]);
    // 背表紙
    rect(SPX, BTP - 2, 14, BHH + 4, (x, y, u) => wine[u < 2 ? 2 : u < 11 ? 1 : 0]);
    for (let y = BTP + 8; y < BBT; y += 19) rect(SPX, y, 14, 2, (x, yy, u, v) => goldC[v === 0 ? 3 : 1]);
    rect(SPX + 2, BTP - 2, 1, BHH + 4, pink[3]);
    outline(base, 0.8);
    // 表紙の布地を平面で生成
    const lab = [14, 14, 36, 86];
    for (let v = 0; v < BHH; v++) for (let u = 0; u < CVW; u++) {
      let c;
      const weave = ((u & 1) ^ (v & 1)) ? 0.08 : -0.06;
      let s = 0.58 + weave + (hash2(u, v) - 0.5) * 0.12 + (u < 4 ? 0.22 : 0) - (u > CVW - 8 ? 0.12 : 0);
      c = pick(pink, s * 0.95);
      // 桜の花
      let inFl = 0;
      for (const q of FL) {
        const dx = u - q[0], dy = v - q[1], d = Math.sqrt(dx * dx + dy * dy);
        if (d > 11) continue;
        const ang = Math.atan2(dy, dx) - q[2];
        const thr = 4 + 5.4 * (0.5 + 0.5 * Math.cos(5 * ang));
        if (d < 2.4) { c = goldC[2 + (hash2(u, v) > 0.5 ? 1 : 0)]; inFl = 1; }
        else if (d < thr) {
          inFl = 1;
          const rim = thr - d;
          c = rim < 1.4 ? pink[1] : (d < 5 ? pink[4] : mix(hex("#fffafc"), pink[4], clamp((d - 4) / 7, 0, 1) * 0.6));
          if (Math.abs(Math.sin(5 * ang / 2 + 1.57)) < 0.1 && d > 2.4 && d < thr - 1.5) c = pink[2];
        }
        if (inFl) break;
      }
      // 題箋
      if (u >= lab[0] && u <= lab[0] + 22 && v >= 12 && v <= 12 + 88) {
        const lu = u - lab[0], lv = v - 12;
        if (lu < 2 || lu > 20 || lv < 2 || lv > 86) c = wine[lu < 1 || lu > 21 || lv < 1 || lv > 87 ? 0 : 1];
        else c = paper[lu < 4 ? 1 + (hash2(u, v) > 0.7 ? 1 : 0) : 2 + (hash2(u * 2, v) > 0.8 ? 1 : 0)];
        if (lv > 72 && lv < 82 && lu > 7 && lu < 15) c = redS[(lu === 8 || lu === 14 || lv === 73 || lv === 81) ? 1 : 2];
      }
      cover[v * CVW + u] = c;
    }
  }
  function anim(f) {
    const o = 0.5 - 0.5 * Math.cos((f * TAU) / NF);
    const w = Math.round(CVW - 36 * o), k = (CVW - w) * 0.1;
    for (let u = 0; u < w; u++) {
      const x = CVX + u, su = Math.min(CVW - 1, Math.floor((u / w) * CVW));
      const top = Math.round(BTP + k * (u / w)), bot = Math.round(BBT - k * (u / w));
      const dark = (u / w) * (1 - w / CVW) * 1.3;
      for (let y = top; y < bot; y++) {
        const sv = clamp(Math.round(((y - top) / (bot - top)) * BHH), 0, BHH - 1);
        let c = cover[sv * CVW + su];
        if (dark > 0.04) c = mix(c, hex("#5a1530"), Math.round(dark * 5) / 5 * 0.55);
        work[y * S + x] = c;
      }
      if (u === w - 1) for (let y = top; y < bot; y++) work[y * S + x] = pink[0];
      work[top * S + x] = pink[4]; 
    }
    outline(work, 0.82, CVX - 4, BTP - 6, 135, BBT + 6);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return goshuin_book_hi;
},
function(){
const andon_lamp_hi = (() => {
  // 行灯
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const PX0 = 41, PX1 = 123, PY0 = 36, PY1 = 116, LCX = 82, LCY = 92;
  const wood = ramp(["#1d0f08", "#3a2012", "#5a351c", "#7d4e2a", "#a8703d", "#c8935a"], 6);
  const glow = ramp(["#8a6a3e", "#c8a468", "#ecc684", "#ffe0a0", "#fff0c0", "#fffbe6"], 6);
  const barsX = [PX0 + 27, PX0 + 55], barsY = [PY0 + 26, PY0 + 54];
  const isBar = (x, y) => x < PX0 + 3 || x >= PX1 - 3 || y < PY0 + 3 || y >= PY1 - 3 || (Math.abs(x - barsX[0]) < 2 || Math.abs(x - barsX[1]) < 2) || (Math.abs(y - barsY[0]) < 2 || Math.abs(y - barsY[1]) < 2);
  function paint() {
    // 屋根
    poly([[PX0 - 14, 36], [PX1 + 14, 36], [PX1 - 8, 12], [PX0 + 8, 12]], (x, y) => {
      const t = (y - 12) / 24;
      const grain = Math.sin(x * 0.7 + fbm(x * 0.1, y * 0.4) * 6) * 0.08;
      return shade(wood, 0.55 + 0.25 * (1 - t) - (x - 82) * 0.004 + grain - (t > 0.85 ? 0.2 : 0), x, y);
    });
    rect(PX0 + 6, 8, PX1 - PX0 - 12, 6, (x, y, u, v) => wood[v === 0 ? 5 : v < 3 ? 4 : 2]);
    rect(PX0 - 18, 36, PX1 - PX0 + 36, 6, (x, y, u, v) => wood[v === 0 ? 5 : v < 3 ? 3 : 1]);
    // 下枠
    rect(PX0 - 10, PY1 + 1, PX1 - PX0 + 20, 8, (x, y, u, v) => wood[v === 0 ? 5 : v < 4 ? 3 : 1]);
    // 引き出し台
    rect(PX0 - 6, PY1 + 9, PX1 - PX0 + 12, 22, (x, y, u, v) => {
      const g = Math.sin(x * 0.5 + fbm(x * 0.06, y * 0.3) * 7) * 0.07;
      const edge = u < 2 || u > PX1 - PX0 + 9;
      return shade(wood, (edge ? 0.3 : 0.5) + g - v * 0.004 + (v < 2 ? 0.2 : 0), x, y);
    });
    rect(PX0 + 8, PY1 + 14, PX1 - PX0 - 16, 14, (x, y, u, v) => {
      const g = Math.sin(x * 0.45 + fbm(x * 0.05, y * 0.35) * 8) * 0.06;
      return shade(wood, (v < 1 ? 0.25 : u < 1 ? 0.7 : 0.55) + g, x, y);
    });
    ell(82, PY1 + 21, 7, 4, (nx, ny, x, y, d2) => (d2 > 0.6 ? wood[0] : shade(wood, 0.3 + 0.3 * (-ny), x, y)));
    rect(PX0 - 6, PY1 + 31, 10, 3, wood[0]); rect(PX1 - 4, PY1 + 31, 10, 3, wood[0]);
    outline(base, 0.84);
  }
  function anim(f) {
    const ph = (f * TAU) / NF;
    const fl = Math.sin(ph * 2 + 0.5) * 0.5 + Math.sin(ph * 3) * 0.3, pulse = 0.5 + 0.5 * Math.sin(ph);
    const R = 56 + pulse * 9 + fl * 6;
    for (let y = PY0; y < PY1; y++) for (let x = PX0; x < PX1; x++) {
      const dx = x + 0.5 - LCX, dy = (y + 0.5 - LCY) * 0.92, d = Math.sqrt(dx * dx + dy * dy);
      const v = 1.02 - d / R + (hash2(x, y) - 0.5) * 0.05;
      if (isBar(x, y)) {
        const edge = x === PX0 + 3 || x === barsX[0] + 1 || x === barsX[1] + 1 || y === PY0 + 3;
        work[y * S + x] = shade(wood, 0.3 + clamp(v, 0, 1) * 0.55 + (edge ? -0.12 : 0.06), x, y, 0.1);
      } else {
        const fib = Math.sin(x * 0.9 + y * 0.35) * 0.03;
        work[y * S + x] = shade(glow, clamp(v, 0, 1) * 1.02 + fib, x, y, 0.16);
      }
    }
    // ろうそく
    rect(75, 100, 14, 16, (x, y, u) => (u < 3 ? hex("#e04a3a") : u < 10 ? hex("#c92a2a") : hex("#8f1c20")));
    rect(75, 99, 14, 2, hex("#fff2f0"));
    const h = 30 + Math.round(fl * 6 + pulse * 4), sw = Math.round(fl * 4);
    const fo = hex("#ff7a22"), fy = hex("#ffb849"), fyl = hex("#fff08a"), fw = hex("#ffffff");
    for (let j = 0; j < h; j++) {
      const t = j / h;
      const wd = j < 3 ? 2 : Math.round(6.6 * Math.sin(Math.PI * Math.min(1, (j + 2) / (h * 0.62))));
      const x = 82 - Math.round(sw * t * t * 1.6), y = 97 - j;
      for (let i = -wd; i <= wd; i++) {
        const e = Math.abs(i) === wd && wd > 1;
        put(x + i, y, e ? (t > 0.3 ? fo : fy) : t < 0.3 ? fw : t < 0.6 ? fyl : fy);
      }
    }
    put(82, 98, hex("#5a3a28")); put(82, 99, hex("#5a3a28"));
    // 格子の外側へ戻す（枠は光を受けて少し暖かい）
    outline(work, 0.82, PX0 - 4, PY0 - 4, PX1 + 4, PY1 + 4);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return andon_lamp_hi;
},
function(){
const fusuma_doors_hi = (() => {
  // 襖
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const DX0 = 12, DY0 = 15, DW = 140, DH = 134, PW = 70, FR = 7;
  const lac = ramp(["#0a0712", "#1c1430", "#2f2448", "#4a3a68", "#6e5c8c"], 5);
  const gold = ramp(["#a5822a", "#d3a63c", "#f3d36a", "#fff3b0"], 4);
  const leaf = ramp(["#b8964a", "#e8cc84", "#f4e2a2", "#fff6cf"], 4);
  const green = ramp(["#10281a", "#1c3a26", "#2f5e3c", "#4a8a52", "#7ab872"], 5);
  const bark = ramp(["#2a1608", "#5a3a1c", "#8a5a2c", "#b07c40"], 4);
  const dark = hex("#0b0916"), dark2 = hex("#16122a");
  const art = new Uint32Array(DW * DH);
  const panelF = new Uint32Array(PW * DH);
  function needles(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (x < 0 || y < 0 || x >= DW || y >= DH) continue;
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
      if (d2 >= 1) continue;
      const ang = Math.atan2(ny, nx);
      const st = Math.sin(ang * 16 + d2 * 3) > -0.1 || d2 < 0.35 ? 1 : 0;
      if (!st && d2 > 0.5) continue;
      let v = 0.62 - 0.35 * ny - 0.2 * nx + (Math.sin(ang * 16) > 0.6 ? 0.2 : 0) - (d2 > 0.8 ? 0.2 : 0);
      art[y * DW + x] = shade(green, v, x, y, 0.2);
    }
  }
  function paint() {
    for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
      const wv = y + 3.4 * Math.sin(x * 0.075) + 2.2 * Math.sin(x * 0.16 + 1);
      let v;
      if ((wv > 30 && wv < 42) || (wv > 70 && wv < 88)) v = 3;
      else if ((wv > 52 && wv < 58) || (wv > 100 && wv < 106)) v = 2;
      else v = 1;
      // 金箔の継ぎ目
      const cx = Math.floor(x / 9), cy = Math.floor(y / 9);
      v = clamp(v + (hash2(cx, cy) > 0.7 ? 1 : 0) - (hash2(cx + 5, cy + 3) > 0.85 ? 1 : 0), 0, 3);
      if (x % 9 === 0 || y % 9 === 0) v = clamp(v - 1, 0, 3);
      art[y * DW + x] = leaf[v];
      if (hash2(x, y) > 0.97) art[y * DW + x] = leaf[clamp(v + 1, 0, 3)];
    }
    // 近景の松（左）
    const trunk = (x0, y0, x1, y1, r0, r1) => cap(x0, y0, x1, y1, r0, r1, (t, s, x, y) => {
      const xx = x, yy = y;
      if (xx < 0 || yy < 0 || xx >= DW || yy >= DH) return 0;
      art[yy * DW + xx] = shade(bark, 0.55 - s * 0.35 + (hash2(xx >> 1, yy) - 0.5) * 0.25 + Math.sin(yy * 0.6) * 0.06, xx, yy, 0.1);
      return 0;
    });
    const oldT = T; use(art);
    // art はDW幅の別バッファなので、描画関数が S 幅前提でも壊れないよう個別に処理する
    use(oldT);
    // 幹と枝（art 座標）
    const seg = (x0, y0, x1, y1, r0, r1) => {
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        if (x < 0 || y < 0 || x >= DW || y >= DH) continue;
        const px = x + 0.5, py = y + 0.5, t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
        const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
        if (qx * qx + qy * qy > r * r) continue;
        const s = (((px - x0) * -dy + (py - y0) * dx) / Math.sqrt(L2)) / r;
        art[y * DW + x] = shade(bark, 0.5 - s * 0.38 + (hash2(x >> 1, y) - 0.5) * 0.28 + Math.sin(y * 0.5 + x * 0.2) * 0.06, x, y, 0.1);
      }
    };
    seg(24, 132, 30, 100, 6, 5); seg(30, 100, 42, 70, 5, 3.6); seg(36, 88, 66, 76, 3.6, 2); seg(30, 108, 8, 92, 3, 1.6); seg(40, 76, 20, 64, 2.4, 1.4);
    seg(60, 74, 76, 64, 1.8, 1);
    needles(44, 60, 24, 12); needles(70, 70, 20, 10); needles(14, 84, 17, 9); needles(30, 80, 17, 8); needles(22, 62, 16, 8);
    // 遠景の松（右奥）
    seg(108, 134, 108, 104, 2.4, 1.8); needles(108, 98, 14, 7); needles(100, 108, 9, 5);
    // 左右パネルの組み立て
    const panel = (dst, stride, x0, artX0, w) => {
      for (let y = 0; y < DH; y++) for (let u = 0; u < w; u++) {
        let c;
        const ax = artX0 + u;
        if (y < FR || y >= DH - FR || u < FR || u >= w - FR) {
          // 黒漆の縁
          const e = Math.min(y, DH - 1 - y, u, w - 1 - u);
          c = e === 0 ? lac[0] : e === 1 ? lac[4] : e < 4 ? lac[2 + (e === 2 ? 1 : 0)] : e === 4 ? lac[1] : lac[1];
          if (u < 3 && y > 2 && y < DH - 3) c = lac[u === 0 ? 0 : 4 - u];
          if (y < 3 && u > 2) c = lac[y === 0 ? 0 : 4 - y];
          if (e === 5) c = gold[1]; if (e === 6) c = gold[0];
        } else c = art[y * DW + clamp(ax, 0, DW - 1)];
        dst[y * stride + x0 + u] = c;
      }
    };
    panel(panelF, PW, 0, PW, PW);
    // 手前パネルの引手（左寄り）
    const handle = (buf, stride, hx, hy) => {
      for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) {
        const nx = x / 8.6, ny = y / 8.6, d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        let c;
        if (d2 < 0.3) c = lac[0];
        else c = gold[clamp(Math.floor((0.55 - 0.4 * nx - 0.5 * ny + (d2 > 0.8 ? -0.2 : 0.1)) * 4.4), 0, 3)];
        if (d2 > 0.28 && d2 < 0.36) c = gold[0];
        buf[(hy + y) * stride + hx + x] = c;
      }
    };
    handle(panelF, PW, 13, 90);
    // 奥パネル（ベースに焼き込む）
    rect(DX0, DY0, DW, DH, (x, y) => (hash2(x >> 2, y >> 2) > 0.93 ? dark2 : dark));
    for (let y = 0; y < DH; y++) for (let u = 0; u < PW; u++) {
      let c;
      const w = PW;
      if (y < FR || y >= DH - FR || u < FR || u >= w - FR) {
        const e = Math.min(y, DH - 1 - y, u, w - 1 - u);
        c = e === 0 ? lac[0] : e === 1 ? lac[4] : e < 4 ? lac[2 + (e === 2 ? 1 : 0)] : lac[1];
        if (u < 3 && y > 2 && y < DH - 3) c = lac[u === 0 ? 0 : 4 - u];
        if (y < 3 && u > 2) c = lac[y === 0 ? 0 : 4 - y];
        if (e === 5) c = gold[1]; if (e === 6) c = gold[0];
      } else c = art[y * DW + u];
      base[(DY0 + y) * S + DX0 + u] = c;
    }
  }
  function anim(f) {
    const s = 0.5 - 0.5 * Math.cos((f * TAU) / NF);
    const d = Math.round(31 * Math.min(1, s * 1.35));
    const x0 = DX0 + PW - d;
    for (let y = 0; y < DH; y++) {
      // 手前パネルの影を奥側へ落とす
      for (let k = 1; k <= 4; k++) { const xx = x0 - k, c = work[(DY0 + y) * S + xx]; if (c && k < 4 && xx >= DX0) work[(DY0 + y) * S + xx] = mix(c, dark, 0.7 - k * 0.15); }
      for (let u = 0; u < PW; u++) work[(DY0 + y) * S + x0 + u] = panelF[y * PW + u];
    }
    // 引手（奥パネル）
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) {
      const nx = x / 8.6, ny = y / 8.6, d2 = nx * nx + ny * ny;
      if (d2 >= 1 || DX0 + PW - 17 + x >= x0 - 0) continue;
      let c;
      if (d2 < 0.3) c = lac[0]; else c = gold[clamp(Math.floor((0.55 - 0.4 * nx - 0.5 * ny + (d2 > 0.8 ? -0.2 : 0.1)) * 4.4), 0, 3)];
      if (d2 > 0.28 && d2 < 0.36) c = gold[0];
      work[(DY0 + 90 + y) * S + DX0 + PW - 17 + x] = c;
    }
    outline(work, 0.82, DX0 - 3, DY0 - 3, DX0 + DW + 3, DY0 + DH + 3);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fusuma_doors_hi;
}
]);
