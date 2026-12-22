window.pixelBatch("3141-hi",[
function(){
const stencil_ruler_hi = (() => {
  // テンプレート定規　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const gp = ramp(["#0f5a3a", "#2f9a5c", "#58c77a", "#a5ec9a", "#e2ffe0"], 14);
  let PL = null;
  function rimEll(cx, cy, r) {
    ell(cx, cy, r + 1.9, r + 1.9, (nx, ny, nz, lx, ly, x, y, d) => pick(gp, 0.78 + 0.18 * (-nx * 0.5 - ny * 0.6) - 0.08 * nz, x, y, 0.05));
  }
  function drawBase() {
    PL = layer(() => {
      rr(8, 14, 59, 53, 4, (lx, ly, x, y, d) => {
        GK = 1;
        const b = bev(lx, ly, 8, 14, 60, 54, 2.4);
        let v = 0.62 + 0.22 * b - 0.1 * (lx - 8) / 52 + (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.08;
        if (d > -0.55) v = 0.88 + 0.1 * Math.max(0, -b);
        if (d < -0.5 && d > -2.1 && b < -0.1) v -= 0.1;
        return pick(gp, v, x, y, 0.05);
      });
      rimEll(21, 34, 8); rimEll(38, 25, 5); rimEll(38, 43, 3);
      poly([[47, 15], [58, 15], [52.5, 25.5]], (lx, ly, x, y) => pick(gp, 0.8, x, y, 0.05));
      rr(46, 33, 56, 46, 1, (lx, ly, x, y) => pick(gp, 0.8 + 0.12 * (1 - (lx - 46) / 11), x, y, 0.05));
      // 抜き穴（透明）
      ell(21, 34, 8, 8, () => 1); ell(38, 25, 5, 5, () => 1); ell(38, 43, 3, 3, () => 1);
      poly([[49, 19], [56, 19], [52.5, 25]], () => 1);
      rr(48, 35, 54, 44, 0, () => 1);
    });
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N;
    blit(PL, -0.17 + 0.05 * Math.sin(ph), 34, 34, 0, 0);
    const t = f / N * 120 - 20;
    band(t, 5.5, 0.8);
    band(t + 8, 2.2, 0.65);
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return stencil_ruler_hi;
},
function(){
const index_tabs_hi = (() => {
  // インデックスシール　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const TC = [
    ramp(["#4a0c18", "#b3223a", "#e84048", "#ff8070", "#ffd0c0"], 12),
    ramp(["#8a5a0c", "#e0a020", "#ffd95a", "#fff1a0", "#fffbd6"], 12),
    ramp(["#0f4a2e", "#2f9a5c", "#58c77a", "#aef0a2", "#dcfad2"], 12),
    ramp(["#10286a", "#2f6bd0", "#5a9cf0", "#a5d2ff", "#dcedff"], 12)
  ];
  const cellXY = (r, c) => [17 + c * 19, 14 + r * 12];
  function tabShade(R, lx, ly, x, y, x0, y0, w, h, extra) {
    const b = bev(lx, ly, x0, y0, x0 + w, y0 + h, 2.4);
    GK = 2;
    return pick(R, 0.5 + 0.3 * b + 0.14 * (1 - (ly - y0) / h) + (extra || 0) + (h2(x, y) - 0.5) * 0.04, x, y, 0.05);
  }
  function drawBase() {
    // 台紙
    rr(12, 9, 55, 62, 3, (lx, ly, x, y) => {
      const b = bev(lx, ly, 12, 9, 56, 63, 2);
      return pick(paper, 0.8 + 0.12 * b + fibre(lx, ly) * 1.1, x, y, 0.04);
    });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
      if (r === 0 && c === 0) continue;
      const p = cellXY(r, c), x0 = p[0], y0 = p[1];
      // 台紙に落ちる影
      rr(x0, y0 + 1.2, x0 + 15, y0 + 11.2, 2, (lx, ly, x, y) => pick(paper, 0.42, x, y, 0.04));
      rr(x0, y0, x0 + 15, y0 + 9, 2, (lx, ly, x, y) => tabShade(TC[r], lx, ly, x, y, x0, y0, 16, 10, 0));
    }
  }
  function drawAnim(f) {
    const a = Math.max(0, Math.sin(f * Math.PI * 2 / N)), L = a * 5;
    const x0 = 17, y0 = 14, w = 16, h = 10;
    // めくれたあとの台紙
    rect(x0, y0, w, h, (lx, ly, x, y) => pick(paper, ly < y0 + 1 ? 0.5 : 0.68 + fibre(lx, ly), x, y, 0.04));
    rect(x0 + 3, y0 + h, w - 3, 0.8, (lx, ly, x, y) => pick(paper, 0.45, x, y, 0.03));
    // 持ち上がる赤い見出しシール
    poly([[x0, y0 + 1 + (L > 0.5 ? 1 : 0)], [x0 + w - 0.2, y0 - L], [x0 + w - 0.2, y0 + h - L * 0.5], [x0, y0 + h]], (lx, ly, x, y) => {
      const e = (lx - x0) / w;
      return tabShade(TC[0], lx, ly, x, y, x0, y0 - L * e, w, h, 0.06 * e * (L / 5));
    });
    if (L > 2) {
      // 反り返った角の裏
      poly([[x0 + w - 5, y0 - L + 1.1], [x0 + w - 0.2, y0 - L], [x0 + w - 0.2, y0 + 2.2]], (lx, ly, x, y) => pick(paper, 0.9 + fibre(lx, ly), x, y, 0.04));
    }
    if (L > 4.4) spark(52, 12, 4);
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return index_tabs_hi;
},
function(){
const sticker_sheet_hi = (() => {
  // シールシート　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const sb = ramp(["#2a6ec0", "#5a9cf0", "#9ccaff", "#cfe6ff", "#f0f8ff"], 14);
  const sy = ramp(["#8a5a0c", "#e0a020", "#ffd95a", "#fff1a0", "#fffbd6"], 12);
  const sr = ramp(["#5a0f1c", "#b3223a", "#ee4a4a", "#ff8a78", "#ffd0c0"], 12);
  const sp = ramp(["#7a2150", "#c4437a", "#ee6fa0", "#ffb0cc", "#ffe0ea"], 12);
  let SH = null;
  function starPts(cx, cy, R) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * 0.46 : R, a = -Math.PI / 2 + i * Math.PI / 5;
      p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return p;
  }
  function heart(cx, cy, s, fn) {
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      const X = (lx - cx) / s, Y = -(ly - cy) / s + 0.2;
      return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y < 0 ? fn(lx, ly, x, y) : 0;
    });
  }
  function drawBase() {
    SH = layer(() => {
      // 光沢台紙
      rr(10, 8, 57, 59, 4, (lx, ly, x, y) => {
        GK = 1;
        const b = bev(lx, ly, 10, 8, 58, 60, 2.2);
        let v = 0.6 + 0.2 * b - 0.12 * ((lx - 10) / 48 * 0.5 + (ly - 8) / 52 * 0.5) + 0.05;
        if (((lx + ly) % 14) < 1.1) v += 0.1;
        return pick(sb, v, x, y, 0.05);
      });
      // 黄色い星（白いふち付き）
      poly(starPts(26, 26, 14), (lx, ly, x, y) => pick(paper, 0.95 + fibre(lx, ly), x, y, 0.03));
      const sl = [[12, 0, 0, 0.35], [10.4, -0.5, -0.6, 0.55], [8.4, -0.9, -1.1, 0.72], [5.6, -1.2, -1.4, 0.88]];
      for (const s of sl) poly(starPts(26 + s[1], 26.4 + s[2], s[0]), (lx, ly, x, y) => { GK = 2; return pick(sy, s[3] + 0.1 * ((26 - lx) + (26 - ly)) / 14 + (h2(x, y) - 0.5) * 0.06, x, y, 0.06); });
      rect(21, 21, 1.6, 1.6, hex("#ffffff"));
      // 赤いハート
      heart(45, 24, 8.5, (lx, ly, x, y) => pick(paper, 0.95, x, y, 0.03));
      const hl = [[7.3, 0, 0.1, 0.4], [6.2, -0.4, -0.4, 0.58], [4.8, -0.8, -0.9, 0.74], [3, -1.2, -1.4, 0.9]];
      for (const s of hl) heart(45 + s[1], 24 + s[2], s[0], (lx, ly, x, y) => { GK = 2; return pick(sr, s[3] + 0.08 * ((45 - lx) + (24 - ly)) / 8 + (h2(x, y) - 0.5) * 0.05, x, y, 0.06); });
      rect(40, 19, 1.8, 1.8, hex("#ffffff"));
      // 桃色のリボン
      const bx = 35, by = 47;
      poly([[bx - 2, by + 2], [bx - 8.4, by + 12.4], [bx - 2.6, by + 10.4], [bx, by + 4]], (lx, ly, x, y) => pick(paper, 0.95, x, y, 0.03));
      poly([[bx + 2, by + 2], [bx + 8.4, by + 12.4], [bx + 2.6, by + 10.4], [bx, by + 4]], (lx, ly, x, y) => pick(paper, 0.95, x, y, 0.03));
      ell(bx - 8, by, 9.4, 7.4, (nx, ny, nz, lx, ly, x, y) => pick(paper, 0.95, x, y, 0.03));
      ell(bx + 8, by, 9.4, 7.4, (nx, ny, nz, lx, ly, x, y) => pick(paper, 0.95, x, y, 0.03));
      poly([[bx - 1, by + 2], [bx - 6, by + 11], [bx - 3, by + 9], [bx + 1, by + 3]], (lx, ly, x, y) => pick(sp, 0.35 + 0.1 * (ly - by) / 9, x, y, 0.05));
      poly([[bx + 1, by + 2], [bx + 6, by + 11], [bx + 3, by + 9], [bx - 1, by + 3]], (lx, ly, x, y) => pick(sp, 0.55 + 0.1 * (ly - by) / 9, x, y, 0.05));
      for (const sx of [-1, 1]) {
        ell(bx + sx * 8, by, 8, 6, (nx, ny, nz, lx, ly, x, y) => { GK = 2; return pick(sp, 0.3 + 0.55 * lt(nx, ny, nz) + 0.08 * Math.sin(nx * 5 * sx), x, y, 0.06); });
      }
      ell(bx, by, 3.2, 3.8, (nx, ny, nz, lx, ly, x, y) => { GK = 2; return pick(sp, 0.35 + 0.6 * lt(nx, ny, nz), x, y, 0.06); });
      rect(bx - 8.4, by - 2, 2, 1, hex("#ffffff"));
    });
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N, a = 0.06 * Math.sin(ph);
    blit(SH, a, 34, 34, 0, 0);
    // きらきら（順番に）
    const seq = Math.floor(f / N * 4), u = (f / N * 4) % 1, r = Math.round(3 * Math.sin(u * Math.PI));
    const P = [[21, 21], [41, 19], [28, 46]][seq];
    if (P && r >= 1) {
      xf(a, 34, 34, 0, 0);
      const q = tp(P[0], P[1]);
      xf(0, 0, 0, 0, 0);
      spark(q[0] + 0.3, q[1] + 0.3, r + 3, hex("#ffffff"), hex("#ffffff"));
    }
    band(f / N * 120 - 6, 3.6, 0.5);
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return sticker_sheet_hi;
},
function(){
const document_tray_hi = (() => {
  // 書類トレー　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const wire = ramp(["#3a4260", "#7a86a3", "#b8c2d8", "#e8eef8", "#ffffff"], 12);
  function wireV(x, y, lx, ly, k) { return 0.55 + 0.3 * k + (h2(x, y) - 0.5) * 0.05; }
  function tier(x0, Y) {
    // 奥の壁（細かい網）
    poly([[x0 + 3, Y], [x0 + 45, Y], [x0 + 48, Y + 12], [x0, Y + 12]], (lx, ly, x, y) => {
      const m = ((lx * 1.6) % 2) < 0.5 || ((ly * 1.6) % 2) < 0.5;
      GK = 1;
      return pick(wire, ly < Y + 1.6 ? 0.9 : m ? 0.62 : 0.24, x, y, 0.05);
    });
    // 用紙の束
    poly([[x0 + 7, Y + 4], [x0 + 41, Y + 4], [x0 + 44, Y + 12], [x0 + 4, Y + 12]], (lx, ly, x, y) => {
      let v = 0.86 + fibre(lx, ly);
      if (ly < Y + 5.4) v += 0.1;
      if (lx > x0 + 38) v -= 0.06;
      return pick(paper, v, x, y, 0.04);
    });
    rect(x0 + 4, Y + 12, 41, 5, (lx, ly, x, y) => {
      const k = Math.floor((ly - Y - 12) * 2.4);
      let v = 0.78 + (k & 1 ? -0.08 : 0.04) + (h2(k, 5) - 0.5) * 0.06;
      if (ly > Y + 15.6) v -= 0.16;
      return pick(paper, v, x, y, 0.05);
    });
    // 手前の壁（ワイヤー網。すき間から用紙が見える）
    rect(x0, Y + 14, 49, 9.6, (lx, ly, x, y) => {
      const e = ly - (Y + 14);
      GK = 1;
      if (e < 1.5) return pick(wire, 0.95 - 0.2 * (e / 1.5), x, y, 0.04);
      if (e > 8.1) return pick(wire, 0.3 + 0.2 * (9.6 - e) / 1.5, x, y, 0.04);
      const vx = ((lx - x0) % 4) < 0.62, hz = ((e - 1.5) % 3.3) < 0.6;
      if (vx || hz || lx < x0 + 0.7 || lx > x0 + 48.3) return pick(wire, wireV(x, y, lx, ly, vx ? 0.5 - (lx - x0) / 49 * 0.5 : 0.1), x, y, 0.05);
      return 0;
    });
    // 縁の針金
    seg(x0 + 3, Y, x0, Y + 14, 0.8, 0.8, (nx, ny, nz, t, s, lx, ly, x, y) => pick(wire, 0.55 + 0.4 * lt(nx, ny, nz), x, y, 0.05));
    seg(x0 + 45, Y, x0 + 48, Y + 14, 0.8, 0.8, (nx, ny, nz, t, s, lx, ly, x, y) => pick(wire, 0.4 + 0.3 * lt(nx, ny, nz), x, y, 0.05));
    rect(x0 + 3, Y, 43, 1, (lx, ly, x, y) => { GK = 1; return pick(wire, 0.95, x, y, 0.03); });
  }
  function drawBase() {
    // 脚と支柱
    rect(10, 46, 2, 14, (lx, ly, x, y) => pick(wire, 0.8 - (lx - 10) * 0.2, x, y, 0.04));
    rect(56, 46, 2, 14, (lx, ly, x, y) => pick(wire, 0.45 - (lx - 56) * 0.1, x, y, 0.04));
    rect(10, 58, 49, 3, (lx, ly, x, y) => pick(wire, 0.85 - 0.5 * (ly - 58) / 3, x, y, 0.04));
    tier(9, 38);
  }
  function drawAnim(f) {
    const a = (1 - Math.cos(f * Math.PI * 2 / N)) / 2;
    const dx = -2 * a, dy = 4 * a;
    xf(0, 0, 0, dx, dy);
    tier(9, 10);
    xf(0, 0, 0, 0, 0);
    band(f / N * 130 - 5, 3, 0.5);
    if (a > 0.8) spark(14 + dx, 12 + dy, 4);
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return document_tray_hi;
},
function(){
const metal_bookend_hi = (() => {
  // ブックエンド　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const tl = ramp(["#06201f", "#0f4a47", "#1d6e6a", "#2f9e96", "#6fd2c6", "#c2f5ec", "#ffffff"], 18);
  const bg = (lx, ly, x, y, v) => pick(tl, v + (vn(lx * 0.5, ly * 4) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.03, x, y, 0.06);
  function drawBase() {
    // 底板の上面
    poly([[9, 52], [44, 52], [50, 61], [6, 61]], (lx, ly, x, y) => { GK = 1; return bg(lx, ly, x, y, ly < 53.4 ? 0.78 : lx < 12 ? 0.7 : 0.52 + 0.1 * (61 - ly) / 9); });
    rect(6, 61, 45, 3, (lx, ly, x, y) => bg(lx, ly, x, y, ly < 61.6 ? 0.76 : ly > 62.5 ? 0.16 : 0.32 + 0.08 * (62.5 - ly)));
    // 縦板の側面
    poly([[44, 11], [50, 7], [50, 47], [44, 52]], (lx, ly, x, y) => bg(lx, ly, x, y, lx < 45.2 ? 0.45 : 0.26 + 0.06 * (lx - 44)));
    // 縦板の上面
    poly([[10, 11], [44, 11], [50, 7], [16, 7]], (lx, ly, x, y) => { GK = 1; return bg(lx, ly, x, y, ly < 8.5 ? 0.95 : 0.74); });
    // 縦板の前面
    rect(10, 11, 35, 42, (lx, ly, x, y) => {
      GK = 1;
      let v = 0.72 - 0.38 * (lx - 10) / 35 - 0.06 * (ly - 11) / 42;
      if (ly < 13) v = 0.88;
      else if (ly < 14.1) v = 0.98;
      if (ly > 51.6) v = 0.18;
      if (lx < 11.2) v += 0.1;
      return bg(lx, ly, x, y, v);
    });
    // 三本の細長い抜き
    for (const sx of [18, 26, 34]) {
      rr(sx, 17, sx + 2, 41, 1, () => 1);
    }
  }
  function drawAnim(f) {
    const t = f / N * 100 - 8;
    band(t, 5, 0.75);
    band(t + 7, 2.2, 0.8);
    if (f > 14 && f < 24) spark(10.5, 11.5, 5, hex("#cffff6"));
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return metal_bookend_hi;
},
function(){
const accordion_file_hi = (() => {
  // 蛇腹ファイル　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const AT = [
    ramp(["#4a0c18", "#b3223a", "#e84048", "#ff8070", "#ffd0c0"], 12),
    ramp(["#6a2a08", "#c25a14", "#ee8a2a", "#ffb35a", "#ffe0b8"], 12),
    ramp(["#8a5a0c", "#e0a020", "#ffd95a", "#fff1a0", "#fffbd6"], 12),
    ramp(["#0f4a2e", "#2f9a5c", "#58c77a", "#aef0a2", "#dcfad2"], 12),
    ramp(["#10286a", "#2f6bd0", "#5a9cf0", "#a5d2ff", "#dcedff"], 12)
  ];
  const bg2 = ramp(["#6a5838", "#9c8660", "#cdb88c", "#e6d5ad", "#f4e8c8", "#fffaf0"], 14);
  const cord = ramp(["#4a0c18", "#a01a30", "#de3a45", "#ff7a6c"], 8);
  let CS = null;
  function drawBase() {
    CS = layer(() => {
      rr(8, 24, 59, 51, 3, (lx, ly, x, y, d) => {
        const b = bev(lx, ly, 8, 24, 60, 52, 2.2);
        let v = 0.6 + 0.2 * b + (vn(lx * 2.5, ly * 2.5) - 0.5) * 0.08 + (h2(x, y) - 0.5) * 0.05;
        if (d > -0.5) v = 0.28;
        return pick(bg2, v, x, y, 0.06);
      });
      // ラベル窓
      rr(24, 31, 43, 41, 1, (lx, ly, x, y) => pick(bg2, 0.22 + 0.1 * (ly - 31) / 10, x, y, 0.04));
      rr(25, 32, 42, 40, 1, (lx, ly, x, y) => pick(paper, 0.9 + fibre(lx, ly) - (ly > 38.6 ? 0.1 : 0), x, y, 0.04));
      // 留めひも
      rect(32, 24, 3, 28, (lx, ly, x, y) => pick(cord, 0.2 + 0.7 * (1 - (lx - 32) / 3) * 0.9 + 0.1, x, y, 0.05));
    });
  }
  function drawAnim(f) {
    const a = (1 - Math.cos(f * Math.PI * 2 / N)) / 2, e = 4 * a;
    // 色分け見出し（階段状）。ケースの上に出ている部分だけ描く
    for (let i = 0; i < 5; i++) {
      const x = 9 + i * 10, y = 8 + i * 3;
      rr(x, y, x + 11, 24 + e + 3, 2, (lx, ly, x2, y2) => {
        if (ly > 24.5 + e) return 0;
        const b = bev(lx, ly, x, y, x + 12, y + 26 + e, 2.2);
        GK = 2;
        return pick(AT[i], 0.5 + 0.32 * b + 0.12 * (1 - (ly - y) / 18) + (h2(x2, y2) - 0.5) * 0.04, x2, y2, 0.05);
      });
    }
    blit(CS, 0, 34, 34, 0, e);
    // 蛇腹（奥行き）
    const H = 5 + e, y0 = 52 + e;
    rect(9, y0, 50, H, (lx, ly, x, y) => {
      const k = (ly - y0) / 2.4, kk = Math.floor(k), fr = k - kk;
      let v = kk % 2 === 0 ? 0.62 - 0.3 * fr : 0.34 + 0.32 * fr;
      if (ly > y0 + H - 1) v = 0.2;
      if (lx < 10.2) v += 0.1;
      return pick(bg2, v + (h2(x, y) - 0.5) * 0.05, x, y, 0.05);
    });
    rect(8, y0, 1.2, H, (lx, ly, x, y) => pick(bg2, 0.2, x, y, 0.03));
    rect(58.8, y0, 1.2, H, (lx, ly, x, y) => pick(bg2, 0.2, x, y, 0.03));
    band(f / N * 110 - 8, 3.2, 0.5);
    if (e >= 3) spark(60.5, 10, 4);
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return accordion_file_hi;
},
function(){
const chalk_box_hi = (() => {
  // チョークの箱　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const box = ramp(["#6a5838", "#9c8660", "#cdb88c", "#e6d5ad", "#f4e8c8", "#fffaf0"], 14);
  const CH = [
    ramp(["#9a9ab0", "#d2dae8", "#f4f7fc", "#ffffff"], 8),
    ramp(["#5a0f1c", "#b3223a", "#de3a45", "#ff8a78"], 8),
    ramp(["#8a5a0c", "#e0a020", "#ffd95a", "#fff6b0"], 8),
    ramp(["#10286a", "#2f6bd0", "#5a9cf0", "#bfe0ff"], 8),
    ramp(["#9a9ab0", "#d2dae8", "#f4f7fc", "#ffffff"], 8)
  ];
  const lens = [[10, 8, 13, 7, 12], [9, 12, 10, 13, 8], [11, 9, 12, 11, 7], [8, 13, 9, 10, 11], [12, 10, 8, 12, 9]];
  function drawBase() {
    // 開いたふた（奥）
    poly([[14, 8], [54, 8], [59, 24], [9, 24]], (lx, ly, x, y) => {
      let v = ly < 10.3 ? 0.9 : 0.66 - 0.06 * (ly - 10) / 14 + (vn(lx * 0.5, ly * 2) - 0.5) * 0.06;
      if (lx < 12.5 + (24 - ly) * 0.1 || lx > 55) v -= 0.14;
      return pick(box, v + (h2(x, y) - 0.5) * 0.04, x, y, 0.05);
    });
    poly([[18, 12], [50, 12], [54, 22], [14, 22]], (lx, ly, x, y) => pick(box, 0.38 + 0.12 * (ly - 12) / 10 + (vn(lx, ly) - 0.5) * 0.06, x, y, 0.05));
    rect(16, 12, 36, 0.9, (lx, ly, x, y) => pick(box, 0.14, x, y, 0.03));
    // 箱の奥の壁と床
    rect(8, 24, 53, 5, (lx, ly, x, y) => pick(box, ly < 25.5 ? 0.92 : 0.5 - 0.1 * (ly - 25.5) / 3.5, x, y, 0.04));
    rect(9, 28, 51, 24, (lx, ly, x, y) => pick(box, 0.12 + 0.16 * (ly - 28) / 24 + (h2(x, y) - 0.5) * 0.04, x, y, 0.05));
    rect(9, 28, 51, 1, (lx, ly, x, y) => pick(box, 0.02, x, y, 0.02));
  }
  function chalk(x, yy, L, R, dust) {
    rr(x, yy, x + L - 2, yy + 3, 1.2, (lx, ly, x2, y2) => {
      const s = (ly - (yy + 2)) / 2;
      let v = 0.62 - 0.4 * s + (h2(x2 >> 1, y2) - 0.5) * 0.14 + (vn(lx * 2, ly * 2) - 0.5) * 0.1;
      if (lx > x + L - 3.4) v -= 0.18;
      if (ly < yy + 0.9) v += 0.15;
      return pick(R, v, x2, y2, 0.08);
    });
    rect(x + 1, yy + 0.3, 2.2, 0.8, hex("#ffffff"));
    if (dust) rect(x + L - 2, yy + 1, 1.2, 2, hex("#fffdf4"));
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N;
    for (let r = 0; r < 5; r++) {
      let x = 10;
      for (let k = 0; k < 5; k++) {
        const L = lens[r][k];
        if (x + L > 59) break;
        let dy = 0.7 * Math.sin(ph + r * 1.3 + k * 0.8);
        if (r === 0 && k === 1) dy -= 3 * Math.max(0, Math.sin(ph));
        chalk(x, 30 + r * 4.5 + dy, L, CH[r], k % 2 === 0);
        x += L;
      }
    }
    // 手前の壁
    rect(8, 51, 53, 9, (lx, ly, x, y) => {
      let v = ly < 52.4 ? 0.94 : ly > 58.4 ? 0.2 : 0.7 - 0.06 * (ly - 52.4) / 6;
      if (lx > 58) v -= 0.14;
      v += (vn(lx * 0.8, ly * 2.6) - 0.5) * 0.07 + (h2(x, y) - 0.5) * 0.04;
      if (ly > 54.8 && ly < 55.9 && lx > 10 && lx < 59) v = 0.44;
      return pick(box, v, x, y, 0.05);
    });
    // 粉
    const dust = [[16, 49], [27, 46], [41, 48], [52, 47], [34, 50]];
    dust.forEach((p, i) => { if ((f + i * 9) % 24 < 14) rect(p[0], p[1], 1.1, 1.1, hex("#fffdf4")); });
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return chalk_box_hi;
},
function(){
const open_textbook_hi = (() => {
  // 開いた教科書　12fps・60コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  N = 60;
  const cov = ramp(["#0a1a48", "#1d3f8a", "#2f6bd0", "#5a9cf0", "#9ccaff"], 14);
  const pgR = ramp(["#9a9482", "#c4bda8", "#e2dcc6", "#f6f1de", "#fffdf0", "#ffffff"], 12);
  const bl = ramp(["#10256a", "#2f6bd0", "#5a9cf0", "#bfe0ff", "#f0f8ff"], 12);
  const rd = ramp(["#5a0f1c", "#b3223a", "#ee4a4a", "#ff9a88"], 10);
  const gn = ramp(["#0f4a2e", "#2f9a5c", "#58c77a", "#c4f5b8"], 10);
  function pageV(lx, ly, x, y, gut, side) {
    // 綴じ目に近いほど暗い
    let v = 0.86 + fibre(lx, ly);
    const d = Math.abs(lx - 34);
    if (d < 5) v -= 0.2 * Math.pow(1 - d / 5, 1.5);
    return v;
  }
  function drawBase() {
    // 表紙と厚み
    rr(5, 12, 63, 58, 3, (lx, ly, x, y, d) => {
      const b = bev(lx, ly, 5, 12, 64, 59, 2.6);
      let v = 0.5 + 0.22 * b + (0.5 + 0.5 * Math.sin(lx * 3.4) * Math.sin(ly * 3.4)) * 0.06 + (vn(lx * 1.2, ly * 1.2) - 0.5) * 0.06;
      if (d > -0.5) v = 0.1;
      return pick(cov, v, x, y, 0.06);
    });
    rect(10, 51, 48, 4.4, (lx, ly, x, y) => {
      const k = Math.floor((ly - 51) * 2.5);
      return pick(pgR, 0.82 + (k & 1 ? -0.1 : 0.03) - 0.2 * (ly - 51) / 4.4 + (h2(k, 9) - 0.5) * 0.06, x, y, 0.05);
    });
    // 左ページ（青い図形）
    rect(9, 14, 25, 37, (lx, ly, x, y) => pick(pgR, pageV(lx, ly, x, y), x, y, 0.04));
    ell(20, 25, 6.5, 6.5, (nx, ny, nz, lx, ly, x, y) => pick(bl, 0.18 + 0.78 * lt(nx, ny, nz) * (0.5 + 0.5 * nz), x, y, 0.06));
    poly([[12, 44], [20, 33], [28, 44]], (lx, ly, x, y) => pick(bl, 0.32 + 0.5 * (1 - (lx - 12) / 16) * (0.6 + 0.4 * (ly - 33) / 11) + (lx < 20 ? 0.08 : -0.06), x, y, 0.06));
    rect(26, 20, 6, 6, (lx, ly, x, y) => pick(bl, 0.5 + 0.2 * (1 - (lx - 26) / 6) - 0.2 * (ly - 20) / 6 + ((lx < 27.4 || ly < 21.4) ? 0.25 : 0), x, y, 0.05));
    rect(14, 45, 14, 0.9, (lx, ly, x, y) => pick(bl, 0.72, x, y, 0.04));
    // 右ページ（めくる前の下の紙）
    rect(34, 14, 25, 37, (lx, ly, x, y) => pick(pgR, pageV(lx, ly, x, y) - (lx > 56.5 ? 0.08 : 0), x, y, 0.04));
    rr(41, 24, 52, 35, 2, (lx, ly, x, y) => pick(gn, 0.28 + 0.4 * (1 - (lx - 41) / 12) * (1 - (ly - 24) / 12) + 0.2 * bev(lx, ly, 41, 24, 53, 36, 2), x, y, 0.06));
    rr(43, 26, 50, 33, 1, (lx, ly, x, y) => pick(gn, 0.7 + 0.2 * (1 - (ly - 26) / 8), x, y, 0.06));
    rect(41, 39, 12, 0.9, (lx, ly, x, y) => pick(gn, 0.34, x, y, 0.04));
    // 製本の谷
    rect(33, 14, 1.8, 37, (lx, ly, x, y) => pick(pgR, 0.16 + 0.1 * (lx - 33), x, y, 0.04));
  }
  function barTex(px, py, x, y) {
    if (px > 2.5 && px < 4 && py > 6 && py < 30) return pick(pgR, 0.35, x, y, 0.04);
    if (py > 29 && py < 31 && px > 2 && px < 24) return pick(pgR, 0.35, x, y, 0.04);
    const bars = [[5, 20], [10, 12], [15, 17], [20, 8]];
    for (const b of bars) if (px >= b[0] && px < b[0] + 4 && py < 29 && py >= b[1]) return pick(rd, 0.78 - 0.5 * (px - b[0]) / 4 + (py < b[1] + 1.1 ? 0.14 : 0), x, y, 0.06);
    if (py > 3 && py < 5 && px > 3 && px < 17) return pick(pgR, 0.5, x, y, 0.04);
    return 0;
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 2.7 * Math.pow(Math.max(0, Math.sin(ph)), 0.9);
    const w = 25 * Math.cos(th), s = Math.sin(th);
    const lift = 3 * s, lift2 = 1.5 * s;
    if (Math.abs(w) < 0.4) return;
    const xE = 34 + w, front = th < Math.PI / 2;
    const xa = Math.min(34, xE), xb = Math.max(34, xE);
    shape(xa, 10, xb + 0.01, 52, (lx, ly, x, y) => {
      const e = (lx - 34) / (xE - 34);
      const top = 14 - lift * e, bot = 51 - lift2 * e;
      if (ly < top || ly >= bot) return 0;
      const edge = Math.abs(lx - xE) < 1.1;
      let v = 0.9 + fibre(lx, ly) - 0.16 * s * (front ? e : 1 - e) - (ly > bot - 2.2 ? 0.08 : 0);
      if (front) {
        const px = (lx - 34) / Math.max(w, 0.1) * 25, py = ly - 14;
        const c = barTex(px, py, x, y);
        if (c) return c;
        return pick(pgR, edge ? 0.4 : v - 0.12 * Math.pow(1 - Math.min(1, e), 3), x, y, 0.04);
      }
      return pick(pgR, edge ? 0.34 : v - (lx > 28 ? 0.12 * (lx - 28) / 6 : 0), x, y, 0.04);
    });
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return open_textbook_hi;
},
function(){
const music_notebook_hi = (() => {
  // 五線譜ノート　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const ye = ramp(["#6a4a08", "#b8801a", "#e0a020", "#ffd95a", "#fff1a0", "#fffbd6"], 14);
  const sp2 = ramp(["#9a9482", "#c4bda8", "#e2dcc6", "#f6f1de", "#fffdf0", "#ffffff"], 12);
  function drawBase() {
    // 折り返した表紙（左）
    rr(4, 16, 21, 57, 3, (lx, ly, x, y, d) => {
      const b = bev(lx, ly, 4, 16, 22, 58, 2.2);
      let v = 0.66 - 0.18 * (ly - 16) / 42 + 0.2 * b + (vn(lx * 2, ly * 2) - 0.5) * 0.07 + (h2(x, y) - 0.5) * 0.04;
      if (d > -0.5) v = 0.2;
      return pick(ye, v, x, y, 0.06);
    });
    // 背表紙・下の表紙
    rr(8, 13, 61, 57, 3, (lx, ly, x, y, d) => {
      const b = bev(lx, ly, 8, 13, 62, 58, 2.4);
      let v = 0.56 + 0.22 * b + (vn(lx * 2, ly * 2) - 0.5) * 0.07 + (h2(x, y) - 0.5) * 0.04;
      if (d > -0.5) v = 0.2;
      return pick(ye, v, x, y, 0.06);
    });
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N, a = Math.max(0, Math.sin(ph)), L = a * 5;
    const win = f / N * 70 - 10;
    for (let y = 0; y < size; y++) {
      const ly = (y + 0.5) / Z;
      if (ly < 10 || ly > 58) continue;
      for (let x = Math.floor(12 * Z); x < Math.ceil(59 * Z); x++) {
        const lx = (x + 0.5) / Z, lift = L * ease((lx - 42) / 16);
        const top = 17 - lift, bot = 54 - lift, i = y * size + x;
        if (ly >= top && ly < bot) {
          const yy = ly + lift, g = Math.max(0, 1 - Math.abs(lx - win) / 6.5);
          let v = 0.84 + fibre(lx, yy) + 0.1 * g * g - 0.14 * Math.max(0, (lx - 55) / 4);
          if (lx < 14) v -= 0.08;
          if (yy < 18.1) v += 0.06;
          if (yy > 52.4) v -= 0.1;
          let line = 0;
          for (const s0 of [22, 40]) {
            const q = (yy - s0) / 3, k = Math.round(q);
            if (k >= 0 && k < 5 && Math.abs(yy - (s0 + k * 3)) < 0.27) line = 1;
          }
          if ((lx > 14.8 && lx < 15.6) && ((yy > 22 && yy < 34.6) || (yy > 40 && yy < 52.6))) line = 2;
          fb[i] = line ? pick(sp2, 0.24, x, y, 0.03) : pick(sp2, v, x, y, 0.04);
          if (line && g > 0.25) fb[i] = mix(fb[i], hex("#3f78d8"), Math.min(1, g * 1.2));
          gf[i] = 0;
        } else if (lift > 0.4 && ly >= bot && ly < bot + Math.min(2.6, lift * 1.2) && fb[i]) {
          fb[i] = mix(fb[i], hex("#3a2204"), 0.5 * (1 - (ly - bot) / 2.6));
        }
      }
    }
    if (L > 3.5) spark(61, 14 - L * 0.5, 4);
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return music_notebook_hi;
},
function(){
const hanamaru_paper_hi = (() => {
  // 花丸の答案用紙　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  let fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, UNDER = false, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; if (c === 1) { fb[i] = 0; gf[i] = 0; } else { fb[i] = c; gf[i] = GK; } }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }

  // 描いた絵を一度だけ別の層に焼いておき、回転・移動して何度も重ねる
  function layer(draw) {
    const sf = fb, sg = gf;
    const L = { d: new Uint32Array(size * size), g: new Uint8Array(size * size), bb: null };
    fb = L.d; gf = L.g;
    draw();
    fb = sf; gf = sg;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (L.d[y * size + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・移動(tx,ty)して重ねる。cx,cyは回転の支点（設計座標）
  function blit(L, a, cx, cy, tx, ty) {
    const bb = L.bb, cxp = cx * Z, cyp = cy * Z, txp = tx * Z, typ = ty * Z, ca = Math.cos(a), sa = Math.sin(a);
    let a0 = 1e9, b0 = 1e9, e0 = -1e9, f0 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cxp, py = (k & 2 ? bb[3] + 1 : bb[1]) - cyp;
      const rx = cxp + txp + px * ca - py * sa, ry = cyp + typ + px * sa + py * ca;
      if (rx < a0) a0 = rx; if (rx > e0) e0 = rx; if (ry < b0) b0 = ry; if (ry > f0) f0 = ry;
    }
    const xa = Math.max(0, Math.floor(a0) - 1), xb = Math.min(size - 1, Math.ceil(e0) + 1);
    const ya = Math.max(0, Math.floor(b0) - 1), yb = Math.min(size - 1, Math.ceil(f0) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cxp - txp, dy = y + 0.5 - cyp - typ;
        const sx = Math.floor(cxp + dx * ca + dy * sa), sy = Math.floor(cyp - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        const i = y * size + x;
        if (UNDER && fb[i]) continue;
        fb[i] = c; gf[i] = L.g[si];
      }
    }
  }
  // 回転・移動後の設計座標
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.45 ? 1 : (1 - d / b[1]) / 0.55));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const red = ramp(["#4a0612", "#a01428", "#e03038", "#ff5a48", "#ffa088"], 14);
  const sheetC = ramp(["#a8a08e", "#cfc7b5", "#ebe5d4", "#f8f4e8", "#fffdf6", "#ffffff"], 12);
  let stIdx = [], haloIdx = [];
  const cx = 34, cy = 34;
  function paths() {
    const pts = [], inner = [];
    for (let i = 0; i <= 140; i++) {
      const t = i / 140 * Math.PI * 2, r = 13 + 3.6 * Math.pow(Math.abs(Math.sin(4 * t)), 0.8);
      pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    for (let i = 0; i <= 100; i++) {
      const t = i / 100 * Math.PI * 3.2 - 0.6, r = 8.6 - 5.2 * i / 100;
      inner.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    return [pts, inner];
  }
  function strokeW(i, n, k) { return 1.35 + 0.4 * Math.sin(i / n * Math.PI * (k ? 2 : 6) + 1) + (k ? 0.25 * (1 - i / n) : 0); }
  function drawBase() {
    // 答案用紙
    rr(13, 6, 54, 61, 2, (lx, ly, x, y, d) => {
      const b = bev(lx, ly, 13, 6, 55, 62, 2);
      let v = 0.84 + fibre(lx, ly) + 0.08 * b;
      if (d > -0.5) v = 0.5;
      if (lx > 16 && lx < 52.5) {
        if (ly > 12.8 && ly < 59.6 && ((ly - 13) % 5) < 0.45) return pick(sheetC, 0.52, x, y, 0.03) | 0 ? hex("#8cc0f0") : 0;
        if (ly > 8.8 && ly < 9.5) return hex("#5a9cf0");
      }
      if (lx > 19 && lx < 19.6 && ly > 7) return hex("#f09ab8");
      return pick(sheetC, v, x, y, 0.04);
    });
    const P = paths();
    const L1 = layer(() => {
      P.forEach((s, k) => {
        for (let i = 0; i < s.length - 1; i++) {
          seg(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], strokeW(i, s.length, k), strokeW(i + 1, s.length, k), (nx, ny, nz, t, ss, lx, ly, x, y) => {
            return pick(red, 0.2 + 0.7 * lt(nx, ny, nz) * (0.65 + 0.35 * nz) + (vn(lx * 1.6, ly * 1.6) - 0.5) * 0.16 + ((lx - cx) + (ly - cy) > 8 ? -0.08 : 0), x, y, 0.07);
          });
        }
      });
    });
    const L2 = layer(() => {
      P.forEach((s, k) => {
        for (let i = 0; i < s.length - 1; i++) seg(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], strokeW(i, s.length, k) + 1.5, strokeW(i + 1, s.length, k) + 1.5, () => hex("#ff9ab0"));
      });
    });
    for (let i = 0; i < size * size; i++) {
      if (L1.d[i]) { fb[i] = L1.d[i]; stIdx.push(i); }
    }
    for (let i = 0; i < size * size; i++) {
      if (L2.d[i] && !L1.d[i] && fb[i]) haloIdx.push(i);
    }
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N, b = (1 + Math.sin(ph - 1)) / 2;
    const hk = 0.75 * ease((b - 0.4) / 0.5), sk = 0.5 * ease((b - 0.3) / 0.6);
    if (hk > 0) { const hc = hex("#ff8aa4"); for (let j = 0; j < haloIdx.length; j++) fb[haloIdx[j]] = mix(fb[haloIdx[j]], hc, hk); }
    if (sk > 0) { const sc = hex("#ff9a88"); for (let j = 0; j < stIdx.length; j++) fb[stIdx[j]] = mix(fb[stIdx[j]], sc, sk); }
    // 小さな赤い星粒
    const u = f / N;
    const r1 = Math.round(2 * Math.sin(cl((u - 0.1) / 0.4, 0, 1) * Math.PI)), r2 = Math.round(2 * Math.sin(cl((u - 0.5) / 0.4, 0, 1) * Math.PI));
    if (r1 >= 1) spark(46, 17, r1 + 3, hex("#e03038"), hex("#ff8a78"));
    if (r2 >= 1) spark(23, 52, r2 + 3, hex("#e03038"), hex("#ff8a78"));
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return hanamaru_paper_hi;
}
]);
