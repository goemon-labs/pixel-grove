window.pixelBatch("5181-mono",[
function(){
const menpo_mask_mono = (() => {
  // 武者の面頬　1bit 12fps 48コマ
  const K = 2.25, CX = 34, CY = 33;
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
    const gx = -6 + (f % 48) * 2;
    const iron = (lo, hi) => (x, y, l) => {
      const d = x - gx - (60 - y) / 3;
      return lo + (hi - lo) * l + (d > 0 && d < 3.5 ? (d > 1 && d < 2.4 ? 0.65 : 0.3) : 0);
    };
    for (let k = 2; k >= 0; k--) {
      const y = 41 + k * 6, hw = 15 + k * 3;
      part(() => {
        poly([[34 - hw, y], [34 + hw, y], [34 + hw + 2, y + 7], [34 - hw - 2, y + 7]], iron(0.1, 0.7));
        rect(34 - hw, y, hw * 2 + 1, 2, [0.7, 1.25]);
      });
      for (let x = 34 - hw + 3; x <= 34 + hw - 3; x += 5) {
        line(x, y + 3, x + 1.4, y + 4.6, W, 1);
        line(x + 1.4, y + 3, x, y + 4.6, B, 1);
      }
    }
    part(() => {
      path([[15, 22], [9, 30], [10, 40]], 1.6, 1.6, [0.5, 1.2]);
      path([[53, 22], [59, 30], [58, 40]], 1.6, 1.6, [0.4, 1.1]);
    });
    part(() => poly([[13, 16], [18, 14], [24, 19], [30, 18], [32, 15], [36, 15], [38, 18], [44, 19], [50, 14], [55, 16], [54, 29], [50, 38], [42, 46], [26, 46], [18, 38], [14, 29]], iron(0, 0.62)));
    path([[16, 16], [19, 16], [24, 20], [30, 20]], 0.6, 0.6, W);
    path([[38, 20], [44, 20], [49, 16], [52, 16]], 0.6, 0.6, W);
    part(() => poly([[32, 17], [36, 17], [38, 22], [42, 26], [39, 28], [34, 26], [29, 28], [26, 26], [30, 22]], iron(0.15, 0.95)));
    ell(30.5, 26.4, 1.3, 0.8, B); ell(37.5, 26.4, 1.3, 0.8, B);
    line(33, 18, 33, 23, W, 0.9);
    path(bez([18, 21], [25, 23], [22, 31], 6), 0.7, 0.45, W);
    path(bez([50, 21], [43, 23], [46, 31], 6), 0.7, 0.45, W);
    path(bez([17, 29], [21, 32], [19, 37], 6), 0.5, 0.35, W);
    path(bez([51, 29], [47, 32], [49, 37], 6), 0.5, 0.35, W);
    for (const x of [17, 51]) part(() => ell(x, 25, 1.6, 1.6, [0.6, 1.4]));
    part(() => poly([[23, 33], [28, 31], [34, 32], [40, 31], [45, 33], [42, 40], [34, 42], [26, 40]], B));
    for (let x = 29; x <= 39; x += 3.4) {
      rect(x - 1, 33, 2.4, 2.4, W);
      rect(x - 1, 38.6, 2.4, 2.4, W);
    }
    poly([[25, 33], [29, 33], [27, 39]], W);
    poly([[39, 33], [43, 33], [41, 39]], W);
    poly([[28, 41], [31, 41], [29.4, 36.5]], W);
    poly([[37, 41], [40, 41], [38.6, 36.5]], W);
    const q = Math.sin(ph * 2);
    for (const s of [-1, 1]) {
      part(() => path(bez([34 + s * 2, 30], [34 + s * 11, 28], [34 + s * 14, 39 + q], 9), 2, 0.6, [0.8, 1.4]));
      path(bez([34 + s * 3, 30], [34 + s * 10, 29], [34 + s * 13, 37 + q], 7), 0.3, 0.3, B);
    }
    part(() => poly([[29, 43], [39, 43], [37, 48], [34, 52.5], [31, 48]], [0.75, 1.35]));
    line(32, 44, 33, 49, B, 0.6);
    line(36, 44, 35, 49, B, 0.6);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const p = ((f + (s > 0 ? 6 : 0)) / 24 + k * 0.5) % 1;
        const x = 34 + s * (18 + p * 8), y = 37 - p * 9;
        const r = 0.8 + Math.sin(p * Math.PI) * 2.6;
        if (p < 0.9) part(() => {
          ell(x, y, r, r * 0.8, [0.75, 1.4]);
          ell(x + s * r * 0.8, y - 1, r * 0.6, r * 0.55, [0.8, 1.3]);
        });
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return menpo_mask_mono;
},
function(){
const talos_giant_mono = (() => {
  // 青銅の番人タロス　1bit 12fps 48コマ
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
    const u = f / N;
    const lift = u < 0.4 ? Math.sin(u / 0.4 * Math.PI) * 5 : 0;
    const shake = u >= 0.4 && u < 0.52 ? (f % 2) * 0.7 : 0;
    const b = shake + (u >= 0.4 ? 0 : -lift / 4);
    // 緑青のまだら
    const bronze = (lo, hi) => (x, y, l) => {
      const v = lo + (hi - lo) * l;
      const n = hash(x / 2.2 + 7, (y - b) / 2.2);
      return n > 0.87 ? (hash(x * 1.4, y * 1.4) > 0.5 ? 1 : v + 0.35) : n < 0.07 ? v - 0.35 : v;
    };
    part(() => {
      seg(28, 44 + b, 23, 52, 5, 4.4, bronze(0.1, 0.85));
      seg(23, 52, 22, 59, 4.4, 4, bronze(0.1, 0.8));
    });
    part(() => poly([[14, 62], [17, 57], [27, 57], [28, 62]], bronze(0.3, 1)));
    part(() => {
      seg(40, 44 + b, 45 + lift * 0.3, 52 - lift, 5, 4.4, bronze(0.05, 0.7));
      seg(45 + lift * 0.3, 52 - lift, 46, 59 - lift, 4.4, 4, bronze(0.05, 0.65));
    });
    part(() => poly([[41, 62 - lift], [42, 57 - lift], [52, 57 - lift], [55, 62 - lift]], bronze(0.2, 0.85)));
    part(() => poly([[19, 28 + b], [49, 28 + b], [46, 39 + b], [43, 44 + b], [25, 44 + b], [22, 39 + b]], bronze(0, 0.6)));
    part(() => poly([[25, 43 + b], [43, 43 + b], [45, 48 + b], [34, 50 + b], [23, 48 + b]], bronze(0.2, 0.9)));
    line(29, 45 + b, 29, 48 + b, B, 0.9);
    line(39, 45 + b, 39, 48 + b, B, 0.9);
    const hot = (Math.sin(ph * 3) + 1) / 2;
    const crack = [[34, 30], [32, 34], [35, 37], [33, 40], [34, 43]];
    const glow = (pts, w) => {
      for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1] + b, pts[i + 1][0], pts[i + 1][1] + b, B, w + 1.8);
      for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1] + b, pts[i + 1][0], pts[i + 1][1] + b, W, w);
    };
    glow(crack, 0.8 + hot * 1.6);
    glow([[32, 34], [26, 35]], 0.5 + hot * 0.8);
    glow([[35, 37], [42, 36]], 0.5 + hot * 0.8);
    if (hot > 0.6) {
      ell(34, 36.5 + b, 2.6, 3, W);
      for (let a = 0; a < 8; a++) {
        const c = Math.cos(a * TAU / 8), s = Math.sin(a * TAU / 8);
        line(34 + c * 4.6, 36.5 + b + s * 5, 34 + c * 6, 36.5 + b + s * 6.4, W, 0.9);
      }
    }
    part(() => poly([[14, 16 + b], [17, 9 + b], [27, 6 + b], [40, 7 + b], [51, 10 + b], [55, 17 + b], [47, 23 + b], [30, 24 + b], [20, 22 + b]],
      (x, y, l) => 0.35 + l * 0.85 - (hash(x * 1.1, (y - b) * 1.1) > 0.9 ? 0.45 : 0)));
    for (const [x0, y0, x1, y1] of [[27, 7, 31, 13], [31, 13, 29, 18], [31, 13, 37, 15], [44, 9, 42, 15], [42, 15, 47, 19]]) line(x0, y0 + b, x1, y1 + b, B, 0.8);
    for (const s of [-1, 1]) {
      part(() => seg(34 + s * 15, 31 + b, 34 + s * 23, 27 + b, 4.6, 3.8, bronze(0.15, s < 0 ? 1 : 0.8)));
      part(() => seg(34 + s * 23, 27 + b, 34 + s * 19, 17 + b, 3.6, 3.4, bronze(0.15, s < 0 ? 1 : 0.8)));
      part(() => ell(34 + s * 19, 17 + b, 4.4, 4, bronze(0.35, 1.15)));
      part(() => ell(34 + s * 15, 31 + b, 5.6, 5, bronze(0.1, 1.1)));
      ell(34 + s * 15, 31 + b, 1.3, 1.3, B);
    }
    part(() => {
      ell(34, 24 + b, 7, 6.6, bronze(0.3, 1.1));
      rect(29, 27 + b, 11, 4, bronze(0.25, 0.9));
    });
    part(() => poly([[32, 14 + b], [36, 14 + b], [37, 21 + b], [31, 21 + b]], bronze(0.35, 1.15)));
    rect(28.6, 23.5 + b, 11.8, 3.2, B);
    rect(30, 24.2 + b, 3, 1.8, W);
    rect(36, 24.2 + b, 3, 1.8, W);
    line(34, 27 + b, 34, 30 + b, B, 0.9);
    if (u >= 0.4 && u < 0.62) {
      const p = (u - 0.4) / 0.22;
      for (const [x, s] of [[41, -1], [55, 1]]) {
        const r = 3.6 - p * 2;
        part(() => ell(x + s * p * 5, 60.5 - p * 4, r, r * 0.8, [0.8, 1.3]));
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return talos_giant_mono;
},
function(){
const mokumokuren_mono = (() => {
  // 目だらけ障子の目目連　1bit 12fps 48コマ
  const K = 2.3, CX = 34.5, CY = 34.5;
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
    part(() => rect(12, 9, 45, 47, (x, y, l) => hash(x * 1.3, y * 1.3) > 0.93 ? 0.55 : 0.8 + l * 0.3));
    const wood = (x, y, l) => 0.05 + l * 0.55 - (Math.sin(x * 2.4 + Math.sin(y * 0.7) * 2) > 0.8 ? 0.15 : 0);
    part(() => {
      rect(9, 6, 51, 4, wood);
      rect(9, 55, 51, 5, wood);
      rect(9, 6, 4, 54, wood);
      rect(56, 6, 4, 54, wood);
    });
    for (const x of [27, 42]) part(() => rect(x, 10, 2, 45, [0.15, 0.5]));
    for (const y of [21, 32, 43]) part(() => rect(13, y, 43, 2, [0.15, 0.5]));
    part(() => {
      rect(10, 60, 9, 3, [0.05, 0.45]);
      rect(50, 60, 9, 3, [0.05, 0.45]);
    });
    part(() => poly([[29, 46], [34, 44], [36, 48], [41, 46], [39, 51], [41, 54], [34, 52], [30, 54], [32, 50]], B));
    part(() => poly([[45, 10], [55, 10], [55, 18], [51, 14], [49, 17], [48, 12]], B));
    part(() => poly([[13, 45], [18, 47], [15, 50], [19, 54], [13, 54]], B));
    part(() => poly([[36, 46], [40, 47], [37, 50]], 0.85));
    const eyes = [
      [20, 15, 6, 4.6, 6, 0.3], [35, 27, 6.4, 5, 22, 0.55], [49, 27, 4.6, 3.8, 34, 0.3],
      [20, 38, 5, 4, 40, 0.55], [49, 49, 6, 4.4, 14, 0.3], [35, 15, 4, 3.2, 30, 0.45],
      [20, 27, 3.4, 2.6, 2, 0.45], [49, 38, 5.4, 4, 44, 0.55], [35, 38, 3.6, 2.8, 18, 0.3], [23, 50, 3.6, 2.8, 26, 0.45]
    ];
    const lx = Math.sin(ph) * 1.6, ly = Math.sin(ph * 2) * 0.8;
    eyes.forEach(([x, y, rx, ry, at, iris], n) => {
      const d = (f - at + N) % N;
      const open = d === 0 || d === 4 ? 0.55 : d >= 1 && d <= 3 ? 0 : 1;
      const big = 1 + (n % 3 === 1 ? Math.sin(ph * 2 + n) * 0.07 : 0);
      if (open === 0) {
        path([[x - rx, y], [x - rx / 2, y + 2], [x + rx / 2, y + 2], [x + rx, y]], 0.65, 0.65, B);
        line(x - 2, y + 2.4, x - 3, y + 4, B, 0.8);
        line(x + 2, y + 2.4, x + 3, y + 4, B, 0.8);
        return;
      }
      const h = ry * open * big;
      part(() => ell(x, y, rx * big, h, [0.82, 1.5]));
      const dx = n % 4 === 3 ? -lx : lx;
      area(x - rx, y - h + 0.6, x + rx, y + h - 0.6, (px, py) => {
        const a = (px - x - dx) / (ry * 0.78), c = (py - y - ly * 0.6) / (ry * 0.82);
        const nx = (px - x) / (rx * big - 0.4), ny = (py - y) / (h - 0.3);
        const r = a * a + c * c;
        if (r > 1 || nx * nx + ny * ny > 1) return null;
        return r < 0.3 || r > 0.72 ? B : c > 0.1 ? iris + 0.3 : iris - 0.1;
      });
      if (h > 2) ell(x + dx - 1, y - 1, 0.9, 0.9, W);
      path([[x - rx * 0.9, y - h * 0.7 - 1], [x - rx * 0.4, y - h - 1.2], [x + rx * 0.4, y - h - 1.2], [x + rx * 0.9, y - h * 0.7 - 1]], 0.5, 0.5, B);
    });
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return mokumokuren_mono;
},
function(){
const sashigane_mono = (() => {
  // 大工の曲尺　1bit 12fps 48コマ
  const K = 2.3, CX = 34.5, CY = 35;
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
    const grain = (x, y, l) => {
      const band = Math.sin((y + Math.sin(x * 0.13) * 2) * 0.95 + Math.sin(x * 0.07) * 2);
      const knot = Math.hypot((x - 52) / 1.6, y - 20);
      if (knot < 3.2) return knot < 1.1 ? 0.1 : knot < 2.2 ? 0.7 : 0.3;
      return band > 0.9 ? 0.4 : 0.66 + l * 0.2;
    };
    part(() => rect(7, 9, 56, 46, grain));
    part(() => rect(7, 55, 56, 6, (x, y, l) => Math.sin(x * 1.4 + y) > 0.7 ? 0.1 : 0.2 + l * 0.3));
    part(() => poly([[11, 12], [19, 12], [19, 42], [50, 42], [50, 50], [11, 50]], [0.78, 1.45]));
    line(12.4, 13, 12.4, 48.6, W, 0.8);
    line(12.4, 48.6, 49, 48.6, B, 0.6);
    for (let y = 14; y <= 41; y += 3) line(18.6, y, (y - 14) % 9 === 0 ? 14.4 : 16.4, y, B, 0.75);
    for (let x = 22; x <= 49; x += 3) line(x, 42.4, x, (x - 22) % 9 === 0 ? 46.4 : 44.6, B, 0.75);
    ell(15, 46, 1.7, 1.7, B);
    ell(14.6, 45.6, 0.6, 0.6, W);
    const draw = Math.min(1, f / 30);
    const L1 = 19, L2 = 28, L = L1 + L2;
    const pos = l => l <= L1 ? [22, 20 + l] : [22 + (l - L1), 39];
    const erase = f >= 41 ? (f - 41) / 7 : 0;
    const from = erase * L, to = draw * L;
    const glow = f >= 30 && f < 41 && f % 4 < 3;
    const stroke = (w, c) => {
      if (to <= from) return;
      if (from < L1) { const a = pos(from), b = pos(Math.min(to, L1)); line(a[0], a[1], b[0], b[1], c, w); }
      if (to > L1) { const a = pos(Math.max(from, L1)), b = pos(to); line(a[0], a[1], b[0], b[1], c, w); }
    };
    if (glow) { stroke(4.4, B); stroke(3, W); stroke(1, B); }
    else stroke(1.6, B);
    let tip;
    if (f <= 30) tip = pos(to);
    else {
      const u = (f - 30) / 18, e = u * u * (3 - 2 * u);
      const end = pos(L), start = pos(0);
      tip = [end[0] + (start[0] - end[0]) * e, end[1] + (start[1] - end[1]) * e - Math.sin(u * Math.PI) * 6];
    }
    const [tx, ty] = tip;
    const at = d => [tx + d * 0.707, ty - d * 0.707];
    part(() => {
      const a = at(5), b = at(13), c = at(15), e = at(17.5);
      seg(a[0], a[1], b[0], b[1], 2.9, 2.9, (x, y) => Math.abs((x - tx) + (y - ty)) < 0.9 ? W : 0.22);
      seg(b[0], b[1], c[0], c[1], 2.9, 2.9, [0.7, 1.3]);
      seg(c[0], c[1], e[0], e[1], 2.9, 2.7, [0.3, 0.8]);
    });
    part(() => poly([[tx, ty], [at(5.6)[0] - 2, at(5.6)[1] - 2], [at(5.6)[0] + 2, at(5.6)[1] + 2]], [0.85, 1.3]));
    const l1 = at(1.6);
    line(tx, ty, l1[0], l1[1], B, 1.6);
    if (glow) {
      spark(22, 39, f % 8 < 4 ? 3.2 : 2);
      spark(f < 36 ? 22 : 50, f < 36 ? 20 : 39, 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return sashigane_mono;
},
function(){
const sheep_shears_mono = (() => {
  // 羊毛刈りの握りばさみ　1bit 12fps 48コマ
  const K = 2.25, CX = 34, CY = 35.5;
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
    const phase = f % 24;
    const open = phase < 10 ? 1 : phase < 13 ? [0.6, 0.25, 0][phase - 10] : phase < 17 ? 0 : Math.min(1, (phase - 16) / 7);
    const gap = 1 + open * 8;
    const tuft = (x, y, r) => {
      part(() => {
        for (const [dx, dy, k] of [[0, 0, 1], [-1, 0.2, 0.75], [1, 0.1, 0.75], [-0.4, -0.7, 0.7], [0.5, -0.6, 0.65], [0.1, 0.6, 0.75]]) {
          ell(x + dx * r, y + dy * r, r * k, r * k * 0.9, [0.62, 1.4]);
        }
      });
      for (const [dx, dy, s] of [[-0.6, 0.1, 1], [0.3, -0.3, -1], [0.4, 0.45, 1]]) {
        path(bez([x + dx * r - r * 0.35, y + dy * r], [x + dx * r, y + dy * r + s * r * 0.45], [x + dx * r + r * 0.35, y + dy * r], 5), 0.35, 0.35, B);
      }
    };
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const s = k ? 1 : -1;
      const x = 34 + s * (12 + Math.sin(p * Math.PI * 0.5) * 7 + Math.sin(p * 9) * 1.5);
      const y = 16 + p * 39;
      tuft(x, y, p < 0.12 ? 3 + p * 15 : 4.8);
    }
    tuft(34, 58, 4.5);
    tuft(25, 59, 3.4);
    tuft(43, 59, 3.4);
    const hx = 3 + open * 3;
    const spring = [[34 - hx, 37], [34 - hx - 5, 43], [34 - hx - 4, 49], [29, 53], [34, 54], [39, 53], [34 + hx + 4, 49], [34 + hx + 5, 43], [34 + hx, 37]];
    part(() => path(spring, 2.6, 2.6, [0.15, 1.15]));
    path(spring.slice(1, 8).map(([x, y]) => [x - 0.4, y - 0.8]), 0.35, 0.35, W);
    for (const s of [1, -1]) {
      const bx = 34 - s * hx, tip = 34 + s * gap;
      part(() => {
        seg(bx, 37, 34 - s * 2, 30, 2.6, 2.6, [0.2, 1]);
        poly([[34 - s * 5, 32], [34 + s * 3, 30], [tip + s * 3, 18], [tip, 7], [tip - s * 2, 15]], s < 0 ? [0.6, 1.35] : [0.4, 1.15]);
      });
      line(tip - s, 12, 34 - s * 3, 29, W, 1.1);
      line(tip + s * 1.6, 17, 34 + s * 2, 28, B, 0.7);
    }
    for (const s of [-1, 1]) {
      part(() => seg(34 + s * (hx + 5), 43, 34 + s * (hx + 4.4), 49, 3.3, 3.3, [0, 0.45]));
      for (let k = 0; k < 3; k++) line(34 + s * (hx + 5) - 2.6, 44.4 + k * 2.2, 34 + s * (hx + 5) + 2.6, 43 + k * 2.2, W, 0.8);
    }
    part(() => ell(34, 32, 1.8, 1.8, [0.5, 1.4]));
    ell(34, 32, 0.6, 0.6, B);
    if (phase >= 12 && phase < 16) {
      spark(34, 7, phase === 13 || phase === 14 ? 3.2 : 2);
      for (const [x, y, dx] of [[28, 10, -1], [40, 10, 1], [27, 15, -1], [41, 15, 1]]) line(x, y, x + dx * 2.4, y - 0.8, B, 1.1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return sheep_shears_mono;
},
function(){
const knitting_needles_mono = (() => {
  // 編み針と編みかけ　1bit 12fps 48コマ
  const K = 2.25, CX = 35, CY = 35.5;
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
    const rows = 4 + Math.floor(f / 12);
    const click = [0, 1, 2, 1][Math.floor(f / 3) % 4];
    const x0 = 9, x1 = 40, y0 = 22, y1 = y0 + rows * 5;
    part(() => {
      area(x0, y0, x1, y1 + 2.5, (x, y) => {
        const col = (x - x0) / 6.2;
        if (y > y1 + Math.abs(Math.sin(col * Math.PI)) * 2.4) return null;
        const u = (col - Math.floor(col)) * 6.2;
        const v = ((y - y0 + (u < 3.1 ? u : 6.2 - u) * 1.1) % 5 + 5) % 5;
        const shade = (x > 33 ? -0.12 : x < 17 ? 0.12 : 0);
        if (u < 0.8) return B;
        if (v < 1.1) return B;
        return (v < 2.6 ? 0.72 : 0.36) + shade;
      });
    });
    part(() => ell(48, 49, 13, 12.5, [0.15, 1.15]));
    const rot = Math.sin(ph) * 1.5;
    for (let k = -2; k <= 2; k++) {
      const p = bez([37 + k * 2, 42 + k * 4 + rot], [48 + k * 3, 46 + k * 7], [59 + k, 49 + k * 3 - rot], 12);
      for (let i = 0; i < 12; i++) {
        const mx = (p[i][0] + p[i + 1][0]) / 2 - 48, my = (p[i][1] + p[i + 1][1]) / 2 - 49;
        if (mx * mx + my * my < 140) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], k < 0 ? W : B, 0.8);
      }
    }
    const yarn = p => {
      part(() => path(p, 1.3, 1.3, [0.45, 1.05]));
    };
    yarn(bez([39, 24], [56 + Math.sin(ph * 2) * 3, 24], [52, 38], 14));
    yarn(bez([40, 58], [30, 64], [20, 58 - Math.sin(ph) * 2], 10));
    const needle = (ax, ay, bx, by) => {
      part(() => {
        seg(ax, ay, bx, by, 2, 1.6, [0.45, 1.25]);
        ell(ax, ay, 3.3, 3.3, [0.25, 1.15]);
      });
      ell(ax - 1, ay - 1, 0.9, 0.9, W);
    };
    needle(59 - click, 9, 17 - click, 28);
    needle(9 + click, 8, 46 + click, 27);
    for (let x = 14; x <= 34; x += 4) {
      const y = 22 + (x - 14) * 0.05;
      part(() => seg(x, y - 1, x + 1, y + 3, 1.6, 1.6, [0.6, 1.3]));
    }
    if (f % 12 < 5) spark(37, 14, f % 12 < 2 ? 2.2 : 1.2);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return knitting_needles_mono;
},
function(){
const lacquer_artisan_mono = (() => {
  // 漆塗りの職人　1bit 12fps 48コマ
  const K = 2.3, CX = 34, CY = 35.5;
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
    const nod = Math.sin(ph) * 0.8;
    const cloth = (lo, hi) => (x, y, l) => (Math.floor(x * 1.3) % 4 === 0 && Math.floor(y * 1.3) % 4 === 0) ? 1 : lo + (hi - lo) * l;
    part(() => poly([[20, 32], [48, 32], [54, 44], [55, 57], [13, 57], [14, 44]], cloth(0, 0.45)));
    part(() => poly([[29, 31], [39, 31], [34, 41]], [0.85, 1.2]));
    line(28, 32, 36, 44, W, 1.1);
    line(40, 32, 34, 41, W, 1.1);
    part(() => ell(21, 57, 13, 6, cloth(0, 0.55)));
    part(() => ell(47, 57, 13, 6, cloth(0, 0.45)));
    part(() => ell(34, 21 + nod, 13, 12, [0.62, 1.3]));
    part(() => ell(21, 23 + nod, 2.4, 3, [0.6, 1.1]));
    part(() => ell(47, 23 + nod, 2.4, 3, [0.45, 0.95]));
    part(() => {
      area(19, 6, 49, 24 + nod, (x, y) => {
        const nx = (x - 34) / 14, ny = (y - 20 - nod) / 13;
        if (nx * nx + ny * ny > 1) return null;
        if (y > 16 + nod && Math.abs(x - 34) < 11) return null;
        return y < 12 + nod && x < 34 && Math.sin(x * 2 - y) > 0.5 ? 0.8 : Math.sin(x * 2.2 + y * 0.6) > 0.85 ? 0.45 : 0.06;
      });
    });
    part(() => poly([[20, 13 + nod], [48, 13 + nod], [48, 17 + nod], [20, 17 + nod]], [0.75, 1.35]));
    part(() => poly([[46, 14 + nod], [55, 11 + nod], [52, 16 + nod], [56, 20 + nod], [47, 18 + nod]], [0.65, 1.2]));
    line(25.5, 20.4 + nod, 30, 19.2 + nod, B, 1.3);
    line(38, 19.2 + nod, 42.5, 20.4 + nod, B, 1.3);
    for (const x of [28, 40]) {
      path([[x - 2.4, 23 + nod], [x, 24.2 + nod], [x + 2.4, 23 + nod]], 0.6, 0.6, B);
    }
    ell(24.5, 26.8 + nod, 2.2, 1.1, 0.62);
    ell(43.5, 26.8 + nod, 2.2, 1.1, 0.55);
    line(34, 23.5 + nod, 34.8, 26 + nod, B, 0.7);
    line(32, 29.2 + nod, 36, 29.2 + nod, B, 1);
    part(() => seg(19, 37, 16, 49, 5, 4.4, cloth(0.08, 0.6)));
    const cx = 29, cy = 44;
    part(() => {
      poly([[cx - 13, cy], [cx + 13, cy], [cx + 10, cy + 6], [cx + 5, cy + 9], [cx - 5, cy + 9], [cx - 10, cy + 6]], [0, 0.5]);
      rect(cx - 5, cy + 9, 11, 3, [0.05, 0.45]);
    });
    part(() => ell(cx, cy, 14, 5, [0.05, 0.35]));
    ell(cx, cy + 0.8, 11.4, 3.2, (x, y) => 0.45 + (cx - x) * 0.012 + (y - cy) * 0.05);
    ell(cx - 3, cy + 1.2, 4.6, 1.2, W);
    for (let k = -1; k <= 1; k++) {
      const x = cx + Math.sin(ph * 2 + k * 2.1) * 9;
      line(x, cy + 6, x, cy + 8, W, 1);
    }
    line(cx - 9, cy + 6, cx - 7, cy + 8, W, 1.3);
    path(Array.from({ length: 10 }, (_, k) => [cx + Math.cos(ph - k * 0.17) * 13, cy + Math.sin(ph - k * 0.17) * 4.4]), 0.8, 0.2, W);
    spark(cx + Math.cos(ph) * 13, cy + Math.sin(ph) * 4.4, 2);
    part(() => {
      ell(17, 51, 4.4, 3.8, [0.55, 1.2]);
      seg(19, 51, 27, 54.4, 2.2, 2, [0.5, 1.15]);
    });
    line(22, 52, 25, 55, B, 0.6);
    const bx = 36 + Math.sin(ph * 3) * 5, by = 42 + Math.cos(ph * 3);
    part(() => seg(49, 37, 56, 46, 5, 4.4, cloth(0.05, 0.55)));
    part(() => seg(56, 46, bx + 11, by - 3, 4, 3, cloth(0.1, 0.65)));
    part(() => {
      seg(bx + 3, by - 3, bx + 17, by - 13, 1.5, 1.5, [0.55, 1.25]);
      poly([[bx - 2, by - 1], [bx + 2, by - 5], [bx + 6, by - 2], [bx + 2, by + 3]], [0.2, 0.8]);
    });
    line(bx - 2, by - 0.6, bx + 1.6, by + 2.8, B, 1.6);
    line(bx + 0.4, by - 3, bx + 4, by + 0.4, W, 0.8);
    part(() => ell(bx + 10, by - 6, 4, 3.6, [0.55, 1.2]));
    line(bx + 8, by - 6, bx + 11, by - 3.6, B, 0.6);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return lacquer_artisan_mono;
},
function(){
const fire_breather_mono = (() => {
  // 火吹き芸人　1bit 12fps 48コマ
  const K = 2.18, CX = 33.5, CY = 34.5;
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
    const t = (f + 14) % N;
    const blow = t < 34 ? Math.min(1, (t + 6) / 16) : Math.max(0.25, 1 - (t - 34) / 9);
    part(() => seg(17, 41, 9, 36, 4, 3.4, [0.1, 0.7]));
    part(() => seg(10, 39, 9, 22, 2, 2, [0.2, 1]));
    part(() => rect(6, 21, 8, 4, [0.05, 0.6]));
    const fl = Math.sin(f * TAU / 8);
    part(() => poly([[5, 21], [6, 14], [9 + fl * 2, 6], [11, 13], [14, 11 + fl], [14, 21]], (x, y) => 0.35 + (y - 8) * 0.03));
    poly([[7, 20], [8, 15], [10 + fl, 11], [12, 17], [12, 20]], W);
    part(() => ell(10, 34, 3.6, 3.4, [0.55, 1.2]));
    part(() => {
      seg(20, 50, 15, 58, 4.6, 3.6, [0.05, 0.65]);
      seg(28, 50, 33, 58, 4.6, 3.6, [0.05, 0.55]);
    });
    part(() => ell(13, 60, 5, 2.6, [0.3, 1.1]));
    part(() => ell(36, 60, 5, 2.6, [0.25, 0.95]));
    part(() => {
      area(13, 34, 36, 52, (x, y) => {
        const lean = (52 - y) * 0.12;
        const l = 16 - lean + (y < 38 ? 38 - y : 0), r = 32 - lean * 0.3 - (y < 38 ? 38 - y : 0) * 0.6;
        if (x < l || x > r) return null;
        const stripe = Math.floor((x + lean) / 3.6) % 2;
        return stripe ? (x > 28 ? 0.72 : 1) : (x > 28 ? 0.06 : 0.2);
      });
    });
    part(() => rect(15, 49, 18, 4, [0.3, 0.8]));
    part(() => rect(22, 49, 4.4, 4, [0.85, 1.3]));
    part(() => ell(23, 27, 9.5, 9, [0.62, 1.3]));
    part(() => {
      const hair = (x, y) => Math.sin(x * 1.6 - y * 1.3) > 0.8 ? 0.5 : 0.04;
      poly([[13, 28], [13, 21], [18, 17], [27, 17], [31, 20], [23, 21], [19, 24], [17, 32]], hair);
      ell(13, 29, 3.4, 4, hair);
    });
    part(() => ell(19, 29, 2.2, 2.6, [0.6, 1.15]));
    path([[22.4, 23.4], [25, 21.8], [27.4, 22]], 0.6, 0.6, B);
    path([[23.4, 24.6], [25, 24], [26.6, 24.4]], 0.6, 0.6, B);
    ell(26, 30, 2.4, 1.5, 0.55);
    part(() => ell(31.5, 24, 2.6, 2.8, [0.6, 1.1]));
    ell(32.6, 24, 1.1, 1.2, B);
    part(() => seg(30, 40, 41, 43, 4, 3.2, [0.25, 0.9]));
    part(() => ell(43, 43, 3.4, 3.2, [0.6, 1.2]));
    const blobs = [];
    for (let k = 0; k < 7; k++) {
      const u = k / 6 * blow;
      const wob = Math.sin(ph * 4 - k * 1.4) * k * 0.28;
      blobs.push([35 + u * 17 + wob * 0.4, 23 - u * 7 + wob, 1.8 + u * 7 + Math.sin(ph * 6 + k * 2) * 0.5]);
    }
    // 舌状に裂ける炎
    const tongues = (scale, c) => {
      for (const [k, da, long] of [[3, -1.5, 1.7], [5, -1.25, 1.8], [6, -0.45, 1.75], [6, 0.35, 1.55], [5, 1.15, 1.7], [3, 1.55, 1.5]]) {
        const [x, y, r] = blobs[k];
        const d = -0.38 + da, lick = long + Math.sin(ph * 6 + da * 3) * 0.25;
        const tx = x + Math.cos(d) * r * lick * scale + r * 0.45 * scale, ty = y + Math.sin(d) * r * lick * scale;
        poly([[x + Math.cos(d - 1.2) * r * 0.8 * scale, y + Math.sin(d - 1.2) * r * 0.8 * scale], [tx, ty], [x + Math.cos(d + 1.2) * r * 0.8 * scale, y + Math.sin(d + 1.2) * r * 0.8 * scale]], c);
      }
    };
    part(() => {
      blobs.forEach(([x, y, r]) => ell(x, y, r * 0.86, r * 0.8, 0.3));
      tongues(1, 0.3);
    });
    tongues(0.72, 0.62);
    blobs.forEach(([x, y, r]) => ell(x - 0.5, y, r * 0.66, r * 0.6, 0.68));
    tongues(0.48, W);
    blobs.slice(0, 6).forEach(([x, y, r]) => ell(x - 1.2, y, r * 0.4, r * 0.34, W));
    for (let k = 0; k < 14; k++) {
      const p = ((f / 24) + k / 14) % 1;
      const x = 46 + (k * 7) % 13 + p * 4, y = 20 + (k * 5) % 9 + p * p * 24 - p * 8;
      if (x > 60) continue;
      if (p < 0.3) spark(x, y, 1);
      else part(() => ell(x, y, p < 0.65 ? 1 : 0.6, p < 0.65 ? 1 : 0.6, W));
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return fire_breather_mono;
},
function(){
const dondurma_seller_mono = (() => {
  // 伸びるアイスの露店商　1bit 12fps 48コマ
  const K = 2.25, CX = 35, CY = 35.5;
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
    const circle = ph * 2;
    const tx = 47 + Math.cos(circle) * 6, ty = 22 + Math.sin(circle) * 5;
    const spin = f >= 24 && f < 40 ? (f - 24) / 16 * TAU : 0;
    part(() => rect(13, 49, 7, 11, [0.05, 0.5]));
    part(() => rect(23, 49, 7, 11, [0.05, 0.45]));
    part(() => ell(14, 61, 5, 2.4, [0, 0.7]));
    part(() => ell(29, 61, 5, 2.4, [0, 0.6]));
    part(() => poly([[12, 32], [31, 32], [33, 50], [10, 50]], [0.75, 1.35]));
    part(() => poly([[11, 32], [18, 32], [19, 49], [9, 49]], [0.1, 0.55]));
    part(() => poly([[25, 32], [32, 32], [34, 49], [24, 49]], [0.05, 0.45]));
    for (let y = 36; y <= 46; y += 4) {
      ell(17, y, 0.9, 0.9, W); ell(26.4, y, 0.9, 0.9, W);
    }
    part(() => rect(11, 47, 23, 3, (x) => Math.floor(x / 2) % 2 ? 0.2 : 0.95));
    const bob = Math.sin(ph * 2) * 0.8;
    part(() => ell(21, 23 + bob, 9.5, 9, [0.62, 1.3]));
    part(() => poly([[13, 17 + bob], [15, 6 + bob], [27, 6 + bob], [29, 17 + bob]], [0.05, 0.65]));
    rect(13.6, 14 + bob, 15.6, 2.4, W);
    const sw = Math.sin(circle) * 2;
    part(() => path([[21, 6 + bob], [13, 7 + bob], [10 + sw, 14 + bob]], 0.8, 0.8, B));
    part(() => ell(10 + sw, 17 + bob, 2.4, 3.6, (x, y, l) => Math.floor(x * 1.4) % 2 ? 0.15 : 0.9));
    const wink = f >= 30 && f < 40;
    ell(18, 22 + bob, 1.2, 1.8, B);
    ell(17.6, 21.3 + bob, 0.5, 0.5, W);
    if (wink) path([[24, 22.6 + bob], [26, 21.4 + bob], [28, 22.6 + bob]], 0.6, 0.6, B);
    else { ell(26, 22 + bob, 1.2, 1.8, B); ell(25.6, 21.3 + bob, 0.5, 0.5, W); }
    line(16, 19 + bob, 20, 18.4 + bob, B, 1);
    line(24, 18.4 + bob, 28, 19 + bob, B, 1);
    ell(22.4, 25 + bob, 1.4, 1.1, 0.5);
    path([[22, 27 + bob], [17, 28 + bob], [14, 25 + bob]], 1.6, 0.8, B);
    path([[23, 27 + bob], [28, 28 + bob], [31, 25 + bob]], 1.6, 0.8, B);
    line(20, 29.8 + bob, 25, 29.8 + bob, B, 1.4);
    part(() => poly([[39, 47], [61, 47], [59, 62], [41, 62]], (x, y, l) => Math.floor((x - 39) / 4.4) !== Math.floor((x - 38.2) / 4.4) ? B : 0.2 + l * 0.75));
    for (const y of [52, 58]) { line(40.4, y, 59.6, y, B, 2); line(40.6, y, 59.4, y, W, 0.6); }
    part(() => ell(50, 47, 11.5, 3.6, [0.4, 1.1]));
    ell(50, 47, 8, 2.2, B);
    const mx = (tx + 50) / 2 - Math.sin(circle) * 4, my = (ty + 46) / 2 + 2;
    const stretch = bez([50, 46], [mx, my], [tx, ty + 3], 10);
    part(() => {
      path(stretch, 4.4, 3.2, [0.8, 1.4]);
      ell(50, 45, 6, 3, [0.75, 1.3]);
    });
    path(bez([51.5, 45], [mx + 1.8, my], [tx + 1.2, ty + 4], 8), 0.35, 0.35, B);
    const hx = 35, hy = 40 + Math.sin(circle);
    part(() => seg(hx - 12, hy + 5, tx, ty, 1.4, 1.4, [0.35, 1.2]));
    const co = Math.cos(spin), si = Math.sin(spin);
    const R = (x, y) => [tx + x * co - y * si, ty + x * si + y * co];
    part(() => poly([R(-4.5, -4), R(4.5, -4), R(0, 5)], (x, y) => {
      const u = (x - tx) * co + (y - ty) * si, v = -(x - tx) * si + (y - ty) * co;
      return ((u + v) % 2.6 + 2.6) % 2.6 < 0.8 || ((u - v) % 2.6 + 2.6) % 2.6 < 0.8 ? 0.1 : 0.7;
    }));
    const c0 = R(0, -6), c1 = R(2, -9);
    part(() => {
      ell(c0[0], c0[1], 5, 4.2, [0.8, 1.45]);
      ell(c1[0], c1[1], 2.6, 2.4, [0.85, 1.4]);
    });
    const l0 = R(-3.4, -2.6), l1 = R(2.6, -1);
    line(l0[0], l0[1], l1[0], l1[1], B, 0.6);
    part(() => seg(13, 35, 22, 44, 3.6, 3.2, [0.7, 1.3]));
    part(() => seg(29, 35, hx, hy, 3.6, 3, [0.65, 1.25]));
    part(() => ell(24, 45, 3.4, 3.2, [0.55, 1.2]));
    part(() => ell(hx + 1, hy - 1, 3.4, 3.2, [0.55, 1.2]));
    if (f >= 40) spark(tx + 8, ty - 9, f % 4 < 2 ? 2.2 : 1.2);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return dondurma_seller_mono;
},
function(){
const video_grid_call_mono = (() => {
  // ビデオ会議の分割画面　1bit 12fps 48コマ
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
    part(() => poly([[8, 7], [60, 7], [62, 9], [62, 59], [60, 61], [8, 61], [6, 59], [6, 9]], [0.05, 0.4]));
    line(8, 9, 60, 9, W, 0.7);
    for (const x of [11, 15, 19]) ell(x, 10.6, 1.2, 1.2, W);
    const speak = Math.floor(f / 12);
    const tiles = [
      { x: 9, y: 13, bg: 0.72, skin: 1.0, hair: 0.05, top: 0.25 },
      { x: 35, y: 13, bg: 0.3, skin: 0.82, hair: 0.05, top: 0.95 },
      { x: 9, y: 32, bg: 0.45, skin: 0.95, hair: 0.62, top: 0.1 },
      { x: 35, y: 32, bg: 0.88, skin: 0.72, hair: 0.08, top: 0.4 }
    ];
    const order = [0, 1, 3, 2];
    tiles.forEach((t, i) => {
      const { x, y } = t;
      const on = order[speak] === i;
      part(() => rect(x, y, 24, 17, (px, py) => t.bg + (y + 8 - py) * 0.008));
      const bob = on && f % 6 < 3 ? 0.7 : 0;
      const cx = x + 11.5, cy = y + 7.6 + bob;
      part(() => area(x + 2, y + 12, x + 21, y + 16, (px, py) => {
        const nx = (px - cx) / 9.5, ny = (py - y - 18) / 6;
        return nx * nx + ny * ny <= 1 ? t.top - (px > cx + 3 ? 0.15 : 0) : null;
      }));
      if (i === 2) part(() => ell(cx, cy + 1, 7.5, 7.6, [t.hair - 0.3, t.hair + 0.3]));
      part(() => ell(cx, cy, 5.5, 6, [t.skin - 0.25, t.skin + 0.25]));
      const hair = [t.hair, t.hair + 0.25];
      if (i === 0) { ell(cx, cy - 4, 6.4, 3.4, hair); rect(cx - 6, cy - 4, 2, 5, t.hair); }
      if (i === 1) { ell(cx, cy - 4, 6.6, 3.6, hair); ell(cx, cy - 7.2, 3, 2, hair); }
      if (i === 2) { ell(cx, cy - 4.4, 6, 2.6, hair); line(cx - 3, cy - 3, cx + 1, cy - 4, t.hair, 1.4); }
      if (i === 3) { ell(cx, cy - 4.6, 6, 2.6, hair); rect(cx + 4, cy - 4, 2, 3, t.hair); }
      const blink = (f + i * 13) % 48 < 2;
      for (const s of [-2.4, 2.4]) {
        if (blink) line(cx + s - 0.9, cy, cx + s + 0.9, cy, B, 0.7);
        else ell(cx + s, cy - 0.4, 0.8, 1.2, B);
      }
      if (i === 3) {
        for (const s of [-2.4, 2.4]) {
          const p = [];
          for (let k = 0; k <= 10; k++) p.push([cx + s + Math.cos(k * TAU / 10) * 2.1, cy - 0.4 + Math.sin(k * TAU / 10) * 2]);
          path(p, 0.3, 0.3, B);
        }
        line(cx - 0.4, cy - 0.6, cx + 0.4, cy - 0.6, B, 0.5);
      }
      if (on && f % 6 < 3) ell(cx, cy + 3.2, 1.6, 1.6, B);
      else line(cx - 1.4, cy + 3, cx + 1.4, cy + 3, B, 0.8);
      if (on) {
        // 話者の太い二重枠
        const frame = (a, c, w) => path([[x - a, y - a], [x + 23 + a, y - a], [x + 23 + a, y + 16 + a], [x - a, y + 16 + a], [x - a, y - a]], w, w, c);
        frame(0.5, W, 1.15);
        frame(-1, B, 0.45);
        for (let b = 0; b < 3; b++) {
          const h = 1.5 + (Math.sin(f * 1.7 + b * 2.3) + 1) * 2;
          rect(x + 1 + b * 2.4, y + 14.5 - h, 2.4, h + 1, B);
          rect(x + 1.6 + b * 2.4, y + 15 - h, 1.2, h, W);
        }
      }
    });
    const btn = (cx, c) => part(() => ell(cx, 55, 4.8, 4.8, c));
    btn(22, [0.6, 1.2]);
    btn(34, [0.6, 1.2]);
    btn(47, [0, 0.35]);
    seg(22, 53, 22, 55, 1.3, 1.3, B);
    path([[19.8, 55], [20.4, 56.8], [22, 57.4], [23.6, 56.8], [24.2, 55]], 0.35, 0.35, B);
    line(22, 57.4, 22, 58.6, B, 0.7);
    rect(31.2, 53.4, 4.4, 3.6, B); poly([[35, 55], [37.6, 53], [37.6, 57.2]], B);
    path([[43.8, 56], [45, 54.4], [47, 54], [49, 54.4], [50.2, 56]], 0.9, 0.9, W);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return video_grid_call_mono;
}
]);
