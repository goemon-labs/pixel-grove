window.pixelBatch("3131-hi",[
function(){
const watercolor_pan_hi = (() => {
  // 固形水彩絵の具　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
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
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; fb[i] = c; gf[i] = GK; }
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
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.5 ? 1 : 0.6));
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

  const PN = [
    ["#8a1228", "#de3a45", "#ff7a6c"], ["#c25a14", "#ee8a2a", "#ffb35a"], ["#b8801a", "#f0b429", "#ffe47a"], ["#6fae2a", "#a6dc4a", "#d6f58a"],
    ["#1f6b45", "#2f9a5c", "#58c77a"], ["#1d6e6a", "#2f9e96", "#6fd2c6"], ["#2a8ec8", "#4fb8e8", "#9ee0ff"], ["#1d3f8a", "#2f6bd0", "#5a9cf0"],
    ["#5a3a9a", "#8a62d0", "#b898f0"], ["#8a2a9a", "#b455c8", "#e08ae8"], ["#c4437a", "#ee6fa0", "#ffa6c6"], ["#4a2a14", "#7a4a24", "#b87a3c"]
  ].map(a => ramp(a, 10));
  const cell = (i) => [11 + (i % 6) * 8, 34 + Math.floor(i / 6) * 12];
  function drawBase() {
    // 開いたふた（奥）
    rr(8, 8, 60, 28, 3, (lx, ly, x, y) => { GK = 1; return metal(lx, ly, x, y, 8, 29, bev(lx, ly, 8, 8, 61, 29, 2.2)); });
    rr(12, 12, 56, 24, 2, (lx, ly, x, y) => {
      GK = 1;
      return pick(steel, 0.92 - 0.1 * (ly - 12) / 12 + (lx < 13.5 || ly < 13.3 ? 0.06 : 0) - (ly > 22.5 ? 0.1 : 0), x, y, 0.04);
    });
    for (const cx of [22, 34, 46]) {
      ell(cx, 18.3, 6.4, 4.4, (nx, ny, nz, lx, ly, x, y) => pick(steel, 0.52 + 0.3 * lt(nx, ny, nz) * nz + (ny > 0.3 ? 0.05 : 0), x, y, 0.05));
      ell(cx - 2.5, 17, 1.6, 1, () => hex("#ffffff"));
    }
    // 本体
    rr(8, 29, 60, 60, 3, (lx, ly, x, y) => metal(lx, ly, x, y, 29, 61, bev(lx, ly, 8, 29, 61, 61, 2.2)));
    rr(10, 32, 58, 58, 1, (lx, ly, x, y) => pick(steel, 0.2 + 0.08 * (ly - 32) / 26, x, y, 0.04));
    // 固形絵の具 2段×6
    for (let i = 0; i < 12; i++) {
      const c = cell(i), cx = c[0], cy = c[1], R = PN[i];
      rect(cx, cy, 7, 10, (lx, ly, x, y) => {
        const b = bev(lx, ly, cx, cy, cx + 7, cy + 10, 1.4);
        let v = 0.56 + 0.3 * b + (vn(lx * 2.5, ly * 2.5) - 0.5) * 0.18;
        if (h2(x, y) > 0.96) v -= 0.1;
        GK = 2;
        return pick(R, v, x, y, 0.07);
      });
      rect(cx + 1, cy + 1, 2, 1, hex("#ffffff"));
    }
  }
  function drawAnim(f) {
    const lit = Math.floor(f / N * 16);
    if (lit < 12) {
      const c = cell(lit), cx = c[0], cy = c[1];
      rect(cx + 1, cy + 1, 3, 1, hex("#ffffff"));
      rect(cx + 1, cy + 2, 1, 2, PN[lit][2]);
      spark(cx + 5.5, cy + 2, 4, PN[lit][2]);
    }
    band(f / N * 100 - 4, 4, 0.7);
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
return watercolor_pan_hi;
},
function(){
const drawing_board_hi = (() => {
  // 画板　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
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
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; fb[i] = c; gf[i] = GK; }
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

  const blueS = ramp(["#0c1e55", "#1d3f8a", "#2f6bd0", "#5a9cf0", "#bfe0ff"], 14);
  const whiteP = ramp(["#a8a08e", "#cfc7b5", "#ebe5d4", "#f8f4e8", "#fffdf6", "#ffffff"], 12);
  function drawBase() {
    // 木製の板（縦木目）
    rr(13, 11, 51, 61, 2, (lx, ly, x, y, d) => {
      const b = bev(lx, ly, 13, 11, 52, 62, 2.4);
      let v = 0.56 + 0.2 * b + (grain(ly, lx, 0.12, 0.2) - 0.5) * 0.4;
      if (vn(lx * 0.8 + 9, ly * 0.18) > 0.8) v -= 0.07;
      if (d > -0.55) v = 0.18 + 0.22 * Math.max(0, b);
      return pick(wood, v, x, y, 0.07);
    });
    // 画用紙
    rect(18, 17, 28, 36, (lx, ly, x, y) => {
      let v = 0.88 + fibre(lx, ly) * 1.2 + (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.04;
      if (lx > 43.5) v -= 0.1 * (lx - 43.5) / 2.5;
      if (lx < 19.5) v += 0.06;
      if (ly < 18.2) v += 0.06;
      return pick(whiteP, v, x, y, 0.04);
    });
    rect(46, 18, 1, 35, (lx, ly, x, y) => pick(whiteP, 0.3, x, y, 0.04));
    // 銀のクリップ
    for (const x0 of [22, 38]) {
      rr(x0, 8, x0 + 6, 18, 2, (lx, ly, x, y) => {
        const s = (lx - x0) / 7;
        GK = 1;
        let v = 0.88 - 0.5 * s + (vn(lx * 3, ly * 0.3) - 0.5) * 0.1;
        if (ly > 15 && ly < 16.2) v = 0.2;
        if (ly > 16.6 && ly < 17.6 && lx > x0 + 1.5 && lx < x0 + 5.5) v = 0.72;
        if (lx > x0 + 1 && lx < x0 + 2.2 && ly > 9 && ly < 14) v = 1;
        return pick(steel, v, x, y, 0.06);
      });
    }
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N, a = Math.max(0, Math.sin(ph));
    const sw = 1.6 * Math.sin(ph), c = a * 4;
    // 背面の青い肩ひも（右側のループ）
    UNDER = true;
    const P = [[49, 17], [57 + sw, 21], [60 + sw, 34], [57 + sw, 47], [49, 53]];
    let arc = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const a0 = arc;
      const len = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 2.3, 2.3, (nx, ny, nz, t, s, lx, ly, x, y) => {
        const rib = 0.5 + 0.5 * Math.sin((a0 + t * len) * 2.6);
        return pick(blueS, 0.2 + 0.62 * lt(nx, ny, nz) + 0.14 * rib + (Math.abs(s) > 0.8 ? -0.1 : 0), x, y, 0.06);
      });
      arc += len;
    }
    UNDER = false;
    // めくれる下辺
    rect(18, 53, 28, 3 + c * 1.1, (lx, ly, x, y) => {
      const e = (ly - 53) / (3 + c * 1.1);
      return pick(wood, 0.56 * (0.3 + 0.7 * e) + (grain(ly, lx, 0.12, 0.2) - 0.5) * 0.4 * e, x, y, 0.06);
    });
    rect(18, 52.2 - c, 28, 3.4, (lx, ly, x, y) => {
      const e = (ly - (52.2 - c)) / 3.4;
      let v = 0.94 - 0.62 * e * e + fibre(lx, ly) * 1.2;
      if (lx > 43.5) v -= 0.08;
      return pick(whiteP, v, x, y, 0.05);
    });
    band(f / N * 80 + 20, 3, 0.55);
    if (a > 0.7) spark(46, 54, 4);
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
return drawing_board_hi;
},
function(){
const sumi_inkstick_hi = (() => {
  // 墨　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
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
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; fb[i] = c; gf[i] = GK; }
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
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.5 ? 1 : 0.6));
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

  const inkR = ramp(["#030208", "#0b0a12", "#171420", "#2b2736", "#4a4560"], 14);
  const gold = ramp(["#4a2a06", "#8a5a10", "#c98a1c", "#f0b429", "#ffd95a", "#fff6b0"], 14);
  function drawBase() {}
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N, m = Math.sin(ph) * 2.4, A = 0.55;
    xf(A, 34, 34, Math.cos(A) * m, Math.sin(A) * m);
    rr(7, 25, 60, 42, 2, (lx, ly, x, y) => {
      const b = bev(lx, ly, 7, 25, 61, 43, 1.8);
      let v = 0.5 - 0.3 * (ly - 25) / 18 + 0.34 * b + (vn(lx * 0.6, ly * 2.2) - 0.5) * 0.08;
      if (ly < 26.3) v += 0.18;
      GK = 1;
      // 金の飾り（細い枠と菱形）
      const onFrame = (ly >= 30 && ly < 31.1 || ly >= 37.4 && ly < 38.5) && lx >= 12 && lx < 56 || (lx >= 12 && lx < 13.1 || lx >= 54.9 && lx < 56) && ly >= 30 && ly < 38.5;
      let gv = -1;
      if (onFrame) gv = 0.55 + 0.3 * (ly < 34 ? 1 : -1) * (Math.abs(ly - 34.2) > 3.4 ? 1 : 0);
      for (let i = 0; i < 5; i++) {
        const dd = Math.abs(lx - (19.5 + i * 8)) + Math.abs(ly - 34.5);
        if (dd < 3.1) gv = 0.5 + 0.28 * (1 - dd / 3.1) + (lx < 19.5 + i * 8 ? 0.1 : -0.08);
        if (dd < 0.8) gv = 1;
      }
      if (gv >= 0) { GK = 2; return pick(gold, gv + (h2(x, y) - 0.5) * 0.1, x, y, 0.05); }
      return pick(inkR, v, x, y, 0.07);
    });
    xf(0, 0, 0, 0, 0);
    band(f / N * 120 - 8, 3.2, 0.9);
    band(f / N * 120 - 8 + 6, 1.1, 0.6);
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
return sumi_inkstick_hi;
},
function(){
const bunchin_weight_hi = (() => {
  // 文鎮　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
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
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; fb[i] = c; gf[i] = GK; }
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

  const iron = ramp(["#030208", "#0e0c15", "#1d1a26", "#34303f", "#55506a", "#8e89a6"], 16);
  function pit(x, y, lx, ly) { return (h2(x, y) > 0.965 ? -0.07 : 0) + (vn(lx * 2.4, ly * 2.4) - 0.5) * 0.06; }
  function drawBase() {
    // つまみ
    rect(30, 26, 8, 8, (lx, ly, x, y) => pick(iron, 0.22 + 0.18 * (1 - (lx - 30) / 8), x, y, 0.05));
    ell(34, 24, 6, 6, (nx, ny, nz, lx, ly, x, y) => { GK = 1; return pick(iron, 0.06 + 0.82 * lt(nx, ny, nz) * (0.55 + 0.45 * nz) + pit(x, y, lx, ly), x, y, 0.07); });
    ell(31.8, 21.8, 1.3, 1, () => hex("#e8e6ff"));
    // 上面
    rr(7, 33, 60, 38, 2, (lx, ly, x, y) => {
      GK = 1;
      const b = bev(lx, ly, 7, 33, 61, 39, 1.6);
      return pick(iron, 0.42 - 0.1 * (ly - 33) / 6 + 0.28 * b + pit(x, y, lx, ly) + (vn(lx * 0.3, ly * 3) - 0.5) * 0.07, x, y, 0.07);
    });
    rect(9, 33, 50, 1, (lx, ly, x, y) => pick(iron, 0.86, x, y, 0.03));
    // 前面
    rr(7, 38, 60, 48, 2, (lx, ly, x, y) => {
      GK = 1;
      const b = bev(lx, ly, 7, 38, 61, 49, 1.4);
      let v = 0.36 - 0.28 * (ly - 38) / 11 + 0.3 * Math.max(0, b) + (vn(lx * 0.35, ly * 3.2) - 0.5) * 0.08 + pit(x, y, lx, ly);
      if (ly < 39.1) v = 0.12;
      if (ly > 46.4) v = Math.min(v, 0.07);
      return pick(iron, v, x, y, 0.07);
    });
    rect(7, 39.3, 1.3, 7.5, (lx, ly, x, y) => pick(iron, 0.55, x, y, 0.05));
    // 中央のくぼみ線
    rect(26, 42, 16, 1, (lx, ly, x, y) => { GK = 0; return pick(iron, 0.02, x, y, 0.03); });
    rect(26, 43, 16, 1, (lx, ly, x, y) => { GK = 0; return pick(iron, 0.4, x, y, 0.03); });
  }
  function drawAnim(f) {
    const t = f / N * 105 + 8;
    band(t, 5.5, 0.6);
    band(t + 8, 2.4, 0.45);
    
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
return bunchin_weight_hi;
},
function(){
const hanshi_stack_hi = (() => {
  // 半紙の束　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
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
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; fb[i] = c; gf[i] = GK; }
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

  const hp = ramp(["#a89a78", "#cdbf9c", "#e6dbba", "#f4ecd0", "#fff8e2", "#ffffff"], 12);
  function sheetV(lx, ly, x, y) {
    let v = 0.82 + fibre(lx, ly);
    if (h2(Math.floor(lx * 1.3), Math.floor(ly * 3.5)) > 0.94) v -= 0.06;
    return v;
  }
  function drawBase() {
    // 束の前面（紙の端の積層）
    rect(8, 41, 52, 15, (lx, ly, x, y) => {
      const k = Math.floor((ly - 41) * 2.2), e = (ly - 41) * 2.2 - k;
      if (lx < 8.05 + 0.7 * h2(k, 1) || lx > 59.95 - 0.7 * h2(k, 2)) return 0;
      let v = 0.66 - 0.2 * (ly - 41) / 15 + (h2(k, 3) - 0.5) * 0.1 + (e < 0.3 ? -0.15 : 0.04);
      if (lx < 9.6) v += 0.12;
      if (lx > 57.4) v -= 0.14;
      v += (vn(lx * 1.1, ly * 4) - 0.5) * 0.06;
      if (ly > 54.8) v = 0.3;
      return pick(hp, v, x, y, 0.05);
    });
    rect(8, 41, 52, 0.9, (lx, ly, x, y) => pick(hp, 0.97, x, y, 0.03));
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N;
    const L = 9 * Math.pow(Math.max(0, Math.sin(ph)), 1.3);
    // 下になっている紙の上面（持ち上がると影が出る）
    rect(8, 26, 52, 15, (lx, ly, x, y) => {
      let v = 0.82 + fibre(lx, ly);
      const sh = cl((lx - 34) / 26, 0, 1) * L / 9;
      v -= 0.24 * sh * (0.6 + 0.4 * (ly - 26) / 15);
      return pick(hp, v, x, y, 0.05);
    });
    // めくれる一番上の一枚
    const top = [], bot = [];
    for (let i = 0; i <= 13; i++) {
      const e = i / 13, xx = 8 + e * 52, lf = L * Math.pow(e, 2.1);
      top.push([xx, 22 - lf]); bot.unshift([xx, 40 - lf * 0.6]);
    }
    poly(top.concat(bot), (lx, ly, x, y) => {
      const e = (lx - 8) / 52;
      let v = sheetV(lx, ly, x, y) + 0.06 * e * (L / 9) + 0.04 * (1 - (ly - 22) / 18);
      if (lx < 10.2) v += 0.07;
      if (ly > 37.6 - L * 0.4) v -= 0.1;
      if (lx > 56.8) v -= 0.05;
      return pick(hp, v, x, y, 0.05);
    });
    rect(8, 40, 52, 1, (lx, ly, x, y) => pick(hp, 0.42 - 0.1 * (L / 9), x, y, 0.04));
    if (L > 6) spark(58, 21 - L, 4);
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
return hanshi_stack_hi;
},
function(){
const fudemaki_roll_hi = (() => {
  // 筆巻き　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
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
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; fb[i] = c; gf[i] = GK; }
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
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.5 ? 1 : 0.6));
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

  const bam = ramp(["#082c1a", "#14573a", "#1f8a4c", "#3fb565", "#86dc84", "#d0f5b0"], 16);
  const redC = ramp(["#3a0a14", "#8a1428", "#c92a3a", "#ee5050", "#ffa090"], 12);
  const cordW = ramp(["#9a9ab0", "#d2dae8", "#f4f7fc", "#ffffff"], 8);
  function drawBase() {
    // 筒本体（竹ひごが並ぶ）
    shape(10, 17, 54.5, 52, (lx, ly, x, y) => {
      if (lx < 14.5 && ((lx - 14.5) / 4.5) ** 2 + ((ly - 34.5) / 17.5) ** 2 >= 1) return 0;
      const k = Math.floor((ly - 17) / 2.9), e = ((ly - 17) / 2.9) - k;
      const cyl = 0.86 - 0.62 * Math.pow((ly - 17) / 35, 1.15);
      let v = cyl + (h2(k, 11) - 0.5) * 0.1 + (vn(lx * 0.35, k * 3.1) - 0.5) * 0.12;
      if (e < 0.16) v -= 0.3;
      else if (e < 0.34) v += 0.1;
      if (h2(Math.floor(lx * 2), k) > 0.93) v -= 0.07;
      if (lx < 11.6) v -= 0.18 * (11.6 - lx) / 1.6;
      GK = 2;
      return pick(bam, v, x, y, 0.07);
    });
    // 白い糸の編み
    for (const x0 of [19, 44]) {
      rect(x0, 17, 2.2, 35, (lx, ly, x, y) => {
        const k = Math.floor((ly - 17) / 1.5);
        let v = 0.82 - 0.1 * (lx - x0) / 2.2 + (k & 1 ? 0.07 : -0.1);
        return pick(cordW, v, x, y, 0.05);
      });
    }
    // 赤い留めひも
    rect(30, 16, 5, 37, (lx, ly, x, y) => {
      const s = (lx - 30) / 5;
      let v = 0.78 - 0.55 * s * s * (s > 0.5 ? 1 : 0.5) - 0.1 * s + (vn(lx * 1.5, ly * 0.8) - 0.5) * 0.08;
      if (lx > 31 && lx < 32.2) v += 0.14;
      return pick(redC, v, x, y, 0.06);
    });
    // 右端の渦巻き断面
    ell(55, 34.5, 6, 17.6, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      const ph = (r * 5.2 + (ang + Math.PI) / (Math.PI * 2) * 0.9) % 1;
      let v = 0.38 + 0.3 * Math.sin(ph * Math.PI) + 0.18 * lt(nx, ny, nz);
      if (ph < 0.12) v = 0.04;
      if (r < 0.14) v = 0.03;
      if (r > 0.9) v -= 0.12;
      return pick(bam, v, x, y, 0.06);
    });
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N;
    const L = 5 * Math.max(0, Math.sin(ph));
    if (L > 0.2) {
      // 隙間と、ほどけて垂れる竹ひごの端
      rect(20, 51.6 - L * 0.5, 22, L * 0.5 + 0.8, (lx, ly, x, y) => pick(bam, 0.05 + 0.1 * h2(x, y), x, y, 0.04));
      for (let i = 0; i < 4; i++) {
        seg(21.5 + i * 5.2, 51.8 - L * 0.4, 22.5 + i * 5.4 + L * 0.15 * (i - 1.5), 52.6 + L, 1.15, 0.95, (nx, ny, nz, t, s, lx, ly, x, y) => {
          return pick(bam, 0.3 + 0.55 * lt(nx, ny, nz) + (i & 1 ? 0.05 : -0.04), x, y, 0.06);
        });
      }
    }
    if (L > 3.8) spark(13, 21, 4);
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
return fudemaki_roll_hi;
},
function(){
const desk_underlay_hi = (() => {
  // 下敷き　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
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
        if (c) { const i = y * size + x; if (UNDER && fb[i]) continue; fb[i] = c; gf[i] = GK; }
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
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.5 ? 1 : 0.6));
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

  const pl = ramp(["#1d56aa", "#3f84dc", "#74b4f8", "#aedaff", "#dff1ff", "#ffffff"], 16);
  function drawBase() {}
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N;
    const bend = 3.2 * Math.sin(ph);
    const x0 = 17, x1 = 51, y0 = 6, y1 = 63;
    for (let y = 0; y < size; y++) {
      const ly = (y + 0.5) / Z;
      if (ly < y0 || ly >= y1) continue;
      const q = (ly - y0) / (y1 - y0);
      const dx = bend * Math.sin(q * Math.PI);
      const slope = bend * Math.cos(q * Math.PI) * Math.PI / (y1 - y0);
      for (let x = Math.floor((x0 - 1 + Math.min(0, dx)) * Z); x <= Math.ceil((x1 + 1 + Math.max(0, dx)) * Z); x++) {
        if (x < 0 || x >= size) continue;
        const lx = (x + 0.5) / Z - dx;
        const d = sdr(lx, ly, x0, y0, x1, y1, 3.2);
        if (d > 0) continue;
        let v = 0.62 - 0.14 * q + (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.06 + slope * 0.55;
        if (d > -0.5) v = 0.28 + 0.1 * (lx < 30 ? 1 : 0);
        else if (d > -1.7) v += (lx - x0 < 6 && ly - y0 < 8 ? 1 : (x1 - lx < 3 || y1 - ly < 3 ? -1 : 0.3)) * 0.16 * (1.7 + d) / 1.2;
        if (h2(x, y) > 0.985) v += 0.08;
        const i = y * size + x;
        fb[i] = pick(pl, v, x, y, 0.06); gf[i] = 1;
      }
    }
    // 持ち手側のうっすらしたたわみ陰
    band(f / N * 118 + 4, 5, 0.85);
    band(f / N * 118 + 4 + 8, 2, 0.7);
    band(f / N * 118 + 4 + 14, 1.2, 0.4);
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
return desk_underlay_hi;
},
function(){
const manuscript_sheet_hi = (() => {
  // 原稿用紙　12fps・48コマ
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

  const cream = ramp(["#9c9478", "#c8c0a4", "#e8e2c8", "#f6f2dc", "#fffdee", "#ffffff"], 12);
  const grn = ramp(["#0f4a2e", "#2f9a5c", "#58c77a", "#a5ec9a"], 8);
  function drawBase() {}
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N;
    const c = 6 + 2.5 * (1 + Math.sin(ph));
    const wv = (x) => Math.sin(x * 0.15 - ph);
    const xR = 60.5, yB = 52.5;
    for (let y = 0; y < size; y++) {
      const ly = (y + 0.5) / Z;
      if (ly < 13 || ly > 56) continue;
      for (let x = Math.floor(7.5 * Z); x <= Math.ceil(62 * Z); x++) {
        const lx = (x + 0.5) / Z, dy = wv(lx), yy = ly - dy;
        if (lx < 8 || lx >= xR || yy < 16 || yy >= yB) continue;
        // 右下の折れ角
        if ((lx - (xR - c)) - (yB - yy) + c > c && lx > xR - c && yy > yB - c && (lx - (xR - c)) + (yy - (yB - c)) > c) continue;
        const sl = 0.15 * Math.cos(lx * 0.15 - ph);
        let v = 0.84 + fibre(lx, yy) - sl * 0.45 + 0.05 * (1 - (yy - 16) / 36);
        if (lx < 9.2) v += 0.08;
        if (yy < 17.2) v += 0.07;
        if (lx > 59 || yy > 51.2) v -= 0.1;
        let col = 0;
        const gx0 = lx - 12, gy0 = yy - 22;
        if (lx >= 12 && lx <= 56.5 && yy >= 22 && yy <= 50.5) {
          const ex = Math.min(Math.abs(gx0 % 4 - 0), Math.abs(4 - gx0 % 4)), ey = Math.abs(((gy0 + 2) % 4 + 4) % 4 - 0);
          const edgeLine = lx < 12.7 || lx > 55.8 || yy < 22.7 || yy > 49.8;
          const vl = ex < 0.28 && gx0 >= 0 && gx0 <= 44.2, hl = (Math.min(ey, 4 - ey)) < 0.28;
          if (edgeLine) col = pick(grn, 0.28 + 0.1 * h2(x, y), x, y, 0.05);
          else if (vl || hl) col = pick(grn, (Math.abs(gx0 - 12) < 0.3 || Math.abs(gx0 - 28) < 0.3) ? 0.62 : 0.48 + 0.08 * h2(x, y), x, y, 0.05);
        }
        const i = y * size + x;
        fb[i] = col || pick(cream, v, x, y, 0.05);
        gf[i] = 0;
      }
    }
    // めくれた角（裏面）
    const cx0 = xR - c;
    poly([[cx0, yB + wv(cx0)], [xR, yB - c + wv(xR)], [cx0, yB - c + wv(cx0)]], (lx, ly, x, y) => {
      const e = (lx - cx0) + (yB - ly + wv(cx0) * 0) - c;
      return pick(cream, e > -c * 0.4 ? 0.98 - 0.12 * (ly - (yB - c)) / c + fibre(lx, ly) : 0.7, x, y, 0.05);
    });
    seg(cx0, yB + wv(cx0), xR, yB - c + wv(xR), 0.28, 0.28, () => cream[3]);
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
return manuscript_sheet_hi;
},
function(){
const looseleaf_sheets_hi = (() => {
  // ルーズリーフ　12fps・48コマ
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

  const LS = [];
  const lineC = hex("#6aa8e8"), lineC2 = hex("#8cc0f0");
  function mkSheet(k) {
    return layer(() => {
      rect(12, 8, 40, 49, (lx, ly, x, y) => {
        let v = [0.7, 0.82, 0.93][k] + fibre(lx, ly) * 0.8;
        if (lx > 49.5) v -= 0.12 * (lx - 49.5) / 2.5;
        if (ly > 54.2) v -= 0.12 * (ly - 54.2) / 2.8;
        if (ly < 9.4 || lx < 13.4) v += 0.06;
        // 青い罫線と余白線
        if (lx > 17.6 && lx < 51 && ly > 15.5) {
          const m = (ly - 16) % 4;
          if (m >= 0 && m < 0.5 && ly < 54) return k === 2 ? lineC : lineC2;
        }
        if (lx > 22 && lx < 22.6 && ly > 9) return hex("#f09ab8");
        return pick(paper, v, x, y, 0.04);
      });
      for (const hy of [16, 32, 47]) {
        ell(16, hy, 2.6, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(steel, 0.05 + 0.1 * (ny > 0.3 ? 1 : 0) + 0.04 * h2(x, y), x, y, 0.04));
        ell(16.1, hy + 0.5, 1.9, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(steel, 0.02 + 0.05 * h2(x, y), x, y, 0.03));
      }
    });
  }
  function drawBase() { for (let k = 0; k < 3; k++) LS.push(mkSheet(k)); }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N, s = (1 - Math.cos(ph)) / 2;
    for (let k = 0; k < 3; k++) blit(LS[k], k * 0.09 * s, 14, 56, -(2 - k), -(2 - k));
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
return looseleaf_sheets_hi;
},
function(){
const scale_ruler_hi = (() => {
  // 三角スケール　12fps・48コマ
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

  const rp = ramp(["#9a9482", "#c4bda8", "#e2dcc6", "#f6f1de", "#fffdf0", "#ffffff"], 12);
  const redG = ramp(["#5a0f1c", "#b3223a", "#ee4a4a"], 6), bluG = ramp(["#10256a", "#2f6bd0", "#7ab4f8"], 6);
  function drawBase() {}
  function drawAnim(f) {
    const u = f / N, roll = (Math.PI * 2 / 3) * ease((u - 0.1) / 0.8);
    const R = 8.5;
    xf(-0.45, 34, 34, 0, 0);
    const V = [], D = [];
    for (let j = 0; j < 3; j++) {
      const th = roll + j * Math.PI * 2 / 3 - Math.PI / 2;
      V.push(R * Math.cos(th)); D.push(R * Math.sin(th));
    }
    const faces = [];
    for (let j = 0; j < 3; j++) {
      const k = (j + 1) % 3, dm = (D[j] + D[k]) / 2;
      if (dm > -0.5) faces.push({ v0: Math.min(V[j], V[k]), v1: Math.max(V[j], V[k]), d: dm });
    }
    faces.sort((p, q) => p.d - q.d);
    for (const fc of faces) {
      const y0 = 34 + fc.v0, y1 = 34 + fc.v1, h = y1 - y0;
      if (h < 0.6) continue;
      const lit = fc.d / R, body = lit > 0.55 ? 0.86 : lit > 0.2 ? 0.74 : 0.6;
      rect(6, y0, 56.6, h, (lx, ly, x, y) => {
        const r = (ly - y0) / h;
        if (ly < y0 + 0.5) { GK = 1; return pick(rp, 1, x, y, 0.02); }
        if (ly > y1 - 0.55) return pick(rp, 0.28, x, y, 0.03);
        if (h >= 4.8) {
          const g1 = r > 0.28 && r < 0.46, g2 = r > 0.62 && r < 0.8;
          if (g1 || g2) {
            const rr2 = g1 ? (r - 0.28) / 0.18 : (r - 0.62) / 0.18;
            return pick(g1 ? redG : bluG, 0.25 + 0.6 * (rr2 < 0.25 ? 0.2 : rr2 > 0.85 ? 1 : 0.55), x, y, 0.05);
          }
        }
        // 目盛り
        const m = (lx - 6) % 4;
        if (m < 0.42 && ly < y0 + 1.6 + ((Math.floor((lx - 6) / 4)) % 5 === 0 ? 1.3 : 0)) return pick(rp, 0.08, x, y, 0.03);
        GK = 1;
        return pick(rp, body - 0.12 * r + fibre(lx, ly) * 0.9, x, y, 0.04);
      });
    }
    // 端面
    const vmin = Math.min(V[0], V[1], V[2]), vmax = Math.max(V[0], V[1], V[2]);
    rect(62, 34 + vmin + 1, 1.4, vmax - vmin - 1, (lx, ly, x, y) => pick(rp, 0.3, x, y, 0.03));
    xf(0, 0, 0, 0, 0);
    band(u * 105 - 12, 3.4, 0.7);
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
return scale_ruler_hi;
}
]);
