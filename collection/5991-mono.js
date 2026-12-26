window.pixelBatch("5991-mono",[
function(){
const clear_ball_walk_mono = (() => {
  // 水上の透明大玉歩き　1bit 12fps 48コマ
  const DIM = 156, K = 2.08, OF = (156 - 68 * 2.08) / 2, N = 48, TAU = Math.PI * 2;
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
    const roll = Math.sin(ph) * 5;
    const bob = Math.sin(ph * 2);
    const cx = 34 + roll, cy = 31 + bob, R = 24.5;
    const water = (x, y, i, j) => (j % 5 === 0 && (i + j * 3) % 11 < 6 ? 1 : 0.42);
    ell(34, 54, 30, 8.5, water, 2);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      ring(cx, 54, Math.min(29, 12 + t * 16), 3 + t * 4, 0.9, 1);
    }
    ell(cx, cy, R, R, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / R;
      return d < 0.78 ? 1 : 1 - (d - 0.78) * 1.5;
    }, 2);
    // 中の子ども
    const tumble = f >= 22 && f < 38;
    let ang = 0;
    if (tumble) {
      if (f < 27) ang = (f - 21) * 0.3;
      else if (f < 32) ang = 1.55;
      else ang = 1.55 - (f - 31) * 0.24;
    }
    const step = tumble ? 0 : Math.sin(ph * 6) * 3;
    const oy = cy + 7;
    const rot = (x, y) => [cx - 4.5 * Math.sin(ang) + x * Math.cos(ang) - y * Math.sin(ang), oy + x * Math.sin(ang) + y * Math.cos(ang)];
    const limb = (x0, y0, x1, y1, r, c) => {
      const a = rot(x0, y0), b = rot(x1, y1);
      seg(a[0], a[1], b[0], b[1], r, r, c, 2);
    };
    limb(-3, 5, -4 - step, 14, 2.5, 0.3);
    limb(3, 5, 4 + step, 14, 2.5, 0.16);
    limb(0, -3, 0, 5, 5.2, 0.55);
    limb(-4, -2, -11, -4 + step, 1.9, 0.85);
    limb(4, -2, 11, -4 - step, 1.9, 0.85);
    const h = rot(0, -13);
    ell(h[0], h[1], 7.6, 7.6, sph(h[0], h[1], 7.6, 7.6, 0.75, 1.1), 2);
    const hr = rot(0, -18);
    ell(hr[0], hr[1], 6.6, 3.6, (x, y, i, j) => ((i + j) % 5 === 0 ? 0.7 : 0.14), 2);
    const e1 = rot(-3, -12), e2 = rot(3, -12), m = rot(0, -8.5);
    if (tumble) {
      line(e1[0] - 1.4, e1[1], e1[0] + 1.4, e1[1], 2, 0);
      line(e2[0] - 1.4, e2[1], e2[0] + 1.4, e2[1], 2, 0);
      ell(m[0], m[1], 1.6, 1.6, 0);
    } else {
      ell(e1[0], e1[1], 1.1, 1.4, 0);
      ell(e2[0], e2[1], 1.1, 1.4, 0);
      curve([[m[0] - 1.6, m[1] - 0.4], [m[0], m[1] + 0.6], [m[0] + 1.6, m[1] - 0.4]], 2, 0);
    }
    // 透明な膜と反射
    ring(cx, cy, R, R, 1, 0);
    arc(cx, cy, R - 4, R - 4, 3.45, 4.5, 3, 0.2);
    arc(cx, cy, R - 4, R - 4, 0.45, 1.1, 2, 0.2);
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + Math.sin(ph) * 1.6;
      const x = cx + Math.cos(a) * (R - 1.6), y = cy + Math.sin(a) * (R - 1.6);
      ell(x, y, 1.4, 1.4, k % 2 ? 1 : 0.2, 1);
    }
    // 手前の水
    poly([[cx - 18, 52], [cx - 9, 54.5], [cx, 53], [cx + 9, 54.5], [cx + 18, 52], [cx + 12, 59], [cx - 12, 59]], water, 2);
    for (let x = 14; x < 56; x += 9) line(x + (f % 9) - 3, 59 + (x % 2), x + (f % 9), 59 + (x % 2), 2, 1);
    if (tumble && f < 34) {
      for (let k = 0; k < 6; k++) {
        const t = (f - 22) / 12;
        const x = cx + (k - 2.5) * (6 + t * 4), y = 52 - Math.sin(t * Math.PI) * (6 + (k % 3) * 2);
        ell(x, y, 1.2, 1.8, 1, 2);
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
return clear_ball_walk_mono;
},
function(){
const baby_playpen_mono = (() => {
  // ベビーサークル　1bit 12fps 48コマ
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

  function art(f, ph) {
    const cols = [0.5, 0.95, 0.68, 0.58, 0.82];
    const bar = (x, y, h, k) => box(x, y, 2.6, h, cyl(x, 2.6, cols[k % 5] - 0.2, cols[k % 5] + 0.2), 1);
    const rail = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, 0.82, 2);
    poly([[15, 27], [53, 27], [63, 50], [5, 50]], (x, y) => ((Math.floor(x / 9) + Math.floor(y / 7)) % 2 ? 1 : 0.8), 2);
    for (let i = 0; i < 4; i++) bar(19 + i * 9.4, 13, 16, i + 2);
    rail(16, 13, 53, 13, 1.8);
    for (let i = 1; i < 3; i++) {
      bar(15 - i * 3.6, 13 + i * 7, 17 + i * 2, i);
      bar(51 + i * 3.6, 13 + i * 7, 17 + i * 2, i + 3);
    }
    rail(16, 13, 6, 34, 1.8);
    rail(52, 13, 62, 34, 1.8);
    // 積み木
    box(16, 32, 10, 10, 0.28, 2);
    box(27, 34, 9, 9, 0.62, 2);
    box(21, 23, 9, 9, 0.95, 2);
    box(24, 26, 3, 3, 0.1);
    ell(31.5, 38.5, 2.2, 2.2, 1, 1);
    poly([[18.5, 39], [21, 35], [23.5, 39]], 1);
    // 玉
    const bx = 45 + Math.sin(ph) * 7;
    ell(bx, 35, 6.2, 6.2, sph(bx, 35, 6.2, 6.2, 0.15, 0.85), 2);
    const a = bx / 5.5;
    line(bx - Math.cos(a) * 5.4, 35 - Math.sin(a) * 5.4, bx + Math.cos(a) * 5.4, 35 + Math.sin(a) * 5.4, 3, 1);
    // 手前の柵
    for (let i = 0; i < 5; i++) bar(11 + i * 11, 45, 15, i);
    rail(6, 45, 62, 45, 2.4);
    seg(6, 59.5, 62, 59.5, 2, 2, 0.5, 2);
    for (const x of [6, 62]) {
      box(x - 2.4, 42, 4.8, 20, cyl(x - 2.4, 4.8, 0.15, 0.8), 2);
      ell(x, 41, 3.1, 3.1, sph(x, 41, 3.1, 3.1, 0.2, 1), 2);
    }
    // 鈴
    const sw = Math.sin(ph * 3) * 4 * (f < 24 ? 1 : 0.4);
    const x = 38 + sw;
    line(38, 46, x, 50, 2, 0);
    ell(x, 53, 4.8, 4.8, sph(x, 53, 4.8, 4.8, 0.35, 1), 2);
    box(x - 5, 54.6, 10, 2.4, 0.85, 2);
    line(x - 2, 55.8, x + 2, 55.8, 2, 0);
    ell(x + sw / 3, 58.6, 1.3, 1.3, 0.2, 2);
    if (f < 24 && f % 8 < 5) {
      line(x - 8, 50, x - 9.5, 55, 3, 1);
      line(x + 8, 50, x + 9.5, 55, 3, 1);
      spark(x + 7, 48, 5);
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
return baby_playpen_mono;
},
function(){
const bamboo_sake_mono = (() => {
  // 青竹の筒燗酒　1bit 12fps 48コマ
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
    poly([[6, 49], [36, 49], [33, 62], [9, 62]], (x, y, i, j) => (j % 6 === 0 ? 0.1 : x < 13 ? 0.75 : x > 29 ? 0.25 : 0.48), 2);
    box(4.5, 47, 33, 3, 0.8, 2);
    for (let i = 0; i < 4; i++) {
      ell(11 + i * 7, 46, 4.1, 3.1, 0.1, 2);
      const hot = (Math.floor(f / 4) + i * 3) % 4;
      line(9 + i * 7, 46.5, 12 + i * 7, 45.5, 2, hot ? 0.6 : 1);
      line(11.5 + i * 7, 47.5, 13 + i * 7, 46.5, 1, hot > 1 ? 1 : 0.5);
    }
    for (let i = 0; i < 3; i++) {
      const h = 3 + ((f + i * 7) % 12) / 3;
      poly([[12 + i * 8, 45.5], [15 + i * 8, 45 - h - 2], [18 + i * 8, 45.5]], 0.8, 2);
    }
    // 斜めの青竹の筒
    seg(13, 40, 36, 19, 8, 8, (x, y) => {
      const n = ((x - 13) * 0.674 + (y - 40) * 0.739) / 8;
      return 0.62 - n * 0.42 - (Math.abs(n + 0.1) < 0.08 ? -0.35 : 0) - (Math.abs(n - 0.45) < 0.06 ? 0.2 : 0);
    }, 2);
    for (const t of [0.22, 0.68]) {
      const x = 13 + 23 * t, y = 40 - 21 * t;
      line(x - 5.2, y - 5.8, x + 5.2, y + 5.8, 3, 0);
      line(x - 3.8, y - 5.8, x + 6, y + 5, 2, 1);
    }
    poly([[30, 11], [38, 13], [47, 24], [43, 26], [35, 21], [30, 15]], 0.95, 2);
    poly([[33, 14], [37, 15], [43, 23], [36, 20]], 0.45, 2);
    line(36, 18, 41, 22, 2, 1);
    // 注がれる酒
    const sway = Math.sin(ph * 4) * 0.6;
    for (let y = 24; y < 46; y += 1) {
      const u = (y - 24) / 22;
      const x = 45 + Math.sqrt(u) * 7 + (y > 34 ? sway : 0);
      box(x, y, 2.8, 1.2, ((y - f * 2 + 200) % 7) < 3 ? 1 : 0.7, 1);
    }
    // 竹の猪口
    ell(52, 60.5, 10, 2.2, 0.25, 2);
    box(42, 46, 20, 15, cyl(42, 20, 0.2, 0.9), 2);
    line(42, 54.5, 62, 54.5, 2, 0);
    line(42, 56, 62, 56, 2, 1);
    ell(52, 46, 10.2, 3.6, 0.92, 2);
    ell(52, 46.5, 8, 2.4, 0.4, 1);
    line(47, 46, 50, 46, 2, 1);
    ring(51, 47, 2 + (f % 8) * 0.6, 1 + (f % 8) * 0.15, 0.7, 1);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const bx = [39, 58, 49][k], by = [16, 41, 39][k];
      const pts = [];
      for (let i = 0; i < 9 - t * 6; i++) pts.push([bx + Math.sin((i + f * 0.8) * 0.6 + k) * 1.8, by - t * 9 - i]);
      curve(pts, 3, 1);
    }
    if (f % 24 < 8) spark(20, 29, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return bamboo_sake_mono;
},
function(){
const rubber_chicken_mono = (() => {
  // 鳴くゴムのニワトリ　1bit 12fps 48コマ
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
    const t = f % 24;
    const sq = t < 4 ? t / 4 : t < 14 ? 1 : t < 18 ? (18 - t) / 4 : 0;
    const jit = sq === 1 && f % 2 ? 0.6 : 0;
    seg(27, 50, 23, 60, 1.7, 1.5, 0.55, 2);
    seg(36, 50, 41, 60, 1.7, 1.5, 0.55, 2);
    for (const x of [23, 41]) {
      for (const d of [-4, 0, 4]) seg(x, 60, x + d, 62.5, 1.1, 0.7, 0.55, 1);
    }
    group(() => {
      const body = sph(30, 34, 17, 24, 0.55, 1.08);
      ell(31, 44, 11 + sq * 2, 10, body);
      seg(30, 38, 33, 23, 6 - sq * 2, 4.5, body);
    });
    ell(34 + jit, 19, 10 + sq, 9 + sq, sph(32, 17, 13, 12, 0.6, 1.1), 2);
    const comb = (x, y, i, j) => ((i + j) % 4 === 0 ? 0 : 0.35);
    group(() => {
      ell(29 + jit, 9 - sq, 3.6, 3.6, comb);
      ell(35 + jit, 7 - sq, 3.9, 3.9, comb);
      ell(41 + jit, 9 - sq, 3.3, 3.3, comb);
    });
    // くちばし
    const open = 1 + sq * 7;
    if (sq > 0.3) poly([[42, 19], [52 + sq * 4, 17 + open / 2], [42, 23 + open / 2]], 0.08, 2);
    poly([[41, 16], [55 + sq * 3 + jit, 19 - open / 3], [42, 21.5]], (x, y) => (y < 18.5 ? 0.85 : 0.55), 2);
    poly([[41, 21 + open / 2], [52 + sq * 3 + jit, 21 + open], [41, 24.5 + open / 2]], 0.45, 2);
    ell(41 + jit, 27.5 + sq * 3, 2.4, 3.6, comb, 2);
    // 飛び出す目
    [[29 - sq * 3, 17 - sq * 2], [39 + sq, 15 - sq * 2]].forEach((e, i) => {
      ell(e[0] + jit, e[1], 3.7 + sq * 1.6, 3.7 + sq * 1.6, 1, 2);
      ell(e[0] + jit + (i ? -0.5 : 1), e[1] + (i ? 1 : 0), 1.6, 1.6, 0);
    });
    ell(25 - sq * 3, 44 - sq * 4, 4.2, 6.2, 0.7, 2);
    curve([[23 - sq * 3, 42 - sq * 4], [24.5 - sq * 3, 47 - sq * 4], [27.5 - sq * 3, 48.5 - sq * 4]], 1, 0);
    // 握る手
    const hx = 46 - sq * 6;
    group(() => {
      seg(hx + 6, 44, 60, 52, 6, 5, 0.82);
      for (let i = 0; i < 4; i++) seg(hx - 9 + i * 0.6, 36 + i * 4, hx + 4, 37 + i * 4.2, 2, 2.2, 0.82);
    });
    for (let i = 0; i < 4; i++) seg(hx - 9 + i * 0.6, 36 + i * 4, hx - 1, 36 + i * 4, 1.9, 2, 0.92, 1);
    seg(58, 49, 62, 55, 4.6, 4.6, (x, y, i, j) => (i % 4 === 0 ? 0 : 0.3), 2);
    // 音の波
    if (sq > 0.2) {
      for (let k = 0; k < 3; k++) {
        const r = 6 + ((f + k * 3) % 9) * 0.8;
        arc(52, 17, r, r, -1.15, 0.35, 2, k === 1 ? 0.4 : 1);
        arc(15, 20, r * 0.7, r * 0.7, 2.2, 3.9, 2, k === 1 ? 0.4 : 1);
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
return rubber_chicken_mono;
},
function(){
const skydiving_mono = (() => {
  // 大空のスカイダイビング　1bit 12fps 48コマ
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
    let open = 0;
    if (f >= 18 && f < 24) open = (f - 17) / 6;
    else if (f >= 24 && f < 42) open = 1;
    else if (f >= 42) open = Math.max(0, 1 - (f - 41) / 6);
    const hang = Math.min(1, open * 1.4);
    const sway = Math.sin(ph * 2) * 2 * hang;
    const flut = Math.round(Math.sin(ph * 12));
    const cx = 34 + sway, cy = 34 + hang * 12 + Math.sin(ph * 4) * (1 - hang);
    const cloud = (x, y) => group(() => {
      ell(x, y, 5, 3, 1);
      ell(x + 4, y - 2, 4, 3.5, 1);
      ell(x + 8, y, 4, 2.5, 0.8);
    });
    const speed = open > 0.6 ? 1 : 3;
    const scroll = f < 24 ? f * 2 : 48 + (f - 24) * 0.5;
    cloud(6, 58 - (scroll % 48));
    cloud(50, 58 - ((scroll + 26) % 48));
    if (open < 0.6) {
      for (let k = 0; k < 6; k++) {
        const x = [12, 20, 48, 57, 27, 42][k];
        const y = 54 - ((f * speed + k * 11) % 48);
        line(x, y, x, y + 6, 2, 1);
      }
    }
    if (open > 0) {
      const w = 8 + open * 21, h = 6 + open * 10, top = 5 + (1 - open) * 18;
      for (const k of [-1, -0.4, 0.4, 1]) line(cx + k * w * 0.9, top + h, cx + k * 3, cy - 2, 1, 0.1);
      raster(cx - w, top, cx + w, top + h + 3, (x, y) => {
        const nx = (x - cx) / w, ny = (y - top - h) / h;
        if (ny > 0) {
          const s = (((nx + 1) * 2.5) % 1 + 1) % 1;
          if (y > top + h + Math.sin(s * Math.PI) * -2.5 + 2) return false;
        }
        const m = Math.min(0, ny);
        return nx * nx + m * m <= 1;
      }, (x, y, i, j) => {
        const nx = (x - cx) / w, ny = (y - top - h) / h;
        const g = (nx / Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, ny * ny))) + 1) * 2.5;
        const gore = Math.max(0, Math.min(4, Math.floor(g)));
        if (g > 0.3 && g < 4.7 && g - Math.floor(g) < 0.1) return 0;
        const light = -nx * 0.2 - ny * 0.25;
        return [0.2, 0.95, 0.5, 0.85, 0.28][gore] + light - 0.08;
      }, 2);
    }
    // 降下者
    const hx = 14 - hang * 6, hy = -5 - hang * 8 + flut * (1 - hang);
    const hy2 = cy + hy - flut * (1 - hang) * 2;
    seg(cx - 4, cy - 1, cx - hx, cy + hy, 3, 2.5, 0.72, 2);
    seg(cx + 4, cy - 1, cx + hx, hy2, 3, 2.5, 0.6, 2);
    seg(cx - 3, cy + 8, cx - 11 + hang * 7, cy + 16 - flut * (1 - hang), 3.2, 2.6, 0.32, 2);
    seg(cx + 3, cy + 8, cx + 11 - hang * 7, cy + 16 + flut * (1 - hang), 3.2, 2.6, 0.2, 2);
    ell(cx - hx, cy + hy, 2.6, 2.6, 1, 2);
    ell(cx + hx, hy2, 2.6, 2.6, 1, 2);
    ell(cx - 11 + hang * 7, cy + 17 - flut * (1 - hang), 3, 2.4, 0.08, 2);
    ell(cx + 11 - hang * 7, cy + 17 + flut * (1 - hang), 3, 2.4, 0.08, 2);
    ell(cx, cy + 3, 6, 7.5, sph(cx, cy + 3, 6, 7.5, 0.45, 0.95), 2);
    line(cx - 3, cy - 1, cx - 2, cy + 9, 2, 0);
    line(cx + 3, cy - 1, cx + 2, cy + 9, 2, 0);
    box(cx - 2.4, cy + 4, 4.8, 2.4, 0.1);
    ell(cx, cy - 7, 6.6, 6.6, sph(cx, cy - 7, 6.6, 6.6, 0.08, 0.75), 2);
    ell(cx, cy - 5.2, 5, 3.6, 1, 1);
    box(cx - 5, cy - 8, 10, 3.2, 0, 0, 1);
    line(cx - 3.8, cy - 6.6, cx - 2, cy - 7.4, 2, 1);
    line(cx + 2, cy - 6.6, cx + 3.8, cy - 7.4, 2, 1);
    line(cx - 1.4, cy - 3, cx + 1.4, cy - 3, 2, 0);
    if (open < 0.5) {
      line(cx - 9, cy + 4 + flut, cx - 12, cy + 2 - flut, 3, 1);
      line(cx + 9, cy + 4 - flut, cx + 12, cy + 2 + flut, 3, 1);
    }
    if (f >= 22 && f < 28) {
      spark(10, 15, 7);
      spark(57, 12, 7);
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
return skydiving_mono;
},
function(){
const ayu_shioyaki_mono = (() => {
  // 串打ちの鮎の塩焼き　1bit 12fps 48コマ
  const DIM = 156, K = 2.12, OF = (156 - 68 * 2.12) / 2, N = 48, TAU = Math.PI * 2;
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
    ell(34, 58, 28, 6, 0.3, 2);
    box(7, 58, 54, 3.5, 0.12, 2);
    for (let i = 0; i < 6; i++) {
      const x = 13 + i * 8.5, y = 54 + (i % 2);
      ell(x, y, 5, 3.6, sph(x, y, 5, 3.6, 0.08, 0.55), 2);
      const k = (Math.floor(f / 4) + i * 3) % 4;
      line(x - 2.5, y, x + 1, y + 1, 2, k ? 0.65 : 1);
      line(x + 1, y - 1.5, x + 3, y - 0.5, 2, k > 1 ? 1 : 0.4);
    }
    seg(30, 60, 30, 45, 1.3, 1.3, 0.8, 2);
    // 波打つ鮎
    const cx = y => 31 + Math.sin((y - 9) / 46 * TAU * 1.05) * 7.5;
    const half = y => {
      const u = (y - 7) / 36;
      return u < 0.25 ? 3.2 + u * 28 : 10.2 - (u - 0.25) * 10.5;
    };
    const tx = cx(43);
    poly([[tx - 2, 41.5], [tx + 3, 41.5], [tx + 11.5, 50.5], [tx + 2, 47], [tx - 5.5, 51.5]], (x, y, i) => (i % 4 === 0 ? 0 : 0.62), 2);
    poly([[cx(20) - half(20), 19], [cx(20) - half(20) - 6.5, 25], [cx(27) - half(27) + 1, 28]], (x, y, i, j) => (j % 3 === 0 ? 0 : 0.7), 2);
    raster(12, 6.5, 52, 43.5, (x, y) => y >= 7 && y <= 43 && Math.abs(x - cx(y)) <= half(y), (x, y, i, j) => {
      const u = (x - cx(y)) / half(y);
      let v = u < -0.5 ? 0.22 : u < -0.12 ? 0.42 : u < 0.08 ? 0.75 : u < 0.45 ? 1 : u < 0.8 ? 0.9 : 0.55;
      if (y > 17 && u < 0.05 && (i + j * 2) % 7 === 0) v = 0.05;
      if (y > 18 && u > 0.45 && u < 0.85 && (i - j + 600) % 6 === 0) v = 0.3;
      return v;
    }, 2);
    poly([[cx(23) + 3, 23], [cx(23) + 9.5, 30.5], [cx(28) + 2, 29]], 0.6, 2);
    // 顔
    const ex = cx(12);
    ell(ex, 13, 2.8, 2.8, 1, 1);
    ell(ex, 13, 1.5, 1.5, 0);
    ell(ex - 0.6, 12.4, 0.5, 0.5, 1);
    curve([[cx(17) - 5, 16.5], [cx(18), 19.2], [cx(17) + 5, 16]], 2, 0);
    line(cx(8) - 1, 8, cx(8) + 3, 9.4, 2, 0);
    seg(cx(7), 7, cx(7) - 1, 3.5, 1.1, 0.8, 0.8, 2);
    seg(cx(31) - 4, 33.8, cx(31) + 4, 28.6, 1.3, 1.3, 0.8, 2);
    // 塩のきらめき
    const salt = [[cx(10) - 1, 9.5], [cx(22) + 2, 22], [cx(26) - 3, 27], [cx(36) + 1, 36], [cx(41) - 1, 40], [cx(18) - 4, 21], [cx(44) + 6, 48]];
    salt.forEach((s, i) => {
      ell(s[0], s[1], 0.8, 0.8, 1, 1);
      if ((f + i * 5) % 24 < 5) spark(s[0], s[1], 5);
    });
    // 滴る脂
    const d = (f % 16) / 16;
    const dx = cx(32) + half(32) + 1.4;
    if (d < 0.35) ell(dx, 32 + d * 6, 1.4, 1.8, 1, 2);
    else ell(dx + 1, 34 + (d - 0.35) * 28, 1.3, 2, 1, 2);
    // 煙
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 34; i++) {
        const y = 46 - i;
        if ((i + k * 7 - Math.floor(f * 2 / 3) + 96) % 16 > 10) continue;
        const x = (k ? 53 : 12) + Math.sin(i * 0.3 - ph * 3 + k * 2) * (1.5 + i * 0.07);
        line(x, y, x, y - 1, i > 8 && i < 28 ? 4 : 2, i % 4 === 0 ? 0.6 : 1);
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
return ayu_shioyaki_mono;
},
function(){
const air_cannon_box_mono = (() => {
  // 段ボール空気砲　1bit 12fps 48コマ
  const DIM = 156, K = 2.045, OF = (156 - 68 * 2.045) / 2, N = 48, TAU = Math.PI * 2;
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
    const hit = f >= 4 && f < 10;
    const squash = hit ? (f < 7 ? 2 : 1) : 0;
    const fly = f >= 8 ? (f - 8) / 20 : -1;
    let tilt = 0;
    if (f >= 27 && f < 33) tilt = (f - 26) / 6;
    else if (f >= 33 && f < 40) tilt = 1;
    else if (f >= 40) tilt = 1 - (f - 39) / 9;
    // 紙の的
    const a = tilt * 1.4;
    const tx = 55 + Math.sin(a) * 5, ty = 58 - Math.cos(a) * 26;
    seg(55, 58, tx, ty, 1.3, 1.3, 0.65, 2);
    box(50, 57.5, 11, 4.5, 0.4, 2);
    const w = 6.6 - tilt * 2, h = 8.6 - tilt * 3;
    ell(tx, ty, w, h, 1, 2);
    ell(tx, ty, w * 0.72, h * 0.72, 0.12);
    ell(tx, ty, w * 0.46, h * 0.46, 1);
    ell(tx, ty, w * 0.22 + 0.3, h * 0.22 + 0.3, 0.12);
    // 段ボール箱
    const card = (x, y, i, j) => (i % 5 === 0 ? 0.5 : 0.72);
    poly([[5 + squash, 32], [12 + squash, 25], [34, 25], [27, 32]], 0.92, 2);
    poly([[27, 32], [34, 25], [34, 50.5], [27, 58.5]], 0.34, 2);
    box(5 + squash, 32, 22 - squash, 26.5, card, 2);
    line(8 + squash, 29, 30, 29, 3, 0.4);
    box(13 + squash, 32.6, 5.5, 9, 0.95, 1);
    curve([[8, 52], [11, 48.5], [14, 52]], 2, 0);
    line(8, 55.5, 14, 55.5, 2, 0);
    line(11, 49, 11, 54, 2, 0);
    ell(30.8, 41.5, 3.8, 8, 0.95, 2);
    ell(30.8, 41.5, 2.6, 6.5, 0, 1);
    // 叩く手
    const hx = f < 4 ? 8 - f : hit ? 12 : f < 16 ? 10 - (f - 10) : 4;
    seg(hx - 1, 47, 6, 57, 3.6, 3.1, 0.3, 2);
    group(() => {
      ell(hx + 0.5, 44, 4.5, 5.5, 1);
      ell(hx + 3, 40, 2.1, 2.7, 1);
    });
    line(hx + 1.5, 44, hx + 4.5, 44, 1, 0);
    line(hx + 1.5, 46.5, hx + 4.5, 46.5, 1, 0);
    if (hit) {
      for (const q of [[18, 39, 22, 36], [19, 45, 24, 45], [18, 51, 22, 54]]) line(q[0], q[1], q[2], q[3], 3, 1);
    }
    // 広がりながら進む煙の輪
    if (fly >= 0 && fly <= 1) {
      const x = 34 + fly * 16, ry = 7 + fly * 9, rx = 3 + fly * 3;
      group(() => {
        for (let k = 0; k < 12; k++) {
          const an = k / 12 * TAU + fly * 2;
          const r = 1.9 + fly * 0.9 + (k % 2) * 0.5;
          ell(x + Math.cos(an) * rx, 41.5 + Math.sin(an) * ry, r, r, k % 2 ? 0.85 : 1);
        }
      });
    }
    if (f >= 28 && f < 44) {
      const k = (f - 28) / 16;
      for (let i = 0; i < 3; i++) ell(48 + i * 5 - k * 3, 24 - k * 10 + i * 2, 2.7 * (1 - k) + 0.7, 2.1 * (1 - k) + 0.7, 1, 2);
    }
    if (f >= 27 && f < 34) spark(48, 21, 7);
    if (f < 4 || f > 34) {
      const k = (f % 12) / 12;
      ell(36 + k * 6, 40 - k * 5, 2.1, 1.9, 0.9, 2);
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
return air_cannon_box_mono;
},
function(){
const crochet_shawl_mono = (() => {
  // かぎ編みの三角ショール　1bit 12fps 48コマ
  const DIM = 156, K = 2.005, OF = (156 - 68 * 2.005) / 2, N = 48, TAU = Math.PI * 2;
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
    const sway = i => Math.sin(ph * 2 - i * 0.6) * 2.5;
    const edge = [];
    for (let i = 0; i <= 6; i++) edge.push([6 + 28 * i / 6, 14 + 37 * i / 6]);
    for (let i = 5; i >= 0; i--) edge.push([62 - 28 * i / 6, 14 + 37 * i / 6]);
    // 房飾り
    edge.forEach((p, i) => {
      const s = sway(i), x = p[0], y = p[1];
      line(x, y, x + s * 0.5, y + 5, 3, 0.2);
      group(() => {
        ell(x + s * 0.5, y + 5.2, 1.7, 1.5, 0.85);
        poly([[x + s * 0.5 - 1.1, y + 5], [x + s * 0.5 + 1.1, y + 5], [x + s + 2.6, y + 12.5], [x + s - 2.6, y + 12.5]], (u, v, pi) => (pi % 3 === 0 ? 0.2 : 0.9));
      }, 1);
    });
    // 本体（編み地）
    const shawl = [[4.5, 11.5], [20, 16], [34, 18], [48, 16], [63.5, 11.5], [34, 52.5]];
    poly(shawl, (x, y, i, j) => {
      const d = Math.abs(x - 34) / 29 + (y - 12) / 40;
      if (d > 0.9) return 0.2;
      const mesh = (i + j) % 7 === 0 || (i - j + 700) % 7 === 0;
      return mesh ? 0.08 : x < 24 ? 0.68 : x > 46 ? 0.34 : 0.5;
    }, 2);
    // 花形の編み目
    const flowers = [[14, 17], [24, 22], [34, 24], [44, 22], [54, 17], [20, 27], [30, 31], [38, 31], [48, 27], [34, 38], [27, 36], [41, 36], [34, 45]];
    flowers.forEach(q => {
      const x = q[0], y = q[1];
      for (let k = 0; k < 6; k++) {
        const an = k / 6 * TAU;
        const qx = x + Math.cos(an) * 2.4, qy = y + Math.sin(an) * 2.4;
        if (inPoly(shawl, qx, qy)) ell(qx, qy, 1.35, 1.35, 1, 1);
      }
      ell(x, y, 1.1, 1.1, 0, 1);
    });
    // 首まわりの丸み
    group(() => {
      for (let x = 14; x < 54; x++) {
        const u = (x + 0.5 - 34) / 20;
        box(x, 9 + (1 - u * u) * 9, 1.3, 3.4, x % 4 < 2 ? 0.95 : 0.55);
      }
    });
    // 留めピン
    seg(27, 23, 42, 17, 0.9, 0.9, 0.9, 2);
    ell(34, 20.5, 4.2, 4.2, sph(34, 20.5, 4.2, 4.2, 0.4, 1), 2);
    ell(34, 20.5, 2, 2, 0.15, 1);
    ell(33.4, 19.9, 0.7, 0.7, 1);
    const t = f % 24;
    if (t < 9) spark(32.6, 18.4, t < 3 || t > 5 ? 5 : 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return crochet_shawl_mono;
},
function(){
const patient_lift_mono = (() => {
  // 介護用の移乗リフト　1bit 12fps 48コマ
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
    const up = 0.5 - 0.5 * Math.cos(ph);
    const ex = 46, ey = 27 - up * 17;
    group(() => {
      seg(12, 54, 58, 54, 2.6, 2.1, 0.7);
      seg(12, 54, 6, 58, 2.1, 2.1, 0.7);
    });
    for (const x of [8, 26, 57]) {
      ell(x, 59.5, 3.7, 3.7, 0.08, 2);
      ell(x, 59.5, 1.3, 1.3, 0.9);
    }
    // 支柱と昇降筒
    box(13, 22, 7, 32, cyl(13, 7, 0.2, 1), 2);
    box(11.5, 43, 10, 10.5, 0.4, 2, 1.5);
    seg(10, 18, 14, 26, 0.9, 0.9, 0.3, 2);
    box(5.5, 15.5, 8, 3.4, 0.1, 2);
    seg(19, 43, 29, (24 + ey) / 2 + 3, 2.7, 2.7, 0.9, 2);
    seg(19, 43, 24, 34 - up * 4, 3.3, 3.3, 0.35, 2);
    seg(17, 24, ex, ey, 3.6, 3.1, 0.55, 2);
    line(20, 22.6, ex - 3, ey - 1.6, 2, 1);
    ell(17, 24, 4.1, 4.1, sph(17, 24, 4.1, 4.1, 0.25, 1), 2);
    ell(17, 24, 1.2, 1.2, 0);
    // 吊り金具と布
    const sw = Math.sin(ph * 2) * 1.5;
    const hx = ex + sw, hy = ey + 7;
    line(ex, ey, hx, hy, 3, 0.2);
    const sy = hy + 17 + Math.sin(ph * 4) * 0.8;
    for (const q of [[-9, -11, -5], [9, 12, -5], [-9, -4, -2], [9, 5, -2]]) line(hx + q[0], hy + 2, hx + q[1], sy + q[2], 2, 0.15);
    seg(hx - 9.5, hy + 1.2, hx + 9.5, hy + 1.2, 1.6, 1.6, 0.85, 2);
    poly([[hx - 12.5, sy - 6], [hx - 4, sy - 2], [hx + 5, sy - 2], [hx + 13.5, sy - 6], [hx + 10, sy + 4], [hx + 3, sy + 7.5], [hx - 3, sy + 7.5], [hx - 9, sy + 4]], (x, y, i, j) => {
      const v = x < hx - 5 ? 0.75 : x > hx + 6 ? 0.25 : 0.5;
      return (i + j) % 6 === 0 ? v - 0.3 : v;
    }, 2);
    line(hx - 8, sy + 2.4, hx + 9, sy + 2.4, 2, 0);
    const fl = Math.sin(ph * 4);
    ell(hx, sy - 3 - fl * 0.5, 7.8, 3.6 + fl * 0.4, sph(hx, sy - 3, 7.8, 3.8, 0.75, 1.1), 2);
    line(hx - 5, sy - 3 - fl * 0.5, hx + 5, sy - 3 - fl * 0.5, 1, 0.1);
    // 灯と上下の矢印
    ell(16.5, 48, 2, 2, f % 12 < 7 ? 1 : 0.15, 1);
    const rising = f < 24;
    const ay = 37 - (f % 8 < 4 ? 0 : 1) * (rising ? 1 : -1);
    const dir = rising ? 1 : -1;
    poly([[7, ay - 4 * dir], [11.5, ay + 0.5 * dir], [8.8, ay + 0.5 * dir], [8.8, ay + 4 * dir], [5.2, ay + 4 * dir], [5.2, ay + 0.5 * dir], [2.5, ay + 0.5 * dir]], 1, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return patient_lift_mono;
},
function(){
const velvet_worm_mono = (() => {
  // ビロードのカギムシ　1bit 12fps 48コマ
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
    const spine = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      spine.push([9 + u * 37, 46 - Math.pow(u, 3) * 17 + Math.sin(u * 7 - ph * 2) * 2.2]);
    }
    // 地面の葉
    poly([[4, 62], [18, 57.5], [38, 60], [63, 57.5], [54, 63.5], [20, 63.5]], (x, y) => (y < 61 ? 0.8 : 0.45), 2);
    line(10, 61, 56, 60, 1, 0);
    const leg = (i, back) => {
      const p = spine[i];
      const s = Math.sin(ph * 4 - i * 0.9 + (back ? Math.PI : 0));
      const x = p[0] + (back ? 2 : 0) + s * 2.2;
      const y = p[1] + (back ? 9 : 12) - Math.max(0, Math.cos(ph * 4 - i * 0.9 + (back ? Math.PI : 0))) * 2;
      seg(p[0] + (back ? 2 : 0), p[1] + 4, x, y, 2.8, 1.9, back ? 0.14 : 0.45, 2);
      ell(x + 0.5, y + 1, 2.2, 1.4, back ? 0.08 : 0.7, 1);
    };
    for (let i = 1; i <= 19; i += 3) leg(i, true);
    group(() => {
      for (let i = 0; i < 20; i++) {
        const r0 = 3 + Math.min(1, i / 5) * 5, r1 = 3 + Math.min(1, (i + 1) / 5) * 5;
        const a = spine[i], b = spine[i + 1];
        const mid = (a[1] + b[1]) / 2;
        seg(a[0], a[1], b[0], b[1], r0, r1, (x, y) => 0.34 - (y - mid) / r1 * 0.3);
      }
    });
    // ビロードの質感（細かな粒）
    for (let i = 2; i <= 19; i++) {
      const p = spine[i];
      for (let k = -5; k <= 4; k += 3) {
        const x = p[0] + ((i + k + 9) % 2), y = p[1] + k;
        if ((i + k + 9) % 2 === 0) line(x, y, x, y, 2, k < 0 ? 1 : 0.7);
      }
    }
    for (let i = 2; i <= 19; i += 3) leg(i, false);
    // 頭と触角
    const h = spine[20];
    const hx = h[0] + 2, hy = h[1] - 1;
    const w = Math.sin(ph * 3) * 2.5;
    const feeler = (dx, dy, c) => group(() => {
      seg(hx, hy - 5, hx + dx * 0.4 + w * 0.3, hy - 12 + dy * 0.4, 1.7, 1.5, c);
      seg(hx + dx * 0.4 + w * 0.3, hy - 12 + dy * 0.4, hx + dx + w, hy - 17 + dy, 1.5, 1.1, c);
      ell(hx + dx + w, hy - 17 + dy, 1.9, 1.9, c);
    });
    feeler(-6, -1, 0.2);
    ell(hx, hy, 9, 8.5, sph(hx, hy, 9, 8.5, 0.15, 0.75), 2);
    feeler(8, 1, 0.55);
    ell(hx + 2, hy - 2, 3.2, 3.4, 1, 1);
    ell(hx + 2.4, hy - 1.8, 2, 2.2, 0);
    ell(hx + 1.6, hy - 2.8, 0.8, 0.8, 1);
    ell(hx - 2.4, hy + 3.2, 2.1, 1.3, 0.9);
    line(hx + 3.6, hy + 4.2, hx + 7, hy + 3, 2, 0);
    // 白い糸
    const t = f % 24;
    if (t >= 4 && t < 18) {
      const len = Math.min(1, (t - 3) / 6);
      const fade = t > 13 ? (t - 13) / 5 : 0;
      for (let k = 0; k < 2; k++) {
        const pts = [];
        for (let i = Math.floor(fade * 24); i <= len * 24; i++) {
          const u = i / 24;
          pts.push([hx + 8 + u * 8, hy + 3 + (k ? 1 : -0.3) * u * 12 + Math.sin(u * 14 + k * 3) * 1.8]);
        }
        curve(pts, 2, 1);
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
return velvet_worm_mono;
}
]);
