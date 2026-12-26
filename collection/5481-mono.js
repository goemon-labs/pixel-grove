window.pixelBatch("5481-mono",[
function(){
const thatcher_mono = (() => {
  // 茅葺き屋根の職人
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 2, OX = 4, OY = 0;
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
    poly([[2, 63], [15, 37], [55, 37], [66, 63]], (x, y) => {
      const tier = ((y - 37) % 9 + 9) % 9;
      if (tier > 7.5) return 0;
      if (tier > 6.5) return 0.25;
      const s = (((x * 3 + Math.floor((y - 37) / 9) * 5 + y * 0.6) % 7) + 7) % 7;
      return s < 1.3 ? 0.15 : tier < 2 ? 1 : s < 4 ? 0.85 : 0.6;
    });
    rect(2, 63, 65, 6, (x, y) => (y < 63.2 ? 0 : (((x % 3) + 3) % 3) < 1 ? 0.15 : y > 66 ? 0.5 : 0.85));
    seg(15, 37, 55, 37, 2.6, 2.6, [0.1, 0.65]);
    for (let x = 19; x < 54; x += 9) rect(x, 34, 2, 6, 0.1, { l: 1 });
    const sway = Math.round(Math.sin(ph * 2));
    group(() => {
      for (let i = -3; i <= 3; i++) {
        seg(12 + i * 0.6, 49, 8 + i * 1.8 + sway, 24 + Math.abs(i), 1.2, 0.8, i % 2 ? 0.65 : 1, { l: 1 });
        seg(12 + i * 0.6, 49, 12 + i * 1.6, 58, 1.2, 1, 0.75, { l: 1 });
      }
      rect(8, 46, 9, 3, 0.1, { l: 1 });
    });
    const t = f % 16;
    const up = t < 9 ? Math.sin(t / 9 * Math.PI / 2) : t < 11 ? 1 - (t - 8) / 3 : 0;
    const hit = t >= 11 && t < 14;
    const cloth = [0.05, 0.5], skin = [0.75, 1.15];
    group(() => {
      seg(27, 42, 19, 50, 4.2, 3.4, cloth);
      seg(31, 42, 38, 47, 4, 3.2, cloth, { l: 1 });
      ell(18, 51, 4, 3, [0, 0.35], { l: 1 });
      ell(39, 49, 4, 3, [0, 0.35], { l: 1 });
    });
    group(() => {
      poly([[21, 24], [35, 24], [37, 44], [20, 44]], cloth);
      line(28, 25, 33, 34, W); line(27, 25, 32, 34, W);
      rect(20, 37, 18, 3, 0.9, { l: 1 });
    });
    group(() => {
      ell(29, 17, 9.5, 9.5, skin);
      ell(28, 11, 10, 5.5, [0.45, 1.2], { l: 1 });
      rect(19, 11, 20, 3, 1, { l: 1 });
      for (let x = 21; x < 38; x += 4) rect(x, 12, 2, 1, 0.3, { l: 0 });
      ell(18, 15, 3, 3, 0.6, { l: 1 });
      poly([[17, 16], [13, 23], [19, 20]], 0.7, { l: 1 });
      eye(31, 17, hit);
      eye(36, 17, hit);
      ell(30, 22, 2, 1.2, 0.55, { l: 0 });
      line(34, 23.3, 36.5, 23.3, B);
    });
    group(() => {
      seg(23, 28, 14, 36, 2.8, 2.4, [0.15, 0.6]);
      ell(13, 37, 3, 3, skin, { l: 1 });
    });
    const bx = 49 - up * 2, by = 46 - up * 22;
    group(() => {
      seg(33, 29, bx - 7, by - 4, 2.8, 2.4, [0.15, 0.6]);
      seg(bx - 7, by - 4, bx - 1, by - 2, 1.4, 1.4, 0.3, { l: 1 });
    });
    group(() => {
      const d = up * 4;
      poly([[bx - 4, by - 3 - d], [bx + 11, by - 3 + d * 0.5], [bx + 10, by + 4 + d * 0.5], [bx - 5, by + 4 - d]], [0.35, 0.9]);
      for (let i = 0; i < 4; i++) line(bx - 1 + i * 3, by - 1 - d * 0.6, bx - 1 + i * 3, by + 2 - d * 0.3, B);
      ell(bx - 6, by - 3, 3, 3, skin, { l: 1 });
    });
    if (hit) {
      const k = t - 10;
      for (const [x, y] of [[-8, -3], [-4, -7], [12, -5], [13, 0], [-9, 2]]) {
        halo([[bx + x, by + y + 6 - k * 2], [bx + x + 2, by + y + 5 - k * 2]]);
      }
    }
    spark(46, 58, f % 24 < 8 ? 3 : 1.8);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return thatcher_mono;
},
function(){
const scheduled_send_mono = (() => {
  // 予約送信
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 6, OX = 1, OY = 4;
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
    const fly = f < 28 ? 0 : f < 40 ? (f - 27) / 12 : 0;
    const back = f >= 40 && f < 46 ? (f - 39) / 7 : 1;
    const sc = fly ? 1 - fly * 0.55 : back;
    const bob = fly ? 0 : Math.round(Math.sin(ph * 4));
    const cx = 35 + fly * 17, cy = 28 - fly * fly * 15 - fly * 3 + bob;
    const at = (x, y) => [cx + x * sc, cy + y * sc];
    if (fly) {
      for (let k = 0; k < 7; k++) {
        const q = fly * k / 7;
        rect(35 + q * 17 - 7, 38 - q * q * 15 - q * 3, 2, 2, 0.6, { l: 1 });
      }
    } else {
      for (let k = 0; k < 3; k++) {
        rect(33 + k * 7 - (f % 4), 49 - k * 3 + (f % 4) / 2, 3, 2, k % 2 ? 1 : 0.55, { l: 1 });
      }
    }
    if (f >= 46 || f < 40 || back > 0.2) {
      group(() => {
        poly([at(26, -18), at(-23, -8), at(1, 1)], [0.75, 1.2]);
        poly([at(26, -18), at(1, 1), at(10, 19)], [0.3, 0.75], { l: 1 });
        poly([at(1, 1), at(-5, 13), at(5, 9)], 0.1, { l: 1 });
        line(...at(26, -18), ...at(1, 1), B);
        line(...at(22, -16), ...at(-16, -8.5), W);
      });
    }
    group(() => {
      ell(21, 45, 17, 17, [0.2, 0.85]);
      ell(21, 45, 13.5, 13.5, [0.9, 1.3], { l: 1 });
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12, r = k % 3 ? 11 : 9.5;
        line(21 + Math.cos(a) * r, 45 + Math.sin(a) * r, 21 + Math.cos(a) * 11.5, 45 + Math.sin(a) * 11.5, B, k % 3 ? 2 : 3);
      }
      const h = (f < 28 ? f / 28 : 0) * TAU - TAU / 4;
      seg(21, 45, 21 + Math.cos(h) * 10.5, 45 + Math.sin(h) * 10.5, 1.3, 0.8, 0, { l: 0 });
      seg(21, 45, 28, 45, 1.3, 1.3, 0, { l: 0 });
      ell(21, 45, 2.6, 2.6, [0, 0.8], { l: 1 });
      dot(20, 44, W);
    });
    if (f >= 27 && f < 32) { spark(21, 25, 4); spark(41, 57, 3); }
    if (fly > 0.5) spark(58, 24, 3);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return scheduled_send_mono;
},
function(){
const device_handoff_mono = (() => {
  // 端末間の引き継ぎ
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
    const t = (f + 22) % N;
    const q = t < 14 ? 0 : t < 32 ? (t - 14) / 18 : 1;
    const got = t >= 32 && t < 44;
    const flash = t >= 32 && t < 36;
    group(() => {
      rect(41, 49, 9, 9, (x) => (x < 44 ? 0.9 : 0.45));
      ell(45.5, 60, 13, 3, [0.25, 1], { l: 1 });
    });
    group(() => {
      rect(27, 17, 37, 33, got ? 0.95 : 0.2);
      line(28, 18, 62, 18, W);
      rect(30, 20, 31, 27, flash ? 1 : got ? 0.75 : 0.1, { l: 1 });
      if (!flash) {
        poly([[30, 20], [46, 20], [30, 40]], got ? 0.9 : 0.25, { l: 0 });
        for (const [x, y, w, h] of [[33, 23, 12, 2], [33, 27, 8, 2], [33, 40, 24, 2], [33, 43, 17, 1]]) rect(x, y, w, h, got ? 0.15 : 0.8, { l: 0 });
      }
    });
    const sending = t >= 6 && t < 18;
    group(() => {
      poly([[5, 33], [7, 31], [21, 31], [23, 33], [23, 60], [21, 62], [7, 62], [5, 60]], [0.15, 0.7]);
      rect(7, 35, 15, 23, sending ? 0.75 : 0.3, { l: 1 });
      poly([[7, 35], [18, 35], [7, 50]], sending ? 0.95 : 0.5, { l: 0 });
      line(11, 33, 17, 33, B);
      line(12, 60, 16, 60, W);
      rect(9, 38, 9, 2, 1, { l: 1 });
      rect(9, 53, 11, 2, 1, { l: 1 });
    });
    const x = 14 + q * 32, y = 47 - q * 14 - Math.sin(q * Math.PI) * 29;
    if (t < 44) {
      const r = t >= 36 ? 5 + Math.min(2, t - 36) : t < 14 ? 4 + (t % 4 < 2 ? 1 : 0) : 6;
      group(() => {
        rect(x - r, y - r, r * 2 + 1, r * 2 + 1, 0.5);
        rect(x - r + 2, y - r + 2, r * 2 - 3, r * 2 - 3, 1, { l: 1 });
        path([[x - 2, y + 1], [x, y - 1], [x + 2, y + 1]], B);
      });
      spark(x + r + 2, y - r - 1, t % 6 < 3 ? 3 : 2);
    }
    if (t >= 14 && t < 32) {
      for (let k = 1; k <= 4; k++) {
        const p = Math.max(0, q - k * 0.09);
        const px = 14 + p * 32, py = 47 - p * 14 - Math.sin(p * Math.PI) * 29;
        ell(px, py, 1.8 - k * 0.2, 1.8 - k * 0.2, 1);
      }
    }
    if (got) { spark(26, 14, 3); spark(63, 12, 4); }
    for (let k = 0; k < 4; k++) if (((f >> 2) + k) % 4 < 2) ell(25 + k * 4, 55 - (k % 2), 1.2, 1.2, 1);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return device_handoff_mono;
},
function(){
const tethering_share_mono = (() => {
  // 回線の共有接続
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 4, OX = 2, OY = 3;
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
    const t = (f + 24) % N;
    const step = t < 6 ? 0 : t < 12 ? 1 : t < 18 ? 2 : 3;
    const linked = t >= 20;
    [8, 15, 22].forEach((r, k) => {
      const on = linked || step > k;
      const lead = step === k + 1 && !linked;
      raster(0, 0, 42, 30, (x, y) => {
        const dx = x - 20, dy = y - 29, d = Math.hypot(dx, dy);
        if (dy > 0 || Math.abs(dx) > -dy * 1.05 || d < r - 2 || d > r + 2) return null;
        return !on ? 0.9 : lead ? 0.6 : 0.2;
      });
    });
    group(() => {
      poly([[9, 33], [11, 31], [29, 31], [31, 33], [31, 60], [29, 62], [11, 62], [9, 60]], [0.15, 0.7]);
      rect(12, 35, 17, 23, 0.25, { l: 1 });
      poly([[12, 35], [26, 35], [12, 52]], 0.45, { l: 0 });
      line(16, 33, 24, 33, B);
      ell(20.5, 46, 6.5, 6.5, 1, { l: 1 });
      ell(20.5, 49, 1.6, 1.6, 0, { l: 0 });
      path([[17, 45], [20.5, 42.5], [24, 45]], B);
      path([[19, 47], [20.5, 45.8], [22, 47]], B);
      line(17, 60, 23, 60, W);
    });
    group(() => {
      poly([[38, 37], [62, 37], [62, 55], [38, 55]], [0.3, 0.9]);
      rect(41, 40, 19, 13, linked ? 0.75 : 0.05, { l: 1 });
      if (linked) {
        poly([[41, 40], [55, 40], [41, 50]], 0.95, { l: 0 });
        rect(44, 43, 9, 2, 0.1, { l: 0 });
        rect(44, 47, 13, 2, 0.1, { l: 0 });
      } else {
        for (let k = 0; k < 3; k++) rect(46 + k * 4, 46, 2, 2, (t >> 2) % 3 === k ? 1 : 0.4, { l: 0 });
      }
      poly([[35, 56], [65, 56], [63, 61], [37, 61]], [0.7, 1.1], { l: 1 });
      line(46, 57, 54, 57, B);
    });
    if (linked) {
      const pop = t < 23 ? 1 : 0;
      ell(57, 32, 8 + pop, 8 + pop, [0, 0.45]);
      path([[53, 32], [56, 35], [61, 29]], W, 4);
      if (t < 30) { spark(46, 24, 3); spark(50, 17, 2); }
      for (let k = 0; k < 3; k++) ell(33 + ((f + k * 2) % 6), 44 + k * 4, 1.2, 1.2, 1);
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
return tethering_share_mono;
},
function(){
const woolly_rhino_mono = (() => {
  // 毛長のサイ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 2, OX = 5, OY = 1;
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
    const breathe = Math.round(Math.sin(ph * 2));
    const paw = f % 24 < 16 ? Math.sin(f % 24 / 16 * Math.PI * 2) : 0;
    const nod = Math.round(Math.sin(ph * 2 + 1));
    const fur = [0.1, 0.65];
    seg(28, 44, 28, 56, 4, 3.4, 0.15);
    seg(46, 44, 45, 56, 4, 3.4, 0.15);
    group(() => {
      ell(42, 34 - breathe * 0.5, 21, 16 + breathe * 0.5, fur);
      ell(32, 28, 13, 14, fur, { l: 0 });
      for (let i = 0; i < 13; i++) {
        const x = 25 + i * 3, y = 44 + (i % 3) + (i > 9 ? -3 : 0);
        seg(x, y - 4, x - 1, y + 4 + (i % 2) * 2, 2, 0.6, i % 2 ? 0.2 : 0.4);
      }
      for (let i = 0; i < 40; i++) {
        const x = 27 + (i * 11) % 34, y = 20 + (i * 7) % 23;
        line(x, y, x - 2, y + 3.5, i % 3 ? B : W, 1);
      }
      seg(61, 30, 63, 41 + breathe, 2, 1, 0.3);
    });
    const fx = 27 + paw * 4, fy = 56 - Math.max(0, paw) * 3;
    group(() => {
      seg(31, 43, fx, fy, 4.8, 4, [0.2, 0.75]);
      ell(fx, fy + 3, 5, 3, [0.5, 1.1], { l: 1 });
      seg(52, 42, 53, 56, 5.2, 4, [0.2, 0.75]);
      ell(53, 59, 5, 3, [0.5, 1.1], { l: 1 });
    });
    group(() => {
      ell(22, 34 + nod, 11, 11, [0.3, 0.85]);
      ell(15, 41 + nod, 10, 8, [0.3, 0.9], { l: 0 });
      ell(10, 44 + nod, 5, 4.5, [0.35, 0.8], { l: 1 });
      poly([[25, 27 + nod], [30, 16 + nod], [33, 28 + nod]], [0.2, 0.8], { l: 1 });
      poly([[28, 25 + nod], [30, 20 + nod], [31, 26 + nod]], 0.95, { l: 0 });
      ell(8.5, 43.5 + nod, 1, 1.5, 0, { l: 0 });
      line(9, 48 + nod, 15, 47 + nod, B);
      for (let i = 0; i < 4; i++) seg(20 + i * 3, 41 + nod, 19 + i * 3, 50 + nod, 1.4, 0.5, 0.25, { l: 1 });
    });
    group(() => {
      poly([[8, 41 + nod], [3, 29 + nod], [4, 18 + nod], [9, 8 + nod], [10, 19 + nod], [12, 28 + nod], [16, 38 + nod]], [0.7, 1.2]);
      line(7, 27 + nod, 11.5, 36 + nod, B, 1);
      line(5.5, 22 + nod, 9, 26 + nod, B, 1);
      line(5.5, 17 + nod, 9, 21 + nod, B, 1);
      poly([[14, 32 + nod], [14.5, 22 + nod], [20.5, 30 + nod]], [0.55, 1.1], { l: 1 });
    });
    ell(19.5, 36.5 + nod, 3, 3, 1);
    eye(18.8, 35 + nod, f % 48 === 40 || f % 48 === 41);
    line(16.5, 32.5 + nod, 23, 34 + nod, B, 3);
    group(() => {
      for (let x = 8; x < 62; x += 7) ell(x, 63, 6, 3, [0.75, 1.2]);
      ell(fx - 3, 61, 5, 2.5, 1);
    });
    if (paw > 0.2 || paw < -0.2) {
      for (let k = 0; k < 6; k++) ell(33 + k * 2 + (f % 4), 56 - (k % 3) * 3 - (f % 3), 1, 1, 1, { l: 1 });
    }
    const b = f % 24;
    if (b < 14) {
      const r = 1.5 + b * 0.25;
      const bx = 7 - Math.min(2, b * 0.3), by = 51 + nod + b * 0.35;
      group(() => { ell(bx, by, r, r * 0.8, 1); if (b > 4) ell(bx + 5, by + 2, r - 1, r - 1.4, 0.9); }, 1);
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
return woolly_rhino_mono;
},
function(){
const opabinia_mono = (() => {
  // 五つ目のオパビニア
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 6, OX = 2, OY = 0;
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
    const bob = Math.round(2 * Math.sin(ph));
    const wav = i => Math.round(3 * Math.sin(ph * 3 - i * 0.9));
    for (let i = 0; i < 6; i++) {
      const x = 27 + i * 5.5, w = wav(i + 1);
      poly([[x - 3, 31 + bob], [x + 3, 24 + bob - w], [x + 6, 27 + bob - w], [x + 4, 33 + bob]], [0.1, 0.45]);
    }
    group(() => {
      const w = wav(7);
      poly([[55, 34 + bob], [62, 18 + bob + w], [64, 25 + bob + w], [59, 36 + bob]], [0.35, 0.9]);
      poly([[55, 38 + bob], [64, 42 + bob + w], [62, 50 + bob + w], [56, 42 + bob]], [0.35, 0.9]);
    });
    for (let i = 5; i >= 0; i--) {
      const x = 28 + i * 5.6, y = 37 + bob + Math.round(wav(i) * 0.3);
      ell(x, y, 6.5 - i * 0.5, 9.5 - i * 0.9, [0.3, 1]);
      dot(x + 1, y - 3, B, 3); dot(x, y + 1, B, 2);
    }
    group(() => {
      ell(22, 37 + bob, 10, 9, [0.4, 1.15]);
      path([[19, 43 + bob], [22, 44.5 + bob], [26, 43 + bob]], B);
    });
    const sw = Math.sin(ph * 2) * 3;
    const pts = [[14, 39 + bob], [8, 43 + bob], [7 + sw * 0.3, 50 + bob], [12 + sw, 54 + bob]];
    group(() => {
      for (let i = 0; i < 3; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3.2 - i * 0.4, 2.8 - i * 0.4, [0.35, 1]);
      for (let i = 1; i < 3; i++) line(pts[i][0] - 2.5, pts[i][1], pts[i][0] + 2.5, pts[i][1] - 1, B);
    });
    const open = f % 16 < 8 ? 4 : 1;
    const [cx, cy] = pts[3];
    group(() => {
      seg(cx, cy, cx + 5, cy - open - 1, 2, 1.2, 0.8);
      seg(cx + 5, cy - open - 1, cx + 9, cy - open + 1, 1.3, 0.7, 0.8);
      seg(cx, cy + 1, cx + 5, cy + open + 1, 2, 1.2, 0.25);
      seg(cx + 5, cy + open + 1, cx + 9, cy + open - 1, 1.3, 0.7, 0.25);
    });
    for (let i = 0; i < 6; i++) {
      const x = 27 + i * 5.5, w = wav(i);
      poly([[x - 3, 40 + bob], [x + 4, 40 + bob], [x + 7, 49 + bob + w], [x + 2, 52 + bob + w]], [0.45, 1]);
      line(x + 1, 42 + bob, x + 4, 49 + bob + w, B, 1);
    }
    const eyes = [[14, 25, 3.6], [21, 19, 4], [30, 22, 3.8], [18, 30, 3], [27, 30, 3.2]];
    eyes.forEach(([x, y, r], i) => {
      const dy = Math.round(Math.sin(ph * 2 + i * 1.3));
      seg(x + (i < 3 ? 2 : 0), y + 8 + bob, x, y + bob + dy, 1.4, 1.4, 0.55);
      ell(x, y + bob + dy, r, r, [0.85, 1.25]);
      if (f % 48 >= 36 && f % 48 < 38) line(x - 2, y + bob + dy, x + 2, y + bob + dy, B);
      else { ell(x - 0.5, y + 0.3 + bob + dy, r * 0.48, r * 0.52, 0, { l: 0 }); dot(x - 1, y - 0.5 + bob + dy, W); }
    });
    for (let k = 0; k < 4; k++) {
      const y = 56 - ((f + k * 12) % 48), x = 44 + k * 6 + Math.round(Math.sin(ph * 2 + k));
      if (y > 2) ell(x, y + 4, 1.8, 1.8, (px, py) => (Math.hypot(px - x, py - y - 4) < 0.9 ? 1 : 0.6), { l: 1 });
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
return opabinia_mono;
},
function(){
const hallucigenia_mono = (() => {
  // 棘の古生物ハルキゲニア
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 4, OX = 4, OY = 0;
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
    const shake = Math.round(2 * Math.sin(ph * 2));
    const bob = Math.round(Math.sin(ph * 4));
    const bodyY = x => 39 + bob + Math.round(2.5 * Math.sin((x - 12) / 44 * Math.PI * 1.6));
    const legs = [19, 27, 35, 43, 50];
    const leg = (x, i, off, tone) => {
      const a = ph * 4 + i * 1.3 + off;
      const fx = x + Math.cos(a) * 3, fy = 60 - Math.max(0, Math.sin(a)) * 4;
      seg(x, bodyY(x) + 2, x - 1 + Math.cos(a), 52 + bob, 1.6, 1.3, tone, { l: 1 });
      seg(x - 1 + Math.cos(a), 52 + bob, fx, fy, 1.3, 1, tone, { l: 1 });
      line(fx - 1.5, fy + 1, fx + 1.5, fy + 1, B);
    };
    const spine = (x, dx, len, tone) => seg(x, bodyY(x) - 2, x + dx, bodyY(x) - len, 2, 0.4, tone);
    legs.forEach((x, i) => leg(x + 4, i, Math.PI, 0.2));
    [23, 31, 39, 47].forEach((x, i) => spine(x + 3, 3 + (i - 1), 22 + (i % 2) * 2, 0.3));
    spine(56, 6, 17, 0.3);
    group(() => {
      for (let x = 14; x < 54; x += 2) seg(x, bodyY(x), x + 2, bodyY(x + 2), 5.2, 5.2, [0.15, 0.8]);
      seg(54, bodyY(54), 62, bodyY(54) - 6 + shake, 4.5, 1.8, [0.15, 0.8]);
      for (let x = 18; x < 56; x += 5) {
        line(x, bodyY(x) - 3, x - 1, bodyY(x) + 4, B);
        dot(x + 2, bodyY(x + 2) - 2.5, W);
      }
    });
    [20, 28, 36, 44, 52].forEach((x, i) => {
      spine(x, -3 + i * 1.3, 24 - Math.abs(i - 2) * 2, [0.65, 1.2]);
      ell(x, bodyY(x) - 3, 2.8, 2.2, [0.2, 0.8], { l: 1 });
    });
    legs.forEach((x, i) => group(() => leg(x, i, 0, 0.8), 1));
    const hx = 11, hy = bodyY(14) - 2 + shake;
    group(() => {
      seg(16, bodyY(16), hx + 1, hy, 4.6, 4.2, [0.2, 0.85]);
      ell(hx, hy, 7, 6.5, [0.4, 1.15]);
      ell(hx - 2.5, hy - 1.5, 2, 2.3, 1, { l: 1 });
      ell(hx + 2.8, hy - 1.5, 2, 2.3, 1, { l: 1 });
      eye(hx - 3.2, hy - 2.6, f % 48 > 43);
      eye(hx + 2, hy - 2.6, f % 48 > 43);
      line(hx - 2, hy + 3.5, hx + 1.5, hy + 3.5, B);
    });
    for (let k = 0; k < 3; k++) {
      const w = Math.sin(ph * 4 + k) * 1.5;
      seg(8 + k * 2, hy + 6, 4 + k * 4 + w, hy + 12 - k, 1, 0.6, 0.6, { l: 1 });
    }
    seg(hx - 1, hy - 6, hx - 5 - shake, hy - 13, 0.9, 0.6, 0.5, { l: 1 });
    ell(hx - 5 - shake, hy - 13, 2, 2, [0.6, 1.2], { l: 1 });
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hallucigenia_mono;
},
function(){
const megalodon_mono = (() => {
  // 巨大ザメメガロドン
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 4, OX = 3, OY = 2;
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
    const open = t < 10 ? t / 10 : t < 15 ? 1 : t < 17 ? 1 - (t - 14) / 3 : 0;
    const op = Math.round(open * 9) + 2;
    const tail = Math.round(3 * Math.sin(ph * 4));
    const bob = Math.round(Math.sin(ph * 2));
    poly([[52, 30 + bob], [60, 12 + bob + tail], [65, 9 + bob + tail], [61, 32 + bob], [64, 50 + bob + tail], [59, 48 + bob + tail], [52, 38 + bob]], [0.15, 0.7]);
    poly([[29, 20 + bob], [43, 4 + bob], [42, 13 + bob], [47, 21 + bob]], [0.2, 0.75]);
    poly([[9, 40 + bob + op], [15, 46 + bob + op], [28, 51 + bob + op * 0.4], [40, 44 + bob], [32, 36 + bob], [24, 41 + bob + op * 0.5]], [0.7, 1.15]);
    poly([[4, 29 + bob], [13, 20 + bob], [27, 16 + bob], [42, 19 + bob], [55, 30 + bob], [57, 37 + bob], [46, 45 + bob], [33, 48 + bob], [31, 37 + bob], [20, 35 + bob], [7, 34 + bob]], (x, y) => {
      const yy = y - bob + Math.sin(x * 0.4) * 1.2;
      if (yy > 38 && x > 30) return 1;
      return yy < 21 ? 0.85 : yy < 27 ? 0.65 : yy < 34 ? 0.45 : 0.25;
    });
    if (op > 2) {
      poly([[7, 34 + bob], [20, 35 + bob], [31, 37 + bob], [32, 39 + bob], [24, 41 + bob + op * 0.5], [9, 40 + bob + op]], (x, y) => (y > 39 + bob + op * 0.45 && x > 13 ? 0.2 : 0), { l: 1 });
      ell(21, 40 + bob + op * 0.55, 7, 2.2, 0.5, { clip: true });
    }
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 4, y = 34 + bob + Math.floor(i * 0.5);
      poly([[x - 1.8, y], [x + 2.8, y], [x + 0.5, y + 5.5]], 1, { l: 1 });
    }
    for (let i = 0; i < 5; i++) {
      const x = 11 + i * 4, y = 41 + bob + op - Math.floor(i * op * 0.12);
      poly([[x - 1.8, y], [x + 2.8, y], [x + 0.5, y - 5]], 1, { l: 1 });
    }
    ell(17, 26 + bob, 3.8, 3.8, [0.8, 1.2]);
    ell(16.3, 26.2 + bob, 1.9, 2.1, 0, { l: 0 });
    dot(15.6, 25.3 + bob, W);
    line(12, 20.5 + bob, 21, 23 + bob, B, 3);
    dot(8, 28 + bob, B, 3);
    for (let i = 0; i < 4; i++) line(33 + i * 3, 25 + bob, 32 + i * 3, 33 + bob, B);
    const w = Math.round(2 * Math.sin(ph * 4 + 1));
    poly([[34, 40 + bob], [45, 39 + bob], [48, 54 + bob + w], [45, 62 + w], [40, 52 + bob]], [0.2, 0.8]);
    for (let k = 0; k < 6; k++) {
      const q = (f + k * 8) % 48;
      const x = 5 + (k * 19) % 56 + Math.round(Math.sin(q * 0.4)), y = 60 - q * 1.1;
      const r = k % 3 ? 1.3 : 2;
      if (y > 4) { ell(x, y, r, r, 1); dot(x - 0.4, y - 0.4, W); }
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
return megalodon_mono;
},
function(){
const carnotaurus_mono = (() => {
  // 角のあるカルノタウルス
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 4, OX = 3, OY = 2;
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
    const t = (f + 14) % 24;
    const roar = t >= 8 && t < 20;
    const sh = roar ? (t % 4 < 2 ? 1 : -1) : 0;
    const op = roar ? 6 : 1;
    const tw = Math.round(3 * Math.sin(ph * 2));
    const br = Math.round(Math.sin(ph * 4) * 0.6);
    const skin = [0.1, 0.75];
    seg(40, 42, 47, 50, 5, 3, 0.1);
    seg(47, 50, 43, 59, 2.6, 2.2, 0.1);
    ell(40, 60, 5, 2.5, 0.15);
    group(() => {
      seg(42, 35, 53, 32 - tw * 0.4, 8, 5, skin);
      seg(53, 32 - tw * 0.4, 62, 23 - tw, 5, 1.5, skin);
      for (let i = 0; i < 3; i++) line(47 + i * 5, 29 - i * 3 - tw * 0.3 * i, 49 + i * 5, 34 - i * 3 - tw * 0.3 * i, B, 3);
    });
    group(() => {
      ell(36, 37 + br, 13, 11.5, skin);
      seg(32, 34, 22 + sh, 24 + sh, 9, 7, skin);
      ell(30, 43 + br, 8, 6, (x, y) => (((y - br) * 2 | 0) % 5 === 0 ? 0.3 : 0.95), { clip: true });
      for (let i = 0; i < 9; i++) {
        const x = 25 + i * 3, y = 21 + Math.round(Math.abs(i - 5) * 0.4) + (i < 4 ? i * 2 : 8);
        ell(x, y, 1.3, 1.3, 0.9, { l: 1 });
      }
      for (let i = 0; i < 10; i++) ell(31.5 + (i * 7) % 17, 31 + (i * 5) % 13, 1.3, 0.9, 0.05, { l: 0 });
    });
    group(() => {
      ell(38, 43, 7.5, 8, [0.25, 0.9]);
      seg(38, 48, 42, 53, 4, 3, [0.25, 0.8]);
      seg(42, 53, 35, 60, 3, 2.4, [0.25, 0.8]);
      ell(32, 61, 6, 2.5, [0.2, 0.7], { l: 1 });
      for (let i = 0; i < 3; i++) dot(27.5 + i * 3, 63, W);
    });
    const w = roar && t % 4 < 2 ? 1 : 0;
    group(() => {
      seg(27, 39, 23, 43 + w, 2.2, 1.4, [0.5, 1]);
      line(23, 43 + w, 21, 45.5 + w, B);
      line(24.5, 44 + w, 24.5, 46.5 + w, B);
    });
    const hx = 17 + sh, hy = 21 + sh;
    poly([[hx - 12, hy + 4 + op], [hx - 9, hy + 8 + op], [hx + 7, hy + 9 + op * 0.3], [hx + 10, hy + 2], [hx - 2, hy + 4]], [0.5, 1]);
    if (roar) {
      poly([[hx - 12, hy + 3], [hx + 8, hy + 2], [hx - 11, hy + 4 + op]], 0, { l: 1 });
      ell(hx - 4, hy + 7, 5, 1.6, 0.6, { clip: true });
    }
    group(() => {
      ell(hx + 3, hy - 1, 10, 8.5, [0.15, 0.8]);
      poly([[hx - 13, hy - 3], [hx - 10, hy - 7], [hx + 4, hy - 8], [hx + 4, hy + 4], [hx - 13, hy + 3]], [0.35, 0.85], { l: 0 });
    });
    for (let i = 0; i < 5; i++) {
      poly([[hx - 12.5 + i * 3.4, hy + 3], [hx - 8.8 + i * 3.4, hy + 3], [hx - 10.8 + i * 3.4, hy + 7]], 1, { l: 1 });
    }
    ell(hx + 2, hy - 3, 3.2, 3, 1, { l: 1 });
    ell(hx + 1.6, hy - 2.8, 1.2, 2, 0, { l: 0 });
    dot(hx + 1.2, hy - 3.8, W);
    line(hx - 2, hy - 7.5, hx + 6.5, hy - 5, B, 3);
    ell(hx - 9, hy - 2, 1.4, 1.2, 0, { l: 0 });
    group(() => {
      poly([[hx - 2, hy - 6], [hx - 5, hy - 16], [hx + 3, hy - 8]], [0.7, 1.2]);
      poly([[hx + 6, hy - 7], [hx + 9, hy - 16], [hx + 11, hy - 6]], [0.7, 1.2]);
    });
    if (roar) {
      const k = t % 4;
      for (const dy of [-4, 2, 8]) halo([[4 - (k > 1 ? 1.5 : 0), hy + 14 + dy], [6.5, hy + 15 + dy]]);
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
return carnotaurus_mono;
},
function(){
const treehopper_mono = (() => {
  // 奇妙な角のツノゼミ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 2, OX = 4, OY = 4;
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
    const sw = Math.round(2 * Math.sin(ph * 2));
    const vib = f % 4 < 2 ? 0 : 2;
    poly([[44, 55], [52, 44], [64, 41], [59, 50], [50, 56]], [0.35, 0.95]);
    line(46, 54, 61, 43, B);
    for (let i = 0; i < 3; i++) line(50 + i * 3, 51 - i * 2.3, 50 + i * 3, 47 - i * 2, B, 1);
    seg(5, 61, 63, 53, 3.4, 2.8, [0.15, 0.7]);
    seg(14, 59, 7, 50, 1.6, 0.8, 0.45);
    group(() => {
      poly([[29, 41], [48, 33 - vib], [60, 38 - vib], [56, 45 - vib * 0.5], [34, 49]], [0.85, 1.15]);
      line(32, 44, 55, 37 - vib, B, 1);
      line(38, 46, 54, 43 - vib * 0.5, B, 1);
      line(45, 40 - vib * 0.6, 48, 45 - vib * 0.5, B, 1);
    });
    for (const [x, dx] of [[24, -5], [32, 0], [40, 5]]) {
      seg(x + 2, 46, x + dx + 2, 50, 1, 1, 0.2, { l: 1 });
      seg(x + dx + 2, 50, x + dx + 3, 56, 1, 1, 0.2, { l: 1 });
    }
    group(() => {
      ell(38, 47, 11, 6.5, [0.15, 0.85]);
      for (let x = 36; x < 48; x += 4) line(x, 42, x + 1, 53, B);
    });
    group(() => {
      ell(27, 44, 10, 8.5, [0.25, 0.9]);
      ell(19, 45, 7, 7, [0.45, 1.1], { l: 1 });
      ell(17, 43, 4, 4, [0, 0.3], { l: 1 });
      dot(15.8, 41.5, W, 4);
      line(14, 50, 17, 52, B);
    });
    for (const [x, dx] of [[21, -5], [28, -1], [36, 5]]) {
      group(() => {
        seg(x, 49, x + dx, 52, 1.3, 1.2, 0.75);
        seg(x + dx, 52, x + dx + (dx < 0 ? -1 : 1), 58, 1.2, 0.8, 0.75);
      }, 1);
    }
    const hubx = 29 + sw * 0.5, huby = 22;
    seg(27, 37, hubx, huby, 2.2, 1.5, [0.2, 0.8]);
    const balls = [[11 + sw, 16, 5], [23 + sw, 9, 4.5], [39 + sw, 9, 4.5], [46 + sw, 19, 4]];
    balls.forEach(([x, y, r], i) => {
      const dy = Math.round(Math.sin(ph * 2 + i * 1.5));
      seg(hubx, huby, x, y + dy, 1.2, 1, 0.55, { l: 1 });
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + i;
        line(x + Math.cos(a) * r, y + dy + Math.sin(a) * r, x + Math.cos(a) * (r + 2.8), y + dy + Math.sin(a) * (r + 2.8), B);
      }
      ell(x, y + dy, r, r, [0.1, 1]);
      dot(x - 1.5, y + dy - 1.8, W, 3);
    });
    group(() => {
      ell(hubx, huby, 3.2, 3.2, [0.2, 0.9]);
      seg(hubx + 1, huby + 2, 43 + sw, 29, 1.6, 1, 0.4);
      seg(43 + sw, 29, 58 + sw, 31, 1.2, 0.4, 0.4);
    }, 1);
    line(16, 39, 7, 33 + sw, B);
    ell(6.5, 32.5 + sw, 1.4, 1.4, 0.8, { l: 1 });
    if (f % 4 < 2) { halo([[59, 29], [61, 28]]); halo([[63, 33], [64, 34]]); }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return treehopper_mono;
}
]);
