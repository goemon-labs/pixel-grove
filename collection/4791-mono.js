window.pixelBatch("4791-mono",[
function(){
const butterfly_wings_back_mono = (() => {
  // 背中の蝶の羽 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const open = 0.74 + 0.26 * Math.cos(ph * 2);
    const lift = (1 - open) * 8;
    function side(s) {
      const X = v => 35 + s * (2 + v * open);
      const up = [[X(0), 33], [X(8), 17 - lift], [X(17), 9 - lift * 0.5], [X(27), 8], [X(28), 17], [X(25), 29], [X(18), 36], [X(2), 39]];
      part(() => poly(up, 0), 3);
      part(() => poly(up.map(p => [35 + s * 4 + (p[0] - 35 - s * 4) * 0.8, 29 + (p[1] - 29) * 0.78]),
        (x, y) => clamp(1.08 - Math.hypot(x - 35, y - 34) / 27, 0.14, 1)), 1);
      for (const v of [[22, 13], [24, 24], [17, 33], [13, 15]]) line(35 + s * 4, 33, X(v[0] * 0.92), v[1] - lift * 0.3, 0, 2);
      const low = [[X(0), 39], [X(14), 38], [X(22), 43 + lift * 0.5], [X(20), 53 + lift], [X(13), 61], [X(7), 58], [X(1), 48]];
      part(() => poly(low, 0), 3);
      part(() => poly(low.map(p => [35 + s * 5 + (p[0] - 35 - s * 5) * 0.74, 45 + (p[1] - 45) * 0.72]),
        (x, y) => clamp(1.12 - Math.hypot(x - 35, y - 39) / 22, 0.2, 0.95)), 1);
      line(35 + s * 4, 42, X(12), 55, 0, 2);
      line(35 + s * 4, 42, X(17), 45, 0, 2);
      // 白斑
      for (const d of [[26, 11, 1.6], [26.5, 17, 1.3], [25, 23, 1.3], [22.5, 29, 1], [21, 9.5, 1], [20, 46, 1.2], [18, 53, 1.3], [13, 58, 1]]) {
        const y = d[1] - (d[1] < 15 ? lift * 0.4 : 0) + (d[1] > 40 ? lift * 0.6 : 0);
        ell(X(d[0] * 0.98), y, d[2], d[2], 1);
      }
    }
    side(-1);
    side(1);
    // 背中を向けた人物
    part(() => { rect(30.4, 50, 3.8, 11, 0.95); rect(36.8, 50, 3.8, 11, 0.95); }, 2);
    part(() => rr(29, 59, 6, 4, 1, 0.14), 2);
    part(() => rr(36, 59, 6, 4, 1, 0.14), 2);
    part(() => poly([[31, 32], [40, 32], [42, 43], [46, 53], [25, 53], [29, 43]], (x, y) => 1.04 - Math.max(0, x - 33) / 24 - (y > 50 ? 0.25 : 0)), 3);
    line(30, 43, 41, 43, 0, 2);
    for (const x of [31, 35.5, 40]) line(35.5 + (x - 35.5) * 0.6, 45, x + (x - 35.5) * 0.7, 52, 0);
    part(() => seg(30, 35, 27, 46, 1.8, 1.5, 0.95), 2);
    part(() => seg(41, 35, 44, 46, 1.8, 1.5, 0.95), 2);
    part(() => {
      ell(35.5, 25, 8.5, 8.5, 0.12);
      poly([[28, 27], [43, 27], [40, 36], [35, 33], [31, 36]], 0.12);
    }, 3);
    line(35.5, 17.4, 35.5, 24, 0);
    lines([[30, 24], [31, 20.6], [34, 19]], 1, 2);
    lines([[41, 24], [40.4, 21.4]], 1);
    line(31, 29, 32, 33.6, 0.7); line(39.4, 29, 39, 32, 0.7);
    // 鱗粉
    for (let i = 0; i < 10; i++) {
      const t = ((f + i * 19) % 48) / 48;
      const s = i % 2 ? 1 : -1;
      const x = 35 + s * (10 + (i * 7) % 18) * open + Math.sin(t * 9 + i) * 2, y = 30 + t * 32 + (i % 4) * 2;
      if (y > 64) continue;
      const big = (f + i) % 6 < 3;
      part(() => ell(x, y, big ? 1.1 : 0.7, big ? 1.1 : 0.7, 1), big ? 2 : 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return butterfly_wings_back_mono;
},
function(){
const zipline_ride_mono = (() => {
  // ジップライン滑走 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const g = f < 36 ? Math.pow(f / 36, 1.6) : 1 - ease(36, 47, f);
    const fast = f > 10 && f < 36;
    const rope = x => 14 + (x - 8) * 22 / 54;
    const wood = x0 => (x, y) => 0.62 - (x - x0) / 14 - (rnd(x * 2, y * 0.5) > 0.82 ? 0.3 : 0);
    for (const x of [11, 59]) part(() => ell(x, 60, 5.4, 2.6, (px, py) => (rnd(px * 2, py * 2) > 0.6 ? 0.2 : 0.62)), 2);
    // 支柱
    part(() => { rect(8, 10, 5, 50, wood(8)); seg(10, 25, 17, 59, 1.2, 1.2, 0.34); }, 3);
    part(() => { rect(58, 31, 5, 29, wood(58)); seg(59, 42, 53, 59, 1.2, 1.2, 0.34); }, 3);
    part(() => rect(7, 9, 7, 3, 0.18), 2);
    part(() => rect(57, 30, 7, 3, 0.18), 2);
    const flag = Math.sin(ph * 4);
    part(() => poly([[14, 9], [23, 11 + flag], [14, 13.4]], 0.9), 2);
    // 綱
    part(() => seg(9, 13.4, 61, 35.4, 0.6, 0.6, 1), 2);
    // 滑車と乗り手
    const x = 20 + g * 26, y = rope(x);
    const swing = fast ? 3 : Math.sin(ph * 4);
    const bx = x - swing, by = y + 17;
    part(() => path([[x, y + 3], [bx, by + 5]], 0.8, 0.8, 0.6), 2);
    part(() => {
      seg(bx + 1, by + 5, bx + 8, by + 6, 2.6, 2.2, 0.14);
      seg(bx + 8, by + 6, bx + 11 - swing, by + 12, 2.2, 1.8, 0.14);
    }, 2);
    line(bx + 2, by + 3.8, bx + 8, by + 4.6, 1);
    part(() => ell(bx + 12 - swing, by + 13, 2.8, 2, 0.95), 2);
    part(() => seg(bx - 1, by - 2, bx, by + 4, 4, 4.2, (px) => 0.84 - (px - bx + 4) / 18), 3);
    part(() => ell(bx, by + 8, 7, 2, 0.4), 2);
    part(() => seg(bx - 3, by - 1, x - 3, y + 6, 1.8, 1.4, 0.95), 2);
    part(() => ell(bx - 1.5, by - 6, 6.2, 6, 1), 3);
    part(() => {
      ell(bx - 2, by - 11, 6.4, 3.4, 0.24);
      rect(bx - 8, by - 10.4, 12, 1.4, 0.05);
    }, 2);
    line(bx - 5, by - 12.4, bx - 1, by - 13.4, 1, 2);
    if (fast) part(() => poly([[bx - 6, by - 7], [bx - 12.4, by - 9], [bx - 7, by - 3]], 0.1), 2);
    rr(bx - 2.4, by - 6.6, 1.6, 2.4, 0.7, 0); rr(bx + 1.8, by - 6.6, 1.6, 2.4, 0.7, 0);
    lines([[bx - 1, by - 2.4], [bx + 0.4, by - 1.4], [bx + 1.8, by - 2.4]], 0, 2);
    line(bx - 4.6, by - 3, bx - 3.4, by - 3, 0.3, 2);
    part(() => { seg(bx + 5, by + 1, x + 7, y + 6, 1.8, 1.5, 0.95); seg(x + 7, y + 6, x + 2, y + 4, 1.5, 1.8, 0.95); }, 2);
    part(() => rr(x - 2, y + 1, 5, 6, 1, 0.3), 2);
    part(() => ball(x, y, 3.8, 3.8, 0.3, 1.1), 3);
    ell(x, y, 1.2, 1.2, 0);
    // 風の線
    if (fast) part(() => {
      for (let i = 0; i < 5; i++) {
        const s = (f * 3 + i * 7) % 14;
        const sx = x - 9 - s, sy = y + 6 + i * 6;
        const ex = Math.max(sx - 7, 14);
        if (sx > 15 && sy < 62) seg(sx, sy, ex, sy - (sx - ex) * 0.4, 0.65, 0.3, 1);
      }
    }, 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return zipline_ride_mono;
},
function(){
const towel_warmer_mono = (() => {
  // タオルウォーマー 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const open = ease(6, 18, f) - ease(34, 46, f);
    // 本体
    for (const x of [16, 46]) part(() => rect(x, 59, 5, 5, 0.14), 2);
    part(() => rr(12, 17, 42, 44, 4, (x, y) => 1.08 - Math.max(0, x - 45) / 16 - Math.max(0, y - 57) / 12), 3);
    part(() => rect(17, 19.6, 10, 3.8, 0.06), 1);
    line(18.4, 21.4, 21, 21.4, 1, 2); line(23, 21.4, 25.4, 21.4, 1, 2);
    part(() => ell(47, 21.5, 2, 2, f % 24 < 12 ? 1 : 0.35), 2);
    if (f % 24 < 12) ell(47, 21.5, 0.7, 0.7, 0);
    part(() => ell(41, 21.5, 2, 2, 0.5), 2);
    // 庫内
    part(() => rect(16, 26, 34, 31, 0.14), 2);
    line(16, 41, 50, 41, 1, 2); line(16, 56, 50, 56, 1, 2);
    function towel(x, y, v) {
      part(() => ball(x, y, 5.6, 5.4, v - 0.25, v + 0.2), 2);
      const p = [];
      for (let k = 0; k < 18; k++) p.push([x + Math.cos(k * 0.55) * k * 0.22, y + Math.sin(k * 0.55) * k * 0.22]);
      lines(p, 0, 2);
    }
    towel(23, 35, 0.66); towel(35, 35, 1.0); towel(44, 36, 0.42);
    towel(22, 50, 0.42); towel(33, 50, 0.66); towel(44, 50, 1.0);
    // ガラス扉（左開き）
    const w = 36 - open * 31, skew = open * 4;
    const q = [[15, 25], [15 + w, 25 - skew], [15 + w, 58 + skew], [15, 58]];
    if (open < 0.02) {
      part(() => { rect(15, 25, 36, 1.6, 1); rect(15, 56.4, 36, 1.6, 1); rect(15, 25, 1.6, 33, 1); rect(49.4, 25, 1.6, 33, 1); }, 2);
    } else {
      part(() => poly(q, (x, y) => (((x + y * 0.8) % 13) < 3.4 ? 1 : 0.76)), 3);
      for (let i = 0; i < 4; i++) line(q[i][0], q[i][1], q[(i + 1) % 4][0], q[(i + 1) % 4][1], 1, 2);
    }
    if (open < 0.3) {
      part(() => { seg(18, 40, 26.4, 28.6, 0.55, 0.55, 1); seg(20, 43, 27, 34, 0.35, 0.35, 1); seg(40, 54, 47, 44, 0.45, 0.45, 1); }, 1);
    }
    part(() => rect(15 + w - 3, 36, 2, 12, 0.3), 2);
    // あふれる湯気
    if (open > 0.3) {
      for (let i = 0; i < 6; i++) {
        const t = ((f * 2 + i * 8) % 48) / 48;
        const x = 24 + i * 5.5 + Math.sin(t * 6 + i) * 3, y = 32 - t * 23;
        const r = (1 + Math.sin(t * Math.PI) * 2.6) * open;
        part(() => ell(x, y, r, r, (px, py) => (px - x + py - y > r * 0.6 ? 0.7 : 1)), 1);
      }
    } else {
      steam(26, 13, f, 4, 4); steam(40, 13, f, 16, 4);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return towel_warmer_mono;
},
function(){
const mead_horn_mono = (() => {
  // 角杯のはちみつ酒 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const silver = x => 0.78 + Math.sin(x * 1.5) * 0.25;
    // 台座
    part(() => {
      path([[19, 56], [28, 46]], 2, 2, silver);
      path([[36, 57], [28, 46]], 2, 2, silver);
      ell(19, 59, 4, 2.4, silver); ell(37, 60, 4, 2.4, silver);
    }, 3);
    // 角
    const P0 = [23, 24], P1 = [24, 50], P2 = [44, 62], P3 = [61, 43];
    const bez = t => {
      const u = 1 - t;
      return [0, 1].map(i => u * u * u * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t * t * t * P3[i]);
    };
    const rad = t => 13.5 * (1 - t) + 1.2;
    const nodes = [];
    for (let i = 0; i <= 24; i++) nodes.push(bez(i / 24));
    part(() => {
      for (let i = 0; i < 24; i++) {
        const a = nodes[i], b = nodes[i + 1], r0 = rad(i / 24), r1 = rad((i + 1) / 24);
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
        seg(a[0], a[1], b[0], b[1], r0, r1, (x, y) => {
          const v = ((x - a[0]) * nx + (y - a[1]) * ny) / r0;
          return clamp(0.42 + v * 0.55 - i / 90, 0.03, 0.95);
        });
      }
    }, 3);
    // 角の筋と銀の帯
    function across(t, k, tone, w) {
      const a = bez(t), b = bez(t + 0.02);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, r = rad(t) * k;
      line(a[0] - nx * r, a[1] - ny * r, a[0] + nx * r, a[1] + ny * r, tone, w);
    }
    for (const t of [0.36, 0.41, 0.72, 0.77]) across(t, 0.8, 0, 2);
    for (const t of [0.22, 0.56]) {
      const a = bez(t), b = bez(t + 0.065);
      part(() => seg(a[0], a[1], b[0], b[1], rad(t) * 1.02, rad(t + 0.065) * 1.02, (x, y) => 0.95 - (rnd(x * 3, y * 3) > 0.85 ? 0.5 : 0)), 2);
      for (const k of [-0.55, 0, 0.55]) {
        const m = bez(t + 0.032), n = bez(t + 0.05);
        const dx = n[0] - m[0], dy = n[1] - m[1], L = Math.hypot(dx, dy);
        ell(m[0] - dy / L * rad(t) * k, m[1] + dx / L * rad(t) * k, 0.9, 0.9, 0);
      }
    }
    const e = bez(1);
    part(() => ball(e[0], e[1], 3.1, 3.1, 0.4, 1.2), 3);
    // 縁と酒
    part(() => ell(23, 22, 17, 7.5, x => 1.05 - (x - 6) / 60), 3);
    for (let x = 10; x < 38; x += 4.6) ell(x, 27 + 2 * Math.sin((x - 6) / 34 * Math.PI), 0.8, 0.8, 0);
    part(() => ell(23, 21, 14, 5, 0.45), 2);
    // 泡
    [[13, 20, 3.6], [19, 16, 5], [27, 17, 4.6], [33, 20, 3.4], [23, 20, 4.4], [17, 21, 3.2], [29, 21, 3.2]].forEach((b, i) => {
      const s = Math.sin(ph * 3 + i * 2) * 0.6;
      part(() => ball(b[0], b[1] - s, b[2] + s * 0.4, b[2] * 0.85 + s * 0.4, 0.7, 1.25), 2);
      ell(b[0] + 1, b[1] - s + 0.6, 0.6, 0.6, 0.2);
    });
    // あふれる泡
    const t = f % 48;
    const len = 4 + ease(0, 30, t) * 12 - ease(40, 47, t) * 12;
    part(() => { seg(11, 23, 10, 23 + len, 2.6, 1.8, 1); ell(10, 24 + len, 2.4, 2.8, 1); }, 2);
    line(11.4, 24, 10.8, 22 + len, 0.6);
    // 蜜の滴
    const d = (f + 20) % 24, dy = 31 + d * d * 0.055;
    part(() => { ell(36, dy, 2, 2.4, 0.5); seg(36, dy - 3.6, 36, dy - 1, 0.3, 1.3, 0.5); }, 2);
    ell(35.3, dy - 0.6, 0.7, 0.8, 1);
    [[8, 9], [40, 9], [52, 24]].forEach((p, i) => {
      const s = (f + i * 8) % 24;
      if (s < 10) spark(p[0], p[1], s < 3 || s > 6 ? 3 : 6);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mead_horn_mono;
},
function(){
const paper_cutting_red_mono = (() => {
  // 赤い切り紙細工 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  // 切り紙の型は先に表へ焼いておく（1=紙, 0=透かし, -1=外）
  const G = 4, GW = 64 * G + 1;
  const sheet = new Int8Array(GW * GW).fill(-1);
  function fish(u, v) {
    const bend = v - u * u * 0.012;
    if ((u * u) / 56 + (bend * bend) / 18 <= 1) {
      if (Math.hypot(u - 4, bend + 0.5) < 1.3) return 0;
      if (Math.abs(u - 1 + bend * bend * 0.12) < 0.6 && Math.abs(bend) < 3) return 0;
      return 1;
    }
    if (u < -5 && u > -12.5 && Math.abs(bend) < (-u - 5) * 0.75 + 0.6) return u < -9.5 && Math.abs(bend) < (-u - 9.5) * 0.9 ? 0 : 1;
    if (u > -3 && u < 2 && Math.abs(bend) > 3.6 && Math.abs(bend) < 6.2 - (u + 3) * 0.5) return 1;
    return 0;
  }
  function flower(u, v, size) {
    const r = Math.hypot(u, v), a = Math.atan2(v, u);
    const edge = size * (0.62 + 0.38 * Math.pow(Math.abs(Math.cos(a * 2.5)), 0.5));
    if (r > edge) return 0;
    if (r > 1.6 && r < 2.8) return 0;
    if (r > 3.6 && r < edge - 1.4 && Math.abs(Math.sin(a * 2.5)) < 0.24) return 0;
    return 1;
  }
  for (let j = 0; j < GW; j++) for (let i = 0; i < GW; i++) {
    const u = i / G - 32, v = j / G - 32;
    const r = Math.hypot(u, v), a = Math.atan2(v, u);
    if (r > 27.4 + 2.2 * Math.abs(Math.cos(a * 8))) continue;
    let paper = false;
    if (r > 23) {
      const k = ((a / 6.2832 * 16 + 0.5) % 1 + 1) % 1;
      paper = Math.hypot((k - 0.5) * r * 0.39, r - 25.8) >= 1.6;
    } else {
      if (fish(u - 2, -v - 16) || fish(-u - 2, v - 16)) paper = true;
      if (flower(u - 17, v, 6.5) || flower(u + 17, v, 6.5) || flower(u, v, 7.6)) paper = true;
      for (let n = 0; n < 4; n++) {
        const q = n * Math.PI / 2 + Math.PI / 4;
        const lu = u * Math.cos(q) + v * Math.sin(q), lv = -u * Math.sin(q) + v * Math.cos(q);
        if (Math.abs(lv) < 0.8 && lu > 7 && lu < 24) paper = true;
        if ((lu - 18) * (lu - 18) + lv * lv < 6) paper = lu < 17 || Math.abs(lv) > 0.6;
      }
    }
    sheet[j * GW + i] = paper ? 1 : 0;
  }
  function scene(f, ph) {
    const open = 0.93 + 0.07 * Math.sin(ph);
    const rot = Math.sin(ph) * 0.07, C = Math.cos(rot), Sn = Math.sin(rot);
    const beam = ((f * 2) % 96) - 20;
    part(() => region(4, 4, 66, 66, (x, y) => {
      const dx = (x - 35) / open, dy = (y - 35) / open;
      const i = Math.round((dx * C + dy * Sn + 32) * G), j = Math.round((-dx * Sn + dy * C + 32) * G);
      if (i < 0 || j < 0 || i >= GW || j >= GW) return null;
      const v = sheet[j * GW + i];
      if (v < 0) return null;
      const glow = Math.abs(x + y * 0.5 - 17 - beam);
      if (v) return glow < 3 ? 0.42 : 0.1 - (x - 35 + y - 35) / 500;
      return glow < 9 ? 1 : 0.86;
    }), 3);
    const s = f % 24;
    if (s < 10) spark(60, 10, s < 3 || s > 6 ? 3 : 6);
    else if (s > 12 && s < 22) spark(9, 60, s < 15 || s > 18 ? 3 : 6);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return paper_cutting_red_mono;
},
function(){
const petanque_balls_mono = (() => {
  // ペタンク 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 砂地
    part(() => ell(35, 48, 29, 15, (x, y) => {
      const s = rnd(x * 2.1, y * 2.1);
      if (s > 0.9) return 0.05;
      return 0.52 - (y - 40) / 70 + (s < 0.14 ? 0.45 : 0);
    }), 3);
    const go = f < 18 ? 1 - Math.pow(1 - f / 18, 1.8) : f < 30 ? 1 : 1 - ease(30, 47, f);
    const push = ease(18, 24, f) - ease(32, 46, f);
    const mx = 15 + go * 14.5, my = 52 - go * 4;
    function ball2(x, y, r, a) {
      ell(x + 2.5, y + r - 1.5, r + 0.5, 3, 0.22);
      part(() => {
        ell(x, y, r, r, (px, py) => {
          const nx = (px - x) / r, ny = (py - y) / r;
          const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          if (ny > 0.62 && nx * nx + ny * ny < 0.86) return 0.5;
          return clamp(0.1 + (l + 0.35) * 0.85, 0.04, 1);
        });
      }, 3);
      const c = Math.cos(a), s = Math.sin(a);
      for (const off of [-0.24, 0.24]) {
        const p = [];
        for (let k = -8; k <= 8; k++) {
          const t = k / 8.6 * r * 0.86, w = Math.sqrt(Math.max(0, r * r - t * t));
          const bow = off * r + Math.sin(a * 1.3) * w * 0.3;
          const px = x + c * t - s * bow, py = y + s * t + c * bow;
          if (Math.hypot(px - x, py - y) < r - 1.2) p.push([px, py]);
        }
        lines(p, 0, 2);
      }
      ell(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.2, 1);
    }
    ball2(47, 31, 8.5, -0.5);
    ball2(43 + push * 6, 46 - push * 1.5, 10.5, 0.7 + push * 1.4);
    ell(59, 56.5, 3.4, 1.6, 0.22);
    part(() => ball(57.5, 54, 3.9, 3.9, 0.7, 1.3), 3);
    ball2(mx, my, 10.5, mx / 4.5);
    if (f > 2 && f < 16) part(() => {
      for (let i = 0; i < 4; i++) {
        const x = mx - 12 - i * 2 - (f % 3), y = my + 7 + (i % 2) * 3;
        if (x > 4) ell(x, y, 1, 0.9, 1);
      }
    }, 2);
    if (f >= 18 && f < 25) {
      const x = 37, y = 43, k = f - 18;
      part(() => {
        for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          seg(x + d[0] * (3 + k * 0.7), y + d[1] * (3 + k * 0.7), x + d[0] * (5 + k * 0.7), y + d[1] * (5 + k * 0.7), 0.7, 0.4, 1);
        }
      }, 2);
      spark(x, y, k < 3 ? 8 : 5);
    }
    if (f % 24 >= 8 && f % 24 < 14) spark(44, 26, 5);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return petanque_balls_mono;
},
function(){
const kodama_mono = (() => {
  // こだまの木霊 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const bark = (x, y) => (Math.sin(x * 1.3 + y * 2.6) > 0.7 ? 0.05 : 0.34);
    const moss = (x, y) => (rnd(x * 2.2, y * 2.2) > 0.68 ? 0.85 : 0.3);
    // 枝と苔
    part(() => {
      path([[10, 58], [23, 55], [44, 57], [59, 51]], 4.4, 2.6, bark);
      path([[46, 57], [55, 62], [61, 62]], 2, 1.2, bark);
      path([[16, 56], [12, 48]], 1.8, 1, bark);
    }, 3);
    lines([[12, 56], [22, 53], [40, 54.4]], 1);
    for (const m of [[13, 54, 4.6, 2.6], [21, 52, 6, 3], [47, 53, 7, 3], [55, 50, 4, 2.2], [32, 55, 8, 2.6]]) {
      part(() => ell(m[0], m[1], m[2], m[3], moss), 2);
      line(m[0] - m[2] * 0.6, m[1] - m[3] * 0.5, m[0] + m[2] * 0.1, m[1] - m[3] * 0.75, 1, 2);
    }
    for (const l of [[11, 46], [59, 46]]) { part(() => ell(l[0], l[1], 3.4, 2.2, 0.55), 2); line(l[0] - 2, l[1] + 0.6, l[0] + 2, l[1] - 0.6, 1); }
    // 体
    const body = (x, y) => 1.02 - Math.max(0, x - 36) / 18;
    part(() => poly([[29, 37], [40, 37], [43, 52], [26, 52]], body), 3);
    part(() => seg(29, 40, 24, 49, 2.4, 2, 0.9), 2);
    part(() => seg(40, 40, 45, 49, 2.4, 2, 0.76), 2);
    const kick = Math.sin(ph * 2);
    part(() => seg(31, 51, 29 - kick, 61, 2.6, 2.2, 0.95), 2);
    part(() => seg(39, 51, 41 + kick, 61, 2.6, 2.2, 0.82), 2);
    // 頭をくるりと傾ける
    const tilt = 0.42 * Math.sin(ph) + (f >= 30 && f < 40 ? (f % 2 ? 0.12 : -0.12) : 0);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const at = (u, v) => [34.5 + u * c - v * s, 38 + u * s + v * c];
    const h = at(0, -14);
    part(() => region(h[0] - 17, h[1] - 17, h[0] + 17, h[1] + 17, (x, y) => {
      const dx = x - h[0], dy = y - h[1];
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const nx = u / 15.5, ny = v / (v < 0 ? 15 : 13.5), d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (d > 0.82 && nx > 0.2 && d < 0.92) return 0.96;
      return clamp(1.2 - Math.max(0, nx * 0.55 + ny * 0.75 + d * 0.3 - 0.1) * 0.75, 0.55, 1);
    }), 3);
    const e1 = at(-6, -14), e2 = at(5.5, -12.5), m = at(0.5, -6);
    ell(e1[0], e1[1], 2.8, 3.6, 0);
    ell(e2[0], e2[1], 2.3, 3, 0);
    ell(e1[0] - 0.8, e1[1] - 1.2, 0.9, 1, 1); ell(e2[0] - 0.7, e2[1] - 1, 0.8, 0.8, 1);
    ell(m[0], m[1], 1.8, 1.4 + (f >= 30 && f < 40 ? 0.8 : 0), 0);
    // 頭の若葉
    const top = at(0.6, -28), leaf = at(5, -29.6);
    part(() => { seg(top[0], top[1] + 0.6, leaf[0], leaf[1], 0.7, 0.7, 0.3); ell(leaf[0], leaf[1], 3.6, 2.2, 0.45); }, 2);
    line(leaf[0] - 2.4, leaf[1] + 0.4, leaf[0] + 2.4, leaf[1] - 0.6, 1);
    // こぼれる光の粒
    for (let i = 0; i < 9; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = (i % 2 ? 53 : 12) + Math.sin(i * 2.3 + t * 5) * 4 + (i % 3) * 2, y = 10 + (i % 4) * 3 + t * 32;
      if (t < 0.75 && (f + i) % 8 < 5) spark(x, y, 3);
      else part(() => ell(x, y, 0.8, 0.8, 1), 2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return kodama_mono;
},
function(){
const kebaya_mono = (() => {
  // ケバヤ衣装 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sway = Math.sin(ph * 2) * 2.4;
    const s = sway * 0.4;
    // 首元の芯
    part(() => { rect(32, 7.6, 7, 8.4, x => 0.9 - (x - 32) / 12); ell(35.5, 7.4, 4.5, 2, 0.7); }, 3);
    // 腰巻き（蝋染め）
    part(() => region(20, 38, 50, 63.4, (x, y) => {
      const t = (y - 38) / 25, off = sway * t * t;
      const half = 11 + 3 * Math.sin(Math.min(1, t * 2.2) * Math.PI / 2) - t * 2.4;
      const u = x - 35 - off, w = y - 38;
      if (Math.abs(u) > half) return null;
      if (y > 59) {
        if (y < 60.2) return 1;
        if (y > 62.2) return 0.1;
        return ((u % 4) + 4) % 4 < 2 ? 1 : 0;
      }
      const d = (((u + w) % 8) + 8) % 8, e = (((u - w) % 8) + 8) % 8;
      if (d < 0.9 || e < 0.9) return 0.95;
      if (Math.hypot(d - 4.4, e - 4.4) < 1.1) return 1;
      if (Math.hypot(d - 4.4, e - 4.4) < 2.3) return 0;
      return u > half * 0.5 ? 0.06 : 0.24;
    }), 3);
    line(39, 41, 39 + sway, 63, 0, 2);
    line(40.4, 41, 40.4 + sway, 63, 0.9);
    // 袖
    part(() => path([[24, 18], [15, 28], [10 + s, 42]], 5.2, 3.4, (x, y) => 0.82 - (rnd(x * 2.2, y * 2.2) > 0.9 ? 0.3 : 0)), 3);
    part(() => path([[47, 18], [56, 28], [61 + s, 42]], 5.2, 3.4, (x, y) => 0.72 - (rnd(x * 2.2, y * 2.2) > 0.9 ? 0.3 : 0)), 3);
    // 上衣
    part(() => poly([[29, 13], [42, 13], [50, 17], [47, 28], [44, 34], [49 + sway * 0.4, 49], [40, 45], [35.5, 50], [31, 45], [22 + sway * 0.4, 49], [27, 34], [24, 28], [21, 17]],
      (x, y) => 1.02 - Math.max(0, x - 40) / 30 - (y > 44 ? 0.12 : 0)), 3);
    // 胸元の内衣
    part(() => poly([[30, 13], [41, 13], [35.5, 28]], 0.9), 1);
    part(() => poly([[31, 20], [40, 20], [35.5, 29.4]], 0.2), 1);
    lines([[29, 13], [35.5, 30.4], [42, 13]], 0, 2);
    lines([[26.6, 14], [33.6, 30], [34.6, 33]], 0.3);
    lines([[44.4, 14], [37.4, 30], [36.4, 33]], 0.3);
    line(35.5, 31, 35.5, 47, 0);
    for (const y of [32.6, 38.6]) { part(() => ball(35.5, y, 2.3, 2.3, 0.35, 1.3), 2); ell(35.5, y, 0.6, 0.6, 0); }
    // 花の刺繍
    [[26, 20], [45, 21], [28.6, 40], [42.6, 41], [29.4, 28], [41.6, 29], [19, 25], [52, 25], [13 + s, 35], [58 + s, 35]].forEach((p, i) => {
      const x = p[0], y = p[1];
      const lit = Math.floor((f + i * 7) / 4) % 6 === 0;
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * 6.283 - 1.57;
        ell(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, 0.85, 0.85, 0);
      }
      ell(x, y, 0.8, 0.8, 1);
      line(x + 1.4, y + 2, x + 3, y + 2.8, 0, 2);
      if (lit) spark(x, y, 5);
    });
    for (let x = 24; x < 48; x += 3) ell(x + sway * 0.4, 45.6 - (x > 31 && x < 40 ? 1 : 0), 0.6, 0.6, 0);
    // 手元
    part(() => ell(10 + s, 45.4, 2.4, 2.8, 0.86), 2);
    part(() => ell(61 + s, 45.4, 2.4, 2.8, 0.86), 2);
    line(7.6 + s, 41.6, 13 + s, 43, 0, 2); line(58 + s, 43, 63.4 + s, 41.6, 0, 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return kebaya_mono;
},
function(){
const archerfish_mono = (() => {
  // テッポウウオ 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const hit = 18;
    const bob = Math.sin(ph * 2) * 1.2;
    // 水中
    part(() => region(7, 29.6, 63, 63, (x, y) => {
      const top = 31 + Math.sin(x * 0.42 + ph * 3);
      if (y < top - 0.6) return null;
      const dx = Math.max(14 - x, 0, x - 56), dy = Math.max(y - 56, 0);
      if (dx * dx + dy * dy > 49) return null;
      if (y < top + 0.8) return 1;
      return 0.62 - (y - 31) / 70 + (Math.sin(x * 0.5 + y * 0.9 - ph * 2) > 0.93 ? 0.35 : 0);
    }), 2);
    for (const w of [[12, 14, 0], [57, 11, 2]]) {
      const p = [];
      for (let k = 0; k <= w[1]; k += 2) p.push([w[0] + Math.sin(k * 0.55 - ph * 2 + w[2]) * 1.6, 61 - k]);
      part(() => path(p, 1.1, 0.6, 0.1), 1);
    }
    // 魚
    const cx = 26, cy = 47 + bob, a = -0.55, ux = Math.cos(a), uy = Math.sin(a);
    const at = (u, v) => [cx + ux * u - uy * v, cy + uy * u + ux * v];
    const wag = Math.sin(ph * 4) * 2;
    const ray = (x, y) => (((x + y * 1.4) % 3) + 3) % 3 < 0.8 ? 0.35 : 0.96;
    part(() => poly([at(-11, -2), at(-17, -7.6 + wag), at(-15, wag * 0.6), at(-17, 6.6 + wag), at(-11, 2)], ray), 3);
    part(() => poly([at(-9, -6), at(-5, -13), at(3, -7)], ray), 3);
    part(() => poly([at(-9, 6), at(-7, 12), at(0, 7)], ray), 3);
    part(() => region(5, 28, 52, 66, (x, y) => {
      const u = (x - cx) * ux + (y - cy) * uy, v = -(x - cx) * uy + (y - cy) * ux;
      const top = u > 0 ? 8.4 * (1 - Math.pow(u / 16, 1.5)) : 8.4 * (1 - Math.pow(u / -15, 2) * 0.72);
      const bot = 8.8 * (1 - Math.pow(Math.abs(u) / (u > 0 ? 16.5 : 17), 2));
      if (u > 15 || u < -13 || v < -Math.max(top, 1) || v > Math.max(bot, 1.5)) return null;
      for (const b of [-9, -3, 3]) {
        if (Math.abs(u - b + v * 0.1) < 1.8 && v < 2.5 + (b === -3 ? 1.5 : 0)) return 0;
      }
      if (v < -5.5) return 0.45;
      return clamp(1.12 - v / 30 - (((u * 1.2 + Math.floor(v / 2)) % 2.4 + 2.4) % 2.4 < 0.7 && v > 1 && v < 5 ? 0.35 : 0), 0, 1);
    }), 3);
    const eye = at(8, -2.5);
    part(() => ell(eye[0], eye[1], 3.5, 3.5, 1), 2);
    ell(eye[0] + 0.8, eye[1] - 0.6, 2, 2.1, 0);
    ell(eye[0] + 0.2, eye[1] - 1.3, 0.7, 0.7, 1);
    const g0 = at(3, -4), g1 = at(2, 0), g2 = at(3.5, 5);
    lines([g0, g1, g2], 0, 2);
    part(() => poly([at(-1, 1), at(-8, 3 + wag * 0.5), at(-2, 6)], ray), 2);
    const mo = at(14.6, 0.5), m2 = at(10, 2.5);
    line(mo[0], mo[1], m2[0], m2[1], 0, 2);
    // 枝と葉
    part(() => path([[61.6, 9], [56, 11], [52, 17]], 1.6, 1.2, 0.25), 2);
    part(() => poly([[55, 11], [53, 6], [44, 7], [41, 10], [48, 13]], (x, y) => (y < 9 + (x - 41) / 14 ? 0.55 : 0.24)), 3);
    line(42.6, 10, 54, 9.4, 1, 2);
    part(() => poly([[56, 17], [52, 16], [43, 19], [39, 23], [48, 24], [55, 21]], (x, y) => (y < 23 - (x - 39) / 3 ? 0.55 : 0.24)), 3);
    line(41, 22.4, 54, 18, 1, 2);
    // 虫
    let bx = 45, by = 16;
    if (f >= hit && f < 34) {
      const t = f - hit;
      bx = 45 + t * 0.6; by = 16 + t * t * 0.09 - Math.min(t, 3);
    } else if (f >= 34) {
      bx = 63 - ease(34, 47, f) * 18; by = 27 - ease(34, 47, f) * 11;
    }
    if (by < 30) {
      part(() => { ell(bx, by, 4.7, 4.1, 1); ell(bx - 3.2, by - 0.5, 3, 3, 1); }, 2);
      part(() => ell(bx, by, 3.6, 3, 0.1), 1);
      part(() => ell(bx - 3.2, by - 0.5, 2.1, 2.1, 0), 1);
      line(bx, by - 2.4, bx + 1, by + 2.4, 1);
      ell(bx + 2, by - 1, 0.7, 0.7, 1); ell(bx - 3.6, by - 1, 0.6, 0.6, 1);
      if (f >= 34) part(() => ell(bx, by - 4.4 - (f % 2), 2.4, 1.2, 1), 2);
    } else {
      part(() => { for (const d of [[-3, -1], [-2, -3], [0, -4], [2, -3], [3, -1]]) seg(bx + d[0] * 0.6, 30.4, bx + d[0], 30 + d[1], 0.4, 0.8, 1); }, 2);
    }
    // 水の弾
    const tip = at(16.5, 0.5);
    if (f >= 11 && f <= hit + 1) {
      const t = Math.min(1, (f - 11) / (hit - 11));
      for (let k = 4; k >= 0; k--) {
        const tt = t - k * 0.09;
        if (tt < 0) continue;
        const x = tip[0] + (44 - tip[0]) * tt, y = tip[1] + (17 - tip[1]) * tt - Math.sin(tt * Math.PI) * 2;
        const r = 1.6 - k * 0.22;
        part(() => ell(x, y, r, r, 1), 2);
      }
    }
    if (f >= hit && f < hit + 5) spark(44, 16, f < hit + 2 ? 9 : 5);
    // 泡
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      const x = 46 + i * 4 + Math.sin(t * 0.3) * 1.5, y = 59 - t * 0.5;
      part(() => ell(x, y, 1, 1, 1), 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return archerfish_mono;
},
function(){
const douhua_mono = (() => {
  // 豆花のデザート 1bit 12fps 48コマ
  const S = 156, K = S / 70, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(N), layer = new Uint8Array(N), list = new Int32Array(N);
  let cur = main, count = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 端末ピクセルへ1点。tone は白の割合（1=白, 0=黒）
  function dot(px, py, tone) {
    if (px < 2 || py < 2 || px > S - 3 || py > S - 3) return;
    const i = py * S + px;
    if (cur === layer && !layer[i]) list[count++] = i;
    cur[i] = tone > BM[(py & 3) * 4 + (px & 3)] ? 1 : 2;
  }
  function paint(px, py, tone) {
    if (typeof tone === "function") {
      const v = tone(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    } else dot(px, py, tone);
  }
  // 以下の座標はすべて 70x70 の設計座標
  function region(x0, y0, x1, y1, fn) {
    const a = Math.ceil(x0 * K), b = Math.floor(x1 * K), c = Math.ceil(y0 * K), d = Math.floor(y1 * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const v = fn(px / K, py / K, px, py);
      if (v !== null) dot(px, py, v);
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    const c = Math.ceil((cy - ry) * K), d = Math.floor((cy + ry) * K);
    for (let py = c; py <= d; py++) {
      const ny = (py / K - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const a = Math.ceil((cx - w) * K), b = Math.floor((cx + w) * K);
      for (let px = a; px <= b; px++) paint(px, py, tone);
    }
  }
  // 球体の陰影（lo=影, hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.25, 0, 1);
    });
  }
  const xs = [];
  function poly(p, tone) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let py = Math.ceil(lo * K); py <= Math.floor(hi * K); py++) {
      const y = py / K + 0.0013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let px = Math.ceil(xs[i] * K); px <= Math.floor(xs[i + 1] * K); px++) paint(px, py, tone);
      }
    }
  }
  function rr(x, y, w, h, r, tone) {
    for (let py = Math.ceil(y * K); py <= Math.floor((y + h) * K); py++) {
      const v = py / K, dy = Math.max(y + r - v, 0, v - (y + h - r));
      const s = r - Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let px = Math.ceil((x + s) * K); px <= Math.floor((x + w - s) * K); px++) paint(px, py, tone);
    }
  }
  function rect(x, y, w, h, tone) { rr(x, y, w, h, 0, tone); }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const a = Math.ceil((Math.min(x0, x1) - R) * K), b = Math.floor((Math.max(x0, x1) + R) * K);
    const c = Math.ceil((Math.min(y0, y1) - R) * K), d = Math.floor((Math.max(y0, y1) + R) * K);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const x = px / K, y = py / K;
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) paint(px, py, tone);
    }
  }
  function path(p, r0, r1, tone) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone);
    }
  }
  // w は端末ピクセル単位の線幅
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n - o), py = Math.round(ay + (by - ay) * i / n - o);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(px + u, py + v, tone);
    }
  }
  function lines(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const discs = [1, 2, 3].map(t => {
    const o = [];
    for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if (x * x + y * y <= t * t + t * 0.6) o.push(y * S + x);
    return o;
  });
  // まとまりを別レイヤーに描き、太さ t の黒い主線で縁取って重ねる
  function part(draw, t) {
    cur = layer; count = 0; draw(); cur = main;
    const disc = discs[(t || 2) - 1];
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      for (let n = 0; n < disc.length; n++) {
        const j = i + disc[n];
        if (!layer[j]) main[j] = 2;
      }
    }
    for (let k = 0; k < count; k++) { const i = list[k]; main[i] = layer[i]; layer[i] = 0; }
  }
  // 黒縁つきの光の粒。r は腕の長さ（端末ピクセル）
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    part(() => {
      for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) dot(X + u, Y + v, 1);
    }, 1);
  }
  // 湯気：白い粒の連なりを細い黒線で縁取る
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const n = t < 0.7 ? 6 : 3;
    part(() => {
      for (let k = 0; k < n; k++) {
        const px = x + Math.sin(t * 6.283 + off) * 2.2 + Math.sin(k * 0.95 + t * 5) * 1.4;
        const r = 0.95 - k * 0.07;
        ell(px, y - t * h - k * 0.95, r, r, 1);
      }
    }, 1);
  }
  function render(f) {
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = main[i] === 1 ? WHITE : main[i] === 2 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const amp = Math.exp(-(f % 24) / 11);
    const wob = Math.sin((f % 24) * Math.PI / 3) * amp;
    // 碗の奥の縁
    part(() => ell(35, 37, 29, 10, x => 1.05 - (x - 6) / 150), 3);
    part(() => ell(35, 38, 25, 7.5, 0.4), 2);
    // ぷるんと揺れる豆花
    const h = 20 + wob * 3.6, w = 21 - wob * 2.4, lean = wob * 2.2;
    part(() => region(8, 40 - h, 62, 44, (x, y) => {
      const t = (40 - y) / h;
      const half = t >= 0 ? w * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.3))) : w * Math.sqrt(Math.max(0, 1 - Math.pow((y - 40) / 6, 2)));
      const nx = (x - 35 - lean * Math.max(0, t));
      if (Math.abs(nx) > half) return null;
      const u = nx / w;
      return clamp(1.14 - Math.max(0, u - 0.15) * 0.5 - Math.max(0, 0.35 - t) * 0.3 - (Math.abs(u) > 0.84 ? 0.2 : 0), 0, 1);
    }), 3);
    const top = 40 - h;
    const X = v => 35 + lean * 0.8 + v;
    // 琥珀の蜜
    part(() => poly([[X(-10), top + 6], [X(-5), top + 1], [X(4), top], [X(11), top + 4], [X(12), top + 8], [X(9), top + 13], [X(7), top + 9], [X(2), top + 8], [X(-3), top + 10], [X(-5), top + 15], [X(-8), top + 9]], 0.45), 2);
    lines([[X(-7), top + 5], [X(-4), top + 2.6], [X(0), top + 1.8]], 1, 2);
    ell(X(-5.2), top + 13, 0.8, 1, 1); ell(X(9), top + 10.6, 0.7, 0.9, 1);
    // 小豆と落花生
    for (const b of [[-9, 6], [-5, 4], [-8, 3], [-4, 7], [-2, 4]]) {
      part(() => ell(X(b[0]), top + b[1], 2.2, 1.8, 0.08), 2);
      ell(X(b[0]) - 0.8, top + b[1] - 0.7, 0.65, 0.55, 1);
    }
    for (const n of [[4, 3], [8, 6], [3, 6]]) {
      part(() => ball(X(n[0]), top + n[1], 2.6, 2, 0.55, 1.2), 2);
      line(X(n[0]) - 1.2, top + n[1], X(n[0]) + 1.2, top + n[1], 0);
    }
    part(() => ell(X(1), top - 0.6, 2.6, 2.2, 0.3), 2);
    line(X(-0.6), top, X(2.6), top - 1.4, 1);
    // 碗の手前
    part(() => {
      region(6, 37, 64, 59.4, (x, y) => {
        const nx = (x - 35) / 29;
        if (Math.abs(nx) > 1) return null;
        const lip = 37 + 10 * Math.sqrt(1 - nx * nx) - 1.5;
        const t = (y - 37) / 22;
        if (y < lip || Math.abs(nx) > Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.4)))) return null;
        if (y < lip + 2.2) return 1.05 - Math.max(0, nx) * 0.3;
        if (y < lip + 3) return 0;
        return clamp(0.34 - nx * 0.34 - t * 0.1, 0.03, 0.7);
      });
      rr(25, 59, 21, 4, 1, 0.2);
    }, 3);
    for (let x = 13; x <= 57; x += 11) {
      const y = 53.4 - Math.abs(x - 35) * 0.09;
      part(() => { for (const d of [[0, -1.9], [-1.9, 0], [1.9, 0], [0, 1.9]]) ell(x + d[0], y + d[1], 1.2, 1.2, 1); }, 1);
      ell(x, y, 0.8, 0.8, 1);
    }
    line(11.4, 45, 14, 50, 1, 2);
    if (f % 24 < 9) spark(X(-13), top + 8, f % 24 < 3 ? 3 : 6);
    steam(17, 19, f, 3, 8);
    steam(54, 21, f, 15, 9);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return douhua_mono;
}
]);
