window.pixelBatch("3001-hi",[
function(){
const daruma_doll_hi = (() => {
  // sonnet-trial-hi
  // だるま　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
    ctx.putImageData(frameData, 0, 0);
  }

// だるま
  const red = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 16);
  const gold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const skin = ramp(["#8f7060", "#bd9d86", "#e6cbb2", "#fff0de", "#fffaf2"], 10);
  const pink = ramp(["#fff0de", "#ffc4b2", "#ff9482"], 6);
  const ink1 = ramp(["#100810", "#251728", "#46324f"], 6);
  const eyeW = ramp(["#b9b4cc", "#e9e5f4", "#ffffff"], 6);

  // 胴の下にならぶ金の波模様（青海波）。戻り値は金の輪の段階
  function wave(lx, ly) {
    const r0 = Math.floor((ly - 47) / 5);
    for (let r = r0 + 2; r >= r0 - 1; r--) {
      const cy = 47 + r * 5, off = (r & 1) * 5;
      const cx = Math.round((lx - off - 5) / 10) * 10 + off + 5;
      const dx = lx - cx, dy = ly - cy;
      if (dy > 0.5) continue;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 6.5) continue;
      if (d > 5.6) return 1;
      if (d > 4.4) return 0;
      if (d > 3.4) return 2;
      if (d > 2.5) return 0;
      if (d > 1.6) return 3;
      return 0;
    }
    return 0;
  }
  function band(ly) { return ly >= 41.8 && ly < 44.6 ? (ly < 42.6 ? 1 : ly < 43.8 ? 2 : 1) : 0; }

  const body = mk();
  ell(body, 34, 34, 23, 24, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) + (fbm(x * 0.09, y * 0.09) - 0.5) * 0.07 + (h2(x, y) - 0.5) * 0.03;
    // 左上のつや
    const a = (lx - 16.5) / 2.6, b = (ly - 29.5) / 6.2, h1 = a * a + b * b;
    if (h1 < 1) v += 0.34 * (1 - h1) * (1 - h1);
    const c = (lx - 21.5) / 1.7, e = (ly - 17.5) / 2.5, h3 = c * c + e * e;
    if (h3 < 1) v += 0.3 * (1 - h3);
    // 右下の照り返し
    if (nx * 0.7 + ny * 0.7 > 0.62) v += 0.07;
    const gv = (ly > 46 ? wave(lx, ly) : 0) || band(ly);
    if (gv) {
      const k = gv === 1 ? 0.22 : gv === 2 ? 0.52 : 0.4;
      return pick(gold, cl(k + (v - 0.45) * 0.75, 0, 1), x, y, 0.06);
    }
    return pick(red, v, x, y, 0.08);
  });
  // 顔のまわりの金縁と白い顔
  ell(body, 34, 25, 16.5, 14.5, (nx, ny, nz, lx, ly, x, y) => {
    const v = lt(nx, ny, nz) * 0.85 + 0.1 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.05;
    return pick(gold, v, x, y, 0.07);
  });
  ell(body, 34, 25.5, 14, 12.2, (nx, ny, nz, lx, ly, x, y) => {
    let v = 0.62 + 0.55 * (lt(nx * 0.7, ny * 0.7, nz) - 0.6) + (fbm(x * 0.25, y * 0.25) - 0.5) * 0.06;
    if (nz < 0.35) v -= 0.12 * (0.35 - nz) / 0.35;
    return pick(skin, v, x, y, 0.06);
  });
  // ほっぺ
  for (const cx of [23.5, 44.5]) {
    ell(body, cx, 29.5, 2.6, 1.8, (nx, ny, nz, lx, ly, x, y) => pick(pink, 1 - Math.sqrt(nx * nx + ny * ny) * 0.9 - 0.1, x, y, 0.2));
  }
  // 目（黒い縁と白目）
  for (const ex of [27.5, 40.5]) {
    ell(body, ex, 24.5, 4.9, 4.4, (nx, ny, nz) => (ny < -0.2 ? ink1[2] : ink1[1]));
    ell(body, ex, 24.5, 3.9, 3.4, (nx, ny, nz, lx, ly, x, y) => pick(eyeW, lt(nx, ny, nz) * 1.05, x, y, 0.05));
    // 上まぶたの影
    ell(body, ex, 24.5, 3.9, 3.4, (nx, ny, nz, lx, ly, x, y) => (ny < -0.62 ? pick(eyeW, 0.18 + 0.3 * (ny + 1) / 0.38, x, y, 0.05) : 0));
  }
  // 太い眉（筆のかすれつき）
  function brow(x0, y0, x1, y1, r0, r1) {
    cap(body, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      const k = lt(nx, ny, nz) * 0.9 + (h2(x, y) > 0.9 ? 0.18 : 0);
      return pick(ink1, k, x, y, 0.05);
    });
  }
  brow(21, 19, 26, 15.5, 1.2, 2.5); brow(26, 15.5, 32.5, 18.2, 2.5, 1.0);
  brow(47, 19, 42, 15.5, 1.2, 2.5); brow(42, 15.5, 35.5, 18.2, 2.5, 1.0);
  // 鼻
  ell(body, 34, 27.8, 1.5, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.2 + 0.4 * lt(nx, ny, nz), x, y, 0.06));
  ell(body, 33.4, 27.2, 0.6, 0.8, () => skin[4]);
  // ひげ
  function whisker(x0, y0, x1, y1, r0, r1) {
    cap(body, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(ink1, lt(nx, ny, nz), x, y, 0.05));
  }
  whisker(33.2, 31, 28, 32.2, 1.8, 0.9); whisker(28, 32.2, 23.8, 29.4, 0.9, 0.5);
  whisker(34.8, 31, 40, 32.2, 1.8, 0.9); whisker(40, 32.2, 44.2, 29.4, 0.9, 0.5);
  whisker(33.6, 34.5, 31, 36.2, 1.1, 0.5); whisker(34.4, 34.5, 37, 36.2, 1.1, 0.5);
  fin(body);

  // 黒目（体の傾きに合わせて左右を見る）
  const pup = mk();
  for (const ex of [27.5, 40.5]) {
    ell(pup, ex, 25, 2.5, 2.7, (nx, ny, nz, lx, ly, x, y) => pick(ramp(["#1a0f1e", "#5a3a48", "#8a5a58"], 6), ny > 0.1 ? 0.55 + 0.25 * ny : 0.18, x, y, 0.06));
    ell(pup, ex, 25, 1.45, 1.7, () => ink1[0]);
    ell(pup, ex - 0.7, 24, 0.55, 0.6, () => eyeW[2]);
  }
  fin(pup);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const th = 0.2 * Math.sin(ph) + 0.03 * Math.sin(3 * ph);
    const tx = Math.round(23 * th * Z);
    const look = th > 0.04 ? 1 : th < -0.04 ? -1 : 0;
    blit(body, th, 34, 34, tx, 0);
    blit(pup, th, 34, 34, tx + look * 3, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return daruma_doll_hi;
},
function(){
const omamori_charm_hi = (() => {
  // sonnet-trial-hi
  // お守り袋　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.13, x, y, 0.06);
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
    ctx.putImageData(frameData, 0, 0);
  }

// お守り袋
  const purple = ramp(["#1a0830", "#341650", "#4e2478", "#6c36a2", "#8a52c4", "#a874e2", "#cfa8f8"], 18);
  const gold = ramp(["#4a2a08", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff3a8", "#ffffff"], 16);
  const redR = ramp(["#4a0818", "#8a0f24", "#c3162f", "#ee3a45", "#ff7a78", "#ffc8c0"], 14);

  const body = mk();
  // 袋の外形（角丸）。内側へ向かう傾きから、ふっくらした陰影を作る
  function puff(lx, ly, x0, y0, x1, y1, r, depth) {
    const sd = rr(lx, ly, x0, y0, x1, y1, r), e = 0.3;
    const gx = rr(lx + e, ly, x0, y0, x1, y1, r) - rr(lx - e, ly, x0, y0, x1, y1, r);
    const gy = rr(lx, ly + e, x0, y0, x1, y1, r) - rr(lx, ly - e, x0, y0, x1, y1, r);
    const gl = Math.hypot(gx, gy) || 1, s = cl(1 + sd / depth, 0, 1);
    const nx = (gx / gl) * s * 0.85, ny = (gy / gl) * s * 0.85;
    return [sd, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), gx / gl, gy / gl];
  }
  poly(body, [[19, 22], [48, 22], [48, 58], [19, 58]], (lx, ly, x, y) => {
    const p = puff(lx, ly, 19, 22, 48, 58, 6, 6);
    const sd = p[0];
    if (sd > 0) return 0;
    if (sd > -2.9) {
      // 縁の金のより縄
      const q = (sd + 2.9) / 2.9 * 2 - 1, tw = Math.sin((lx + ly) * Z * 0.62) * 0.5 + 0.5;
      GK = 1;
      const v = lt(-p[4] * q * 0.9, -p[5] * q * 0.9, Math.sqrt(1 - q * q * 0.8)) * 0.8 + tw * 0.16 - 0.04;
      return pick(gold, v, x, y, 0.05);
    }
    // 錦織りの地（斜めの格子と菱の中の小花）
    const u = lx + ly, w = lx - ly;
    const au = ((u % 8) + 8) % 8, aw = ((w % 8) + 8) % 8;
    const da = Math.min(au, 8 - au) * 0.7071, db = Math.min(aw, 8 - aw) * 0.7071;
    let v = lt(p[1], p[2], p[3]) * 0.9 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.08;
    v += ((x + y) & 1 ? 0.025 : -0.025) + ((x & 1) ? 0.012 : 0);
    v -= 0.18 * cl(1 - (ly - 33) / 5, 0, 1);
    if (Math.min(da, db) < 0.42) {
      GK = 1;
      return pick(gold, 0.42 + (v - 0.4) * 0.55, x, y, 0.05);
    }
    const cxu = Math.round((u - 4) / 8) * 8 + 4, cxw = Math.round((w - 4) / 8) * 8 + 4;
    const fx = lx - (cxu + cxw) / 2, fy = ly - (cxu - cxw) / 2, rad = Math.hypot(fx, fy);
    if (rad < 2.5) {
      const petal = 2.3 * (0.68 + 0.32 * Math.cos(4 * Math.atan2(fy, fx)));
      if (rad < 0.55) { GK = 1; return gold[13]; }
      if (rad < petal) { GK = 1; return pick(gold, 0.34 + (v - 0.4) * 0.5 + (rad < 1.1 ? 0.2 : 0), x, y, 0.05); }
    }
    GK = 2;
    return pick(purple, v, x, y, 0.07);
  });
  // 首元の布（ひだ）と金の飾り帯
  poly(body, [[24, 22.2], [44, 22.2], [46.2, 33], [21.8, 33]], (lx, ly, x, y) => {
    const pleat = Math.sin(lx * Z * 0.42) * 0.5 + 0.5;
    let v = 0.62 - 0.38 * (lx - 22) / 24 + pleat * 0.2 - 0.1 + (fbm(x * 0.15, y * 0.3) - 0.5) * 0.08;
    v -= 0.14 * cl((ly - 28) / 4, 0, 1) * 0 + 0.12 * cl((24 - ly) / 2, 0, 1);
    if (ly > 31.4) {
      GK = 1;
      return pick(gold, ((Math.floor(lx * Z * 0.5) & 1) ? 0.62 : 0.32) + (ly > 32.5 ? -0.12 : 0.05), x, y, 0.04);
    }
    GK = 2;
    return pick(purple, v, x, y, 0.07);
  });
  // 赤いひも：上の輪、二本の吊りひも、横の結び
  ring(body, 34, 8, 4.5, 5.8, 0.42, (nx, ny, nz, lx, ly, x, y) => {
    const tw = Math.sin((lx * 0.8 + ly) * Z * 0.9) * 0.5 + 0.5;
    return pick(redR, lt(nx, ny, nz) * 0.84 + tw * 0.2 - 0.13, x, y, 0.06);
  });
  cord(body, 34, 13, 34, 16.5, 1.3, 1.3, redR);
  cord(body, 34, 16, 29.5, 24.8, 1.4, 1.4, redR);
  cord(body, 34, 16, 38.5, 24.8, 1.4, 1.4, redR);
  cord(body, 23, 27.5, 45, 27.5, 1.7, 1.7, redR);
  // 叶結び（輪が二つと真ん中の結び目）
  for (const cx of [27.5, 40.5]) {
    ring(body, cx, 29.5, 5.6, 3.5, 0.52, (nx, ny, nz, lx, ly, x, y) => {
      const tw = Math.sin((lx + ly * 0.6) * Z * 1.0) * 0.5 + 0.5;
      return pick(redR, lt(nx, ny, nz) * 0.84 + tw * 0.16 - 0.1, x, y, 0.06);
    });
  }
  ell(body, 34, 28.6, 3.5, 3.1, (nx, ny, nz, lx, ly, x, y) => pick(redR, lt(nx, ny, nz) * 0.95 + (Math.sin((lx - ly) * Z * 0.9) * 0.07), x, y, 0.06));
  cord(body, 32.5, 31, 30, 40, 1.5, 1.2, redR);
  cord(body, 35.5, 31, 38, 39.5, 1.5, 1.2, redR);
  for (const [cx, cy] of [[29.8, 41.2], [38.4, 40.6]]) {
    ell(body, cx, cy, 1.9, 2.5, (nx, ny, nz, lx, ly, x, y) => pick(redR, lt(nx, ny, nz), x, y, 0.06));
    for (let k = -1; k <= 1; k++) cord(body, cx + k * 0.8, cy + 2, cx + k * 1.3, cy + 5.4, 0.55, 0.3, redR);
  }
  fin(body);

  function render(t) {
    const th = 0.13 * Math.sin(t * Math.PI * 2 / N);
    const band = t < 34 ? -8 + 84 * t / 34 : -999;
    blit(body, th, 34, 8, 0, 0, band * Z, 3.4 * Z);
    if (t >= 20 && t < 29) {
      const r = [0, 1, 2, 3, 3, 2, 2, 1, 0][t - 20];
      const dx = 41 - 34, dy = 44 - 8;
      const sx = 34 + dx * Math.cos(th) - dy * Math.sin(th), sy = 8 + dx * Math.sin(th) + dy * Math.cos(th);
      if (r > 0) spark(sx * Z, sy * Z, r * 2 + 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return omamori_charm_hi;
},
function(){
const ema_plaque_hi = (() => {
  // sonnet-trial-hi
  // 絵馬　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.13, x, y, 0.06);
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
    ctx.putImageData(frameData, 0, 0);
  }

// 絵馬
  const wood = ramp(["#4a2a14", "#7a4a26", "#a8723e", "#cf9e66", "#e6bf86", "#f6dcaa", "#fff0cc"], 18);
  const pinkR = ramp(["#5a0a20", "#a81c38", "#e8526c", "#ff8fa4", "#ffd0da"], 14);
  const yel = ramp(["#a86a10", "#ffd24a", "#fff3a8", "#ffffff"], 8);
  const redR = ramp(["#4a0818", "#8a0f24", "#c3162f", "#ee3a45", "#ff7a78", "#ffc8c0"], 14);
  const hole = ramp(["#120a10", "#3a2216", "#6a4428"], 6);

  const outer = [[34, 15], [58, 28], [58, 58], [10, 58], [10, 28]];
  const inner = [[34, 19.5], [55, 30.5], [55, 55], [13, 55], [13, 30.5]];
  const cen = [34, 40.4];
  // 多角形のいちばん近い辺までの距離と外向きの向き
  function edgeInfo(p, lx, ly) {
    let best = 1e9, bn = [0, 1];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
      const t = cl(((lx - ax) * dx + (ly - ay) * dy) / L2, 0, 1), d = Math.hypot(ax + t * dx - lx, ay + t * dy - ly);
      if (d < best) {
        best = d;
        let nx = dy, ny = -dx; const l = Math.hypot(nx, ny); nx /= l; ny /= l;
        if (nx * ((ax + bx) / 2 - cen[0]) + ny * ((ay + by) / 2 - cen[1]) < 0) { nx = -nx; ny = -ny; }
        bn = [nx, ny];
      }
    }
    return [best, bn[0], bn[1]];
  }

  const body = mk();
  // 板の外枠（厚みのある縁）
  poly(body, outer, (lx, ly, x, y) => {
    const e = edgeInfo(outer, lx, ly);
    GK = 2;
    const v = lt(e[1] * 0.85, e[2] * 0.85, 0.55) * 0.9 - 0.12 + (fbm(x * 0.1, y * 0.4) - 0.5) * 0.1;
    return pick(wood, v, x, y, 0.06);
  });
  // 板の表面（木目・節）
  poly(body, inner, (lx, ly, x, y) => {
    const warp = ly + 1.6 * Math.sin(lx * 0.33 + Math.floor(ly / 5) * 1.7) + 4.5 * (fbm(lx * 0.07, ly * 0.22) - 0.5);
    const f = warp * Z * 0.34, fr = f - Math.floor(f);
    let v = 0.74 + 0.2 * (1 - (lx + ly - 50) / 70) - 0.09;
    v += (fbm(x * 0.05, y * 0.5) - 0.5) * 0.12;
    if (fr < 0.14) v -= 0.17 * (0.5 + 0.5 * vn(x * 0.03, y * 0.3));
    else if (fr > 0.86) v += 0.04;
    // 節
    for (const k of [[21, 46.5, 2.3], [48, 34.5, 1.7]]) {
      const d = Math.hypot((lx - k[0]) / k[2], (ly - k[1]) / (k[2] * 1.5));
      if (d < 1.9) v -= 0.22 * (d < 0.55 ? 1 : 0.5 + 0.5 * Math.sin(d * 9));
    }
    if (h2(x, y) > 0.965) v -= 0.08;
    GK = 2;
    return pick(wood, v, x, y, 0.06);
  });
  // 梅の紋
  const px = cen[0], py = cen[1];
  const petals = [];
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; petals.push([px + Math.cos(a) * 6.3, py + Math.sin(a) * 6.3, a]); }
  for (const p of petals) ell(body, p[0], p[1], 4.7, 4.7, () => pinkR[0]);
  for (const p of petals) {
    ell(body, p[0], p[1], 3.9, 3.9, (nx, ny, nz, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.95 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.06;
      // 花びらの中心線に沿った筋
      const ax = Math.cos(p[2]), ay = Math.sin(p[2]), perp = Math.abs((lx - p[0]) * -ay + (ly - p[1]) * ax);
      if (perp < 0.22) v -= 0.16;
      // 外側の切れ込み
      const along = (lx - p[0]) * ax + (ly - p[1]) * ay;
      if (along > 3.3 && perp < 0.5) return 0;
      return pick(pinkR, v, x, y, 0.06);
    });
  }
  ell(body, px, py, 3.0, 3.0, (nx, ny, nz, lx, ly, x, y) => pick(yel, lt(nx, ny, nz) * 0.9, x, y, 0.06));
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.3, sx = px + Math.cos(a) * 2.0, sy = py + Math.sin(a) * 2.0;
    cap(body, px + Math.cos(a) * 0.5, py + Math.sin(a) * 0.5, sx, sy, 0.22, 0.22, () => wood[1]);
    ell(body, sx, sy, 0.5, 0.5, (nx, ny, nz, lx, ly, x, y) => pick(wood, 0.3 + 0.3 * lt(nx, ny, nz), x, y, 0.05));
  }
  // ひもを通す穴
  for (const hx of [28.5, 39.5]) {
    ell(body, hx, 28.4, 2.0, 2.0, (nx, ny, nz, lx, ly, x, y) => pick(hole, ny > 0 ? 0.34 + 0.4 * ny : 0.04, x, y, 0.06));
  }
  // 赤いひもと輪
  cord(body, 34, 14.5, 28.5, 28.2, 1.4, 1.4, redR);
  cord(body, 34, 14.5, 39.5, 28.2, 1.4, 1.4, redR);
  ring(body, 34, 8, 4.5, 5.8, 0.42, (nx, ny, nz, lx, ly, x, y) => {
    const tw = Math.sin((lx * 0.8 + ly) * Z * 0.9) * 0.5 + 0.5;
    return pick(redR, lt(nx, ny, nz) * 0.84 + tw * 0.2 - 0.13, x, y, 0.06);
  });
  ell(body, 34, 14.5, 3.4, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(redR, lt(nx, ny, nz) * 0.95 - 0.05 + Math.sin((lx + ly) * Z * 0.8) * 0.05, x, y, 0.06));
  cord(body, 36, 15.8, 41.4, 21.4, 1.3, 1.1, redR);
  cord(body, 32, 15.8, 26.6, 21.4, 1.3, 1.1, redR);
  fin(body);

  function render(t) {
    const th = 0.1 * Math.sin(t * Math.PI * 2 / N);
    const band = t < 40 ? -25 + 110 * t / 40 : -999;
    blit(body, th, 34, 8, 0, 0, band * Z, 5 * Z);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return ema_plaque_hi;
},
function(){
const omikuji_box_hi = (() => {
  // sonnet-trial-hi
  // おみくじ筒　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.13, x, y, 0.06);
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
    ctx.putImageData(frameData, 0, 0);
  }

// おみくじ筒
  const wood = ramp(["#120a0e", "#2c1a12", "#4a2e22", "#6a4430", "#8e5c40", "#b07a54", "#d29a6e"], 18);
  const gold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const bam = ramp(["#7a5a24", "#a8803c", "#d0a65a", "#f1d58a", "#fff0b8", "#fffbe0"], 12);
  const redR = ramp(["#4a0818", "#8a0f24", "#c3162f", "#ee3a45", "#ff7a78", "#ffc8c0"], 14);
  const redT = ramp(["#8a0f24", "#d0283a", "#ff6a58", "#ffb09c"], 8);

  function ye(lx) { return lx < 26 ? 22 + (lx - 16) * 0.5 : lx < 42 ? 27 : 27 - (lx - 42) * 0.5; }
  // 一枚の側面（板の木目と金の帯）。base は面ごとの明るさ
  function face(base, grad) {
    return (lx, ly, x, y) => {
      const d = ly - ye(lx);
      if ((d >= 3 && d < 5.6) || (d >= 27 && d < 29.6)) {
        const u = d < 10 ? (d - 3) / 2.6 : (d - 27) / 2.6;
        const bead = Math.sin(lx * Z * 0.8) * 0.06;
        return pick(gold, 0.1 + 0.5 * Math.sin(u * Math.PI) + base * 0.04 + bead, x, y, 0.05);
      }
      // 縦木目（板の継ぎ目つき）
      const gr = fbm(lx * 1.7, ly * 0.07) - 0.5, seam = Math.abs(((lx * 0.5) % 1) - 0.5);
      let v = 0.2 + base * 0.15 + grad(lx) + gr * 0.34 + (fbm(x * 0.05, y * 0.7) - 0.5) * 0.1;
      if (d < 3) v += 0.08;
      if (d > 29.6) v -= 0.12;
      if (h2(x, y) > 0.97) v -= 0.07;
      return pick(wood, v, x, y, 0.06);
    };
  }
  const body = mk();
  poly(body, [[16, 22], [26, 27], [26, 60], [16, 55]], face(1, (lx) => -0.02 + (lx - 16) * 0.004));
  poly(body, [[26, 27], [42, 27], [42, 60], [26, 60]], face(3, (lx) => (lx < 31 ? 0.09 : lx > 38 ? -0.05 : 0.02)));
  poly(body, [[42, 27], [52, 22], [52, 55], [42, 60]], face(0, (lx) => -0.12 - (lx - 42) * 0.004));
  // 面の継ぎ目の稜線
  cap(body, 26, 27.5, 26, 59.5, 0.35, 0.35, () => wood[2]);
  cap(body, 42, 27.5, 42, 59.5, 0.35, 0.35, () => wood[1]);
  // 前面の朱の札（金のふち・中央の飾り玉）
  rect(body, 29, 34.6, 39, 51.4, (lx, ly, x, y) => {
    const e = Math.min(lx - 29, 39 - lx, ly - 34.6, 51.4 - ly);
    if (e < 0.9) return pick(gold, 0.55 + (lx < 32 || ly < 37 ? 0.2 : -0.15), x, y, 0.05);
    const v = 0.55 + (lx < 32 ? 0.14 : lx > 36 ? -0.18 : 0.05) + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.08;
    return pick(redR, v, x, y, 0.06);
  });
  ell(body, 34, 43.2, 3.3, 3.3, (nx, ny, nz, lx, ly, x, y) => pick(gold, lt(nx, ny, nz) * 0.95, x, y, 0.05));
  ring(body, 34, 43.2, 2.0, 2.0, 0.45, (nx, ny, nz, lx, ly, x, y) => pick(redR, 0.2 + 0.4 * lt(nx, ny, nz), x, y, 0.05));
  ell(body, 34, 43.2, 0.7, 0.7, () => gold[13]);
  // 上面（六角形の天板・金のふち・筒の口）
  poly(body, [[16, 22], [26, 17], [42, 17], [52, 22], [42, 27], [26, 27]], (lx, ly, x, y) => {
    const v = 0.5 + (lx + ly * 0.5 < 52 ? 0.13 : 0.04) + (fbm(x * 0.06, y * 0.12) - 0.5) * 0.18 - 0.05 * Math.abs(lx - 34) / 18;
    return pick(wood, v, x, y, 0.06);
  });
  ring(body, 34, 22, 9.1, 4.5, 0.2, (nx, ny, nz, lx, ly, x, y) => pick(gold, cl(lt(nx, ny * 1.4, nz) * 0.95 - (ny > 0.3 ? 0.08 : 0), 0, 1), x, y, 0.05));
  ell(body, 34, 22, 7.2, 3.5, (nx, ny, nz, lx, ly, x, y) => pick(wood, ny < -0.2 ? 0.01 : 0.01 + 0.18 * (ny + 0.2), x, y, 0.06));
  fin(body);

  // 竹串（先に赤い印、竹の節）
  const stick = mk();
  rect(stick, 32.9, 15, 35.1, 45, (lx, ly, x, y) => {
    const s = (lx - 32.9) / 2.2;
    const nx = (s - 0.5) * 2;
    let v = lt(nx, 0, Math.sqrt(1 - nx * nx * 0.9)) * 0.9 + (fbm(x * 0.9, y * 0.06) - 0.5) * 0.12;
    const node = ((ly - 15) % 7.5);
    if (node < 0.5) v -= 0.22;
    if (ly < 18.2) return pick(redT, 0.35 + 0.55 * s * -1 + 0.6 * (1 - s) * 0.5 + (ly < 15.5 ? 0.15 : 0), x, y, 0.06);
    return pick(bam, v, x, y, 0.06);
  });
  fin(stick);
  // 手前の口の縁（串の根元を隠す）
  const lip = mk();
  ring(lip, 34, 22, 9.1, 4.5, 0.2, (nx, ny, nz, lx, ly, x, y) => (ly > 22.8 ? pick(gold, cl(lt(nx, ny * 1.4, nz) * 0.95 + 0.04, 0, 1), x, y, 0.05) : 0));
  fin(lip);

  function render(t) {
    let ty = 0, ext = 0;
    if (t < 16) ty = -Math.round(2 * Z * Math.abs(Math.sin(t * Math.PI / 4)));
    if (t >= 18 && t < 42) ext = Math.round(10 * Z * Math.sin((t - 18) * Math.PI / 24));
    blit(body, 0, 0, 0, 0, ty);
    blit(stick, 0, 0, 0, 0, ty - ext, undefined, 0, [0, 0, size - 1, Math.round(22.4 * Z + ty)]);
    blit(lip, 0, 0, 0, 0, ty);
    if (t >= 20 && t < 40 && (t & 3) === 0) spark(34 * Z + 2, (22 - 7 - 10 * Math.sin((t - 18) * Math.PI / 24) - 1) * Z + ty, 5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return omikuji_box_hi;
},
function(){
const saisen_box_hi = (() => {
  // sonnet-trial-hi
  // 賽銭箱　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.13, x, y, 0.06);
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
    ctx.putImageData(frameData, 0, 0);
  }

// 賽銭箱
  const wood = ramp(["#140a0a", "#2e1b14", "#46291d", "#5e3826", "#7a4a32", "#946042", "#b07a54", "#cc9468", "#ecc096"], 20);
  const gold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const dark = ramp(["#07040a", "#180e10", "#2a1a14"], 8);
  const X0 = 9, X1 = 45, YF = 39, DX = 11, DY = 12, H = 22;
  const BAR0 = 3, BARW = 4.5, BARS = 7;

  function grain(x, y, lx, ly, vert) {
    return vert ? (fbm(lx * 1.9, ly * 0.07) - 0.5) * 0.3 + (fbm(x * 0.06, y * 0.6) - 0.5) * 0.1
      : (fbm(lx * 0.07, ly * 1.9) - 0.5) * 0.3 + (fbm(x * 0.6, y * 0.06) - 0.5) * 0.1;
  }
  const box = mk();
  // 側面（影側）
  poly(box, [[X1, YF], [X1 + DX, YF - DY], [X1 + DX, YF + H - DY], [X1, YF + H]], (lx, ly, x, y) => {
    const d = ly - (YF - (lx - X1) * DY / DX);
    let v = 0.2 + grain(x, y, lx, ly, true) - (d > H - 4 ? 0.07 : 0) + (d < 4 ? 0.12 : d < 6 ? 0.05 : 0);
    if (Math.abs(((lx - X1) * 1.1) % 3.3 - 1.65) > 1.55) v -= 0.1;
    if (h2(x, y) > 0.975) v -= 0.07;
    return pick(wood, v, x, y, 0.06);
  });
  // 前面（上の横木・縦板・下の横木・金具）
  rect(box, X0, YF, X1, YF + H, (lx, ly, x, y) => {
    const d = ly - YF;
    let v = 0.42 + grain(x, y, lx, ly, true);
    if (d < 1.6) v = 0.78 + (fbm(x * 0.1, y * 0.4) - 0.5) * 0.1;
    else if (d < 5.2) v = 0.6 + grain(x, y, lx, ly, false) * 0.9 + (d > 4 ? -0.08 : 0);
    else if (d < 6.2) v = 0.12;
    else if (d >= H - 4.5) v = 0.34 + grain(x, y, lx, ly, false) * 0.9 - (d > H - 1.2 ? 0.12 : 0);
    else {
      const k = (lx - X0) / 6;
      if (Math.abs(k - Math.round(k)) < 0.05) v = 0.12;
      else v += 0.06 - 0.2 * (lx - X0) / 36;
    }
    if (lx < X0 + 2.5) v += 0.14;
    if (lx > X1 - 3) v -= 0.1;
    if (h2(x, y) > 0.975) v -= 0.07;
    return pick(wood, v, x, y, 0.06);
  });
  // 金具：ボルトと中央の飾り板
  for (const nx0 of [13, 41]) {
    ell(box, nx0, YF + 3.2, 1.7, 1.7, (nx, ny, nz, lx, ly, x, y) => pick(gold, lt(nx, ny, nz) * 0.95, x, y, 0.05));
  }
  ell(box, 27, YF + 11.3, 5.6, 5.6, (nx, ny, nz, lx, ly, x, y) => pick(gold, cl(lt(nx, ny, nz) * 0.95 - (nz < 0.4 ? 0.2 : 0), 0, 1), x, y, 0.05));
  ring(box, 27, YF + 11.3, 4.4, 4.4, 0.28, (nx, ny, nz, lx, ly, x, y) => pick(gold, 0.15 + 0.5 * lt(nx, ny, nz), x, y, 0.05));
  ell(box, 27, YF + 11.3, 2.9, 2.9, (nx, ny, nz, lx, ly, x, y) => pick(dark, ny < 0 ? 0.55 : 0.2, x, y, 0.06));
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.4;
    ell(box, 27 + Math.cos(a) * 3.6, YF + 11.3 + Math.sin(a) * 3.6, 0.55, 0.55, (nx, ny, nz, lx, ly, x, y) => pick(gold, 0.45 + 0.4 * lt(nx, ny, nz), x, y, 0.05));
  }
  ell(box, 27, YF + 11.3, 0.9, 0.9, () => gold[12]);

  // 上面の格子（奥ほど暗い箱の中）。lit 指定の棒だけ光らせた層も作る
  function lattice(litBar) {
    return (lx, ly, x, y) => {
      const u = (YF - ly) / DY, ex = lx - DX * u - X0;
      const edge = u < 0.2 || u > 0.82 || ex < 3 || ex > X1 - X0 - 3;
      if (edge) {
        if (litBar !== undefined) return 0;
        let v = u < 0.2 ? 0.8 : ex > X1 - X0 - 3 ? 0.36 : u > 0.82 ? 0.5 : 0.62;
        v += (fbm(x * 0.07, y * 0.3) - 0.5) * 0.12;
        if (u < 0.2 && u > 0.12) v -= 0.08;
        return pick(wood, v, x, y, 0.06);
      }
      const bar = Math.floor((ex - BAR0) / BARW), m = (ex - BAR0) - bar * BARW;
      const onBar = m < 2.7 && bar < BARS;
      if (litBar !== undefined) {
        if (!onBar || bar !== litBar) return 0;
      }
      if (!onBar) return litBar === undefined ? pick(dark, 0.05 + 0.5 * (1 - u) * (1 - u) * 0.4, x, y, 0.05) : 0;
      const s = m / 2.7, nx = (s - 0.5) * 2, nz = Math.sqrt(1 - nx * nx * 0.85);
      let v = lt(nx * 0.8, -0.2, nz) * 0.9 + 0.08 + (fbm(x * 0.07, y * 0.4) - 0.5) * 0.1;
      if (litBar !== undefined) v = cl(v + 0.45, 0, 1);
      return pick(wood, v, x, y, 0.05);
    };
  }
  const top = [[X0, YF], [X1, YF], [X1 + DX, YF - DY], [X0 + DX, YF - DY]];
  poly(box, top, lattice());
  fin(box);
  const lits = [];
  for (let k = 0; k < 6; k++) { const L = mk(); poly(L, top, lattice(k)); lits.push(fin(L)); }

  // 硬貨（回転しながら落ちる）。画素ごとに直接描く
  function coin(cx, cy, rx, ry, clip) {
    const xa = Math.max(0, Math.floor((cx - rx) * Z)), xb = Math.min(size - 1, Math.ceil((cx + rx) * Z));
    const ya = Math.max(0, Math.floor((cy - ry) * Z)), yb = Math.min(size - 1, Math.ceil((cy + ry) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        if (ly > clip) continue;
        const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = lt(nx * 0.8, ny, Math.sqrt(1 - d)) * 0.95;
        if (d > 0.66) v = v * 0.75 - 0.05;
        else if (d > 0.5) v = v * 0.9 + 0.12;
        if (rx >= 2.6 && Math.abs(nx) < 0.24 && Math.abs(ny) < 0.24) { fb[y * size + x] = dark[1]; continue; }
        fb[y * size + x] = pick(gold, v, x, y, 0.05);
      }
    }
  }

  function render(t) {
    const ty = t === 14 || t === 15 ? Math.round(Z) : 0;
    blit(box, 0, 0, 0, 0, ty);
    if (t >= 20 && t < 44) blit(lits[Math.floor((t - 20) / 4) % 6], 0, 0, 0, 0, ty);
    let cy = -99;
    if (t < 12) cy = 8 + 22 * (t / 11) * (t / 11);
    else if (t < 17) cy = 30 + (t - 11) * 3;
    if (cy > -50) {
      const rx = Math.max(1.2, Math.round(4 * Math.abs(Math.cos(t * 0.8))));
      coin(31, cy, rx, 5, 35);
    }
    const sp = (x, y, r) => { if (r > 0) spark(x * Z, y * Z, r * 2 + 1); };
    if (t >= 44) sp(31, 9, [1, 1, 2, 1][t - 44]);
    if (t === 0) sp(31, 9, 1);
    if (t >= 12 && t <= 16) sp(31, 34 + ty / Z, [1, 2, 2, 1, 0][t - 12]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return saisen_box_hi;
},
function(){
const shimenawa_rope_hi = (() => {
  // sonnet-trial-hi
  // しめ縄　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.13, x, y, 0.06);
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
    ctx.putImageData(frameData, 0, 0);
  }

// しめ縄
  const straw = ramp(["#2e1806", "#6a3e0c", "#a8681a", "#d49a2c", "#f0c660", "#fff0a8", "#fffbdc"], 20);
  const paper = ramp(["#5a688c", "#8493b6", "#b2bfd9", "#dbe3f0", "#f2f5fb", "#ffffff"], 16);
  const CY = 19, XA = 10, XB = 57, AX = 33.5;
  function rad(x) {
    const u = Math.abs((x - AX) / 25);
    return 2.8 + 6.2 * Math.pow(Math.max(0, 1 - Math.pow(u, 1.7)), 0.8);
  }
  const rope = mk();
  // 縄の本体：よじれた藁の束
  area(rope, XA - 1, CY - 11, XB + 1, CY + 11, (lx, ly, x, y) => {
    if (lx < XA - 0.5 || lx > XB + 0.5) return 0;
    const r = rad(lx) + 0.55 * Math.sin(lx * 1.35 + (ly > CY ? 3.14 : 0)) + 0.3 * Math.sin(lx * 3.1 + 1);
    const v = (ly - CY) / r;
    if (Math.abs(v) >= 1) return 0;
    const nz = Math.sqrt(1 - v * v);
    // 斜めによれた2本の束
    const s = (lx * 0.9 + (ly - CY) * 1.5) / 4.2, fl = Math.floor(s), fr = s - fl;
    const prof = Math.sin(fr * Math.PI);
    const along = (lx * 1.5 - (ly - CY) * 0.9) / 4.2;
    let k = lt(0, v * 0.9, nz) * 0.62 + prof * 0.3 - 0.06;
    k += (vn(s * 7 + (fl & 1) * 5, along * 0.9) - 0.5) * 0.2 + (fbm(x * 0.4, y * 0.4) - 0.5) * 0.08;
    k -= 0.3 * Math.pow(Math.abs(fr - 0.5) * 2, 7);
    if ((fl & 1) === 0) k -= 0.05;
    if (h2(x, y) > 0.96) k -= 0.12;
    if (h2(x + 7, y + 3) > 0.985) k += 0.18;
    return pick(straw, k, x, y, 0.07);
  });
  // 縄の端のほつれ
  for (const side of [-1, 1]) {
    const ex = side < 0 ? XA + 0.5 : XB - 0.5;
    for (let k = -4; k <= 4; k++) {
      const hh = h2(k + 9 + side * 5, 3), a = k * 0.2 + (hh - 0.5) * 0.5;
      const len = 3.2 + hh * 3;
      cap(rope, ex, CY + k * 0.62, ex + side * len * Math.cos(a), CY + k * 0.9 + len * Math.sin(a), 0.75, 0.12, (nx, ny, nz, t, s, lx, ly, x, y) => pick(straw, lt(nx, ny, nz) * 0.7 + (1 - t) * 0.12 + (k & 1 ? 0.05 : -0.05) + 0.06, x, y, 0.07));
    }
  }
  // 表面からはみ出た藁くず
  for (let i = 0; i < 18; i++) {
    const xw = 13 + h2(i, 11) * 41, top = h2(i, 13) > 0.5, sg = top ? -1 : 1;
    const ey = CY + sg * (rad(xw) + 0.45 * Math.sin(xw * 1.35 + (top ? 0 : 3.14)) - 0.35), a = (h2(i, 17) - 0.5) * 1.6, L = 1.6 + h2(i, 19) * 1.8;
    cap(rope, xw, ey, xw + Math.sin(a) * L, ey + sg * Math.cos(a) * L, 0.4, 0.08, (nx, ny, nz, t, s, lx, ly, x, y) => pick(straw, 0.45 + lt(nx, ny, nz) * 0.4, x, y, 0.07));
  }
  fin(rope);

  // 紙垂（ジグザグに折れた白い紙）。上の端を原点(30,20)に作り、行ごとにずらしてなびかせる
  const XC = 30, TOP = 20;
  const zig = (k) => XC + (k === 0 ? 0 : (k % 2 ? 2 : -2));
  const shide = mk();
  for (let k = 0; k < 5; k++) {
    const ax = zig(k), ay = TOP + k * 6, bx = zig(k + 1), by = ay + 6;
    poly(shide, [[ax - 3, ay], [ax + 3, ay], [bx + 3, by], [bx - 3, by]], (lx, ly, x, y) => {
      const t = (ly - ay) / 6, cxl = ax + (bx - ax) * t, u = (lx - cxl) / 3;
      let v = k % 2 === 0 ? 0.8 - 0.22 * (u + 1) / 2 : 0.5 + 0.16 * (1 - u) / 2;
      v += (fbm(x * 0.35, y * 0.2) - 0.5) * 0.07 + (h2(x, y) > 0.96 ? 0.05 : 0);
      if (t < 0.07) v = k === 0 ? v : 0.18;
      if (t > 0.94 && k < 4) v -= 0.05;
      if (Math.abs(u) > 0.9) v -= 0.1;
      return pick(paper, v, x, y, 0.06);
    });
  }
  fin(shide);
  // 紙垂を結ぶ藁縄
  const knots = mk();
  const bxs = [16, 28, 41, 53], y0s = bxs.map((bx) => CY + rad(bx) - 2);
  bxs.forEach((bx, i) => {
    ell(knots, bx, y0s[i] + 0.6, 3.1, 2.4, (nx, ny, nz, lx, ly, x, y) => {
      const stripe = Math.sin((ly - y0s[i]) * Z * 1.6) * 0.5 + 0.5;
      return pick(straw, lt(nx, ny, nz) * 0.7 + stripe * 0.16 - 0.04, x, y, 0.07);
    });
  });
  fin(knots);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(rope, 0, 0, 0, 0, 0);
    bxs.forEach((bx, i) => {
      const ty = Math.round((y0s[i] + 2 - TOP) * Z), dxBase = Math.round((bx - XC) * Z);
      blitRows(shide, (sy) => {
        const j = sy / Z - TOP;
        const amp = 4.8 * (Math.min(j / 6, 5) + 1) / 6;
        return dxBase + Math.round(amp * Z * Math.sin(ph - i * 0.85 - (j / 6) * 0.45));
      }, ty);
    });
    blit(knots, 0, 0, 0, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return shimenawa_rope_hi;
},
function(){
const suzugane_bell_hi = (() => {
  // sonnet-trial-hi
  // 神社の鈴緒　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.13, x, y, 0.06);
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
    ctx.putImageData(frameData, 0, 0);
  }

// 神社の鈴緒
  const brass = ramp(["#241204", "#5e3408", "#a3641a", "#d49a2c", "#ffc94a", "#fff0a0", "#ffffff"], 24);
  const redR = ramp(["#3a0612", "#7a0e22", "#c3162f", "#ee3a45", "#ff7a78", "#ffc8c0"], 14);
  const whiteR = ramp(["#6a7698", "#a4b0cc", "#d4ddee", "#f4f7fc", "#ffffff"], 12);
  const slot = ramp(["#0a0508", "#2a1208", "#5e3408"], 8);

  const bell = mk();
  ring(bell, 34, 5.6, 3.9, 3.3, 0.52, (nx, ny, nz, lx, ly, x, y) => { GK = 1; return pick(brass, lt(nx, ny, nz) * 0.9 + 0.04, x, y, 0.05); });
  // 本坪鈴（磨かれた真鍮の球）
  ell(bell, 34, 17, 11, 10.5, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 0.86 + 0.05 + 0.09 * Math.sin(ny * 4.4 + 0.5);
    const a = (nx + 0.4) / 0.24, b = (ny + 0.46) / 0.3, h = a * a + b * b;
    if (h < 1) v += 0.5 * (1 - h);
    const a2 = (nx - 0.1) / 0.5, b2 = (ny + 0.76) / 0.1, h2v = a2 * a2 + b2 * b2;
    if (h2v < 1) v += 0.16 * (1 - h2v);
    if (nx * 0.55 + ny * 0.83 > 0.8) v += 0.1;
    v += (fbm(x * 0.12, y * 0.12) - 0.5) * 0.03;
    // 赤道の溝
    const g = ly - 17.1;
    if (Math.abs(g) < 0.55) v -= 0.4; else if (g >= 0.55 && g < 1.5) v += 0.16;
    GK = 1;
    return pick(brass, v, x, y, 0.05);
  });
  // 下の鈴口（細い割れ目）
  cap(bell, 28.8, 23.6, 39.2, 23.6, 1.15, 1.15, (nx, ny, nz, t, s, lx, ly, x, y) => pick(slot, ny > 0.2 ? 0.6 : 0.08, x, y, 0.05));
  cap(bell, 29.6, 25.0, 38.4, 25.0, 0.5, 0.5, (nx, ny, nz, t, s, lx, ly, x, y) => { GK = 1; return pick(brass, 0.55 + 0.2 * ny, x, y, 0.05); });
  fin(bell);

  const fit = mk();
  ell(fit, 34, 27.6, 4.8, 2.4, (nx, ny, nz, lx, ly, x, y) => { GK = 1; return pick(brass, lt(nx, ny, nz) * 0.9 + 0.04, x, y, 0.05); });
  ring(fit, 34, 27.8, 2.8, 1.5, 0.55, (nx, ny, nz, lx, ly, x, y) => pick(brass, 0.15 + 0.4 * lt(nx, ny, nz), x, y, 0.05));
  fin(fit);

  // 紅白の太い鈴緒（まっすぐ作って、行ごとにずらして揺らす）
  const L0 = 27.5, LEN = 29, HW = 4.3;
  const rope = mk();
  area(rope, 34 - HW - 1, L0, 34 + HW + 1, L0 + LEN + 1, (lx, ly, x, y) => {
    const s = ly - L0, hw = HW * (s > LEN - 2.5 ? 0.86 : 1), u = lx - 34;
    if (s < 0 || s > LEN || Math.abs(u) > hw) return 0;
    const nxr = u / hw, nz = Math.sqrt(1 - nxr * nxr);
    const b = (s + u * 1.2) / 3.6, fl = Math.floor(b), fr = b - fl, red = fl % 2 === 0;
    const prof = Math.sin(fr * Math.PI);
    let v = lt(nxr * 0.95, 0.1, nz) * 0.68 + prof * 0.28 - 0.05;
    v += (vn(x * 0.5, y * 0.12) - 0.5) * 0.14 + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.06;
    v -= 0.28 * Math.pow(Math.abs(fr - 0.5) * 2, 7);
    return pick(red ? redR : whiteR, v, x, y, 0.07);
  });
  // 房
  for (let k = -3; k <= 3; k++) {
    const xs = 34 + k * 1.05, xe = 34 + k * 1.75, ye = L0 + LEN + 4.6 + (k & 1 ? 0 : 0.6) - Math.abs(k) * 0.25;
    cap(rope, xs, L0 + LEN - 0.5, xe, ye, 0.62, 0.3, (nx, ny, nz, t, s, lx, ly, x, y) => pick(k & 1 ? whiteR : redR, lt(nx, ny, nz) * 0.8 + 0.1 - t * 0.04, x, y, 0.06));
  }
  fin(rope);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const jit = t % 24 < 8 ? [0, 1, 0, -1, 0, 1, 0, -1][t % 24 % 8] : 0;
    const band = t < 30 ? (-10 + 70 * t / 30) * Z : undefined;
    // 鈴緒の曲がり具合を積み上げて、各行の横ずれを求める
    const off = [];
    let ox = 0;
    for (let sy = Math.floor(L0 * Z); sy < size; sy++) {
      const s = (sy / Z - L0);
      off[sy] = Math.round(ox * Z);
      const a = (0.09 + 0.46 * Math.min(1, Math.max(0, s) / 18)) * Math.sin(ph - Math.max(0, s) * 0.09);
      ox += Math.sin(a) / Z;
    }
    blitRows(rope, (sy) => off[sy] || 0, 0);
    blit(fit, 0, 0, 0, 0, 0, band, 2.6 * Z);
    blit(bell, 0, 0, 0, jit * Z, 0, band, 2.6 * Z);
    if (t >= 12 && t < 18) spark(28.6 * Z + jit * Z, 12.2 * Z, [2, 4, 6, 6, 4, 2][t - 12] + 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return suzugane_bell_hi;
},
function(){
const komainu_statue_hi = (() => {
  // sonnet-trial-hi
  // 狛犬　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.13, x, y, 0.06);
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
    ctx.putImageData(frameData, 0, 0);
  }

// 狛犬
  const stone = ramp(["#161a2a", "#2c3248", "#4a5270", "#6b7391", "#929ab4", "#bcc3d8", "#e0e5f2", "#fafbff"], 26);
  const mossC = hex("#6f8a5e"), mossD = hex("#3f5a3c");
  const mouthR = ramp(["#14050c", "#3a1220", "#6a1e30", "#b8384a"], 10);
  const eyeW = ramp(["#8f98b4", "#dfe4f2", "#ffffff"], 8);
  const tooth = ramp(["#9aa3bd", "#e0e5f2", "#ffffff"], 8);

  function stoneColor(v, x, y, ly) {
    let c = pick(stone, v, x, y, 0.06);
    if (ly > 49) {
      const m = vn(x * 0.11 + 4, y * 0.11) + (h2(x, y) - 0.5) * 0.12;
      if (m > 0.7) c = mix(c, v > 0.55 ? mossC : mossD, 0.55 + (m - 0.7) * 1.2);
    }
    return c;
  }
  // 石の楕円（回転可）。spiral: 巻き毛の溝、hatch: 彫り筋
  function st(L, cx, cy, rx, ry, ang, o) {
    o = o || {};
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    area(L, cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, u = dx * ca + dy * sa, w = -dx * sa + dy * ca;
      const nx = u / rx, ny = w / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const nz = Math.sqrt(1 - d), snx = nx * ca - ny * sa, sny = nx * sa + ny * ca;
      let v = lt(snx, sny, nz) * 0.9 + 0.04 + (fbm(x * 0.09, y * 0.09) - 0.5) * 0.13 + (h2(x, y) - 0.5) * 0.035;
      if (d > 0.78) v -= 0.2 * (d - 0.78) / 0.22;
      if (h2(x + 3, y + 5) > 0.988) v -= 0.2;
      if (o.spiral) {
        const rr = Math.sqrt(d), an = Math.atan2(ny, nx), ph = rr * 2.1 - an / (Math.PI * 2) + (o.phase || 0), fr = ph - Math.floor(ph);
        if (rr > 0.12) {
          if (fr < 0.16) v -= 0.3 * (1 - fr / 0.16) - 0.04;
          else if (fr < 0.3) v += 0.1;
        } else v -= 0.2;
      }
      if (o.hatch) {
        const hs = w * o.hatch + 1.5 * fbm(u * 0.35, w * 0.2), fr = hs - Math.floor(hs);
        if (fr < 0.12) v -= 0.12;
      }
      GK = 2;
      return stoneColor(v, x, y, ly);
    });
  }
  function stCap(L, x0, y0, x1, y1, r0, r1, dk) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.9 + 0.04 + (fbm(x * 0.09, y * 0.09) - 0.5) * 0.13 - (dk || 0);
      if (Math.abs(s) > 0.82) v -= 0.12;
      GK = 2;
      return stoneColor(v, x, y, ly);
    });
  }

  const dog = mk();
  // 台座
  rect(dog, 8, 52, 60, 55.4, (lx, ly, x, y) => {
    let v = ly < 52.8 ? 0.92 : 0.62 + (fbm(x * 0.1, y * 0.4) - 0.5) * 0.14;
    GK = 2;
    return stoneColor(v, x, y, ly);
  });
  rect(dog, 10, 55.4, 58, 62, (lx, ly, x, y) => {
    let v = 0.5 + (lx < 22 ? 0.12 : lx > 48 ? -0.1 : 0) + (fbm(x * 0.06, y * 0.12) - 0.5) * 0.18;
    const seam = ((lx - 10) % 12) / 12;
    if (seam < 0.025) v -= 0.18;
    if (ly > 60) v -= 0.14;
    if (ly < 56.2) v -= 0.12;
    if (h2(x, y) > 0.97) v -= 0.1;
    GK = 2;
    return stoneColor(v, x, y, ly);
  });
  // しっぽ（巻き毛）
  st(dog, 13, 39, 4.9, 4.9, 0, { spiral: 1, phase: 0.2 });
  st(dog, 10, 31, 4.3, 4.3, 0, { spiral: 1, phase: 0.5 });
  st(dog, 13, 24.5, 3.7, 3.7, 0, { spiral: 1, phase: 0.1 });
  st(dog, 17.5, 20, 3.1, 3.1, 0, { spiral: 1, phase: 0.7 });
  // 後ろ脚・足
  st(dog, 21, 45, 11, 8.6, 0, { spiral: 1, phase: 0.3 });
  st(dog, 21, 51.4, 8.2, 2.9, 0, { hatch: 5 });
  // 体
  st(dog, 29, 38, 16, 11.6, -0.75, { hatch: 3.2 });
  // 前脚と足
  st(dog, 40.5, 36, 9.5, 11, 0, { hatch: 3.4 });
  stCap(dog, 43, 38, 44, 51, 5.3, 4.9);
  st(dog, 46, 52, 7.6, 3.1, 0, {});
  for (const px of [43.6, 47.6]) cap(dog, px, 51.2, px, 54.4, 0.4, 0.4, () => stone[3]);
  // たてがみ（渦を巻いた房）
  const manes = [[40, 11, 4.7], [35, 14, 4.7], [31, 20, 4.9], [29.5, 27, 4.9], [27, 33.5, 4.7], [22, 37, 4.5], [17, 39, 4.3], [43, 32, 4.5], [49, 33, 3.7]];
  manes.forEach((m, i) => st(dog, m[0], m[1], m[2], m[2], 0, { spiral: 1, phase: i * 0.37 }));
  // 頭
  st(dog, 45, 21, 11, 9.6, 0, { hatch: 2.6 });
  // 口の中
  ell(dog, 55, 28, 6.5, 3.7, (nx, ny, nz, lx, ly, x, y) => pick(mouthR, ny < 0 ? 0.12 : 0.1 + 0.3 * ny + (nx > 0.3 ? 0.1 : 0), x, y, 0.06));
  // 上あご・鼻・下あご
  st(dog, 55, 22.5, 7.3, 4.7, 0, { hatch: 2.6 });
  st(dog, 60.5, 21, 2.7, 2.3, 0, {});
  ell(dog, 61.3, 21.2, 0.7, 0.5, () => stone[0]);
  st(dog, 53.5, 32, 5.7, 2.5, 0, {});
  // 牙・舌・歯
  for (const fx of [52.6, 58.6]) cap(dog, fx, 24.6, fx + 0.2, 27.6, 1.05, 0.3, (nx, ny, nz, t, s, lx, ly, x, y) => pick(tooth, lt(nx, ny, nz), x, y, 0.05));
  cap(dog, 52.2, 31.2, 52.4, 29.7, 0.9, 0.3, (nx, ny, nz, t, s, lx, ly, x, y) => pick(tooth, lt(nx, ny, nz), x, y, 0.05));
  cap(dog, 57.4, 31.2, 57.6, 29.7, 0.9, 0.3, (nx, ny, nz, t, s, lx, ly, x, y) => pick(tooth, lt(nx, ny, nz), x, y, 0.05));
  cap(dog, 54.2, 29.4, 56.8, 29.4, 0.6, 0.6, (nx, ny, nz, t, s, lx, ly, x, y) => pick(mouthR, 0.55 + 0.4 * lt(nx, ny, nz), x, y, 0.05));
  // 目・まゆ・耳
  ell(dog, 49.6, 17.6, 3.1, 2.8, (nx, ny, nz, lx, ly, x, y) => pick(eyeW, lt(nx, ny, nz) * 1.05 - (ny < -0.4 ? 0.3 : 0), x, y, 0.05));
  ell(dog, 50.5, 17.9, 1.6, 1.6, (nx, ny, nz, lx, ly, x, y) => stone[0]);
  ell(dog, 50.0, 17.2, 0.5, 0.5, () => eyeW[2]);
  cap(dog, 44.5, 13.6, 53.2, 15.6, 1.15, 1.9, (nx, ny, nz, t, s, lx, ly, x, y) => { GK = 2; return pick(stone, lt(nx, ny, nz) * 0.55 + 0.06 + (s < -0.3 ? 0.18 : 0), x, y, 0.06); });
  st(dog, 39.5, 13, 3.1, 3.7, 0, {});
  ell(dog, 39.6, 13.6, 1.4, 2.1, (nx, ny, nz, lx, ly, x, y) => pick(stone, 0.34 + 0.18 * nz + (ny > 0 ? 0.08 : 0), x, y, 0.06));
  cap(dog, 46, 26, 49.4, 28, 0.8, 0.45, (nx, ny, nz, t, s, lx, ly, x, y) => pick(stone, 0.12 + 0.2 * lt(nx, ny, nz), x, y, 0.06));
  fin(dog);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(dog, 0, 0, 0, 0, 0, (-6 + 112 * t / N) * Z, 4.2 * Z);
    const y0 = 46 - 30 * t / N, x0 = 12 + 3 * Math.sin(ph * 2);
    spark(x0 * Z, y0 * Z, t < 6 || t > 41 ? 3 : 5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return komainu_statue_hi;
},
function(){
const jizo_statue_hi = (() => {
  // sonnet-trial-hi
  // お地蔵さま　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.13, x, y, 0.06);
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
    ctx.putImageData(frameData, 0, 0);
  }

// お地蔵さま
  const stone = ramp(["#161a2a", "#2c3248", "#4a5270", "#6b7391", "#929ab4", "#bcc3d8", "#e0e5f2", "#fafbff"], 26);
  const redR = ramp(["#3a0612", "#7a0e22", "#b3142a", "#dc2c3c", "#ff5a62", "#ffb0a8"], 16);
  const mossC = hex("#6f8a5e"), mossD = hex("#3f5a3c");
  const blush = hex("#ff9a98");

  function stoneColor(v, x, y, ly) {
    let c = pick(stone, v, x, y, 0.06);
    if (ly > 55) {
      const m = vn(x * 0.11 + 4, y * 0.11) + (h2(x, y) - 0.5) * 0.12;
      if (m > 0.68) c = mix(c, v > 0.55 ? mossC : mossD, 0.55 + (m - 0.68) * 1.2);
    }
    return c;
  }
  function tex(v, x, y) { return v + (fbm(x * 0.09, y * 0.09) - 0.5) * 0.12 + (h2(x, y) - 0.5) * 0.035 - (h2(x + 3, y + 5) > 0.988 ? 0.2 : 0); }
  function stEll(L, cx, cy, rx, ry, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y, d) => {
      let v = tex(lt(nx, ny, nz) * 0.9 + 0.04 + (k || 0), x, y);
      if (d > 0.8) v -= 0.16 * (d - 0.8) / 0.2;
      GK = 2;
      return stoneColor(v, x, y, ly);
    });
  }
  function stCap(L, x0, y0, x1, y1, r0, r1, k) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = tex(lt(nx, ny, nz) * 0.9 + 0.04 + (k || 0), x, y);
      if (Math.abs(s) > 0.84) v -= 0.1;
      GK = 2;
      return stoneColor(v, x, y, ly);
    });
  }
  function line(L, x0, y0, x1, y1, r, v) { cap(L, x0, y0, x1, y1, r, r, () => { GK = 2; return stone[v]; }); }

  // 台座と衣・袖（赤い前掛けより奥）
  const back = mk();
  rect(back, 13, 57, 55, 62, (lx, ly, x, y) => {
    let v = 0.5 + (lx < 28 ? 0.1 : lx > 44 ? -0.1 : 0) + (fbm(x * 0.06, y * 0.12) - 0.5) * 0.16;
    if (ly < 57.9) v += 0.3;
    if (ly > 61) v -= 0.14;
    if (((lx - 13) % 14) < 0.35) v -= 0.18;
    GK = 2;
    return stoneColor(tex(v, x, y), x, y, ly);
  });
  rect(back, 17, 54, 51, 57, (lx, ly, x, y) => {
    let v = 0.62 + (lx < 30 ? 0.08 : -0.06) - (ly > 56 ? 0.14 : 0);
    if (ly < 54.8) v += 0.25;
    GK = 2;
    return stoneColor(tex(v, x, y), x, y, ly);
  });
  poly(back, [[25, 27], [43, 27], [47, 38], [51, 54], [17, 54], [21, 38]], (lx, ly, x, y) => {
    const half = 9 + (ly - 27) * 0.65, nxr = (lx - 34) / half;
    let v = lt(nxr * 0.9, -0.1, Math.sqrt(1 - nxr * nxr * 0.7)) * 0.86 + 0.06;
    if (ly > 36) v += 0.07 * Math.sin((lx - 34) * 0.95 + Math.sin(ly * 0.25) * 0.7);
    if (ly > 44) for (const fx of [27, 34, 41]) if (Math.abs(lx - fx - (ly - 44) * (fx - 34) * 0.012) < 0.28) v -= 0.22;
    if (ly > 51.5) v -= 0.12 * (ly - 51.5) / 2.5;
    GK = 2;
    return stoneColor(tex(v, x, y), x, y, ly);
  });
  stEll(back, 34, 29, 12, 5.2, 0);
  stCap(back, 25, 33, 32, 41, 5.3, 4.3, 0.04);
  stCap(back, 43, 33, 36, 41, 5.3, 4.3, -0.1);
  stCap(back, 24, 38, 25, 48, 5.7, 6.3, 0.05);
  stCap(back, 44, 38, 43, 48, 5.7, 6.3, -0.12);
  fin(back);

  // 赤いよだれかけ（まっすぐ作って、下ほど左へなびかせる）
  const bib = mk();
  poly(bib, [[29, 28], [39, 28], [40.6, 36], [42.2, 45], [26, 45], [27.4, 36]], (lx, ly, x, y) => {
    const half = 5 + (ly - 28) * 0.36, nxr = (lx - 34) / half;
    let v = lt(nxr * 0.7, -0.05, Math.sqrt(1 - nxr * nxr * 0.5)) * 0.82 + 0.02;
    v += 0.09 * Math.sin((lx - 34) * 1.5 + ly * 0.08) * cl((ly - 30) / 6, 0, 1);
    v += (fbm(x * 0.2, y * 0.3) - 0.5) * 0.06 + ((x + y) & 1 ? 0.015 : -0.015);
    if (ly > 43.6) v -= 0.1;
    if (Math.abs(lx - 34) > half - 0.5) v -= 0.12;
    return pick(redR, v, x, y, 0.06);
  });
  fin(bib);
  const dyn = mk();
  function dynClear() { dyn.d.fill(0); dyn.gl.fill(0); }
  function bow(cx, cy) {
    ell(dyn, cx, cy, 3.0, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(redR, lt(nx, ny, nz) * 0.9 + 0.02 + 0.05 * Math.sin((lx + ly) * Z * 0.8), x, y, 0.06));
    ell(dyn, cx - 0.3, cy - 0.3, 1.0, 0.8, (nx, ny, nz, lx, ly, x, y) => pick(redR, 0.12 + 0.2 * nz, x, y, 0.06));
  }

  // 顔まわり・手（赤い布より手前）
  const front = mk();
  line(front, 27, 35, 26, 51, 0.3, 2); line(front, 41, 35, 42, 51, 0.3, 1);
  line(front, 22, 41, 22, 52, 0.3, 2); line(front, 46, 41, 46, 52, 0.3, 1);
  // 合掌（指先を上に向けた二つの手）
  for (const sx of [-1, 1]) {
    ell(front, 34 + sx * 2.2, 40.4, 2.9, 5.2, (nx, ny, nz, lx, ly, x, y) => { GK = 2; return pick(stone, 0.1 + 0.1 * nz, x, y, 0.05); });
    ell(front, 34 + sx * 2.3, 40.4, 2.2, 4.5, (nx, ny, nz, lx, ly, x, y) => {
      let v = tex(lt(nx * 0.9, ny * 0.8, nz) * 0.95 + 0.14, x, y);
      if (ny < -0.6) v += 0.1;
      GK = 2;
      return pick(stone, v, x, y, 0.06);
    });
    for (let k = 0; k < 3; k++) line(front, 34 + sx * 1.1, 38.6 + k * 1.5, 34 + sx * 3.2, 38.9 + k * 1.5, 0.2, 3);
  }
  cap(front, 34, 36.6, 34, 44.6, 0.32, 0.32, () => { GK = 2; return stone[1]; });
  // 耳と頭
  stEll(front, 22.2, 19.8, 2.5, 4.4, 0);
  stEll(front, 45.8, 19.8, 2.5, 4.4, 0);
  ell(front, 22.4, 20.4, 0.9, 2.2, () => { GK = 2; return stone[3]; });
  ell(front, 45.6, 20.4, 0.9, 2.2, () => { GK = 2; return stone[2]; });
  stEll(front, 34, 16.5, 11.6, 11.6, 0);
  // なめらかな顔の面
  ell(front, 34, 20, 9.2, 7.4, (nx, ny, nz, lx, ly, x, y) => {
    const v = 0.74 + 0.22 * (lt(nx * 0.7, ny * 0.7, nz) - 0.6) + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.04;
    GK = 2;
    return pick(stone, v, x, y, 0.05);
  });
  // 目（穏やかに閉じた弧）
  const eyeC = (ar) => ar.slice(1).forEach((p, i) => cap(front, ar[i][0], ar[i][1], p[0], p[1], 0.62, 0.62, () => stone[1]));
  eyeC([[27.4, 19.5], [28.8, 20.7], [30.6, 21.1], [32.1, 20.5], [32.9, 19.7]]);
  eyeC([[35.1, 19.7], [35.9, 20.5], [37.4, 21.1], [39.2, 20.7], [40.6, 19.5]]);
  // 口・鼻・ほほ・額の点
  cap(front, 32.8, 25.1, 35.2, 25.1, 0.5, 0.5, (nx, ny, nz, t, s, lx, ly, x, y) => pick(redR, 0.35 + 0.35 * lt(nx, ny, nz), x, y, 0.05));
  cap(front, 31.4, 24.1, 32.2, 25.1, 0.4, 0.4, () => redR[3]);
  cap(front, 36.6, 24.1, 35.8, 25.1, 0.4, 0.4, () => redR[3]);
  ell(front, 34, 22.7, 1.2, 0.9, (nx, ny, nz, lx, ly, x, y) => pick(stone, 0.5 + 0.1 * ny, x, y, 0.05));
  for (const cx of [28, 40]) ell(front, cx, 23.2, 2.2, 1.4, (nx, ny, nz, lx, ly, x, y, d) => ((x + y) & 1) || d < 0.45 ? mix(pick(stone, 0.78, x, y, 0.05), blush, 0.55 * (1 - d)) : 0);
  ell(front, 34, 11.4, 0.8, 0.8, (nx, ny, nz) => { GK = 2; return nx + ny < 0 ? stone[7] : stone[5]; });
  fin(front);

  function render(t) {
    const ph = t * Math.PI * 2 / N, w = 4 * (0.5 - 0.5 * Math.cos(ph));
    const band = (-4 + 106 * t / N) * Z, bw = 3.6 * Z;
    blit(back, 0, 0, 0, 0, 0, band, bw);
    blitRows(bib, (sy) => -Math.round(w * Z * Math.max(0, sy / Z - 28) / 17), 0);
    dynClear();
    // 首のひもと両端、すそのリボン
    cord(dyn, 26.5, 29.6, 41.5, 29.6, 1.15, 1.15, redR);
    cord(dyn, 26.5, 29.6, 22.5 - w * 1.2, 32.4 + w * 0.3, 1.15, 0.8, redR);
    cord(dyn, 22.5 - w * 1.2, 32.4 + w * 0.3, 19.4 - w * 1.8, 31.6 + w * 0.7, 0.8, 0.5, redR);
    cord(dyn, 41.5, 29.6, 44.2, 33, 1.0, 0.8, redR);
    [[29, 0.7], [34, 1], [39.5, 0.4]].forEach((h, i) => bow(h[0] - w * h[1], 45.8 - w * 0.25 * (1 - i / 2)));
    fin(dyn);
    blit(dyn, 0, 0, 0, 0, 0);
    blit(front, 0, 0, 0, 0, 0, band, bw);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return jizo_statue_hi;
},
function(){
const inari_fox_statue_hi = (() => {
  // sonnet-trial-hi
  // お稲荷の狐像　12fps・48コマ
  const size = 164, Z = size / 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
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
      return pick(rc, lt(nx, ny, nz) * 0.86 + tw * 0.2 - 0.13, x, y, 0.06);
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
    ctx.putImageData(frameData, 0, 0);
  }

// お稲荷の狐像
  const stone = ramp(["#2c3450", "#505a7a", "#7580a0", "#a0aac4", "#c8d0e4", "#e6ebf6", "#f8faff", "#ffffff"], 26);
  const redR = ramp(["#3a0612", "#7a0e22", "#b3142a", "#dc2c3c", "#ff5a62", "#ffb0a8"], 16);
  const gold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 16);
  const darkS = ramp(["#1c2138", "#343c5a", "#58628a"], 8);
  const mossC = hex("#7f9a70"), mossD = hex("#4f6a4a");

  function stoneColor(v, x, y, ly) {
    let c = pick(stone, v, x, y, 0.06);
    if (ly > 57.4) {
      const m = vn(x * 0.11 + 4, y * 0.11) + (h2(x, y) - 0.5) * 0.12;
      if (m > 0.66) c = mix(c, v > 0.55 ? mossC : mossD, 0.5 + (m - 0.66) * 1.2);
    }
    return c;
  }
  function tex(v, x, y) { return v + (fbm(x * 0.09, y * 0.09) - 0.5) * 0.12 + (h2(x, y) - 0.5) * 0.035 - (h2(x + 3, y + 5) > 0.988 ? 0.2 : 0); }
  function st(L, cx, cy, rx, ry, ang, o) {
    o = o || {};
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    area(L, cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, u = dx * ca + dy * sa, w = -dx * sa + dy * ca;
      const nx = u / rx, ny = w / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const nz = Math.sqrt(1 - d), snx = nx * ca - ny * sa, sny = nx * sa + ny * ca;
      let v = tex(lt(snx, sny, nz) * 0.9 + 0.06 + (o.k || 0), x, y);
      if (d > 0.78) v -= 0.18 * (d - 0.78) / 0.22;
      if (o.hatch) {
        const hs = w * o.hatch + 1.6 * fbm(u * 0.3, w * 0.2), fr = hs - Math.floor(hs);
        if (fr < 0.12) v -= 0.1;
      }
      GK = 2;
      return stoneColor(v, x, y, ly);
    });
  }
  function stCap(L, x0, y0, x1, y1, r0, r1, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = tex(lt(nx, ny, nz) * 0.9 + 0.06 + (o.k || 0), x, y);
      if (Math.abs(s) > 0.84) v -= 0.12;
      if (o.groove) {
        const f = s * o.groove + 0.3 * fbm(x * 0.12, y * 0.12) + t * 0.6, fr = f - Math.floor(f);
        if (fr < 0.13) v -= 0.24;
      }
      GK = 2;
      return stoneColor(v, x, y, ly);
    });
  }
  function stPoly(L, pts, fn) {
    poly(L, pts, (lx, ly, x, y) => { GK = 2; return stoneColor(tex(fn(lx, ly), x, y), x, y, ly); });
  }

  const back = mk();
  // 台座
  rect(back, 12, 56, 56, 61.2, (lx, ly, x, y) => {
    let v = 0.55 + (lx < 30 ? 0.1 : lx > 46 ? -0.08 : 0) + (fbm(x * 0.06, y * 0.12) - 0.5) * 0.16;
    if (ly < 57) v += 0.3;
    if (ly > 60) v -= 0.14;
    if (((lx - 12) % 11) < 0.3) v -= 0.18;
    GK = 2;
    return stoneColor(tex(v, x, y), x, y, ly);
  });
  // ふさふさの尾
  stCap(back, 17, 52, 10, 38, 6.3, 5.1, { groove: 2.2, k: 0.02 });
  stCap(back, 10, 38, 11, 22, 5.1, 0.9, { groove: 2.2, k: 0.04 });
  stPoly(back, [[8, 33], [12, 33], [16, 40]], (lx, ly) => 0.5 + 0.1 * Math.sin(lx * 3));
  // 後ろ脚と体
  st(back, 23, 48, 9.6, 8.1, 0, { hatch: 3 });
  st(back, 29, 38, 17, 8.6, -0.95, { hatch: 3.6 });
  // 前脚と足
  stCap(back, 37, 38, 38, 53, 3.7, 3.3, { k: 0 });
  stCap(back, 42, 38, 42.5, 53, 3.9, 3.5, { k: 0.08 });
  st(back, 43, 54, 6.3, 2.7, 0, {});
  st(back, 38, 54, 4.7, 2.3, 0, {});
  for (const px of [40.6, 44.2]) cap(back, px, 52.6, px, 55.2, 0.3, 0.3, () => { GK = 2; return stone[2]; });
  // 耳
  stPoly(back, [[33, 14], [32, 2], [41, 11]], (lx, ly) => 0.8 - 0.28 * (ly - 2) / 12 + 0.06 * (lx - 33) / 8);
  stPoly(back, [[34.5, 12], [34, 5.5], [38.5, 10.5]], (lx, ly) => 0.42 + 0.14 * (ly - 5.5) / 6);
  stPoly(back, [[39, 12], [41, 1], [48, 12]], (lx, ly) => 0.92 - 0.28 * (ly - 1) / 11);
  stPoly(back, [[41, 10.5], [41.5, 5], [45, 10.5]], (lx, ly) => 0.45 + 0.14 * (ly - 5) / 5.5);
  // 頭と口先
  st(back, 42, 19, 8.6, 7.6, 0, { hatch: 3 });
  stPoly(back, [[46, 14.5], [59, 21.5], [58, 24.5], [47, 26]], (lx, ly) => {
    const top = 14.5 + (lx - 46) * 0.54;
    return 0.95 - 0.062 * (ly - top) - (lx > 56 ? 0.06 : 0);
  });
  stPoly(back, [[47, 24], [57, 25], [53, 28.5], [46, 28]], (lx, ly) => 0.5 + 0.06 * (lx - 46) / 10 - 0.05 * (ly - 24));
  cap(back, 47.2, 24.4, 57.2, 24.9, 0.35, 0.25, () => darkS[1]);
  ell(back, 59.6, 21.1, 1.9, 1.6, (nx, ny, nz, lx, ly, x, y) => pick(darkS, 0.35 + 0.5 * lt(nx, ny, nz), x, y, 0.05));
  for (let k = 0; k < 3; k++) cap(back, 49.5, 21.6 + k * 0.7, 55.5, 22.6 + k * 0.7 - 0.2, 0.17, 0.12, () => { GK = 2; return stone[2]; });
  // 目（彫りの深いつり目）
  cap(back, 43.2, 18.5, 47.6, 16.8, 1.0, 0.55, (nx, ny, nz, t, s, lx, ly, x, y) => pick(darkS, 0.1 + 0.2 * (ny > 0 ? 1 : 0.2), x, y, 0.05));
  cap(back, 43.6, 17.0, 47.4, 15.6, 0.35, 0.25, () => { GK = 2; return stone[5]; });
  // 口にくわえた宝珠
  ell(back, 55, 28.2, 3.7, 3.7, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 0.9;
    const a = (nx + 0.38) / 0.28, b = (ny + 0.4) / 0.26, h = a * a + b * b;
    if (h < 1) v += 0.45 * (1 - h);
    GK = 1;
    return pick(gold, v, x, y, 0.05);
  });
  fin(back);

  // 赤い前掛け（まっすぐ作って、すそほど右へなびかせる）
  const bib = mk();
  poly(bib, [[34, 25], [47, 26], [48.4, 33], [49.6, 41.2], [36.2, 41.8], [35, 33]], (lx, ly, x, y) => {
    const half = 6.4 + (ly - 25) * 0.1, nxr = (lx - 41.4) / half;
    let v = lt(nxr * 0.7, -0.05, Math.sqrt(1 - nxr * nxr * 0.5)) * 0.82 + 0.02;
    v += 0.1 * Math.sin((lx - 41) * 1.7 + ly * 0.1) * cl((ly - 28) / 5, 0, 1);
    v += (fbm(x * 0.2, y * 0.3) - 0.5) * 0.06 + ((x + y) & 1 ? 0.015 : -0.015);
    if (ly > 40.2) v -= 0.1;
    if (Math.abs(nxr) > 0.93) v -= 0.12;
    return pick(redR, v, x, y, 0.06);
  });
  fin(bib);
  const dyn = mk();
  function dynClear() { dyn.d.fill(0); dyn.gl.fill(0); }
  function bow(cx, cy) {
    ell(dyn, cx, cy, 3.0, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(redR, lt(nx, ny, nz) * 0.9 + 0.02 + 0.05 * Math.sin((lx + ly) * Z * 0.8), x, y, 0.06));
    ell(dyn, cx - 0.3, cy - 0.3, 1.0, 0.8, (nx, ny, nz, lx, ly, x, y) => pick(redR, 0.12 + 0.2 * nz, x, y, 0.06));
  }

  function render(t) {
    const ph = t * Math.PI * 2 / N, w = 2.2 * Math.sin(ph) + 2.2;
    const band = (-4 + 106 * t / N) * Z, bw = 3.4 * Z;
    blit(back, 0, 0, 0, 0, 4, band, bw);
    blitRows(bib, (sy) => Math.round(w * 0.6 * Z * Math.max(0, sy / Z - 26) / 15), 0);
    dynClear();
    cord(dyn, 33.5, 26.2, 46.6, 27.2, 1.5, 1.3, redR);
    cord(dyn, 33.5, 27, 28 - w * 1.4, 30.2 + w * 0.5, 1.2, 0.85, redR);
    cord(dyn, 28 - w * 1.4, 30.2 + w * 0.5, 24.6 - w * 2, 28.8 + w * 0.6, 0.85, 0.5, redR);
    [[38.8, 0.2], [43.2, 0.5], [47.6, 0.9]].forEach((h) => bow(h[0] + w * h[1] * 0.9, 42.3 - w * 0.1));
    fin(dyn);
    blit(dyn, 0, 0, 0, 0, 4);
    if (t >= 20 && t < 28) spark(53.6 * Z, 26.6 * Z + 4, [1, 2, 3, 3, 2, 2, 1, 1][t - 20] * 2 + 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return inari_fox_statue_hi;
}
]);
