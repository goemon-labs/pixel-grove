window.pixelBatch("5981-mono",[
function(){
const circus_interior_mono = (() => {
  // サーカス天幕の内部　1bit 12fps 48コマ
  const DIM = 156, K = 2.095, OF = (156 - 68 * 2.095) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 動かない天幕と客席は最初に一度だけ描く
  const bg = new Float32Array(NN).fill(-1);
  T = bg;
  poly([[34, 3], [50, 9], [65, 21], [64, 57], [4, 57], [3, 21], [18, 9]], (x, y) => {
    const stripe = Math.floor(Math.atan2(y + 4, x - 34) * 7.5 + 40) % 2;
    let t = stripe ? 0.14 : 0.82;
    if (y > 36) t -= stripe ? 0.08 : 0.2;
    if (y < 13) t += 0.12;
    return t;
  }, 2);
  for (let x = 7; x <= 61; x += 6) ell(x, 34.5, 3.2, 3.2, 0.95, 2);
  box(3.5, 30.5, 61, 4, 0.55, 2);
  for (let x = 7; x <= 61; x += 6) ell(x, 32.5, 0.8, 0.8, 0);
  box(4.5, 46, 59, 11, 0.1, 2);
  T = base;

  // 投光器からの光の筒（内側を明るくし、白と黒の縁で浮き立たせる）
  function beam(sx, tx) {
    const y0 = Math.round(P(12)), y1 = Math.round(P(56));
    for (let j = y0; j <= y1; j++) {
      const u = (j - y0) / (y1 - y0);
      const c = P(sx + (tx - sx) * u), w = (1.5 + u * 5.5) * K;
      for (let i = Math.max(3, Math.floor(c - w - 2)); i <= Math.min(DIM - 4, Math.ceil(c + w + 2)); i++) {
        const p = j * DIM + i, d = Math.abs(i + 0.5 - c);
        if (!(T[p] >= 0) || d > w + 1.2) continue;
        T[p] = d > w ? 0 : d > w - 1.6 ? 1 : 0.6 + T[p] * 0.4;
      }
    }
  }

  function art(f, ph) {
    const s = Math.sin(ph) * 17;
    // 観客
    for (let i = 0; i < 14; i++) {
      const x = 8 + i * 4, hop = (i * 5 + Math.floor(f / 6)) % 4 === 0 ? 1 : 0;
      const y = 49 - hop + (i % 2) * 2;
      ell(x, y, 1.7, 1.7, 0.9, 1);
      box(x - 1.7, y + 2, 3.4, 3, [0.5, 1, 0.7, 0.35][i % 4]);
    }
    // 舞台
    ell(34, 58, 26, 6, (x, y, i) => (i % 8 < 4 ? 0.2 : 0.75), 2);
    ell(34, 56.3, 22, 4.4, 0.7, 2);
    ring(34, 56.3, 19, 3.4, 1, 0.2);
    for (let i = 0; i < 9; i++) ell(14 + i * 5, 60.5 + (i > 1 && i < 7 ? 2 : 0), 1, 1, (i + Math.floor(f / 4)) % 2 ? 1 : 0.3, 1);
    // 交差して動く二本の光
    for (const q of [[16, 34 - s], [52, 34 + s]]) {
      beam(q[0], q[1]);
      ell(q[1], 56, 7, 2.2, 1, 1);
      ell(q[0], 12.5, 3, 3, 0.45, 2);
      ell(q[0], 13.4, 1.5, 1.5, 1, 1);
    }
    // 空中ぶらんこ
    const a = Math.sin(ph) * 0.55;
    const bx = 34 + Math.sin(a) * 24, by = 8 + Math.cos(a) * 22;
    line(30, 7, bx - 5.5, by, 2, 0);
    line(38, 7, bx + 5.5, by, 2, 0);
    group(() => {
      seg(bx - 6.5, by, bx + 6.5, by, 1, 1, 0.75);
      seg(bx - 3.2, by + 0.5, bx - 2.4, by + 8, 1.2, 1.2, 0.95);
      seg(bx + 3.2, by + 0.5, bx + 2.4, by + 8, 1.2, 1.2, 0.95);
      seg(bx - 1, by + 12, bx - 3 - a * 6, by + 17, 1.4, 1.1, 0.25);
      seg(bx + 1, by + 12, bx + 1 - a * 6, by + 17, 1.4, 1.1, 0.25);
      ell(bx, by + 10, 3, 3.8, 0.4, 1);
      ell(bx, by + 4.8, 3, 3, 1, 2);
      // 髪と目
      ell(bx, by + 3, 2.6, 1.3, 0);
      box(bx - 1.6, by + 4.8, 0.9, 1.2, 0);
      box(bx + 0.7, by + 4.8, 0.9, 1.2, 0);
    });
    // 旗
    poly([[34, 2], [43, 4 + Math.sin(ph * 3) * 1.2], [34, 8]], 1, 2);
    if (f % 16 < 6) spark(22, 24, 5);
    if ((f + 8) % 16 < 6) spark(47, 22, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.set(bg);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return circus_interior_mono;
},
function(){
const color_switch_blocks_mono = (() => {
  // 赤青の切替足場　1bit 12fps 48コマ
  const DIM = 156, K = 2.14, OF = (156 - 68 * 2.14) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const redOn = f < 24;
    const t = f % 24;
    const press = t < 3 ? 4 : t < 6 ? 2 : 0;
    const block = (x, dark, on) => {
      const bob = on && t < 6 ? (t < 3 ? -2 : -1) : 0;
      const y = 27 + bob;
      // 左は赤（斜線の濃色）、右は青（点の淡色）
      const face = dark
        ? (u, v, i, j) => ((i + j) % 6 < 2 ? 0 : 0.5)
        : (u, v, i, j) => (i % 5 === 0 && j % 5 === 0 ? 0 : 0.82);
      if (on) {
        poly([[x, y + 7], [x + 6, y], [x + 24, y], [x + 18, y + 7]], 0.95, 2);
        poly([[x + 18, y + 7], [x + 24, y], [x + 24, y + 19], [x + 18, y + 27]], dark ? 0.12 : 0.3, 2);
        box(x, y + 7, 18.5, 20.5, face, 2);
        box(x + 4, y + 11, 10.5, 12.5, dark ? 0.2 : 0.95, 2);
        ell(x + 9.2, y + 17.2, 3, 3, dark ? 1 : 0.2, 2);
        for (const q of [[2.2, 9.2], [16.2, 9.2], [2.2, 25.2], [16.2, 25.2]]) ell(x + q[0], y + q[1], 1, 1, 1, 1);
        if (t < 10) spark(x + 7, y + 3, t < 5 ? 7 : 5);
      } else {
        const march = Math.floor(f / 3);
        const dash = (x0, y0, x1, y1) => {
          const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
          for (let i = 0; i < n; i++) {
            if ((i + march) % 4 < 2) line(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n, 3, dark ? 0.55 : 1);
          }
        };
        dash(x, y + 7, x + 18, y + 7);
        dash(x, y + 7, x, y + 27);
        dash(x + 18, y + 7, x + 18, y + 27);
        dash(x, y + 27, x + 18, y + 27);
        dash(x, y + 7, x + 6, y);
        dash(x + 6, y, x + 24, y);
        dash(x + 24, y, x + 18, y + 7);
        dash(x + 24, y, x + 24, y + 19);
        dash(x + 24, y + 19, x + 18, y + 27);
      }
    };
    block(3, true, redOn);
    block(40, false, !redOn);
    // 中央の丸い突起
    box(29, 52, 11, 9, cyl(29, 11, 0.2, 1), 2);
    ell(34.5, 61, 9.5, 2.6, 0.35, 2);
    ell(34.5, 50 + press, 8, 6, sph(34.5, 50 + press, 8, 6, 0.35, 1), 2);
    box(26.5, 52 + press, 16, 3, 0.3, 2);
    ell(31.5, 47.5 + press, 1.8, 1.2, 1);
    box(32, 49.5 + press, 5, 3, redOn ? 0.15 : 1, 1);
    if (t < 8) {
      for (const s of [-1, 1]) {
        const r = 10 + Math.floor(t / 4);
        line(34.5 + s * r, 47, 34.5 + s * (r + 1.5), 45, 3, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return color_switch_blocks_mono;
},
function(){
const wind_spinner_mono = (() => {
  // 庭の回るきらめき飾り　1bit 12fps 48コマ
  const DIM = 156, K = 2.065, OF = (156 - 68 * 2.065) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 曲がった羽根を一枚ずつまとめて描く（根元から先へ円を重ねる）
  const shade = new Float32Array(NN);
  function blade(a, r, curl, w, a0, a1) {
    stamp++;
    let n = 0;
    for (let s = 0; s <= 28; s++) {
      const u = s / 28, b = a + curl * u * u;
      const x = P(34 + Math.cos(b) * r * u), y = P(29 + Math.sin(b) * r * u);
      const q = Math.max(1.4, (0.5 + w * Math.sin(u * 2.6)) * K), v = a0 + (a1 - a0) * u;
      for (let j = Math.floor(y - q); j <= y + q; j++) {
        const dy = j + 0.5 - y;
        for (let i = Math.floor(x - q); i <= x + q; i++) {
          const dx = i + 0.5 - x;
          if (dx * dx + dy * dy > q * q) continue;
          const p = j * DIM + i;
          if (mk[p] !== stamp) { mk[p] = stamp; list[n++] = p; }
          shade[p] = v;
        }
      }
    }
    outline(n, 1);
    for (let k = 0; k < n; k++) T[list[k]] = shade[list[k]];
  }

  function art(f, ph) {
    const cx = 34, cy = 29;
    box(32.6, 30, 3.2, 31, cyl(32.6, 3.2, 0.15, 1), 2);
    ell(34, 61.5, 10, 2.6, 0.35, 2);
    const layer = (n, r, rot, curl, a0, a1, w) => {
      for (let k = 0; k < n; k++) blade(k / n * TAU + rot, r, curl, w, a0, a1);
    };
    // 明・暗・明の三層で重なりを見分けやすくする
    layer(10, 27, f / 48 * TAU / 10 * 3, 0.9, 0.62, 1, 2.3);
    layer(8, 19, -f / 48 * TAU / 8 * 3, -1.0, 0.12, 0.4, 2.1);
    layer(6, 12, f / 48 * TAU / 6 * 4, 0.9, 0.75, 1, 1.7);
    // 虹色の硝子玉（光の帯が回る）
    const spin = f / 48 * TAU * 2;
    ell(cx, cy, 7.4, 7.4, 0, 0);
    ell(cx, cy, 6.3, 6.3, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      const a = Math.atan2(y - cy, x - cx) - spin + d * 0.45;
      return Math.sin(a * 2) > 0 ? sph(cx, cy, 6.3, 6.3, 0.85, 1)(x, y) : sph(cx, cy, 6.3, 6.3, 0, 0.15)(x, y);
    });
    ell(cx - 2.2, cy - 2.6, 2, 1.6, 1, 1);
    const tips = [[11, 13], [57, 19], [53, 47], [13, 44]];
    if (f % 12 < 8) {
      const q = tips[Math.floor(f / 12)];
      spark(q[0], q[1], f % 12 < 4 ? 5 : 7);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return wind_spinner_mono;
},
function(){
const cabasa_mono = (() => {
  // 玉鎖のカバサ　1bit 12fps 48コマ
  const DIM = 156, K = 2.2, OF = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const tw = Math.sin(ph * 2);
    const off = tw * 5;
    seg(34, 44, 34, 58, 4.6, 4.1, cyl(29.4, 9.2, 0.15, 0.85), 2);
    ell(34, 59.5, 6.2, 4, sph(34, 59.5, 6.2, 4, 0.12, 0.85), 2);
    line(30, 48, 38, 48, 2, 0);
    line(30, 53.5, 38, 53.5, 2, 0);
    // 波板の円筒
    box(15.5, 13, 37, 29, (x, y) => {
      const k = (((x - off) % 4) + 4) % 4;
      const v = 0.9 - Math.abs((x - 15.5) / 37 - 0.32) * 0.9;
      return k < 1.1 ? v - 0.45 : k < 2 ? v + 0.25 : v;
    }, 2);
    const wood = (a, b) => (x, y, i, j) => cyl(13, 43, a, b)(x) - ((j * 3 + Math.floor(Math.sin(i * 0.11) * 3)) % 7 === 0 ? 0.35 : 0);
    box(30.5, 3.5, 8, 5, cyl(30.5, 8, 0.15, 0.8), 2, 1.5);
    box(13, 8, 43, 6.5, wood(0.15, 0.75), 2, 2);
    ell(34.5, 8.4, 20, 2.4, 0.8, 1);
    box(13, 40.5, 43, 5.5, wood(0.12, 0.7), 2, 2);
    // 玉の鎖
    for (let row = 0; row < 5; row++) {
      const y = 17 + row * 5.5;
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU + tw * 0.55 + row * 0.2;
        if (Math.cos(a) < -0.12) continue;
        const x = 34 + Math.sin(a) * 20, yy = y + Math.cos(a) * 2;
        ell(x, yy, 2.7, 2.7, sph(x, yy, 2.7, 2.7, x > 44 ? 0.1 : 0.35, x > 44 ? 0.75 : 1), 2);
        if ((k + row * 3 + Math.floor(f / 3)) % 11 === 0) spark(x - 0.8, yy - 0.8, 3);
      }
    }
    [[8, 20], [61, 31], [7, 37], [60, 13]].forEach((q, i) => {
      if ((f + i * 6) % 24 < 8) spark(q[0], q[1], 5);
    });
    const s = tw > 0 ? 1 : -1;
    if (Math.abs(tw) > 0.4) {
      for (let k = 0; k < 2; k++) {
        const x = 34 + s * (25 + k * 3.5);
        curve([[x, 20 + k * 2], [x + s * 1.4, 25], [x, 30 - k * 2]], 2, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return cabasa_mono;
},
function(){
const electric_meat_grinder_mono = (() => {
  // 電動ミートミンサー　1bit 12fps 48コマ
  const DIM = 156, K = 2.2, OF = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const push = 3 + 3 * Math.sin(ph * 2);
    const meat = (x, y, i, j) => ((i * 5 + j * 7) % 17 < 3 ? 1 : (i * 3 + j) % 11 === 0 ? 0 : 0.34);
    box(21, 6 + push, 7, 13, cyl(21, 7, 0.2, 0.85), 2);
    ell(24.5, 6 + push, 6.2, 2.8, 0.75, 2);
    ell(20, 19, 4.2, 3.2, meat, 2);
    ell(30, 18 + (push > 3 ? 1 : 0), 4.7, 3.7, meat, 2);
    poly([[8, 20], [42, 20], [39.5, 25.5], [10.5, 25.5]], (x, y) => (y < 22 ? 1 : x < 20 ? 0.72 : 0.45), 2);
    box(19, 25.5, 12, 8, cyl(19, 12, 0.2, 1), 2);
    // 本体
    box(8, 34, 27, 24, cyl(8, 27, 0.3, 1), 2, 2);
    box(8.5, 34, 26, 2.2, 1, 1);
    box(11.5, 44.5, 13, 9, 0.08, 2, 1.5);
    ell(18, 49, 3.2, 3.2, sph(18, 49, 3.2, 3.2, 0.3, 1), 1);
    box(8, 55, 27, 3, 0.25, 1);
    box(10, 59, 6, 3.4, 0.1, 2);
    box(27, 59, 6, 3.4, 0.1, 2);
    // 横向きの筒と穴の板
    box(20, 29, 21, 15, vcyl(29, 15, 0.2, 1), 2);
    box(24, 29, 2.4, 15, 0.3, 1);
    ell(41, 36.5, 4.8, 9.2, sph(41, 36.5, 4.8, 9.2, 0.45, 0.95), 2);
    for (const q of [[41, 31], [39.4, 34], [43, 34], [41, 37], [39.4, 40], [43, 40]]) ell(q[0], q[1], 1.1, 1.3, 0);
    // にゅるにゅる出る挽き肉
    [31, 35.5, 40].forEach((y, i) => {
      const len = 4 + ((f + i * 5) % 16) / 16 * 9;
      group(() => {
        let qx = 43.5, qy = y;
        for (let k = 1; k <= 6; k++) {
          const u = k / 6;
          const x = 43.5 + len * u, ny = y + u * u * len * 0.8 + Math.sin(k * 1.8 + ph * 2 + i) * 0.6;
          seg(qx, qy, x, ny, 1.25, 1.25, k % 2 ? 0.75 : 0.35);
          qx = x; qy = ny;
        }
      });
    });
    const g = (f % 16) / 16;
    if (g > 0.3) ell(55, 45 + (g - 0.3) * 10, 1.5, 1.9, 0.5, 2);
    // 皿と積もる肉
    ell(49.5, 59, 14, 4.2, 1, 2);
    ring(49.5, 59, 11.5, 2.9, 0.8, 0.3);
    group(() => {
      ell(49, 55.5, 9, 4, meat);
      ell(47, 53, 5, 3.2, meat);
      ell(52.5, 54, 4.2, 2.7, meat);
    });
    arc(47, 53.6, 3.6, 2, 3.4, 5.6, 2, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return electric_meat_grinder_mono;
},
function(){
const rocket_pencil_mono = (() => {
  // ロケット鉛筆　1bit 12fps 48コマ
  const DIM = 156, K = 1.99, OF = (156 - 68 * 1.99) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const bx = 34;
    const piece = (x, y) => group(() => {
      poly([[x - 0.8, y - 7.2], [x + 0.9, y - 7.2], [x + 4.2, y - 0.8], [x - 4.1, y - 0.8]], u => (u < x ? 0.9 : 0.5));
      poly([[x - 0.8, y - 7.4], [x + 0.9, y - 7.4], [x + 1.9, y - 4.6], [x - 1.8, y - 4.6]], 0);
      box(x - 3.6, y - 1, 7.4, 4.4, cyl(x - 3.6, 7.4, 0.15, 0.8), 1);
    });
    const t = f;
    const push = t < 34 ? 0 : Math.min(8, t - 33);
    // 透明な筒
    box(bx - 7.5, 18, 15, 37, (x) => (x < bx - 6 ? 0.45 : x > bx + 4.8 ? 0.55 : x > bx - 5.2 && x < bx - 3.6 ? 1 : 0.92), 2);
    for (let k = 4; k >= 1; k--) piece(bx, 23 + k * 7 - push * 7 / 8);
    line(bx + 5, 21, bx + 5, 50, 2, 1);
    const tip = () => poly([[bx - 4.5, 13], [bx + 4.5, 13], [bx + 8, 19.5], [bx - 8, 19.5]], cyl(bx - 8, 16, 0.2, 1), 2);
    const tail = (y, h) => {
      box(bx - 8.5, y, 17, h, cyl(bx - 8.5, 17, 0.15, 0.9), 2, 1);
      line(bx - 8, y + 1.8, bx + 8, y + 1.8, 1, 0);
    };
    tip();
    tail(53, 6.5);
    // 先の駒を抜いて後ろへ差す
    let x = bx, y = 13, moving = false;
    if (t >= 8 && t < 14) { y = 13 - (t - 7) * 0.8; moving = true; }
    else if (t >= 14 && t < 28) {
      const u = (t - 14) / 14;
      x = bx + Math.sin(u * Math.PI) * 24;
      y = 9 + u * 52 - Math.sin(u * TAU) * 2;
      moving = true;
    } else if (t >= 28 && t < 34) { y = 61 - (t - 27) * 0.8; moving = true; }
    if (t >= 34) {
      piece(bx, 22 - push * 7 / 8);
      piece(bx, 61 - push * 7 / 8);
      tail(53, 6.5);
    } else {
      piece(x, y);
      if (moving && t >= 28) tail(57, 5);
      if (t >= 14 && t < 28) for (let k = 1; k < 4; k++) line(x - k * 2.4, y - k * 3 - 4, x - k * 2.4 - 1, y - k * 3 - 5.5, 2, 1);
    }
    if (t >= 40) spark(bx + 1, 7, t < 44 ? 7 : 5);
    if (t >= 8 && t < 14) {
      line(bx - 9, 11, bx - 13, 8, 3, 1);
      line(bx + 9, 11, bx + 13, 8, 3, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rocket_pencil_mono;
},
function(){
const boarding_bridge_mono = (() => {
  // 空港の搭乗橋　1bit 12fps 48コマ
  const DIM = 156, K = 2.14, OF = (156 - 68 * 2.14) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const ext = 3 - 3 * Math.cos(ph);
    const docked = ext >= 5;
    // 機体
    poly([[53, 7], [64.5, 7], [64.5, 59], [55, 59], [50, 49], [48.8, 34], [49, 20]], cyl(48, 24, 0.4, 1), 2);
    box(49.5, 45.5, 15, 3.4, 0.2, 1);
    box(50.8, 23.5, 8.5, 20, 0.85, 2, 2.5);
    ell(55, 29, 2.2, 2.7, 0.12, 2);
    ell(54.4, 28, 0.8, 0.9, 1);
    for (const y of [13, 53]) {
      ell(59, y, 2.2, 3, 0.12, 2);
      ell(58.4, y - 1, 0.8, 0.9, 1);
    }
    // 脚と車輪
    const lx = 28 + ext;
    box(lx - 4.4, 40, 4.2, 15, cyl(lx - 4.4, 4.2, 0.2, 1), 2);
    box(lx + 3, 40, 4.2, 15, cyl(lx + 3, 4.2, 0.2, 1), 2);
    line(lx - 2, 43, lx + 5, 52, 2, 0);
    line(lx - 2, 52, lx + 5, 43, 2, 0);
    box(lx - 7, 52.6, 16, 3.6, (x, y, i, j) => ((i + j) % 6 < 3 ? 0 : 1), 2);
    for (const wx of [lx - 5, lx + 7]) {
      ell(wx, 58.5, 4.6, 4.6, 0.08, 2);
      ell(wx, 58.5, 2.2, 2.2, 0.8);
      line(wx, 58.5, wx + Math.cos(ext * 1.3) * 2.2, 58.5 + Math.sin(ext * 1.3) * 2.2, 2, 0);
    }
    // 通路
    const hall = (x, y, i, j) => (y < 27 ? 1 : y > 40 ? 0.3 : (i % 9 === 0 ? 0.25 : 0.68));
    box(3.5, 25, 28, 18, hall, 2);
    box(18 + ext, 23.5, 22, 21, hall, 2);
    for (let i = 0; i < 2; i++) {
      for (const wx of [6.5 + i * 8, 21 + ext + i * 8.5]) {
        if (wx < 18 + ext && wx > 12 + ext) continue;
        box(wx, 29, 6, 8.5, (x, y) => (Math.abs(x - wx + (y - 29) * 0.6 - 4) < 0.8 ? 1 : 0.14), 2);
      }
    }
    // 蛇腹
    const x0 = 39 + ext, w = 51 - x0;
    for (let i = 0; i < 5; i++) {
      const tall = i % 2;
      box(x0 + i * w / 5, 23 - tall, w / 5 + 0.3, 22 + tall * 2, tall ? 0.55 : 0.14, 1);
    }
    line(x0, 25.5, 51, 25.5, 2, 1);
    // 緑灯
    box(28 + ext, 18.5, 3.4, 5, 0.4, 2);
    ell(29.7 + ext, 16, 3.2, 3.2, docked ? 1 : 0.2, 2);
    if (docked && f % 8 < 5) {
      spark(29.7 + ext, 15.6, 8);
      line(23 + ext, 12, 25 + ext, 14, 3, 1);
      line(36 + ext, 12, 34 + ext, 14, 3, 1);
    }
    for (let i = 0; i < 4; i++) ell(7 + i * 5.5, 22.5, 1.2, 1.2, (i + Math.floor(f / 4)) % 4 === 0 ? 1 : 0.25, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return boarding_bridge_mono;
},
function(){
const gremlin_mono = (() => {
  // 機械を壊すグレムリン　1bit 12fps 48コマ
  const DIM = 156, K = 2.03, OF = (156 - 68 * 2.03) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const bob = Math.sin(ph * 2);
    const pull = 3 + 3 * Math.sin(ph);
    const flap = Math.sin(ph * 2) * 2;
    const skin = 0.6;
    // 大きな耳
    poly([[22, 20 + bob], [3, 8 + flap], [9, 25 + flap], [21, 33 + bob]], skin, 2);
    poly([[46, 20 + bob], [65, 8 + flap], [59, 25 + flap], [47, 33 + bob]], 0.45, 2);
    poly([[20, 23 + bob], [8, 13 + flap], [12, 22 + flap], [20, 29 + bob]], 0.2);
    poly([[48, 23 + bob], [60, 13 + flap], [56, 22 + flap], [48, 29 + bob]], 0.15);
    // 体と足
    group(() => {
      seg(27, 53, 21, 59, 4, 3, 0.45);
      seg(41, 53, 47, 59, 4, 3, 0.35);
      ell(34, 47 + bob, 12, 11, sph(34, 47 + bob, 12, 11, 0.2, 0.75));
      ell(20, 60.5, 5.4, 2.6, 0.55, 1);
      ell(48, 60.5, 5.4, 2.6, 0.45, 1);
    });
    poly([[27, 43 + bob], [41, 43 + bob], [39, 55 + bob], [29, 55 + bob]], 0.15, 1);
    box(30, 47 + bob, 8, 5, 0.4, 1);
    // 頭
    ell(34, 27 + bob, 16.5, 14, sph(34, 27 + bob, 16.5, 14, 0.35, 0.9), 2);
    poly([[29, 15 + bob], [33.5, 5.5 + bob], [35, 13 + bob], [41, 8 + bob], [39, 16 + bob]], 0.2, 2);
    const blink = f % 24 > 21;
    for (const ex of [27, 41]) {
      if (blink) curve([[ex - 4, 23.5 + bob], [ex, 25 + bob], [ex + 4, 23.5 + bob]], 3, 0);
      else {
        ell(ex, 23 + bob, 5.2, 4.7, 1, 2);
        ell(ex + (ex < 34 ? 1 : -1), 24 + bob, 2.1, 2.6, 0);
        ell(ex + (ex < 34 ? 0.4 : -1.6), 22.6 + bob, 0.8, 0.8, 1);
      }
    }
    seg(21, 16 + bob, 31, 20 + bob, 0.7, 1.3, 0);
    seg(47, 16 + bob, 37, 20 + bob, 0.7, 1.3, 0);
    ell(32.8, 29 + bob, 0.8, 0.8, 0);
    ell(35.6, 29 + bob, 0.8, 0.8, 0);
    // ぎざぎざ歯の口
    poly([[21.5, 30.5 + bob], [46.5, 30.5 + bob], [42, 38.5 + bob], [34, 41 + bob], [26, 38.5 + bob]], 0, 2);
    for (let i = 0; i < 6; i++) {
      const x = 23 + i * 3.8;
      poly([[x, 31 + bob], [x + 3.8, 31 + bob], [x + 1.9, 35.4 + bob]], 1);
    }
    for (let i = 0; i < 3; i++) {
      const x = 28 + i * 4;
      poly([[x, 39.6 + bob], [x + 4, 39.6 + bob], [x + 2, 35.8 + bob]], 1);
    }
    // ねじ回し
    seg(13, 43 + bob, 9, 30 + bob, 1.1, 1.1, 0.85, 2);
    seg(15, 49 + bob, 13, 43 + bob, 2.9, 2.9, 0.18, 2);
    line(13, 45 + bob, 14.2, 49 + bob, 1, 1);
    seg(25, 43 + bob, 17, 47 + bob, 3, 2.5, skin, 2);
    ell(15, 47 + bob, 3.6, 3.6, 0.75, 2);
    // 引き抜く歯車
    const gx = 53 + pull, gy = 46 - pull;
    group(() => {
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + ph;
        seg(gx, gy, gx + Math.cos(a) * 7.8, gy + Math.sin(a) * 7.8, 1.5, 1.2, 0.85);
      }
      ell(gx, gy, 5.6, 5.6, sph(gx, gy, 5.6, 5.6, 0.45, 1));
    });
    ell(gx, gy, 2, 2, 0);
    seg(43, 44 + bob, gx - 5, gy + 3, 3, 2.5, 0.45, 2);
    ell(gx - 5, gy + 2, 3.1, 3.1, 0.75, 2);
    // 火花
    for (let k = 0; k < 6; k++) {
      const t = ((f + k * 2) % 12) / 12;
      const a = -2.6 + k * 0.62;
      const r = 4 + t * 10;
      const x = 53 + Math.cos(a) * r, y = 53 + Math.sin(a) * r * 0.7 + t * t * 8;
      line(x, y, x - Math.cos(a) * 1.8, y - Math.sin(a) * 1.2, 2, 1);
    }
    if (f % 12 < 6) spark(53, 55, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return gremlin_mono;
},
function(){
const cartographer_mono = (() => {
  // 地図を描く製図師　1bit 12fps 48コマ
  const DIM = 156, K = 2.2, OF = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const bob = f % 24 < 12 ? 0 : 0.6;
    const coat = (x, y, i, j) => (x < 24 ? 0.42 : x > 42 ? 0.1 : (i % 6 === 0 ? 0.12 : 0.26));
    poly([[22, 27 + bob], [44, 27 + bob], [50, 50], [16, 50]], coat, 2);
    poly([[27.5, 27 + bob], [38.5, 27 + bob], [33, 37 + bob]], 1, 2);
    line(27.5, 27 + bob, 33, 37.5 + bob, 2, 0);
    line(38.5, 27 + bob, 33, 37.5 + bob, 2, 0);
    line(33, 37 + bob, 33, 46, 2, 0);
    for (let i = 0; i < 2; i++) ell(35.5, 39 + i * 4, 1, 1, 1, 1);
    // 頭と帽子
    ell(33, 18 + bob, 11, 11, sph(31, 17 + bob, 13, 13, 0.88, 1.1), 2);
    group(() => {
      const hair = (x, y, i, j) => ((i + (j >> 1)) % 4 === 0 ? 0.6 : 0.18);
      ell(33, 10.5 + bob, 12, 4, hair);
      ell(21.5, 17 + bob, 2.4, 6.5, hair);
      ell(44.5, 17 + bob, 2.4, 6.5, hair);
    });
    ell(33, 7.5 + bob, 11.5, 4.4, sph(33, 7.5 + bob, 11.5, 4.4, 0.08, 0.6), 2);
    box(21.5, 8 + bob, 23, 2.2, 0.95, 1);
    seg(42, 6 + bob, 52, 3.5, 1.7, 0.5, 1, 2);
    for (const ex of [28, 38]) {
      ell(ex, 19 + bob, 4.6, 4.6, 0, 1);
      ell(ex, 19 + bob, 3.3, 3.3, 1);
      if (f % 48 < 45) ell(ex + 0.6, 19.4 + bob, 1.2, 1.5, 0);
      else line(ex - 1.6, 20 + bob, ex + 1.6, 20 + bob, 2, 0);
    }
    line(31.5, 19 + bob, 34.5, 19 + bob, 2, 0);
    line(33, 22 + bob, 33.6, 23.4 + bob, 2, 0.1);
    line(31, 26 + bob, 35, 26 + bob, 2, 0);
    // 机と紙
    box(4.5, 56.5, 59, 5.5, (x, y, i, j) => (j % 4 === 0 && i % 9 > 2 ? 0 : 0.35), 2);
    poly([[10, 43], [58, 43], [63.5, 57], [4.5, 57]], (x, y) => (y < 44.5 ? 1 : x > 53 ? 0.72 : 0.94), 2);
    const coast = [[14, 51], [17, 48], [20, 50], [23, 47], [27, 49], [29, 53], [33, 52], [36, 55], [40, 51], [43, 53]];
    const prog = Math.min(1, f / 40) * (coast.length - 1);
    for (let i = 0; i < coast.length - 1; i++) {
      const u = Math.min(1, prog - i);
      const a = coast[i], b = coast[i + 1];
      line(a[0], a[1], b[0], b[1], 1, 0.6);
      if (u > 0) line(a[0], a[1], a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 3, 0);
    }
    line(46.5, 45.5, 50, 49, 2, 0);
    line(50, 45.5, 46.5, 49, 2, 0);
    for (let x = 13; x < 22; x += 3) line(x, 54.5, x + 1.4, 54.5, 1, 0);
    const i = Math.floor(prog), u = prog - i;
    const a = coast[i], b = coast[Math.min(coast.length - 1, i + 1)];
    let qx = a[0] + (b[0] - a[0]) * u, qy = a[1] + (b[1] - a[1]) * u;
    if (f > 40) {
      const k = (f - 40) / 8;
      qx = 43 + (14 - 43) * k;
      qy = 53 + (51 - 53) * k - Math.sin(k * Math.PI) * 6;
    }
    // 羽根ペンの腕
    group(() => {
      seg(23, 32 + bob, 12, 40, 4, 3, 0.42);
      seg(12, 40, qx - 2, qy - 7, 3, 2.5, 0.42);
    });
    ell(qx - 1, qy - 6, 2.7, 2.7, 0.95, 2);
    line(qx, qy, qx - 2, qy - 5, 2, 0);
    seg(qx - 3, qy - 8, qx - 8, qy - 15, 2, 0.5, 1, 2);
    line(qx - 3, qy - 8, qx - 7, qy - 13.5, 1, 0.2);
    // 分割器
    const spread = 3 + 2 * Math.sin(ph * 2);
    seg(52, 41, 52 - spread, 52, 0.9, 0.6, 0.75, 2);
    seg(52, 41, 52 + spread, 52, 0.9, 0.6, 0.75, 2);
    ell(52, 40, 2.1, 2.1, 1, 2);
    seg(43, 32 + bob, 56, 37, 4, 3, 0.2, 2);
    ell(54.4, 39, 3.1, 2.9, 0.95, 2);
    if (f % 16 < 6) spark(52, 39, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return cartographer_mono;
},
function(){
const puffed_cheeks_mono = (() => {
  // ぷくっと膨れた頬　1bit 12fps 48コマ
  const DIM = 156, K = 2.2, OF = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    let puff = 1 + 0.05 * Math.sin(ph * 4);
    let fingerX = 66;
    if (f >= 10 && f < 18) fingerX = 66 - (f - 9) * 1.2;
    else if (f >= 18 && f < 30) fingerX = 56;
    else if (f >= 30 && f < 36) fingerX = 56 + (f - 29) * 1.7;
    let leak = false;
    if (f >= 18 && f < 32) { puff = 1 - (f - 17) * 0.07; leak = true; }
    else if (f >= 32) puff = (f - 31) / 16;
    puff = Math.max(0.05, Math.min(1.06, puff));
    const cr = 5 + 5 * puff;
    box(25, 49, 14, 8, 0.65, 2);
    poly([[14, 63], [20, 54], [44, 54], [50, 63]], x => (x < 24 ? 0.6 : x > 40 ? 0.2 : 0.38), 2);
    poly([[25, 54], [39, 54], [32, 60]], 1, 2);
    // 顔と膨らむ頬
    group(() => {
      const skin = sph(28, 28, 28, 28, 0.7, 1.08);
      ell(32, 30, 22, 23, skin);
      ell(18, 40, cr + 1, cr, skin);
      ell(46, 40, cr + 1, cr, skin);
    });
    // 髪
    raster(5, 3, 60, 40, (x, y) => {
      const dx = (x - 32) / 24.5, dy = (y - 27) / 22.5;
      if (dx * dx + dy * dy > 1) return false;
      const fringe = 20 + Math.abs((((x + 2) % 9) + 9) % 9 - 4.5) * 1.2 + Math.abs(x - 32) * 0.12;
      return !(y > fringe && Math.abs(x - 32) < 19);
    }, (x, y, i, j) => {
      const dx = (x - 32) / 24, dy = (y - 27) / 22;
      const shine = Math.abs(dy + 0.55 - dx * dx * 0.3) < 0.08 && (i % 4) < 3;
      return shine ? 0.85 : 0.22 - dx * 0.18 - dy * 0.1;
    }, 2);
    // 赤い丸頬（斜線で赤みを表す）
    for (const x of [17, 47]) {
      ell(x, 40, cr * 0.74, cr * 0.56, (u, v, i, j) => ((i + j) % 4 < 2 ? 0.1 : 0.95));
      arc(x, 40, cr * 0.95, cr * 0.82, x < 32 ? 1.7 : 0, x < 32 ? 3.3 : 1.45, 2, 0);
      ell(x - cr * 0.3, 40 - cr * 0.3, 1.3 * puff + 0.3, 0.9 * puff + 0.2, 1);
    }
    // すねた目と眉
    for (const ex of [23, 41]) {
      line(ex - 3.5, 30.4, ex + 3.5, 30.4, 3, 0);
      ell(ex + 0.8, 32.8, 2.1, 2.3, 0);
      ell(ex + 0.2, 32.2, 0.8, 0.8, 1);
    }
    seg(19, 24, 27, 27.6, 0.7, 1.2, 0);
    seg(45, 24, 37, 27.6, 0.7, 1.2, 0);
    line(31.4, 36.4, 33, 36.4, 2, 0.1);
    if (leak) {
      ell(32, 44.5, 2.8, 3.2, 0, 1);
      ell(32, 46, 1.4, 1, 0.6);
    } else curve([[28.5, 45.5], [32, 42.8], [35.5, 45.5]], 3, 0);
    // 漏れる息
    if (leak) {
      const t = f - 18;
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 3) % 9) / 9;
        const x = 28 - u * 20, y = 48 + u * 9 + (k - 1) * 2;
        ell(x, y, 1.7 + u * 2.8, 1.4 + u * 2, 1, 2);
      }
    }
    // つつく指
    if (fingerX < 63) {
      group(() => {
        seg(fingerX, 40, 62, 43, 2.8, 3.3, 0.85);
        ell(61.5, 47, 3.6, 5, 0.8);
      });
      line(fingerX - 0.5, 39, fingerX + 2, 39.4, 2, 0);
      if (f >= 18 && f < 24) spark(fingerX - 2, 32, 6);
    }
    // ぷんすか印
    if (f < 14 || f > 40) {
      const s = f % 8 < 4 ? 0 : 1;
      for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = 56 + d[0] * (2 + s), y = 10 + d[1] * (2 + s);
        curve([[x + d[0] * 2.5, y], [x, y], [x, y + d[1] * 2.5]], 3, 0.15);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return puffed_cheeks_mono;
}
]);
