window.pixelBatch("5491-mono",[
function(){
const honeypot_ant_mono = (() => {
  // 蜜つぼアリ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 4, OX = 4, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sw = Math.round(1.5 * Math.sin(ph));
    const touch = (f + 12) % 24 < 14;
    const lean = touch ? 0 : 2;
    group(() => {
      poly([[4, 3], [64, 3], [64, 9], [58, 13], [50, 10], [42, 14], [33, 11], [24, 14], [15, 11], [8, 15], [4, 10]], (x, y) => (y < 5 ? 0.15 : 0.35));
      for (let i = 0; i < 24; i++) rect(6 + (i * 17) % 55, 4 + (i * 5) % 7, 2, 1, i % 2 ? 0.95 : 0, { clip: true });
    });
    const leg = (a, b, c, d, e, q) => { seg(a, b, c, d, 1.5, 1.3, 0.2, { l: 1 }); seg(c, d, e, q, 1.3, 1, 0.2, { l: 1 }); };
    leg(28 + sw, 22, 17, 19, 16, 12);
    leg(31 + sw, 23, 32, 15, 30, 11);
    leg(34 + sw, 23, 50, 18, 54, 12);
    leg(33 + sw, 25, 58, 25, 60, 13);
    const bx = 42 + sw * 1.5;
    group(() => {
      ell(bx, 37, 18, 18, [0.4, 1]);
      for (const [y, w] of [[29, 13], [38, 17], [47, 13]]) {
        const p = [];
        for (let x = -w; x <= w; x += 2) p.push([bx + x, y + 3 * (1 - x * x / (w * w))]);
        path(p, B, 3);
      }
      ell(35 + sw, 24, 4.5, 2.8, 1, { l: 0 });
      line(30 + sw, 32, 30 + sw, 35, W, 3);
      ell(51 + sw, 45, 2.5, 1.8, 1, { l: 0 });
    });
    group(() => {
      seg(30 + sw, 22, 24 + sw, 26, 4, 3.6, [0.05, 0.6]);
      ell(19 + sw, 30, 7.5, 7, [0.1, 0.75]);
      ell(17 + sw, 29.5, 2.4, 2.6, 1, { l: 1 });
      eye(16 + sw, 28.2, false);
      line(14 + sw, 34, 16 + sw, 35.5, W);
    });
    path([[17 + sw, 25], [8, 22], [6, 31 + lean]], B, 3);
    const ox = lean;
    leg(19 - ox, 51, 27, 53, 30, 61);
    leg(15 - ox, 52, 15, 57, 20, 61);
    leg(12 - ox, 52, 6, 55, 7, 61);
    group(() => {
      ell(9 - ox, 51, 5.5, 6.5, [0.1, 0.7]);
      seg(14 - ox, 50, 19 - ox, 47, 3, 3, [0.1, 0.65], { l: 1 });
      ell(22 - ox, 43 + lean, 6.5, 6, [0.15, 0.85], { l: 1 });
      ell(23 - ox, 41.8 + lean, 2.4, 2.6, 1, { l: 1 });
      eye(22 - ox, 40.5 + lean, f % 48 > 44);
    });
    path([[21 - ox, 38 + lean], [17 - ox, 34 + lean]], B, 3);
    path([[27 - ox, 41 + lean], [30 - ox, 35 + lean], [25, 33]], B, 3);
    if (touch) {
      ell(20, 37.5, 2.8, 3.2, [0.6, 1.1]);
      dot(19, 36.3, W, 3);
      spark(29, 46, f % 6 < 3 ? 3.5 : 2.2);
    }
    const d = f % 24;
    if (d < 14) ell(44 + sw, 57 + d * 0.5, 1.4, 2, 0.8, { l: 1 });
    spark(57, 30, (f + 8) % 24 < 8 ? 2.6 : 1.5);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return honeypot_ant_mono;
},
function(){
const silkie_chicken_mono = (() => {
  // ふわ毛の烏骨鶏
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 6, OX = 1, OY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const step = Math.sin(ph * 4);
    const bob = Math.round(Math.abs(Math.cos(ph * 4)));
    const nod = Math.round(2 * Math.sin(ph * 4));
    const fl = Math.round(Math.sin(ph * 8));
    const white = [0.7, 1.3];
    const puff = (x, y, r, tone, o) => ell(x, y, r, r, tone || white, o);
    const foot = (x, a, tone) => {
      const lift = Math.max(0, a) * 4, fx = x - a * 3;
      seg(x, 49, fx, 58 - lift, 2, 1.6, 0.25, { l: 1 });
      line(fx, 60 - lift, fx - 5, 62 - lift, B, 3); line(fx, 60 - lift, fx + 2, 62 - lift, B, 3);
      line(fx, 59 - lift, fx - 1, 62.5 - lift, B, 3);
      ell(fx + 1, 56 - lift, 4, 3.5, tone, { l: 1 });
    };
    foot(40, -step, [0.3, 0.75]);
    group(() => {
      puff(54, 27 + bob + fl, 7);
      puff(58, 33 + bob, 6);
      puff(52, 34 + bob, 7);
      for (let i = 0; i < 4; i++) seg(55, 30 + i * 3, 63, 22 + i * 7 + fl, 2.4, 0.7, 0.9);
    });
    group(() => {
      ell(37, 40 + bob, 19, 13, [0.45, 1.2]);
      for (let i = 0; i < 11; i++) {
        const a = i / 11 * TAU;
        puff(37 + Math.cos(a) * 17, 40 + bob + Math.sin(a) * 11.5 + (i % 2 ? fl * 0.6 : 0), 4, [0.45, 1.2], { l: 0 });
      }
      ell(36, 39 + bob, 15, 10, [0.8, 1.3], { l: 0 });
      for (let i = 0; i < 12; i++) {
        const x = 24 + (i * 11) % 28, y = 33 + bob + (i * 7) % 15;
        path([[x, y], [x + 2, y + 1.5], [x + 3.5, y + 1]], B, 1);
      }
    });
    foot(30, step, [0.6, 1.1]);
    const hx = 21 - nod, hy = 22 + bob;
    group(() => {
      seg(28, 37 + bob, hx + 3, hy + 4, 8, 7, white);
      puff(hx + 9, hy + 10, 5, white, { l: 0 }); puff(hx - 1, hy + 11, 4.5, white, { l: 0 });
      puff(hx + 1, hy, 10);
      puff(hx + 9, hy + 2, 5, white, { l: 0 });
    });
    group(() => {
      ell(hx - 3, hy + 1, 6.5, 6, [0, 0.4]);
      ell(hx + 2, hy + 3, 2.6, 2.6, [0.4, 1.1], { l: 1 });
      ell(hx - 2.8, hy - 0.5, 2.2, 2.3, 1, { l: 1 });
      ell(hx - 3.2, hy - 0.3, 1.3, 1.5, 0, { l: 0 });
      dot(hx - 3.6, hy - 1.2, W);
    }, 1);
    group(() => {
      poly([[hx - 8, hy], [hx - 15, hy + 3], [hx - 8, hy + 5]], [0.6, 1.1]);
      line(hx - 14, hy + 3, hx - 9, hy + 3, B);
      ell(hx - 7, hy + 8, 2.4, 3, [0.05, 0.5], { l: 1 });
    });
    group(() => {
      puff(hx + 1, hy - 9 + fl, 5.5);
      puff(hx - 4, hy - 8, 4);
      puff(hx + 6, hy - 7, 4);
    });
    path([[hx - 1, hy - 11 + fl], [hx + 1, hy - 12.5 + fl], [hx + 3, hy - 10 + fl]], B, 1);
    for (let k = 0; k < 3; k++) {
      const q = (f + k * 16) % 48;
      const x = 47 + k * 4 + Math.round(2 * Math.sin(q * 0.3)), y = 6 + q * 0.45;
      halo([[x, y], [x + 1, y + 1], [x + 2.5, y + 1]]);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return silkie_chicken_mono;
},
function(){
const adobo_chicken_mono = (() => {
  // 鶏の酢じょうゆ煮アドボ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 4, OX = 3, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    seg(5, 33, 9, 33, 2.6, 2.6, [0, 0.6]);
    seg(56, 33, 61, 33, 2.6, 2.6, [0, 0.6]);
    group(() => {
      poly([[7, 33], [58, 33], [54, 47], [46, 55], [20, 55], [11, 47]], [0, 0.45]);
      ell(32.5, 33, 26, 12, [0.3, 0.95], { l: 1 });
      ell(32.5, 34, 23, 10, 0, { l: 0 });
      ell(32.5, 35, 22, 9, (x, y) => (((x + y * 2) | 0) % 6 === 0 ? 0.6 : 0.25), { l: 0 });
      line(13, 45, 22, 51, W);
    });
    const meat = (x, y, rx, ry, k) => {
      const d = Math.round(Math.sin(ph * 2 + k) * 0.7);
      ell(x, y + d, rx, ry, [0.05, 0.65]);
      ell(x - rx * 0.35, y + d - ry * 0.45, rx * 0.3, ry * 0.2, 1, { l: 0 });
      path([[x, y + d + 1.5], [x + rx * 0.3, y + d + 0.5], [x + rx * 0.55, y + d - 1.5]], B);
    };
    meat(22, 30, 9, 7, 0);
    meat(40, 28, 9, 6.5, 2);
    group(() => { seg(44, 29, 52, 23, 2, 1.6, [0.8, 1.2]); ell(52, 23, 2.6, 2.6, [0.85, 1.3]); });
    const egg = (x, y, k) => {
      const d = Math.round(Math.sin(ph * 2 + k) * 0.7);
      ell(x, y + d, 7, 5.5, [0.75, 1.3]);
      ell(x + 0.5, y + d, 2.8, 2.4, [0.3, 0.75], { l: 1 });
      dot(x - 0.3, y + d - 0.8, W);
    };
    egg(32, 36, 1);
    meat(17, 37, 7, 4.5, 3);
    meat(46, 37, 9, 5, 4);
    group(() => { poly([[22, 40], [28, 35], [34, 34], [31, 39]], 0.7); line(23, 40, 33, 35, B); });
    group(() => { poly([[36, 23], [41, 18], [47, 18], [43, 23]], 0.7); line(37, 23, 46, 19, B); });
    [[25, 42], [38, 42], [13, 32], [53, 33], [31, 27]].forEach(([x, y], i) => {
      const q = (f + i * 7) % 16;
      if (q < 6) ell(x, y, 1.5, 1.5, 0.85, { l: 1 });
      else if (q < 10) { ell(x, y, 2.5, 2.5, [0.3, 1], { l: 1 }); dot(x - 1, y - 1, W); }
      else if (q < 12) { halo([[x - 3, y - 1], [x - 2, y - 1]]); halo([[x + 2, y - 1], [x + 3, y - 1]]); halo([[x, y - 3], [x, y - 2]]); }
    });
    group(() => {
      ell(50, 51, 10, 7, [0.8, 1.3]);
      for (let i = 0; i < 12; i++) {
        const x = 43 + (i * 7) % 15, y = 47 + (i * 3) % 5;
        line(x, y, x + 0.8, y + 0.4, B, 1);
      }
    });
    group(() => {
      poly([[38, 52], [62, 52], [58, 60], [54, 62], [46, 62], [42, 60]], [0.1, 0.65]);
      rect(38, 52, 25, 2, 1, { l: 1 });
      line(43, 57, 57, 57, W);
    });
    steam(20, 22, 14, f, 3);
    steam(33, 19, 13, f, 19);
    steam(57, 46, 14, f, 37);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return adobo_chicken_mono;
},
function(){
const asado_grill_mono = (() => {
  // 炭火の大串焼きアサード
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 4, OX = 3, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const burst = f % 24 >= 6 && f % 24 < 16 ? Math.sin((f % 24 - 6) / 10 * Math.PI) : 0;
    const iron = [0.15, 0.85];
    seg(34, 5, 34, 61, 2, 2, iron);
    seg(8, 14, 60, 14, 1.8, 1.8, iron);
    seg(10, 40, 58, 40, 1.8, 1.8, iron);
    group(() => {
      poly([[13, 12], [24, 9], [35, 11], [47, 9], [56, 13], [53, 26], [56, 39], [45, 44], [33, 41], [21, 45], [12, 39], [15, 25]], [0.25, 0.6]);
      for (const [x, y, rx, ry] of [[22, 22, 8, 8], [45, 20, 9, 7], [24, 36, 10, 7], [46, 35, 8, 8]]) ell(x, y, rx, ry, [0.15, 0.75], { l: 0 });
      for (let i = 0; i < 4; i++) {
        const y = 15 + i * 7, l = 15 + (i % 2) * 3, r = 54 - ((i + 1) % 2) * 3;
        seg(l, y + 4, 34, y + 1, 1.6, 1.6, 0.95, { l: 1 });
        seg(34, y + 1, r, y + 2, 1.6, 1.6, 0.95, { l: 1 });
        ell(i % 2 ? r : l, i % 2 ? y + 2 : y + 4, 2.4, 2.4, [0.8, 1.25], { l: 1 });
      }
      ell(34, 12, 5, 2, 0.1, { clip: true });
      for (let i = 0; i < 14; i++) {
        const x = 16 + (i * 13) % 37, y = 13 + (i * 11) % 29;
        if ((f + i * 5) % 24 < 8) dot(x, y, W, 3);
        dot(x + 1, y + 1, B);
      }
    });
    for (const [x, y] of [[13, 14], [55, 14], [13, 40], [55, 40]]) ell(x, y, 2.4, 2.4, [0.2, 1]);
    group(() => {
      seg(8, 60, 30, 56, 3.2, 3, [0, 0.55]);
      seg(60, 60, 38, 56, 3.2, 3, [0, 0.55]);
      ell(8, 60, 2.2, 2.6, 0.8, { l: 1 });
      ell(60, 60, 2.2, 2.6, 0.8, { l: 1 });
    });
    const flame = (x, h, w, k) => {
      const sw = Math.round(2 * Math.sin(ph * 6 + k));
      const hh = h + Math.round(2 * Math.sin(ph * 4 + k * 2));
      group(() => {
        poly([[x - w, 59], [x - w * 1.1, 59 - hh * 0.6], [x - w * 0.45, 59 - hh * 0.4], [x + sw, 59 - hh], [x + w * 0.35, 59 - hh * 0.45], [x + w, 59 - hh * 0.75], [x + w, 59]], 0.75);
        poly([[x - w * 0.7, 59], [x - w * 0.3 + sw * 0.5, 59 - hh * 0.65], [x + w * 0.7, 59]], 1);
        poly([[x - w * 0.4, 59], [x + sw * 0.3, 59 - hh * 0.4], [x + w * 0.4, 59]], 0.5);
      });
    };
    flame(19, 12 + burst * 14, 6, 0);
    flame(34, 10 + burst * 8, 7, 2);
    flame(50, 12 + burst * 17, 6, 4);
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 5;
      const hot = (Math.floor(f / 3) + i * 2) % 4;
      ell(x, 60 - (i % 2), 3.4, 2.6, hot === 0 ? [0.8, 1.3] : hot === 1 ? [0.3, 0.8] : [0, 0.4], { l: 1 });
    }
    [[21, 45], [44, 44], [30, 43]].forEach(([x, y], i) => {
      const q = (f + i * 5) % 16;
      if (q < 11) ell(x, y + q * q * 0.11 + 1, 1.3, 2, 1, { l: 1 });
    });
    for (let k = 0; k < 5; k++) {
      const q = (f + k * 10) % 24;
      const x = 5 + k * 14 + Math.round(Math.sin(q * 0.5) * 2), y = 52 - q * 1.5;
      halo([[x, y], [x, y - 0.8]]);
    }
    if (burst > 0.7) spark(58, 30, 3);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return asado_grill_mono;
},
function(){
const shepherds_pie_mono = (() => {
  // 羊飼いのポテトパイ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 2, OX = 4, OY = 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const t = f % 48;
    const lift = t < 10 ? 0 : t < 22 ? (t - 10) / 12 : t < 36 ? 1 : 1 - (t - 36) / 12;
    const scooped = t >= 10 && t < 46;
    seg(4, 42, 10, 42, 2.8, 2.8, [0.1, 0.7]);
    seg(54, 42, 61, 42, 2.8, 2.8, [0.1, 0.7]);
    group(() => {
      poly([[6, 41], [58, 41], [54, 54], [44, 60], [20, 60], [10, 54]], [0.1, 0.65]);
      ell(32, 41, 27, 14, [0.4, 1.1], { l: 1 });
      ell(32, 41, 24, 11.5, 0, { l: 0 });
      line(13, 55, 50, 55, W);
    });
    ell(32, 40, 23, 11, (x, y) => {
      const w = ((y + Math.round(2.2 * Math.sin(x * 0.55)) + 60) % 6 + 6) % 6;
      return w < 0.8 ? 0.2 : w < 1.6 ? 0.55 : w < 2.6 ? 0.8 : 1;
    });
    for (const [x, y, rx, ry] of [[21, 36, 5, 2.6], [30, 47, 5, 2], [29, 33, 3, 1.6]]) ell(x, y, rx, ry, 0.45, { clip: true });
    if (scooped) {
      group(() => {
        ell(43, 42, 10, 7, 0.7);
        ell(43, 43, 8.5, 5.5, 0.2, { l: 1 });
        for (let i = 0; i < 12; i++) ell(38 + (i * 5) % 12, 40 + (i * 3) % 7, 1.3, 1.1, i % 3 ? 0.55 : 0.9, { clip: true });
      });
    }
    const sx = 43 + lift * 4, sy = 40 - lift * 18;
    seg(sx + 4, sy - 1, sx + 16, sy - 13, 1.6, 2.2, [0.4, 1.2]);
    ell(sx, sy + 2, 8, 4.5, [0.3, 1.2]);
    if (scooped) {
      group(() => {
        ell(sx, sy + 1, 7, 4, 0.2);
        for (const [x, y] of [[-4, 1.5], [2.5, 0.5], [-1, 3], [4, 2]]) ell(sx + x, sy + y, 1.2, 1, 0.75, { l: 0 });
      });
      group(() => {
        ell(sx - 1, sy - 2, 7, 3.6, [0.75, 1.25]);
        path([[sx - 5, sy - 2], [sx - 3, sy - 3.5], [sx - 1, sy - 2], [sx + 1, sy - 3.5], [sx + 3, sy - 2]], B, 1);
      });
      steam(43, 37, 16, f, 7);
      if (lift > 0.5) steam(sx - 2, sy - 7, 8, f, 29);
    } else {
      spark(16, 34, 3);
    }
    steam(19, 27, 16, f, 0);
    steam(32, 25, 17, f, 15);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return shepherds_pie_mono;
},
function(){
const spanakopita_mono = (() => {
  // 青菜の薄皮パイ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 2, OX = 3, OY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const br = Math.round(Math.sin(ph * 2) * 0.6);
    group(() => {
      poly([[34, 27], [55, 10], [63, 30]], [0.65, 1.05]);
      poly([[34, 27], [63, 30], [62, 38], [36, 34]], (x, y) => (((y + Math.floor(x / 7)) % 3 + 3) % 3 < 1 ? 0.15 : 0.6), { l: 1 });
      line(40, 25, 54, 14, B, 1); line(45, 27, 58, 22, B, 1);
    });
    const A = [5, 37], Bp = [37, 17], C = [61, 38];
    group(() => {
      poly([A, C, [59, 55], [9, 57]], (x, y) => {
        const yy = y - (x - 5) * 0.02 + 1.2 * Math.sin(x * 0.35);
        if (yy < 40) return 0.8;
        if (yy > 53) return yy > 55 ? 0.35 : 0.6;
        if ((yy > 43.6 && yy < 45) || (yy > 48.6 && yy < 50)) return 1;
        if ((yy >= 45 && yy < 46) || (yy >= 50 && yy < 51)) return 0;
        const s = (Math.floor(x / 2) * 7 + Math.floor(yy / 2) * 5) % 9;
        return s < 3 ? 0 : s < 6 ? 0.3 : s < 7 ? 0.1 : 0.55;
      });
      for (const [x, y, r] of [[15, 47, 4], [30, 42, 3], [33, 52, 4], [46, 47, 4.5], [55, 42, 3]]) ell(x, y, r, 2.2, [0.85, 1.3], { l: 1 });
    });
    group(() => {
      poly([A, [20, 26 - br], Bp, [50, 26 - br], C, [47, 41], [33, 39], [20, 41]], [0.6, 1.1]);
      for (let i = 0; i < 4; i++) {
        path([[12 + i * 8, 36 - i * 3], [17 + i * 8.5, 38.5 - i * 3], [24 + i * 9, 39 - i * 3]], B, 1);
        line(13 + i * 8, 34.5 - i * 3, 22 + i * 9, 37 - i * 3, W);
      }
      ell(36, 29, 7, 4, 0.55, { clip: true });
      ell(49, 35, 5, 2.6, 0.45, { clip: true });
      ell(18, 35, 4, 2.2, 0.45, { clip: true });
      for (let i = 0; i < 16; i++) dot(14 + (i * 13) % 42, 27 + (i * 7) % 13, i % 2 ? W : B);
    });
    poly([[24, 23 - br], [32, 17 - br], [33, 22 - br], [28, 24 - br]], [0.7, 1.1]);
    poly([[44, 27], [50, 21 + br], [52, 28]], [0.7, 1.1]);
    [[4, 40, 0], [62, 42, 16], [22, 41, 32]].forEach(([x, y, off]) => {
      const q = (f + off) % 48;
      if (q < 30) {
        const xx = x + Math.round(2 * Math.sin(q * 0.4)), yy = y + Math.min(21, q * 0.8);
        const d = q % 8 < 4 ? 1.5 : -0.5;
        poly([[xx - 1.5, yy], [xx + 2.5, yy - d], [xx + 1, yy + 2.5]], 0.9, { l: 1 });
      }
    });
    steam(17, 27, 17, f, 0);
    steam(33, 13, 9, f, 21);
    steam(57, 17, 10, f, 35);
    if (f % 24 < 6) spark(30, 30, 3);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return spanakopita_mono;
},
function(){
const oyaki_mono = (() => {
  // 信州のおやき
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 2, OX = 3, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const gap = Math.round(2 + Math.sin(ph));
    const half = side => {
      const cx = 34 + side * (13 + gap);
      group(() => {
        ell(cx + side * 3, 40, 13.5, 17, [0.55, 1.15]);
        ell(cx + side * 9, 34, 4.5, 7, 0.35, { clip: true });
        ell(cx + side * 6, 48, 5, 4, 0.4, { clip: true });
        for (let i = 0; i < 7; i++) rect(cx + side * (7 + (i % 3) * 3), 30 + i * 3, 2, 1, 0.1, { clip: true });
      });
      group(() => {
        ell(cx - side * 2, 42, 11, 15.5, [0.85, 1.2]);
        ell(cx - side * 2, 43, 8, 11.5, 0.15, { l: 1 });
        for (let i = 0; i < 16; i++) {
          const x = cx - side * 2 - 6 + (i * 7) % 12, y = 34 + (i * 5) % 18;
          ell(x + 1, y + 0.5, 2, 1.4, [0.8, 0.45, 0, 0.65, 0.3, 1][(i + (side > 0 ? 2 : 0)) % 6], { clip: true });
        }
        ell(cx - side * 2 - 3, 37, 3, 2.4, [0.2, 0.9], { l: 1 });
        dot(cx - side * 2 - 4, 36, W);
      });
    };
    half(-1);
    half(1);
    const d = (f % 24) / 24;
    if (d < 0.7) ell(34, 50 + d * 14, 2, 2, [0.2, 0.9], { l: 1 });
    group(() => {
      ell(32, 60, 3, 2, 0.25);
      ell(37, 61, 2, 1.6, 0.7, { l: 1 });
    }, 1);
    steam(32, 34, 25, f, 0);
    steam(35, 31, 23, f, 13);
    steam(10, 24, 14, f, 31);
    steam(55, 24, 14, f, 7);
    spark(13, 33, f % 24 < 8 ? 3 : 1.6);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return oyaki_mono;
},
function(){
const tres_leches_mono = (() => {
  // 三種の乳のしみケーキ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 4, OX = 1, OY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const pouring = f < 30;
    const soak = f < 30 ? Math.round(f / 30 * 8) : f < 40 ? 8 : Math.round(48 - f);
    group(() => {
      ell(33, 52, 29, 11, [0.15, 0.65]);
      ell(33, 51, 26, 8.5, [0.85, 1.25], { l: 1 });
    });
    const baseY = x => (x < 40 ? 51 + (x - 10) / 6 : 56 - (x - 40) * 0.64);
    group(() => {
      poly([[10, 34], [40, 38], [40, 56], [10, 51]], [0.65, 0.95]);
      poly([[40, 38], [54, 30], [54, 47], [40, 56]], 0.4, { l: 1 });
      for (let i = 0; i < 22; i++) {
        const x = 12 + (i * 11) % 40, y = 40 + (i * 7) % 12;
        line(x, y, x + 1, y, x < 40 ? B : W);
      }
      poly([[10, 49 - soak * 0.6], [20, 51 - soak * 0.6], [30, 53 - soak * 0.6], [40, 54 - soak * 0.6], [54, 45 - soak * 0.6], [54, baseY(54)], [40, 56], [10, 51]], 1, { clip: true });
      const p = [];
      for (let x = 10; x <= 54; x += 2) p.push([x, baseY(x) - 2 - soak * 0.6 - Math.sin(x * 0.7)]);
      path(p, B, 1);
    });
    group(() => {
      poly([[9, 33], [24, 24], [55, 27], [55, 31], [40, 39], [9, 35]], [0.9, 1.3]);
      for (let x = 12; x < 40; x += 6) ell(x, 35 + (x - 10) / 8, 2.6, 3.6, [0.75, 1.3], { l: 1 });
      ell(48, 34, 2.4, 3, [0.7, 1.2], { l: 1 });
    });
    ell(22, 28, 7, 4, [0.7, 1.3]);
    ell(23, 25, 4.5, 3, [0.8, 1.3]);
    ell(43, 30, 5, 3, [0.7, 1.3]);
    group(() => {
      poly([[24, 17], [29, 14], [35, 14], [39, 18], [36, 26], [31, 30], [27, 26]], [0.05, 0.6]);
      for (const [x, y] of [[28, 19], [33, 18], [31, 23], [36, 20], [29, 25]]) dot(x, y, W);
      line(26.5, 17, 28, 17, W);
    });
    poly([[25, 16], [29, 11], [31, 14], [35, 9], [36, 14], [40, 14], [35, 17], [31, 15]], 0.55);
    const tip = pouring ? 0 : 3;
    group(() => {
      raster(53, 3, 66, 16, (x, y) => {
        const r = Math.hypot(x - 59, y - 9 + tip * 0.3);
        return r <= 6 && r > 3.2 ? 0.3 : null;
      });
      poly([[44, 11 - tip], [49, 6 - tip], [58, 4], [59, 14], [56, 19 - tip], [50, 19 - tip], [48, 13 - tip]], [0.35, 1.1]);
      seg(49, 7 - tip, 58, 4, 1.2, 1.2, 1, { l: 1 });
      line(52, 11 - tip, 53, 16 - tip, W, 3);
    });
    if (pouring) {
      group(() => {
        seg(47, 13, 45, 19, 1.6, 1.6, 1);
        seg(45, 19, 45, 30, 1.6, 1.4, 1);
      }, 1);
      dot(45, 16 + f % 12, B);
      ell(45, 31, 3.5 + (f % 4 < 2 ? 1 : 0), 1.8, 1, { l: 1 });
      if (f % 6 < 3) { halo([[39, 26], [38, 25]]); halo([[51, 25], [53, 24]]); }
    } else if (f < 40) {
      ell(46, 15 + (f - 30) * 1.6, 1.6, 2.2, 1, { l: 1 });
    }
    const rp = f % 16;
    line(48 + rp * 0.5, 57 - rp * 0.1, 51 + rp * 0.5, 57 - rp * 0.1, B);
    line(12 - rp * 0.4, 55, 15 - rp * 0.4, 55, B);
    spark(14, 26, f % 24 < 8 ? 3 : 1.6);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tres_leches_mono;
},
function(){
const wanko_soba_mono = (() => {
  // 積み重なるわんこそば
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 2, OX = -1, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const t = f % 24;
    const wob = Math.sin(ph * 4);
    const bowl = (x, y) => {
      group(() => {
        poly([[x - 12, y], [x + 12, y], [x + 8, y + 6], [x - 8, y + 6]], [0.05, 0.55]);
        rect(x - 6, y + 6, 13, 1, 0, { l: 0 });
        line(x - 12, y, x + 12, y, W);
        line(x - 8, y + 2, x - 6, y + 4, W);
      }, 1);
    };
    let topx = 21, topy = 25;
    for (let i = 0; i < 6; i++) {
      const x = 21 + Math.round(wob * i * i * 0.13) + (i % 2), y = 56 - i * 6;
      bowl(x, y);
      topx = x; topy = y;
    }
    group(() => {
      ell(topx, topy, 11, 3.4, 0);
      ell(topx, topy - 1, 8, 3, [0.7, 1.1], { l: 0 });
      for (let k = -6; k <= 4; k += 3) line(topx + k, topy, topx + k + 3, topy - 2, B, 1);
      rect(topx - 2, topy - 3, 3, 2, 0.4, { l: 1 });
    }, 1);
    const noodle = (x, y, rx, ry) => {
      ell(x, y, rx, ry, [0.6, 1.15]);
      path([[x - rx + 1, y], [x - 1, y - 1], [x + rx - 1, y]], B, 1);
      path([[x - rx + 1.5, y + 1.5], [x, y + 0.5], [x + rx - 1.5, y + 1.5]], B, 1);
    };
    const q = t < 8 ? -1 : (t - 8) / 12;
    if (q >= 0 && q <= 1) {
      const x = 45 + (topx - 45) * q, y = 20 + (topy - 3 - 20) * q - Math.sin(q * Math.PI) * 13;
      seg(x - 3, y + 1, x + 1, y + 4.5, 0.8, 0.6, 0.85, { l: 1 });
      seg(x + 2, y + 1, x + 5, y + 3.5, 0.8, 0.6, 0.85, { l: 1 });
      noodle(x, y, 4.5, 3);
    }
    if (t >= 20) {
      for (const [dx, dy] of [[-9, -5], [-6, -8], [7, -8], [10, -4]]) halo([[topx + dx, topy + dy], [topx + dx * 1.2, topy + dy - 1]]);
    }
    const sw = t < 8 ? t / 8 * 2 : t < 12 ? 2 - (t - 8) * 1.5 : -4 + (t - 12) / 3;
    const hx = 49 + sw, hy = 24 - sw;
    group(() => {
      seg(64, 40, hx + 7, hy + 8, 6, 4, [0.2, 0.7]);
      seg(hx + 7, hy + 8, hx + 4, hy + 4, 3, 2.6, [0.75, 1.15], { l: 1 });
      line(hx + 8, hy + 10.5, hx + 12, hy + 8, W, 3);
    });
    group(() => {
      poly([[hx - 9, hy - 4], [hx + 6, hy - 1], [hx + 4, hy + 4], [hx - 1, hy + 7], [hx - 6, hy + 4]], [0.05, 0.55]);
      seg(hx - 9, hy - 4, hx + 6, hy - 1, 1.2, 1.2, 0.95, { l: 1 });
      line(hx - 6, hy - 1, hx - 4, hy + 2, W);
      ell(hx + 3, hy + 6, 3.4, 3, [0.7, 1.1], { l: 1 });
    });
    if (t < 8) noodle(hx - 2, hy - 2.5, 5, 3);
    group(() => {
      ell(50, 58, 10, 4.5, [0.55, 1.2]);
      ell(46, 56.5, 3, 2, 0.25, { l: 1 });
      ell(52, 56.5, 3, 2.2, 0.75, { l: 1 });
      ell(56, 57.5, 2, 1.6, 1, { l: 1 });
    });
    if (Math.abs(wob) > 0.6) {
      const d = wob > 0 ? 1 : -1;
      for (const y of [28, 34]) halo([[topx - d * 15, y], [topx - d * 16, y + 1], [topx - d * 16, y + 2.5]]);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return wanko_soba_mono;
},
function(){
const marron_glace_mono = (() => {
  // 艶やかなマロングラッセ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 6, OX = 1, OY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const open = 0.5 - 0.5 * Math.cos(ph);
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const lx = 12 - open * 8, ly = 22 + open * 16;
    group(() => {
      poly([[20, 50], [lx, ly], [lx + 5, ly + 1], [lx + 8, ly - 5], [24, 36]], [0.6, 1.15]);
      line(20, 48, lx + 4, ly + 2, B, 1);
      line(21, 43, lx + 8, ly - 3, B, 1);
    });
    group(() => {
      const rx = 68 - lx;
      poly([[48, 50], [rx, ly], [rx - 5, ly + 1], [rx - 8, ly - 5], [44, 36]], [0.5, 1]);
      line(48, 48, rx - 4, ly + 2, B, 1);
      line(47, 43, rx - 8, ly - 3, B, 1);
    });
    ell(34, 44, 22, 6, 0.35);
    group(() => {
      poly([[34, 9 + bob], [39, 15 + bob], [47, 20 + bob], [52, 28 + bob], [53, 37], [48, 45], [41, 48], [27, 48], [20, 45], [15, 37], [16, 28 + bob], [21, 20 + bob], [29, 15 + bob]], 0.1);
      ell(34, 33 + bob, 18, 16, [0.05, 0.7], { clip: true });
      ell(34, 45, 15, 6, 0.75, { clip: true });
      for (let i = 0; i < 14; i++) dot(22 + (i * 7) % 25, 43 + (i * 3) % 5, i % 2 ? B : W);
      seg(34, 11 + bob, 33, 16 + bob, 1.4, 1.4, 0.9, { l: 1 });
      path([[34, 17 + bob], [29, 26], [26, 38]], B, 1);
      path([[35, 17 + bob], [42, 27], [45, 39]], B, 1);
      seg(21, 30 + bob, 27, 21 + bob, 2.2, 1.6, 1, { l: 0 });
      ell(22, 36 + bob, 1.6, 2, 1, { l: 0 });
      dot(30, 19 + bob, W, 3); dot(31.5, 18 + bob, W);
      line(46, 35, 43, 41, W);
      line(47, 31, 47, 33, W);
    });
    group(() => {
      const top = [];
      for (let i = 0; i <= 12; i++) top.push([12 + i * 3.67, 44 + (i % 2 ? -2 : 1) + Math.sin(i / 12 * Math.PI) * 4]);
      poly(top.concat([[49, 62], [19, 62]]), (x, y) => {
        const s = ((x - 34) / (1 - (y - 44) * 0.012) + 100) % 6;
        const k = (s < 1.5 ? 0.35 : s < 3 ? 1 : s < 4.5 ? 0.7 : 0.05) + (x < 24 ? 0.2 : x > 45 ? -0.2 : 0);
        return k;
      });
      line(20, 60, 48, 60, B);
    });
    const gx = 16 + (f % 24) * 2;
    if (gx < 52) line(gx, 55, gx + 2, 52, W, 3);
    for (const [x, y, off] of [[24, 22, 0], [48, 25, 16], [43, 12, 32]]) {
      const q = (f + off) % 48;
      if (q < 16) {
        const r = q < 4 ? 2.5 : q < 10 ? 5 : q < 13 ? 3.5 : 1.5;
        spark(x, y, r);
        if (r === 5) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, W);
      }
    }
    spark(8, 14, (f + 8) % 24 < 10 ? 3 : 1.6);
    spark(59, 17, (f + 20) % 24 < 10 ? 3 : 1.6);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return marron_glace_mono;
}
]);
