window.pixelBatch("4781-mono",[
function(){
const bodhran_mono = (() => {
  // バウロン 1bit 12fps 48コマ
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
    // 枠の側面と表の縁
    part(() => ell(33, 39, 25, 25, (x, y) => (Math.sin((x + y * 0.3) * 2.4) > 0.8 ? 0.05 : 0.24)), 3);
    part(() => ell(30, 36, 25, 25, (x, y) => {
      const r = Math.hypot(x - 30, y - 36);
      return 0.62 - (x - 30 + y - 36) / 90 - (Math.sin(r * 4.6) > 0.82 ? 0.3 : 0);
    }), 3);
    part(() => ell(30, 36, 21, 21, (x, y) => {
      const d = Math.hypot(x - 26, y - 31);
      return 1.04 - Math.max(0, d - 14) / 34 - (rnd(x * 0.9, y * 0.9) > 0.9 ? 0.14 : 0);
    }), 2);
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * 6.283 + 0.1, x = 30 + Math.cos(a) * 23, y = 36 + Math.sin(a) * 23;
      part(() => ell(x, y, 0.9, 0.9, 1), 2);
    }
    // 緑の組紐模様
    region(12, 18, 48, 54, (x, y) => {
      const dx = x - 30, dy = y - 36, r = Math.hypot(dx, dy);
      if (r > 17.6) return null;
      const a = Math.atan2(dy, dx), s = 3 * Math.sin(a * 4);
      const d1 = Math.abs(r - 12 - s), d2 = Math.abs(r - 12 + s);
      const over = Math.cos(a * 4) > 0, first = over ? d1 : d2, second = over ? d2 : d1;
      if (first < 1.5) return first > 0.95 ? 0 : first < 0.35 ? 0.8 : 0.3;
      if (first < 2) return 1;
      if (second < 1.5) return second > 0.95 ? 0 : second < 0.35 ? 0.8 : 0.3;
      if (r < 6) {
        const leaf = Math.abs(Math.cos(a * 2)) * 5.6;
        if (r < 1.5) return r > 0.9 ? 0 : 1;
        if (r < leaf) return r > leaf - 0.8 || r < 2.2 ? 0 : 0.34;
      }
      return null;
    });
    // 撥の往復と手
    const s = Math.sin(ph * 6);
    const ang = -1.05 + s * 0.42, hx = 42, hy = 40, ux = Math.cos(ang), uy = Math.sin(ang);
    part(() => seg(hx - ux * 16, hy - uy * 16, hx + ux * 16, hy + uy * 16, 1.7, 1.7, 0.7), 3);
    line(hx - ux * 14 - 0.5, hy - uy * 14 - 0.5, hx + ux * 14 - 0.5, hy + uy * 14 - 0.5, 1);
    for (const k of [-17, 17]) {
      part(() => ball(hx + ux * k, hy + uy * k, 3.9, 3.9, 0, 0.55), 3);
      ell(hx + ux * k - 1.3, hy + uy * k - 1.4, 1, 0.9, 1);
    }
    part(() => {
      ell(hx, hy, 4.6, 4.1, 0.94);
      seg(hx + 2, hy + 1, 56, 51, 3.6, 4.5, (x, y) => 0.98 - clamp((y - x + 4) / 9, 0, 0.3));
    }, 3);
    for (const k of [-1.6, 0.6, 2.6]) line(hx + k, hy - 2.6, hx + k + 2, hy + 0.4, 0);
    part(() => seg(54, 50, 58, 55, 5, 5.5, 0.2), 3);
    line(51, 53, 57.6, 47, 1, 2);
    ell(59, 54, 1, 1, 1);
    // 打音の線
    if (Math.abs(s) > 0.8) {
      const o = s > 0 ? [[55, 14], [59, 18], [60, 23]] : [[10, 8], [7, 13], [6, 19]];
      const d = s > 0 ? 1 : -1;
      part(() => { for (const p of o) seg(p[0], p[1], p[0] + d * 2.6, p[1] - 2.6, 0.7, 0.7, 1); }, 2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bodhran_mono;
},
function(){
const wooden_snake_toy_mono = (() => {
  // くねくね木製ヘビ 1bit 12fps 48コマ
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
    const pts = [];
    for (let i = 0; i < 9; i++) {
      const amp = 2 + i;
      pts.push([15 + i * 4.3, 37 + Math.sin(i * 0.85 - ph * 2) * amp * (i > 6 ? 0.8 : 1)]);
    }
    part(() => path(pts, 1.6, 2.4, 0.2), 2);
    for (let i = 0; i < 8; i++) {
      const r = 2.6 + Math.min(i, 5) * 0.62 + 0.6, x = pts[i][0], y = pts[i][1];
      part(() => {
        if (i % 2) ball(x, y, 3.1, r, 0.6, 1.15);
        else ball(x, y, 3.1, r, 0.06, 0.55);
      }, 3);
      if (i % 2) { line(x, y - r * 0.4, x, y + r * 0.4, 0); }
      else { line(x - 1.2, y - r * 0.6, x - 1.2, y - 0.4, 1, 2); ell(x + 0.3, y + r * 0.45, 0.7, 0.7, 1); }
    }
    // 頭
    const hx = pts[8][0] + 2, hy = pts[8][1] - 1;
    const flick = f % 16;
    if (flick < 9) {
      const len = flick < 2 || flick > 6 ? 3 : 6;
      part(() => {
        seg(hx + 6, hy + 3.4, hx + 7 + len, hy + 3.4, 0.7, 0.7, 0);
        if (len > 4) {
          seg(hx + 6.6 + len, hy + 3.4, hx + 8 + len, hy + 1.8, 0.5, 0.5, 0);
          seg(hx + 6.6 + len, hy + 3.4, hx + 8 + len, hy + 5, 0.5, 0.5, 0);
        }
      }, 1);
      line(hx + 8, hy + 2.6, hx + 6 + len, hy + 2.6, 1);
    }
    part(() => {
      ball(hx + 1, hy, 7.6, 6.6, 0.08, 0.66);
      seg(hx - 2, hy + 3.6, hx + 6, hy + 2.6, 1.4, 1.4, 0.95);
    }, 3);
    line(hx - 1, hy + 2.4, hx + 8, hy + 1.2, 0, 2);
    part(() => ell(hx + 2, hy - 2, 2.9, 2.9, 1), 2);
    rr(hx + 2, hy - 3.2, 2, 3.4, 1, 0);
    rect(hx + 2.1, hy - 2.8, 0.7, 0.7, 1);
    ell(hx + 7, hy - 0.2, 0.7, 0.6, 0);
    line(hx - 4, hy - 3.4, hx - 1, hy - 5.2, 1, 2);
    // 尾をつまむ手
    const ty = pts[0][1];
    part(() => path([[pts[0][0], ty], [9, ty + 1]], 2, 1.3, 0.34), 2);
    part(() => {
      seg(8, ty + 7, 9, 57, 3.6, 4, x => 1.08 - (x - 5) / 24);
      ell(9, ty + 5, 4.6, 4.4, 0.96);
      seg(9, ty + 2, 14, ty + 1, 2.2, 1.8, 0.94);
    }, 3);
    part(() => seg(8, ty - 3, 13, ty - 2.5, 2.1, 1.7, 0.96), 2);
    line(7, ty + 3.6, 11.6, ty + 3.2, 0);
    line(7.4, ty + 6.4, 12, ty + 6, 0);
    part(() => rect(5, 56, 9, 6, 0.22), 3);
    line(5.6, 57.2, 13.4, 57.2, 1, 2);
    ell(9.5, 60, 0.8, 0.8, 1);
    if (f % 24 < 8) spark(56, 16, 5);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return wooden_snake_toy_mono;
},
function(){
const flying_boat_mono = (() => {
  // 大型飛行艇 1bit 12fps 48コマ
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
    const lift = (1 - Math.cos(ph)) / 2;
    const y = 3 - lift * 12;
    const tilt = Math.sin(ph) * 2;
    // 奥の尾翼
    part(() => poly([[9, 36 + y], [6, 17 + y + tilt], [13, 17 + y + tilt], [22, 37 + y]], (x) => 1.1 - (x - 6) / 30), 3);
    part(() => poly([[7, 20 + y + tilt], [14, 20 + y + tilt], [16, 24 + y + tilt], [8, 24 + y + tilt]], 0.16), 1);
    // 胴体（船底形）
    part(() => poly([[7, 35 + y + tilt], [20, 36 + y], [34, 33 + y], [48, 32 + y - tilt], [57, 35 + y - tilt], [63, 41 + y - tilt],
      [57, 47 + y - tilt], [46, 52 + y], [27, 51 + y], [20, 45 + y], [8, 39 + y + tilt]], (x, yy) => {
      const v = yy - y - (x > 44 ? -tilt * 0.5 : 0);
      if (v > 47) return v > 49.4 ? 0 : 0.3;
      if (v > 45.4) return 0.06;
      return clamp(1.14 - Math.max(0, v - 37) / 11, 0.3, 1);
    }), 3);
    line(21, 45 + y, 55, 44 + y - tilt, 1);
    for (let x = 26; x < 46; x += 5) {
      part(() => ell(x + 1.5, 41.4 + y, 1.6, 1.6, 0.08), 1);
      rect(x + 0.6, 40.4 + y, 0.8, 0.8, 1);
    }
    part(() => poly([[50, 34 + y - tilt], [56, 36 + y - tilt], [59.4, 40 + y - tilt], [50, 40 + y - tilt]], 0.1), 2);
    line(51.4, 38.6 + y - tilt, 54.4, 35.8 + y - tilt, 1, 2);
    // 支柱と高翼
    line(30, 29 + y, 32, 35 + y, 0, 3); line(42, 29 + y, 40, 34 + y, 0, 3);
    part(() => rect(33, 27 + y, 8, 7, 0.5), 2);
    part(() => poly([[5, 27 + y], [22, 22 + y], [52, 22 + y], [65.4, 26 + y], [52, 30 + y], [21, 31 + y]],
      (x, yy) => (yy - y < 26.6 ? 1 : 0.68)), 3);
    line(8, 27 + y, 62, 26 + y, 0);
    for (let x = 18; x < 56; x += 8) line(x, 23.4 + y, x - 0.6, 26 + y, 0);
    rect(6, 25.8 + y, 4, 2.4, 0.1); rect(60.6, 25 + y, 3.6, 2.4, 0.1);
    // 四発のプロペラ
    [13, 25, 45, 57].forEach((x, i) => {
      const yy = 26 + y + (i === 0 || i === 3 ? 0 : 1);
      part(() => rr(x - 3, yy - 3, 6.4, 8, 3, 0.14), 2);
      line(x - 1.8, yy - 1.8, x + 1.4, yy - 1.8, 1, 2);
      const p = (f % 3 + i) % 3;
      part(() => {
        for (let b = 0; b < 3; b++) {
          const a = b * 2.094 + p * 0.7 + 0.3;
          seg(x, yy + 1, x + Math.cos(a) * 6, yy + 1 + Math.sin(a) * 6, 0.45, 0.8, 1);
        }
      }, 1);
      part(() => ell(x, yy + 1, 1.2, 1.2, 1), 1);
    });
    // 水面
    part(() => region(6, 54, 64, 62.6, (x, yy) => {
      const top = 56 + Math.sin(x * 0.45 + ph * 4) * 1.2;
      if (yy < top) return null;
      if (yy < top + 1) return 1;
      if (Math.sin(x * 0.7 - ph * 4 + yy * 1.7) > 0.88) return 0.9;
      return 0.42 - (yy - top) / 18;
    }), 3);
    if (lift < 0.55) {
      const n = Math.round((0.55 - lift) * 30);
      part(() => {
        for (let i = 0; i < n; i++) {
          const t = ((f * 3 + i * 11) % 24) / 24;
          const x = 46 - t * 36 - (i % 5) * 2, yy = 56 - Math.sin(t * Math.PI) * (4 + i % 7);
          if (x > 5) ell(x, yy, 0.9, 0.9, 1);
        }
        for (let x = 45; x < 57; x += 2.2) ell(x, 53.6 - ((Math.floor(x) + f) % 3), 1.3, 1.3, 1);
      }, 1);
    } else {
      part(() => {
        for (let i = 0; i < 6; i++) { const t = (f + i * 4) % 12; const x = 28 + i * 4; seg(x, 54 + y + t * 0.6, x, 55 + y + t * 0.6, 0.4, 0.7, 1); }
      }, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return flying_boat_mono;
},
function(){
const covered_arcade_mono = (() => {
  // 商店街のアーケード 1bit 12fps 48コマ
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
    // 半円の透明屋根
    part(() => region(6, 6, 64, 34.4, (x, y) => {
      const d = Math.hypot((x - 35) / 29, (y - 34) / 28);
      if (d > 1) return null;
      if (d > 0.95) return 0;
      if (d > 0.91) return 0.6;
      return ((x - y + 80) % 17) < 3 ? 1 : 0.9 - (y - 6) / 110 - (x - 6) / 220;
    }), 3);
    for (const a of [0.2, 0.34, 0.5, 0.66, 0.8]) line(35, 36, 35 - Math.cos(Math.PI * a) * 26, 34 - Math.sin(Math.PI * a) * 25, 0, 2);
    for (let k = 0; k < 30; k++) {
      const a = Math.PI * k / 30, b = Math.PI * (k + 1) / 30;
      line(35 - Math.cos(a) * 17, 34 - Math.sin(a) * 16, 35 - Math.cos(b) * 17, 34 - Math.sin(b) * 16, 0, 2);
    }
    // 通りの奥と路面
    part(() => rect(26.6, 30, 17.4, 20, 0.3), 2);
    part(() => rect(30, 36, 11, 12, 0.06), 1);
    for (let y = 39; y < 46; y += 4) { rect(31.4, y, 2.6, 1.8, 1); rect(37, y, 2.6, 1.8, 1); }
    part(() => poly([[28, 48], [43, 48], [58, 63.4], [12, 63.4]], (x, y) => 0.5 + (y - 48) / 36), 3);
    for (let y = 51; y < 63; y += 3.6) line(35 - (y - 46) * 1.1, y, 35 + (y - 46) * 1.1, y, 0);
    line(35.5, 48, 35.5, 63, 0); line(32, 48, 24, 63, 0); line(39, 48, 47, 63, 0);
    // 両脇の店
    function shop(left) {
      const X = v => (left ? v : 70 - v);
      part(() => poly([[X(6), 30], [X(27), 35], [X(27), 49], [X(12), 63.4], [X(6), 63.4]], (x, y) => {
        const row = Math.floor(y / 2.7);
        const brick = y % 2.7 < 0.55 || (x + (row % 2) * 2.4) % 4.8 < 0.55;
        return left ? (brick ? 0.3 : 0.92) : (brick ? 0.12 : 0.6);
      }), 3);
      part(() => poly([[X(9), 46], [X(19), 46], [X(19), 54], [X(9), 58]], 0), 2);
      part(() => poly([[X(10.4), 47.6], [X(18), 47.6], [X(18), 52.4], [X(10.4), 55.4]], 0.94), 1);
      line(X(14), 46, X(14), 55, 0, 2);
      part(() => poly([[X(22), 43], [X(25), 43], [X(25), 49.4], [X(22), 52]], 1), 2);
      part(() => {
        poly([[X(6), 35], [X(23), 39], [X(27), 45], [X(6), 44]], x => (Math.floor((left ? x : 70 - x) / 3.6) % 2 ? 1 : (left ? 0.12 : 0.36)));
        for (let v = 7; v < 26; v += 3.6) ell(X(v + 1), 44 + v / 14, 1.7, 2.1, Math.floor((v + 1) / 3.6) % 2 ? 1 : (left ? 0.12 : 0.36));
      }, 2);
    }
    shop(true);
    shop(false);
    // 吊り飾り
    [[18, 19], [27, 24], [35, 16], [44, 24], [52, 19]].forEach((p, i) => {
      const sw = Math.sin(ph * 2 + i * 1.3) * 2, x = p[0] + sw, y = p[1] + 3;
      line(p[0], p[1] - 6, x, p[1], 0, 2);
      part(() => ball(x, y, 3.4, 3.8, [0.02, 0.55, 0.25][i % 3], [0.5, 1.15, 0.85][i % 3]), 3);
      line(x - 1.4, y - 3.4, x + 1.4, y - 3.4, 0, 3);
      ell(x - 1.2, y - 1.2, 0.8, 1, 1);
      part(() => seg(x, y + 4, x + sw / 2, y + 6.6, 0.5, 0.9, i % 3 === 1 ? 1 : 0.2), 1);
    });
    // 流れる灯り
    for (let k = 1; k < 16; k++) {
      const a = Math.PI * k / 16;
      const x = 35 - Math.cos(a) * 28, y = 34 - Math.sin(a) * 27;
      const lit = ((k - Math.floor(f / 3)) % 4 + 4) % 4 === 0;
      if (lit) spark(x, y, 4);
      else part(() => ell(x, y, 0.9, 0.9, 0.5), 2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return covered_arcade_mono;
},
function(){
const gardenia_mono = (() => {
  // クチナシの花 1bit 12fps 48コマ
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
    const sway = Math.sin(ph) * 1.4;
    function blade(bx, by, tx, ty, w) {
      const mx = (bx + tx) / 2, my = (by + ty) / 2;
      const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      part(() => poly([[bx, by], [mx - dx * 0.18 + nx * w, my - dy * 0.18 + ny * w], [mx + dx * 0.2 + nx * w * 0.8, my + dy * 0.2 + ny * w * 0.8], [tx, ty],
        [mx + dx * 0.2 - nx * w * 0.8, my + dy * 0.2 - ny * w * 0.8], [mx - dx * 0.18 - nx * w, my - dy * 0.18 - ny * w]],
        (x, y) => ((x - bx) * nx + (y - by) * ny > 0 ? 0.3 : 0.1)), 3);
      line(bx, by, tx - dx * 0.12, ty - dy * 0.12, 1, 2);
      for (const s of [0.25, 0.45, 0.65]) for (const d of [1, -1]) {
        line(bx + dx * s, by + dy * s, bx + dx * (s + 0.14) + nx * w * 0.6 * d, by + dy * (s + 0.14) + ny * w * 0.6 * d, 0.75);
      }
      line(mx + nx * w * 0.6 - dx * 0.14, my + ny * w * 0.6 - dy * 0.14, mx + nx * w * 0.5 + dx * 0.1, my + ny * w * 0.5 + dy * 0.1, 1, 2);
    }
    part(() => path([[35, 63], [33, 50], [32, 42]], 1.6, 1.6, 0.35), 2);
    blade(33, 48, 7 + sway, 32, 7);
    blade(34, 50, 62 - sway, 36, 8);
    blade(34, 52, 12, 62, 7);
    blade(34, 54, 57, 62, 6);
    // 橙の実
    part(() => path([[50, 46], [55, 46]], 1, 1, 0.3), 2);
    part(() => ball(54, 51, 5.5, 7, 0.14, 0.95), 3);
    line(52, 46, 51, 56.6, 0); line(56, 46, 57, 56.6, 0);
    ell(51.8, 48, 0.9, 1.4, 1);
    for (const e of [[52, 40], [57, 40], [55, 40]]) part(() => path([[54, 44.4], e], 0.7, 0.5, 0.4), 1);
    // 渦巻きの花
    const cx = 30 + sway, cy = 32;
    function whorl(n, len, wid, off) {
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + off;
        const p = [[cx, cy]];
        for (let k = 0; k <= 10; k++) {
          const t = k / 10, b = a - 0.5 + t * 1.45;
          const r = len * (0.72 + 0.3 * Math.sin(Math.PI * Math.pow(t, 0.8)));
          p.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r * 0.92]);
        }
        part(() => poly(p, (x, y) => {
          const d = Math.hypot(x - cx, y - cy) / len;
          const e = Math.atan2(Math.sin(Math.atan2(y - cy, x - cx) - a), Math.cos(Math.atan2(y - cy, x - cx) - a));
          return clamp(0.56 + d * 0.62 - Math.max(0, -e) * 0.3, 0, 1);
        }), 2);
      }
    }
    whorl(6, 18, 9, 0.25);
    whorl(5, 11.5, 6, 0.9);
    part(() => ball(cx, cy, 5.5, 5, 0.7, 1.15), 2);
    for (let k = 0; k < 40; k++) {
      const a = k * 0.32, r = k * 0.11;
      line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0);
    }
    // 香りの粒
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      const a = t * 9 + i;
      const x = 38 + Math.cos(a) * (5 + t * 9) + t * 8, y = 26 - t * 20 + Math.sin(a) * 3;
      const r = t < 0.7 ? 1.2 : 0.7;
      part(() => ell(x, y, r, r, 1), 2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return gardenia_mono;
},
function(){
const bilby_mono = (() => {
  // ミミナガバンディクート 1bit 12fps 48コマ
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
    const hop = f < 24 ? Math.abs(Math.sin(f * Math.PI / 12)) * 7 : 0;
    const dig = f >= 24 ? Math.floor(f / 3) % 2 : 0;
    const lean = f >= 24 ? ease(24, 28, f) * 3 - ease(44, 47, f) * 3 : 0;
    const y = -hop;
    const tuft = v => (x, yy) => (rnd(x * 1.8, (yy - y) * 1.1) > 0.82 ? v - 0.3 : v);
    part(() => ell(36, 62, 24, 2.5, 0.6), 1);
    // 尾
    part(() => path([[20, 44 + y], [12, 40 + y], [9, 32 + y]], 3.4, 2.6, 0.08), 3);
    part(() => path([[9, 31 + y], [9, 25 + y], [12, 20 + y]], 3, 1, 0.96), 3);
    // 奥の耳と脚
    part(() => path([[42, 28 + y + lean], [38, 18 + y], [35, 13 + y + lean]], 3.6, 1.4, 0.34), 3);
    part(() => seg(42, 48 + y, 45 + dig * 3, 58 + y - dig * 2, 2.8, 2, 0.34), 3);
    // 胴
    part(() => {
      ball(29, 45 + y, 14, 12, 0.18, 0.78);
      ball(38, 42 + y + lean, 10, 10, 0.2, 0.8);
    }, 3);
    ell(34, 50 + y, 9, 5, tuft(0.96));
    // 後ろ脚
    part(() => ball(25, 49 + y, 8, 8, 0.2, 0.82), 2);
    part(() => {
      seg(25, 55 + y, 33, 60 + y, 2.8, 2.2, 0.96);
      seg(27, 60 + y, 36, 60 + y, 1.8, 1.8, 0.96);
    }, 2);
    line(33, 59.4 + y, 33, 61 + y, 0); line(35, 59.4 + y, 35, 61 + y, 0);
    // 頭
    const hx = 45, hy = 34 + y + lean * 2;
    part(() => {
      ball(hx, hy, 9.5, 9, 0.3, 0.86);
      poly([[hx + 3, hy - 6], [hx + 16, hy + 3], [hx + 14, hy + 6], [hx + 2, hy + 8]], 0.68);
    }, 3);
    ell(hx + 4, hy + 4, 7, 3.4, 1);
    part(() => ell(hx + 15, hy + 4, 2.2, 2, 0.12), 2);
    ell(hx + 14.4, hy + 3.2, 0.6, 0.5, 1);
    // 手前の耳
    part(() => path([[hx - 1, hy - 6], [hx, hy - 14], [hx + 2, hy - 20 + (hop > 5 ? 2 : 0) + lean]], 4.6, 1.6, 0.56), 3);
    part(() => path([[hx - 1, hy - 8], [hx, hy - 14], [hx + 1, hy - 17 + lean]], 2.2, 0.8, 0.94), 1);
    if (f % 24 === 11 || f % 24 === 12) line(hx + 1.6, hy - 1, hx + 5.4, hy - 1, 0, 2);
    else {
      part(() => ell(hx + 3.4, hy - 1.2, 1.9, 2.3, 0), 1);
      rect(hx + 2.4, hy - 2.8, 1.1, 1.1, 1);
    }
    line(hx + 9, hy + 5, hx + 13, hy + 9, 0);
    line(hx + 9, hy + 6, hx + 11, hy + 10, 0);
    // 手前の前脚
    part(() => seg(41, 47 + y + lean, 47 + dig * 4, 57 + y + dig * 3, 3.2, 2.2, 0.66), 3);
    part(() => ell(48 + dig * 4, 58 + y + dig * 2, 3, 2.2, 0.96), 2);
    if (f >= 26 && f < 46) part(() => {
      for (let i = 0; i < 9; i++) {
        const t = ((f * 2 + i * 7) % 16) / 16;
        const x = 51 - t * 4 + (i % 3) * 4 + t * (i % 2 ? 6 : -2), yy = 60 - Math.sin(t * Math.PI) * (5 + i % 4 * 2);
        ell(x, yy, 0.9, 0.9, i % 2 ? 1 : 0.5);
      }
    }, 2);
    if (f < 24 && hop < 3) part(() => { ell(16, 60, 1.2, 1, 1); ell(13.6, 57.6, 0.9, 0.9, 1); ell(12, 61, 1, 0.8, 1); }, 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bilby_mono;
},
function(){
const hotteok_mono = (() => {
  // 黒蜜入りホットク 1bit 12fps 48コマ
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
    // 紙の奥側
    part(() => poly([[11, 33], [59, 33], [55, 46], [15, 46]], 0.82), 2);
    // パン
    part(() => ell(35, 35, 26, 21, (x, y) => {
      const nx = (x - 35) / 26, ny = (y - 35) / 21, d = nx * nx + ny * ny;
      let v = 0.78 - nx * 0.2 - ny * 0.24;
      if (d > 0.72) v -= (d - 0.72) * 0.9;
      return v - (rnd(x * 1.4, y * 1.4) > 0.9 ? 0.25 : 0);
    }), 3);
    lines([[14, 30], [20, 21], [30, 17.4], [42, 17.6], [52, 22]], 1, 2);
    for (const p of [[18, 30, 4], [46, 25, 5], [50, 39, 4], [23, 21, 3], [35, 18, 2]]) {
      ell(p[0], p[1], p[2], p[2] * 0.6, (x, y) => (rnd(x * 2, y * 2) > 0.5 ? 0.3 : 0.55));
    }
    // 割れ目と黒糖蜜
    const gap = 1 + Math.sin(ph * 2) * 0.5;
    part(() => poly([[19, 34 - gap], [25, 27], [30, 30 - gap], [37, 25], [42, 30], [52, 28], [46, 35 + gap], [49, 40], [39, 38 + gap], [32, 43], [28, 37], [19, 37]], 0.1), 3);
    lines([[24, 33], [30, 33.4], [36, 30.4], [43, 33]], 0.45, 3);
    line(25, 30, 29.4, 31.4, 1, 2); line(37, 27.4, 40.4, 29.6, 1, 2);
    for (const n of [[25, 34, 2.3], [34, 35, 2.8], [42, 32, 2.2], [31, 39, 1.8], [46, 31, 1.6], [38, 30, 1.5]]) {
      part(() => ball(n[0], n[1], n[2], n[2] * 0.85, 0.5, 1.15), 2);
      line(n[0] - n[2] * 0.4, n[1], n[0] + n[2] * 0.4, n[1] + 0.3, 0);
    }
    // 垂れる蜜
    const t = f % 48;
    const len = t < 30 ? 3 + t * 0.35 : 3 + (48 - t) * 0.6;
    part(() => { seg(32, 41, 32, 43 + len, 2.4, 1.2, 0.08); ell(32, 43 + len, 2.2, 2.6, 0.08); }, 2);
    // 紙の手前
    part(() => poly([[8, 41], [16, 45], [24, 43], [28, 47], [36, 48], [43, 45], [51, 47], [62, 40], [55, 59], [49, 63], [22, 63], [15, 59]],
      (x, y) => 1.02 - Math.max(0, x - 44) / 60 - Math.max(0, y - 56) / 40), 3);
    line(15, 45, 24, 62, 0); line(56, 44, 47, 62, 0);
    for (let x = 25; x < 48; x += 7) {
      ell(x + 1.5, 56.4, 1.9, 1.9, 0.2); ell(x + 1.5, 56.4, 0.6, 0.6, 1);
    }
    line(20, 51, 50, 52, 0.4, 2);
    if (len > 6) {
      part(() => { seg(32, 45, 32, 43 + len, 1.6, 1, 0.08); ell(32, 43 + len, 2.2, 2.6, 0.08); }, 2);
    }
    rect(30.6, 41.6 + len, 0.9, 2, 1);
    steam(23, 14, f, 0, 7);
    steam(36, 12, f, 9, 6);
    steam(49, 16, f, 17, 8);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return hotteok_mono;
},
function(){
const train_conductor_mono = (() => {
  // 列車の車掌 1bit 12fps 48コマ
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
    const up = ease(6, 14, f) - ease(34, 42, f);
    const bob = up > 0.9 ? 0 : (1 - Math.cos(ph * 4)) / 3;
    const navy = x => (x < 31 ? 0.3 : 0.12);
    // 脚と靴
    part(() => { rect(26, 51, 8, 10, navy); rect(37, 51, 8, 10, 0.12); }, 3);
    part(() => rr(24, 59, 11, 5, 2, 0.04), 2);
    part(() => rr(36, 59, 11, 5, 2, 0.04), 2);
    line(26, 60.4, 30, 60.4, 1); line(38, 60.4, 42, 60.4, 1);
    // 胴
    part(() => poly([[26, 36 + bob], [45, 36 + bob], [49, 53], [22, 53]], navy), 3);
    part(() => poly([[31, 36 + bob], [40, 36 + bob], [35.5, 43.6 + bob]], 1), 2);
    part(() => poly([[34.4, 37 + bob], [36.8, 37 + bob], [36.6, 42 + bob], [35.5, 43.6 + bob], [34.6, 42 + bob]], 0), 1);
    lines([[30.4, 36.4 + bob], [33, 45 + bob], [35.5, 44 + bob], [38, 45 + bob], [40.6, 36.4 + bob]], 1);
    line(35.5, 45 + bob, 35.5, 52, 1);
    for (const y of [46, 49.6]) { ell(32.8, y, 0.9, 0.9, 1); ell(38.4, y, 0.9, 0.9, 1); }
    line(23, 52, 48, 52, 1, 2);
    // 画面左の腕と切符ばさみ
    part(() => seg(27, 39 + bob, 18, 47, 3.8, 3.2, 0.2), 3);
    line(16.8, 44.6, 21, 49.4, 1, 2);
    part(() => ball(16, 48, 3.4, 3.2, 0.72, 1.2), 2);
    const snip = f % 12 < 4 ? 0 : 2;
    part(() => {
      seg(14, 47, 8, 41 - snip, 1.3, 1.6, 0.66);
      seg(14, 49, 7, 45 + snip, 1.3, 1.6, 0.66);
    }, 2);
    line(14, 47, 8, 41 - snip, 1);
    part(() => rect(6.6, 42, 5, 4, 1), 2);
    line(7.6, 43.2, 10.4, 43.2, 0); line(7.6, 44.6, 10.4, 44.6, 0);
    // 懐中時計
    const sw = Math.sin(ph * 3) * 2;
    lines([[33, 48], [41, 51], [42 + sw, 54]], 1, 2);
    part(() => ell(42 + sw, 57, 4.2, 4.2, 0.45), 2);
    part(() => ell(42 + sw, 57, 2.8, 2.8, 1), 1);
    line(42 + sw, 57, 42 + sw, 55, 0); line(42 + sw, 57, 43.4 + sw, 58, 0);
    // 頭
    const hy = 26 + bob;
    part(() => { ell(23.5, hy + 1, 2.4, 3, 0.9); ell(47.5, hy + 1, 2.4, 3, 0.9); }, 2);
    part(() => ell(35.5, hy, 12, 11.5, (x, y) => 1.08 - Math.max(0, x - 40) / 22 - Math.max(0, y - hy - 7) / 18), 3);
    part(() => poly([[24, hy - 6], [47, hy - 6], [48, hy + 1], [45, hy - 1], [43, hy - 3], [28, hy - 3], [26, hy - 1], [23, hy + 1]], 0.14), 1);
    const blink = f === 24 || f === 25;
    for (const ex of [29, 40]) {
      if (blink) line(ex, hy + 2, ex + 2.6, hy + 2, 0, 2);
      else { rr(ex, hy, 2.6, 4, 1.2, 0); rect(ex + 0.3, hy + 0.5, 0.9, 0.9, 1); }
    }
    for (const bx of [25.6, 42.4]) for (let k = 0; k < 3; k++) line(bx + k * 1.3 + 0.6, hy + 4.8, bx + k * 1.3, hy + 6.4, 0);
    lines([[33, hy + 6.4], [34.4, hy + 7.4], [36.8, hy + 7.4], [38.2, hy + 6.4]], 0, 2);
    // 帽子
    part(() => poly([[22, hy - 15], [28, hy - 19], [43, hy - 19], [49, hy - 15], [46, hy - 7], [25, hy - 7]],
      (x) => (x < 30 ? 0.3 : 0.1)), 3);
    rect(25.4, hy - 10, 20.4, 2.8, 1);
    line(26, hy - 8.6, 45, hy - 8.6, 0.4);
    part(() => poly([[24, hy - 6.4], [47, hy - 6.4], [44, hy - 3], [27, hy - 3]], 0), 2);
    line(28, hy - 5.2, 34, hy - 5.2, 1);
    part(() => ball(35.5, hy - 13, 2.9, 2.7, 0.6, 1.2), 2);
    ell(35.5, hy - 13, 0.9, 0.9, 0);
    // 敬礼する手
    const hxp = 55 - up * 6, hyp = 48 + bob - up * (28 + bob);
    const ex = 53 + up * 4, ey = 45 - up * 4;
    part(() => { seg(44, 39 + bob, ex, ey, 3.8, 3.4, 0.2); seg(ex, ey, hxp, hyp, 3.4, 3, 0.2); }, 3);
    lines([[45, 37.6 + bob], [ex, ey - 2.2], [hxp + 0.6, hyp + 2]], 0.7);
    line(hxp + up - 2.4, hyp + 3.4, hxp + up + 2.4, hyp + 3.4, 1, 2);
    part(() => {
      ell(hxp, hyp, 3.2, 3.2, 1);
      if (up > 0.5) seg(hxp, hyp - 1, hxp - 6, hyp - 3, 2, 1.6, 1);
    }, 2);
    if (up > 0.5) line(hxp - 5, hyp - 2.4, hxp - 1, hyp - 1, 0);
    if (f >= 16 && f < 30) spark(58, 11, f % 6 < 3 ? 6 : 4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return train_conductor_mono;
},
function(){
const euglena_mono = (() => {
  // ミドリムシ 1bit 12fps 48コマ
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
    const pulse = Math.sin(ph * 4);
    const len = 21 + pulse * 2.2, wid = 10.5 - pulse * 1.4;
    const cx = 30, cy = 41, a = -0.62, ux = Math.cos(a), uy = Math.sin(a);
    const at = (u, v) => [cx + ux * u - uy * v, cy + uy * u + ux * v];
    // 鞭毛
    const fl = [at(len - 1, 0)];
    for (let i = 1; i <= 22; i++) {
      const t = i / 22;
      fl.push(at(len - 1 + i * 0.95 - t * t * 5, Math.sin(t * 8 - ph * 6) * (1.5 + t * 4)));
    }
    part(() => path(fl, 0.95, 0.65, 0), 2);
    // 胴体（紡錘形）
    const half = u => {
      const t = u / len;
      if (Math.abs(t) > 1) return -1;
      return wid * Math.pow(1 - t * t, 0.72) * (1 + 0.12 * t) + 0.6;
    };
    part(() => region(5, 8, 65, 65, (x, y) => {
      const u = (x - cx) * ux + (y - cy) * uy, v = -(x - cx) * uy + (y - cy) * ux;
      const h = half(u);
      if (h < 0 || Math.abs(v) > h) return null;
      if (Math.abs(v) > h - 1.1) return v > 0 ? 0.14 : 0.9;
      if (((u + v * 1.4) % 6 + 6) % 6 < 0.7) return 0.3;
      return 0.74 - v / h * 0.34 - u / len * 0.04;
    }), 3);
    // 葉緑体と核
    [[-12, -1], [-8, 4], [-5, -4], [8, 4], [10, -2], [-14, 3], [4, 5]].forEach((q, i) => {
      const p = at(q[0] + Math.sin(ph * 2 + i) * 0.8, q[1] * wid / 11);
      part(() => ell(p[0], p[1], 2.5, 1.9, 0.16), 1);
      ell(p[0] - 0.8, p[1] - 0.6, 0.7, 0.6, 1);
    });
    const n = at(-1, 1);
    part(() => ball(n[0], n[1], 4.2, 3.8, 0.7, 1.15), 2);
    part(() => ell(n[0] + 0.8, n[1] + 0.8, 1.2, 1.1, 0.3), 1);
    const eye = at(len - 8, -2);
    part(() => ell(eye[0], eye[1], 3.2, 3, 1), 2);
    ell(eye[0], eye[1], 2.3, 2.2, 0);
    ell(eye[0] - 0.8, eye[1] - 0.8, 0.8, 0.7, 1);
    for (let k = -12; k < 7; k += 2) {
      const p = at(k * len / 21, -half(k * len / 21) + 2.6);
      const q = at((k + 1) * len / 21, -half((k + 1) * len / 21) + 2.6);
      line(p[0], p[1], q[0], q[1], 1, 2);
    }
    // 泡
    [[12, 0, 2], [57, 20, 2], [50, 33, 1], [20, 9, 1]].forEach(b => {
      const t = (f + b[1]) % 48;
      const x = b[0] + Math.sin(t / 48 * 12.566) * 1.5, y = 62 - t * 0.9;
      if (y < 10) return;
      const r = b[2] > 1 ? 2.2 : 1.4;
      part(() => ell(x, y, r, r, 0), 2);
      part(() => ell(x, y, r - 0.3, r - 0.3, 1), 1);
      if (b[2] > 1) ell(x + 0.4, y + 0.4, 0.9, 0.9, 0.3);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return euglena_mono;
},
function(){
const slit_lamp_mono = (() => {
  // 細隙灯顕微鏡 1bit 12fps 48コマ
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
    const sweep = Math.sin(ph * 2) * 5;
    const white = (x0, w) => x => 1.08 - clamp((x - x0) / w, 0, 1) * 0.55;
    // 台
    part(() => poly([[10, 52], [60, 52], [64, 58], [6, 58]], (x, y) => 0.95 - (y - 52) / 18), 3);
    part(() => rect(6, 58, 58.6, 5, 0.22), 3);
    line(8, 59.4, 62, 59.4, 1);
    for (const x of [11, 57]) part(() => ell(x, 63, 3, 1.6, 0), 2);
    // 顎台と額当て
    part(() => rect(8, 12, 3, 42, white(8, 3)), 2);
    part(() => rect(23, 12, 3, 42, white(23, 3)), 2);
    part(() => rr(7, 8, 20, 6, 3, (x, y) => 1.1 - (y - 8) / 11), 3);
    part(() => rr(11, 13, 12, 4, 2, 0.34), 2);
    line(13, 14.2, 20, 14.2, 1, 2);
    part(() => rr(9, 36, 16, 5, 2, 0.34), 3);
    line(11, 37.4, 21, 37.4, 1, 2);
    part(() => rect(14, 41.6, 6, 10.4, white(14, 6)), 2);
    part(() => rect(12, 45, 10, 3, 0.05), 1);
    // 光源の塔
    part(() => { rect(36, 36, 8, 18, white(36, 8)); rr(34, 17, 9, 21, 3, white(34, 9)); }, 3);
    part(() => rr(33, 9, 11, 10, 4, x => (x < 36 ? 0.45 : 0.1)), 3);
    part(() => rect(34, 25, 3, 9, 1), 2);
    for (let y = 12.4; y < 17; y += 2) line(36, y, 42, y, 1);
    for (let y = 40; y < 50; y += 2.4) line(38, y, 42, y, 0);
    // 双眼顕微鏡
    part(() => { rect(47, 33, 7, 21, white(47, 7)); rr(40, 24, 18, 12, 4, (x, y) => 1.14 - (x - 40) / 40 - (y - 24) / 34); }, 3);
    part(() => seg(53, 27, 62.6, 20.4, 3, 3.4, 0.14), 3);
    part(() => seg(54, 33, 62.6, 28.4, 3, 3.4, 0.14), 3);
    line(54, 25, 61, 20, 1, 2); line(55, 31.4, 61, 28.2, 1, 2);
    for (const y of [19.8, 27.8]) { part(() => ell(63, y, 1.9, 3, 0.65), 2); ell(62.6, y - 1, 0.6, 1, 1); }
    part(() => ell(41, 30, 3, 4.6, 0.05), 2);
    part(() => ell(40.2, 30, 1.6, 3, 0.7), 1);
    ell(39.8, 28.8, 0.7, 1, 1);
    part(() => ball(50, 45, 4.2, 4.2, 0, 0.5), 2);
    line(50, 45, 50 + Math.cos(ph * 2) * 2.8, 45 + Math.sin(ph * 2) * 2.8, 1, 2);
    // 操作レバー
    const lx = 30 + sweep * 0.4;
    part(() => seg(34, 52, lx, 44, 1.2, 1.2, 0.95), 2);
    part(() => ball(lx, 43, 2.9, 2.9, 0, 0.6), 2);
    // 左右に走る縦の光
    const x = 18 + sweep;
    part(() => rect(x - 1.6, 17.4, 4.2, 17.6, 0.5), 3);
    part(() => rect(x - 0.4, 17.4, 1.8, 17.6, 1), 1);
    part(() => { for (let k = 31; k > x + 4; k -= 3.4) seg(k - (f % 3), 23, k - (f % 3) - 1.2, 23, 0.55, 0.55, 1); }, 1);
    part(() => ell(33.6, 23, 1.2, 1.2, 1), 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return slit_lamp_mono;
}
]);
