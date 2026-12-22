window.pixelBatch("3141-mono",[
function(){
const stencil_ruler_mono = (() => {
  // テンプレート定規
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  function bg() {}
  function dyn(f) {
    const ph = (f / N) * PI * 2;
    const a = -0.14 + Math.sin(ph) * 0.05;
    const T = R(78, 78, a);
    const plate = box(78, 78, 60, 46, 8, a);
    const c = -50 + ((f / N) * 1.6) * 300;
    ink(plate, (x, y) => { const u = x + y; return (u > c && u < c + 18) || (u > c + 24 && u < c + 28) ? 0.1 : 0.5 + 0.08 * Math.sin((x - y) * 0.2); }, 3);
    // 抜き穴
    const circ = (lx, ly, r) => { const [x, y] = T(lx, ly); return ell(x, y, r, r); };
    hole(circ(-30, -2, 18), 2.6);
    hole(circ(14, -22, 11), 2.4);
    hole(circ(4, 22, 6.5), 2.2);
    hole(circ(-36, 32, 4.5), 2);
    const tri = poly([T(34, -30), T(48, -10), T(26, -12)]);
    hole(tri, 2.2);
    const [sx, sy] = T(36, 20);
    hole(box(sx, sy, 9, 9, 1, a), 2.4);
    // 縁のつや
    const [ex, ey] = T(-50, -34);
    white(box(ex, ey, 6, 1.2, 0, a));
    if (f > 16 && f < 26) spark(...T(52, -34), 7);
  }
  return finish(N, bg, dyn);

})();
return stencil_ruler_mono;
},
function(){
const index_tabs_mono = (() => {
  // インデックスシール
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  const TN = [0.68, 0.14, 0.44, 0.84];
  function bg() {
    // 台紙
    ink(box(78, 80, 54, 64, 5), 0, 2.8);
    ink(box(78, 80, 47, 57, 3), 0.06, 0);
  }
  function dyn(f) {
    const a = pulse(f, 6, 18, 30, 42);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const cx = 56 + c * 44, cy = 38 + r * 27;
        if (r === 0 && c === 0) {
          // 浮き上がるシール（左端を支点に傾く）
          const ang = -0.32 * a;
          const T = R(cx - 19, cy, ang);
          const [mx, my] = T(19, 0);
          if (a > 0.1) ink(box(cx + 2, cy + 3, 19, 11, 3), 0.5, 0);
          ink(box(mx, my, 19, 11, 3, ang), TN[r], 2.4);
          const p = T(2, 0), q = T(36, 0);
          line(p[0], p[1], q[0], q[1], 1, 0);
        } else {
          ink(box(cx, cy, 19, 11, 3), TN[r], 2.4);
          white(box(cx - 8, cy - 4, 6, 1));
        }
      }
    }
    if (a > 0.6) spark(104, 24, 6);
  }
  return finish(N, bg, dyn);

})();
return index_tabs_mono;
},
function(){
const sticker_sheet_mono = (() => {
  // シールシート
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  function star(cx, cy, ro, ri, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const r = i % 2 ? ri : ro, t = rot - PI / 2 + i * PI / 5; pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
    return poly(pts);
  }
  function bg() {}
  function dyn(f) {
    const ph = (f / N) * PI * 2;
    const a = Math.sin(ph) * 0.04;
    const T = R(78, 78, a);
    const sheet = box(78, 78, 56, 62, 6, a);
    ink(sheet, (x, y) => (((x + y) % 22) < 4 ? 0 : 0.2), 3);
    // 星
    const [sx, sy] = T(-18, -16);
    const st = star(sx, sy, 24, 11, a);
    ink(inset(st, -3.4), 0, 0);
    ink(st, 0.08, 2.6);
    // ハート
    const [hx, hy] = T(24, -6);
    const heart = uni(ell(hx - 9, hy - 6, 11, 11), ell(hx + 9, hy - 6, 11, 11), poly([[hx - 19, hy - 1], [hx + 19, hy - 1], [hx, hy + 22]]));
    ink(inset(heart, -3.4), 0, 0);
    ink(heart, 0.62, 2.6);
    white(ell(hx - 10, hy - 10, 3.6, 2.4, -0.6));
    // リボン
    const [rx, ry] = T(-4, 38);
    const bow = uni(poly([[rx, ry], [rx - 24, ry - 12], [rx - 24, ry + 12]]), poly([[rx, ry], [rx + 24, ry - 12], [rx + 24, ry + 12]]), ell(rx, ry, 6, 6));
    ink(inset(bow, -3.4), 0, 0);
    ink(bow, 0.32, 2.4);
    ink(ell(rx, ry, 5.5, 5.5), 0.1, 2);
    // きらきら
    const s1 = pulse(f, 2, 7, 10, 14), s2 = pulse(f, 14, 19, 22, 26), s3 = pulse(f, 26, 31, 34, 38);
    if (s1 > 0.2) spark(sx + 2, sy - 6, 5 + Math.round(s1 * 7));
    if (s2 > 0.2) spark(hx + 2, hy - 4, 5 + Math.round(s2 * 7));
    if (s3 > 0.2) spark(rx + 12, ry - 2, 5 + Math.round(s3 * 7));
  }
  return finish(N, bg, dyn);

})();
return sticker_sheet_mono;
},
function(){
const document_tray_mono = (() => {
  // 書類トレー
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  function tray(x0, y0, w) {
    const x1 = x0 + w;
    // 奥の枠（上面）
    ink(poly([[x0 + 16, y0], [x1 + 16, y0], [x1, y0 + 20], [x0, y0 + 20]]), 0.25, 2.6);
    // 用紙の束（上面に見える）
    ink(poly([[x0 + 20, y0 + 4], [x1 + 10, y0 + 4], [x1 - 4, y0 + 18], [x0 + 6, y0 + 18]]), 0, 2);
    for (let k = 0; k < 3; k++) line(x0 + 28 + k * 4, y0 + 8 + k * 2.5, x1 - 4 - k * 4, y0 + 8 + k * 2.5, 1, 1);
    // 前面の金網
    ink(box((x0 + x1) / 2, y0 + 31, w / 2, 11, 2), 0, 2.6);
    for (let k = 1; k < 10; k++) line(x0 + k * w / 10, y0 + 22, x0 + k * w / 10, y0 + 40, 1, 1);
    for (let k = 0; k < 3; k++) line(x0 + 3, y0 + 25 + k * 6, x1 - 3, y0 + 25 + k * 6, 1, 1);
  }
  function bg() {
    // 支柱
    ink(box(30, 78, 3, 40, 1), 0.3, 1.8);
    ink(box(124, 78, 3, 40, 1), 0.3, 1.8);
    // 下段
    tray(22, 84, 100);
    // 下段の足
    ink(box(30, 132, 4, 3, 1), 0.9, 1.4);
    ink(box(114, 132, 4, 3, 1), 0.9, 1.4);
  }
  function dyn(f) {
    const a = pulse(f, 6, 16, 28, 40);
    tray(22 - a * 6, 22 + a * 10, 100);
    if (a > 0.7) spark(26, 18, 6);
  }
  return finish(N, bg, dyn);

})();
return document_tray_mono;
},
function(){
const metal_bookend_mono = (() => {
  // ブックエンド
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  function bg() {}
  function dyn(f) {
    // 縦板
    const plate = box(78, 66, 38, 56, 3);
    ink(plate, (x, y) => 0.5 + (x - 78) * 0.004 + 0.1 * Math.sin(y * 0.7) * 0, 3);
    // 手前に伸びる底板（上面）
    ink(poly([[40, 112], [116, 112], [134, 130], [22, 130]]), gy(112, 130, 0.35, 0.6), 2.8);
    ink(box(78, 133, 56, 5, 2), 0.82, 2.4);
    // 縦板と底板のあいだの折り目
    line(40, 112, 116, 112, 2, 1);
    // 三本の抜き模様
    for (const x of [58, 78, 98]) hole(box(x, 62, 5, 32, 3), 2.4);
    // 光沢（上から下へ）
    const c = -90 + (f / N) * 330;
    const inner = inset(plate, 4);
    ink(inter(inner, bandf(1, 1, c, c + 14)), 0, 0);
    ink(inter(inner, bandf(1, 1, c + 20, c + 24)), 0, 0);
    // 角のきらり
    const s = pulse(f, 20, 27, 31, 38);
    if (s > 0.2) spark(116, 120, 5 + Math.round(s * 8));
    const s2 = pulse(f, 8, 12, 14, 18);
    if (s2 > 0.2) spark(44, 16, 4 + Math.round(s2 * 4));
  }
  return finish(N, bg, dyn);

})();
return metal_bookend_mono;
},
function(){
const accordion_file_mono = (() => {
  // 蛇腹ファイル
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  const TN = [0.7, 0.5, 0.15, 0.4, 0.85];
  function bg() {}
  function dyn(f) {
    const a = sm(Math.sin((f / N) * PI));
    // 色分けの見出し（階段状）
    for (let i = 0; i < 5; i++) {
      const top = 26 + i * 8 - Math.round(a * (9 - i * 1.2));
      ink(box(28 + i * 22, (top + 80) / 2, 12, (80 - top) / 2, 3), TN[i], 2.6);
      white(box(24 + i * 22, top + 8, 3, 1.2));
    }
    // 蛇腹（上部のジグザグ）
    const lift = a * 6;
    const pts = [];
    for (let k = 0; k <= 14; k++) pts.push([22 + k * 8, 76 - lift - (k % 2 ? 6 : 0)]);
    for (let k = 14; k >= 0; k--) pts.push([22 + k * 8, 90 - (k % 2 ? 0 : 6)]);
    ink(poly(pts), 0.45, 2.4);
    // 本体
    ink(box(78, 108, 58, 28, 5), 0.06, 3);
    // 留め具のバンドと窓
    ink(box(78, 108, 6, 28, 0), 0.72, 2.2);
    ink(box(78, 108, 18, 9, 4), 0, 2.4);
    white(box(78, 108, 14, 5, 2));
    line(26, 124, 130, 124, 1, 1);
    if (a > 0.7) spark(132, 40, 6);
  }
  return finish(N, bg, dyn);

})();
return accordion_file_mono;
},
function(){
const chalk_box_mono = (() => {
  // チョークの箱
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  const TN = [0, 0.55, 0.18, 0.8];
  function bg() {
    // 開いたふた（奥）
    ink(poly([[28, 38], [128, 38], [138, 66], [18, 66]]), 0.1, 2.8);
    ink(poly([[36, 43], [120, 43], [128, 61], [28, 61]]), 0.02, 1.8);
    // 箱の中
    ink(box(78, 86, 60, 24, 4), 0.28, 2.8);
    // 前板
    ink(box(78, 118, 62, 17, 4), 0.08, 3);
    black(box(78, 112, 54, 1.2));
  }
  function dyn(f) {
    const ph = (f / N) * PI * 2;
    for (let r = 0; r < 4; r++) {
      const y = 69 + r * 9.4;
      const dx = Math.round(Math.sin(ph + r) * 1.5);
      for (let c = 0; c < 2; c++) {
        const k = (r + c * 2) % 4;
        let yy = y;
        // 白チョークが一本わずかに浮く
        let lift = 0;
        if (r === 1 && c === 0) lift = Math.round(Math.max(0, Math.sin(ph - 0.6)) * 7);
        yy -= lift;
        ink(box(47 + c * 56 + dx, yy, 26, 4.2, 3), TN[k], 1.8);
        if (k === 0) black(box(34 + c * 56 + dx, yy - 1, 1, 1));
      }
    }
    // 粉
    if (f % 24 > 8 && f % 24 < 20) {
      for (let k = 0; k < 4; k++) black(box(36 + hash(k, 2) * 20 + k * 3, 56 + ((f * 2 + k * 9) % 12) * -0.8, 0.7, 0.7));
    }
    // 手前の縁
    ink(box(78, 104, 62, 1.8), 0.1, 0);
    const s = pulse(f, 14, 20, 24, 30);
    if (s > 0.3) spark(58, 52, 6);
  }
  return finish(N, bg, dyn);

})();
return chalk_box_mono;
},
function(){
const open_textbook_mono = (() => {
  // 開いた教科書
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 60;
  function bg() {
    // 表紙
    ink(box(78, 90, 68, 46, 5), 0.88, 3);
    // 左右のページ
    ink(box(50, 86, 30, 38, 2), 0, 2.4);
    ink(box(106, 86, 30, 38, 2), 0, 2.4);
    for (let k = 0; k < 3; k++) { line(24, 124 + k * 2, 76, 124 + k * 2, 1, 1); line(80, 124 + k * 2, 132, 124 + k * 2, 1, 1); }
    // 左の挿絵：青い円と三角
    ink(ell(40, 72, 11, 11), 0.62, 2.2);
    white(ell(36, 68, 3, 2.2));
    ink(poly([[36, 108], [58, 108], [47, 90]]), 0.82, 2.2);
    ink(box(62, 74, 6, 6, 0), 0.4, 1.6);
    // 右の挿絵：赤いグラフ
    line(88, 70, 88, 112, 2, 1);
    line(88, 112, 126, 112, 2, 1);
    ink(box(96, 104, 4.2, 7, 0), 0.5, 1.6);
    ink(box(108, 98, 4.2, 13, 0), 0.75, 1.6);
    ink(box(120, 88, 4.2, 23, 0), 0.9, 1.6);
    // 綴じ目
    ink(box(78, 88, 2, 40), 0.9, 0);
  }
  function dyn(f) {
    const a = pulse(f, 6, 22, 32, 52);
    const th = a * 2.9;
    const ex = 78 + 58 * Math.cos(th);
    const s = Math.sin(th) * 7;
    if (a > 0.02) {
      // 抜ける影
      ink(poly([[78, 48], [ex, 48 - s], [ex, 124 - s], [78, 124]]), 0, 2.4);
      const mx = (78 + ex) / 2;
      ink(poly([[78, 48], [mx, 44 - s * 1.5], [ex, 48 - s], [ex, 124 - s], [mx, 120 - s * 1.5], [78, 124]]), (x, y) => (Math.cos(th) < 0 ? 0.04 : 0), 2.4);
      if (ex - 78 > 14) for (let k = 0; k < 8; k++) line(84, 62 + k * 7 - s * 1.2, ex - 6, 62 + k * 7 - s * 1.2, 1, 1);
    }
    if (a > 0.5) spark(78, 36, 6);
  }
  return finish(N, bg, dyn);

})();
return open_textbook_mono;
},
function(){
const music_notebook_mono = (() => {
  // 五線譜ノート
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  function staff(x0, x1, y, h, skew) {
    for (let k = 0; k < 5; k++) line(x0, y + k * 5 - 0, x1, y + k * 5 - h, 1, 1);
  }
  function bg() {
    // 黄色い表紙（折り返し）
    ink(box(78, 82, 66, 52, 4), 0.2, 3);
    // 左ページ
    ink(box(50, 82, 30, 44, 2), 0, 2.4);
    for (const y of [52, 84]) for (let k = 0; k < 5; k++) line(26, y + k * 5 + 0.5, 76, y + k * 5 + 0.5, 0.5, 1);
    line(26, 52, 26, 72, 0.6, 1);
    line(26, 84, 26, 104, 0.6, 1);
    // 折り返しの縁
    ink(box(78, 82, 1.6, 44), 0.8, 0);
  }
  function dyn(f) {
    const a = pulse(f, 6, 16, 26, 40);
    const h = a * 12;
    // 右ページ（右端が浮く）
    ink(poly([[80, 38], [136, 38 - h], [136, 126 - h], [80, 126]]), 0, 2.4);
    for (const y of [52, 84]) for (let k = 0; k < 5; k++) line(82, y + k * 5, 134, y + k * 5 - h * 0.9, 0.5, 1);
    if (h > 2) ink(poly([[80, 126], [136, 126 - h], [136, 130 - h * 0.4], [80, 130]]), 0.6, 0);
    line(134, 52 - h, 134, 72 - h * 0.9, 1, 1);
    line(134, 84 - h, 134, 104 - h * 0.9, 1, 1);
    // 淡い光（五線の上を渡る）
    const t = (f / N);
    const gx0 = 26 + t * 106;
    spark(gx0, 78, 5 + Math.round(Math.sin(t * PI) * 5));
  }
  return finish(N, bg, dyn);

})();
return music_notebook_mono;
},
function(){
const hanamaru_paper_mono = (() => {
  // 花丸の答案用紙
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  function bg() {
    ink(box(78, 78, 50, 64, 2), 0, 2.8);
    for (let k = 0; k < 14; k++) line(34, 30 + k * 8.4, 122, 30 + k * 8.4, 1, 1);
    // 影の側縁
    ink(box(124, 80, 1.5, 58), 0.6, 0);
  }
  function dyn(f) {
    const a = pulse(f, 6, 14, 24, 36);
    const sc = 1 + a * 0.06;
    const cx = 78, cy = 80;
    // 花丸（8枚の花びら）：角度で最寄りの花びらだけを調べる
    const cr = 16 * sc;
    const outer = mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const ia = Math.round(Math.atan2(dy, dx) / (PI / 4)) * (PI / 4);
      const pd = Math.hypot(x - (cx + Math.cos(ia) * 24 * sc), y - (cy + Math.sin(ia) * 24 * sc)) - 12 * sc;
      return Math.min(pd, Math.hypot(dx, dy) - 26 * sc);
    }, cx - 42, cy - 42, cx + 42, cy + 42);
    const ring = mk((x, y) => Math.max(outer(x, y), cr - Math.hypot(x - cx, y - cy)), ...outer.bb);
    // 周囲を白く抜いて印を際立たせる
    ink(inset(outer, -3.5), 0, 0);
    ink(ring, 0.8 - a * 0.3, 2.8);
    // 内側の渦
    const pts = [];
    for (let i = 0; i <= 24; i++) { const t = i * 0.32; const r = 11 * sc * (1 - i / 28); pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
    for (let i = 0; i < pts.length - 1; i++) ink(seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.4), 1, 0);
    white(ell(cx - 22 * sc, cy - 28 * sc, 3, 2, -0.6));
    // 小さな星粒
    const s1 = pulse(f, 12, 17, 21, 26), s2 = pulse(f, 19, 24, 28, 33);
    if (s1 > 0.2) spark(40, 38, 4 + Math.round(s1 * 5));
    if (s2 > 0.2) spark(118, 124, 4 + Math.round(s2 * 5));
  }
  return finish(N, bg, dyn);

})();
return hanamaru_paper_mono;
}
]);
