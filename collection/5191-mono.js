window.pixelBatch("5191-mono",[
function(){
const gerenuk_mono = (() => {
  // 首長ガゼルのジェレヌク　1bit 12fps 48コマ
  const K = 2.25, CX = 36, CY = 34.5;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    const chew = Math.floor(f / 4) % 2;
    const reach = Math.sin(ph);
    const bark = (x, y, l) => Math.sin(x * 2.2 + Math.sin(y * 0.6) * 1.6) > 0.6 ? 0.05 : 0.2 + l * 0.5;
    part(() => {
      seg(58, 58, 57, 30, 3.6, 3, bark);
      seg(57, 30, 56, 14, 3, 2, bark);
      seg(57, 26, 49, 17, 2, 1.2, bark);
    });
    const leaf = (x, y, r, k) => {
      const dx = Math.sin(ph * 2 + k) * 0.7;
      part(() => ell(x + dx, y, r, r * 0.8, [0.15, 0.95]));
      line(x + dx - 2, y + 1.4, x + dx + 2, y - 1.6, B, 0.6);
    };
    leaf(57, 10, 4.6, 0); leaf(50, 9, 4.4, 1); leaf(56, 16, 4.6, 2); leaf(46, 13, 4, 3); leaf(58, 24, 3.6, 4); leaf(51, 20, 3.4, 5);
    part(() => path([[25, 40], [31, 49], [27, 54], [29, 59]], 3, 1.5, [0.05, 0.5]));
    part(() => ell(29.5, 59.8, 2, 1.6, B));
    const tail = Math.sin(ph * 3) * 2;
    part(() => path([[19, 38], [13, 41], [11 + tail, 47]], 2.2, 1, [0.3, 0.8]));
    part(() => ell(11 + tail, 47.6, 1.4, 2, B));
    part(() => path([[21, 41], [24, 49], [18, 54], [20, 59]], 4, 1.6, [0.3, 0.95]));
    part(() => poly([[18, 58], [22, 58], [24, 61.5], [18, 61.5]], [0, 0.35]));
    part(() => seg(22, 41, 32, 30, 8, 6.4, [0.25, 0.92]));
    seg(27, 42, 34, 34, 2.6, 2, W);
    path([[18, 38], [23, 33], [31, 25]], 2.2, 2, 0.28);
    const hx = 39 + reach, hy = 13;
    part(() => path(bez([31, 30], [39, 25], [hx - 1, hy + 2], 8), 4.6, 2.8, [0.35, 0.95]));
    path(bez([34, 31], [41, 25], [hx + 1, hy + 4], 8), 1.1, 0.8, W);
    part(() => path([[33, 33], [43, 36], [44, 45]], 2.6, 1.4, [0.1, 0.55]));
    part(() => path([[34, 30], [46, 31], [53, 28]], 2.6, 1.4, [0.35, 1]));
    part(() => ell(44, 46, 1.7, 2.1, B));
    part(() => ell(54, 28, 2.1, 1.9, B));
    const ear = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(f / 3) % 8];
    part(() => path([[hx - 1, hy - 3], [hx - 4, hy - 7], [hx - 3, hy - 10]], 1.3, 0.7, (x, y) => Math.floor(y * 1.5) % 2 ? 0.1 : 0.55));
    part(() => seg(hx - 3, hy - 2, hx - 10, hy - 6 + ear * 2, 2.8, 1, [0.4, 1]));
    line(hx - 4, hy - 2.4, hx - 8, hy - 5 + ear * 2, B, 0.9);
    part(() => {
      ell(hx, hy, 5, 4.6, [0.45, 1.05]);
      seg(hx + 1, hy, hx + 8, hy + 2 + chew * 0.5, 3.6, 2, [0.5, 1]);
    });
    ell(hx + 1.6, hy - 0.6, 2.8, 2.4, W);
    ell(hx + 1.8, hy - 0.6, 1.3, 1.6, B);
    ell(hx + 1.3, hy - 1.3, 0.5, 0.5, W);
    ell(hx + 7, hy + 3 + chew, 2, 1.2, W);
    ell(hx + 9, hy + 1.2, 0.9, 0.9, B);
    line(hx + 5.4, hy + 3.8 + chew * 0.6, hx + 8.4, hy + 3.4 + chew * 0.6, B, 0.6);
    part(() => ell(hx + 10, hy + 4.4 + chew, 2.6, 1.8, [0.3, 1]));
    const p = f / N;
    const fx = 49 + Math.sin(p * 10) * 3, fy = 30 + p * 28;
    part(() => ell(fx, fy, 1.7, 1, [0.3, 0.9]));
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return gerenuk_mono;
},
function(){
const red_eyed_frog_mono = (() => {
  // アカメアマガエル　1bit 12fps 48コマ
  const K = 2.25, CX = 34, CY = 35;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => seg(7, 62, 20, 50, 2.4, 2, [0.2, 0.8]));
    part(() => poly([[14, 55], [10, 40], [16, 24], [30, 13], [46, 9], [62, 6], [60, 24], [54, 42], [42, 54], [28, 58]],
      (x, y, l) => hash(x * 1.2, y * 1.2) > 0.9 ? 0.65 : 0.7 + l * 0.45));
    path([[16, 53], [34, 34], [59, 9]], 1, 0.5, B);
    for (const [x, y, dx, dy] of [[24, 45, -11, -5], [24, 45, 5, 10], [36, 32, -8, -12], [36, 32, 14, 3], [48, 20, -5, -8], [48, 20, 9, 3]]) {
      line(x, y, x + dx, y + dy, B, 0.7);
    }
    const breathe = (Math.sin(ph * 3) + 1) / 2;
    const skin = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
    const toes = (s, x0, y0, list) => {
      for (const [dx, dy] of list) {
        part(() => {
          seg(34 + s * x0, y0, 34 + s * dx, dy, 1.5, 1.2, [0.65, 1.2]);
          ell(34 + s * dx, dy, 2.2, 2, [0.7, 1.35]);
        });
      }
    };
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 11, 43, 34 + s * 22, 39, 5.4, 4.2, skin(0.05, 0.6));
        seg(34 + s * 22, 40, 34 + s * 16, 52, 3.8, 2.8, skin(0.05, 0.55));
      });
      part(() => seg(34 + s * 17, 45, 34 + s * 12, 48, 2.2, 2.2, [0.4, 1]));
      toes(s, 16, 52, [[24, 56], [19, 59], [13, 58]]);
    }
    part(() => ell(34, 40, 14, 13, skin(0.05, 0.7)));
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) seg(34 + s * 13, 36 + k * 5, 34 + s * 8, 38 + k * 5, 1.2, 0.8, W);
    }
    part(() => ell(34, 45, 8.4, 7.6, [0.72, 1.4]));
    part(() => ell(34, 29, 18, 11, skin(0.1, 0.75)));
    const th = 3.4 + breathe * 3.2;
    part(() => ell(34, 37 + th * 0.4, 6 + breathe * 3, th, [0.75, 1.4]));
    path([[19, 31], [25, 35], [34, 36], [43, 35], [49, 31]], 0.6, 0.6, B);
    ell(31, 27, 0.8, 0.8, B); ell(37, 27, 0.8, 0.8, B);
    const d = f % 24;
    const lid = d === 18 || d === 22 ? 0.5 : d >= 19 && d <= 21 ? 1 : 0;
    for (const s of [-1, 1]) {
      const ex = 34 + s * 13, ey = 21;
      part(() => ell(ex, ey, 8.6, 8.4, skin(0.15, 0.9)));
      part(() => ell(ex, ey, 6.4, 6.4, (x, y) => {
        const r = Math.sqrt((x - ex) * (x - ex) + (y - ey) * (y - ey));
        return r > 5.2 ? 0.12 : 0.36 + (y - ey) * 0.035 + (Math.sin(Math.atan2(y - ey, x - ex) * 14) > 0.5 ? 0.14 : 0);
      }));
      const lx = Math.sin(ph);
      ell(ex + lx, ey, 1.5, 5, B);
      ell(ex - 2.8, ey - 2.4, 1.6, 1.6, W);
      ell(ex + 3, ey + 3, 0.8, 0.8, W);
      if (lid) {
        const edge = ey - 7 + lid * 14;
        area(ex - 6.6, ey - 6.6, ex + 6.6, Math.min(edge, ey + 6.6), (x, y) => {
          const nx = x - ex, ny = y - ey;
          if (nx * nx + ny * ny > 43) return null;
          return y > edge - 1.2 ? B : nx + ny < -3 ? 0.9 : 0.55;
        });
        if (lid === 1) path([[ex - 5, ey + 1.4], [ex, ey + 2.8], [ex + 5, ey + 1.4]], 0.6, 0.6, B);
      }
    }
    for (const s of [-1, 1]) {
      part(() => seg(34 + s * 13, 36, 34 + s * 10, 50, 3.6, 2.8, skin(0.15, 0.8)));
      toes(s, 10, 50, [[15, 53], [10, 57], [5, 54]]);
    }
    part(() => ell(52, 18 + Math.sin(ph), 2.1, 2.5, [0.7, 1.4]));
    ell(51.4, 17.2 + Math.sin(ph), 0.6, 0.6, W);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return red_eyed_frog_mono;
},
function(){
const pistol_shrimp_mono = (() => {
  // テッポウエビ　1bit 12fps 48コマ
  const K = 2.3, CX = 33.5, CY = 34;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    const phase = f % 24;
    const open = phase < 12 ? Math.min(1, phase / 8) : 0;
    const snap = phase >= 12 ? (phase - 12) / 12 : -1;
    const bob = Math.sin(ph * 2);
    // 赤縞
    const striped = (lo, hi) => (x, y, l) => {
      const v = lo + (hi - lo) * l;
      return Math.sin((x + y * 0.35) * 1.35) > 0.25 ? v - 0.38 : v + 0.18;
    };
    part(() => ell(25, 59, 20, 3.8, (x, y, l) => hash(x * 1.3, y * 1.3) > 0.8 ? 0.2 : 0.75 + l * 0.3));
    for (const [a, b, c] of [[[30, 33 + bob], [30, 6], [8, 9 + Math.sin(ph) * 3]], [[32, 33 + bob], [44, 12], [56, 10 - Math.sin(ph) * 3]]]) {
      part(() => path(bez(a, b, c, 14), 0.3, 0.1, B));
    }
    for (let k = 0; k < 5; k++) {
      const x = 14 + k * 5, w = Math.sin(ph * 4 + k * 1.3);
      part(() => path([[x + 2, 45 + bob], [x - 1 + w, 52 + bob], [x + 1 + w, 57]], 1.5, 0.9, [0.45, 1]));
    }
    for (const [ex, ey] of [[8, 51], [9, 56], [15, 58]]) {
      part(() => seg(13, 48 + bob, ex, ey, 2, 3.6, [0.25, 0.95]));
      line(12, 49 + bob, ex, ey, W, 0.8);
    }
    const segs = [[14, 46, 5.6], [17, 41, 6.6], [22, 37, 7.6], [28, 37, 8.6]];
    for (const [x, y, r] of segs) part(() => ell(x, y + bob, r, r * 0.95, striped(0.25, 1)));
    part(() => {
      ell(33, 39 + bob, 9, 8, striped(0.3, 1.05));
      poly([[36, 32 + bob], [47, 33 + bob], [40, 38 + bob]], [0.4, 0.9]);
    });
    path(bez([29, 34 + bob], [34, 39], [31, 46 + bob], 6), 0.6, 0.6, B);
    part(() => ell(40, 33 + bob, 3, 3, B));
    ell(39.2, 32 + bob, 0.9, 0.9, W);
    part(() => {
      path([[33, 44 + bob], [36, 53], [42, 54]], 2, 1.6, [0.3, 0.9]);
      seg(42, 54, 49, 52, 2.4, 0.8, [0.5, 1.1]);
      seg(42, 55, 48, 57, 1.8, 0.7, [0.3, 0.85]);
    });
    part(() => path([[35, 43 + bob], [37, 48], [40, 46]], 3, 3, [0.3, 0.9]));
    const gap = open * 6;
    part(() => seg(43, 47, 56, 49 + gap * 0.2, 4.4, 1.2, striped(0.15, 0.85)));
    part(() => {
      seg(42, 43, 51, 40 - gap * 0.6, 6.4, 5, striped(0.3, 1.1));
      seg(51, 40 - gap * 0.6, 58, 45 - gap * 1.5, 4.4, 1.2, [0.5, 1.2]);
    });
    line(44, 39 - gap * 0.3, 52, 37 - gap * 0.6, W, 1.2);
    for (const [x, y] of [[43, 44], [48, 41], [53, 41]]) ell(x, y - gap * 0.4, 0.8, 0.8, B);
    if (snap >= 0) {
      const cx = 57, cy = 46;
      if (snap < 0.25) spark(56, 47, 4);
      const r = 4 + snap * 14;
      if (snap < 0.75) {
        const arc = [];
        for (let k = -8; k <= 8; k++) {
          const a = -0.55 + k * 0.13;
          const x = cx - 4 + Math.cos(a) * r, y = cy - 6 + Math.sin(a) * r;
          if (x < 61) arc.push([x, y]);
        }
        if (arc.length > 1) part(() => path(arc, snap < 0.45 ? 1.1 : 0.6, snap < 0.45 ? 1.1 : 0.6, W));
      }
      for (const [dx, dy, br] of [[2, -13, 3], [3, -5, 2.4], [-5, -19, 2.2], [4, -23, 1.8]]) {
        const br2 = br * (1 - snap * 0.5);
        part(() => ell(cx + dx * snap, cy + dy * snap - 2, br2, br2, [0.75, 1.4]));
        ell(cx + dx * snap + br2 * 0.2, cy + dy * snap - 2 + br2 * 0.25, br2 * 0.3, br2 * 0.3, B);
      }
    } else {
      for (const [x, y, k] of [[55, 22, 0], [50, 14, 0.5]]) {
        const p = (f / 24 + k) % 1;
        part(() => ell(x + Math.sin(p * 7), y + 8 - p * 8, 1.8, 1.8, [0.75, 1.4]));
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return pistol_shrimp_mono;
},
function(){
const lantern_bug_mono = (() => {
  // 長鼻のビワハゴロモ　1bit 12fps 48コマ
  const K = 2.3, CX = 34, CY = 34;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    const open = clamp(0.5 - Math.cos(ph) * 0.85);
    part(() => rect(23, 6, 22, 56, (x, y) => {
      const u = (x - 23) / 22;
      return Math.sin(x * 2.1 + Math.sin(y * 0.35) * 2) > 0.65 ? 0.08 : 0.55 - u * 0.35 - (hash(x * 1.4, y * 0.7) > 0.9 ? 0.2 : 0);
    }));
    for (const [x, y, l] of [[26, 8, 12], [31, 45, 14], [40, 12, 9], [37, 52, 8], [27, 30, 10], [42, 36, 13]]) {
      path([[x, y], [x + 1, y + l / 2], [x, y + l]], 0.45, 0.45, B);
    }
    part(() => ell(24, 52, 3, 4, [0.5, 1.1]));
    part(() => ell(43, 9, 3, 3, [0.45, 1]));
    for (const s of [-1, 1]) {
      for (const leg of [[[4, 30], [12, 24], [15, 27]], [[4, 36], [13, 36], [15, 41]], [[4, 41], [11, 49], [12, 55]]]) {
        part(() => path(leg.map(([x, y]) => [34 + s * x, y]), 1.2, 1, [0, 0.35]));
      }
    }
    part(() => ell(34, 44, 5.4, 12, [0.35, 1]));
    for (let y = 38; y < 54; y += 4) line(30, y, 38, y, B, 0.9);
    const wing = (s, ang, len, wid, fn) => {
      const rx = 34 + s * 3, ry = 30;
      const ux = s * Math.sin(ang), uy = Math.cos(ang);
      const vx = s * Math.cos(ang), vy = -Math.sin(ang);
      const pt = (a, b) => [rx + ux * a * len + vx * b * wid, ry + uy * a * len + vy * b * wid];
      part(() => poly([pt(0, -0.15), pt(0.3, 0.75), pt(0.75, 1), pt(1, 0.45), pt(0.95, -0.35), pt(0.55, -0.65), pt(0.2, -0.45)], (x, y) => {
        const a = ((x - rx) * ux + (y - ry) * uy) / len, b = ((x - rx) * vx + (y - ry) * vy) / wid;
        return fn(a, b, x, y);
      }));
      return pt;
    };
    for (const s of [-1, 1]) {
      if (open > 0.08) {
        const pt = wing(s, 0.12 + open * 0.95, 25, 10 * (0.4 + open * 0.6), a => a > 0.82 ? 0.05 : a > 0.68 ? W : a > 0.3 ? 0.66 : 0.88);
        if (open > 0.35) {
          const e = pt(0.55, 0.15), k = open;
          part(() => ell(e[0], e[1], 5 * k, 5 * k, B));
          ell(e[0], e[1], 3.9 * k, 3.9 * k, W);
          ell(e[0], e[1], 2.4 * k, 2.4 * k, 0.45);
          ell(e[0], e[1], 1.3, 1.3, B);
          ell(e[0] - 0.8, e[1] - 0.8, 0.6, 0.6, W);
        }
      }
      wing(s, 0.04 + open * 1.9, 24 + open * 2, 8, (a, b, x, y) => {
        for (const [sa, sb] of [[0.3, 0.2], [0.55, -0.1], [0.62, 0.55], [0.82, 0.15]]) {
          const d = (a - sa) * (a - sa) * 36 + (b - sb) * (b - sb) * 5;
          if (d < 0.42) return W;
          if (d < 0.95) return B;
        }
        if (a > 0.88) return 0.9;
        const vein = Math.abs(((b - a * 0.3) * 5 % 1 + 1) % 1 - 0.5) < 0.1 || (a * 9 % 1) < 0.09;
        return vein ? 0.82 : b > 0.45 ? 0.42 : b > -0.1 ? 0.26 : 0.12;
      });
    }
    part(() => ell(34, 32, 6, 6.6, [0.2, 0.9]));
    part(() => ell(34, 24, 5.4, 4.6, [0.45, 1.05]));
    for (const s of [-1, 1]) {
      part(() => ell(34 + s * 5.5, 24, 2.8, 2.8, [0, 0.35]));
      ell(34 + s * 5.5 - 0.8, 23.2, 0.8, 0.8, W);
      part(() => path([[34 + s * 4, 27], [34 + s * 8, 28]], 1.2, 1, [0.5, 1.1]));
    }
    line(34, 28, 34, 37, B, 0.8);
    const nod = Math.sin(ph * 2) * 1.5;
    const snout = bez([34, 21], [31, 10], [43 + nod, 6], 10);
    part(() => path(snout, 3.2, 1.8, [0.15, 0.8]));
    path(snout.slice(1, 9).map(([x, y]) => [x - 0.9, y - 0.5]), 0.45, 0.4, W);
    part(() => ell(43 + nod, 6, 2, 2, [0.5, 1.2]));
    for (let k = 0; k < 4; k++) ell(33.6 + (k > 1 ? k - 1 : 0), 18 - k * 2.6, 0.7, 0.7, W);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return lantern_bug_mono;
},
function(){
const bun_cha_mono = (() => {
  // 炭火焼き肉のブンチャー　1bit 12fps 48コマ
  const K = 2.25, CX = 34.5, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => ell(19, 53, 14, 8.6, [0.55, 1.25]));
    part(() => ell(18, 50, 12.4, 6.4, [0.5, 0.95]));
    for (const [x, y, rx, ry] of [[10, 42, 5, 4], [16, 37, 4.6, 5], [23, 41, 5, 4], [13, 47, 5, 3.6], [8, 48, 3.6, 3]]) {
      part(() => ell(x, y, rx, ry, [0.08, 0.75]));
      line(x - 2.4, y + 2.4, x + 2.4, y - 2.4, W, 0.7);
      line(x, y, x - 1.8, y - 1, W, 0.5);
      line(x, y, x + 1, y + 1.8, W, 0.5);
    }
    part(() => ell(20, 49, 10, 6.4, [0.8, 1.45]));
    for (let k = 0; k < 4; k++) {
      path(bez([12, 46 + k * 2.6], [20, 41 + k * 3.4], [28, 48 + k * 2], 8), 0.35, 0.35, B);
    }
    part(() => {
      area(27, 40, 61, 62, (x, y) => {
        const nx = (x - 45) / 16, ny = (y - 42) / 19;
        if (y < 42 || nx * nx + ny * ny > 1) return null;
        if (y >= 48.5 && y < 53) {
          const z = Math.abs(((x / 4) % 1) - 0.5) * 4;
          return Math.abs(y - 49.8 - z) < 0.7 ? B : W;
        }
        return 0.42 - nx * 0.38 - ny * 0.2;
      });
    });
    part(() => rect(37, 60, 17, 3, [0.15, 0.7]));
    part(() => ell(45, 42, 16, 6.4, [0.65, 1.3]));
    ell(45, 42.5, 13.8, 4.8, B);
    ell(45, 43, 13, 4.2, (x, y) => (x + y * 2) % 7 < 1.2 && y > 43 ? 0.8 : 0.48);
    ell(40, 42, 4, 1.2, W);
    for (const [x, y, rx] of [[50, 40, 5], [40, 44, 4.4], [54, 44, 4], [47, 45, 4.4]]) {
      part(() => ell(x, y, rx, 3.2, [0.02, 0.55]));
      line(x - 2, y - 1.4, x, y + 1.4, B, 0.9);
      line(x + 1, y - 2, x + 3, y + 0.4, B, 0.9);
      ell(x - 2, y - 1.6, 0.8, 0.6, W);
    }
    ell(36.5, 41.5, 1.4, 1.2, W); ell(57, 42, 1.4, 1, W);
    const c = (1 - Math.cos(ph)) / 2;
    const dip = Math.max(0, (c - 0.6) / 0.4);
    const tx = 17 + c * 27, ty = 34 - Math.sin(c * Math.PI) * 13 + dip * 4;
    const bottom = c < 0.3 ? 47 : Math.min(43, ty + 17);
    for (let k = -2; k <= 2; k++) {
      part(() => path(bez([tx + k, ty], [tx + k * 2.6 + Math.sin(ph * 3 + k) * 2, (ty + bottom) / 2], [tx + k * 1.9, bottom - Math.abs(k)], 8), 0.9, 0.8, [0.85, 1.3]));
    }
    part(() => ell(tx, ty, 4, 2.6, [0.8, 1.4]));
    part(() => seg(tx - 2, ty + 1, tx + 14, ty - 14, 0.9, 1.5, [0.15, 0.75]));
    part(() => seg(tx + 2, ty + 2, tx + 17, ty - 10, 0.9, 1.5, [0.15, 0.75]));
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k * 0.5) % 1;
      const x = 53 + k * 5, y = 34 - p * 14;
      const s = [];
      for (let j = 0; j < 7; j++) {
        const sy = y - j;
        if (p < 0.85 && sy > 4) s.push([x + Math.sin((j + p * 12) * 0.9) * 1.6, sy]);
      }
      if (s.length > 1) part(() => path(s, 0.9, 0.5, W));
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return bun_cha_mono;
},
function(){
const feijoada_mono = (() => {
  // 黒豆煮込みフェイジョアーダ　1bit 12fps 48コマ
  const K = 2.25, CX = 34, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    for (const s of [-1, 1]) {
      part(() => path([[30 + s * 21, 34], [30 + s * 24, 35], [30 + s * 24, 40], [30 + s * 20, 42]], 2.4, 2.4, [0.15, 0.75]));
    }
    part(() => {
      area(6, 34, 54, 58, (x, y) => {
        const nx = (x - 30) / 23, ny = (y - 34) / 23;
        if (y < 34 || nx * nx + ny * ny > 1) return null;
        return 0.48 - nx * 0.42 - ny * 0.26 - (hash(x * 1.2, y * 1.2) > 0.92 ? 0.25 : 0);
      });
    });
    path([[10, 45], [18, 48], [30, 49], [42, 48], [50, 45]], 0.6, 0.6, B);
    for (let x = 14; x <= 46; x += 8) path([[x, 51], [x + 1.6, 53], [x + 3.2, 51]], 0.45, 0.45, W);
    part(() => ell(30, 34, 23, 9, [0.4, 1.15]));
    ell(30, 34.5, 19.5, 6.8, 0.08);
    for (let i = 0; i < 26; i++) {
      const x = 14 + (i * 13) % 33, y = 31 + (i * 5) % 9;
      if ((x - 30) * (x - 30) / 340 + (y - 34.5) * (y - 34.5) / 36 > 1) continue;
      ell(x, y, 2.4, 1.8, B);
      ell(x, y, 1.9, 1.3, [0, 0.45]);
      ell(x - 0.6, y - 0.4, 0.55, 0.45, W);
    }
    for (const [x, y] of [[20, 33], [34, 37], [40, 31], [27, 29]]) {
      part(() => ell(x, y, 4.2, 3, [0.25, 0.85]));
      ell(x, y - 0.4, 2.8, 1.8, (u, v) => hash(u * 1.3, v * 1.3) > 0.72 ? 1 : 0.55);
    }
    for (const [x, y, k] of [[27, 36, 0], [44, 35, 9], [15, 35, 17], [33, 31, 5]]) {
      const p = (f + k) % 24;
      if (p < 12) {
        const r = 1 + p * 0.2;
        part(() => ell(x, y - p * 0.1, r, r, [0.45, 1.2]));
        ell(x - r * 0.3, y - p * 0.1 - r * 0.35, r * 0.32, r * 0.32, W);
      } else if (p < 15) {
        const r = 2 + (p - 12) * 1.5;
        for (let a = 0; a < 6; a++) part(() => ell(x + Math.cos(a * TAU / 6) * r, y - 2 + Math.sin(a * TAU / 6) * r * 0.7, 0.6, 0.6, W));
      }
    }
    const orange = (x, y, r) => {
      part(() => ell(x, y, r, r, [0.15, 0.6]));
      ell(x, y, r - 1.2, r - 1.2, W);
      ell(x, y, r - 2.2, r - 2.2, [0.25, 0.7]);
      for (let a = 0; a < 6; a++) line(x, y, x + Math.cos(a * TAU / 6 + 0.3) * (r - 2), y + Math.sin(a * TAU / 6 + 0.3) * (r - 2), W, 0.8);
      ell(x, y, 0.9, 0.9, W);
    };
    orange(46, 28, 7.6);
    orange(53, 34, 5.8);
    part(() => poly([[39, 52], [60, 52], [57, 61], [43, 61]], [0.15, 0.8]));
    part(() => {
      ell(49.5, 51, 9, 6, [0.82, 1.45]);
      ell(46, 52, 5, 3.6, [0.8, 1.35]);
      ell(54, 52, 4.6, 3.6, [0.7, 1.2]);
    });
    for (const [x, y] of [[47, 49], [52, 47.6], [55, 50], [50, 52], [44, 52]]) line(x, y, x + 1.3, y - 0.8, B, 0.55);
    part(() => ell(53, 46.4, 3, 1.6, [0.05, 0.7]));
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1;
      const x = 14 + k * 9, y = 26 - p * 14;
      const s = [];
      for (let j = 0; j < 8; j++) {
        const sy = y - j;
        if (p < 0.85 && sy > 4) s.push([x + Math.sin((j + p * 14) * 0.8 + k) * 2, sy]);
      }
      if (s.length > 1) part(() => path(s, 1, 0.5, W));
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return feijoada_mono;
},
function(){
const alfajor_mono = (() => {
  // アルファホール　1bit 12fps 48コマ
  const K = 2.3, CX = 34, CY = 35;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph)) / 2;
    const crumbly = (lo, hi) => (x, y, l) => {
      const n = hash(x * 1.25, y * 1.25);
      return lo + (hi - lo) * l - (n > 0.88 ? 0.4 : 0) + (n < 0.08 ? 0.3 : 0);
    };
    const disc = (x, y, rx, ry) => {
      part(() => {
        ell(x, y + 4, rx, ry, crumbly(0.15, 0.7));
        rect(x - rx, y, rx * 2 + 1, 4, crumbly(0.2, 0.75));
      });
      part(() => ell(x, y, rx, ry, crumbly(0.45, 1.05)));
    };
    const sugar = (x, y, rx, ry) => {
      for (let k = 0; k < 34; k++) {
        const r = Math.sqrt((k + 0.5) / 34) * 0.82, a = k * 2.39996;
        ell(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, k % 4 === 0 ? 1.2 : 0.7, 0.65, W);
      }
    };
    const caramel = (x, y, rx, ry) => {
      part(() => {
        ell(x, y + 3.4, rx + 1, ry, [0, 0.35]);
        rect(x - rx - 1, y, rx * 2 + 3, 3, [0.02, 0.4]);
        ell(x, y, rx + 1, ry, [0.05, 0.4]);
        seg(x - rx * 0.5, y + ry, x - rx * 0.5, y + ry + 5 + pull * 2, 2.4, 2, [0.05, 0.4]);
      });
      line(x - rx + 2, y + ry + 1.4, x - 2, y + ry + 2.4, W, 1.1);
      line(x - rx * 0.5 - 0.6, y + ry + 3, x - rx * 0.5 - 0.6, y + ry + 4 + pull * 2, W, 0.8);
    };
    part(() => ell(34, 54, 27, 9, [0.45, 1.15]));
    part(() => ell(34, 53, 23, 6.4, [0.85, 1.05]));
    const gap = 1 + pull * 7;
    const lx = 33 - gap * 0.6, rx = 45 + gap * 0.6;
    const half = (cx, cy, side) => {
      const layer = (dy, rx, ry, th, fn) => part(() => {
        area(cx - rx, cy + dy - ry, cx + rx, cy + dy + ry + th, (x, y) => {
          const t = (x - cx) * side;
          const nx = (x - cx) / rx;
          if (t < Math.sin((y - cy) * 1.9) * 1.2 || nx * nx > 1) return null;
          const h = ry * Math.sqrt(1 - nx * nx), v = y - cy - dy;
          if (v < -h || v > h + th) return null;
          return fn(x, y, v, h);
        });
      });
      const cookie = (x, y, v, h) => crumbly(0, 1)(x, y, v > h - 1 ? 0.35 : v < -h + 2 ? 1 : 0.72);
      layer(9, 13, 4.4, 3, cookie);
      layer(5, 13.5, 4, 2, (x, y, v, h) => v > h ? B : v < -h + 2 ? W : 0.22);
      layer(0, 13, 5.4, 3, cookie);
      sugar(cx + side * 6, cy - 0.5, 6.5, 4);
    };
    half(lx - 1, 20, -1);
    half(rx - 1, 20, 1);
    for (const [dy, sag, r] of [[25, 3, 1.2], [28.4, 5, 0.9]]) {
      const a = lx - 1, b = rx - 1;
      part(() => path(bez([a, dy], [(a + b) / 2, dy + sag * (1.4 - pull)], [b, dy], 10), r, r, 0.2));
    }
    for (let k = 0; k < 4; k++) {
      const p = (f / 24 + k / 4) % 1;
      const x = 42 + k * 2.4 - 2 + Math.sin(k * 2 + p * 3) * 2, y = 34 + p * 16;
      part(() => ell(x, y, k % 2 ? 1.1 : 0.7, 0.8, 0.6));
    }
    disc(24, 49, 15, 6.6);
    caramel(24, 41, 14, 6);
    disc(24, 36, 15, 7);
    sugar(24, 36, 14, 6);
    if (f % 16 < 6) spark(10, 26, f % 16 < 3 ? 2.2 : 1.2);
    if ((f + 8) % 16 < 6) spark(53, 45, (f + 8) % 16 < 3 ? 2.2 : 1.2);
    for (let k = 0; k < 7; k++) {
      const p = (f / 48 + k / 7) % 1;
      const x = 10 + (k * 11) % 28, y = 12 + p * 17;
      part(() => ell(x, y, 0.6, 0.6, W));
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return alfajor_mono;
},
function(){
const shingen_mochi_mono = (() => {
  // きな粉の信玄風もち　1bit 12fps 48コマ
  const K = 2.3, CX = 31.5, CY = 37;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => poly([[7, 41], [24, 33], [52, 36], [52, 40], [37, 47], [7, 46]], [0.2, 0.7]));
    part(() => poly([[10, 42], [25, 35], [49, 38], [36, 45]], 0.14));
    // きな粉の粒
    const kinako = base => (x, y) => {
      const n = hash(x * 1.3, y * 1.3);
      return n > 0.84 ? base - 0.4 : n < 0.1 ? base + 0.3 : base;
    };
    const cube = (x, y, s) => {
      part(() => poly([[x - s, y - 3], [x + s - 2, y - 1], [x + s - 2, y + s], [x - s, y + s - 2]], kinako(0.68)));
      part(() => poly([[x + s - 2, y - 1], [x + s + 2, y - 4], [x + s + 2, y + s - 3], [x + s - 2, y + s]], kinako(0.4)));
      part(() => poly([[x - s, y - 3], [x - s + 5, y - 6], [x + s + 2, y - 4], [x + s - 2, y - 1]], kinako(0.93)));
    };
    cube(31, 34, 7);
    cube(18, 40, 7);
    cube(36, 42, 7);
    part(() => poly([[7, 44], [37, 49], [37, 61], [10, 56]], [0.55, 1.2]));
    part(() => poly([[37, 49], [52, 40], [50, 52], [37, 61]], [0.15, 0.6]));
    line(8, 45.4, 36, 50.4, W, 0.9);
    for (const [x, y] of [[17, 52], [27, 54]]) {
      for (let a = 0; a < 5; a++) ell(x + Math.cos(a * TAU / 5 - 1.57) * 2.5, y + Math.sin(a * TAU / 5 - 1.57) * 2.5, 1.4, 1.4, B);
      ell(x, y, 0.8, 0.8, B);
    }
    for (let k = 0; k < 9; k++) {
      const x = 12 + (k * 23) % 40, y = 60 + (k * 3) % 3;
      if (x > 40) continue;
      part(() => ell(x, y, 0.8, 0.6, 0.55));
    }
    const tilt = Math.sin(ph) * 0.1;
    const mouth = [35, 21];
    const ang = 0.62 - tilt;
    const R = (d, w) => [mouth[0] + Math.cos(-ang) * d - Math.sin(-ang) * w, mouth[1] + Math.sin(-ang) * d + Math.cos(-ang) * w];
    part(() => poly([R(4, -3.6), R(8, -7), R(20, -7), R(23, -4), R(23, 4), R(20, 7), R(8, 7), R(4, 3.6)], [0.75, 1.3]));
    part(() => poly([R(6, -1), R(10, -5), R(20, -5), R(21, 3), R(18, 5), R(8, 5), R(6, 3)], [0, 0.35]));
    part(() => poly([R(0, -3.4), R(6, -3.4), R(6, 3.4), R(0, 3.4)], [0.55, 1.2]));
    part(() => seg(R(0, -4)[0], R(0, -4)[1], R(0, 4)[0], R(0, 4)[1], 1.4, 1.4, [0.4, 1.3]));
    part(() => poly([R(11, -4.4), R(18, -4.4), R(18, 4.4), R(11, 4.4)], [0.7, 1.15]));
    const lf = R(14.5, 0);
    ell(lf[0], lf[1], 2.8, 2.8, B);
    ell(lf[0], lf[1], 1.2, 1.2, W);
    const hl = R(8.4, -5.6), hl2 = R(20, -5.6);
    line(hl[0], hl[1], hl2[0], hl2[1], W, 1);
    const sx = R(0, 3)[0], sy = R(0, 3)[1];
    const wob = Math.sin(ph * 4) * 1.2;
    const pour = bez([sx, sy], [30 + wob, 25], [31 - wob * 0.5, 30], 10);
    part(() => path(pour, 1.6, 1.1, [0, 0.3]));
    path(pour.slice(1, 8).map(([x, y]) => [x - 0.4, y - 0.4]), 0.35, 0.35, W);
    // 黒蜜の渦
    const n = 24 + Math.floor((1 - Math.cos(ph)) / 2 * 14);
    const sp = [];
    for (let i = 0; i <= n; i++) {
      const a = i * 0.34 + 0.2, r = 1 + i * 0.22;
      sp.push([31 + Math.cos(a) * r, 30.5 + Math.sin(a) * r * 0.55]);
    }
    part(() => path(sp, 1, 1, B));
    ell(31, 30.5, 2.6, 1.8, B);
    ell(30.2, 30, 0.8, 0.6, W);
    for (const [x, y, len] of [[26, 33, 5], [37, 31, 4]]) {
      const l = len + Math.sin(ph + x);
      part(() => { line(x, y, x, y + l, B, 1); ell(x, y + l + 1, 1.3, 1.6, B); });
    }
    const glide = Math.floor(f / 2) % (sp.length - 1);
    ell(sp[glide][0], sp[glide][1], 0.8, 0.8, W);
    part(() => seg(17, 40, 9, 22, 0.9, 1.1, [0.6, 1.3]));
    part(() => ell(9, 22, 2, 2, [0.2, 1]));
    if (f % 24 < 6) spark(27, 28, f % 24 < 3 ? 2.2 : 1.2);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return shingen_mochi_mono;
},
function(){
const couscous_plate_mono = (() => {
  // 野菜のクスクス　1bit 12fps 48コマ
  const K = 2.25, CX = 34, CY = 35;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => ell(34, 50, 27.5, 11.4, [0.15, 0.7]));
    part(() => ell(34, 49, 23.2, 8, [0.75, 1.15]));
    for (let k = 0; k < 16; k++) {
      const a = k * TAU / 16;
      ell(34 + Math.cos(a) * 25.4, 50 + Math.sin(a) * 9.9, 1, 0.9, W);
    }
    part(() => {
      area(11, 24, 57, 57, (x, y) => {
        const nx = (x - 34) / 22;
        const topY = 26 + nx * nx * 22 + Math.sin(x * 1.3);
        const botY = 50 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6;
        if (Math.abs(nx) > 1 || y < topY || y > botY) return null;
        const v = 0.84 - nx * 0.22 - (y - 30) * 0.008;
        const n = hash(x * 1.15, y * 1.15);
        return n > 0.77 ? v - 0.5 : n < 0.22 ? 1 : v;
      });
    });
    part(() => poly([[13, 40], [19, 31], [28, 33], [30, 44], [18, 47]], [0.25, 0.85]));
    part(() => path([[13, 40], [19, 31], [28, 33]], 1.8, 1.8, [0, 0.4]));
    line(19, 36, 23, 44, W, 0.8); line(25, 37, 27, 42, W, 0.8);
    part(() => seg(30, 34, 54, 46, 5.4, 2.4, [0.1, 0.72]));
    for (const k of [0.2, 0.45, 0.7]) {
      const x = 30 + 24 * k, y = 34 + 12 * k;
      line(x + 1.4, y - 3.4, x - 0.6, y + 1, B, 0.7);
    }
    part(() => ell(29, 34, 3, 3.4, [0, 0.55]));
    part(() => ell(44, 49, 6, 4.6, [0, 0.4]));
    ell(44, 49, 4, 3, [0.8, 1.2]);
    for (const [x, y] of [[43, 48], [45, 50], [46, 48]]) ell(x, y, 0.6, 0.6, B);
    for (const [x, y] of [[24, 48], [31, 51], [37, 45], [54, 52], [15, 51], [39, 53], [49, 40]]) {
      part(() => ell(x, y, 3.2, 2.9, [0.35, 1.25]));
      path([[x - 0.4, y - 2.2], [x + 0.6, y - 0.4], [x + 2, y - 0.2]], 0.3, 0.3, B);
    }
    for (const [x, y] of [[27, 28], [38, 30], [33, 42]]) {
      part(() => {
        ell(x, y, 2.6, 1.6, [0, 0.55]);
        ell(x + 2, y - 2, 1.6, 1.8, [0.05, 0.6]);
      });
      line(x - 1.4, y + 0.4, x + 1.4, y - 0.4, W, 0.5);
    }
    const sway = Math.sin(ph) * 3;
    const lx = 44 + sway, ly = 14 + Math.cos(ph);
    part(() => seg(lx + 4, ly - 1, 57, 7, 1.6, 1.8, [0.3, 1]));
    const flow = Math.sin(ph * 4);
    const pour = bez([lx - 7, ly + 1], [lx - 13 + flow, ly + 6], [lx - 11, 30], 10);
    part(() => path(pour, 1.8, 1.3, [0.25, 0.75]));
    path(pour.slice(1, 9).map(([x, y]) => [x - 0.5, y]), 0.35, 0.35, W);
    part(() => ell(lx, ly + 1, 8, 5.4, [0.1, 0.85]));
    ell(lx - 1, ly - 0.6, 6.2, 2.5, B);
    ell(lx - 1, ly - 0.4, 5.4, 1.9, 0.45);
    ell(lx - 3, ly - 0.8, 1.6, 0.6, W);
    for (let k = 0; k < 6; k++) {
      const p = (f / 12 + k / 6) % 1;
      const s = k % 2 ? 1 : -1;
      part(() => ell(lx - 11 + s * p * (4 + k % 3 * 2), 29 - Math.sin(p * Math.PI) * 4 + p * 3, 0.7, 0.8, 0.7));
    }
    [[22, 36], [42, 33], [33, 38], [18, 49], [49, 46], [36, 27]].forEach(([x, y], k) => {
      const p = (f + k * 8) % 24;
      if (p < 6) spark(x, y, p === 2 || p === 3 ? 2.2 : 1.2);
    });
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return couscous_plate_mono;
},
function(){
const holter_monitor_mono = (() => {
  // ホルター心電計　1bit 12fps 48コマ
  const K = 2.25, CX = 34, CY = 34.5;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const beat = f % 16;
    const on = beat < 4;
    part(() => rect(7, 50, 55, 7, (x, y) => Math.floor(x * 1.1 + y * 1.1) % 3 === 0 ? 0.1 : 0.45));
    for (let x = 10; x < 60; x += 4) line(x, 53, x + 1.4, 53, W, 0.8);
    const leads = [
      { e: [11, 30], c: [8, 47], o: [23, 37], col: 0.15 },
      { e: [16, 15], c: [27, 27], o: [28, 34], col: W },
      { e: [34, 10], c: [27, 20], o: [34, 34], col: 0.55 },
      { e: [52, 15], c: [40, 27], o: [40, 34], col: 0.3 },
      { e: [57, 30], c: [60, 47], o: [45, 37], col: 0.78 }
    ];
    leads.forEach((l, i) => {
      const sw = Math.sin(f * TAU / 24 + i * 1.3) * 1.5;
      const p = bez(l.o, [l.c[0] + sw, l.c[1]], [l.e[0], l.e[1] + 3], 14);
      part(() => path(p, 1.3, 1.3, l.col));
      if (beat < 12) {
        const at = p[Math.min(14, Math.floor(beat * 1.2))];
        part(() => ell(at[0], at[1], 1.7, 1.7, W));
      }
    });
    leads.forEach((l) => {
      const [x, y] = l.e;
      part(() => ell(x, y, 6, 6, [0.6, 1.35]));
      part(() => ell(x, y, 3.2, 3.2, l.col === W ? 0.9 : l.col));
      ell(x - 1, y - 1, 0.8, 0.8, W);
      part(() => ell(x, y + 4.4, 1.6, 1.8, [0.05, 0.5]));
    });
    part(() => poly([[19, 34], [21, 32], [47, 32], [49, 34], [49, 59], [47, 61], [21, 61], [19, 59]], [0.55, 1.2]));
    for (const x of [23, 28, 34, 40, 45]) part(() => rect(x - 1, 31, 3, 3, [0.05, 0.5]));
    part(() => rect(21.6, 36.6, 25, 16, B));
    rect(23, 38, 22, 13, (x, y) => ((x - 26 + 50) % 5 < 0.45 || Math.abs(y - 44) < 0.25) && hash(x * 2.3, y * 2.3) > 0.45 ? 1 : 0);
    const wave = [0, 0, 0, -1, -2, -1, 0, 0, 2, -6, 4, 0, 0, -2, -2, -1];
    const pts = [];
    for (let x = 23; x < 45; x++) pts.push([x, 45 + wave[(x + f) % 16]]);
    path(pts, 0.55, 0.55, W);
    const head = pts[pts.length - 1];
    ell(head[0], head[1], 1.1, 1.1, W);
    part(() => ell(26, 56, 3, 3, [0.05, 0.6]));
    part(() => rect(31, 54, 7, 4, [0.2, 0.75]));
    part(() => ell(43, 56, 3.4, 3.4, on ? W : 0.2));
    if (on) {
      const r = beat < 2 ? 4 : 4.3;
      for (let a = 0; a < 8; a++) {
        const c = Math.cos(a * TAU / 8), s = Math.sin(a * TAU / 8);
        line(43 + c * r, 56 + s * r, 43 + c * (r + 0.7), 56 + s * (r + 0.7), B, 0.8);
      }
    } else ell(42.2, 55.2, 0.8, 0.8, W);
    line(21, 35, 21, 57, W, 0.9);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return holter_monitor_mono;
}
]);
